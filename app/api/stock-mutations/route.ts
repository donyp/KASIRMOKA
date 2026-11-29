import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission, getCurrentUser } from '@/lib/auth'
import { success, error, validationError, notFound } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('products.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const productId = searchParams.get('product_id')
    const type = searchParams.get('type')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('page') || '20')
    const skip = (page - 1) * limit

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (productId) where.productId = productId
    if (type) where.type = type

    const [mutations, total] = await Promise.all([
      prisma.stockMutation.findMany({
        where,
        include: {
          product: { select: { id: true, name: true, sku: true } },
          user: { select: { id: true, full_name: true } },
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.stockMutation.count({ where }),
    ])

    return success(mutations, null, 200, {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission('products.update')

    const session = await getCurrentUser()
    if (!session) return error('Unauthorized', 401)

    const body = await req.json()
    const {
      outlet_id,
      product_id,
      product_variant_id,
      type = 'adjustment',
      qty_change,
      notes,
      reference_type,
      reference_id,
    } = body

    if (!outlet_id || !product_id || qty_change === undefined) {
      return validationError({ general: 'Outlet, produk, dan perubahan stok wajib diisi' })
    }

    const qtyChangeInt = parseInt(qty_change)

    // Hitung qty_after
    let qtyAfter = 0
    if (product_variant_id) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: product_variant_id },
      })
      if (!variant) return notFound('Varian produk tidak ditemukan')
      qtyAfter = variant.stock + qtyChangeInt
    } else {
      const product = await prisma.product.findUnique({
        where: { id: product_id },
      })
      if (!product) return notFound('Produk tidak ditemukan')
      qtyAfter = product.stock + qtyChangeInt
    }

    // Buat mutasi stok
    const mutation = await prisma.stockMutation.create({
      data: {
        outletId: outlet_id,
        productId: product_id,
        productVariantId: product_variant_id || null,
        userId: session.user.id,
        type,
        qty_before: qtyAfter - qtyChangeInt,
        qty_change: qtyChangeInt,
        qty_after: qtyAfter,
        notes,
        reference_type,
        reference_id: reference_id || null,
      },
      include: {
        product: { select: { id: true, name: true, sku: true } },
      },
    })

    // Update stok produk atau varian
    if (product_variant_id) {
      await prisma.productVariant.update({
        where: { id: product_variant_id },
        data: { stock: qtyAfter },
      })
    } else {
      await prisma.product.update({
        where: { id: product_id },
        data: { stock: qtyAfter },
      })
    }

    return success(mutation, 'Mutasi stok berhasil dicatat', 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

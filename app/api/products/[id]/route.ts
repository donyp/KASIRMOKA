import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError, notFound } from '@/lib/response'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission('products.read')

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        variants: { where: { is_active: true } },
        images: { orderBy: { sort_order: 'asc' } },
      },
    })

    if (!product) return notFound('Produk tidak ditemukan')

    return success({
      ...product,
      price_sell: Number(product.price_sell),
      price_cost: product.price_cost ? Number(product.price_cost) : null,
      tax_percent: Number(product.tax_percent),
      variants: product.variants.map((v: any) => ({
        ...v,
        price_sell: Number(v.price_sell),
        price_cost: v.price_cost ? Number(v.price_cost) : null,
      })),
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission('products.update')

    const body = await req.json()
    const {
      category_id,
      sku,
      barcode,
      name,
      description,
      short_description,
      type,
      price_sell,
      price_cost,
      stock,
      stock_minimum,
      tax_percent,
      is_taxable,
      is_active,
      is_featured,
      sort_order,
    } = body

    const existing = await prisma.product.findUnique({ where: { id: params.id } })
    if (!existing) return notFound('Produk tidak ditemukan')

    // Cek SKU unik jika diubah
    if (sku && sku !== existing.sku) {
      const dup = await prisma.product.findUnique({ where: { sku } })
      if (dup) return validationError({ sku: 'SKU sudah digunakan' })
    }

    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        categoryId: category_id,
        sku,
        barcode,
        name,
        description,
        short_description,
        type,
        price_sell: price_sell !== undefined ? parseFloat(price_sell) : undefined,
        price_cost: price_cost !== undefined ? (price_cost ? parseFloat(price_cost) : null) : undefined,
        stock: stock !== undefined ? parseInt(stock) : undefined,
        stock_minimum: stock_minimum !== undefined ? parseInt(stock_minimum) : undefined,
        tax_percent: tax_percent !== undefined ? parseFloat(tax_percent) : undefined,
        is_taxable,
        is_active,
        is_featured,
        sort_order: sort_order !== undefined ? parseInt(sort_order) : undefined,
      },
      include: {
        category: true,
        variants: true,
        images: true,
      },
    })

    return success({
      ...product,
      price_sell: Number(product.price_sell),
      price_cost: product.price_cost ? Number(product.price_cost) : null,
      tax_percent: Number(product.tax_percent),
    }, 'Produk berhasil diupdate')
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission('products.delete')

    const existing = await prisma.product.findUnique({ where: { id: params.id } })
    if (!existing) return notFound('Produk tidak ditemukan')

    await prisma.product.update({
      where: { id: params.id },
      data: { deleted_at: new Date(), is_active: false },
    })

    return success(null, 'Produk berhasil dihapus')
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

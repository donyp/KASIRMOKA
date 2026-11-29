import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError, notFound } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('products.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const search = searchParams.get('search')
    const categoryId = searchParams.get('category_id')
    const isActive = searchParams.get('is_active')
    const isFeatured = searchParams.get('is_featured')
    const lowStock = searchParams.get('low_stock')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    const where: any = {}

    if (outletId) where.outletId = outletId
    if (categoryId) where.categoryId = categoryId
    if (isActive !== null && isActive !== undefined) where.is_active = isActive === 'true'
    if (isFeatured !== null && isFeatured !== undefined) where.is_featured = isFeatured === 'true'

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
      ]
    }

    let products: any[]
    let total: number

    if (lowStock === 'true') {
      const allProducts = await prisma.product.findMany({
        where: { ...where, is_active: true },
        include: {
          category: true,
          variants: { where: { is_active: true } },
          images: { where: { is_active: true }, orderBy: { sort_order: 'asc' } },
        },
        orderBy: { sort_order: 'asc' },
      })
      const lowStockProducts = allProducts.filter((p: any) => p.stock <= p.stock_minimum)
      total = lowStockProducts.length
      products = lowStockProducts.slice(skip, skip + limit)
    } else {
      const result = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            category: true,
            variants: { where: { is_active: true } },
            images: { where: { is_active: true }, orderBy: { sort_order: 'asc' } },
          },
          orderBy: { sort_order: 'asc' },
          skip,
          take: limit,
        }),
        prisma.product.count({ where }),
      ])
      products = result[0]
      total = result[1]
    }

    // Convert Decimal to number for JSON
    const serialized = products.map((p) => ({
      ...p,
      price_sell: Number(p.price_sell),
      price_cost: p.price_cost ? Number(p.price_cost) : null,
      tax_percent: Number(p.tax_percent),
      variants: p.variants.map((v) => ({
        ...v,
        price_sell: Number(v.price_sell),
        price_cost: v.price_cost ? Number(v.price_cost) : null,
      })),
    }))

    return success(serialized, null, 200, {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    console.error('Get products error:', err)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission('products.create')

    const body = await req.json()
    const {
      outlet_id,
      category_id,
      sku,
      barcode,
      name,
      description,
      short_description,
      type = 'goods',
      price_sell,
      price_cost,
      stock = 0,
      stock_minimum = 5,
      tax_percent = 0,
      is_taxable = true,
      is_active = true,
      is_featured = false,
      sort_order = 0,
      variant_data = [],
      images = [],
    } = body

    if (!outlet_id || !sku || !name || price_sell === undefined) {
      return validationError({ general: 'Outlet, SKU, nama, dan harga jual wajib diisi' })
    }

    // Cek SKU unik
    const existing = await prisma.product.findUnique({ where: { sku } })
    if (existing) {
      return validationError({ sku: 'SKU sudah digunakan' })
    }

    const product = await prisma.product.create({
      data: {
        outletId: outlet_id,
        categoryId: category_id,
        sku,
        barcode,
        name,
        description,
        short_description,
        type,
        price_sell: parseFloat(price_sell),
        price_cost: price_cost ? parseFloat(price_cost) : null,
        stock: parseInt(stock),
        stock_minimum: parseInt(stock_minimum),
        tax_percent: parseFloat(tax_percent),
        is_taxable,
        is_active,
        is_featured,
        sort_order: parseInt(sort_order),
        variants: variant_data.length > 0
          ? {
              create: variant_data.map((v: any) => ({
                name: v.name,
                sku: v.sku,
                barcode: v.barcode,
                price_sell: parseFloat(v.price_sell),
                price_cost: v.price_cost ? parseFloat(v.price_cost) : null,
                stock: parseInt(v.stock) || 0,
                stock_minimum: parseInt(v.stock_minimum) || 5,
                weight_gram: v.weight_gram ? parseInt(v.weight_gram) : null,
                is_active: true,
                sort_order: v.sort_order || 0,
              })),
            }
          : undefined,
        images: images.length > 0
          ? {
              create: images.map((img: any, idx: number) => ({
                url: img.url,
                alt_text: img.alt_text,
                is_primary: img.is_primary || idx === 0,
                sort_order: img.sort_order || idx,
              })),
            }
          : undefined,
      },
      include: {
        variants: true,
        images: true,
        category: true,
      },
    })

    const serialized = {
      ...product,
      price_sell: Number(product.price_sell),
      price_cost: product.price_cost ? Number(product.price_cost) : null,
      tax_percent: Number(product.tax_percent),
      variants: product.variants.map((v: any) => ({
        ...v,
        price_sell: Number(v.price_sell),
        price_cost: v.price_cost ? Number(v.price_cost) : null,
      })),
    }

    return success(serialized, 'Produk berhasil ditambahkan', 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    console.error('Create product error:', err)
    return error('Terjadi kesalahan server', 500)
  }
}

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError, notFound } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('products.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const isActive = searchParams.get('is_active')

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (isActive !== null && isActive !== undefined) where.is_active = isActive === 'true'

    const categories = await prisma.category.findMany({
      where,
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { sort_order: 'asc' },
    })

    return success(categories)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission('products.create')

    const body = await req.json()
    const { outlet_id, name, description, color, sort_order = 0, is_active = true } = body

    if (!outlet_id || !name) {
      return validationError({ general: 'Outlet dan nama kategori wajib diisi' })
    }

    const category = await prisma.category.create({
      data: {
        outletId: outlet_id,
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        description,
        color,
        sort_order: parseInt(sort_order),
        is_active,
      },
    })

    return success(category, 'Kategori berhasil ditambahkan', 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

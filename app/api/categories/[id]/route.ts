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

    const category = await prisma.category.findUnique({
      where: { id: params.id },
      include: {
        _count: { select: { products: true } },
      },
    })

    if (!category) return notFound('Kategori tidak ditemukan')

    return success(category)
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
    const { name, description, color, sort_order, is_active } = body

    const existing = await prisma.category.findUnique({ where: { id: params.id } })
    if (!existing) return notFound('Kategori tidak ditemukan')

    const category = await prisma.category.update({
      where: { id: params.id },
      data: {
        name,
        description,
        color,
        sort_order: sort_order !== undefined ? parseInt(sort_order) : undefined,
        is_active,
      },
    })

    return success(category, 'Kategori berhasil diupdate')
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

    const existing = await prisma.category.findUnique({ where: { id: params.id } })
    if (!existing) return notFound('Kategori tidak ditemukan')

    // Cek apakah masih ada produk yang menggunakan kategori ini
    const productCount = await prisma.product.count({
      where: { category_id: params.id },
    })
    if (productCount > 0) {
      return error('Kategori masih digunakan oleh produk', 400)
    }

    await prisma.category.update({
      where: { id: params.id },
      data: { deleted_at: new Date(), is_active: false },
    })

    return success(null, 'Kategori berhasil dihapus')
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

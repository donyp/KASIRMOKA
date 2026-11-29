import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission, getCurrentUser } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('products.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const isActive = searchParams.get('is_active')

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (isActive !== null && isActive !== undefined) where.is_active = isActive === 'true'

    const vouchers = await prisma.voucher.findMany({
      where,
      orderBy: { created_at: 'desc' },
    })

    return success(vouchers)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission('products.create')

    const session = await getCurrentUser()
    if (!session) return error('Unauthorized', 401)

    const body = await req.json()
    const {
      outlet_id,
      code,
      type = 'percent',
      value,
      min_spend = 0,
      max_discount,
      usage_limit,
      usage_per_user = 1,
      start_date,
      end_date,
      is_active = true,
      applies_to = 'all',
    } = body

    if (!outlet_id || !code || !value) {
      return validationError({ general: 'Outlet, kode voucher, dan nilai wajib diisi' })
    }

    // Cek kode voucher unik
    const existing = await prisma.voucher.findUnique({ where: { code } })
    if (existing) {
      return validationError({ code: 'Kode voucher sudah digunakan' })
    }

    const voucher = await prisma.voucher.create({
      data: {
        outletId: outlet_id,
        code: code.toUpperCase(),
        type,
        value: parseFloat(value),
        min_spend: parseFloat(min_spend),
        max_discount: max_discount ? parseFloat(max_discount) : null,
        usage_limit: usage_limit ? parseInt(usage_limit) : null,
        usage_per_user: parseInt(usage_per_user),
        start_date: start_date ? new Date(start_date) : new Date(),
        end_date: end_date ? new Date(end_date) : null,
        is_active,
        applies_to,
        created_by: session.user.id,
      },
    })

    return success(voucher, 'Voucher berhasil dibuat', 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

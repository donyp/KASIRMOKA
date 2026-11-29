import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('transactions.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (status) where.status = status

    const [shifts, total] = await Promise.all([
      prisma.shift.findMany({
        where,
        include: {
          user: { select: { id: true, full_name: true } },
          _count: { select: { transactions: true } },
        },
        orderBy: { opened_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.shift.count({ where }),
    ])

    return success(shifts, null, 200, {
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
    await requirePermission('shifts.manage')

    const body = await req.json()
    const { outlet_id, user_id, shift_name, opening_cash } = body

    if (!outlet_id || !user_id || !shift_name || opening_cash === undefined) {
      return validationError({ general: 'Outlet, user, nama shift, dan uang awal wajib diisi' })
    }

    // Cek apakah sudah ada shift open untuk user ini
    const existingOpen = await prisma.shift.findFirst({
      where: {
        userId: user_id,
        status: 'open',
      },
    })
    if (existingOpen) {
      return error('Anda sudah memiliki shift yang sedang buka', 400)
    }

    const shift = await prisma.shift.create({
      data: {
        outletId: outlet_id,
        userId: user_id,
        shift_name,
        opening_cash: parseFloat(opening_cash),
        status: 'open',
      },
      include: {
        user: { select: { id: true, full_name: true } },
      },
    })

    return success(shift, 'Shift berhasil dibuka', 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

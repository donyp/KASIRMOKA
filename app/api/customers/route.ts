import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('customers.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (search) {
      where.OR = [
        { full_name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { customer_code: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: { loyalty: true },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ])

    return success(customers, null, 200, {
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
    await requirePermission('customers.create')

    const body = await req.json()
    const {
      outlet_id,
      full_name,
      email,
      phone,
      birth_date,
      gender,
      address,
      member_tier = 'bronze',
    } = body

    if (!outlet_id || !full_name) {
      return validationError({ general: 'Outlet dan nama lengkap wajib diisi' })
    }

    // Generate customer code
    const count = await prisma.customer.count({ where: { outletId: outlet_id } })
    const customer_code = `CUST-${String(count + 1).padStart(4, '0')}`

    const customer = await prisma.customer.create({
      data: {
        outletId: outlet_id,
        customer_code,
        full_name,
        email,
        phone,
        birth_date: birth_date ? new Date(birth_date) : null,
        gender,
        address,
        member_tier,
      },
      include: { loyalty: true },
    })

    return success(customer, 'Pelanggan berhasil ditambahkan', 201)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

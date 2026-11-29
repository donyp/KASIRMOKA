import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'

export async function POST(req: NextRequest) {
  try {
    await requirePermission('products.read')

    const body = await req.json()
    const { code, outlet_id, grand_total } = body

    if (!code || !outlet_id || grand_total === undefined) {
      return validationError({ general: 'Kode voucher, outlet, dan total transaksi wajib diisi' })
    }

    const voucher = await prisma.voucher.findFirst({
      where: {
        code: code.toUpperCase(),
        outletId: outlet_id,
        is_active: true,
        start_date: { lte: new Date() },
        ...(grand_total > 0 ? { min_spend: { lte: parseFloat(grand_total) } } : {}),
      },
    })

    if (!voucher) {
      return error('Voucher tidak valid atau kadaluarsa', 400)
    }

    // Cek usage limit
    if (voucher.usage_limit && voucher.used_count >= voucher.usage_limit) {
      return error('Voucher telah mencapai batas penggunaan', 400)
    }

    // Hitung diskon
    let discountAmount = 0
    if (voucher.type === 'percent') {
      discountAmount = (parseFloat(grand_total) * voucher.value) / 100
      if (voucher.max_discount && discountAmount > voucher.max_discount) {
        discountAmount = voucher.max_discount
      }
    } else if (voucher.type === 'fixed_amount') {
      discountAmount = voucher.value
    }

    return success({
      code: voucher.code,
      type: voucher.type,
      discount_amount: Math.round(discountAmount * 100) / 100,
      max_discount: voucher.max_discount ? Number(voucher.max_discount) : null,
      message: `Diskon ${voucher.value}${voucher.type === 'percent' ? '%' : ''} berhasil diterapkan`,
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

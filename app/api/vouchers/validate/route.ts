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
    const voucherValue = Number(voucher.value)
    const voucherMaxDiscount = voucher.max_discount ? Number(voucher.max_discount) : null
    if (voucher.type === 'percent') {
      discountAmount = (parseFloat(grand_total) * voucherValue) / 100
      if (voucherMaxDiscount && discountAmount > voucherMaxDiscount) {
        discountAmount = voucherMaxDiscount
      }
    } else if (voucher.type === 'fixed_amount') {
      discountAmount = voucherValue
    }

    return success({
      code: voucher.code,
      type: voucher.type,
      discount_amount: Math.round(discountAmount * 100) / 100,
      max_discount: voucherMaxDiscount,
      message: `Diskon ${voucherValue}${voucher.type === 'percent' ? '%' : ''} berhasil diterapkan`,
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

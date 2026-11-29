import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, notFound } from '@/lib/response'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission('transactions.read')

    const tx = await prisma.transaction.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { id: true, full_name: true } },
        customer: true,
        items: {
          include: { product: true, variant: true },
        },
        payments: true,
        voucherUsages: { include: { voucher: true } },
      },
    })

    if (!tx) return notFound('Transaksi tidak ditemukan')

    return success({
      ...tx,
      subtotal: Number(tx.subtotal),
      discount_amount: Number(tx.discount_amount),
      tax_amount: Number(tx.tax_amount),
      service_charge: Number(tx.service_charge),
      grand_total: Number(tx.grand_total),
      amount_paid: Number(tx.amount_paid),
      change_amount: Number(tx.change_amount),
      items: tx.items.map((i) => ({
        ...i,
        price_sell: Number(i.price_sell),
        price_cost: i.price_cost ? Number(i.price_cost) : null,
        discount_amount: Number(i.discount_amount),
        tax_amount: Number(i.tax_amount),
        subtotal: Number(i.subtotal),
        total: Number(i.total),
      })),
      payments: tx.payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
      })),
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

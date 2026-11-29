import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, notFound, validationError } from '@/lib/response'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission('shifts.manage')

    const body = await req.json()
    const { closing_cash, notes } = body

    if (closing_cash === undefined) {
      return validationError({ closing_cash: 'Uang tutup wajib diisi' })
    }

    const shift = await prisma.shift.findUnique({
      where: { id: params.id },
      include: {
        transactions: {
          include: { payments: true },
        },
      },
    })

    if (!shift) return notFound('Shift tidak ditemukan')
    if (shift.status === 'closed') {
      return error('Shift sudah ditutup', 400)
    }

    // Hitung total transaksi tunai dalam shift
    const cashTransactions = shift.transactions.filter(
      (t) => t.payment_status === 'paid'
    )
    const systemCash = cashTransactions.reduce((sum, t) => {
      const cashPayment = t.payments?.find((p: any) => p.method === 'cash')
      return sum + (cashPayment ? Number(cashPayment.amount) : 0)
    }, 0)

    const closing = parseFloat(closing_cash)
    const difference = closing - systemCash

    const updated = await prisma.shift.update({
      where: { id: params.id },
      data: {
        closing_cash: closing,
        system_cash: systemCash,
        cash_difference: difference,
        status: 'closed',
        closed_at: new Date(),
        notes: notes || null,
      },
      include: {
        user: { select: { id: true, full_name: true } },
      },
    })

    // Buat cash drawer record
    await prisma.cashDrawer.create({
      data: {
        shift_id: params.id,
        cash_count: closing,
        total_expected: systemCash,
        total_actual: closing,
        difference,
        closed_by: shift.user_id,
        closed_at: new Date(),
        notes,
      },
    })

    return success({
      ...updated,
      opening_cash: Number(updated.opening_cash),
      closing_cash: Number(updated.closing_cash),
      system_cash: Number(updated.system_cash),
      cash_difference: Number(updated.cash_difference),
    }, 'Shift berhasil ditutup')
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

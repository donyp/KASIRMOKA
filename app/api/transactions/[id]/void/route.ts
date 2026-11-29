import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, notFound } from '@/lib/response'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission('transactions.void')

    const body = await req.json()
    const { reason } = body

    const tx = await prisma.transaction.findUnique({
      where: { id: params.id },
      include: { items: true },
    })

    if (!tx) return notFound('Transaksi tidak ditemukan')
    if (tx.payment_status === 'voided') {
      return error('Transaksi sudah dibatalkan', 400)
    }

    await prisma.$transaction(async (ptx) => {
      // Kembalikan stok
      for (const item of tx.items) {
        if (item.product_variant_id) {
          await ptx.productVariant.update({
            where: { id: item.product_variant_id },
            data: { stock: { increment: Math.floor(item.qty) } },
          })
        } else {
          await ptx.product.update({
            where: { id: item.product_id },
            data: { stock: { increment: Math.floor(item.qty) } },
          })
        }

        await ptx.stockMutation.create({
          data: {
            outlet_id: tx.outlet_id,
            product_id: item.product_id,
            product_variant_id: item.product_variant_id || null,
            user_id: tx.user_id,
            type: 'in',
            reference_type: 'void',
            reference_id: tx.id,
            qty_change: Math.floor(item.qty),
            qty_after: 0,
            notes: `Void transaksi ${tx.transaction_code}: ${reason || '-'}`,
          },
        })
      }

      // Tandai transaksi sebagai void
      await ptx.transaction.update({
        where: { id: params.id },
        data: {
          payment_status: 'voided',
          transaction_type: 'return',
          notes: tx.notes ? `${tx.notes} | Void: ${reason}` : `Void: ${reason}`,
        },
      })
    })

    return success(null, 'Transaksi berhasil dibatalkan')
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

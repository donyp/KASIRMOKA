import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('reports.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')
    const groupBy = searchParams.get('group_by') || 'day'

    const where: any = {
      payment_status: 'paid',
      transaction_type: 'sale',
    }
    if (outletId) where.outlet_id = outletId
    if (startDate || endDate) {
      where.transaction_date = {}
      if (startDate) where.transaction_date.gte = new Date(startDate)
      if (endDate) where.transaction_date.lte = new Date(endDate)
    }

    const transactions = await prisma.transaction.findMany({
      where,
      select: {
        transaction_date: true,
        grand_total: true,
      },
      orderBy: { transaction_date: 'asc' },
    })

    // Group data
    const grouped: Record<string, { total_sales: number; transaction_count: number }> = {}

    for (const tx of transactions) {
      let dateKey: string
      const date = new Date(tx.transaction_date)

      if (groupBy === 'day') {
        dateKey = date.toISOString().split('T')[0]
      } else if (groupBy === 'week') {
        const weekStart = new Date(date)
        weekStart.setDate(date.getDate() - date.getDay())
        dateKey = weekStart.toISOString().split('T')[0]
      } else {
        dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      }

      if (!grouped[dateKey]) {
        grouped[dateKey] = { total_sales: 0, transaction_count: 0 }
      }
      grouped[dateKey].total_sales += Number(tx.grand_total)
      grouped[dateKey].transaction_count += 1
    }

    const data = Object.entries(grouped).map(([date, val]) => ({
      date,
      ...val,
      average_transaction: val.transaction_count > 0
        ? Math.round(val.total_sales / val.transaction_count)
        : 0,
    }))

    const totalSales = data.reduce((sum, d) => sum + d.total_sales, 0)
    const totalCount = data.reduce((sum, d) => sum + d.transaction_count, 0)

    return success({
      data,
      summary: {
        total_sales: totalSales,
        transaction_count: totalCount,
        average_transaction: totalCount > 0 ? Math.round(totalSales / totalCount) : 0,
      },
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

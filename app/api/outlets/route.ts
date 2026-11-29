import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('reports.read')

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('user_id')

    const outlets = await prisma.outlet.findMany({
      where: {
        is_active: true,
        ...(userId ? { users: { some: { id: userId } } } : {}),
      },
      include: {
        _count: { select: { users: true, products: true, transactions: true } },
      },
      orderBy: { name: 'asc' },
    })

    return success(outlets)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

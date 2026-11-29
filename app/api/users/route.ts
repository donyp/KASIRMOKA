import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('users.manage')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')

    const users = await prisma.user.findMany({
      where: {
        ...(outletId ? { outlet_id: outletId } : {}),
        is_active: true,
      },
      include: {
        outlet: { select: { id: true, name: true } },
        userRoles: { include: { role: true } },
      },
      orderBy: { created_at: 'desc' },
    })

    return success(users)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

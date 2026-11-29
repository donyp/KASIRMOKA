import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('settings.manage')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')

    if (!outletId) return validationError({ outlet_id: 'Outlet wajib diisi' })

    const settings = await prisma.setting.findMany({
      where: { outletId: outletId },
    })

    return success(settings)
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requirePermission('settings.manage')

    const body = await req.json()
    const { outlet_id, key, value, value_type } = body

    if (!outlet_id || !key || value === undefined) {
      return validationError({ general: 'Outlet, key, dan value wajib diisi' })
    }

    // Cari setting existing
    const existing = await prisma.setting.findFirst({
      where: { outletId: outlet_id, key },
    })

    let setting
    if (existing) {
      setting = await prisma.setting.update({
        where: { id: existing.id },
        data: {
          value: String(value),
          value_type: value_type || 'string',
          updated_at: new Date(),
        },
      })
    } else {
      setting = await prisma.setting.create({
        data: {
          outletId: outlet_id,
          key,
          value: String(value),
          value_type: value_type || 'string',
        },
      })
    }

    return success(setting, 'Pengaturan tersimpan')
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    return error('Terjadi kesalahan server', 500)
  }
}

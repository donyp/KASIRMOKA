import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword } from '@/lib/bcrypt'
import { signAccessToken, signRefreshToken, setTokenCookies } from '@/lib/auth'
import { success, error, validationError, unauthorized } from '@/lib/response'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, outlet_slug } = body

    if (!email || !password) {
      return validationError({ email: 'Email dan sandi wajib diisi' })
    }

    // Cari user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        outlet: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: true },
                },
              },
            },
            outlet: true,
          },
        },
      },
    })

    if (!user || !user.is_active) {
      return unauthorized('Email atau sandi salah')
    }

    const passwordValid = await comparePassword(password, user.password_hash)
    if (!passwordValid) {
      return unauthorized('Email atau sandi salah')
    }

    // Tentukan outlet
    let targetOutlet = user.outlet
    if (outlet_slug) {
      const userOutlet = user.userRoles.find((ur) => ur.outlet.slug === outlet_slug)
      if (!userOutlet) {
        return error('Outlet tidak ditemukan atau tidak memiliki akses', 403)
      }
      targetOutlet = userOutlet.outlet
    }

    if (!targetOutlet || !targetOutlet.is_active) {
      return error('Outlet tidak aktif', 403)
    }

    // Ambil permissions dari semua role user di outlet target
    const userRole = user.userRoles.find((ur) => ur.outlet_id === targetOutlet.id)
    const permissions = userRole
      ? userRole.role.rolePermissions.map((rp) => rp.permission.name)
      : []

    const payload = {
      userId: user.id,
      email: user.email,
      role: userRole?.role.name || 'kasir',
      outletId: targetOutlet.id,
    }

    const accessToken = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)

    setTokenCookies(accessToken, refreshToken)

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    })

    return success(
      {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          roles: user.userRoles.map((ur) => ({
            role: ur.role.name,
            outlet_id: ur.outlet_id,
            outlet_name: ur.outlet.name,
          })),
          permissions,
        },
        outlet: targetOutlet,
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: 900,
      },
      'Login berhasil'
    )
  } catch (err: any) {
    console.error('Login error:', err)
    return error('Terjadi kesalahan server', 500)
  }
}

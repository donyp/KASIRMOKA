import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'default-secret-change-in-production'
const JWT_REFRESH_SECRET = process.env.NEXTAUTH_REFRESH_SECRET || process.env.NEXTAUTH_SECRET || 'default-secret-change-in-production'
const ACCESS_TTL = '15m'
const REFRESH_TTL = '7d'

if (!JWT_SECRET) {
  throw new Error('NEXTAUTH_SECRET environment variable is required')
}

export interface TokenPayload {
  userId: string
  email: string
  role: string
  outletId: string
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TTL })
}

export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL })
}

export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload
  } catch {
    return null
  }
}

export function verifyRefreshToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload
  } catch {
    return null
  }
}

export function setTokenCookies(accessToken: string, refreshToken: string): void {
  const cookieStore = cookies()
  cookieStore.set('access_token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 15 * 60, // 15 minutes
  })
  cookieStore.set('refresh_token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  })
}

export function clearTokenCookies(): void {
  const cookieStore = cookies()
  cookieStore.set('access_token', '', { path: '/', maxAge: 0 })
  cookieStore.set('refresh_token', '', { path: '/', maxAge: 0 })
}

export async function getCurrentUser(): Promise<{
  user: any
  outlet: any
  permissions: string[]
} | null> {
  const cookieStore = cookies()
  const token = cookieStore.get('access_token')?.value

  if (!token) return null

  const payload = verifyAccessToken(token)
  if (!payload) return null

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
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

  if (!user || !user.is_active) return null

  const permissions = user.userRoles.flatMap((ur) =>
    ur.role.rolePermissions.map((rp) => rp.permission.name)
  )

  return {
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      phone: user.phone,
      roles: user.userRoles.map((ur) => ({
        role: ur.role.name,
        outlet_id: ur.outletId,
        outlet_name: ur.outlet.name,
      })),
      permissions,
    },
    outlet: user.outlet,
    permissions,
  }
}

export async function requireAuth(): Promise<{
  user: any
  outlet: any
  permissions: string[]
}> {
  const session = await getCurrentUser()
  if (!session) {
    throw new Error('UNAUTHORIZED')
  }
  return session
}

export async function requirePermission(permission: string): Promise<void> {
  const session = await requireAuth()
  if (!session.permissions.includes(permission)) {
    throw new Error('FORBIDDEN')
  }
}

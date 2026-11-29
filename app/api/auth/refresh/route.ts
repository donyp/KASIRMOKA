import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '@/lib/auth'
import { success, error, unauthorized } from '@/lib/response'

export async function POST(req: NextRequest) {
  try {
    // Baca refresh token dari cookie (httpOnly)
    const cookieStore = cookies()
    const refreshToken = cookieStore.get('refresh_token')?.value

    if (!refreshToken) {
      return unauthorized('Refresh token diperlukan')
    }

    const payload = verifyRefreshToken(refreshToken)
    if (!payload) {
      return unauthorized('Refresh token tidak valid atau kedaluarsa')
    }

    const accessToken = signAccessToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      outletId: payload.outletId,
    })
    const newRefreshToken = signRefreshToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      outletId: payload.outletId,
    })

    const response = success({
      access_token: accessToken,
      refresh_token: newRefreshToken,
      expires_in: 900,
    })

    // Set httpOnly cookies on the response
    response.cookies.set('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60, // 15 minutes
    })
    response.cookies.set('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch (err: any) {
    return unauthorized('Gagal refresh token')
  }
}

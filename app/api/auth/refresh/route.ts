import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { verifyRefreshToken, signAccessToken, signRefreshToken, setTokenCookies } from '@/lib/auth'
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

    setTokenCookies(accessToken, newRefreshToken)

    return success({
      access_token: accessToken,
      refresh_token: newRefreshToken,
      expires_in: 900,
    })
  } catch (err: any) {
    return unauthorized('Gagal refresh token')
  }
}

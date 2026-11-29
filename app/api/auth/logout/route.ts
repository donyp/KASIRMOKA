import { NextRequest } from 'next/server'
import { success } from '@/lib/response'

export async function POST(req: NextRequest) {
  const response = success(null, 'Berhasil keluar')

  // Clear httpOnly cookies on the response
  response.cookies.set('access_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  response.cookies.set('refresh_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })

  return response
}

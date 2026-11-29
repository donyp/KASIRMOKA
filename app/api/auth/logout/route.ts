import { NextRequest } from 'next/server'
import { clearTokenCookies } from '@/lib/auth'
import { success } from '@/lib/response'

export async function POST() {
  clearTokenCookies()
  return success(null, 'Berhasil keluar')
}

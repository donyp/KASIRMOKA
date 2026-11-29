import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/bcrypt'
import { success, error, validationError } from '@/lib/response'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { token, password } = body

    if (!token || !password) {
      return validationError({ general: 'Token dan sandi baru wajib diisi' })
    }

    // TODO: Validasi token reset password dari database/email
    // Untuk sementara return error (fitur perlu implementasi email token)

    return error('Fitur reset sandi belum tersedia', 501)
  } catch (err: any) {
    return error('Terjadi kesalahan server', 500)
  }
}

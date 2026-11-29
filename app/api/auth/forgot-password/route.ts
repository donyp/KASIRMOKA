import { NextRequest } from 'next/server'
import { success, error } from '@/lib/response'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = body

    if (!email) {
      return error('Email wajib diisi', 400)
    }

    // TODO: Implementasi email reset password via SMTP/SendGrid
    // Untuk sekarang hanya return success (tidak reveal apakah email ada atau tidak)

    return success(null, 'Jika email terdaftar, instruksi reset sandi telah dikirim')
  } catch (err: any) {
    return error('Terjadi kesalahan server', 500)
  }
}

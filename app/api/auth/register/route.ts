import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/bcrypt'
import { success, error, validationError } from '@/lib/response'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, full_name, outlet_name } = body

    if (!email || !password || !full_name || !outlet_name) {
      return validationError({ general: 'Email, sandi, nama lengkap, dan nama outlet wajib diisi' })
    }

    // Cek email sudah ada
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return validationError({ email: 'Email sudah terdaftar' })
    }

    // Buat outlet baru dengan slug unik
    const baseSlug = outlet_name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`

    const outlet = await prisma.outlet.create({
      data: {
        name: outlet_name,
        slug: uniqueSlug,
        is_active: true,
      },
    })

    const passwordHash = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        email,
        password_hash: passwordHash,
        full_name,
        is_active: true,
        outlet_id: outlet.id,
      },
    })

    // Assign role kasir default
    const kasirRole = await prisma.role.findFirst({ where: { name: 'kasir' } })
    if (kasirRole) {
      await prisma.userRole.create({
        data: {
          user_id: user.id,
          role_id: kasirRole.id,
          outlet_id: outlet.id,
        },
      })
    }

    return success(
      {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        outlet_id: outlet.id,
      },
      'Akun berhasil dibuat'
    )
  } catch (err: any) {
    console.error('Register error:', err)
    return error('Terjadi kesalahan server', 500)
  }
}
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Mail, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [outletSlug, setOutletSlug] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { addToast } = useToast()
  const { login, isLoading, getRedirectPath } = useAuth()
  const redirectPath = getRedirectPath()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await api.post('/api/auth/login', {
        email,
        password,
        outlet_slug: outletSlug || undefined,
      })

      const { user, outlet, access_token, refresh_token } = response.data.data

      login({
        user,
        outlet,
        access_token,
        refresh_token,
      })

      addToast({
        title: 'Selamat datang',
        description: `Halo, ${user.full_name}`,
        variant: 'success',
      })

      // Redirect sesuai role: kasir langsung ke POS, admin/owner ke dashboard
      router.push(loginRedirectPath || '/dashboard')
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Login gagal. Silakan coba lagi.'
      addToast({
        title: 'Login gagal',
        description: message,
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-gray-200 p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 8a2 2 0 110-4 2 2 0 000 4z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">KasirWeb</h1>
          </div>
          <p className="text-gray-600 text-sm">Sistem kasir modern untuk UMKM</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="nama@tokosaya.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            icon={<Mail className="w-4 h-4 text-gray-400" />}
          />

          <Input
            label="Kode Outlet (slug)"
            type="text"
            placeholder="toko-sembako-sejahtera"
            value={outletSlug}
            onChange={(e) => setOutletSlug(e.target.value)}
            helperText="Kosongkan jika hanya memiliki satu outlet"
          />

          <Input
            label="Sandi"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            icon={<Lock className="w-4 h-4 text-gray-400" />}
          />

          <Button
            type="submit"
            className="w-full py-3 text-base bg-blue-600 hover:bg-blue-700 disabled:opacity-70"
            disabled={loading || isLoading}
          >
            {loading || isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.303V4.669h12V6a5 5 0 01-8.848 5.158zm-.652 6.36A3.001 3.001 0 0119.416 15a3 3 0 01-8.568-0.338A3 3 0 005 11.263A3 3 0 005 15c0 1.239.38 2.388.978 3.303zm10.324 0A3 3 0 0113.684 15c0-.805.243-1.56.678-2.208A3 3 0 0013 13c0-.805-.243-1.56-.678-2.208A3 3 0 0113 9c0-.805.243-1.56.678-2.208A3 3 0 0013 7c0-.805-.243-1.56-.678-2.208A3 3 0 0113 5c0-.805-.243-1.56.678-2.208A3 3 0 0013 3c0-.805-.243-1.56-.678-2.208A3 3 0 0113 1c0-.805-.243-1.56-.678-2.208A3 3 0 0013 1c0-.805-.243-1.56-.678-2.208A3 3 0 0113 1c0-.805-.243-1.56-.678-2.208A3 3 0 0013 1c0-.805-.243-1.56-.678-2.208" />
                </svg>
                Memproses...
              </>
            ) : (
              <>
                Masuk <ArrowRight className="ml-2 w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Belum punya akun?{' '}
          <Link href="/register" className="text-blue-600 hover:text-blue-500 font-medium">
            Daftar sekarang
          </Link>
        </p>

        <p className="mt-2 text-center text-sm text-gray-500">
          <Link href="/forgot-password" className="text-blue-600 hover:text-blue-500 font-medium">
            Lupa sandi?
          </Link>
        </p>
      </div>
    </div>
  )
}

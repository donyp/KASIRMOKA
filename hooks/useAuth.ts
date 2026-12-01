'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAuthStore } from '@/lib/store'
import { api } from '@/lib/api'

export function useAuth() {
  const [isLoading, setIsLoading] = useState(true)

  const storeUser = useAuthStore((state) => state.user)
  const storeOutlet = useAuthStore((state) => state.outlet)
  const storeSetAuth = useAuthStore((state) => state.setAuth)
  const storeClearAuth = useAuthStore((state) => state.clearAuth)
  const storeHasPermission = useAuthStore((state) => state.hasPermission)
  const storeHasRole = useAuthStore((state) => state.hasRole)

  // Sinkronisasi user dari server (cookie-based auth)
  useEffect(() => {
    // Skip session check on auth pages
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/login')) {
      setIsLoading(false)
      return
    }

    const loadSession = async () => {
      try {
        const response = await api.get('/api/auth/me')
        const { user, outlet, permissions } = response.data.data

        storeSetAuth({
          user,
          outlet,
          access_token: 'authenticated',
          refresh_token: 'authenticated',
        })
      } catch (err: any) {
        // Jika 401 atau gagal, clear auth
        storeClearAuth()
      } finally {
        setIsLoading(false)
      }
    }

    loadSession()
  }, [storeSetAuth, storeClearAuth])

  const login = useCallback(async (data: {
    user: any
    outlet: any
    access_token: string
    refresh_token: string
  }) => {
    storeSetAuth({
      user: data.user,
      outlet: data.outlet,
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    })
  }, [storeSetAuth])

  const logout = useCallback(() => {
    storeClearAuth()
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }, [storeClearAuth])

  // Tentukan halaman tujuan setelah login berdasarkan role tertinggi
  const getRedirectPath = useCallback((): string => {
    const roles = storeUser?.roles?.map((r: any) => r.role) ?? []
    if (roles.includes('kasir') && !roles.includes('super_admin') && !roles.includes('admin_cabang')) {
      return '/pos'
    }
    return '/dashboard'
  }, [storeUser])

  return {
    user: storeUser,
    outlet: storeOutlet,
    isAuthenticated: !!storeUser,
    isLoading,
    login,
    logout,
    clearAuth: logout,
    getRedirectPath,
    setOutlet: (outlet: any) => {
      const current = useAuthStore.getState()
      if (current.user) {
        storeSetAuth({
          user: current.user,
          outlet,
          access_token: current.access_token || '',
          refresh_token: current.refresh_token || '',
        })
      }
    },
    hasPermission: storeHasPermission,
    hasRole: storeHasRole,
    isSuperAdmin: storeUser?.roles?.some((r: any) => r.role === 'super_admin') ?? false,
    isAdmin: storeUser?.roles?.some((r: any) => r.role === 'admin_cabang' || r.role === 'super_admin') ?? false,
    isKasir: storeUser?.roles?.some((r: any) => r.role === 'kasir') ?? false,
  }
}

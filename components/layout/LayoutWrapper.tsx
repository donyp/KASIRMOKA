'use client'

import { usePathname } from 'next/navigation'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'
import { AuthGuard } from '../auth/AuthGuard'

// Routes yang tidak perlu sidebar/topbar (auth pages)
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password']

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAuthPage = authRoutes.some((route) => pathname?.startsWith(route))

  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <AuthGuard>
      <Topbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 lg:ml-64">
          {children}
        </main>
      </div>
    </AuthGuard>
  )
}

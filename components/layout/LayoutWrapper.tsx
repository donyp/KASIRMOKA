'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'
import { AuthGuard } from '../auth/AuthGuard'
import { cn } from '@/lib/utils'

// Routes yang tidak perlu sidebar/topbar (auth pages)
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password']

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAuthPage = authRoutes.some((route) => pathname?.startsWith(route))
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Listen for sidebar collapse changes
  useEffect(() => {
    const handleToggle = (e: CustomEvent) => {
      setIsCollapsed(e.detail.collapsed)
    }
    window.addEventListener('sidebar-toggle', handleToggle as EventListener)
    return () => window.removeEventListener('sidebar-toggle', handleToggle as EventListener)
  }, [])

  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <AuthGuard>
      <div className="flex-1 flex overflow-hidden">
        <Sidebar onCollapseChange={setIsCollapsed} />
        <div
          className={cn(
            'flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out',
            isCollapsed ? 'lg:ml-16' : 'lg:ml-64'
          )}
        >
          <Topbar />
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}

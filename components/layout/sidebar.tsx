'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  Users,
  Box,
  TrendingUp,
  Clock,
  Settings,
  LogOut,
  Menu,
  ChevronLeft,
  Building2,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

interface NavItem {
  title: string
  href: string
  icon: React.ElementType
  permission?: string
  role?: string
}

const navItems: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, permission: 'reports.read' },
  { title: 'POS Kasir', href: '/pos', icon: ShoppingCart, permission: 'transactions.create' },
  { title: 'Transaksi', href: '/transactions', icon: CreditCard, permission: 'transactions.read' },
  { title: 'Produk', href: '/products', icon: Box, permission: 'products.read' },
  { title: 'Pelanggan', href: '/customers', icon: Users, permission: 'customers.read' },
  { title: 'Laporan', href: '/reports', icon: TrendingUp, permission: 'reports.read' },
  { title: 'Shift', href: '/shifts', icon: Clock, permission: 'transactions.read' },
  { title: 'Pengaturan', href: '/settings', icon: Settings, permission: 'users.manage' },
]

export function Sidebar() {
  const { user, outlet, hasPermission, setOutlet, clearAuth } = useAuth()
  const pathname = usePathname()

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)
  const [isOutletMenuOpen, setIsOutletMenuOpen] = React.useState(false)

  // Tangkap semua outlets dari roles user
  const userOutlets = user?.roles?.map((r) => ({
    id: r.outlet_id,
    name: r.outlet_name,
  })) ?? []

  const isActive = (href: string) => pathname === href

  const handleSwitchOutlet = (selectedOutlet: { id: string; name: string }) => {
    setOutlet(selectedOutlet)
    setIsOutletMenuOpen(false)
  }

  return (
    <>
      {/* Tombol hamburger (hanya mobile) */}
      <button
        className="lg:hidden flex items-center justify-center w-10 h-10 text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Buka menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* ==================== DESKTOP SIDEBAR (selalu visible di lg+) ==================== */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 border-r border-gray-700 flex flex-col',
          'transition-transform duration-200'
        )}
      >
        {/* Header sidebar */}
        <div className="h-16 flex items-center justify-center px-4 border-b border-gray-700 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2" prefetch>
            <div className="w-9 h-9 bg-blue-600 rounded flex items-center justify-center shadow-lg shadow-blue-500/30">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-sm leading-tight hidden sm:block">
              KasirWeb
            </span>
          </Link>
        </div>

        {/* Outlet switcher (desktop) */}
        {userOutlets.length > 1 && (
          <div className="px-3 py-3 border-b border-gray-700 bg-gray-900/50">
            <button
              onClick={() => setIsOutletMenuOpen(!isOutletMenuOpen)}
              className="w-full flex items-center justify-between px-2 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm text-gray-200 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span className="truncate w-full">{outlet?.name || 'Pilih outlet'}</span>
              </div>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {isOutletMenuOpen && (
              <div className="mt-1 space-y-1">
                {userOutlets.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => handleSwitchOutlet(o)}
                    className={cn(
                      'w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded transition-colors',
                      outlet?.id === o.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                    )}
                  >
                    {outlet?.id === o.id && <CheckCircle className="w-3.5 h-3.5" />}
                    <span className={cn('truncate', outlet?.id === o.id ? 'font-medium' : '')}>
                      {o.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigasi menu */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const hasAccess = !item.permission || hasPermission(item.permission)
            if (!hasAccess) return null

            const active = isActive(item.href)

            return (
              <Link
                key={item.title}
                href={item.href}
                prefetch
                className={cn(
                  'group flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                )}
              >
                <item.icon className={cn('w-5 h-5 shrink-0 transition-transform', active && 'text-white')} />
                <span className={cn('font-medium', active && 'font-semibold')}>
                  {item.title}
                </span>
              </Link>
            )
          })}
        </nav>

        {/* Footer sidebar */}
        <div className="p-3 border-t border-gray-700 shrink-0">
          <button
            onClick={() => clearAuth()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
          <div className="mt-2">
            <p className="text-xs font-medium text-gray-300">{user?.full_name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.roles?.[0]?.role}</p>
          </div>
        </div>
      </aside>

      {/* ==================== MOBILE DRAWER ==================== */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 bg-gray-800 border-r border-gray-700 flex flex-col',
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
          'transition-transform duration-200 lg:hidden'
        )}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-700 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-sm">KasirWeb</span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-8 h-8 rounded hover:bg-gray-700 text-gray-400"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {userOutlets.length > 1 && (
          <div className="px-3 py-3 border-b border-gray-700 bg-gray-900/50">
            <button
              onClick={() => setIsOutletMenuOpen(!isOutletMenuOpen)}
              className="w-full flex items-center justify-between px-2 py-2 bg-gray-800 rounded text-sm text-gray-200"
            >
              <span>{outlet?.name || 'Outlet'}</span>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        )}

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const hasAccess = !item.permission || hasPermission(item.permission)
            if (!hasAccess) return null

            const active = isActive(item.href)

            return (
              <Link
                key={item.title}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                prefetch
                className={cn(
                  'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors',
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                )}
              >
                <item.icon className={cn('w-5 h-5 shrink-0', active && 'text-white')} />
                <span>{item.title}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-gray-700 shrink-0">
          <button
            onClick={() => clearAuth()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  )
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      className={cn(className)}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  )
}

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  TrendingUp,
  ShoppingCart,
  CreditCard,
  AlertCircle,
  Clock,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/api'
import { formatRupiah, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { usePageData } from '@/hooks/usePageData'

interface DashboardStats {
  total_sales: number
  transaction_count: number
  average_transaction: number
  top_products: Array<{ name: string; qty: number; revenue: number }>
  recent_transactions: Array<{
    transaction_code: string
    customer_name?: string
    grand_total: number
    payment_status: string
    transaction_date: string
  }>
}

export default function DashboardPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const { hasPermission, isKasir } = useAuth()

  useEffect(() => {
    if (isKasir) {
      router.push('/pos')
    }
  }, [isKasir, router])

  if (isKasir) {
    return null
  }

  // Fetch data dengan cache akurat (staleTime 30 detik)
  // Hanya fetch jika user punya permission reports.read
  const { data: stats, isLoading, error } = usePageData<DashboardStats | null>(
    ['dashboard', 'stats'],
    '/api/reports/sales',
    { group_by: 'day' },
    { staleTime: 30_000, enabled: hasPermission('reports.read') }
  )

  // Refetch data jika error (misal token expired sudah ditangani oleh api interceptor)
  useEffect(() => {
    if (error) {
      addToast({
        title: 'Gagal memuat dashboard',
        description: 'Silakan coba lagi atau periksa koneksi',
        variant: 'error',
      })
    }
  }, [error, addToast])

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-3"></div>
        <p className="text-gray-600">Memuat data dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Ringkasan kinerja toko hari ini.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <ShoppingCart className="w-4 h-4 mr-1" /> Semua Transaksi
          </Button>
          <Button size="sm">
            <CreditCard className="w-4 h-4 mr-1" /> Transaksi Baru
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Penjualan</CardTitle>
            <CardDescription>{formatRupiah(stats?.total_sales || 0)}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Hari ini</p>
              <p className="text-lg font-semibold">{stats?.transaction_count || 0} transaksi</p>
            </div>
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
          <CardFooter>
            <Badge variant="success">Naik 12% dari kemarin</Badge>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Transaksi</CardTitle>
            <CardDescription>{formatRupiah(stats?.average_transaction || 0)}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Per pelanggan</p>
              <p className="text-lg font-semibold">{stats?.transaction_count || 0} pelanggan</p>
            </div>
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </CardContent>
          <CardFooter>
            <Badge variant="info">Hari ini</Badge>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Stok Rendah</CardTitle>
            <CardDescription>Perlu segera di-restok</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">3 produk di ambang batas</p>
              <p className="text-lg font-semibold">Tindakan diperlukan</p>
            </div>
            <div className="p-2 bg-red-100 text-red-600 rounded-lg">
              <AlertCircle className="w-5 h-5" />
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" className="w-full">
              Lihat Produk
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Shift Aktif</CardTitle>
            <CardDescription>Buka</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Shift pagi</p>
              <p className="text-lg font-semibold">Kasir aktif</p>
            </div>
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
          <CardFooter>
            <Badge variant="success">Aman</Badge>
          </CardFooter>
        </Card>
      </div>

      {/* Produk Terlaris & Transaksi Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Produk Terlaris</CardTitle>
            <CardDescription>7 hari terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(stats?.top_products || []).map((product, idx) => (
                <div key={product.name} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-medium">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-500">{product.qty} terjual</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatRupiah(product.revenue)}
                  </span>
                </div>
              ))}
              {stats?.top_products?.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">Belum ada data</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Transaksi Terbaru</CardTitle>
            <CardDescription>Riwayat transaksi</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(stats?.recent_transactions || []).map((tx) => (
                <div key={tx.transaction_code} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded border border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {tx.transaction_code}
                    </p>
                    <p className="text-xs text-gray-500">
                      {tx.customer_name || 'Walk-in'} • {formatDate(tx.transaction_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatRupiah(tx.grand_total)}
                    </p>
                    <Badge
                      variant={tx.payment_status === 'paid' ? 'success' : 'warning'}
                    >
                      {tx.payment_status}
                    </Badge>
                  </div>
                </div>
              ))}
              {stats?.recent_transactions?.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">Belum ada transaksi</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

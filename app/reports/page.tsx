'use client'

import { useState } from 'react'
import { TrendingUp, Download, Calendar, DollarSign, ShoppingCart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePageData } from '@/hooks/usePageData'
import { useAuth } from '@/hooks/useAuth'
import { formatRupiah } from '@/lib/utils'

export default function ReportsPage() {
  const { outlet } = useAuth()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [groupBy, setGroupBy] = useState('day')

  const { data, isLoading } = usePageData<any>(
    ['reports', 'sales', startDate, endDate, groupBy],
    '/api/reports/sales',
    {
      outlet_id: outlet?.id,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      group_by: groupBy,
    },
    { staleTime: 60_000 }
  )

  const reportData = data?.data || []
  const summary = data?.summary || { total_sales: 0, transaction_count: 0, average_transaction: 0 }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
        <p className="text-gray-600">Memuat laporan...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Laporan Penjualan</h1>
          <p className="text-gray-600">Analisis kinerja penjualan toko</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-1" /> Export Excel
        </Button>
      </div>

      {/* Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Filter Laporan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              type="date"
              placeholder="Tanggal mulai"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              type="date"
              placeholder="Tanggal akhir"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="day">Per Hari</option>
              <option value="week">Per Minggu</option>
              <option value="month">Per Bulan</option>
            </select>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Tampilkan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Penjualan</CardTitle>
            <CardDescription>Periode terpilih</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900">{formatRupiah(summary.total_sales)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Jumlah Transaksi</CardTitle>
            <CardDescription>Periode terpilih</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900">{summary.transaction_count}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Transaksi</CardTitle>
            <CardDescription>Per transaksi</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900">{formatRupiah(summary.average_transaction)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Detail Penjualan</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-3 py-3 text-left text-gray-600 font-medium">Tanggal</th>
                <th className="px-3 py-3 text-right text-gray-600 font-medium">Total Penjualan</th>
                <th className="px-3 py-3 text-right text-gray-600 font-medium">Jumlah Transaksi</th>
                <th className="px-3 py-3 text-right text-gray-600 font-medium">Rata-rata</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map((row: any, idx: number) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-3">{row.date}</td>
                  <td className="px-3 py-3 text-right font-semibold">{formatRupiah(row.total_sales)}</td>
                  <td className="px-3 py-3 text-right">{row.transaction_count}</td>
                  <td className="px-3 py-3 text-right">{formatRupiah(row.average_transaction)}</td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-gray-500">
                    Tidak ada data penjualan untuk periode ini
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
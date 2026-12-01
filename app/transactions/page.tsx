'use client'

import { useState } from 'react'
import { Search, CreditCard, Calendar, User, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { usePageData } from '@/hooks/usePageData'
import { useAuth } from '@/hooks/useAuth'
import { formatRupiah, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function TransactionsPage() {
  const { outlet } = useAuth()
  const [search, setSearch] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const { data: transactions = [], isLoading } = usePageData<any[]>(
    ['transactions'],
    '/api/transactions',
    {
      outlet_id: outlet?.id,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      limit: 50,
    },
    { staleTime: 30_000 }
  )

  const filtered = transactions.filter((t: any) =>
    t.transaction_code?.toLowerCase().includes(search.toLowerCase()) ||
    t.customer?.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
        <p className="text-gray-600">Memuat transaksi...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Riwayat Transaksi</h1>
          <p className="text-gray-600">Daftar semua transaksi penjualan</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Filter Transaksi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Cari kode transaksi atau pelanggan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Transaksi</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode Transaksi</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Kasir</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tx: any) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-medium font-mono text-sm">
                    {tx.transaction_code}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDate(tx.transaction_date)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {tx.customer?.full_name || 'Walk-in'}
                  </TableCell>
                  <TableCell className="text-sm">
                    {tx.user?.full_name || '-'}
                  </TableCell>
                  <TableCell className="text-right text-sm font-semibold">
                    {formatRupiah(tx.grand_total)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={tx.payment_status === 'paid' ? 'success' : tx.payment_status === 'voided' ? 'danger' : 'warning'}>
                      {tx.payment_status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Tidak ada transaksi ditemukan
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}
'use client'

import { useState } from 'react'
import { Search, Plus, User, Phone, Mail, MapPin } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { usePageData } from '@/hooks/usePageData'
import { useAuth } from '@/hooks/useAuth'
import { formatRupiah } from '@/lib/utils'

export default function CustomersPage() {
  const { outlet, hasPermission } = useAuth()
  const [search, setSearch] = useState('')

  const { data: customers = [], isLoading } = usePageData<any[]>(
    ['customers'],
    '/api/customers',
    { outlet_id: outlet?.id, limit: 50 },
    { staleTime: 60_000 }
  )

  const filtered = customers.filter((c: any) =>
    c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.toLowerCase().includes(search.toLowerCase()) ||
    c.customer_code?.toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
        <p className="text-gray-600">Memuat pelanggan...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Pelanggan</h1>
          <p className="text-gray-600">Database pelanggan dan program loyalitas</p>
        </div>
        {hasPermission('customers.create') && (
          <Button>
            <Plus className="w-4 h-4 mr-1" /> Tambah Pelanggan
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Pelanggan</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Cari nama, telepon, atau kode pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md mb-4"
          />
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Telepon</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-right">Poin</TableHead>
                  <TableHead className="text-right">Total Belanja</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-sm">{c.customer_code}</TableCell>
                    <TableCell className="font-medium">{c.full_name}</TableCell>
                    <TableCell className="text-sm">{c.phone || '-'}</TableCell>
                    <TableCell className="text-sm">{c.email || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={c.member_tier === 'platinum' ? 'info' : c.member_tier === 'gold' ? 'warning' : 'default'}>
                        {c.member_tier}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm">{c.loyalty_points || 0}</TableCell>
                    <TableCell className="text-right text-sm font-semibold">{formatRupiah(c.total_spent)}</TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      Pelanggan tidak ditemukan
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
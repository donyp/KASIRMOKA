'use client'

import { useState } from 'react'
import { Search, Plus, Edit, Trash2, Box, Barcode, Tag } from 'lucide-react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { formatRupiah } from '@/lib/utils'
import { usePageData, usePageMutation } from '@/hooks/usePageData'

export default function ProductsPage() {
  const { addToast } = useToast()
  const [search, setSearch] = useState('')

  // Fetch produk dengan cache akurat
  const { data: products = [], isLoading } = usePageData<any[]>(
    ['products'],
    '/api/products',
    { limit: 100, is_active: true },
    { staleTime: 60_000 } // cache 1 menit
  )

  // Mutation hapus produk dengan invalidasi cache otomatis
  const deleteMutation = usePageMutation(['delete-product'], {
    mutationFn: async (id: string) => {
      await api.delete(`/api/products/${id}`)
      return id
    },
    invalidateQueries: [['products']],
    onSuccess: () => {
      addToast({ title: 'Produk berhasil dihapus', variant: 'success' })
    },
  })

  const handleDeleteClick = (id: string) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return
    deleteMutation.mutate(id)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return
    deleteMutation.mutate(id)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
        <p className="text-gray-600">Memuat produk...</p>
      </div>
    )
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Produk</h1>
          <p className="text-gray-600">Kelola katalog produk dan inventori toko</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-1" /> Tambah Produk
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Produk</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Input
            placeholder="Cari produk, SKU, atau barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md mb-4"
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead className="text-center">SKU</TableHead>
                <TableHead className="text-center">Barcode</TableHead>
                <TableHead className="text-right">Harga Jual</TableHead>
                <TableHead className="text-center">Stok</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    {product.name}
                    <p className="text-xs text-gray-500">{product.category?.name || '-'}</p>
                  </TableCell>
                  <TableCell className="text-center text-sm font-mono text-gray-700">
                    {product.sku}
                  </TableCell>
                  <TableCell className="text-center text-sm font-mono text-gray-500">
                    {product.barcode || '-'}
                  </TableCell>
                  <TableCell className="text-right text-sm font-medium">
                    {formatRupiah(product.price_sell)}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    <Badge
                      variant={
                        product.stock <= product.stock_minimum
                          ? 'danger'
                          : 'success'
                      }
                    >
                      {product.stock}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={product.is_active ? 'success' : 'default'}>
                      {product.is_active ? 'Aktif' : 'Tidak Aktif'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="mr-2"
                      onClick={() => {}}
                    >
                      <Edit className="w-3 h-3 mr-1" /> Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteClick(product.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Produk tidak ditemukan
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

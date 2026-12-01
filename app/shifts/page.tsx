'use client'

import { useState } from 'react'
import { Clock, Plus, DollarSign, CheckCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { usePageData, usePageMutation } from '@/hooks/usePageData'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/api'
import { formatRupiah, formatDate, formatDateTime } from '@/lib/utils'
import { useToast } from '@/components/ui/toast'

export default function ShiftsPage() {
  const { outlet, user } = useAuth()
  const { addToast } = useToast()
  const [showOpenShift, setShowOpenShift] = useState(false)
  const [shiftName, setShiftName] = useState('Pagi')
  const [openingCash, setOpeningCash] = useState('')
  const [processing, setProcessing] = useState(false)

  const { data: shifts = [], isLoading, refetch } = usePageData<any[]>(
    ['shifts'],
    '/api/shifts',
    { outlet_id: outlet?.id, limit: 20 },
    { staleTime: 30_000 }
  )

  const openShiftMutation = usePageMutation(['open-shift'], {
    mutationFn: async (data: any) => {
      const response = await api.post('/api/shifts', data)
      return response.data.data
    },
    invalidateQueries: [['shifts']],
    onSuccess: () => {
      addToast({ title: 'Shift berhasil dibuka', variant: 'success' })
      setShowOpenShift(false)
      setOpeningCash('')
    },
  })

  const handleOpenShift = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!outlet?.id || !user?.id) return
    setProcessing(true)
    try {
      await openShiftMutation.mutate({
        outlet_id: outlet.id,
        user_id: user.id,
        shift_name: shiftName,
        opening_cash: parseFloat(openingCash) || 0,
      })
    } catch (error: any) {
      addToast({
        title: 'Gagal buka shift',
        description: error.response?.data?.error?.message || 'Terjadi kesalahan',
        variant: 'error',
      })
    } finally {
      setProcessing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
        <p className="text-gray-600">Memuat shift...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Shift</h1>
          <p className="text-gray-600">Buka dan tutup shift kasir</p>
        </div>
        <Button onClick={() => setShowOpenShift(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4 mr-1" /> Buka Shift Baru
        </Button>
      </div>

      {/* Open Shift Form */}
      {showOpenShift && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Buka Shift Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleOpenShift} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Shift</label>
                <select
                  value={shiftName}
                  onChange={(e) => setShiftName(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Pagi">Pagi</option>
                  <option value="Siang">Siang</option>
                  <option value="Malam">Malam</option>
                </select>
              </div>
              <Input
                label="Uang Awal (Rp)"
                type="number"
                placeholder="500000"
                value={openingCash}
                onChange={(e) => setOpeningCash(e.target.value)}
              />
              <div className="flex items-end">
                <Button type="submit" disabled={processing} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  {processing ? 'Memproses...' : 'Buka Shift'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Shifts Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Shift</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Shift</TableHead>
                <TableHead>Kasir</TableHead>
                <TableHead>Dibuka</TableHead>
                <TableHead>Ditutup</TableHead>
                <TableHead className="text-right">Uang Awal</TableHead>
                <TableHead className="text-right">Uang Tutup</TableHead>
                <TableHead className="text-right">Selisih</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shifts.map((shift: any) => (
                <TableRow key={shift.id}>
                  <TableCell className="font-medium">{shift.shift_name}</TableCell>
                  <TableCell className="text-sm">{shift.user?.full_name || '-'}</TableCell>
                  <TableCell className="text-sm">{formatDateTime(shift.opened_at)}</TableCell>
                  <TableCell className="text-sm">{shift.closed_at ? formatDateTime(shift.closed_at) : '-'}</TableCell>
                  <TableCell className="text-right text-sm">{formatRupiah(shift.opening_cash)}</TableCell>
                  <TableCell className="text-right text-sm">{shift.closing_cash ? formatRupiah(shift.closing_cash) : '-'}</TableCell>
                  <TableCell className="text-right text-sm">
                    {shift.cash_difference !== null ? (
                      <span className={shift.cash_difference >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatRupiah(shift.cash_difference)}
                      </span>
                    ) : '-'}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={shift.status === 'open' ? 'success' : 'default'}>
                      {shift.status === 'open' ? 'Buka' : 'Tutup'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {shifts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    Belum ada shift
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
'use client'

import { useState, useEffect } from 'react'
import { Settings, Save, Store, Percent, FileText, Bell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { usePageData } from '@/hooks/usePageData'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/toast'

export default function SettingsPage() {
  const { outlet } = useAuth()
  const { addToast } = useToast()
  const [saving, setSaving] = useState(false)

  const { data: settings = [] } = usePageData<any[]>(
    ['settings'],
    '/api/settings',
    { outlet_id: outlet?.id },
    { staleTime: 60_000 }
  )

  const [formData, setFormData] = useState({
    tax_default: '11',
    currency: 'IDR',
    receipt_footer: 'Terima kasih telah berbelanja',
    low_stock_notif: 'true',
  })

  useEffect(() => {
    if (settings && settings.length > 0) {
      const newFormData = { ...formData }
      settings.forEach((s: any) => {
        if (s.key in newFormData) {
          newFormData[s.key as keyof typeof newFormData] = s.value
        }
      })
      setFormData(newFormData)
    }
  }, [settings])

  const handleSave = async () => {
    if (!outlet?.id) return
    setSaving(true)
    try {
      for (const [key, value] of Object.entries(formData)) {
        await api.patch('/api/settings', {
          outlet_id: outlet.id,
          key,
          value,
          value_type: key === 'tax_default' ? 'number' : key === 'low_stock_notif' ? 'boolean' : 'string',
        })
      }
      addToast({ title: 'Pengaturan tersimpan', variant: 'success' })
    } catch (error: any) {
      addToast({
        title: 'Gagal menyimpan',
        description: error.response?.data?.error?.message || 'Terjadi kesalahan',
        variant: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pengaturan Toko</h1>
          <p className="text-gray-600">Konfigurasi toko, pajak, dan struk</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Save className="w-4 h-4 mr-1" /> {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informasi Toko */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Store className="w-4 h-4" /> Informasi Toko
            </CardTitle>
            <CardDescription>Detail toko dan outlet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Toko</label>
              <Input value={outlet?.name || ''} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
              <Input value={outlet?.address || ''} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
              <Input value={outlet?.phone || ''} disabled />
            </div>
          </CardContent>
        </Card>

        {/* Pajak */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Percent className="w-4 h-4" /> Pajak
            </CardTitle>
            <CardDescription>Konfigurasi pajak (PPN)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="PPN Default (%)"
              type="number"
              value={formData.tax_default}
              onChange={(e) => setFormData({ ...formData, tax_default: e.target.value })}
            />
          </CardContent>
        </Card>

        {/* Struk */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="w-4 h-4" /> Footer Struk
            </CardTitle>
            <CardDescription>Teks yang muncul di bawah struk</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Footer Struk"
              value={formData.receipt_footer}
              onChange={(e) => setFormData({ ...formData, receipt_footer: e.target.value })}
            />
          </CardContent>
        </Card>

        {/* Notifikasi */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Bell className="w-4 h-4" /> Notifikasi
            </CardTitle>
            <CardDescription>Pengaturan notifikasi sistem</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Notifikasi Stok Rendah</label>
              <input
                type="checkbox"
                checked={formData.low_stock_notif === 'true'}
                onChange={(e) => setFormData({ ...formData, low_stock_notif: e.target.checked ? 'true' : 'false' })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
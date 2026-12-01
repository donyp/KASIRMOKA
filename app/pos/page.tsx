'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Phone,
  QrCode,
  Banknote,
  Printer,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  ShoppingCart,
  Clock,
  Box,
} from 'lucide-react'
import { usePos } from '@/hooks/usePos'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { formatRupiah } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Product {
  id: string
  sku: string
  barcode?: string
  name: string
  price_sell: number
  stock: number
  stock_minimum: number
  image_url?: string
}

const PAYMENT_METHODS = [
  { id: 'cash', label: 'Tunai', icon: Banknote, color: 'bg-green-600' },
  { id: 'card', label: 'Kartu (EDC)', icon: CreditCard, color: 'bg-blue-600' },
  { id: 'ewallet', label: 'E-Wallet', icon: Phone, color: 'bg-purple-600' },
  { id: 'qris', label: 'QRIS', icon: QrCode, color: 'bg-orange-600' },
  { id: 'transfer', label: 'Transfer', icon: Banknote, color: 'bg-indigo-600' },
]

export default function PosPage() {
  const router = useRouter()
  const { user, outlet, isKasir } = useAuth()
  const isCompact = isKasir
  const {
    items,
    customer_id,
    customer_name,
    discount_percent,
    discount_amount,
    service_charge,
    payments,
    amount_paid,
    change_amount,
    addItem,
    updateItemQty,
    updateItemDiscount,
    removeItem,
    clearCart,
    setCustomer,
    setDiscount,
    setServiceCharge,
    addPayment,
    updatePayment,
    removePayment,
    clearPayments,
    calculateTotals,
  } = usePos()

  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<string>('cash')
  const [cashAmount, setCashAmount] = useState('')
  const [activeShift, setActiveShift] = useState<string | null>(null)
  const { addToast } = useToast()
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      setLoadingProducts(true)
      try {
        const response = await api.get('/api/products', {
          params: { outlet_id: outlet?.id, is_active: true, is_featured: true, limit: 50 },
        })
        setProducts(response.data.data)
      } catch (error) {
        console.error('Failed to load products', error)
        addToast({
          title: 'Gagal memuat produk',
          variant: 'error',
        })
      } finally {
        setLoadingProducts(false)
      }
    }

    loadProducts()
  }, [outlet?.id, addToast])

  // Load active shift for this user/outlet, auto-open if none exists
  useEffect(() => {
    const loadActiveShift = async () => {
      if (!outlet?.id || !user?.id) return
      try {
        const response = await api.get('/api/shifts', {
          params: { outlet_id: outlet.id, status: 'open', limit: 1 },
        })
        const shifts = response.data.data || []
        if (shifts.length > 0) {
          setActiveShift(shifts[0].id)
        } else {
          // Auto-open shift for kasir
          try {
            const openResponse = await api.post('/api/shifts', {
              outlet_id: outlet.id,
              user_id: user.id,
              shift_name: 'Pagi',
              opening_cash: 0,
            })
            setActiveShift(openResponse.data.data.id)
            addToast({
              title: 'Shift Dibuka Otomatis',
              description: 'Shift pagi telah dibuka otomatis',
              variant: 'success',
            })
          } catch (openError: any) {
            addToast({
              title: 'Shift Belum Dibuka',
              description: 'Silakan buka shift di menu Shift sebelum transaksi',
              variant: 'warning',
            })
          }
        }
      } catch (error) {
        console.error('Failed to load shift', error)
      }
    }

    loadActiveShift()
  }, [outlet?.id, user?.id, addToast])

  // Focus search input on mount
  useEffect(() => {
    searchInputRef.current?.focus()
  }, [])

  // Handle barcode scan / enter in search
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const product = products.find((p) => p.barcode === searchQuery || p.sku === searchQuery)
      if (product) {
        addItem({
          product_id: product.id,
          product_variant_id: undefined,
          sku: product.sku,
          name: product.name,
          barcode: product.barcode,
          qty: 1,
          unit: 'pcs',
          price_sell: product.price_sell,
          discount_percent: 0,
          discount_amount: 0,
          tax_percent: 11,
          tax_amount: 0,
        })
        setSearchQuery('')
      } else {
        addToast({
          title: 'Produk tidak ditemukan',
          description: `Barcode/SKU "${searchQuery}" tidak terdaftar`,
          variant: 'warning',
        })
      }
      searchInputRef.current?.focus()
    }
  }

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0)
  const taxTotal = items.reduce((sum, i) => sum + i.tax_amount, 0)
  const grandTotal = Math.max(
    0,
    subtotal - discount_amount + service_charge + taxTotal
  )

  const handleAddItem = (product: Product) => {
    addItem({
      product_id: product.id,
      product_variant_id: undefined,
      sku: product.sku,
      name: product.name,
      barcode: product.barcode,
      qty: 1,
      unit: 'pcs',
      price_sell: product.price_sell,
      discount_percent: 0,
      discount_amount: 0,
      tax_percent: 11,
      tax_amount: 0,
    })
    setSearchQuery('')
    searchInputRef.current?.focus()
  }

  const handleOpenPayment = () => {
    if (items.length === 0) {
      addToast({
        title: 'Keranjang kosong',
        description: 'Tambahkan produk sebelum pembayaran',
        variant: 'warning',
      })
      return
    }
    if (!activeShift) {
      addToast({
        title: 'Shift Belum Dibuka',
        description: 'Silakan buka shift di menu Shift terlebih dahulu',
        variant: 'warning',
      })
      return
    }
    setPaymentOpen(true)
    setCashAmount(String(grandTotal))
    setSelectedPayment('cash')
    // Set default cash payment with grand total amount
    clearPayments()
    addPayment({
      method: 'cash',
      method_detail: 'Tunai',
      amount: grandTotal,
    })
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)

    if (!user) {
      addToast({ title: 'User tidak ditemukan', variant: 'error' })
      setProcessing(false)
      return
    }

    try {
      const response = await api.post('/api/transactions', {
        outlet_id: outlet?.id,
        user_id: user.id,
        customer_id: customer_id || undefined,
        shift_id: activeShift || '',
        discount_percent,
        discount_amount,
        service_charge,
        notes: '',
        customer_notes: '',
        items: items.map((i) => ({
          product_id: i.product_id,
          product_variant_id: i.product_variant_id,
          qty: i.qty,
          unit: i.unit,
          price_sell: i.price_sell,
          discount_percent: i.discount_percent,
          discount_amount: i.discount_amount,
          tax_percent: i.tax_percent,
          notes: i.notes,
          modifiers: i.modifiers,
        })),
        payments: payments.map((p) => ({
          method: p.method,
          method_detail: p.method_detail,
          amount: p.amount,
        })),
      })

      const { transaction_code, id } = response.data.data

      addToast({
        title: 'Transaksi berhasil',
        description: `Struk ${transaction_code} telah dibuat`,
        variant: 'success',
      })

      clearCart()
      setPaymentOpen(false)
      setProcessing(false)

      // Redirect ke halaman cetak struk
      router.push(`/print/receipt/${id}`)
    } catch (error: any) {
      addToast({
        title: 'Checkout gagal',
        description: error.response?.data?.error?.message || 'Terjadi kesalahan',
        variant: 'error',
      })
      setProcessing(false)
    }
  }

  // Handle cash amount change
  const handleCashAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCashAmount(value)
    // Update the cash payment amount
    const cashPaymentIndex = payments.findIndex((p) => p.method === 'cash')
    if (cashPaymentIndex >= 0) {
      updatePayment(cashPaymentIndex, {
        method: 'cash',
        method_detail: 'Tunai',
        amount: parseFloat(value) || 0,
      })
    } else {
      addPayment({
        method: 'cash',
        method_detail: 'Tunai',
        amount: parseFloat(value) || 0,
      })
    }
  }

  return (
    <div className={cn('space-y-4', isCompact ? 'p-2 lg:p-4' : 'p-4 lg:p-6')}>
      {/* Header POS */}
      <div className={cn(
        'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4',
        isCompact ? 'bg-blue-50 p-4 rounded-xl border border-blue-200 mb-2' : ''
      )}>
        <div>
          <h1 className={cn('font-bold', isCompact ? 'text-2xl text-blue-900' : 'text-xl text-gray-900')}>
            POS Kasir
          </h1>
          <p className={cn('text-sm', isCompact ? 'text-blue-700' : 'text-gray-600')}>
            {outlet?.name} • {activeShift ? 'Shift Aktif' : 'Shift Belum Dibuka'} • {user?.full_name}
          </p>
        </div>

        <div className="flex items-end gap-3">
          {/* Grand Total Display */}
          <div className={cn(
            'text-right hidden lg:block',
            isCompact ? 'bg-white p-3 rounded-lg border border-blue-200 shadow-sm' : ''
          )}
          >
            <p className={cn('text-xs font-medium', isCompact ? 'text-blue-600' : 'text-gray-500')}>
              Grand Total
            </p>
            <p className={cn('font-bold', isCompact ? 'text-3xl text-blue-900' : 'text-2xl text-gray-900')}>
              {formatRupiah(grandTotal)}
            </p>
          </div>
          <Button
            onClick={handleOpenPayment}
            className={cn(
              'bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-500/30 transition-all',
              isCompact ? 'w-full lg:w-auto py-4 text-xl rounded-xl' : 'w-full lg:w-auto py-3 text-lg rounded-md',
              items.length === 0 || processing ? 'opacity-50 cursor-not-allowed' : 'disabled:opacity-70'
            )}
            disabled={items.length === 0 || processing}
          >
            {processing ? (
              <>
                <Loader2 className={cn('w-5 h-5 mr-2 animate-spin', isCompact ? 'w-6 h-6' : '')} /> Memproses...
              </>
            ) : (
              <>
                <Printer className={cn('w-5 h-5 mr-2', isCompact ? 'w-6 h-6' : '')} /> Bayar & Cetak Struk
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Warning jika shift belum buka */}
      {!activeShift && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-yellow-800 text-sm">
          <Clock className="w-4 h-4 mr-2 inline-block" />
          Silakan buka shift di menu <strong>Shift</strong> sebelum melakukan transaksi.
        </div>
      )}

      {/* Main POS Layout */}
      <div className={cn(
        'grid gap-4',
        isCompact
          ? 'grid-cols-1 lg:grid-cols-4'
          : 'grid-cols-1 lg:grid-cols-12'
      )}>
        {/* Left/Center: Search & Product List */}
        <div className={cn(
          'space-y-4',
          isCompact ? 'lg:col-span-3' : 'lg:col-span-4'
        )}
        >
          <Card className={isCompact ? 'border-blue-200' : ''}>
            <CardHeader className={isCompact ? 'pb-2' : ''}>
              <CardTitle className={cn('text-sm', isCompact ? 'text-blue-900 font-bold' : '')}>
                Cari Produk
              </CardTitle>
            </CardHeader>
            <CardContent className={isCompact ? 'p-3' : ''}>
              <div className="relative">
                <Search className={cn('absolute left-3 top-3 w-4 h-4 text-gray-400', isCompact ? 'w-5 h-5' : '')} />
                <Input
                  ref={searchInputRef}
                  placeholder="Scan barcode atau cari produk..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className={cn('pl-10', isCompact ? 'text-base h-11' : '')}
                  autoFocus
                />
              </div>
              {loadingProducts ? (
                <div className="text-center py-4 text-xs text-gray-500">
                  <Loader2 className="w-4 h-4 mx-auto animate-spin mb-2" /> Memuat...
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="space-y-2">
                  {filteredProducts.slice(0, 20).map((product) => (
                    <button
                      key={product.id}
                      onClick={() => handleAddItem(product)}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2 text-left rounded border border-gray-200 bg-white hover:bg-blue-50 hover:text-blue-700 transition-colors',
                        isCompact ? 'py-3 text-base rounded-lg' : ''
                      )}
                    >
                      <div className="flex-1">
                        <p className={cn('font-medium truncate', isCompact ? 'text-base text-gray-900' : 'text-sm text-gray-900')}>
                          {product.name}
                        </p>
                        <p className={cn('text-xs text-gray-500', isCompact ? 'text-sm' : '')}>
                          {product.sku} {product.barcode ? `• ${product.barcode}` : ''}
                        </p>
                      </div>
                      <span className={cn('font-semibold text-gray-900', isCompact ? 'text-base' : 'text-sm')}>
                        {formatRupiah(product.price_sell)}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-4">Produk tidak ditemukan</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Product Buttons */}
          <Card className={isCompact ? 'border-blue-200' : ''}>
            <CardHeader className={isCompact ? 'pb-2' : ''}>
              <CardTitle className={cn('text-sm', isCompact ? 'text-blue-900 font-bold' : '')}>
                Produk Cepat
              </CardTitle>
            </CardHeader>
            <CardContent className={isCompact ? 'p-3' : ''}>
              <div className="grid gap-2">
                {products.slice(0, 8).map((product) => (
                  <button
                    key={product.id}
                    onClick={() => handleAddItem(product)}
                    className={cn(
                      'flex flex-col items-center justify-center rounded border border-gray-200 bg-white text-center hover:bg-blue-50 transition-colors group',
                      isCompact
                        ? 'px-3 py-4 bg-blue-50 border-blue-200 text-blue-900 rounded-xl shadow-sm'
                        : 'px-2 py-3'
                    )}
                  >
                    <div className={cn(
                      'w-8 h-8 bg-gray-100 rounded flex items-center justify-center mb-1 group-hover:bg-blue-100 transition-colors',
                      isCompact ? 'w-10 h-10 bg-blue-100 group-hover:bg-blue-200 rounded-lg' : ''
                    )}
                    >
                      <Box className={cn('w-4 h-4 text-gray-500 group-hover:text-blue-600', isCompact ? 'w-5 h-5' : '')} />
                    </div>
                    <span className={cn(
                      'font-medium text-gray-700 leading-tight truncate w-full',
                      isCompact ? 'text-base' : 'text-xs'
                    )}
                    >
                      {product.name}
                    </span>
                    <span className={cn(
                      'font-bold text-blue-600 mt-1',
                      isCompact ? 'text-lg' : 'text-xs'
                    )}
                    >
                      {formatRupiah(product.price_sell)}
                    </span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center: Keranjang Transaksi */}
        <div className={cn(
          'space-y-4',
          isCompact ? 'lg:col-span-3' : 'lg:col-span-5'
        )}
        >
          <Card className={isCompact ? 'border-blue-200' : ''}>
            <CardHeader className={isCompact ? 'pb-2' : ''}>
              <div className="flex items-center justify-between">
                <CardTitle className={cn('text-sm', isCompact ? 'text-blue-900 font-bold' : '')}>
                  Keranjang Transaksi
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearCart}
                  disabled={items.length === 0}
                  className={cn('px-2 py-1.5', isCompact ? 'text-xs' : '')}
                >
                  <Trash2 className={cn('w-3 h-3 mr-1', isCompact ? 'w-4 h-4' : '')} /> Kosongkan
                </Button>
              </div>
            </CardHeader>
            <CardContent className={cn('max-h-[60vh] overflow-y-auto', isCompact ? 'p-3' : '')}>
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className={cn('w-12 h-12 text-gray-300 mx-auto mb-3', isCompact ? 'w-16 h-16' : '')} />
                  <p className="text-sm text-gray-500">Keranjang kosong</p>
                  <p className="text-xs text-gray-400">Scan barcode atau cari produk untuk memulai</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        'flex items-center justify-between px-3 py-2 bg-gray-50 rounded border border-gray-100',
                        isCompact ? 'py-2.5' : ''
                      )}
                    >
                      <div className="flex-1 min-w-0">
                        <p className={cn('font-medium truncate', isCompact ? 'text-base text-gray-900' : 'text-sm text-gray-900')}>
                          {item.name}
                        </p>
                        <p className={cn('text-xs text-gray-500', isCompact ? 'text-sm' : '')}>
                          {item.sku} • {item.qty} {item.unit}
                        </p>
                        {item.notes && (
                          <p className="text-xs text-blue-600 font-medium mt-0.5">
                            {item.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateItemQty(item.id, Math.max(1, item.qty - 1))}
                          className={cn('w-8 h-8 p-0', isCompact ? 'w-10 h-10' : '')}
                        >
                          <Minus className={cn('w-3 h-3', isCompact ? 'w-4 h-4' : '')} />
                        </Button>
                        <span className={cn('w-8 text-center font-medium', isCompact ? 'text-base w-10' : 'text-sm')}>
                          {item.qty}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateItemQty(item.id, item.qty + 1)}
                          className={cn('w-8 h-8 p-0', isCompact ? 'w-10 h-10' : '')}
                        >
                          <Plus className={cn('w-3 h-3', isCompact ? 'w-4 h-4' : '')} />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className={cn('w-8 h-8 p-0 text-red-500', isCompact ? 'w-10 h-10' : '')}
                        >
                          <Trash2 className={cn('w-3 h-3', isCompact ? 'w-4 h-4' : '')} />
                        </Button>
                      </div>
                      <div className="text-right">
                        <p className={cn('font-semibold text-gray-900', isCompact ? 'text-base' : 'text-sm')}>
                          {formatRupiah(item.total)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className={cn('pt-4 border-t border-gray-200', isCompact ? 'p-3' : '')}>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Diskon</span>
                  <span className="font-medium text-red-600">-{formatRupiah(discount_amount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Pajak</span>
                  <span className="font-medium">{formatRupiah(taxTotal)}</span>
                </div>
                <div className={cn(
                  'flex justify-between text-sm font-bold pt-2 border-t border-gray-200',
                  isCompact ? 'text-lg' : 'text-lg'
                )}
                >
                  <span className="text-gray-900">Total</span>
                  <span className={cn('text-blue-600', isCompact ? 'text-xl' : '')}>
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* Right: Payment Summary */}
        <div className={cn(
          'space-y-4',
          isCompact ? 'lg:col-span-2' : 'lg:col-span-3'
        )}
        >
          <Card className={isCompact ? 'border-blue-200' : ''}>
            <CardHeader className={isCompact ? 'pb-2' : ''}>
              <CardTitle className={cn('text-sm', isCompact ? 'text-blue-900 font-bold' : '')}>
                Ringkasan Pembayaran
              </CardTitle>
            </CardHeader>
            <CardContent className={isCompact ? 'p-3' : ''}>
              <div className="space-y-3">
                <div>
                  <p className={cn('text-xs font-semibold', isCompact ? 'text-blue-700' : 'text-gray-500')}>
                    Total yang harus dibayar
                  </p>
                  <p className={cn('font-bold text-gray-900', isCompact ? 'text-xl' : 'text-lg')}>
                    {formatRupiah(grandTotal)}
                  </p>
                </div>
                <div>
                  <p className={cn('text-xs font-semibold', isCompact ? 'text-blue-700' : 'text-gray-500')}>
                    Dibayar
                  </p>
                  <p className={cn('font-bold text-green-600', isCompact ? 'text-xl' : 'text-lg')}>
                    {formatRupiah(amount_paid)}
                  </p>
                </div>
                <div>
                  <p className={cn('text-xs font-semibold', isCompact ? 'text-blue-700' : 'text-gray-500')}>
                    Kembalian
                  </p>
                  <p className={cn('font-bold text-blue-600', isCompact ? 'text-xl' : 'text-lg')}>
                    {formatRupiah(change_amount)}
                  </p>
                </div>
              </div>

              <div className={cn('mt-4 pt-4 border-t border-gray-200', isCompact ? 'mt-3 pt-3' : '')}>
                <p className={cn('text-xs font-semibold text-gray-700 mb-3', isCompact ? 'text-sm mb-2' : '')}>
                  Metode Pembayaran
                </p>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => {
                        setSelectedPayment(method.id)
                        clearPayments()
                        addPayment({
                          method: method.id as any,
                          method_detail: method.label,
                          amount: grandTotal,
                        })
                      }}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2 rounded border text-sm transition-colors',
                        isCompact ? 'py-2.5 text-base rounded-lg' : '',
                        selectedPayment === method.id
                          ? `${method.color} border-transparent text-white`
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <method.icon className={cn('w-4 h-4', isCompact ? 'w-5 h-5' : '')} />
                        <span>{method.label}</span>
                      </div>
                      {selectedPayment === method.id && (
                        <CheckCircle className={cn('w-4 h-4', isCompact ? 'w-5 h-5' : '')} />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {selectedPayment === 'cash' && (
                <div className={cn('mt-4 pt-4 border-t border-gray-200', isCompact ? 'mt-3 pt-3' : '')}>
                  <p className={cn('text-xs font-semibold text-gray-700 mb-2', isCompact ? 'text-sm' : '')}>
                    Jumlah Uang Tunai
                  </p>
                  <Input
                    type="number"
                    placeholder="0"
                    value={cashAmount}
                    onChange={handleCashAmountChange}
                    className={cn('text-lg text-right font-mono', isCompact ? 'text-xl h-11' : '')}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

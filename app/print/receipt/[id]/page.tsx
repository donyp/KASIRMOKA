'use client'

import { useEffect, useState } from 'react'
import { Printer, CreditCard, Phone, QrCode, Banknote, CheckCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { formatRupiah, formatDateTime } from '@/lib/utils'

interface Payment {
  method: string
  method_detail?: string
  amount: number
}

interface TransactionItem {
  name_snapshot: string
  qty: number
  unit: string
  price_sell: number
  discount_amount: number
  tax_amount: number
  subtotal: number
  total: number
  notes?: string
}

interface Transaction {
  id: string
  transaction_code: string
  transaction_date: string
  outlet: {
    name: string
    address?: string
    phone?: string
    npwp?: string
  }
  user: {
    full_name: string
  }
  customer?: {
    full_name?: string
    phone?: string
  }
  subtotal: number
  discount_amount: number
  tax_amount: number
  service_charge: number
  grand_total: number
  amount_paid: number
  change_amount: number
  payment_status: string
  items: TransactionItem[]
  payments: Payment[]
}

export default function ReceiptPrintPage({
  params,
}: {
  params: { id: string }
}) {
  const id = params.id
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadTransaction = async () => {
      try {
        const response = await api.get(`/api/transactions/${id}`)
        setTransaction(response.data.data)
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'Gagal memuat struk')
      } finally {
        setLoading(false)
      }
    }

    loadTransaction()
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !transaction) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4 text-center">
        <div className="max-w-md bg-white rounded-lg shadow p-6 border border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Struk Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-4">{error || 'Transaksi tidak tersedia'}</p>
          <button
            onClick={() => window.history.back()}
            className="btn-print-receipt"
          >
            Kembali
          </button>
        </div>
      </div>
    )
  }

  const tx = transaction
  const totalItems = tx.items.reduce((sum, i) => sum + i.qty, 0)

  // Cetak otomatis saat komponen mount
  useEffect(() => {
    if (tx) {
      window.print()
    }
  }, [tx])

  return (
    <div className="min-h-screen bg-white">
      {/* Kontainer struk yang akan dicetak */}
      <div className="receipt-container max-w-[80mm] mx-auto p-4">
        {/* Header Struk */}
        <div className="receipt-header mb-4">
          <div className="receipt-title">
            {tx.outlet?.name || 'Toko'}
          </div>
          <div className="receipt-meta">
            {tx.outlet?.address || ''}
          </div>
          <div className="receipt-meta">
            {tx.outlet?.phone ? 'Telp: ' + tx.outlet.phone : ''}
            {tx.outlet?.npwp ? ' | NPWP: ' + tx.outlet.npwp : ''}
          </div>
          <div className="receipt-divider"></div>
          <div className="flex justify-between text-xs mb-2">
            <span>No: {tx.transaction_code}</span>
            <span>{formatDateTime(tx.transaction_date)}</span>
          </div>
          <div className="flex justify-between text-xs mb-2">
            <span>Kasir: {tx.user?.full_name || '-'}</span>
            <span>{tx.customer?.full_name ? 'Pelanggan: ' + tx.customer.full_name : 'Walk-in'}</span>
          </div>
          <div className="receipt-divider"></div>
        </div>

        {/* Daftar Item */}
        <table className="receipt-table mb-4">
          <thead>
            <tr>
              <th className="text-left">Item</th>
              <th className="text-right w-16">Qty</th>
              <th className="text-right w-20">Total</th>
            </tr>
          </thead>
          <tbody>
            {tx.items.map((item) => (
              <tr key={item.name_snapshot + item.qty}>
                <td>
                  <div className="text-xs">{item.name_snapshot}</div>
                  {item.notes && (
                    <div className="text-[10px] text-gray-500 mt-0.5">{item.notes}</div>
                  )}
                  <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                    <span>
                      {item.qty} {item.unit} × {formatRupiah(item.price_sell)}
                    </span>
                    <span>{formatRupiah(item.subtotal)}</span>
                  </div>
                  {item.discount_amount > 0 && (
                    <div className="flex justify-end text-[10px] text-red-600 mt-0.5">
                      -{formatRupiah(item.discount_amount)}
                    </div>
                  )}
                </td>
                <td className="text-right text-xs">{item.qty}</td>
                <td className="text-right text-xs font-medium">{formatRupiah(item.total)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan="3" className="receipt-divider-dashed pt-2"></td>
            </tr>
            <tr>
              <td className="text-right text-xs text-gray-500">Total Item</td>
              <td className="text-right text-xs">{totalItems}</td>
              <td className="text-right text-xs font-medium">
                {formatRupiah(tx.subtotal)}
              </td>
            </tr>
            {tx.discount_amount > 0 && (
              <tr>
                <td className="text-right text-xs text-gray-500">Diskon</td>
                <td className="text-right text-xs"></td>
                <td className="text-right text-xs text-red-600">
                  -{formatRupiah(tx.discount_amount)}
                </td>
              </tr>
            )}
            {tx.service_charge > 0 && (
              <tr>
                <td className="text-right text-xs text-gray-500">Servis</td>
                <td className="text-right text-xs"></td>
                <td className="text-right text-xs">
                  {formatRupiah(tx.service_charge)}
                </td>
              </tr>
            )}
            {tx.tax_amount > 0 && (
              <tr>
                <td className="text-right text-xs text-gray-500">Pajak</td>
                <td className="text-right text-xs"></td>
                <td className="text-right text-xs">
                  {formatRupiah(tx.tax_amount)}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Total */}
        <div className="receipt-total mb-4">
          <div className="flex justify-between">
            <span>GRAND TOTAL</span>
            <span>{formatRupiah(tx.grand_total)}</span>
          </div>
        </div>

        {/* Pembayaran */}
        <div className="receipt-payment mb-4">
          <div className="receipt-divider"></div>
          {tx.payments.map((payment, idx) => (
            <div key={idx} className="flex justify-between text-xs mb-1">
              <span>
                {payment.method_detail || payment.method}
                {idx === 0 && tx.change_amount > 0 ? ' (Tunai)' : ''}
              </span>
              <span className="font-medium">{formatRupiah(payment.amount)}</span>
            </div>
          ))}
          {tx.change_amount > 0 && (
            <div className="flex justify-between text-xs mt-1">
              <span className="text-blue-600 font-medium">Kembalian</span>
              <span className="text-blue-600 font-medium">
                {formatRupiah(tx.change_amount)}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="receipt-footer">
          <div className="receipt-divider"></div>
          <div className="text-center text-xs mb-2">
            Terima kasih telah berbelanja
          </div>
          <div className="text-center text-[10px] text-gray-400">
            Struk ini merupakan bukti transaksi yang sah
          </div>
          <div className="receipt-qr mt-2">
            <div className="flex justify-center">
              <QrCode className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Tombol cetak ulang (hanya terlihat di layar, tidak saat print) */}
      <div className="fixed bottom-4 right-4 z-50 no-print">
        <button
          onClick={() => window.print()}
          className="btn-print-receipt shadow-lg"
        >
          <Printer className="w-4 h-4 mr-2" /> Cetak Ulang Struk
        </button>
      </div>

      {/* Tombol kembali */}
      <div className="fixed bottom-4 left-4 z-50 no-print">
        <button
          onClick={() => window.history.back()}
          className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Kembali ke POS
        </button>
      </div>

      <style jsx>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .receipt-container {
            display: block !important;
            width: 80mm;
            max-width: 80mm;
            margin: 0;
            padding: 0;
          }
          body {
            margin: 0;
            padding: 0;
            background: white !important;
          }
          @page {
            size: 80mm auto;
            margin: 0;
          }
        }
      `}</style>
    </div>
  )
}

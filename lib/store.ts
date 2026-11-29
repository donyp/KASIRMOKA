'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// Fallback UUID generator untuk environment yang tidak mendukung crypto.randomUUID
function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// ============================================
// Auth Store
// ============================================
interface User {
  id: string
  email: string
  full_name: string
  phone?: string
  avatar_url?: string
  roles: Array<{
    role: string
    outlet_id: string
    outlet_name: string
  }>
  permissions: string[]
}

interface Outlet {
  id: string
  name: string
  slug: string
  address?: string
  phone?: string
  npwp?: string
  timezone: string
  is_active: boolean
}

interface AuthState {
  user: User | null
  outlet: Outlet | null
  access_token: string | null
  refresh_token: string | null
  isAuthenticated: boolean
  setAuth: (data: {
    user: User
    outlet: Outlet
    access_token: string
    refresh_token: string
  }) => void
  clearAuth: () => void
  setOutlet: (outlet: Outlet) => void
  hasPermission: (permission: string) => boolean
  hasRole: (role: string) => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      outlet: null,
      access_token: null,
      refresh_token: null,
      isAuthenticated: false,

      setAuth: (data) =>
        set({
          user: data.user,
          outlet: data.outlet,
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          isAuthenticated: true,
        }),

      clearAuth: () =>
        set({
          user: null,
          outlet: null,
          access_token: null,
          refresh_token: null,
          isAuthenticated: false,
        }),

      setOutlet: (outlet) => set({ outlet }),

      hasPermission: (permission: string) => {
        const { user } = get()
        return user?.permissions.includes(permission) ?? false
      },

      hasRole: (role: string) => {
        const { user } = get()
        return user?.roles.some((r) => r.role === role) ?? false
      },
    }),
    {
      name: 'kasir-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        outlet: state.outlet,
        access_token: state.access_token,
        refresh_token: state.refresh_token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

// ============================================
// Cart / POS Store
// ============================================
interface CartItem {
  id: string
  product_id: string
  product_variant_id?: string
  sku: string
  name: string
  barcode?: string
  qty: number
  unit: string
  price_sell: number
  price_cost?: number
  discount_percent: number
  discount_amount: number
  tax_percent: number
  tax_amount: number
  subtotal: number
  total: number
  notes?: string
  modifiers?: Record<string, any>
}

interface Payment {
  method: 'cash' | 'card' | 'ewallet' | 'qris' | 'transfer' | 'voucher'
  method_detail: string
  amount: number
}

interface PosState {
  // Cart
  items: CartItem[]
  customer_id: string | null
  customer_name: string | null
  discount_percent: number
  discount_amount: number
  service_charge: number
  notes: string
  customer_notes: string
  voucher_code: string | null
  voucher_discount: number

  // Payments (split)
  payments: Payment[]
  amount_paid: number
  change_amount: number

  // Actions
  addItem: (item: Omit<CartItem, 'id' | 'subtotal' | 'total' | 'tax_amount'> & { id?: string; tax_amount?: number; subtotal?: number; total?: number }) => void
  updateItemQty: (id: string, qty: number) => void
  updateItemDiscount: (id: string, percent: number, amount: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
  setCustomer: (id: string | null, name: string | null) => void
  setDiscount: (percent: number, amount: number) => void
  setServiceCharge: (amount: number) => void
  setNotes: (notes: string) => void
  setCustomerNotes: (notes: string) => void
  setVoucher: (code: string | null, discount: number) => void
  addPayment: (payment: Payment) => void
  updatePayment: (index: number, payment: Payment) => void
  removePayment: (index: number) => void
  clearPayments: () => void
  calculateTotals: () => void
}

export const usePosStore = create<PosState>((set, get) => ({
  items: [],
  customer_id: null,
  customer_name: null,
  discount_percent: 0,
  discount_amount: 0,
  service_charge: 0,
  notes: '',
  customer_notes: '',
  voucher_code: null,
  voucher_discount: 0,
  payments: [],
  amount_paid: 0,
  change_amount: 0,

  addItem: (item) => {
    const { items } = get()
    const existing = items.find(
      (i) => i.product_id === item.product_id && i.product_variant_id === item.product_variant_id
    )

    const price = item.price_sell
    const qty = item.qty
    const discPercent = item.discount_percent ?? 0
    const discAmount = item.discount_amount ?? 0
    const taxPercent = item.tax_percent ?? 0

    const subtotal = qty * price - discAmount
    const taxAmount = Math.round(subtotal * (taxPercent / 100))
    const total = subtotal + taxAmount

    if (existing) {
      set({
        items: items.map((i) =>
          i.id === existing.id
            ? {
                ...i,
                qty: i.qty + qty,
                subtotal: i.subtotal + subtotal,
                tax_amount: i.tax_amount + taxAmount,
                total: i.total + total,
              }
            : i
        ),
      })
    } else {
      set({
        items: [
          ...items,
          {
            ...item,
            id: item.id || generateId(),
            subtotal,
            tax_amount: taxAmount,
            total,
          },
        ],
      })
    }

    get().calculateTotals()
  },

  updateItemQty: (id, qty) => {
    const { items } = get()
    const item = items.find((i) => i.id === id)
    if (!item) return

    const price = item.price_sell
    const discAmount = item.discount_amount
    const taxPercent = item.tax_percent
    const subtotal = qty * price - discAmount
    const taxAmount = Math.round(subtotal * (taxPercent / 100))
    const total = subtotal + taxAmount

    set({
      items: items.map((i) =>
        i.id === id ? { ...i, qty, subtotal, tax_amount: taxAmount, total } : i
      ),
    })
    get().calculateTotals()
  },

  updateItemDiscount: (id, percent, amount) => {
    const { items } = get()
    const item = items.find((i) => i.id === id)
    if (!item) return

    const qty = item.qty
    const price = item.price_sell
    const taxPercent = item.tax_percent
    const subtotal = qty * price - amount
    const taxAmount = Math.round(subtotal * (taxPercent / 100))
    const total = subtotal + taxAmount

    set({
      items: items.map((i) =>
        i.id === id ? { ...i, discount_percent: percent, discount_amount: amount, subtotal, tax_amount: taxAmount, total } : i
      ),
    })
    get().calculateTotals()
  },

  removeItem: (id) => {
    set({ items: get().items.filter((i) => i.id !== id) })
    get().calculateTotals()
  },

  clearCart: () => {
    set({
      items: [],
      customer_id: null,
      customer_name: null,
      discount_percent: 0,
      discount_amount: 0,
      service_charge: 0,
      notes: '',
      customer_notes: '',
      voucher_code: null,
      voucher_discount: 0,
      payments: [],
      amount_paid: 0,
      change_amount: 0,
    })
  },

  setCustomer: (id, name) => set({ customer_id: id, customer_name: name }),

  setDiscount: (percent, amount) => set({ discount_percent: percent, discount_amount: amount }),

  setServiceCharge: (amount) => set({ service_charge: amount }),

  setNotes: (notes) => set({ notes }),

  setCustomerNotes: (notes) => set({ customer_notes: notes }),

  setVoucher: (code, discount) => set({ voucher_code: code, voucher_discount: discount }),

  addPayment: (payment) => {
    set({ payments: [...get().payments, payment] })
    get().calculateTotals()
  },

  updatePayment: (index, payment) => {
    set({
      payments: get().payments.map((p, i) => (i === index ? payment : p)),
    })
    get().calculateTotals()
  },

  removePayment: (index) => {
    set({ payments: get().payments.filter((_, i) => i !== index) })
    get().calculateTotals()
  },

  clearPayments: () => {
    set({ payments: [], amount_paid: 0, change_amount: 0 })
  },

  calculateTotals: () => {
    const { items, discount_amount, service_charge, voucher_discount, payments } = get()

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0)
    const taxTotal = items.reduce((sum, i) => sum + i.tax_amount, 0)
    const grandTotal = Math.max(0, subtotal - discount_amount + service_charge + taxTotal - voucher_discount)
    const amountPaid = payments.reduce((sum, p) => sum + p.amount, 0)
    const change = Math.max(0, amountPaid - grandTotal)

    set({
      amount_paid: amountPaid,
      change_amount: change,
    })
  },
}))

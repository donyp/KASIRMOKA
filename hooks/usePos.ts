'use client'

import { usePosStore } from '@/lib/store'

export function usePos() {
  const store = usePosStore()

  return {
    items: store.items,
    customer_id: store.customer_id,
    customer_name: store.customer_name,
    discount_percent: store.discount_percent,
    discount_amount: store.discount_amount,
    service_charge: store.service_charge,
    notes: store.notes,
    customer_notes: store.customer_notes,
    voucher_code: store.voucher_code,
    voucher_discount: store.voucher_discount,
    payments: store.payments,
    amount_paid: store.amount_paid,
    change_amount: store.change_amount,

    addItem: store.addItem,
    updateItemQty: store.updateItemQty,
    updateItemDiscount: store.updateItemDiscount,
    removeItem: store.removeItem,
    clearCart: store.clearCart,
    setCustomer: store.setCustomer,
    setDiscount: store.setDiscount,
    setServiceCharge: store.setServiceCharge,
    setNotes: store.setNotes,
    setCustomerNotes: store.setCustomerNotes,
    setVoucher: store.setVoucher,
    addPayment: store.addPayment,
    updatePayment: store.updatePayment,
    removePayment: store.removePayment,
    clearPayments: store.clearPayments,
    calculateTotals: store.calculateTotals,
  }
}

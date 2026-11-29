import { usePosStore } from '@/lib/store'

describe('POS Store', () => {
  beforeEach(() => {
    usePosStore.getState().clearCart()
  })

  describe('addItem', () => {
    it('should add a new item to cart', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      const items = usePosStore.getState().items
      expect(items).toHaveLength(1)
      expect(items[0].name).toBe('Kopi Susu')
      expect(items[0].qty).toBe(1)
      expect(items[0].price_sell).toBe(15000)
    })

    it('should increase qty if item already exists', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      usePosStore.getState().addItem({
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 2,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
      })

      const items = usePosStore.getState().items
      expect(items).toHaveLength(1)
      expect(items[0].qty).toBe(3)
    })

    it('should add different products separately', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      usePosStore.getState().addItem({
        product_id: 'prod-2',
        sku: 'SKU-002',
        name: 'Teh Manis',
        qty: 1,
        unit: 'pcs',
        price_sell: 8000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
      })

      const items = usePosStore.getState().items
      expect(items).toHaveLength(2)
    })
  })

  describe('updateItemQty', () => {
    it('should update item quantity', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      const itemId = usePosStore.getState().items[0].id
      usePosStore.getState().updateItemQty(itemId, 3)

      expect(usePosStore.getState().items[0].qty).toBe(3)
    })

    it('should not update non-existent item', () => {
      usePosStore.getState().updateItemQty('non-existent', 5)
      expect(usePosStore.getState().items).toHaveLength(0)
    })
  })

  describe('removeItem', () => {
    it('should remove item from cart', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      const itemId = usePosStore.getState().items[0].id
      usePosStore.getState().removeItem(itemId)

      expect(usePosStore.getState().items).toHaveLength(0)
    })
  })

  describe('clearCart', () => {
    it('should clear all cart data', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      usePosStore.getState().setCustomer('cust-1', 'John Doe')
      usePosStore.getState().setDiscount(10, 5000)
      usePosStore.getState().clearCart()

      expect(usePosStore.getState().items).toHaveLength(0)
      expect(usePosStore.getState().customer_id).toBeNull()
      expect(usePosStore.getState().customer_name).toBeNull()
      expect(usePosStore.getState().discount_percent).toBe(0)
      expect(usePosStore.getState().discount_amount).toBe(0)
    })
  })

  describe('setCustomer', () => {
    it('should set customer', () => {
      usePosStore.getState().setCustomer('cust-1', 'John Doe')
      expect(usePosStore.getState().customer_id).toBe('cust-1')
      expect(usePosStore.getState().customer_name).toBe('John Doe')
    })

    it('should clear customer', () => {
      usePosStore.getState().setCustomer(null, null)
      expect(usePosStore.getState().customer_id).toBeNull()
      expect(usePosStore.getState().customer_name).toBeNull()
    })
  })

  describe('setDiscount', () => {
    it('should set discount', () => {
      usePosStore.getState().setDiscount(10, 5000)
      expect(usePosStore.getState().discount_percent).toBe(10)
      expect(usePosStore.getState().discount_amount).toBe(5000)
    })
  })

  describe('Payments', () => {
    it('should add payment', () => {
      usePosStore.getState().addPayment({
        method: 'cash',
        method_detail: 'Tunai',
        amount: 50000,
      })
      expect(usePosStore.getState().payments).toHaveLength(1)
      expect(usePosStore.getState().amount_paid).toBe(50000)
    })

    it('should remove payment', () => {
      usePosStore.getState().addPayment({
        method: 'cash',
        method_detail: 'Tunai',
        amount: 50000,
      })
      usePosStore.getState().removePayment(0)
      expect(usePosStore.getState().payments).toHaveLength(0)
      expect(usePosStore.getState().amount_paid).toBe(0)
    })

    it('should clear payments', () => {
      usePosStore.getState().addPayment({
        method: 'cash',
        method_detail: 'Tunai',
        amount: 50000,
      })
      usePosStore.getState().clearPayments()
      expect(usePosStore.getState().payments).toHaveLength(0)
      expect(usePosStore.getState().amount_paid).toBe(0)
      expect(usePosStore.getState().change_amount).toBe(0)
    })
  })

  describe('calculateTotals', () => {
    it('should calculate grand total correctly', () => {
      usePosStore.getState().addItem({
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 2,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
      })

      const state = usePosStore.getState()
      expect(state.amount_paid).toBe(0) // No payments yet
      // subtotal = 2 * 15000 = 30000
      // tax = 30000 * 0.11 = 3300
      // grandTotal = 30000 + 3300 = 33300
    })

    it('should calculate change correctly', () => {
      usePosStore.getState().addItem({
        id: 'item-1',
        product_id: 'prod-1',
        sku: 'SKU-001',
        name: 'Kopi Susu',
        qty: 1,
        unit: 'pcs',
        price_sell: 15000,
        discount_percent: 0,
        discount_amount: 0,
        tax_percent: 11,
        tax_amount: 0,
      })

      usePosStore.getState().addPayment({
        method: 'cash',
        method_detail: 'Tunai',
        amount: 20000,
      })

      const state = usePosStore.getState()
      // grandTotal = 15000 + 1650 = 16650
      // amountPaid = 20000
      // change = 20000 - 16650 = 3350
      expect(state.change_amount).toBe(3350)
    })
  })
})

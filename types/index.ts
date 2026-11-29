export interface User {
  id: string
  email: string
  full_name: string
  phone?: string
  avatar_url?: string
  is_active: boolean
  roles: Array<{
    role: string
    outlet_id: string
    outlet_name: string
  }>
  permissions: string[]
}

export interface Outlet {
  id: string
  name: string
  slug: string
  address?: string
  phone?: string
  email?: string
  npwp?: string
  logo_url?: string
  timezone: string
  is_active: boolean
  created_at: string
}

export interface Category {
  id: string
  outlet_id: string
  name: string
  slug: string
  description?: string
  color?: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface ProductVariant {
  id: string
  product_id: string
  name: string
  sku: string
  barcode?: string
  price_sell: number
  price_cost?: number
  stock: number
  stock_minimum: number
  weight_gram?: number
  is_active: boolean
  sort_order: number
  created_at: string
}

export interface ProductImage {
  id: string
  product_id: string
  url: string
  alt_text?: string
  is_primary: boolean
  sort_order: number
  created_at: string
}

export interface Product {
  id: string
  outlet_id: string
  category_id?: string
  sku: string
  barcode?: string
  name: string
  description?: string
  short_description?: string
  type: 'goods' | 'service' | 'bundle'
  price_sell: number
  price_cost?: number
  stock: number
  stock_minimum: number
  tax_percent: number
  is_taxable: boolean
  is_active: boolean
  is_featured: boolean
  sort_order: number
  category?: Category
  variants: ProductVariant[]
  images: ProductImage[]
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  outlet_id: string
  customer_code: string
  full_name: string
  email?: string
  phone?: string
  birth_date?: string
  gender?: string
  address?: string
  member_tier: string
  loyalty_points: number
  total_spent: number
  total_transactions: number
  is_active: boolean
  created_at: string
}

export interface Shift {
  id: string
  outlet_id: string
  user_id: string
  shift_date: string
  shift_name: string
  opened_at: string
  closed_at?: string
  opening_cash: number
  closing_cash?: number
  system_cash?: number
  cash_difference?: number
  status: 'open' | 'closed' | 'reconciled'
  notes?: string
  created_at: string
}

export interface TransactionItem {
  id: string
  transaction_id: string
  product_id: string
  product_variant_id?: string
  sku_snapshot: string
  name_snapshot: string
  barcode_snapshot?: string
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
  created_at: string
}

export interface Payment {
  id: string
  transaction_id: string
  method: 'cash' | 'card' | 'ewallet' | 'qris' | 'transfer' | 'voucher'
  method_detail?: string
  amount: number
  reference_no?: string
  status: 'success' | 'pending' | 'failed' | 'refunded'
  paid_at: string
}

export interface Transaction {
  id: string
  outlet_id: string
  user_id: string
  customer_id?: string
  shift_id: string
  transaction_code: string
  transaction_date: string
  subtotal: number
  discount_percent: number
  discount_amount: number
  tax_amount: number
  service_charge: number
  grand_total: number
  amount_paid: number
  change_amount: number
  payment_status: 'paid' | 'partial' | 'pending' | 'voided' | 'refunded'
  transaction_type: 'sale' | 'return' | 'exchange'
  reference_id?: string
  notes?: string
  customer_notes?: string
  printed_count: number
  user?: User
  customer?: Customer
  items: TransactionItem[]
  payments: Payment[]
  created_at: string
  updated_at: string
}

export interface Voucher {
  id: string
  outlet_id: string
  code: string
  type: 'percent' | 'fixed_amount' | 'buy_one_get_one'
  value: number
  min_spend: number
  max_discount?: number
  usage_limit?: number
  usage_per_user: number
  used_count: number
  start_date: string
  end_date?: string
  is_active: boolean
  applies_to: string
  created_at: string
}

export interface StockMutation {
  id: string
  outlet_id: string
  product_id: string
  product_variant_id?: string
  user_id: string
  type: 'in' | 'out' | 'adjustment' | 'return_to_supplier' | 'expired' | 'damage'
  reference_type?: string
  reference_id?: string
  qty_before: number
  qty_change: number
  qty_after: number
  notes?: string
  created_at: string
}

export interface Setting {
  id: string
  outlet_id: string
  key: string
  value: string
  value_type: 'string' | 'number' | 'boolean' | 'json'
  description?: string
  updated_at: string
}

export interface AuditLog {
  id: string
  outlet_id?: string
  user_id?: string
  action: string
  entity: string
  entity_id?: string
  old_values?: Record<string, any>
  new_values?: Record<string, any>
  ip_address?: string
  user_agent?: string
  created_at: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface ApiResponse<T = any> {
  data: T
  meta?: PaginationMeta
  message?: string
}

export interface ApiError {
  code: string
  message: string
  details?: Array<{ field: string; message: string }>
}

// POS Cart types (client-side)
export interface CartItem {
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

export interface PaymentInput {
  method: 'cash' | 'card' | 'ewallet' | 'qris' | 'transfer' | 'voucher'
  method_detail: string
  amount: number
}

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requirePermission } from '@/lib/auth'
import { success, error, validationError } from '@/lib/response'
import { generateTransactionCode } from '@/lib/utils'

export async function GET(req: NextRequest) {
  try {
    await requirePermission('transactions.read')

    const { searchParams } = new URL(req.url)
    const outletId = searchParams.get('outlet_id')
    const userId = searchParams.get('user_id')
    const customerId = searchParams.get('customer_id')
    const shiftId = searchParams.get('shift_id')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')
    const paymentStatus = searchParams.get('payment_status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    const where: any = {}
    if (outletId) where.outletId = outletId
    if (userId) where.userId = userId
    if (customerId) where.customerId = customerId
    if (shiftId) where.shiftId = shiftId
    if (paymentStatus) where.payment_status = paymentStatus
    if (startDate || endDate) {
      where.transaction_date = {}
      if (startDate) where.transaction_date.gte = new Date(startDate)
      if (endDate) where.transaction_date.lte = new Date(endDate)
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          user: { select: { id: true, full_name: true } },
          customer: true,
          items: {
            include: { product: true, variant: true },
          },
          payments: true,
        },
        orderBy: { transaction_date: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ])

    const serialized = transactions.map((tx) => ({
      ...tx,
      subtotal: Number(tx.subtotal),
      discount_amount: Number(tx.discount_amount),
      tax_amount: Number(tx.tax_amount),
      service_charge: Number(tx.service_charge),
      grand_total: Number(tx.grand_total),
      amount_paid: Number(tx.amount_paid),
      change_amount: Number(tx.change_amount),
      items: tx.items.map((i) => ({
        ...i,
        price_sell: Number(i.price_sell),
        price_cost: i.price_cost ? Number(i.price_cost) : null,
        discount_amount: Number(i.discount_amount),
        tax_amount: Number(i.tax_amount),
        subtotal: Number(i.subtotal),
        total: Number(i.total),
      })),
      payments: tx.payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
      })),
    }))

    return success(serialized, null, 200, {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    console.error('Get transactions error:', err)
    return error('Terjadi kesalahan server', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission('transactions.create')

    const body = await req.json()
    const {
      outlet_id,
      user_id,
      customer_id,
      shift_id,
      discount_percent = 0,
      discount_amount = 0,
      service_charge = 0,
      notes = '',
      customer_notes = '',
      items = [],
      payments = [],
      voucher_code,
    } = body

    if (!outlet_id || !user_id || !shift_id) {
      return validationError({ general: 'Outlet, user, dan shift wajib diisi' })
    }
    if (!items || items.length === 0) {
      return validationError({ items: 'Minimal satu produk wajib ditambahkan' })
    }
    if (!payments || payments.length === 0) {
      return validationError({ payments: 'Minimal satu metode pembayaran wajib diisi' })
    }

    // Validasi stok dan hitung total
    let subtotal = 0
    let taxTotal = 0
    const processedItems: any[] = []

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.product_id },
      })
      if (!product || !product.is_active) {
        return validationError({ items: `Produk ${item.name_snapshot || item.product_id} tidak tersedia` })
      }

      const variant = item.product_variant_id
        ? await prisma.productVariant.findUnique({ where: { id: item.product_variant_id } })
        : null

      if (variant && variant.stock < item.qty) {
        return validationError({ items: `Stok ${product.name} tidak mencukupi` })
      }
      if (!variant && product.stock < item.qty) {
        return validationError({ items: `Stok ${product.name} tidak mencukupi` })
      }

      const price = variant ? Number(variant.price_sell) : Number(product.price_sell)
      const qty = parseFloat(item.qty)
      const discAmount = parseFloat(item.discount_amount || 0)
      const taxPercent = parseFloat(item.tax_percent || product.tax_percent)

      const itemSubtotal = qty * price - discAmount
      const itemTax = Math.round(itemSubtotal * (taxPercent / 100))
      const itemTotal = itemSubtotal + itemTax

      subtotal += itemSubtotal
      taxTotal += itemTax

      processedItems.push({
        productId: item.product_id,
        productVariantId: item.product_variant_id || null,
        sku_snapshot: variant?.sku || product.sku,
        name_snapshot: variant ? `${product.name} - ${variant.name}` : product.name,
        barcode_snapshot: variant?.barcode || product.barcode,
        qty,
        unit: item.unit || 'pcs',
        price_sell: price,
        price_cost: variant ? Number(variant.price_cost || product.price_cost) : Number(product.price_cost),
        discount_percent: parseFloat(item.discount_percent || 0),
        discount_amount: discAmount,
        tax_percent: taxPercent,
        tax_amount: itemTax,
        subtotal: itemSubtotal,
        total: itemTotal,
        notes: item.notes || null,
        modifiers: item.modifiers || null,
      })
    }

    const grandTotal = Math.max(
      0,
      subtotal - parseFloat(discount_amount) + parseFloat(service_charge) + taxTotal
    )

    const totalPaid = payments.reduce((sum: number, p: any) => sum + parseFloat(p.amount), 0)
    if (totalPaid < grandTotal) {
      return validationError({ payments: 'Total pembayaran kurang dari grand total' })
    }

    const changeAmount = Math.max(0, totalPaid - grandTotal)

    // Generate transaction code
    const transactionCode = generateTransactionCode()

    // Buat transaksi dalam transaksi database
    const result = await prisma.$transaction(async (tx) => {
      // 1. Buat header transaksi
      const transaction = await tx.transaction.create({
        data: {
          outletId: outlet_id,
          userId: user_id,
          customerId: customer_id || null,
          shiftId: shift_id,
          transaction_code: transactionCode,
          transaction_date: new Date(),
          subtotal,
          discount_percent: parseFloat(discount_percent),
          discount_amount: parseFloat(discount_amount),
          tax_amount: taxTotal,
          service_charge: parseFloat(service_charge),
          grand_total: grandTotal,
          amount_paid: totalPaid,
          change_amount: changeAmount,
          payment_status: 'paid',
          transaction_type: 'sale',
          notes: notes || null,
          customer_notes: customer_notes || null,
        },
      })

      // 2. Buat items & kurangi stok
      for (const item of processedItems) {
        await tx.transactionItem.create({
          data: {
            transactionId: transaction.id,
            productId: item.product_id,
            productVariantId: item.product_variant_id || null,
            sku_snapshot: item.sku_snapshot,
            name_snapshot: item.name_snapshot,
            barcode_snapshot: item.barcode_snapshot,
            qty: item.qty,
            unit: item.unit,
            price_sell: item.price_sell,
            price_cost: item.price_cost,
            discount_percent: item.discount_percent,
            discount_amount: item.discount_amount,
            tax_percent: item.tax_percent,
            tax_amount: item.tax_amount,
            subtotal: item.subtotal,
            total: item.total,
            notes: item.notes,
            modifiers: item.modifiers,
          },
        })

        // Kurangi stok produk
        if (item.product_variant_id) {
          await tx.productVariant.update({
            where: { id: item.product_variant_id },
            data: { stock: { decrement: Math.floor(item.qty) } },
          })
        } else {
          await tx.product.update({
            where: { id: item.product_id },
            data: { stock: { decrement: Math.floor(item.qty) } },
          })
        }

        // Catat mutasi stok
        await tx.stockMutation.create({
          data: {
            outletId: outlet_id,
            productId: item.product_id,
            productVariantId: item.product_variant_id || null,
            userId: user_id,
            type: 'out',
            reference_type: 'transaction',
            reference_id: transaction.id,
            qty_before: 0, // Akan diisi oleh trigger/app logic jika diperlukan
            qty_change: -Math.floor(item.qty),
            qty_after: 0,
            notes: `Penjualan ${transactionCode}`,
          },
        })
      }

      // 3. Buat pembayaran
      for (const p of payments) {
        await tx.payment.create({
          data: {
            transactionId: transaction.id,
            method: p.method,
            method_detail: p.method_detail,
            amount: parseFloat(p.amount),
            reference_no: p.reference_no || null,
            status: 'success',
            paid_at: new Date(),
          },
        })
      }

      // 4. Gunakan voucher jika ada
      if (voucher_code) {
        const voucher = await tx.voucher.findFirst({
          where: { code: voucher_code, outletId: outlet_id, is_active: true },
        })
        if (voucher) {
          await tx.voucherUsage.create({
            data: {
              voucherId: voucher.id,
              transactionId: transaction.id,
              customerId: customer_id || null,
              discount_amount: parseFloat(discount_amount),
            },
          })
          await tx.voucher.update({
            where: { id: voucher.id },
            data: { used_count: { increment: 1 } },
          })
        }
      }

      // 5. Tambah poin loyalitas pelanggan
      if (customer_id) {
        const pointsEarned = Math.floor(grandTotal / 1000) // 1 poin per Rp 1000
        if (pointsEarned > 0) {
          await tx.customerLoyalty.upsert({
            where: { customerId: customer_id },
            create: {
              customerId: customer_id,
              points_earned: pointsEarned,
              points_balance: pointsEarned,
            },
            update: {
              points_earned: { increment: pointsEarned },
              points_balance: { increment: pointsEarned },
              last_earned_at: new Date(),
            },
          })

          await tx.customer.update({
            where: { id: customer_id },
            data: {
              loyalty_points: { increment: pointsEarned },
              total_spent: { increment: grandTotal },
              total_transactions: { increment: 1 },
            },
          })
        }
      }

      return transaction
    })

    return success(
      {
        id: result.id,
        transaction_code: result.transaction_code,
        grand_total: Number(result.grand_total),
        amount_paid: Number(result.amount_paid),
        change_amount: Number(result.change_amount),
      },
      'Transaksi berhasil',
      201
    )
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return error('Unauthorized', 401)
    if (err.message === 'FORBIDDEN') return error('Forbidden', 403)
    console.error('Create transaction error:', err)
    return error(err.message || 'Terjadi kesalahan server', 500)
  }
}

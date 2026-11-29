import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Memulai seeding database...')

  // 1. Buat outlet contoh
  const outlet = await prisma.outlet.create({
    data: {
      name: 'Toko Sembako Sejahtera',
      slug: 'toko-sembako-sejahtera',
      address: 'Jl. Merdeka No. 1, Jakarta Pusat',
      phone: '081234567890',
      email: 'info@tokosembako.com',
      npwp: '01.234.567.890-000.000',
      timezone: 'Asia/Jakarta',
    },
  })
  console.log('✅ Outlet created:', outlet.name)

  // 2. Buat role
  const roles = await Promise.all([
    prisma.role.create({
      data: {
        name: 'super_admin',
        description: 'Akses penuh semua outlet',
        is_system: true,
      },
    }),
    prisma.role.create({
      data: {
        name: 'admin_cabang',
        description: 'Kelola satu cabang',
        is_system: true,
      },
    }),
    prisma.role.create({
      data: {
        name: 'kasir',
        description: 'Hanya transaksi POS',
        is_system: true,
      },
    }),
    prisma.role.create({
      data: {
        name: 'gudang',
        description: 'Kelola stok dan mutasi',
        is_system: true,
      },
    }),
    prisma.role.create({
      data: {
        name: 'akuntan',
        description: 'Laporan keuangan read-only',
        is_system: true,
      },
    }),
  ])
  console.log('✅ Roles created:', roles.length)

  // 3. Buat permission
  const permissions = await Promise.all([
    { name: 'products.create', module: 'products', action: 'create' },
    { name: 'products.read', module: 'products', action: 'read' },
    { name: 'products.update', module: 'products', action: 'update' },
    { name: 'products.delete', module: 'products', action: 'delete' },
    { name: 'transactions.create', module: 'transactions', action: 'create' },
    { name: 'transactions.read', module: 'transactions', action: 'read' },
    { name: 'transactions.void', module: 'transactions', action: 'delete' },
    { name: 'customers.create', module: 'customers', action: 'create' },
    { name: 'customers.read', module: 'customers', action: 'read' },
    { name: 'customers.update', module: 'customers', action: 'update' },
    { name: 'reports.read', module: 'reports', action: 'read' },
    { name: 'reports.export', module: 'reports', action: 'export' },
    { name: 'users.manage', module: 'users', action: 'manage' },
    { name: 'settings.manage', module: 'settings', action: 'manage' },
    { name: 'shifts.manage', module: 'shifts', action: 'manage' },
  ])

  const createdPermissions = await Promise.all(
    permissions.map((p) =>
      prisma.permission.create({ data: p })
    )
  )
  console.log('✅ Permissions created:', createdPermissions.length)

  // 4. Buat user super_admin
  // Password default: password123
  const passwordHash = '$2a$12$cO3sAsS60uo5MgkOdW5xiuYvMHeT7/13k1InpIlcFgo47ZIFZ5d9m'
  const superAdmin = await prisma.user.create({
    data: {
      outletId: outlet.id,
      email: 'admin@kasirweb.com',
      password_hash: passwordHash,
      full_name: 'Administrator',
      phone: '081234567890',
      is_active: true,
    },
  })
  console.log('✅ Super admin created:', superAdmin.full_name)

  // 5. Assign role super_admin ke user
  await prisma.userRole.create({
    data: {
      userId: superAdmin.id,
      roleId: roles[0].id, // super_admin
      outletId: outlet.id,
    },
  })

  // 6. Assign semua permission ke super_admin
  await Promise.all(
    createdPermissions.map((perm) =>
      prisma.rolePermission.create({
        data: {
          roleId: roles[0].id,
          permissionId: perm.id,
        },
      })
    )
  )

  // 6b. Assign permissions ke kasir
  const kasirPerms = ['products.read', 'transactions.create', 'transactions.read', 'customers.read', 'shifts.manage']
  await Promise.all(
    createdPermissions
      .filter((p) => kasirPerms.includes(p.name))
      .map((perm) =>
        prisma.rolePermission.create({
          data: {
            roleId: roles[2].id, // kasir
            permissionId: perm.id,
          },
        })
      )
  )

  // 6c. Assign permissions ke admin_cabang
  const adminPerms = createdPermissions.map((p) => p.name) // semua kecuali users.manage
  await Promise.all(
    createdPermissions
      .filter((p) => adminPerms.includes(p.name) && p.name !== 'users.manage')
      .map((perm) =>
        prisma.rolePermission.create({
          data: {
            roleId: roles[1].id, // admin_cabang
            permissionId: perm.id,
          },
        })
      )
  )

  // 6d. Assign permissions ke gudang
  const gudangPerms = ['products.create', 'products.read', 'products.update', 'products.delete', 'shifts.manage']
  await Promise.all(
    createdPermissions
      .filter((p) => gudangPerms.includes(p.name))
      .map((perm) =>
        prisma.rolePermission.create({
          data: {
            roleId: roles[3].id, // gudang
            permissionId: perm.id,
          },
        })
      )
  )

  // 6e. Assign permissions ke akuntan
  const akuntanPerms = ['reports.read', 'reports.export', 'transactions.read']
  await Promise.all(
    createdPermissions
      .filter((p) => akuntanPerms.includes(p.name))
      .map((perm) =>
        prisma.rolePermission.create({
          data: {
            roleId: roles[4].id, // akuntan
            permissionId: perm.id,
          },
        })
      )
  )

  // 7. Buat user kasir contoh
  const kasir = await prisma.user.create({
    data: {
      outletId: outlet.id,
      email: 'kasir@tokosembako.com',
      password_hash: passwordHash,
      full_name: 'Budi Santoso',
      phone: '081298765432',
      is_active: true,
    },
  })
  await prisma.userRole.create({
    data: {
      userId: kasir.id,
      roleId: roles[2].id, // kasir
      outletId: outlet.id,
    },
  })
  console.log('✅ Kasir created:', kasir.full_name)

  // 8. Buat kategori
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        outletId: outlet.id,
        name: 'Minuman',
        slug: 'minuman',
        color: '#3b82f6',
      },
    }),
    prisma.category.create({
      data: {
        outletId: outlet.id,
        name: 'Makanan',
        slug: 'makanan',
        color: '#16a34a',
      },
    }),
    prisma.category.create({
      data: {
        outletId: outlet.id,
        name: 'Sembako',
        slug: 'sembako',
        color: '#d97706',
      },
    }),
  ])
  console.log('✅ Categories created:', categories.length)

  // 9. Buat produk contoh
  const products = await Promise.all([
    prisma.product.create({
      data: {
        outletId: outlet.id,
        categoryId: categories[0].id,
        sku: 'KPI-001',
        barcode: '8999999999999',
        name: 'Kopi Susu',
        description: 'Kopi dengan susu segar',
        short_description: 'Kopi Susu',
        type: 'goods',
        price_sell: 15000,
        price_cost: 8000,
        stock: 100,
        stock_minimum: 10,
        tax_percent: 11,
        is_taxable: true,
        is_active: true,
        is_featured: true,
        sort_order: 1,
      },
    }),
    prisma.product.create({
      data: {
        outletId: outlet.id,
        categoryId: categories[0].id,
        sku: 'TEH-002',
        barcode: '8999999999998',
        name: 'Teh Manis',
        description: 'Teh manis segar',
        short_description: 'Teh Manis',
        type: 'goods',
        price_sell: 8000,
        price_cost: 3000,
        stock: 150,
        stock_minimum: 10,
        tax_percent: 11,
        is_taxable: true,
        is_active: true,
        is_featured: true,
        sort_order: 2,
      },
    }),
    prisma.product.create({
      data: {
        outletId: outlet.id,
        categoryId: categories[1].id,
        sku: 'NAS-003',
        barcode: '8999999999997',
        name: 'Nasi Goreng',
        description: 'Nasi goreng spesial',
        short_description: 'Nasi Goreng',
        type: 'goods',
        price_sell: 25000,
        price_cost: 12000,
        stock: 50,
        stock_minimum: 5,
        tax_percent: 11,
        is_taxable: true,
        is_active: true,
        is_featured: true,
        sort_order: 3,
      },
    }),
    prisma.product.create({
      data: {
        outletId: outlet.id,
        categoryId: categories[2].id,
        sku: 'BER-004',
        barcode: '8999999999996',
        name: 'Beras Premium 5kg',
        description: 'Beras premium kualitas terbaik',
        short_description: 'Beras 5kg',
        type: 'goods',
        price_sell: 75000,
        price_cost: 65000,
        stock: 30,
        stock_minimum: 5,
        tax_percent: 0,
        is_taxable: false,
        is_active: true,
        is_featured: false,
        sort_order: 4,
      },
    }),
  ])
  console.log('✅ Products created:', products.length)

  // 10. Buat setting default
  await prisma.setting.createMany({
    data: [
      { outletId: outlet.id, key: 'tax_default', value: '11', value_type: 'number', description: 'PPN default' },
      { outletId: outlet.id, key: 'currency', value: 'IDR', value_type: 'string', description: 'Mata uang' },
      { outletId: outlet.id, key: 'receipt_footer', value: 'Terima kasih telah berbelanja', value_type: 'string', description: 'Footer struk' },
      { outletId: outlet.id, key: 'low_stock_notif', value: 'true', value_type: 'boolean', description: 'Notifikasi stok rendah' },
    ],
  })
  console.log('✅ Settings created')

  console.log('🎉 Seeding selesai!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

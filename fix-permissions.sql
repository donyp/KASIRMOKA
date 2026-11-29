-- ============================================================
-- Fix: Assign permissions to all roles
-- Jalankan di Supabase SQL Editor
-- ============================================================

-- 1. Bersihkan role_permissions lama
DELETE FROM "RolePermission";

-- 2. Super Admin: semua permissions
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111111', id, NOW() FROM "Permission"
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 3. Kasir: products.read, transactions.create, transactions.read, customers.read, shifts.manage
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '33333333-3333-3333-3333-333333333333', id, NOW()
FROM "Permission" WHERE name IN ('products.read', 'transactions.create', 'transactions.read', 'customers.read', 'shifts.manage')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 4. Admin Cabang: semua kecuali users.manage
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '22222222-2222-2222-2222-222222222222', id, NOW()
FROM "Permission" WHERE name != 'users.manage'
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 5. Gudang: products.*, shifts.manage
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '44444444-4444-4444-4444-444444444444', id, NOW()
FROM "Permission" WHERE name IN ('products.create', 'products.read', 'products.update', 'products.delete', 'shifts.manage')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 6. Akuntan: reports.*, transactions.read
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '55555555-5555-5555-5555-555555555555', id, NOW()
FROM "Permission" WHERE name IN ('reports.read', 'reports.export', 'transactions.read')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- Verifikasi
SELECT r.name AS role, COUNT(rp.id) AS permission_count
FROM "Role" r
LEFT JOIN "RolePermission" rp ON r.id = rp."roleId"
GROUP BY r.name
ORDER BY r.name;
```

Jalankan SQL di atas di Supabase SQL Editor. Tabel yang benar adalah `"RolePermission"` (PascalCase, quoted), bukan `role_permissions`. Apakah sudah dijalankan?<|end|><|start|>user<|message|>berhasil login kasir tapi dashboard antara halaman dan sidebar berantakan

Failed to load resource: the server responded with a status of 404 ()
forgot-password?_rsc=7td7r:1  Failed to load resource: the server responded with a status of 404 ()
favicon.ico:1  Failed to load resource: the server responded with a status of 404 ()
api/reports/sales?group_by=day:1  Failed to load resource: the server responded with a status of 403 ()
api/reports/sales?group_by=day:1  Failed to load resource: the server responded with a status of 403 ()
api/reports/sales?group_by=day:1  Failed to load resource: the server responded with a status of 403 ()
api/reports/sales?group_by=day:1  Failed to load resource: the server responded with a status of 403 ()

dan ada notif "gagal memuat dashboard, silahkan coba lagi atau periksa koneksi"
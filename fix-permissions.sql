-- ============================================================
-- Fix: Assign permissions to all roles
-- Jalankan di Supabase SQL Editor
-- ============================================================

-- 1. Bersihkan role_permissions lama
DELETE FROM role_permissions;

-- 2. Super Admin: semua permissions
INSERT INTO role_permissions (id, role_id, permission_id, created_at)
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111111', id, NOW() FROM permissions;

-- 3. Kasir: products.read, transactions.create, transactions.read, customers.read, shifts.manage
INSERT INTO role_permissions (id, role_id, permission_id, created_at)
SELECT gen_random_uuid(), '33333333-3333-3333-3333-333333333333', id, NOW()
FROM permissions WHERE name IN ('products.read', 'transactions.create', 'transactions.read', 'customers.read', 'shifts.manage');

-- 4. Admin Cabang: semua kecuali users.manage
INSERT INTO role_permissions (id, role_id, permission_id, created_at)
SELECT gen_random_uuid(), '22222222-2222-2222-2222-222222222222', id, NOW()
FROM permissions WHERE name != 'users.manage';

-- 5. Gudang: products.*, shifts.manage
INSERT INTO role_permissions (id, role_id, permission_id, created_at)
SELECT gen_random_uuid(), '44444444-4444-4444-4444-444444444444', id, NOW()
FROM permissions WHERE name IN ('products.create', 'products.read', 'products.update', 'products.delete', 'shifts.manage');

-- 6. Akuntan: reports.*, transactions.read
INSERT INTO role_permissions (id, role_id, permission_id, created_at)
SELECT gen_random_uuid(), '55555555-5555-5555-5555-555555555555', id, NOW()
FROM permissions WHERE name IN ('reports.read', 'reports.export', 'transactions.read');

-- Verifikasi
SELECT r.name AS role, COUNT(rp.id) AS permission_count
FROM roles r
LEFT JOIN role_permissions rp ON r.id = rp.role_id
GROUP BY r.name
ORDER BY r.name;
```

Let me also update the seed.ts to include these permissions (already done above). And update the supabase-migration.sql and supabase-setup.sql to include them.

Actually, let me also update the supabase-migration.sql to include the role permission assignments. But the user already ran the SQL. So providing a separate fix SQL is better.

Let me also fix the layout issue (sidebar overlap). I already added `lg:ml-64` to the main content. Let me commit and push.<|end|><|start|>start<|channel|>xml<|message|><rfl:parameter name="path">
D:\DOWNLOAD\KASIR\fix-permissions.sql
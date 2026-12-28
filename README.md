# Dashboard Reseller — Foodstocks

Dashboard internal tim BD untuk memantau reseller Foodstocks: jumlah reseller, omset per bulan, dan histori pembelian. Dibangun dengan Next.js 16 + Supabase, mengikuti pola `employee-lifecycle-app`.

## Setup

1. Buat project di [Supabase](https://supabase.com), lalu jalankan isi `schema.sql` di SQL Editor-nya.
2. Salin `.env.example` ke `.env.local`, isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Project Settings > API), dan `DASHBOARD_PASSCODE` bebas (passcode bersama untuk tim BD).
3. `npm install`
4. (Opsional, sekali saja) `npm run db:seed` — mengimpor data historis reseller 2026 dari rekap Google Sheets ke database.
5. `npm run dev`, buka `http://localhost:3000`, login pakai `DASHBOARD_PASSCODE`.

## Struktur

- `/` — ringkasan: total reseller, reseller aktif/baru bulan ini, tren omset bulanan
- `/resellers` — daftar & pencarian reseller
- `/resellers/new` — tambah reseller baru
- `/resellers/[id]` — detail reseller: edit info, tren omset, histori order
- `/resellers/[id]/orders/new` — catat order baru (produk opsional, diisi bertahap)

## Deploy

Deploy ke Vercel seperti project Next.js lain: hubungkan repo, isi environment variables yang sama dengan `.env.local`.

# Dashboard Reseller — Foodstocks

Dashboard internal tim Business Development untuk memantau reseller Foodstocks (jumlah reseller, omset bulanan, histori order). Stack: Next.js 16 (App Router) + React 19 + Tailwind + Supabase (Postgres), auth shared-passcode (bukan akun per-individu) — pola yang sama dipakai di `employee-lifecycle-app` milik Banana Digital Boost.

Lihat `README.md` untuk setup. Skema database ada di `schema.sql`. Data produk per order (`orders.products`) sengaja nullable — diisi bertahap, bukan wajib dari awal.

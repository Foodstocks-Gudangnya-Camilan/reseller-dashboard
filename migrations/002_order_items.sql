-- Migration: detail produk per order (qty) + kolom persiapan sinkronisasi Jubelio
-- Jalankan sekali di Supabase SQL Editor untuk database yang sudah berisi data
-- (sudah pakai schema.sql versi awal, dengan kolom orders.products).

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_name text not null,
  qty numeric not null check (qty > 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on order_items (order_id);

alter table order_items enable row level security;

alter table resellers add column if not exists jubelio_customer_id text;
alter table orders add column if not exists jubelio_order_id text unique;

-- Kolom lama tidak lagi dipakai kode — semua order yang ada saat ini punya
-- products = null, jadi aman dihapus tanpa kehilangan data.
alter table orders drop column if exists products;

-- Foodstocks Reseller Dashboard — skema database (Postgres / Supabase)
--
-- Jalankan di Supabase SQL Editor sekali saat setup awal (project baru).
-- Untuk project yang sudah jalan dengan skema lama (kolom orders.products),
-- pakai migrations/002_order_items.sql, bukan file ini.
--
-- Akses hanya lewat service_role key dari Server Actions (digerbangi passcode
-- di middleware), jadi RLS dibiarkan default deny-all untuk role anon/authenticated.

create extension if not exists pgcrypto;

create table if not exists resellers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  notes text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  -- Diisi saat matching Jubelio: ID & nama customer Jubelio yang cocok
  -- dengan reseller ini. Nama disimpan terpisah (bukan cuma ID) karena
  -- order dari Jubelio hanya membawa customer_name saat sync, bukan contact_id.
  jubelio_customer_id text,
  jubelio_customer_name text,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  reseller_id uuid not null references resellers(id) on delete cascade,
  order_date date not null,
  amount numeric not null check (amount >= 0),
  note text,
  -- Diisi nanti saat sinkronisasi Jubelio sudah aktif — dipakai untuk
  -- mencegah order yang sama ter-import dobel kalau sync diulang.
  jubelio_order_id text unique,
  created_at timestamptz not null default now()
);

-- Detail produk per order — bertahap: boleh kosong untuk order lama/import
-- rekap bulanan, diisi begitu tim mulai mencatat produk & qty per order.
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_name text not null,
  qty numeric not null check (qty > 0),
  created_at timestamptz not null default now()
);

create index if not exists orders_reseller_id_idx on orders (reseller_id);
create index if not exists orders_order_date_idx on orders (order_date);
create index if not exists order_items_order_id_idx on order_items (order_id);

alter table resellers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

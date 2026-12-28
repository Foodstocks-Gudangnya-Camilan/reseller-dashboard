-- Foodstocks Reseller Dashboard — skema database (Postgres / Supabase)
--
-- Jalankan di Supabase SQL Editor sekali saat setup awal.
-- Akses hanya lewat service_role key dari Server Actions (digerbangi passcode
-- di middleware), jadi RLS dibiarkan default deny-all untuk role anon/authenticated.

create extension if not exists pgcrypto;

create table if not exists resellers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  notes text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  reseller_id uuid not null references resellers(id) on delete cascade,
  order_date date not null,
  amount numeric not null check (amount >= 0),
  -- Detail produk diisi bertahap — null untuk data historis/omset bulanan,
  -- diisi array string begitu tim mulai mencatat produk per order.
  products jsonb,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists orders_reseller_id_idx on orders (reseller_id);
create index if not exists orders_order_date_idx on orders (order_date);

alter table resellers enable row level security;
alter table orders enable row level security;

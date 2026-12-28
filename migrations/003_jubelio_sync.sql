-- Migration: kolom tambahan untuk fitur sinkronisasi Jubelio (matching + sync order).
-- Jalankan sekali di Supabase SQL Editor.

-- Nama customer Jubelio hasil matching — dipakai untuk mencocokkan order saat
-- sync (order dari Jubelio hanya membawa customer_name, bukan contact_id),
-- jadi perlu disimpan terpisah dari jubelio_customer_id (yang tetap disimpan
-- untuk referensi/debugging).
alter table resellers add column if not exists jubelio_customer_name text;

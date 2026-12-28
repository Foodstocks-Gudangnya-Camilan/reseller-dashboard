"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function createOrderAction(resellerId: string, formData: FormData) {
  const orderDate = String(formData.get("order_date") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!orderDate) throw new Error("Tanggal order wajib diisi");
  if (!(amount > 0)) throw new Error("Jumlah order harus lebih dari 0");

  const productNames = formData.getAll("product_name").map((v) => String(v).trim());
  const qtys = formData.getAll("qty").map((v) => Number(v));
  const items = productNames
    .map((name, i) => ({ product_name: name, qty: qtys[i] }))
    .filter((item) => item.product_name && item.qty > 0);

  const sb = supabaseAdmin();
  const { data: order, error } = await sb
    .from("orders")
    .insert({ reseller_id: resellerId, order_date: orderDate, amount, note })
    .select("id")
    .single();
  if (error) throw error;

  if (items.length) {
    const { error: itemsError } = await sb
      .from("order_items")
      .insert(items.map((item) => ({ ...item, order_id: order.id })));
    if (itemsError) throw itemsError;
  }

  redirect(`/resellers/${resellerId}`);
}

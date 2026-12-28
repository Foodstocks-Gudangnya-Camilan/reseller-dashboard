"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function createOrderAction(resellerId: string, formData: FormData) {
  const orderDate = String(formData.get("order_date") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const productsRaw = String(formData.get("products") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!orderDate) throw new Error("Tanggal order wajib diisi");
  if (!(amount > 0)) throw new Error("Jumlah order harus lebih dari 0");

  const products = productsRaw
    ? productsRaw.split(",").map((p) => p.trim()).filter(Boolean)
    : null;

  const sb = supabaseAdmin();
  const { error } = await sb.from("orders").insert({
    reseller_id: resellerId,
    order_date: orderDate,
    amount,
    products,
    note,
  });
  if (error) throw error;

  redirect(`/resellers/${resellerId}`);
}

"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { jubelioLogin, fetchJubelioOrdersForCustomer, fetchJubelioOrderItems } from "@/lib/jubelio";

export async function confirmMatchAction(formData: FormData) {
  const resellerId = String(formData.get("reseller_id") ?? "");
  const picked = String(formData.get("jubelio_customer") ?? "");
  const sep = picked.indexOf("|");
  if (!resellerId || sep < 0) throw new Error("Data matching tidak lengkap");

  const customerId = picked.slice(0, sep);
  const customerName = picked.slice(sep + 1);

  const sb = supabaseAdmin();
  const { error } = await sb
    .from("resellers")
    .update({ jubelio_customer_id: customerId, jubelio_customer_name: customerName })
    .eq("id", resellerId);
  if (error) throw error;

  redirect("/jubelio-sync");
}

export async function unmatchAction(formData: FormData) {
  const resellerId = String(formData.get("reseller_id") ?? "");
  if (!resellerId) throw new Error("Reseller ID tidak ada");

  const sb = supabaseAdmin();
  const { error } = await sb
    .from("resellers")
    .update({ jubelio_customer_id: null, jubelio_customer_name: null })
    .eq("id", resellerId);
  if (error) throw error;

  redirect("/jubelio-sync");
}

const MAX_ORDERS_PER_RUN = 300;

export async function runSyncAction(formData: FormData) {
  const daysBack = Number(formData.get("days_back") ?? 90) || 90;
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - daysBack);
  const transactionDateFrom = fromDate.toISOString().slice(0, 10);

  const sb = supabaseAdmin();
  const { data: resellers, error: resellerError } = await sb
    .from("resellers")
    .select("id, jubelio_customer_name")
    .not("jubelio_customer_name", "is", null);
  if (resellerError) throw resellerError;

  const matchedResellers = (resellers ?? []) as { id: string; jubelio_customer_name: string }[];
  if (matchedResellers.length === 0) {
    redirect("/jubelio-sync?error=Belum+ada+reseller+yang+di-matching");
  }

  const token = await jubelioLogin();

  const { data: existingOrders, error: existingError } = await sb
    .from("orders")
    .select("jubelio_order_id")
    .not("jubelio_order_id", "is", null);
  if (existingError) throw existingError;
  const existingIds = new Set((existingOrders ?? []).map((o) => o.jubelio_order_id as string));

  let added = 0;
  let seen = 0;
  let skipped = 0;

  for (const reseller of matchedResellers) {
    if (added >= MAX_ORDERS_PER_RUN) break;

    const customerName = reseller.jubelio_customer_name.trim();
    const orders = await fetchJubelioOrdersForCustomer(token, customerName, { transactionDateFrom });

    for (const order of orders) {
      seen += 1;
      if (added >= MAX_ORDERS_PER_RUN) break;

      const jubelioOrderId = String(order.salesorder_id);
      if (existingIds.has(jubelioOrderId)) continue;

      // `q` is a fuzzy search (also matches SO no./tracking/ref) — only accept
      // an exact customer-name match before importing.
      if ((order.customer_name ?? "").trim().toLowerCase() !== customerName.toLowerCase()) {
        skipped += 1;
        continue;
      }

      const items = await fetchJubelioOrderItems(token, order.salesorder_id);

      const { data: insertedOrder, error: insertError } = await sb
        .from("orders")
        .insert({
          reseller_id: reseller.id,
          order_date: order.transaction_date.slice(0, 10),
          amount: Number(order.grand_total),
          jubelio_order_id: jubelioOrderId,
        })
        .select("id")
        .single();
      if (insertError) throw insertError;

      if (items.length) {
        const { error: itemsError } = await sb.from("order_items").insert(
          items.map((item) => ({
            order_id: insertedOrder.id,
            product_name: item.item_name,
            qty: item.qty_in_base,
          }))
        );
        if (itemsError) throw itemsError;
      }

      existingIds.add(jubelioOrderId);
      added += 1;
    }
  }

  redirect(`/jubelio-sync?synced=${added}&skipped=${skipped}&seen=${seen}`);
}

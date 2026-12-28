import { supabaseAdmin } from "@/lib/supabase-admin";
import { monthKey, monthLabel } from "@/lib/format";
import type { Order, OrderItem, Reseller } from "@/lib/types";

export type OrderWithItems = Order & { items: OrderItem[] };

export type ResellerSummary = {
  id: string;
  name: string;
  status: Reseller["status"];
  totalOmset: number;
  bulanAktif: number;
  lastOrderDate: string | null;
};

export type ChartPoint = { label: string; value: number | null };

export type DashboardSummary = {
  totalReseller: number;
  totalResellerAktifBulanIni: number;
  resellerBaruBulanIni: number;
  totalOmsetTahunIni: number;
  monthlyRevenue: ChartPoint[];
  monthlyActiveResellers: ChartPoint[];
};

async function fetchAll(): Promise<{ resellers: Reseller[]; orders: Order[] }> {
  const sb = supabaseAdmin();
  const [{ data: resellers, error: resellersError }, { data: orders, error: ordersError }] = await Promise.all([
    sb.from("resellers").select("*").order("name", { ascending: true }),
    sb.from("orders").select("*").order("order_date", { ascending: true }),
  ]);
  if (resellersError) throw resellersError;
  if (ordersError) throw ordersError;
  return { resellers: (resellers ?? []) as Reseller[], orders: (orders ?? []) as Order[] };
}

export async function listResellerSummaries(): Promise<ResellerSummary[]> {
  const { resellers, orders } = await fetchAll();
  const ordersByReseller = new Map<string, Order[]>();
  for (const o of orders) {
    const list = ordersByReseller.get(o.reseller_id) ?? [];
    list.push(o);
    ordersByReseller.set(o.reseller_id, list);
  }

  return resellers.map((r) => {
    const resellerOrders = ordersByReseller.get(r.id) ?? [];
    const totalOmset = resellerOrders.reduce((sum, o) => sum + Number(o.amount), 0);
    const monthsActive = new Set(resellerOrders.map((o) => monthKey(o.order_date)));
    const lastOrderDate = resellerOrders.length
      ? resellerOrders.reduce((latest, o) => (o.order_date > latest ? o.order_date : latest), resellerOrders[0].order_date)
      : null;
    return {
      id: r.id,
      name: r.name,
      status: r.status,
      totalOmset,
      bulanAktif: monthsActive.size,
      lastOrderDate,
    };
  });
}

export async function getResellerDetail(id: string): Promise<{ reseller: Reseller; orders: OrderWithItems[] } | null> {
  const sb = supabaseAdmin();
  const { data: reseller, error: resellerError } = await sb.from("resellers").select("*").eq("id", id).maybeSingle();
  if (resellerError) throw resellerError;
  if (!reseller) return null;

  const { data: orders, error: ordersError } = await sb
    .from("orders")
    .select("*")
    .eq("reseller_id", id)
    .order("order_date", { ascending: false });
  if (ordersError) throw ordersError;

  const orderIds = (orders ?? []).map((o) => o.id);
  const { data: items, error: itemsError } = orderIds.length
    ? await sb.from("order_items").select("*").in("order_id", orderIds)
    : { data: [] as OrderItem[], error: null };
  if (itemsError) throw itemsError;

  const itemsByOrder = new Map<string, OrderItem[]>();
  for (const item of (items ?? []) as OrderItem[]) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrder.set(item.order_id, list);
  }

  const ordersWithItems: OrderWithItems[] = (orders ?? []).map((o) => ({
    ...(o as Order),
    items: itemsByOrder.get(o.id) ?? [],
  }));

  return { reseller: reseller as Reseller, orders: ordersWithItems };
}

function last12MonthKeys(): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { resellers, orders } = await fetchAll();
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const currentYear = String(now.getFullYear());

  const revenueByMonth = new Map<string, number>();
  const resellersByMonth = new Map<string, Set<string>>();
  const firstOrderMonthByReseller = new Map<string, string>();

  for (const o of orders) {
    const key = monthKey(o.order_date);
    revenueByMonth.set(key, (revenueByMonth.get(key) ?? 0) + Number(o.amount));

    const set = resellersByMonth.get(key) ?? new Set<string>();
    set.add(o.reseller_id);
    resellersByMonth.set(key, set);

    const firstSoFar = firstOrderMonthByReseller.get(o.reseller_id);
    if (!firstSoFar || key < firstSoFar) firstOrderMonthByReseller.set(o.reseller_id, key);
  }

  const monthKeys = last12MonthKeys();
  const monthlyRevenue: ChartPoint[] = monthKeys.map((k) => ({
    label: monthLabel(k),
    value: revenueByMonth.get(k) ?? 0,
  }));
  const monthlyActiveResellers: ChartPoint[] = monthKeys.map((k) => ({
    label: monthLabel(k),
    value: resellersByMonth.get(k)?.size ?? 0,
  }));

  const totalOmsetTahunIni = orders
    .filter((o) => o.order_date.startsWith(currentYear))
    .reduce((sum, o) => sum + Number(o.amount), 0);

  const resellerBaruBulanIni = [...firstOrderMonthByReseller.values()].filter((k) => k === currentMonthKey).length;

  return {
    totalReseller: resellers.length,
    totalResellerAktifBulanIni: resellersByMonth.get(currentMonthKey)?.size ?? 0,
    resellerBaruBulanIni,
    totalOmsetTahunIni,
    monthlyRevenue,
    monthlyActiveResellers,
  };
}

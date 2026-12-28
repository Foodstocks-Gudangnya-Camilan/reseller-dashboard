const JUBELIO_BASE_URL = "https://api2.jubelio.com";

export type JubelioCustomer = {
  contact_id: number;
  contact_name: string;
};

export type JubelioOrderSummary = {
  salesorder_id: number;
  salesorder_no: string;
  customer_name: string | null;
  transaction_date: string;
  grand_total: string;
};

export type JubelioOrderItem = {
  item_id: number;
  item_name: string;
  qty_in_base: number;
};

export async function jubelioLogin(): Promise<string> {
  const email = process.env.JUBELIO_EMAIL;
  const password = process.env.JUBELIO_PASSWORD;
  if (!email || !password) {
    throw new Error("JUBELIO_EMAIL / JUBELIO_PASSWORD belum diset di environment.");
  }

  const res = await fetch(`${JUBELIO_BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(`Login Jubelio gagal: ${data.message ?? res.status}`);
  }
  return data.token as string;
}

async function jubelioGet<T>(token: string, path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
  const url = new URL(`${JUBELIO_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  const res = await fetch(url, {
    headers: { authorization: token },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Jubelio GET ${path} gagal (${res.status}): ${body}`);
  }
  return res.json() as Promise<T>;
}

// Foodstocks' Jubelio account has ~20k customers — never list them all.
// Always search by name (the `q` param does a partial/fuzzy match server-side).
export async function searchJubelioCustomers(token: string, query: string, pageSize = 15): Promise<JubelioCustomer[]> {
  if (!query.trim()) return [];
  const data = await jubelioGet<{ data: JubelioCustomer[]; totalCount: number }>(token, "/contacts/customers/", {
    q: query,
    page: 1,
    pageSize,
  });
  return data.data ?? [];
}

export type JubelioSyncOptions = {
  transactionDateFrom: string; // ISO date, e.g. "2026-01-01"
};

// Foodstocks' Jubelio account has thousands of orders overall — never pull the
// whole date range. Search per reseller via `q` (matches customer name among
// other fields), scoped to a handful of pages per reseller at most.
export async function fetchJubelioOrdersForCustomer(
  token: string,
  customerName: string,
  opts: JubelioSyncOptions
): Promise<JubelioOrderSummary[]> {
  const orders: JubelioOrderSummary[] = [];
  let page = 1;
  const pageSize = 100;
  for (;;) {
    const data = await jubelioGet<{ data: JubelioOrderSummary[]; totalCount: number }>(token, "/sales/v2/orders/", {
      page,
      page_size: pageSize,
      q: customerName,
      transaction_date_from: opts.transactionDateFrom,
      sort_direction: "DESC",
      sort_by: "transaction_date",
    });
    orders.push(...(data.data ?? []));
    if (!data.data || data.data.length < pageSize) break;
    page += 1;
    if (page > 10) break; // safety cap per reseller
  }
  return orders;
}

export async function fetchJubelioOrderItems(token: string, salesorderId: number): Promise<JubelioOrderItem[]> {
  const data = await jubelioGet<{ items: JubelioOrderItem[] }>(token, `/sales/orders/${salesorderId}`);
  return data.items ?? [];
}

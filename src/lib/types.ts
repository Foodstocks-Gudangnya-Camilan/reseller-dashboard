export type ResellerStatus = "active" | "inactive";

export type Reseller = {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
  status: ResellerStatus;
  jubelio_customer_id: string | null;
  jubelio_customer_name: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  reseller_id: string;
  order_date: string;
  amount: number;
  note: string | null;
  jubelio_order_id: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_name: string;
  qty: number;
  created_at: string;
};

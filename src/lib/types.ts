export type ResellerStatus = "active" | "inactive";

export type Reseller = {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
  status: ResellerStatus;
  created_at: string;
};

export type Order = {
  id: string;
  reseller_id: string;
  order_date: string;
  amount: number;
  products: string[] | null;
  note: string | null;
  created_at: string;
};

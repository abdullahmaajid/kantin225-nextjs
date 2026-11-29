import { neon } from "@neondatabase/serverless";

export function getSql() {
  const url = process.env.DB_URL || process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DB_URL or DATABASE_URL is not configured.");
  }
  return neon(url);
}

export interface MenuItemRow {
  id: number;
  category: string;
  name: string;
  price: number;
  img: string | null;
  description: string | null;
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  menu_item_id: number | null;
  item_name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface OrderRow {
  id: number;
  customer_name: string;
  date: string;
  payment_method: string;
  total_price: number;
  amount_paid: number;
  change_due: number;
  transfer_proof: string | null;
  created_at: string;
  items?: OrderItemRow[];
}

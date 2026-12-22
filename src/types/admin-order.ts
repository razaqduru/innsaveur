import type { OrderStatus } from "./order";

export interface AdminOrderItem {
  id: string;
  meal_id: string | null;
  meal_name: string;
  quantity: number;
  unit_price: number | string;
  special_instructions: string | null;
  created_at: string;
}

export interface AdminOrderStatusHistory {
  status: OrderStatus;
  message: string | null;
  created_at: string;
}

export interface AdminOrder {
  id: string;
  order_number: string;
  user_id: string;
  hotel_id: string;
  hotel_name: string;
  driver_id: string | null;
  fulfillment_type: "table" | "delivery";
  status: OrderStatus;
  delivery_address: string | null;
  customer_phone: string | null;
  table_number: string | null;
  subtotal: number | string;
  delivery_fee: number | string;
  discount: number | string;
  total: number | string;
  currency: string;
  estimated_preparation_minutes: number | null;
  created_at: string;
  updated_at: string;
  items: AdminOrderItem[];
  status_history?: AdminOrderStatusHistory[];
}

export const adminOrderAmount = (value: number | string) =>
  Number(value);

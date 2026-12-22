import type { CartItem } from "./cart";
import type { FulfillmentDetails, FulfillmentType } from "./delivery";

export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export interface OrderStatusHistory {
  status: OrderStatus;
  message?: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  hotelId: string;
  hotelName: string;
  items: CartItem[];
  fulfillmentType: FulfillmentType;
  fulfillment: FulfillmentDetails;
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  currency: "TZS";
  estimatedPreparationMinutes?: number;
  statusHistory: OrderStatusHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  hotelId: string;
  items: {
    mealId: string;
    quantity: number;
    specialInstructions?: string;
  }[];
  fulfillment: FulfillmentDetails;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  hotelName: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

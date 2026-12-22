import type { OrderSummary } from "@/types/order";

export const MOCK_ORDERS: OrderSummary[] = [
  {
    id: "order-001",
    orderNumber: "INS-2026-0001",
    hotelName: "The Savanna Hotel",
    total: 15000,
    status: "delivered",
    createdAt: "2026-10-12T12:00:00.000Z",
  },
  {
    id: "order-002",
    orderNumber: "INS-2026-0002",
    hotelName: "Coastal Pearl Hotel",
    total: 35000,
    status: "preparing",
    createdAt: "2026-10-15T15:30:00.000Z",
  },
];

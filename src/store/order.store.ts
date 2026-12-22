import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Order, OrderStatus } from "@/types/order";

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  getOrderById: (orderId: string) => Order | undefined;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    message?: string
  ) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),

      getOrderById: (orderId) =>
        get().orders.find((order) => order.id === orderId),

      updateOrderStatus: (orderId, status, message) =>
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderId || order.status === status) {
              return order;
            }

            const timestamp = new Date().toISOString();

            return {
              ...order,
              status,
              updatedAt: timestamp,
              statusHistory: [
                ...(order.statusHistory ?? []),
                { status, message, timestamp },
              ],
            };
          }),
        })),
    }),
    {
      name: "innsaveur-orders",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  DeliveryDriver,
  DeliveryAssignment,
  DeliveryStatus,
} from "@/types/delivery-management";

interface DeliveryState {
  drivers: DeliveryDriver[];
  assignments: DeliveryAssignment[];
  addDriver: (driver: DeliveryDriver) => void;
  updateDriver: (id: string, updates: Partial<DeliveryDriver>) => void;
  deleteDriver: (id: string) => void;
  assignOrder: (orderId: string, driverId: string) => void;
  updateDeliveryStatus: (id: string, status: DeliveryStatus) => void;
}

export const useDeliveryStore = create<DeliveryState>()(
  persist(
    (set) => ({
      drivers: [],
      assignments: [],

      addDriver: (driver) =>
        set((state) => ({ drivers: [driver, ...state.drivers] })),

      updateDriver: (id, updates) =>
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.id === id ? { ...driver, ...updates } : driver
          ),
        })),

      deleteDriver: (id) =>
        set((state) => ({
          drivers: state.drivers.filter((driver) => driver.id !== id),
        })),

      assignOrder: (orderId, driverId) =>
        set((state) => {
          const driver = state.drivers.find((item) => item.id === driverId);
          if (!driver || driver.status !== "available") return state;

          const existing = state.assignments.find(
            (item) => item.orderId === orderId && item.status !== "delivered" && item.status !== "failed"
          );
          if (existing) return state;

          const assignment: DeliveryAssignment = {
            id: crypto.randomUUID(),
            orderId,
            driverId,
            status: "assigned",
            assignedAt: new Date().toISOString(),
          };

          return {
            assignments: [assignment, ...state.assignments],
            drivers: state.drivers.map((item) =>
              item.id === driverId ? { ...item, status: "busy" } : item
            ),
          };
        }),

      updateDeliveryStatus: (id, status) =>
        set((state) => {
          const assignment = state.assignments.find((item) => item.id === id);
          if (!assignment) return state;

          const timestamp = new Date().toISOString();

          return {
            assignments: state.assignments.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status,
                    ...(status === "picked_up" ? { pickedUpAt: timestamp } : {}),
                    ...(status === "delivered" ? { deliveredAt: timestamp } : {}),
                  }
                : item
            ),
            drivers: ["delivered", "failed"].includes(status)
              ? state.drivers.map((driver) =>
                  driver.id === assignment.driverId
                    ? { ...driver, status: "available" }
                    : driver
                )
              : state.drivers,
          };
        }),
    }),
    {
      name: "innsaveur-deliveries",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

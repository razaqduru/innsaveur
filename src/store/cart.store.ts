import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types/cart";

interface CartState {
  items: CartItem[];
  hotelId: string | null;

  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  updateInstructions: (itemId: string, instructions: string) => void;
  clearCart: () => void;

  getSubtotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hotelId: null,

      addItem: (item) =>
        set((state) => {
          if (state.hotelId && state.hotelId !== item.hotelId) {
            return state;
          }

          const safeQuantity = Math.max(
            1,
            Math.min(99, Math.floor(item.quantity))
          );

          const existingItem = state.items.find(
            (cartItem) => cartItem.mealId === item.mealId
          );

          if (existingItem) {
            return {
              items: state.items.map((cartItem) =>
                cartItem.mealId === item.mealId
                  ? {
                      ...cartItem,
                      quantity: Math.min(
                        99,
                        cartItem.quantity + safeQuantity
                      ),
                    }
                  : cartItem
              ),
            };
          }

          return {
            hotelId: item.hotelId,
            items: [
              ...state.items,
              { ...item, quantity: safeQuantity },
            ],
          };
        }),

      removeItem: (itemId) =>
        set((state) => {
          const items = state.items.filter((item) => item.id !== itemId);

          return {
            items,
            hotelId: items.length > 0 ? items[0].hotelId : null,
          };
        }),

      updateQuantity: (itemId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            const items = state.items.filter((item) => item.id !== itemId);

            return {
              items,
              hotelId: items.length > 0 ? items[0].hotelId : null,
            };
          }

          const safeQuantity = Math.max(
            1,
            Math.min(99, Math.floor(quantity))
          );

          return {
            items: state.items.map((item) =>
              item.id === itemId
                ? { ...item, quantity: safeQuantity }
                : item
            ),
          };
        }),

      updateInstructions: (itemId, instructions) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId
              ? { ...item, specialInstructions: instructions.slice(0, 250) }
              : item
          ),
        })),

      clearCart: () => set({ items: [], hotelId: null }),

      getSubtotal: () =>
        get().items.reduce(
          (total, item) => total + item.unitPrice * item.quantity,
          0
        ),

      getItemCount: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),
    }),
    {
      name: "innsaveur-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        hotelId: state.hotelId,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CartState> | undefined;

        if (!persisted || !Array.isArray(persisted.items)) {
          return currentState;
        }

        const items = persisted.items.filter((item): item is CartItem => {
          return (
            !!item &&
            typeof item.id === "string" &&
            item.id.length > 0 &&
            typeof item.mealId === "string" &&
            item.mealId.length > 0 &&
            typeof item.hotelId === "string" &&
            item.hotelId.length > 0 &&
            typeof item.mealName === "string" &&
            typeof item.mealImageUrl === "string" &&
            (item.specialInstructions === undefined ||
              (typeof item.specialInstructions === "string" &&
                item.specialInstructions.length <= 250)) &&
            Number.isFinite(item.unitPrice) &&
            item.unitPrice > 0 &&
            Number.isInteger(item.quantity) &&
            item.quantity >= 1 &&
            item.quantity <= 99
          );
        });

        const hotelId =
          items.length > 0 &&
          items.every((item) => item.hotelId === items[0].hotelId) &&
          persisted.hotelId === items[0].hotelId
            ? items[0].hotelId
            : null;

        return {
          ...currentState,
          items: hotelId ? items : [],
          hotelId,
        };
      },
    }
  )
);

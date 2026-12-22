import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { HotelStatus, HotelSummary } from "@/types/hotel";

interface ManagedHotel extends HotelSummary {
  status: HotelStatus;
}

interface HotelState {
  hotels: ManagedHotel[];
  updateHotelStatus: (id: string, status: HotelStatus) => void;
}

export const useHotelStore = create<HotelState>()(
  persist(
    (set) => ({
      hotels: [],

      updateHotelStatus: (id, status) =>
        set((state) => ({
          hotels: state.hotels.map((hotel) =>
            hotel.id === id ? { ...hotel, status } : hotel
          ),
        })),
    }),
    {
      name: "innsaveur-hotels",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

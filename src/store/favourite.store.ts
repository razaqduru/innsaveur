import { create } from "zustand";

interface FavouriteState {
  mealIds: string[];

  addFavourite: (mealId: string) => void;
  removeFavourite: (mealId: string) => void;
  toggleFavourite: (mealId: string) => void;
  isFavourite: (mealId: string) => boolean;
  clearFavourites: () => void;
}

export const useFavouriteStore = create<FavouriteState>((set, get) => ({
  mealIds: [],

  addFavourite: (mealId) =>
    set((state) => ({
      mealIds: state.mealIds.includes(mealId)
        ? state.mealIds
        : [...state.mealIds, mealId],
    })),

  removeFavourite: (mealId) =>
    set((state) => ({
      mealIds: state.mealIds.filter((id) => id !== mealId),
    })),

  toggleFavourite: (mealId) => {
    if (get().mealIds.includes(mealId)) {
      get().removeFavourite(mealId);
    } else {
      get().addFavourite(mealId);
    }
  },

  isFavourite: (mealId) => get().mealIds.includes(mealId),

  clearFavourites: () => set({ mealIds: [] }),
}));

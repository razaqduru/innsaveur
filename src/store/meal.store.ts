import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MealSummary } from "@/types/meal";

interface MealState {
  meals: MealSummary[];
  addMeal: (meal: MealSummary) => void;
  updateMeal: (id: string, updates: Partial<MealSummary>) => void;
  deleteMeal: (id: string) => void;
  toggleAvailability: (id: string) => void;
}

export const useMealStore = create<MealState>()(
  persist(
    (set) => ({
      meals: [],

      addMeal: (meal) =>
        set((state) => ({
          meals: [meal, ...state.meals],
        })),

      updateMeal: (id, updates) =>
        set((state) => ({
          meals: state.meals.map((meal) =>
            meal.id === id ? { ...meal, ...updates } : meal
          ),
        })),

      deleteMeal: (id) =>
        set((state) => ({
          meals: state.meals.filter((meal) => meal.id !== id),
        })),

      toggleAvailability: (id) =>
        set((state) => ({
          meals: state.meals.map((meal) =>
            meal.id === id
              ? {
                  ...meal,
                  availability:
                    meal.availability === "available"
                      ? "unavailable"
                      : "available",
                }
              : meal
          ),
        })),
    }),
    {
      name: "innsaveur-meals",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

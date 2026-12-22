import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MEAL_CATEGORIES } from "@/constants/mealCategories";
import type { MealCategory } from "@/types/meal";

interface CategoryState {
  categories: MealCategory[];
  addCategory: (category: MealCategory) => void;
  updateCategory: (id: string, updates: Partial<MealCategory>) => void;
  deleteCategory: (id: string) => void;
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set) => ({
      categories: MEAL_CATEGORIES,

      addCategory: (category) =>
        set((state) => ({
          categories: [category, ...state.categories],
        })),

      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === id ? { ...category, ...updates } : category
          ),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((category) => category.id !== id),
        })),
    }),
    {
      name: "innsaveur-categories",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

import { useQuery } from "@tanstack/react-query";
import { mealService } from "@/services";
import { categoryService } from "@/services/categories/category.service";

export function useHotelMeals(hotelId: string) {
  return useQuery({
    queryKey: ["meals", "hotel", hotelId],
    queryFn: () => mealService.getMealsByHotel(hotelId),
    enabled: Boolean(hotelId),
  });
}

export function useMeal(hotelId: string, mealId: string) {
  return useQuery({
    queryKey: ["meals", hotelId, mealId],
    queryFn: () => mealService.getMealById(hotelId, mealId),
    enabled: Boolean(hotelId && mealId),
  });
}

export function useFeaturedMeals() {
  return useQuery({
    queryKey: ["meals", "featured"],
    queryFn: () => mealService.getFeaturedMeals(),
  });
}

export function useHotelCategories(hotelId: string) {
  return useQuery({
    queryKey: ["categories", "hotel", hotelId],
    queryFn: () => categoryService.getCategoriesByHotel(hotelId),
    enabled: Boolean(hotelId),
  });
}

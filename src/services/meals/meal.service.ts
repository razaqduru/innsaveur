import { apiClient } from "@/lib/api-client";
import { ENV } from "@/config/environment";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { hotelService } from "@/services/hotels/hotel.service";
import type { Meal, MealSummary, DietaryTag, MealAvailability } from "@/types/meal";

interface BackendMeal {
  id: string;
  hotel_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  price: number | string;
  discounted_price: number | string | null;
  currency: string;
  availability: string;
  dietary_tags: string[];
  allergens: string[];
  preparation_time_minutes: number | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface MealWriteData {
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  price: number;
  discounted_price: number | null;
  currency: string;
  availability: MealAvailability;
  dietary_tags: string[];
  allergens: string[];
  preparation_time_minutes: number | null;
  is_featured: boolean;
}

function normalizeImageUrl(path: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, ENV.API_URL).toString();
}

function toMeal(data: BackendMeal): Meal {
  return {
    id: data.id,
    hotelId: data.hotel_id,
    categoryId: data.category_id,
    name: data.name,
    slug: data.slug,
    description: data.description ?? "",
    imageUrl: normalizeImageUrl(data.image_url),
    price: Number(data.price),
    discountedPrice:
      data.discounted_price === null
        ? undefined
        : Number(data.discounted_price),
    currency: data.currency as "TZS",
    availability: data.availability as MealAvailability,
    dietaryTags: data.dietary_tags as DietaryTag[],
    allergens: data.allergens ?? [],
    preparationTimeMinutes: data.preparation_time_minutes ?? undefined,
    isFeatured: data.is_featured,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

function toMealSummary(meal: Meal, hotelName: string): MealSummary {
  return {
    id: meal.id,
    hotelId: meal.hotelId,
    categoryId: meal.categoryId,
    hotelName,
    name: meal.name,
    imageUrl: meal.imageUrl,
    price: meal.price,
    discountedPrice: meal.discountedPrice,
    availability: meal.availability,
    description: meal.description,
    dietaryTags: meal.dietaryTags,
    allergens: meal.allergens,
    preparationTimeMinutes: meal.preparationTimeMinutes,
  };
}

export const mealService = {
  async getMealsByHotel(
    hotelId: string,
    includeInactiveCategories = false,
  ): Promise<Meal[]> {
    const response = await apiClient.get<BackendMeal[]>(
      includeInactiveCategories
        ? API_ENDPOINTS.MEALS.MANAGE_BY_HOTEL(hotelId)
        : API_ENDPOINTS.MEALS.BY_HOTEL(hotelId),
    );
    return response.data.map(toMeal);
  },

  async getMealById(hotelId: string, mealId: string): Promise<Meal> {
    const response = await apiClient.get<BackendMeal>(
      API_ENDPOINTS.MEALS.DETAIL(hotelId, mealId),
    );
    return toMeal(response.data);
  },

  async createMeal(hotelId: string, data: MealWriteData): Promise<Meal> {
    const response = await apiClient.post<BackendMeal>(
      API_ENDPOINTS.MEALS.BY_HOTEL(hotelId),
      data,
    );
    return toMeal(response.data);
  },

  async updateMeal(
    hotelId: string,
    mealId: string,
    data: Partial<MealWriteData>,
  ): Promise<Meal> {
    const response = await apiClient.patch<BackendMeal>(
      API_ENDPOINTS.MEALS.DETAIL(hotelId, mealId),
      data,
    );
    return toMeal(response.data);
  },

  async uploadMealImage(
    hotelId: string,
    mealId: string,
    file: File,
  ): Promise<Meal> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<BackendMeal>(
      API_ENDPOINTS.MEALS.IMAGE(hotelId, mealId),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return toMeal(response.data);
  },

  async deleteMeal(hotelId: string, mealId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.MEALS.DETAIL(hotelId, mealId));
  },

  async getFeaturedMeals(): Promise<MealSummary[]> {
    const hotels = await hotelService.getHotels();
    const results = await Promise.all(
      hotels.map(async (hotel) => {
        const meals = await this.getMealsByHotel(hotel.id);
        return meals
          .filter((meal) => meal.availability === "available")
          .map((meal) => toMealSummary(meal, hotel.name));
      }),
    );
    return results.flat();
  },
};

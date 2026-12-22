import { apiClient } from "@/lib/api-client";
import { ENV } from "@/config/environment";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type { MealCategory } from "@/types/meal";

interface BackendCategory {
  id: string;
  hotel_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryWriteData {
  name: string;
  description: string | null;
  image_url: string | null;
  is_active?: boolean;
}

function normalizeImageUrl(path: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, ENV.API_URL).toString();
}

function toCategory(data: BackendCategory): MealCategory {
  return {
    id: data.id,
    name: data.name,
    description: data.description ?? undefined,
    imageUrl: normalizeImageUrl(data.image_url),
    isActive: data.is_active,
  };
}

export const categoryService = {
  async getCategoriesByHotel(
    hotelId: string,
    includeInactive = false,
  ): Promise<MealCategory[]> {
    const response = await apiClient.get<BackendCategory[]>(
      includeInactive
        ? API_ENDPOINTS.CATEGORIES.MANAGE_BY_HOTEL(hotelId)
        : API_ENDPOINTS.CATEGORIES.BY_HOTEL(hotelId),
    );

    return response.data.map(toCategory);
  },

  async createCategory(
    hotelId: string,
    data: CategoryWriteData,
  ): Promise<MealCategory> {
    const response = await apiClient.post<BackendCategory>(
      API_ENDPOINTS.CATEGORIES.BY_HOTEL(hotelId),
      data,
    );
    return toCategory(response.data);
  },

  async updateCategory(
    hotelId: string,
    categoryId: string,
    data: Partial<CategoryWriteData>,
  ): Promise<MealCategory> {
    const response = await apiClient.patch<BackendCategory>(
      API_ENDPOINTS.CATEGORIES.DETAIL(hotelId, categoryId),
      data,
    );
    return toCategory(response.data);
  },

  async deleteCategory(hotelId: string, categoryId: string): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.CATEGORIES.DETAIL(hotelId, categoryId),
    );
  },
};

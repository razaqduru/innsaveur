import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { ENV } from "@/config/environment";
import type { Hotel, HotelSummary } from "@/types/hotel";

interface BackendHotel {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string;
  city: string;
  region: string | null;
  country: string;
  latitude: number | string | null;
  longitude: number | string | null;
  delivery_available: boolean;
  table_service_available: boolean;
  logo_url: string | null;
  cover_image_url: string | null;
  status: "pending" | "approved" | "rejected" | "suspended";
  created_at: string;
  updated_at: string;
}

function imageUrl(path: string | null): string | undefined {
  if (!path) return undefined;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return new URL(path, ENV.API_URL).toString();
}

function toHotelSummary(data: BackendHotel): HotelSummary {
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    logoUrl: imageUrl(data.logo_url),
    coverImageUrl: imageUrl(data.cover_image_url) ?? "",
    city: data.city,
    deliveryAvailable: data.delivery_available,
    tableServiceAvailable: data.table_service_available,
  };
}

function toHotel(data: BackendHotel): Hotel {
  const status =
    data.status === "approved"
      ? "active"
      : data.status === "suspended" || data.status === "rejected"
        ? "suspended"
        : "inactive";

  return {
    ...toHotelSummary(data),
    description: data.description ?? "",
    location: {
      address: data.address,
      city: data.city,
      region: data.region ?? "",
      country: data.country,
      latitude:
        data.latitude === null ? undefined : Number(data.latitude),
      longitude:
        data.longitude === null ? undefined : Number(data.longitude),
    },
    phoneNumber: data.phone ?? "",
    email: data.email ?? undefined,
    openingHours: [],
    status,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export const hotelService = {
  async getHotels(): Promise<HotelSummary[]> {
    const response = await apiClient.get<BackendHotel[]>(
      API_ENDPOINTS.HOTELS.LIST,
    );

    return response.data.map(toHotelSummary);
  },

  async getHotelById(hotelId: string): Promise<Hotel> {
    const response = await apiClient.get<BackendHotel>(
      API_ENDPOINTS.HOTELS.DETAIL(hotelId),
    );

    return toHotel(response.data);
  },

  async updateHotelAvailability(
    hotelId: string,
    data: {
      delivery_available?: boolean;
      table_service_available?: boolean;
    },
  ): Promise<Hotel> {
    const response = await apiClient.patch<BackendHotel>(
      API_ENDPOINTS.HOTELS.DETAIL(hotelId),
      data,
    );
    return toHotel(response.data);
  },

  async getMyManagedHotel(): Promise<Hotel> {
    const response = await apiClient.get<BackendHotel>(
      API_ENDPOINTS.HOTELS.MY_MANAGED,
    );

    return toHotel(response.data);
  },

  async searchHotels(query: string): Promise<HotelSummary[]> {
    const hotels = await this.getHotels();
    const search = query.trim().toLowerCase();

    if (!search) return hotels;

    return hotels.filter(
      (hotel) =>
        hotel.name.toLowerCase().includes(search) ||
        hotel.city.toLowerCase().includes(search),
    );
  },
};

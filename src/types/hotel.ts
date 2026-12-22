export type HotelStatus = "active" | "inactive" | "suspended";

export interface HotelLocation {
  address: string;
  city: string;
  region: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

export interface HotelOpeningHours {
  day: string;
  openingTime: string;
  closingTime: string;
  isClosed: boolean;
}

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  description: string;
  logoUrl?: string;
  coverImageUrl: string;
  location: HotelLocation;
  phoneNumber: string;
  email?: string;
  priceRange?: string;
  openingHours: HotelOpeningHours[];
  status: HotelStatus;
  deliveryAvailable: boolean;
  tableServiceAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HotelSummary {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  coverImageUrl: string;
  city: string;
  deliveryAvailable: boolean;
  tableServiceAvailable: boolean;
}

import type { HotelSummary } from "@/types/hotel";

export const MOCK_HOTELS: HotelSummary[] = [
  {
    id: "hotel-001",
    name: "The Savanna Hotel",
    slug: "the-savanna-hotel",
    coverImageUrl: "/images/hotels/savanna-hotel.jpg",
    city: "Dar es Salaam",
    deliveryAvailable: true,
    tableServiceAvailable: true,
  },
  {
    id: "hotel-002",
    name: "Coastal Pearl Hotel",
    slug: "coastal-pearl-hotel",
    coverImageUrl: "/images/hotels/coastal-pearl.jpg",
    city: "Zanzibar",
    deliveryAvailable: true,
    tableServiceAvailable: true,
  },
  {
    id: "hotel-003",
    name: "Highland View Lodge",
    slug: "highland-view-lodge",
    coverImageUrl: "/images/hotels/highland-view.jpg",
    city: "Arusha",
    deliveryAvailable: false,
    tableServiceAvailable: true,
  },
];

import { useQuery } from "@tanstack/react-query";
import { hotelService } from "@/services";

export function useHotels() {
  return useQuery({
    queryKey: ["hotels"],
    queryFn: hotelService.getHotels,
  });
}

export function useHotel(hotelId: string) {
  return useQuery({
    queryKey: ["hotels", hotelId],
    queryFn: () => hotelService.getHotelById(hotelId),
    enabled: Boolean(hotelId),
  });
}

export function useSearchHotels(search: string) {
  return useQuery({
    queryKey: ["hotels", "search", search],
    queryFn: () => hotelService.searchHotels(search),
    enabled: search.trim().length > 0,
  });
}

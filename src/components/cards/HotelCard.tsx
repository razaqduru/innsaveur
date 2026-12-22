import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";
import { MapPin, Truck, Utensils, ArrowUpRight } from "lucide-react";
import type { HotelSummary } from "@/types/hotel";
import { ImageWithFallback } from "@/components/common/ImageWithFallback";

export function HotelCard({ hotel }: { hotel: HotelSummary }) {
  return (
    <Link
      to={ROUTE_PATHS.HOTEL_DETAILS.replace(":hotelId", hotel.id)}
      className="group overflow-hidden rounded-2xl border border-[#F1E5D8] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative overflow-hidden">
        <ImageWithFallback
          src={hotel.coverImageUrl}
          alt={hotel.name}
          className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-stone-700 shadow-sm">
          Hotel restaurant
        </span>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-center gap-3">
          {hotel.logoUrl && (
            <ImageWithFallback
              src={hotel.logoUrl}
              alt={`${hotel.name} logo`}
              className="size-12 shrink-0 rounded-xl border border-[#F1E5D8] bg-white object-contain p-1"
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-bold transition group-hover:text-orange-600">
                {hotel.name}
              </h3>
              <ArrowUpRight className="size-5 shrink-0 text-stone-400 transition group-hover:text-orange-600" />
            </div>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
              <MapPin className="size-4 text-orange-600" />
              {hotel.city}
            </p>
          </div>
        </div>


        <div className="flex flex-wrap gap-2 border-t pt-3">
          {hotel.deliveryAvailable && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700">
              <Truck className="size-3.5" /> Delivery
            </span>
          )}

          {hotel.tableServiceAvailable && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1.5 text-xs font-medium text-stone-700">
              <Utensils className="size-3.5" /> Table service
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

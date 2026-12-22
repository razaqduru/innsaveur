import { Link } from "react-router-dom";
import type { MealSummary } from "@/types/meal";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { MealImage } from "@/components/common/MealImage";

export function MealCard({
  meal,
  hotelName,
}: {
  meal: MealSummary;
  hotelName: string;
}) {
  return (
    <Link
      to={`/hotels/${meal.hotelId}/meals/${meal.id}`}
      className="group block overflow-hidden rounded-xl border bg-white transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="overflow-hidden">
        <MealImage
          src={meal.imageUrl}
          imageStorageId={meal.imageStorageId}
          alt={meal.name}
          className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="space-y-2 p-4">
        <h3 className="font-semibold transition group-hover:text-orange-600">
          {meal.name}
        </h3>

        <p className="text-sm text-muted-foreground">{hotelName}</p>

        <PriceDisplay amount={meal.discountedPrice ?? meal.price} />
      </div>
    </Link>
  );
}

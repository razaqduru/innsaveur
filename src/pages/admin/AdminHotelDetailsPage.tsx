import { Link, useParams } from "react-router-dom";
import { useHotelStore } from "@/store/hotel.store";
import { useMealStore } from "@/store/meal.store";
import { formatCurrency } from "@/utils/formatCurrency";

export function AdminHotelDetailsPage() {
  const { hotelId } = useParams<{ hotelId: string }>();
  const hotels = useHotelStore((state) => state.hotels);
  const meals = useMealStore((state) => state.meals);

  const hotel = hotels.find((item) => item.id === hotelId);
  const hotelMeals = meals.filter((meal) => meal.hotelId === hotelId);

  if (!hotel) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Hotel not found</h1>
        <Link to="/admin/hotels" className="text-orange-600">
          Back to hotels
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <Link to="/admin/hotels" className="text-sm font-semibold text-orange-600">
        ← Back to hotels
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">{hotel.name}</h1>
        <p className="mt-1 text-sm text-gray-500">{hotel.city}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
<div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Meals listed</p>
          <p className="mt-2 text-2xl font-bold">{hotelMeals.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Delivery</p>
          <p className="mt-2 font-semibold">{hotel.deliveryAvailable ? "Available" : "Unavailable"}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Table service</p>
          <p className="mt-2 font-semibold">{hotel.tableServiceAvailable ? "Available" : "Unavailable"}</p>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h2 className="text-lg font-bold">Hotel status</h2>
        <p className="mt-2 capitalize text-sm">{hotel.status}</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold">Hotel meals</h2>
        {hotelMeals.length === 0 ? (
          <p className="rounded-xl border bg-white p-5 text-sm text-gray-500">
            No meals registered for this hotel.
          </p>
        ) : (
          <div className="divide-y rounded-xl border bg-white">
            {hotelMeals.map((meal) => (
              <div key={meal.id} className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="font-semibold">{meal.name}</p>
                  <p className="mt-1 text-xs capitalize text-gray-500">{meal.availability.replace("_", " ")}</p>
                </div>
                <p className="whitespace-nowrap font-semibold">{formatCurrency(meal.price)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

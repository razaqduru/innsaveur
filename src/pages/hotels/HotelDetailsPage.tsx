import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
} from "lucide-react";

import { useHotel } from "@/hooks/queries/useHotels";
import { useHotelMeals } from "@/hooks/queries/useMeals";
import { MealCard } from "@/components/cards/MealCard";

export function HotelDetailsPage() {
  const { hotelId = "" } = useParams();

  const {
    data: hotel,
    isLoading: hotelLoading,
    isError: hotelError,
    refetch: refetchHotel,
  } = useHotel(hotelId);

  const {
    data: meals = [],
    isLoading: mealsLoading,
    isError: mealsError,
    refetch: refetchMeals,
  } = useHotelMeals(hotelId);

  const hotelMeals = meals.filter(
    (meal) => meal.availability === "available"
  );

  if (hotelLoading) {
    return (
      <section className="container-app mx-auto px-4 py-20">
        <div className="animate-pulse space-y-5">
          <div className="h-6 w-32 rounded bg-stone-200" />
          <div className="h-72 rounded-2xl bg-stone-200 md:h-96" />
          <div className="h-8 w-64 rounded bg-stone-200" />
          <div className="h-5 w-96 max-w-full rounded bg-stone-200" />
        </div>
      </section>
    );
  }

  if (hotelError) {
    return (
      <section className="container-app mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Unable to load hotel</h1>
        <p className="mt-3 text-stone-500">
          Please check your connection and try again.
        </p>

        <button
          onClick={() => refetchHotel()}
          className="mt-6 rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
        >
          Try again
        </button>
      </section>
    );
  }

  if (!hotel) {
    return (
      <section className="container-app mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">Hotel not found</h1>
        <p className="mt-3 text-stone-500">
          This hotel may no longer be available.
        </p>

        <Link
          to={ROUTE_PATHS.EXPLORE}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
        >
          <ArrowLeft className="size-4" />
          Explore hotels
        </Link>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <section className="container-app mx-auto px-4 pb-12 pt-6">
        <Link
          to={ROUTE_PATHS.EXPLORE}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-orange-600"
        >
          <ArrowLeft className="size-4" />
          Back to hotels
        </Link>

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="relative">
            {hotel.coverImageUrl ? (
              <img
                src={hotel.coverImageUrl}
                alt={hotel.name}
                className="h-64 w-full object-cover md:h-96"
              />
            ) : (
              <div className="h-64 w-full bg-gradient-to-br from-orange-100 via-orange-50 to-stone-100 md:h-96" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

            <div className="absolute bottom-0 left-0 p-6 text-white md:p-10">
              <span className="mb-3 inline-block rounded-full bg-orange-500 px-3 py-1 text-xs font-semibold">
                InnSaveur hotel partner
              </span>

              <h1 className="text-3xl font-bold md:text-5xl">
                {hotel.name}
              </h1>

              <p className="mt-3 flex items-center gap-2 text-sm text-white/90 md:text-base">
                <MapPin className="size-4" />
                {hotel.location.city}
                {hotel.location.region
                  ? `, ${hotel.location.region}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-7">
            <div className="space-y-2">
              {hotel.description ? (
                <p className="max-w-2xl text-sm leading-6 text-stone-600">
                  {hotel.description}
                </p>
              ) : (
                <p className="text-sm text-stone-500">
                  Explore meals from {hotel.name}.
                </p>
              )}

              {hotel.phoneNumber && (
                <p className="text-sm text-stone-600">
                  Contact: {hotel.phoneNumber}
                </p>
              )}
            </div>

            <Link
              to={`/hotels/${hotel.id}/menu`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
            >
              Explore menu
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <section className="mt-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
                Discover the food
              </p>

              <h2 className="mt-1 text-2xl font-bold text-stone-900 md:text-3xl">
                Popular meals
              </h2>

              <p className="mt-2 text-sm text-stone-500">
                Explore meals offered by {hotel.name}.
              </p>
            </div>

            <Link
              to={`/hotels/${hotel.id}/menu`}
              className="hidden items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700 sm:inline-flex"
            >
              View full menu
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {mealsLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border bg-white"
                >
                  <div className="h-48 animate-pulse bg-stone-100" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-stone-100" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-stone-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : mealsError ? (
            <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
              <p className="font-medium text-stone-700">
                Unable to load meals.
              </p>

              <button
                onClick={() => refetchMeals()}
                className="mt-4 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Try again
              </button>
            </div>
          ) : hotelMeals.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hotelMeals.map((meal) => (
                <MealCard
                  key={meal.id}
                  meal={{
                    id: meal.id,
                    hotelId: meal.hotelId,
                    categoryId: meal.categoryId,
                    hotelName: hotel.name,
                    name: meal.name,
                    imageUrl: meal.imageUrl,
                    price: meal.price,
                    discountedPrice: meal.discountedPrice,
                    availability: meal.availability,
                    description: meal.description,
                    dietaryTags: meal.dietaryTags,
                    allergens: meal.allergens,
                    preparationTimeMinutes: meal.preparationTimeMinutes,
                  }}
                  hotelName={hotel.name}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed bg-white p-10 text-center">
              <p className="font-medium text-stone-700">
                No meals available yet.
              </p>

              <p className="mt-2 text-sm text-stone-500">
                Check back later for this hotel's menu.
              </p>
            </div>
          )}

          <Link
            to={`/hotels/${hotel.id}/menu`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-5 py-3 font-semibold text-orange-700 transition hover:bg-orange-50 sm:hidden"
          >
            View full menu
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </section>
    </div>
  );
}

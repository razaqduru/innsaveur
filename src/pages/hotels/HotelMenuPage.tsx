import { ROUTE_PATHS } from "@/routes/routePaths";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Search,
  Utensils,
} from "lucide-react";

import { useHotel } from "@/hooks/queries/useHotels";
import {
  useHotelMeals,
  useHotelCategories,
} from "@/hooks/queries/useMeals";
import { MealCard } from "@/components/cards/MealCard";
import type { MealSummary } from "@/types/meal";

export function HotelMenuPage() {
  const { hotelId = "" } = useParams();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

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

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useHotelCategories(hotelId);

  const hotelMeals = useMemo(
    () =>
      meals.filter((meal) => meal.availability === "available"),
    [meals]
  );

  const availableCategories = useMemo(
    () =>
      categories.filter((category) =>
        hotelMeals.some((meal) => meal.categoryId === category.id)
      ),
    [categories, hotelMeals]
  );

  const filteredMeals = useMemo(() => {
    const query = search.trim().toLowerCase();

    return hotelMeals.filter((meal) => {
      const matchesSearch =
        meal.name.toLowerCase().includes(query) ||
        meal.description.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "all" ||
        meal.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [hotelMeals, search, selectedCategory]);

  const mealSummaries: MealSummary[] = useMemo(
    () =>
      filteredMeals.map((meal) => ({
        id: meal.id,
        hotelId: meal.hotelId,
        categoryId: meal.categoryId,
        hotelName: hotel?.name ?? "",
        name: meal.name,
        imageUrl: meal.imageUrl,
        price: meal.price,
        discountedPrice: meal.discountedPrice,
        availability: meal.availability,
        description: meal.description,
        dietaryTags: meal.dietaryTags,
        allergens: meal.allergens,
        preparationTimeMinutes: meal.preparationTimeMinutes,
      })),
    [filteredMeals, hotel]
  );

  const selectedCategoryName =
    selectedCategory === "all"
      ? "All meals"
      : availableCategories.find(
          (category) => category.id === selectedCategory
        )?.name ?? "Meals";

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
  };

  if (hotelLoading) {
    return (
      <section className="container-app mx-auto px-4 py-20">
        <div className="animate-pulse space-y-5">
          <div className="h-6 w-32 rounded bg-stone-200" />
          <div className="h-56 rounded-2xl bg-stone-200 md:h-72" />
          <div className="h-8 w-64 rounded bg-stone-200" />
          <div className="h-12 max-w-xl rounded-xl bg-stone-200" />
        </div>
      </section>
    );
  }

  if (hotelError) {
    return (
      <section className="container-app mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Unable to load hotel</h1>
        <p className="mt-3 text-sm text-stone-500">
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

  const loading = mealsLoading || categoriesLoading;
  const dataError = mealsError || categoriesError;

  return (
    <div className="min-h-screen bg-stone-50">
      <section className="container-app mx-auto px-4 py-6">
        <Link
          to={`/hotels/${hotel.id}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-orange-600"
        >
          <ArrowLeft className="size-4" />
          Back to hotel
        </Link>

        <div className="relative overflow-hidden rounded-2xl">
          {hotel.coverImageUrl ? (
            <img
              src={hotel.coverImageUrl}
              alt={hotel.name}
              className="h-56 w-full object-cover md:h-72"
            />
          ) : (
            <div className="h-56 w-full bg-gradient-to-br from-orange-100 via-orange-50 to-stone-100 md:h-72" />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/75 to-black/10" />

          <div className="absolute inset-0 flex flex-col justify-end p-6 text-white md:p-10">
            <span className="mb-2 text-sm font-semibold uppercase tracking-wider text-orange-300">
              Explore our menu
            </span>

            <h1 className="text-3xl font-bold md:text-5xl">
              {hotel.name}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-white/90">
              <MapPin className="size-4" />
              {hotel.location.city}
              {hotel.location.region
                ? `, ${hotel.location.region}`
                : ""}
            </p>
          </div>
        </div>

        <div className="mb-8 mt-10">
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
              Food and drinks
            </p>

            <h2 className="mt-1 text-2xl font-bold text-stone-900 md:text-3xl">
              Discover the menu
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Choose something delicious from {hotel.name}.
            </p>
          </div>

          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search meals..."
              aria-label="Search meals"
              className="h-12 w-full rounded-xl border border-stone-200 bg-white pl-12 pr-4 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>

        {!loading && !dataError && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("all")}
              className={
                "rounded-full px-5 py-2.5 text-sm font-semibold transition " +
                (selectedCategory === "all"
                  ? "bg-orange-600 text-white"
                  : "border bg-white text-stone-600 hover:border-orange-300 hover:text-orange-600")
              }
            >
              All meals
            </button>

            {availableCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={
                  "rounded-full px-5 py-2.5 text-sm font-semibold transition " +
                  (selectedCategory === category.id
                    ? "bg-orange-600 text-white"
                    : "border bg-white text-stone-600 hover:border-orange-300 hover:text-orange-600")
                }
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-stone-900">
            {selectedCategoryName}
          </h2>

          {!loading && !dataError && (
            <span className="text-sm text-stone-500">
              {filteredMeals.length} meals
            </span>
          )}
        </div>

        {loading ? (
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
        ) : dataError ? (
          <div className="rounded-2xl border border-red-200 bg-white px-5 py-16 text-center">
            <h3 className="text-lg font-semibold text-stone-800">
              Unable to load menu
            </h3>
            <p className="mt-2 text-sm text-stone-500">
              Please try again.
            </p>
            <button
              onClick={() => {
                if (mealsError) void refetchMeals();
                if (categoriesError) void refetchCategories();
              }}
              className="mt-5 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Try again
            </button>
          </div>
        ) : mealSummaries.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {mealSummaries.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                hotelName={hotel.name}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed bg-white px-5 py-16 text-center">
            <Utensils className="mx-auto size-10 text-orange-400" />

            <h3 className="mt-4 text-lg font-semibold text-stone-800">
              {hotelMeals.length === 0
                ? "No meals available yet"
                : "No meals found"}
            </h3>

            <p className="mt-2 text-sm text-stone-500">
              {hotelMeals.length === 0
                ? "Check back later for this hotel's menu."
                : "Try another search or choose a different category."}
            </p>

            {(search || selectedCategory !== "all") && (
              <button
                onClick={clearFilters}
                className="mt-5 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

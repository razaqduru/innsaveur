import { ROUTE_PATHS } from "@/routes/routePaths";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  Fish,
  MapPin,
  Sandwich,
  Search,
  Soup,
  Sprout,
  UtensilsCrossed,
} from "lucide-react";

import { useHotels } from "@/hooks/queries/useHotels";
import { useFeaturedMeals } from "@/hooks/queries/useMeals";

import { MealCard } from "@/components/cards/MealCard";
import { HotelCard } from "@/components/cards/HotelCard";
import { OfferCard } from "@/components/cards/OfferCard";
import { SectionHeading } from "@/components/common/SectionHeading";

const categories = [
  { label: "All meals", value: "all", icon: UtensilsCrossed },
  { label: "Local dishes", value: "local", icon: Soup },
  { label: "Seafood", value: "seafood", icon: Fish },
  { label: "Burgers", value: "burger", icon: Sandwich },
  { label: "Healthy", value: "healthy", icon: Sprout },
];

export function HomePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const {
    data: meals = [],
    isLoading: mealsLoading,
    isError: mealsError,
    refetch: refetchMeals,
  } = useFeaturedMeals();

  const {
    data: hotels = [],
    isLoading: hotelsLoading,
    isError: hotelsError,
    refetch: refetchHotels,
  } = useHotels();

  const filteredMeals = useMemo(() => {
    const query = search.trim().toLowerCase();

    return meals.filter((meal) => {
      if (meal.availability !== "available") return false;

      const matchesSearch =
        meal.name.toLowerCase().includes(query) ||
        meal.hotelName.toLowerCase().includes(query);

      const name = meal.name.toLowerCase();

      const matchesCategory =
        category === "all" ||
        (category === "local" && name.includes("pilau")) ||
        (category === "seafood" && name.includes("seafood")) ||
        (category === "burger" && name.includes("burger")) ||
        (category === "healthy" &&
          (name.includes("fruit") || name.includes("salad")));

      return matchesSearch && matchesCategory;
    });
  }, [meals, search, category]);

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-stone-800">
      {/* Hero */}
      <section className="relative mb-5 pb-12">
        <div className="relative isolate overflow-hidden bg-stone-900">
          <img
            src="/images/hero-food.jpg"
            alt="Freshly prepared food on a dining table"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 -z-10 bg-black/50" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-black/25 to-black/60" />

          <div className="container-app mx-auto flex min-h-[460px] flex-col items-center justify-center px-4 pb-28 pt-16 text-center sm:min-h-[490px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm text-white backdrop-blur-md">
              <UtensilsCrossed className="size-4 text-orange-400" />
              Discover. Order. Enjoy.
            </span>

            <h1
              className="mt-7 max-w-4xl text-5xl font-normal italic leading-[1.12] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]"
              style={{
                fontFamily:
                  '"URW Chancery L", "Apple Chancery", "Brush Script MT", cursive',
              }}
            >
              Great food, from
              <span className="mt-1 block text-orange-400">
                great hotels.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-white/90 sm:text-lg">
              Explore hotel restaurants, discover memorable meals and have
              your favourites delivered or served at your table.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-white/90">
              <span className="flex items-center gap-2">
                <MapPin className="size-4 text-orange-400" />
                Hotels across Tanzania
              </span>

              <span className="flex items-center gap-2">
                <Clock3 className="size-4 text-orange-400" />
                Convenient ordering
              </span>
            </div>
          </div>
        </div>

        {/* Search panel: overlaps only the bottom edge of the hero */}
        <div className="absolute bottom-0 left-1/2 z-10 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 translate-y-1/2">
          <div className="flex flex-col gap-2 rounded-2xl border border-[#F1E5D8] bg-white p-2 shadow-xl sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <Search className="size-5 shrink-0 text-orange-600" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search meals or hotels..."
                className="w-full min-w-0 bg-transparent py-3 text-sm text-stone-800 outline-none placeholder:text-stone-400"
              />
            </div>

            <Link
              to={ROUTE_PATHS.EXPLORE}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
            >
              Explore hotels <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured meals */}
      <section className="w-full px-5 py-14 sm:px-7 lg:px-8 md:py-16">
        <div className="mx-auto max-w-screen-2xl">
          <div className="mb-7 text-center">
            <div className="flex items-center justify-center gap-5 sm:gap-9">
              <span className="h-0.5 w-12 rounded-full bg-orange-500 sm:w-20" />
              <h2
                className="text-3xl font-bold tracking-tight text-[#292522] sm:text-4xl md:text-5xl"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                Discover popular meals
              </h2>
              <span className="h-0.5 w-12 rounded-full bg-orange-500 sm:w-20" />
            </div>

            <p className="mt-3 text-sm text-stone-500 sm:text-base">
              Explore available dishes from our partner hotels.
            </p>
          </div>

          <div className="mb-8 flex flex-wrap justify-center gap-2 sm:gap-3">
            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.value}
                  onClick={() => setCategory(item.value)}
                  className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-medium transition sm:px-6 ${
                    category === item.value
                      ? "border-orange-600 bg-orange-600 text-white shadow-sm"
                      : "border-orange-100 bg-white text-stone-700 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                  }`}
                >
                  <Icon className="size-5 shrink-0" strokeWidth={1.8} />
                  {item.label}
                </button>
              );
            })}
          </div>

        {mealsLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-xl border bg-white"
              />
            ))}
          </div>
        ) : mealsError ? (
          <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
            <p className="font-semibold">Unable to load meals</p>
            <p className="mt-2 text-sm text-stone-500">
              Please check your connection and try again.
            </p>
            <button
              onClick={() => refetchMeals()}
              className="mt-4 font-semibold text-orange-600"
            >
              Try again
            </button>
          </div>
        ) : filteredMeals.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredMeals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                hotelName={meal.hotelName}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center">
            <p className="font-semibold">No meals found</p>
            <p className="mt-2 text-sm text-stone-500">
              Try another search or category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
              className="mt-4 font-semibold text-orange-600"
            >
              Clear filters
            </button>
          </div>
        )}
        </div>
      </section>

      {/* Offers */}
      <section className="bg-orange-50/70 py-12">
        <div className="container-app mx-auto">
          <SectionHeading
            title="Special offers"
            description="Enjoy something extra on your next order."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <OfferCard
              title="Your next meal awaits"
              description="Discover special meals from selected partner hotels."
              discount="SPECIAL PICKS"
            />
            <OfferCard
              title="Discover new places"
              description="Explore hotel restaurants and find your next favourite."
              discount="EXPLORE MORE"
            />
          </div>
        </div>
      </section>

      {/* Partner hotels */}
      <section className="container-app mx-auto py-14 md:py-16">
        <SectionHeading
          title="Explore partner hotels"
          description="Discover places serving memorable food and experiences."
          action={
            <Link
              to={ROUTE_PATHS.EXPLORE}
              className="hidden items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700 sm:flex"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          }
        />

        {hotelsLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border bg-white"
              />
            ))}
          </div>
        ) : hotelsError ? (
          <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
            <p className="font-semibold">Unable to load hotels</p>
            <button
              onClick={() => refetchHotels()}
              className="mt-4 font-semibold text-orange-600"
            >
              Try again
            </button>
          </div>
        ) : hotels.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.slice(0, 3).map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center">
            <p className="font-semibold">No partner hotels available yet</p>
            <p className="mt-2 text-sm text-stone-500">
              Approved hotels will appear here.
            </p>
          </div>
        )}

        <Link
          to={ROUTE_PATHS.EXPLORE}
          className="mt-6 inline-flex items-center gap-2 font-semibold text-orange-600 sm:hidden"
        >
          Explore all hotels <ArrowRight className="size-4" />
        </Link>
      </section>
    </div>
  );
}

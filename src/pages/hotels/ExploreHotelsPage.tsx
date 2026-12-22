import { useMemo, useState } from "react";
import { Search, MapPin, SlidersHorizontal } from "lucide-react";
import { HotelCard } from "@/components/cards/HotelCard";
import { useHotels } from "@/hooks/queries/useHotels";

export function ExploreHotelsPage() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("all");

  const {
    data: hotels = [],
    isLoading,
    isError,
    refetch,
  } = useHotels();

  const cities = useMemo(
    () => [...new Set(hotels.map((hotel) => hotel.city).filter(Boolean))].sort(),
    [hotels]
  );

  const filteredHotels = useMemo(() => {
    const query = search.trim().toLowerCase();

    return hotels.filter((hotel) => {
      const matchesSearch =
        hotel.name.toLowerCase().includes(query) ||
        hotel.city.toLowerCase().includes(query);

      const matchesCity = city === "all" || hotel.city === city;

      return matchesSearch && matchesCity;
    });
  }, [hotels, search, city]);

  const clearFilters = () => {
    setSearch("");
    setCity("all");
  };

  const hasFilters = Boolean(search) || city !== "all";

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-stone-800">
      <section className="border-b bg-white">
        <div className="container-app mx-auto px-4 py-12 md:py-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-orange-600">
            Discover your next meal
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Explore hotels
          </h1>

          <p className="mt-4 max-w-2xl text-stone-600">
            Discover hotel restaurants, explore their menus and choose how
            you would like to enjoy your meal.
          </p>

          <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-xl border bg-white px-4 shadow-sm focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
            <Search className="size-5 shrink-0 text-orange-600" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search hotel name or city..."
              aria-label="Search hotels by name or city"
              className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-stone-400"
            />
          </div>
        </div>
      </section>

      <section className="container-app mx-auto px-4 py-10">
        <div className="mb-6 flex flex-col gap-5 rounded-2xl border bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <SlidersHorizontal className="size-5 text-orange-600" />
            <span>Filter hotels</span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <label className="flex items-center gap-2 text-sm">
              <MapPin className="size-4 text-orange-600" />
              <span className="text-stone-600">City</span>

              <select
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="rounded-lg border bg-white px-3 py-2 outline-none focus:border-orange-500"
              >
                <option value="all">All cities</option>

                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Hotels to explore</h2>

            {!isLoading && !isError && (
              <p className="mt-1 text-sm text-stone-500">
                {filteredHotels.length}{" "}
                {filteredHotels.length === 1 ? "hotel" : "hotels"} found
              </p>
            )}
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              Clear filters
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border bg-white"
              >
                <div className="h-48 animate-pulse bg-stone-100" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-stone-100" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-stone-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-white px-6 py-16 text-center">
            <h3 className="text-lg font-semibold">Unable to load hotels</h3>
            <p className="mt-2 text-sm text-stone-500">
              Please check your connection and try again.
            </p>

            <button
              onClick={() => refetch()}
              className="mt-5 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Try again
            </button>
          </div>
        ) : filteredHotels.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
            <Search className="mx-auto size-10 text-stone-300" />

            <h3 className="mt-4 text-lg font-semibold">
              {hotels.length === 0 ? "No hotels available yet" : "No hotels found"}
            </h3>

            <p className="mt-2 text-sm text-stone-500">
              {hotels.length === 0
                ? "Approved hotels will appear here."
                : "Try another search or change your city filter."}
            </p>

            {hasFilters && (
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

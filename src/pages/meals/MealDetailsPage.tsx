import { ROUTE_PATHS } from "@/routes/routePaths";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock3,
  Minus,
  Plus,
  ShoppingCart,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useMeal } from "@/hooks/queries/useMeals";
import { useHotel } from "@/hooks/queries/useHotels";

import { useCartStore } from "@/store/cart.store";

import { PriceDisplay } from "@/components/common/PriceDisplay";
import { MealImage } from "@/components/common/MealImage";

import { formatCurrency } from "@/utils/formatCurrency";

const dietaryLabels: Record<string, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  halal: "Halal",
  gluten_free: "Gluten free",
  dairy_free: "Dairy free",
  spicy: "Spicy",
};

export function MealDetailsPage() {
  const { hotelId, mealId } = useParams();

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const mealQuery = useMeal(hotelId ?? "", mealId ?? "");
  const hotelQuery = useHotel(hotelId ?? "");

  const addItem = useCartStore((state) => state.addItem);
  const cartHotelId = useCartStore((state) => state.hotelId);


  const meal = mealQuery.data;
  const hotel = hotelQuery.data;

  if (mealQuery.isLoading || hotelQuery.isLoading) {
    return (
      <section className="container-app mx-auto px-4 py-16 text-center">
        <div className="mx-auto size-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
        <p className="mt-4 text-sm text-stone-500">
          Loading meal details...
        </p>
      </section>
    );
  }

  if (mealQuery.isError || hotelQuery.isError) {
    return (
      <section className="container-app mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Unable to load meal</h1>
        <p className="mt-2 text-muted-foreground">
          Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => {
            void mealQuery.refetch();
            void hotelQuery.refetch();
          }}
          className="mt-6 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Try again
        </button>
      </section>
    );
  }

  if (!meal || !hotel) {
    return (
      <section className="container-app mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Meal not found</h1>
        <p className="mt-2 text-muted-foreground">
          This meal may no longer be available.
        </p>
        <Link
          to={ROUTE_PATHS.EXPLORE}
          className="mt-6 inline-flex rounded-lg bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Explore hotels
        </Link>
      </section>
    );
  }


  const handleAddToCart = () => {
    setMessage("");

    if (meal.availability !== "available") {
      setMessage("This meal is currently unavailable.");
      return;
    }

    if (cartHotelId && cartHotelId !== meal.hotelId) {
      setMessage(
        "Your cart contains meals from another hotel. Clear your cart before choosing this hotel."
      );
      return;
    }

    const unitPrice = meal.discountedPrice ?? meal.price;

    if (
      !Number.isFinite(unitPrice) ||
      unitPrice <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      setMessage("Invalid meal price or quantity. Please try again.");
      return;
    }

    addItem({
      id: meal.id,
      mealId: meal.id,
      hotelId: meal.hotelId,
      mealName: meal.name,
      mealImageUrl: meal.imageUrl,
      unitPrice,
      quantity,
    });

    setMessage("Meal added to your cart.");
  };

  return (
    <div className="container-app mx-auto px-4 py-8">
      <Link
        to={`/hotels/${hotel.id}/menu`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition hover:text-orange-600"
      >
        <ArrowLeft className="size-4" />
        Back to {hotel.name} menu
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="overflow-hidden rounded-2xl bg-stone-100">
          <MealImage
            src={meal.imageUrl}
            alt={meal.name}
            className="h-80 w-full object-cover sm:h-[460px]"
          />
        </div>

        <div className="flex flex-col">
          <Link
            to={`/hotels/${hotel.id}`}
            className="mb-3 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            {hotel.name}
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {meal.name}
          </h1>

          <p className="mt-5 leading-7 text-stone-600">
            {meal.description ||
              "Ask the hotel for more information about this meal."}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PriceDisplay
              amount={meal.discountedPrice ?? meal.price}
              className="text-2xl"
            />

            {meal.discountedPrice !== undefined && (
              <span className="text-sm text-stone-400 line-through">
                {formatCurrency(meal.price)}
              </span>
            )}

            {meal.discountedPrice !== undefined && (
              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                Special offer
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-4 border-y py-5 text-sm text-stone-600">
            {meal.preparationTimeMinutes !== undefined && (
              <span className="inline-flex items-center gap-2">
                <Clock3 className="size-4 text-orange-600" />
                {meal.preparationTimeMinutes} min preparation
              </span>
            )}

            <span className="inline-flex items-center gap-2">
              <ShoppingCart className="size-4 text-orange-600" />
              {meal.availability === "available"
                ? "Available"
                : "Currently unavailable"}
            </span>
          </div>

          {meal.dietaryTags && meal.dietaryTags.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 font-semibold">Dietary information</h2>
              <div className="flex flex-wrap gap-2">
                {meal.dietaryTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-green-50 px-3 py-1.5 text-sm text-green-700"
                  >
                    {dietaryLabels[tag] ?? tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {meal.allergens && meal.allergens.length > 0 && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 font-semibold text-amber-800">
                <AlertCircle className="size-4" />
                Allergen information
              </div>
              <p className="mt-2 text-sm text-amber-800">
                Contains: {meal.allergens.join(", ")}
              </p>
              <p className="mt-1 text-xs text-amber-700">
                Confirm ingredients and cross-contact risks with the hotel.
              </p>
            </div>
          )}

          <div className="mt-auto pt-8">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-xl border">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.max(1, value - 1))
                  }
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-3 text-stone-600 hover:text-orange-600 disabled:opacity-40"
                >
                  <Minus className="size-4" />
                </button>

                <span className="min-w-10 text-center font-semibold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.min(20, value + 1))
                  }
                  disabled={quantity >= 20}
                  aria-label="Increase quantity"
                  className="p-3 text-stone-600 hover:text-orange-600 disabled:opacity-40"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={meal.availability !== "available"}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="size-5" />
                Add to cart
              </button>
            </div>

            {message && (
              <div
                role="status"
                className={`mt-4 flex items-start gap-2 rounded-lg p-3 text-sm ${
                  message.includes("added")
                    ? "bg-green-50 text-green-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {message.includes("added") ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                )}
                {message}
              </div>
            )}

            <p className="mt-3 text-sm text-stone-500">
              Item total:{" "}
              <strong className="text-stone-800">
                {formatCurrency(
                  (meal.discountedPrice ?? meal.price) * quantity
                )}
              </strong>
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}

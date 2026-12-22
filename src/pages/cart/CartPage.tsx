import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";

import { useCartStore } from "@/store/cart.store";
import { useHotel } from "@/hooks/queries/useHotels";

import { MealImage } from "@/components/common/MealImage";
import { PriceDisplay } from "@/components/common/PriceDisplay";

import { formatCurrency } from "@/utils/formatCurrency";

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const hotelId = useCartStore((state) => state.hotelId);

  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateInstructions = useCartStore(
    (state) => state.updateInstructions
  );

  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0
  );

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const hotelQuery = useHotel(hotelId ?? "");
  const hotel = hotelQuery.data;

  if (items.length === 0) {
    return (
      <section className="container-app mx-auto px-4 py-20 text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-orange-50">
          <ShoppingBag className="size-9 text-orange-500" />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-stone-900">
          Your cart is empty
        </h1>

        <p className="mx-auto mt-3 max-w-md text-stone-500">
          You haven't added any meals yet. Explore our hotels and discover
          something delicious.
        </p>

        <Link
          to={ROUTE_PATHS.EXPLORE}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
        >
          Explore hotels
        </Link>
      </section>
    );
  }

  return (
    <div className="container-app mx-auto px-4 py-10">
      <Link
        to={ROUTE_PATHS.EXPLORE}
        className="mb-6 inline-flex items-center gap-2 text-sm text-stone-500 hover:text-orange-600"
      >
        <ArrowLeft className="size-4" />
        Continue shopping
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900">
          Your shopping cart
        </h1>

        <p className="mt-2 text-stone-500">
          {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      {hotelQuery.isLoading && (
        <div className="mb-6 rounded-xl border bg-white p-4 text-sm text-stone-500">
          Loading hotel information...
        </div>
      )}

      {hotel && (
        <div className="mb-6 rounded-xl border bg-white p-4">
          <p className="text-sm text-stone-500">Ordering from</p>
          <h2 className="mt-1 font-semibold text-stone-900">
            {hotel.name}
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            {hotel.location.city}
          </p>
        </div>
      )}

      {hotelQuery.isError && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Could not load hotel information. Your cart items are still saved.
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                <MealImage
                  src={item.mealImageUrl}
                  imageStorageId={item.imageStorageId}
                  alt={item.mealName}
                  className="h-36 w-full rounded-xl object-cover sm:w-36"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-stone-900">
                        {item.mealName}
                      </h3>

                      <p className="mt-2 text-sm text-stone-500">
                        Unit price
                      </p>

                      <PriceDisplay amount={item.unitPrice} />
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.mealName}`}
                      className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-5" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center rounded-lg border">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="p-2.5 text-stone-600 hover:text-orange-600 disabled:opacity-40"
                      >
                        <Minus className="size-4" />
                      </button>

                      <span className="min-w-10 text-center font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= 99}
                        aria-label="Increase quantity"
                        className="p-2.5 text-stone-600 hover:text-orange-600 disabled:opacity-40"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-stone-500">Item total</p>
                      <PriceDisplay
                        amount={item.unitPrice * item.quantity}
                        className="text-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t pt-4">
                <label
                  htmlFor={`instructions-${item.id}`}
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Special instructions
                </label>

                <textarea
                  id={`instructions-${item.id}`}
                  value={item.specialInstructions ?? ""}
                  onChange={(event) =>
                    updateInstructions(item.id, event.target.value)
                  }
                  placeholder="Example: No onions, sauce on the side..."
                  rows={2}
                  maxLength={250}
                  className="w-full resize-y rounded-lg border p-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </article>
          ))}
        </div>

        <aside className="rounded-2xl border bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold text-stone-900">
            Order summary
          </h2>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-3 text-stone-600">
              <span>Items ({itemCount})</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between gap-3 text-stone-600">
              <span>Delivery fee</span>
              <span>Calculated at checkout</span>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between gap-3 text-base font-bold">
                <span>Subtotal</span>
                <PriceDisplay amount={subtotal} className="text-lg" />
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-stone-500">
            Delivery charges, if applicable, will be calculated after you
            select your service method.
          </p>

          <Link
            to={ROUTE_PATHS.CHECKOUT}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 font-semibold text-white transition hover:bg-orange-600"
          >
            <ShoppingCart className="size-5" />
            Proceed to checkout
          </Link>

          <Link
            to={`/hotels/${hotelId}/menu`}
            className="mt-4 block text-center text-sm font-medium text-orange-600 hover:text-orange-700"
          >
            Add more meals
          </Link>
        </aside>
      </div>
    </div>
  );
}

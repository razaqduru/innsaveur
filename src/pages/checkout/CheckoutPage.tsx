import { ROUTE_PATHS } from "@/routes/routePaths";
import { useEffect, useState, type FormEvent } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { Link } from "react-router-dom";
import { checkoutSchema } from "@/schemas/checkout.schema";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { useHotel } from "@/hooks/queries/useHotels";
import { useCreateOrder } from "@/hooks/queries/useOrders";
import type { CreateOrderData, Order } from "@/types/order";
import type { FulfillmentType } from "@/types/delivery";
import { formatCurrency } from "@/utils/formatCurrency";

export function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const hotelId = useCartStore((state) => state.hotelId);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = useCartStore((state) => state.getSubtotal());

  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const hotelQuery = useHotel(hotelId ?? "");
  const createOrder = useCreateOrder();

  const hotel = hotelQuery.data;
  const deliveryAvailable = hotel?.deliveryAvailable ?? false;
  const tableServiceAvailable = hotel?.tableServiceAvailable ?? false;
  const noServicesAvailable =
    !deliveryAvailable && !tableServiceAvailable;


  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>("delivery");

  useEffect(() => {
    if (!hotel) return;

    if (deliveryAvailable) {
      setFulfillmentType("delivery");
    } else if (tableServiceAvailable) {
      setFulfillmentType("table_service");
    }
  }, [hotel?.id, deliveryAvailable, tableServiceAvailable]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const [recipientName, setRecipientName] = useState(
    user?.fullName ?? "",
  );
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");

  const [tableNumber, setTableNumber] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (createOrder.isPending) return;

    if (!isAuthenticated || !user) {
      setErrors({ form: "Please log in before placing an order." });
      return;
    }

    if (!hotelId || items.length === 0) {
      setErrors({ form: "Your cart or hotel information is missing." });
      return;
    }

    if (
      (fulfillmentType === "delivery" && !deliveryAvailable) ||
      (fulfillmentType === "table_service" && !tableServiceAvailable)
    ) {
      setErrors({ form: "This hotel does not offer the selected service." });
      return;
    }

    const formData =
      fulfillmentType === "delivery"
        ? {
            fulfillmentType: "delivery" as const,
            delivery: {
              recipientName,
              phoneNumber,
              address,
              city,
              region,
            },
          }
        : {
            fulfillmentType: "table_service" as const,
            tableService: {
              tableNumber,
              guestName: user.fullName,
              phoneNumber,
            },
          };

    const validation = checkoutSchema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};

      validation.error.issues.forEach((issue) => {
        fieldErrors[issue.path.join(".")] = issue.message;
      });

      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    const orderData: CreateOrderData = {
      hotelId,
      items: items.map((item) => ({
        mealId: item.mealId,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions,
      })),
      fulfillment:
        fulfillmentType === "delivery"
          ? {
              type: "delivery",
              delivery: {
                address: {
                  recipientName,
                  phoneNumber,
                  address,
                  city,
                  region,
                },
                deliveryFee: 0,
              },
            }
          : {
              type: "table_service",
              tableService: {
                hotelId,
                tableNumber,
                phoneNumber,
              },
            },
    };

    try {
      const order = await createOrder.mutateAsync(orderData);

      setCreatedOrder(order);
      clearCart();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Unable to place your order. Please try again.",
      );

      setErrors({ form: message });
    }
  }

  if (createdOrder) {
    return (
      <section className="container-app mx-auto max-w-2xl py-16 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
          ✓
        </div>

        <h1 className="text-3xl font-bold">Order received!</h1>

        <p className="mt-3 text-muted-foreground">
          Your order has been successfully submitted to the hotel.
        </p>

        <div className="mt-8 rounded-2xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Order reference</p>
          <p className="mt-2 text-2xl font-bold">
            {createdOrder.orderNumber}
          </p>

          <div className="mt-5 space-y-2 text-sm">
            <p>
              Status:{" "}
              <strong className="capitalize">
                {createdOrder.status.replaceAll("_", " ")}
              </strong>
            </p>

            <p>
              Total:{" "}
              <strong>{formatCurrency(createdOrder.total)}</strong>
            </p>

            <p>
              Fulfilment:{" "}
              <strong>
                {createdOrder.fulfillmentType === "delivery"
                  ? "Delivery"
                  : "Table service"}
              </strong>
            </p>
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            Payment is not processed by this checkout. Please follow the
            hotel's payment arrangements.
          </p>
        </div>

        <Link
          to={ROUTE_PATHS.ORDERS}
          className="mt-8 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
        >
          View my orders
        </Link>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container-app mx-auto py-16 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">
          Add some meals before proceeding to checkout.
        </p>

        <Link
          to={ROUTE_PATHS.EXPLORE}
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Explore hotels
        </Link>
      </section>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <section className="container-app mx-auto max-w-xl py-16 text-center">
        <h1 className="text-3xl font-bold">Login required</h1>
        <p className="mt-3 text-muted-foreground">
          Please log in to place your order.
        </p>

        <Link
          to={ROUTE_PATHS.LOGIN}
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Login to continue
        </Link>
      </section>
    );
  }

  if (hotelQuery.isLoading) {
    return (
      <section className="container-app mx-auto py-16 text-center">
        <p className="text-muted-foreground">Loading hotel information...</p>
      </section>
    );
  }

  if (hotelQuery.isError || !hotel) {
    return (
      <section className="container-app mx-auto py-16 text-center">
        <h1 className="text-2xl font-bold">Hotel unavailable</h1>
        <p className="mt-3 text-muted-foreground">
          We could not load the hotel for this cart.
        </p>
        <Link to={ROUTE_PATHS.CART} className="mt-5 inline-block text-orange-600">
          Return to cart
        </Link>
      </section>
    );
  }

  return (
    <section className="container-app mx-auto max-w-6xl py-8">
      <div className="mb-8">
        <Link to={ROUTE_PATHS.CART} className="text-sm text-orange-600 hover:underline">
          ← Back to cart
        </Link>

        <h1 className="mt-3 text-3xl font-bold">Checkout</h1>

        <p className="mt-2 text-muted-foreground">
          Choose how you would like to receive your order.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Fulfilment method</h2>

              {noServicesAvailable && (
                <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-orange-800">
                  This hotel is not currently accepting orders.
                </p>
              )}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!deliveryAvailable}
                  onClick={() => {
                    setFulfillmentType("delivery");
                    setErrors({});
                  }}
                  className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    fulfillmentType === "delivery"
                      ? "border-orange-500 bg-orange-50"
                      : "hover:border-orange-300"
                  }`}
                >
                  <span className="text-2xl">🛵</span>
                  <span className="mt-2 block font-semibold">Delivery</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {deliveryAvailable ? "Deliver to your address" : "Not available at this hotel"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!tableServiceAvailable}
                  onClick={() => {
                    setFulfillmentType("table_service");
                    setErrors({});
                  }}
                  className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    fulfillmentType === "table_service"
                      ? "border-orange-500 bg-orange-50"
                      : "hover:border-orange-300"
                  }`}
                >
                  <span className="text-2xl">🍽️</span>
                  <span className="mt-2 block font-semibold">
                    Table service
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {tableServiceAvailable ? "Enjoy your meal at the hotel" : "Not available at this hotel"}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-5">
              <h2 className="text-xl font-semibold">
                {fulfillmentType === "delivery"
                  ? "Delivery details"
                  : "Table service details"}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {fulfillmentType === "delivery" ? (
                  <>
                    <Field
                      label="Recipient name"
                      value={recipientName}
                      onChange={setRecipientName}
                      error={errors["delivery.recipientName"]}
                    />

                    <Field
                      label="Phone number"
                      value={phoneNumber}
                      onChange={setPhoneNumber}
                      error={errors["delivery.phoneNumber"]}
                      placeholder="+255..."
                    />

                    <div className="sm:col-span-2">
                      <Field
                        label="Delivery address"
                        value={address}
                        onChange={setAddress}
                        error={errors["delivery.address"]}
                        placeholder="Street, building or area"
                      />
                    </div>

                    <Field
                      label="City"
                      value={city}
                      onChange={setCity}
                      error={errors["delivery.city"]}
                    />

                    <Field
                      label="Region"
                      value={region}
                      onChange={setRegion}
                      error={errors["delivery.region"]}
                    />
                  </>
                ) : (
                  <>
                    <Field
                      label="Table number"
                      value={tableNumber}
                      onChange={setTableNumber}
                      error={errors["tableService.tableNumber"]}
                      placeholder="e.g. 12"
                    />

                    <Field
                      label="Guest name"
                      value={user.fullName}
                      onChange={() => undefined}
                    />

                    <div className="sm:col-span-2">
                      <Field
                        label="Phone number"
                        value={phoneNumber}
                        onChange={setPhoneNumber}
                        error={errors["tableService.phoneNumber"]}
                        placeholder="+255..."
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Payment</h2>

              <p className="mt-3 text-sm text-muted-foreground">
                Payment is not processed online yet. The hotel will provide
                payment instructions after receiving your order.
              </p>
            </div>

            {errors.form && (
              <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                {errors.form}
              </div>
            )}
          </div>

          <aside className="h-fit rounded-2xl border bg-card p-5">
            <h2 className="text-xl font-semibold">Order summary</h2>

            <p className="mt-3 text-sm text-muted-foreground">
              From {hotel.name}
            </p>

            <div className="mt-4 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.mealName}</p>
                    <p className="text-muted-foreground">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="font-medium">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-5 border-t" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Items subtotal
                </span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  Delivery fee and final total are calculated by the server
                  when your order is submitted.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={createOrder.isPending || noServicesAvailable || !hotel}
              className="mt-6 w-full rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createOrder.isPending ? "Submitting order..." : "Place order"}
            </button>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Your order will be submitted to {hotel.name}.
            </p>
          </aside>
        </div>
      </form>
    </section>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
}: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`mt-2 w-full rounded-lg border bg-background p-3 outline-none focus:border-orange-500 ${
          error ? "border-red-500" : ""
        }`}
      />

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

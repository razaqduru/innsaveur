import { ROUTE_PATHS } from "@/routes/routePaths";
import { MealImage } from "@/components/common/MealImage";
import { getApiErrorMessage } from "@/lib/api-error";
import { Link, useParams } from "react-router-dom";
import { useOrders } from "@/hooks/queries/useOrders";
import { useAuthStore } from "@/store/auth.store";
import type { OrderStatus } from "@/types/order";
import { formatCurrency } from "@/utils/formatCurrency";

const deliverySteps: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "on_the_way",
  "delivered",
];

const tableSteps: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "delivered",
];

function formatStatus(status: OrderStatus) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );
}

export function OrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const user = useAuthStore((state) => state.user);
  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useOrders(user?.id);
  const order = orders.find((item) => item.id === orderId);

  if (isLoading) {
    return (
      <section className="container-app mx-auto py-16 text-center">
        <p className="text-muted-foreground">Loading order details...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="container-app mx-auto py-16 text-center">
        <h1 className="text-2xl font-bold">Could not load this order</h1>
        <p className="mt-2 text-muted-foreground">
          {getApiErrorMessage(error, "Please try again.")}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Try again
        </button>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="container-app mx-auto py-16 text-center">
        <div className="text-5xl">🔎</div>
        <h1 className="mt-5 text-2xl font-bold">Order not found</h1>
        <p className="mt-2 text-muted-foreground">
          This order does not exist or is not available on this device.
        </p>
        <Link
          to={ROUTE_PATHS.ORDERS}
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Back to my orders
        </Link>
      </section>
    );
  }

  const steps =
    order.fulfillmentType === "delivery" ? deliverySteps : tableSteps;

  const currentIndex = steps.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  const deliveryAddress = order.fulfillment.delivery?.address;
  const tableService = order.fulfillment.tableService;

  return (
    <section className="container-app mx-auto max-w-4xl py-10">
      <Link
        to={ROUTE_PATHS.ORDERS}
        className="text-sm font-semibold text-orange-600 hover:text-orange-700"
      >
        ← Back to my orders
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Order tracking
          </p>
          <h1 className="mt-2 text-3xl font-bold">Order Details</h1>
          <p className="mt-2 text-muted-foreground">
            Reference: {order.orderNumber}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-TZ", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
          {formatStatus(order.status)}
        </span>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-bold">Hotel</h2>
          <p className="mt-3 font-semibold">{order.hotelName || 'Hotel order'}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {order.fulfillmentType === "delivery"
              ? "Delivery order"
              : "Table service order"}
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-bold">
            {order.fulfillmentType === "delivery"
              ? "Delivery information"
              : "Table information"}
          </h2>

          {deliveryAddress && (
            <div className="mt-3 space-y-1 text-sm">
              {deliveryAddress.recipientName && (
                <p className="font-semibold">{deliveryAddress.recipientName}</p>
              )}
              {deliveryAddress.phoneNumber && (
                <p>Phone: {deliveryAddress.phoneNumber}</p>
              )}
              {deliveryAddress.address && (
                <p>{deliveryAddress.address}</p>
              )}
              {deliveryAddress.city && <p>{deliveryAddress.city}</p>}
              {deliveryAddress.region && <p>{deliveryAddress.region}</p>}
              {deliveryAddress.deliveryInstructions && (
                <p className="pt-2 text-muted-foreground">
                  Instructions: {deliveryAddress.deliveryInstructions}
                </p>
              )}
            </div>
          )}

          {tableService && (
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-semibold">
                Table {tableService.tableNumber}
              </p>
              {tableService.guestName && <p>{tableService.guestName}</p>}
              <p>{tableService.phoneNumber}</p>
              {tableService.instructions && (
                <p className="pt-2 text-muted-foreground">
                  Instructions: {tableService.instructions}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border bg-card p-5 sm:p-6">
        <h2 className="text-xl font-bold">Order progress</h2>

        {isCancelled ? (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
            This order has been cancelled.
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {steps.map((step, index) => {
              const history = order.statusHistory.find(
                (entry) => entry.status === step
              );
              const completed = currentIndex >= index;

              return (
                <div key={step} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                        completed
                          ? "bg-orange-500 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {completed ? "✓" : index + 1}
                    </div>
                    {index !== steps.length - 1 && (
                      <div
                        className={`mt-1 min-h-8 w-0.5 ${
                          completed ? "bg-orange-500" : "bg-border"
                        }`}
                      />
                    )}
                  </div>

                  <div className="pb-3">
                    <p
                      className={`font-semibold ${
                        completed ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {formatStatus(step)}
                    </p>
                    {history && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(history.timestamp).toLocaleString("en-TZ", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    )}
                    {history?.message && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {history.message}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border bg-card p-5 sm:p-6">
        <h2 className="text-xl font-bold">Ordered meals</h2>

        <div className="mt-5 divide-y">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <MealImage
                src={item.mealImageUrl}
                imageStorageId={item.imageStorageId}
                alt={item.mealName}
                className="h-20 w-20 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{item.mealName}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Quantity: {item.quantity}
                </p>
                {item.specialInstructions && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Note: {item.specialInstructions}
                  </p>
                )}
              </div>
              <p className="shrink-0 text-sm font-semibold">
                {formatCurrency(item.unitPrice * item.quantity)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border bg-card p-5 sm:p-6">
        <h2 className="text-xl font-bold">Order summary</h2>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Delivery fee</span>
            <span>{formatCurrency(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Discount</span>
            <span>-{formatCurrency(order.discount)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t pt-4 text-base font-bold">
            <span>Total</span>
            <span className="text-orange-600">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>

        <p className="mt-5 text-xs text-muted-foreground">
          Order information is retrieved from InnSaveur. Payment is handled
          separately and is not verified by this order page.
        </p>
      </div>
    </section>
  );
}

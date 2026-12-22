import { Link, useParams } from "react-router-dom";
import {
  useAdminOrder,
  useUpdateAdminOrderStatus,
} from "@/hooks/queries/useAdminOrders";
import { formatCurrency } from "@/utils/formatCurrency";
import { decodeDeliveryAddress } from "@/services/orders/order.service";

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AdminOrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isLoading, isError, error, refetch } =
    useAdminOrder(orderId);
  const updateStatus = useUpdateAdminOrderStatus();
  const deliveryAddress =
    order?.fulfillment_type === "delivery"
      ? decodeDeliveryAddress(order.delivery_address)
      : null;

  if (isLoading) {
    return (
      <section className="py-16 text-center text-gray-500">
        Loading order details...
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Could not load order
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          {error instanceof Error ? error.message : "Please try again."}
        </p>
        <button
          onClick={() => refetch()}
          className="mt-5 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Try again
        </button>
        <div>
          <Link
            to="/admin/orders"
            className="mt-5 inline-block text-sm text-orange-600"
          >
            Back to all orders
          </Link>
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="py-16 text-center">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <p className="mt-2 text-sm text-gray-500">
          This order could not be found.
        </p>
        <Link
          to="/admin/orders"
          className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Back to all orders
        </Link>
      </section>
    );
  }

  const isDelivery = order.fulfillment_type === "delivery";
  const isCancelled = order.status === "cancelled";

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/admin/orders"
        className="inline-block text-sm font-semibold text-orange-600 hover:text-orange-700"
      >
        ← Back to all orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Admin order overview
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            Order Details
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Reference: {order.order_number}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Placed on{" "}
            {new Date(order.created_at).toLocaleString("en-TZ", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
          {formatStatus(order.status)}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-bold">Order information</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <p className="text-gray-500">Order ID</p>
              <p className="break-all font-medium">{order.id}</p>
            </div>
            <div>
              <p className="text-gray-500">Hotel</p>
              <p className="font-medium">{order.hotel_name || "Unknown hotel"}</p>
              <p className="break-all text-xs text-gray-500">{order.hotel_id}</p>
            </div>
            <div>
              <p className="text-gray-500">Customer ID</p>
              <p className="break-all font-medium">{order.user_id}</p>
            </div>
            <div>
              <p className="text-gray-500">Fulfillment</p>
              <p className="font-medium">
                {isDelivery ? "Delivery" : "Table service"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-bold">
            {isDelivery ? "Delivery information" : "Table information"}
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            {isDelivery ? (
              <>
                <div>
                  <p className="text-gray-500">Delivery address</p>
                  <p className="font-medium">
                    {deliveryAddress
                      ? [
                          deliveryAddress.address,
                          deliveryAddress.city,
                          deliveryAddress.region,
                        ].filter(Boolean).join(", ") || "Not provided"
                      : "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Customer phone</p>
                  <p className="font-medium">
                    {order.customer_phone || "Not provided"}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-gray-500">Table number</p>
                  <p className="font-medium">
                    {order.table_number || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Customer phone</p>
                  <p className="font-medium">
                    {order.customer_phone || "Not provided"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold">Order progress</h2>
        <div className="mt-4 rounded-xl bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Current status</p>
          <p className="mt-1 font-semibold">{formatStatus(order.status)}</p>
          {isCancelled && (
            <p className="mt-2 text-sm text-red-600">
              This order has been cancelled.
            </p>
          )}
        </div>
        <div className="mt-5 border-t border-gray-100 pt-5">
          <h3 className="font-semibold text-gray-900">Manage order status</h3>
          <p className="mt-1 text-sm text-gray-500">
            Select the next permitted status for this order.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              order.status === "pending"
                ? ["accepted", "cancelled"]
                : order.status === "accepted"
                  ? ["preparing", "cancelled"]
                  : order.status === "preparing"
                    ? ["ready"]
                    : order.status === "ready"
                      ? isDelivery ? ["on_the_way"] : ["delivered"]
                      : order.status === "on_the_way"
                        ? ["delivered"]
                        : []
            ).map((nextStatus) => (
              <button
                key={nextStatus}
                type="button"
                disabled={updateStatus.isPending}
                onClick={() => {
                  if (!orderId) return;
                  updateStatus.mutate({
                    orderId,
                    status: nextStatus as import("@/types/order").OrderStatus,
                  });
                }}
                className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold capitalize text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updateStatus.isPending
                  ? "Updating..."
                  : `Mark ${nextStatus.replaceAll("_", " ")}`}
              </button>
            ))}
          </div>

          {updateStatus.isError && (
            <p className="mt-3 text-sm text-red-600">
              {updateStatus.error instanceof Error
                ? updateStatus.error.message
                : "Could not update order status."}
            </p>
          )}

          {updateStatus.isSuccess && (
            <p className="mt-3 text-sm text-green-700">
              Order status updated.
            </p>
          )}

          {["delivered", "cancelled"].includes(order.status) && (
            <p className="mt-3 text-sm text-gray-500">
              This order is closed. No further status changes are available.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold">Status history</h2>
        {(order.status_history ?? []).length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            No status history recorded.
          </p>
        ) : (
          <ol className="mt-5 space-y-4">
            {(order.status_history ?? []).map((entry, index) => (
              <li key={`${entry.created_at}-${index}`} className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-orange-500" />
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">
                    {formatStatus(entry.status)}
                  </p>
                  {entry.message && (
                    <p className="mt-1 text-sm text-gray-600">{entry.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(entry.created_at).toLocaleString("en-TZ", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="rounded-2xl border bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold">Ordered meals</h2>

        {order.items.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No items found.</p>
        ) : (
          <div className="mt-5 divide-y">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{item.meal_name}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                  {item.special_instructions && (
                    <p className="mt-1 text-sm text-gray-500">
                      Note: {item.special_instructions}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Unit price: {formatCurrency(Number(item.unit_price), order.currency)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold">
                  {formatCurrency(
                    Number(item.unit_price) * item.quantity,
                    order.currency,
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold">Order summary</h2>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-gray-500">Subtotal</span>
            <span>{formatCurrency(Number(order.subtotal), order.currency)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-500">Delivery fee</span>
            <span>{formatCurrency(Number(order.delivery_fee), order.currency)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-500">Discount</span>
            <span>-{formatCurrency(Number(order.discount), order.currency)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t pt-4 text-base font-bold">
            <span>Total</span>
            <span className="text-orange-600">
              {formatCurrency(Number(order.total), order.currency)}
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}

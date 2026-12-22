import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuthStore } from "@/store/auth.store";
import { useOrders } from "@/hooks/queries/useOrders";
import type { OrderStatus } from "@/types/order";
import { formatCurrency } from "@/utils/formatCurrency";

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-emerald-100 text-emerald-800",
  on_the_way: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function formatStatus(status: OrderStatus) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );
}

export function MyOrdersPage() {
  const user = useAuthStore((state) => state.user);
  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useOrders(user?.id);

  return (
    <section className="container-app mx-auto py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
          Your account
        </p>
        <h1 className="mt-2 text-3xl font-bold">My Orders</h1>
        <p className="mt-2 text-muted-foreground">
          View your orders and follow their progress.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border bg-card px-6 py-16 text-center">
          Loading your orders...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border bg-card px-6 py-12 text-center">
          <h2 className="text-xl font-bold">Could not load your orders</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {getApiErrorMessage(error, "Please try again.")}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border bg-card px-6 py-16 text-center">
          <div className="text-5xl">🍽️</div>
          <h2 className="mt-5 text-xl font-bold">No orders yet</h2>
          <p className="mt-2 text-muted-foreground">
            Your orders will appear here after checkout.
          </p>
          <Link
            to={ROUTE_PATHS.EXPLORE}
            className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Explore hotels
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            return (
              <article
                key={order.id}
                className="rounded-2xl border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Order reference
                    </p>
                    <h2 className="mt-1 font-bold">{order.orderNumber}</h2>
                    <p className="mt-2 font-semibold">
                      {order.hotelName || "Hotel order"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("en-TZ", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status]}`}
                    >
                      {formatStatus(order.status)}
                    </span>

                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}{" "}
                      item(s)
                    </p>
                    <p className="mt-1 font-bold">
                      {formatCurrency(order.total)}
                    </p>
                  </div>

                  <Link
                    to={`/orders/${order.id}`}
                    className="rounded-xl border border-orange-500 px-5 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                  >
                    View order
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

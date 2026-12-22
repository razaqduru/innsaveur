import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { OrderStatus } from "@/types/order";
import { useAdminOrders } from "@/hooks/queries/useAdminOrders";
import { formatCurrency } from "@/utils/formatCurrency";

const statuses: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "on_the_way",
  "delivered",
  "cancelled",
];

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  accepted: "bg-blue-100 text-blue-700",
  preparing: "bg-orange-100 text-orange-700",
  ready: "bg-emerald-100 text-emerald-700",
  on_the_way: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export function AdminOrdersPage() {
  const { data: orders = [], isLoading, isError, error, refetch } =
    useAdminOrders();

  const visibleOrders = orders;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return visibleOrders.filter((order) => {
      const matchesSearch =
        order.order_number.toLowerCase().includes(query) ||
        order.hotel_name.toLowerCase().includes(query) ||
        order.hotel_id.toLowerCase().includes(query) ||
        order.user_id.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (statusFilter === "all" || order.status === statusFilter)
      );
    });
  }, [visibleOrders, search, statusFilter]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and monitor all customer orders.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-gray-900">All Orders</h2>
            <span className="text-sm text-gray-500">
              {filteredOrders.length} of {visibleOrders.length} orders
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order number, hotel, hotel ID or customer ID..."
              className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | OrderStatus)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <p className="py-12 text-center text-sm text-gray-500">
            Loading orders...
          </p>
        ) : isError ? (
          <div className="py-10 text-center">
            <p className="font-medium text-red-600">
              Could not load orders.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {error instanceof Error ? error.message : "Please try again."}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Try again
            </button>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-medium text-gray-700">No orders yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-500">
            No orders match your search.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-3 py-3 font-medium">Order</th>
                  <th className="px-3 py-3 font-medium">Hotel</th>
                  <th className="px-3 py-3 font-medium">Customer ID</th>
                  <th className="px-3 py-3 font-medium">Type</th>
                  <th className="px-3 py-3 font-medium">Items</th>
                  <th className="px-3 py-3 font-medium">Total</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="px-3 py-4 font-semibold">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="text-orange-600 hover:text-orange-700 hover:underline"
                      >
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      <div className="font-medium text-gray-800">
                        {order.hotel_name || "Unknown hotel"}
                      </div>
                      <span className="text-xs" title={order.hotel_id}>
                        {order.hotel_id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      <span title={order.user_id}>
                        {order.user_id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="px-3 py-4 capitalize text-gray-600">
                      {order.fulfillment_type}
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      {order.items.reduce(
                        (total, item) => total + item.quantity,
                        0,
                      )}
                    </td>
                    <td className="px-3 py-4 font-medium text-gray-900">
                      {formatCurrency(Number(order.total), order.currency)}
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          statusStyles[order.status]
                        }`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-gray-600">
                      {new Date(order.created_at).toLocaleDateString("en-TZ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

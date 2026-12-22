import { getApiErrorMessage } from "@/lib/api-error";
import { useCallback, useEffect, useState } from "react";
import type { OrderStatus } from "@/types/order";
import type { AdminOrder } from "@/types/admin-order";
import { hotelService } from "@/services/hotels/hotel.service";
import { hotelOrderService } from "@/services/orders/order.service";
import { formatCurrency } from "@/utils/formatCurrency";

const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready"],
  ready: ["delivered", "on_the_way"],
  on_the_way: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function HotelAdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [hotelId, setHotelId] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const hotel = await hotelService.getMyManagedHotel();
      setHotelId(hotel.id);

      const result = await hotelOrderService.getOrders(hotel.id);
      setOrders(result);
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not load hotel orders.");

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function changeStatus(orderId: string, status: OrderStatus) {
    if (!hotelId) return;

    setUpdatingId(orderId);
    setError("");

    try {
      const updated = await hotelOrderService.updateStatus(
        hotelId,
        orderId,
        status,
      );

      setOrders((current) =>
        current.map((order) => (order.id === orderId ? updated : order)),
      );
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not update order status.");

      setError(message);
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#292522]">Hotel orders</h1>
        <p className="mt-1 text-sm text-slate-500">
          View and manage orders received by your hotel.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-orange-100 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-orange-100 p-4">
          <h2 className="font-semibold">Orders</h2>
          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="rounded-lg border border-orange-200 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No orders received yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-orange-50/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const available = nextStatuses[order.status].filter((status) => {
                    if (
                      order.fulfillment_type === "delivery" &&
                      order.status === "ready" &&
                      status === "delivered"
                    ) {
                      return false;
                    }

                    if (
                      order.fulfillment_type === "table" &&
                      status === "on_the_way"
                    ) {
                      return false;
                    }

                    return true;
                  });

                  return (
                    <tr key={order.id} className="border-t border-orange-50">
                      <td className="px-4 py-4 font-semibold">
                        {order.order_number}
                      </td>
                      <td className="px-4 py-4 capitalize">
                        {order.fulfillment_type}
                      </td>
                      <td className="px-4 py-4">
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0,
                        )}
                      </td>
                      <td className="px-4 py-4 font-semibold">
                        {formatCurrency(Number(order.total))}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {new Date(order.created_at).toLocaleDateString("en-TZ")}
                      </td>
                      <td className="px-4 py-4 capitalize">
                        {order.status.replaceAll("_", " ")}
                      </td>
                      <td className="px-4 py-4">
                        {available.length === 0 ? (
                          <span className="text-xs text-slate-400">
                            No further updates
                          </span>
                        ) : (
                          <select
                            value=""
                            disabled={updatingId === order.id}
                            onChange={(event) =>
                              changeStatus(
                                order.id,
                                event.target.value as OrderStatus,
                              )
                            }
                            className="max-w-40 rounded-lg border border-orange-200 bg-white px-2 py-2 text-xs outline-none focus:border-orange-500 disabled:opacity-50"
                          >
                            <option value="" disabled>
                              {updatingId === order.id
                                ? "Updating..."
                                : "Change status"}
                            </option>
                            {available.map((status) => (
                              <option key={status} value={status}>
                                {status.replaceAll("_", " ")}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

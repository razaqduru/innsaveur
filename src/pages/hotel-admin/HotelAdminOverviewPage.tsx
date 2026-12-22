import { ROUTE_PATHS } from "@/routes/routePaths";
import { getApiErrorMessage } from "@/lib/api-error";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { hotelService } from "@/services/hotels/hotel.service";
import { hotelOrderService } from "@/services/orders/order.service";
import type { Hotel } from "@/types/hotel";
import type { AdminOrder } from "@/types/admin-order";
import { formatCurrency } from "@/utils/formatCurrency";

export function HotelAdminOverviewPage() {
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingField, setSavingField] = useState<"deliveryAvailable" | "tableServiceAvailable" | null>(null);
  const [settingsError, setSettingsError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const assignedHotel = await hotelService.getMyManagedHotel();
        const hotelOrders = await hotelOrderService.getOrders(assignedHotel.id);

        if (active) {
          setHotel(assignedHotel);
          setOrders(hotelOrders);
        }
      } catch (err) {
        const message = getApiErrorMessage(err, "Could not load hotel information.");

        if (active) setError(message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="py-12 text-center">Loading hotel dashboard...</p>;
  }

  if (error || !hotel) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <p className="font-semibold text-red-600">
          {error || "Hotel information unavailable."}
        </p>
      </div>
    );
  }

  const pending = orders.filter((order) => order.status === "pending").length;
  const activeOrders = orders.filter((order) =>
    ["accepted", "preparing", "ready", "on_the_way"].includes(order.status),
  ).length;
  const completed = orders.filter(
    (order) => order.status === "delivered",
  ).length;
  const cancelled = orders.filter(
    (order) => order.status === "cancelled",
  ).length;

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime(),
    )
    .slice(0, 5);

  async function updateAvailability(
    field: "deliveryAvailable" | "tableServiceAvailable",
    value: boolean,
  ) {
    if (!hotel || savingField) return;

    const previousValue = hotel[field];
    setHotel((current) =>
      current ? { ...current, [field]: value } : current,
    );
    setSavingField(field);
    setSettingsError("");

    try {
      const updatedHotel = await hotelService.updateHotelAvailability(
        hotel.id,
        field === "deliveryAvailable"
          ? { delivery_available: value }
          : { table_service_available: value },
      );
      setHotel(updatedHotel);
    } catch (err) {
      setHotel((current) =>
        current ? { ...current, [field]: previousValue } : current,
      );
      const message = getApiErrorMessage(err, "Could not update hotel services.");
      setSettingsError(message);
    } finally {
      setSavingField(null);
    }
  }

  const stats = [
    { label: "Total orders", value: orders.length },
    { label: "Pending orders", value: pending },
    { label: "Active orders", value: activeOrders },
    { label: "Completed orders", value: completed },
    { label: "Cancelled orders", value: cancelled },
  ];

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-orange-600">Your assigned hotel</p>
        <h1 className="mt-1 text-2xl font-bold text-[#292522]">
          {hotel.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {hotel.location.city}, {hotel.location.country}
        </p>
      </div>

      <div className="rounded-xl border border-orange-100 bg-white p-5">
        <div>
          <h2 className="font-semibold text-[#292522]">Order services</h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose how guests can order from your hotel.
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-orange-100 p-4">
            <span>
              <span className="block font-medium text-[#292522]">Delivery</span>
              <span className="mt-1 block text-sm text-slate-500">
                Accept orders for delivery.
              </span>
            </span>
            <input
              type="checkbox"
              checked={hotel.deliveryAvailable}
              disabled={savingField !== null}
              onChange={(event) =>
                updateAvailability("deliveryAvailable", event.target.checked)
              }
              className="h-5 w-5 accent-orange-600"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-orange-100 p-4">
            <span>
              <span className="block font-medium text-[#292522]">Table service</span>
              <span className="mt-1 block text-sm text-slate-500">
                Accept orders from hotel tables.
              </span>
            </span>
            <input
              type="checkbox"
              checked={hotel.tableServiceAvailable}
              disabled={savingField !== null}
              onChange={(event) =>
                updateAvailability("tableServiceAvailable", event.target.checked)
              }
              className="h-5 w-5 accent-orange-600"
            />
          </label>
        </div>

        {savingField && (
          <p className="mt-3 text-sm text-slate-500">Saving service settings...</p>
        )}
        {settingsError && (
          <p className="mt-3 text-sm text-red-600">{settingsError}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-orange-100 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-[#292522]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-orange-100 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#292522]">Recent orders</h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest orders received by your hotel.
            </p>
          </div>
          <Link
            to={ROUTE_PATHS.HOTEL_ADMIN_ORDERS}
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View all orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No orders received yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-50 py-3"
              >
                <div>
                  <p className="font-semibold">{order.order_number}</p>
                  <p className="text-xs capitalize text-slate-500">
                    {order.status.replaceAll("_", " ")}
                  </p>
                </div>
                <p className="font-semibold">
                  {formatCurrency(Number(order.total))}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

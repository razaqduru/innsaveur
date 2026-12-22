import { useMemo, useState } from "react";
import { useHotelStore } from "@/store";
import { useOrderStore } from "@/store/order.store";
import { formatCurrency } from "@/utils/formatCurrency";
import { isAfterAdminDataStart } from "@/utils/admin-data-baseline";

type DateRange = 7 | 30 | 90 | 0;

function escapeCsv(value: string | number) {
  return `"${String(value).replaceAll("\\\"", "\\\"\\\"")}"`;
}

export function AdminReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange>(30);
  const orders = useOrderStore((state) => state.orders);
  const hotels = useHotelStore((state) => state.hotels);

  const data = useMemo(() => {
    const cutoff = dateRange === 0
      ? 0
      : Date.now() - dateRange * 24 * 60 * 60 * 1000;

    const filteredOrders = orders.filter(
      (order) =>
        isAfterAdminDataStart(order.createdAt) &&
        new Date(order.createdAt).getTime() >= cutoff
    );
    const delivered = filteredOrders.filter(
      (order) => order.status === "delivered"
    );
    const revenue = delivered.reduce((sum, order) => sum + order.total, 0);
    const hotelPerformance = hotels.filter((hotel) =>
      delivered.some((order) => order.hotelId === hotel.id)
    ).map((hotel) => {
      const hotelOrders = delivered.filter((order) => order.hotelId === hotel.id);
      return {
        id: hotel.id,
        name: hotel.name,
        orders: hotelOrders.length,
        revenue: hotelOrders.reduce((sum, order) => sum + order.total, 0),
      };
    }).sort((a, b) => b.revenue - a.revenue);

    const mealSales = new Map<string, { name: string; quantity: number; revenue: number }>();
    delivered.forEach((order) => {
      order.items.forEach((item) => {
        const current = mealSales.get(item.mealId) ?? {
          name: item.mealName,
          quantity: 0,
          revenue: 0,
        };
        current.quantity += item.quantity;
        current.revenue += item.unitPrice * item.quantity;
        mealSales.set(item.mealId, current);
      });
    });

    return {
      filteredOrders,
      delivered,
      revenue,
      hotelPerformance,
      mealPerformance: [...mealSales.values()].sort((a, b) => b.quantity - a.quantity),
      pending: filteredOrders.filter((order) =>
        !["delivered", "cancelled"].includes(order.status)
      ).length,
    };
  }, [orders, hotels, dateRange]);

  const averageOrderValue = data.delivered.length
    ? data.revenue / data.delivered.length
    : 0;


  function exportCsv() {
    const rows = [
      ["Order Number", "Hotel", "Status", "Date", "Total (TZS)"],
      ...data.filteredOrders.map((order) => [
        order.orderNumber,
        order.hotelName,
        order.status,
        order.createdAt,
        order.total,
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "innsaveur-orders-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Business performance and sales reports</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={dateRange}
            onChange={(event) => setDateRange(Number(event.target.value) as DateRange)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={0}>All time</option>
          </select>
          <button onClick={exportCsv} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Orders</p>
          <p className="mt-2 text-2xl font-bold">{data.filteredOrders.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Delivered Orders</p>
          <p className="mt-2 text-2xl font-bold">{data.delivered.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Delivered Revenue</p>
          <p className="mt-2 text-2xl font-bold">{formatCurrency(data.revenue)}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Average Order Value</p>
          <p className="mt-2 text-2xl font-bold">{formatCurrency(averageOrderValue)}</p>
        </div>
      </div>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 text-lg font-bold">Hotel Performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500">
              <tr>
                <th className="py-3 pr-4">Hotel</th>
                <th className="py-3 pr-4">Delivered Orders</th>
                <th className="py-3">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.hotelPerformance.map((hotel) => (
                <tr key={hotel.id} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">{hotel.name}</td>
                  <td className="py-3 pr-4">{hotel.orders}</td>
                  <td className="py-3">{formatCurrency(hotel.revenue)}</td>
                </tr>
              ))}
              {data.hotelPerformance.length === 0 && (
                <tr><td colSpan={3} className="py-6 text-center text-slate-500">No hotel data available</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 text-lg font-bold">Best-Selling Meals</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500">
              <tr>
                <th className="py-3 pr-4">Meal</th>
                <th className="py-3 pr-4">Quantity Sold</th>
                <th className="py-3">Sales Value</th>
              </tr>
            </thead>
            <tbody>
              {data.mealPerformance.map((meal, index) => (
                <tr key={meal.name + index} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">{meal.name}</td>
                  <td className="py-3 pr-4">{meal.quantity}</td>
                  <td className="py-3">{formatCurrency(meal.revenue)}</td>
                </tr>
              ))}
              {data.mealPerformance.length === 0 && (
                <tr><td colSpan={3} className="py-6 text-center text-slate-500">No meal sales available</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 text-lg font-bold">Order Status Summary</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {(["pending", "accepted", "preparing", "ready", "on_the_way", "delivered", "cancelled"] as const).map((status) => {
            const count = data.filteredOrders.filter((order) => order.status === status).length;
            return (
              <div key={status} className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm capitalize text-slate-500">{status.replaceAll("_", " ")}</p>
                <p className="mt-1 text-xl font-bold">{count}</p>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Outstanding orders: <span className="font-semibold text-slate-800">{data.pending}</span>
        </p>
      </section>
    </div>
  );
}

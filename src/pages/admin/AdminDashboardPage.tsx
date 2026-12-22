import { useMemo, useState } from "react";
import { useHotelStore, useMealStore, useUserStore } from "@/store";
import { useOrderStore } from "@/store/order.store";
import type { Order, OrderStatus } from "@/types/order";
import { formatCurrency } from "@/utils/formatCurrency";
import { isAfterAdminDataStart } from "@/utils/admin-data-baseline";

const statuses: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "preparing", label: "Preparing" },
  { value: "ready", label: "Ready" },
  { value: "on_the_way", label: "On the way" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-emerald-100 text-emerald-800",
  on_the_way: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-TZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getOrderTrend(orders: Order[], days: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (days - 1 - index));

    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);

    return {
      label: new Intl.DateTimeFormat("en-TZ", {
        day: "numeric", month: "short",
      }).format(date),
      count: orders.filter((order) => {
        const createdAt = new Date(order.createdAt);
        return createdAt >= date && createdAt < nextDate;
      }).length,
    };
  });
}

function getRevenueTrend(orders: Order[], days: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (days - 1 - index));

    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);

    const dailyRevenue = orders
      .filter((order) => {
        const createdAt = new Date(order.createdAt);
        return (
          order.status === "delivered" &&
          createdAt >= date &&
          createdAt < nextDate
        );
      })
      .reduce((total, order) => total + order.total, 0);

    return {
      label: new Intl.DateTimeFormat("en-TZ", {
        day: "numeric", month: "short",
      }).format(date),
      revenue: dailyRevenue,
    };
  });
}

export function AdminDashboardPage() {
  const [dateRange, setDateRange] = useState<7 | 30 | 90>(7);
  const orders = useOrderStore((state) => state.orders);
  const currentOrders = useMemo(
    () => orders.filter((order) => isAfterAdminDataStart(order.createdAt)),
    [orders],
  );
  const meals = useMealStore((state) => state.meals);
  const hotels = useHotelStore((state) => state.hotels);
  const users = useUserStore((state) => state.users);
  const customers = users.filter((user) => user.role === "customer");

  const data = useMemo(() => {
    const recentOrders = [...currentOrders].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    const deliveredOrders = currentOrders.filter(
      (order) => order.status === "delivered"
    );

    const outstandingOrders = currentOrders.filter(
      (order) => !["delivered", "cancelled"].includes(order.status)
    );

    const revenue = deliveredOrders.reduce(
      (total, order) => total + order.total,
      0
    );

    const outstandingValue = outstandingOrders.reduce(
      (total, order) => total + order.total,
      0
    );

    const hotelPerformance = hotels.filter((hotel) =>
      deliveredOrders.some((order) => order.hotelId === hotel.id)
    ).map((hotel) => {
      const hotelOrders = deliveredOrders.filter(
        (order) => order.hotelId === hotel.id
      );

      return {
        ...hotel,
        orderCount: hotelOrders.length,
        revenue: hotelOrders.reduce(
          (total, order) => total + order.total,
          0
        ),
      };
    }).sort((a, b) => b.revenue - a.revenue);

    return {
      orderTrend: getOrderTrend(currentOrders, dateRange),
      revenueTrend: getRevenueTrend(currentOrders, dateRange),
      recentOrders,
      revenue,
      outstandingValue,
      hotelPerformance,
      highestHotelRevenue: Math.max(
        1,
        ...hotelPerformance.map((hotel) => hotel.revenue)
      ),
      statusCounts: statuses.map((status) => ({
        ...status,
        count: currentOrders.filter(
          (order) => order.status === status.value
        ).length,
      })),
    };
  }, [currentOrders, hotels, dateRange]);

  const statistics = [
    {
      label: "Total Hotels",
      value: hotels.length,
      detail: `${hotels.filter((hotel) => hotel.status === "active").length} active · ${hotels.filter((hotel) => hotel.status === "inactive").length} inactive`,
    },
    {
      label: "Total Meals",
      value: meals.length,
      detail: `${meals.filter((meal) => meal.availability === "available").length} available · ${meals.filter((meal) => meal.availability === "unavailable").length} unavailable · ${meals.filter((meal) => meal.availability === "sold_out").length} sold out`,
    },
    {
      label: "Total Orders",
      value: currentOrders.length,
      detail: "All platform orders",
    },
    {
      label: "Customers",
      value: customers.length,
      detail: `${customers.filter((user) => (user.status ?? "active") === "active").length} active · ${customers.filter((user) => user.status === "inactive").length} inactive`,
    },
    {
      label: "Pending Orders",
      value: currentOrders.filter((order) => order.status === "pending").length,
      detail: "Awaiting confirmation",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor platform activity, orders and hotel performance.
          </p>
        </div>
        <p className="text-sm text-slate-500">Currency: TZS</p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {stat.label}
            </p>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stat.detail}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Delivered Revenue
          </p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {formatCurrency(data.revenue)}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Revenue from successfully delivered orders.
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Outstanding Orders Value
          </p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {formatCurrency(data.outstandingValue)}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Value of orders not yet delivered or cancelled.
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm xl:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Order Status</h2>
            <span className="text-xs text-slate-500">
              {currentOrders.length} total
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.statusCounts.map((status) => (
              <div
                key={status.value}
                className="rounded-xl bg-slate-50 p-3"
              >
                <p className="text-xs text-slate-500">
                  {status.label}
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {status.count}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Orders Trend</h2>
            <p className="mt-1 text-sm text-slate-500">Orders received over the selected period</p>
          </div>
          <select
            value={dateRange}
            onChange={(event) => setDateRange(Number(event.target.value) as 7 | 30 | 90)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-orange-500"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <div
            className="grid items-end gap-3"
            style={{
              minWidth: `${Math.max(420, dateRange * 56)}px`,
              gridTemplateColumns: `repeat(${dateRange}, minmax(0, 1fr))`,
            }}
          >
          {data.orderTrend.map((day) => (
            <div key={day.label} className="flex min-w-0 flex-col items-center gap-2">
              <span className="text-xs font-medium text-slate-600">{day.count}</span>
              <div className="flex h-36 w-full items-end justify-center rounded-lg bg-slate-50">
                <div
                  className="w-full max-w-10 rounded-t-md bg-orange-500 transition-all"
                  style={{
                    height: `${(day.count / Math.max(1, ...data.orderTrend.map((item) => item.count))) * 100}%`,
                    minHeight: day.count > 0 ? "6px" : "0px",
                  }}
                  title={`${day.count} orders`}
                />
              </div>
              <span className="text-xs text-slate-500">{day.label}</span>
            </div>
          ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="font-bold text-slate-900">Revenue Trend</h2>
          <p className="mt-1 text-sm text-slate-500">Delivered order revenue over the selected period</p>
        </div>

        <div className="overflow-x-auto">
          <div
            className="grid items-end gap-3"
            style={{
              minWidth: `${Math.max(420, dateRange * 56)}px`,
              gridTemplateColumns: `repeat(${dateRange}, minmax(0, 1fr))`,
            }}
          >
          {data.revenueTrend.map((day) => (
            <div key={day.label} className="flex min-w-0 flex-col items-center gap-2">
              <span className="text-center text-[10px] font-medium text-slate-600 sm:text-xs">
                {day.revenue > 0 ? formatCurrency(day.revenue) : "0"}
              </span>
              <div className="flex h-36 w-full items-end justify-center rounded-lg bg-slate-50">
                <div
                  className="w-full max-w-10 rounded-t-md bg-emerald-500 transition-all"
                  style={{
                    height: `${(day.revenue / Math.max(1, ...data.revenueTrend.map((item) => item.revenue))) * 100}%`,
                    minHeight: day.revenue > 0 ? "6px" : "0px",
                  }}
                  title={formatCurrency(day.revenue)}
                />
              </div>
              <span className="text-xs text-slate-500">{day.label}</span>
            </div>
          ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Recent Orders</h2>
            <span className="text-xs text-slate-500">Latest 5</span>
          </div>

          {data.recentOrders.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              No orders yet. New customer orders will appear here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b text-xs text-slate-500">
                    <th className="pb-3 pr-3 font-medium">Order</th>
                    <th className="pb-3 pr-3 font-medium">Hotel</th>
                    <th className="pb-3 pr-3 font-medium">Total</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="border-b last:border-0">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-slate-800">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-slate-600">
                        {order.hotelName}
                      </td>
                      <td className="py-3 pr-3 font-medium text-slate-800">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                        >
                          {statuses.find(
                            (status) => status.value === order.status
                          )?.label ?? order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-bold text-slate-900">
            Hotel Performance
          </h2>

          <div className="space-y-5">
            {data.hotelPerformance.map((hotel) => (
              <div key={hotel.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {hotel.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {hotel.city} · {hotel.orderCount} orders
                    </p>
                  </div>
                  <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                    {formatCurrency(hotel.revenue)}
                  </p>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all"
                    style={{
                      width: `${(hotel.revenue / data.highestHotelRevenue) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

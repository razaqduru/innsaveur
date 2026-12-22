import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDeliveryStore } from "@/store/delivery.store";
import { useOrderStore } from "@/store/order.store";
import type { DeliveryStatus, DriverStatus } from "@/types/delivery-management";
import { formatCurrency } from "@/utils/formatCurrency";

export function AdminDeliveriesPage() {
  const orders = useOrderStore((state) => state.orders);
  const drivers = useDeliveryStore((state) => state.drivers);
  const assignments = useDeliveryStore((state) => state.assignments);
  const addDriver = useDeliveryStore((state) => state.addDriver);
  const assignOrder = useDeliveryStore((state) => state.assignOrder);
  const updateDeliveryStatus = useDeliveryStore((state) => state.updateDeliveryStatus);
  const updateDriver = useDeliveryStore((state) => state.updateDriver);
  const deleteDriver = useDeliveryStore((state) => state.deleteDriver);
  const [driverName, setDriverName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [vehicleType, setVehicleType] = useState<"motorcycle" | "car" | "bicycle">("motorcycle");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [selectedDrivers, setSelectedDrivers] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");

  const deliveryOrders = useMemo(
    () => orders.filter((order) => order.fulfillmentType === "delivery"),
    [orders]
  );

  const activeAssignments = assignments.filter((item) => !["delivered", "failed"].includes(item.status));
  const availableOrders = deliveryOrders.filter((order) => order.status === "ready" && !activeAssignments.some((item) => item.orderId === order.id));
  const filteredAssignments = activeAssignments.filter((item) => {
    const order = deliveryOrders.find((entry) => entry.id === item.orderId);
    const driver = drivers.find((entry) => entry.id === item.driverId);
    const query = search.toLowerCase();
    return order?.orderNumber.toLowerCase().includes(query) || driver?.fullName.toLowerCase().includes(query);
  });
  const updateOrderStatus = useOrderStore((state) => state.updateOrderStatus);

  function handleAddDriver(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!driverName.trim() || !phoneNumber.trim() || !vehicleNumber.trim()) return;
    addDriver({
      id: crypto.randomUUID(),
      fullName: driverName.trim(),
      phoneNumber: phoneNumber.trim(),
      vehicleType,
      vehicleNumber: vehicleNumber.trim(),
      status: "available",
      createdAt: new Date().toISOString(),
    });
    setDriverName("");
    setPhoneNumber("");
    setVehicleNumber("");
  }

  function handleAssign(orderId: string) {
    const driverId = selectedDrivers[orderId];
    if (driverId) assignOrder(orderId, driverId);
  }

  function handleStatusChange(assignmentId: string, status: DeliveryStatus) {
    const assignment = assignments.find((item) => item.id === assignmentId);
    if (!assignment) return;
    updateDeliveryStatus(assignmentId, status);
    if (status === "picked_up" || status === "in_transit") {
      updateOrderStatus(assignment.orderId, "on_the_way", "Delivery driver has picked up the order");
    }
    if (status === "delivered") {
      updateOrderStatus(assignment.orderId, "delivered", "Delivery completed");
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Delivery Management</h1>
        <p className="mt-1 text-sm text-gray-500">Manage delivery drivers, assignments and order progress.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Deliveries</p>
          <p className="mt-2 text-2xl font-bold">{deliveryOrders.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active Deliveries</p>
          <p className="mt-2 text-2xl font-bold text-orange-600">{activeAssignments.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Available Drivers</p>
          <p className="mt-2 text-2xl font-bold text-green-600">{drivers.filter((driver) => driver.status === "available").length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Completed Deliveries</p>
          <p className="mt-2 text-2xl font-bold">{assignments.filter((item) => item.status === "delivered").length}</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900">Orders Awaiting Drivers</h2>
          <p className="mt-1 text-sm text-gray-500">Assign available drivers to ready delivery orders.</p>
        </div>
        {availableOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">No delivery orders are waiting for assignment.</p>
        ) : (
          <div className="space-y-3">
            {availableOrders.map((order) => (
              <div key={order.id} className="flex flex-col gap-3 rounded-lg border border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link to={`/admin/orders/${order.id}`} className="font-semibold text-orange-600 hover:underline">{order.orderNumber}</Link>
                  <p className="mt-1 text-sm text-gray-600">{order.hotelName}</p>
                  <p className="text-sm font-medium text-gray-800">{formatCurrency(order.total)}</p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    value={selectedDrivers[order.id] ?? ""}
                    onChange={(event) => setSelectedDrivers((current) => ({ ...current, [order.id]: event.target.value }))}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                    aria-label={`Select driver for ${order.orderNumber}`}
                  >
                    <option value="">Select available driver</option>
                    {drivers.filter((driver) => driver.status === "available").map((driver) => (
                      <option key={driver.id} value={driver.id}>{driver.fullName} · {driver.vehicleNumber}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => handleAssign(order.id)} disabled={!selectedDrivers[order.id]} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50">Assign Driver</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Active Deliveries</h2>
            <p className="mt-1 text-sm text-gray-500">Monitor assigned orders and update delivery progress.</p>
          </div>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order or driver..." className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-orange-500" />
        </div>
        {filteredAssignments.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">No active deliveries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="px-3 py-3 font-medium">Order</th>
                  <th className="px-3 py-3 font-medium">Driver</th>
                  <th className="px-3 py-3 font-medium">Vehicle</th>
                  <th className="px-3 py-3 font-medium">Assigned</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Update</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssignments.map((assignment) => {
                  const order = deliveryOrders.find((item) => item.id === assignment.orderId);
                  const driver = drivers.find((item) => item.id === assignment.driverId);
                  return (
                    <tr key={assignment.id} className="border-b border-gray-100">
                      <td className="px-3 py-4">
                        {order ? <Link to={`/admin/orders/${order.id}`} className="font-semibold text-orange-600 hover:underline">{order.orderNumber}</Link> : "Unknown order"}
                      </td>
                      <td className="px-3 py-4 text-gray-700">{driver?.fullName ?? "Unknown driver"}</td>
                      <td className="px-3 py-4 capitalize text-gray-600">{driver ? `${driver.vehicleType} · ${driver.vehicleNumber}` : "—"}</td>
                      <td className="px-3 py-4 text-gray-600">{new Date(assignment.assignedAt).toLocaleString()}</td>
                      <td className="px-3 py-4 capitalize text-gray-700">{assignment.status.replace("_", " ")}</td>
                      <td className="px-3 py-4">
                        <select value={assignment.status} onChange={(event) => handleStatusChange(assignment.id, event.target.value as DeliveryStatus)} className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs" aria-label={`Update delivery ${order?.orderNumber ?? assignment.id}`}>
                          <option value="assigned">Assigned</option>
                          <option value="picked_up">Picked up</option>
                          <option value="in_transit">In transit</option>
                          <option value="delivered">Delivered</option>
                          <option value="failed">Failed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900">Add Delivery Driver</h2>
          <p className="mt-1 text-sm text-gray-500">Register a driver to handle customer deliveries.</p>
        </div>
        <form onSubmit={handleAddDriver} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <input required value={driverName} onChange={(event) => setDriverName(event.target.value)} placeholder="Driver full name" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          <input required type="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="Phone number" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          <select value={vehicleType} onChange={(event) => setVehicleType(event.target.value as typeof vehicleType)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
            <option value="motorcycle">Motorcycle</option>
            <option value="car">Car</option>
            <option value="bicycle">Bicycle</option>
          </select>
          <input required value={vehicleNumber} onChange={(event) => setVehicleNumber(event.target.value)} placeholder="Vehicle number" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600">Add Driver</button>
        </form>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900">Delivery Drivers</h2>
          <p className="mt-1 text-sm text-gray-500">{drivers.length} registered drivers</p>
        </div>
        {drivers.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">No drivers registered yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="px-3 py-3 font-medium">Driver</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">Vehicle</th>
                  <th className="px-3 py-3 font-medium">Availability</th>
                  <th className="px-3 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((driver) => (
                  <tr key={driver.id} className="border-b border-gray-100">
                    <td className="px-3 py-4 font-medium text-gray-900">{driver.fullName}</td>
                    <td className="px-3 py-4 text-gray-600">{driver.phoneNumber}</td>
                    <td className="px-3 py-4 capitalize text-gray-600">{driver.vehicleType} · {driver.vehicleNumber}</td>
                    <td className="px-3 py-4">
                      <select
                        value={driver.status}
                        onChange={(event) => updateDriver(driver.id, { status: event.target.value as DriverStatus })}
                        disabled={driver.status === "busy"}
                        className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs disabled:opacity-60"
                        aria-label={`Availability for ${driver.fullName}`}
                      >
                        <option value="available">Available</option>
                        <option value="busy">Busy</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </td>
                    <td className="px-3 py-4">
                      <button
                        type="button"
                        onClick={() => deleteDriver(driver.id)}
                        disabled={driver.status === "busy"}
                        className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Remove
                      </button>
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

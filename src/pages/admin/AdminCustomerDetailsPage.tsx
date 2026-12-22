import { Link, useParams } from "react-router-dom";
import { useAdminCustomer } from "@/hooks/queries/useAdminCustomers";
import { formatCurrency } from "@/utils/formatCurrency";

export function AdminCustomerDetailsPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const {
    data: customer,
    isLoading,
    isError,
    error,
  } = useAdminCustomer(customerId);

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-gray-500">Loading customer...</p>;
  }

  if (isError || !customer) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">
          {isError ? "Unable to load customer" : "Customer not found"}
        </h1>
        {isError && (
          <p className="text-sm text-red-600">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        )}
        <Link to="/admin/customers" className="text-orange-600">
          Back to customers
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <Link to="/admin/customers" className="text-sm font-semibold text-orange-600">
        ← Back to customers
      </Link>

      <h1 className="text-2xl font-bold">Customer Details</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Personal Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="font-medium">{customer.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium">{customer.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Phone Number</p>
            <p className="font-medium">{customer.phone ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Verification</p>
            <span className={customer.isVerified ? "text-green-600" : "text-orange-600"}>
              {customer.isVerified ? "Verified" : "Not verified"}
            </span>
          </div>
          <div>
            <p className="text-sm text-gray-500">Account Status</p>
            <p className="font-medium">{customer.isActive ? "Active" : "Inactive"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Registered</p>
            <p className="font-medium">
              {new Date(customer.createdAt).toLocaleDateString("en-TZ")}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Order History</h2>
          <span className="text-sm text-gray-500">{customer.orders.length} orders</span>
        </div>

        {customer.orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            This customer has not placed any orders yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b text-gray-500">
                <tr>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-3 py-3">Hotel</th>
                  <th className="px-3 py-3">Fulfillment</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {customer.orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-3 py-4">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="font-semibold text-orange-600 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-4">{order.hotelName}</td>
                    <td className="px-3 py-4 capitalize">
                      {order.fulfillmentType === "table" ? "Table service" : "Delivery"}
                    </td>
                    <td className="px-3 py-4 capitalize">
                      {order.status.replaceAll("_", " ")}
                    </td>
                    <td className="px-3 py-4">
                      {new Date(order.createdAt).toLocaleDateString("en-TZ")}
                    </td>
                    <td className="px-3 py-4 font-medium">
                      {formatCurrency(order.total)}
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

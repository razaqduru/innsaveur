import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdminCustomers } from "@/hooks/queries/useAdminCustomers";
import { formatCurrency } from "@/utils/formatCurrency";

export function AdminCustomersPage() {
  const [search, setSearch] = useState("");
  const { data: customers = [], isLoading, isError, error } = useAdminCustomers();

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers.filter((customer) =>
      [
        customer.fullName,
        customer.email,
        customer.phone ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [customers, search]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="mt-1 text-sm text-gray-500">
          View registered InnSaveur customers.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">All Customers</h2>
            <span className="text-sm text-gray-500">
              {filteredCustomers.length} customers
            </span>
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or phone..."
            className="w-full max-w-sm rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
        </div>

        {isLoading ? (
          <p className="py-12 text-center text-sm text-gray-500">
            Loading customers...
          </p>
        ) : isError ? (
          <p className="py-12 text-center text-sm text-red-600">
            {error instanceof Error ? error.message : "Failed to load customers."}
          </p>
        ) : filteredCustomers.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-500">
            {search.trim()
              ? "No customers match your search."
              : "No customers registered yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Email</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">Verification</th>
                  <th className="px-3 py-3 font-medium">Orders</th>
                  <th className="px-3 py-3 font-medium">Total Spent</th>
                  <th className="px-3 py-3 font-medium">Registered</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b border-gray-100">
                    <td className="px-3 py-4">
                      <Link
                        to={`/admin/customers/${customer.id}`}
                        className="font-medium text-orange-600 hover:underline"
                      >
                        {customer.fullName}
                      </Link>
                      <p className="mt-1 text-xs text-gray-400">{customer.id}</p>
                    </td>
                    <td className="px-3 py-4 text-gray-600">{customer.email}</td>
                    <td className="px-3 py-4 text-gray-600">{customer.phone ?? "—"}</td>
                    <td className="px-3 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        customer.isVerified
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {customer.isVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-gray-600">{customer.orderCount}</td>
                    <td className="px-3 py-4 font-medium text-gray-900">
                      {formatCurrency(customer.totalSpent)}
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      {new Date(customer.createdAt).toLocaleDateString("en-TZ")}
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

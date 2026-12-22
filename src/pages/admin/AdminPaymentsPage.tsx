import { useMemo, useState } from "react";
import {
  useAdminPayments,
  useVerifyAdminPayment,
} from "@/hooks/queries/useAdminPayments";
import type {
  AdminPayment,
  BackendPaymentStatus,
} from "@/services/payments/admin-payment.service";
import { formatCurrency } from "@/utils/formatCurrency";
import { isAfterAdminDataStart } from "@/utils/admin-data-baseline";

type StatusFilter = "all" | BackendPaymentStatus;
type MethodFilter = "all" | AdminPayment["method"];

const statusStyles: Record<BackendPaymentStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  refunded: "bg-gray-100 text-gray-700",
};

const statusLabels: Record<BackendPaymentStatus, string> = {
  pending: "Pending",
  approved: "Successful",
  rejected: "Rejected",
  refunded: "Refunded",
};

export function AdminPaymentsPage() {
  const { data: payments = [], isLoading, isError, error, refetch } =
    useAdminPayments();

  const verifyMutation = useVerifyAdminPayment();

  const visiblePayments = useMemo(
    () => payments.filter((payment) => isAfterAdminDataStart(payment.createdAt)),
    [payments],
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [methodFilter, setMethodFilter] = useState<MethodFilter>("all");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return visiblePayments.filter((payment) => {
      const matchesSearch =
        payment.orderNumber.toLowerCase().includes(query) ||
        payment.customerName.toLowerCase().includes(query) ||
        payment.hotelName.toLowerCase().includes(query) ||
        (payment.transactionReference ?? "").toLowerCase().includes(query);

      return (
        matchesSearch &&
        (statusFilter === "all" || payment.status === statusFilter) &&
        (methodFilter === "all" || payment.method === methodFilter)
      );
    });
  }, [visiblePayments, search, statusFilter, methodFilter]);

  const pendingCount = visiblePayments.filter(
    (payment) => payment.status === "pending",
  ).length;

  const successfulTotal = visiblePayments
    .filter((payment) => payment.status === "approved")
    .reduce((total, payment) => total + payment.amount, 0);

  function verify(paymentId: string, status: "approved" | "rejected") {
    const defaultNote =
      status === "approved"
        ? "Payment manually verified."
        : "Payment could not be verified.";

    verifyMutation.mutate({
      paymentId,
      status,
      adminNote: notes[paymentId]?.trim() || defaultNote,
    });
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Payments & Transactions
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review customer payment submissions and manually verify transactions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total transactions</p>
          <p className="mt-2 text-2xl font-bold">{visiblePayments.length}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Awaiting verification</p>
          <p className="mt-2 text-2xl font-bold text-yellow-600">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Verified payments</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {formatCurrency(successfulTotal)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-gray-900">All transactions</h2>
            <span className="text-sm text-gray-500">
              {filteredPayments.length} of {visiblePayments.length} transactions
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, customer, hotel or reference..."
              className="min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="all">All payment statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Successful</option>
              <option value="rejected">Rejected</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              value={methodFilter}
              onChange={(event) =>
                setMethodFilter(event.target.value as MethodFilter)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="all">All methods</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Loading payment transactions...
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="font-medium text-red-600">
              Could not load payment transactions.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {error instanceof Error ? error.message : "Please try again."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Retry
            </button>
          </div>
        ) : visiblePayments.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-medium text-gray-700">
              No payment transactions yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Customer payment submissions will appear here.
            </p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            No transactions match your filters.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <div
                key={payment.id}
                className="rounded-xl border border-gray-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">
                      {payment.orderNumber}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {payment.customerName} · {payment.hotelName}
                    </p>
                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {payment.method.replace("_", " ")} ·{" "}
                      {new Date(payment.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold">
                      {formatCurrency(payment.amount)}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[payment.status]}`}
                    >
                      {statusLabels[payment.status]}
                    </span>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
                  <p className="text-gray-500">Transaction reference</p>
                  <p className="mt-1 break-all font-medium">
                    {payment.transactionReference ||
                      "Not provided (cash payment)"}
                  </p>
                </div>

                {payment.adminNote && (
                  <p className="mt-3 text-sm text-gray-600">
                    Verification note: {payment.adminNote}
                  </p>
                )}

                {payment.verifiedAt && (
                  <p className="mt-1 text-xs text-gray-500">
                    Verified by {payment.verifiedByName || "Admin"} ·{" "}
                    {new Date(payment.verifiedAt).toLocaleString()}
                  </p>
                )}

                {payment.status === "pending" && (
                  <div className="mt-4 space-y-3">
                    <textarea
                      value={notes[payment.id] ?? ""}
                      onChange={(event) =>
                        setNotes((current) => ({
                          ...current,
                          [payment.id]: event.target.value,
                        }))
                      }
                      rows={2}
                      maxLength={500}
                      placeholder="Verification note (optional)"
                      className="w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-orange-500"
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={verifyMutation.isPending}
                        onClick={() => verify(payment.id, "approved")}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Approve payment
                      </button>

                      <button
                        type="button"
                        disabled={verifyMutation.isPending}
                        onClick={() => verify(payment.id, "rejected")}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reject payment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

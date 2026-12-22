import type { OrderSummary } from "@/types/order";
import { formatCurrency } from "@/utils/formatCurrency";

export function OrderCard({ order }: { order: OrderSummary }) {
  return (
    <article className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
      <div><h3 className="font-semibold">Order #{order.id}</h3><p className="text-sm text-muted-foreground">{order.status}</p></div>
      <strong className="text-orange-600">{formatCurrency(order.total)}</strong>
    </article>
  );
}

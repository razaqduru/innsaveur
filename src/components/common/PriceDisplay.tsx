import { formatCurrency } from "@/utils/formatCurrency";

export function PriceDisplay({ amount, className = "" }: {
  amount: number;
  className?: string;
}) {
  return <span className={`font-semibold text-orange-600 ${className}`}>{formatCurrency(amount)}</span>;
}

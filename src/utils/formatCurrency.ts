export function formatCurrency(
  amount: number,
  currency = "TZS",
  locale = "en-TZ",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

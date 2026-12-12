const TAX_PERCENT = 10;

/** Sales tax on an amount in cents, rounded to the nearest cent. */
export function taxOn(amountCents: number): number {
  return Math.round((amountCents * TAX_PERCENT) / 100);
}

/** US style display: `$1,234.50`. */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100).toLocaleString("en-US");
  const rest = String(abs % 100).padStart(2, "0");
  return `${sign}$${dollars}.${rest}`;
}

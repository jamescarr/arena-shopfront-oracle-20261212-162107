import { type Coupon, discountFor } from "./coupons.ts";
import { formatCents, taxOn } from "./money.ts";

export interface PricedLine {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface Totals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  totalFormatted: string;
}

/** Discount comes off the subtotal, then tax is charged on what is left. */
export function totals(lines: PricedLine[], coupon: Coupon | null): Totals {
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const discountCents = coupon ? discountFor(coupon, subtotalCents) : 0;
  const taxCents = taxOn(subtotalCents - discountCents);
  const totalCents = Math.max(0, subtotalCents - discountCents + taxCents);
  return { subtotalCents, discountCents, taxCents, totalCents, totalFormatted: formatCents(totalCents) };
}

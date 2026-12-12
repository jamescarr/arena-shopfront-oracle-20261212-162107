export type CouponKind = "percent" | "fixed";

export interface Coupon {
  code: string;
  kind: CouponKind;
  value: number;
  minSpendCents: number;
}

export class Coupons {
  private readonly byCode = new Map<string, Coupon>();

  /** Returns undefined when the code already exists. */
  create(coupon: Coupon): Coupon | undefined {
    if (this.byCode.has(coupon.code)) return undefined;
    this.byCode.set(coupon.code, coupon);
    return coupon;
  }

  get(code: string): Coupon | undefined {
    return this.byCode.get(code);
  }
}

/** Discount in cents for `baseCents`, never more than the base itself. */
export function discountFor(coupon: Coupon, baseCents: number): number {
  const raw = coupon.kind === "percent" ? Math.round((baseCents * coupon.value) / 100) : coupon.value;
  return Math.min(raw, baseCents);
}

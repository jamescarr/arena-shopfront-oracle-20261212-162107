import { HttpError } from "./http.ts";
import type { Order } from "./orders.ts";
import type { PricedLine, Totals } from "./pricing.ts";
import type { Services } from "./services.ts";

export interface ReturnLine {
  productId: string;
  quantity: number;
}

export interface OrderReturn {
  id: string;
  orderId: string;
  refundCents: number;
  lines: ReturnLine[];
}

/**
 * Cents refunded for the first `quantity` units of `line` that come back. A line's refund is its
 * share of what the order cost the customer (line total / subtotal * order total), so the discount
 * and the tax are shared in proportion. Working on cumulative quantities makes several partial
 * returns add up to exactly the refund for returning the whole line at once.
 */
function cumulativeRefund(line: Pick<PricedLine, "quantity" | "lineTotalCents">, order: Totals, quantity: number): number {
  if (order.subtotalCents === 0) return 0;
  return Math.round((line.lineTotalCents * order.totalCents * quantity) / (order.subtotalCents * line.quantity));
}

/** Validate a return against the order and what came back before, restock it, and record it. */
export function processReturn(s: Services, order: Order, requested: ReturnLine[]): OrderReturn {
  if (order.status === "cancelled") throw new HttpError(409, "order_cancelled");
  const earlier = s.orders.returnsOf(order.id).flatMap((r) => r.lines);
  const returnedBefore = (productId: string): number =>
    earlier.filter((l) => l.productId === productId).reduce((sum, l) => sum + l.quantity, 0);

  const wanted = new Map<string, number>();
  for (const { productId, quantity } of requested) wanted.set(productId, (wanted.get(productId) ?? 0) + quantity);

  let refundCents = 0;
  for (const [productId, quantity] of wanted) {
    const line = order.lines.find((l) => l.productId === productId);
    const before = returnedBefore(productId);
    if (!line || before + quantity > line.quantity) throw new HttpError(409, "return_exceeds_purchased");
    refundCents +=
      cumulativeRefund(line, order.totals, before + quantity) - cumulativeRefund(line, order.totals, before);
  }

  for (const [productId, quantity] of wanted) s.inventory.add(productId, quantity);
  const lines = [...wanted].map(([productId, quantity]) => ({ productId, quantity }));
  return s.orders.addReturn(order.id, refundCents, lines);
}

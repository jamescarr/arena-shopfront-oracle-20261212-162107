import type { Order } from "./orders.ts";
import type { Services } from "./services.ts";

/** The JSON shape of an order. */
export function orderView(s: Services, order: Order) {
  const returns = s.orders.returnsOf(order.id);
  return {
    id: order.id,
    returns,
    refundedCents: returns.reduce((sum, r) => sum + r.refundCents, 0),
    customerId: order.customerId,
    status: order.status,
    couponCode: order.couponCode,
    lines: order.lines.map((line) => {
      const product = s.catalog.get(line.productId)!;
      return {
        productId: line.productId,
        name: product.name,
        quantity: line.quantity,
        unitPriceCents: product.priceCents,
        lineTotalCents: line.lineTotalCents,
      };
    }),
    ...order.totals,
  };
}

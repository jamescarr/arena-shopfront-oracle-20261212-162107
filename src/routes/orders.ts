import { HttpError, type Router, json } from "../http.ts";
import { type ReturnLine, processReturn } from "../returns.ts";
import type { Services } from "../services.ts";
import { isCount } from "../validate.ts";
import { orderView } from "../views.ts";

const MAX_PAGE_SIZE = 100;

/** A positive whole number from a query string, or `fallback` when the parameter is absent. */
function positiveInt(raw: string | null, fallback: number): number {
  if (raw === null) return fallback;
  const value = /^\d+$/.test(raw) ? Number(raw) : 0;
  if (value < 1) throw new HttpError(400, "invalid_pagination");
  return value;
}

export function mountOrders(router: Router, s: Services): void {
  router.add("GET", "/orders/:id", ({ param }) => {
    const order = s.orders.get(param("id"));
    if (!order) throw new HttpError(404, "order_not_found");
    return json(200, orderView(s, order));
  });

  router.add("GET", "/orders", ({ query }) => {
    const page = positiveInt(query.get("page"), 1);
    const pageSize = positiveInt(query.get("pageSize"), 20);
    if (pageSize > MAX_PAGE_SIZE) throw new HttpError(400, "invalid_pagination");
    const { items, total } = s.orders.list({ customerId: query.get("customerId") ?? undefined, page, pageSize });
    return json(200, { items: items.map((order) => orderView(s, order)), total, page, pageSize });
  });

  router.add("POST", "/orders/:id/cancel", ({ param }) => {
    const order = s.orders.cancel(param("id"));
    if (!order) throw new HttpError(404, "order_not_found");
    return json(200, orderView(s, order));
  });

  router.add("POST", "/orders/:id/returns", async ({ param, body }) => {
    const order = s.orders.get(param("id"));
    if (!order) throw new HttpError(404, "order_not_found");
    const { lines } = await body();
    const valid =
      Array.isArray(lines) &&
      lines.length > 0 &&
      lines.every((l) => typeof l?.productId === "string" && isCount(l.quantity) && l.quantity > 0);
    if (!valid) throw new HttpError(400, "invalid_return");
    return json(201, processReturn(s, order, lines as ReturnLine[]));
  });
}

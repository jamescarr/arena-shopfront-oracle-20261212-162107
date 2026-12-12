import { HttpError, type Router, json } from "../http.ts";
import type { Services } from "../services.ts";

const DEFAULT_THRESHOLD = 5;

export function mountReports(router: Router, s: Services): void {
  router.add("GET", "/reports/low-stock", ({ query }) => {
    const raw = query.get("threshold");
    if (raw !== null && !/^\d+$/.test(raw)) throw new HttpError(400, "invalid_threshold");
    const threshold = raw === null ? DEFAULT_THRESHOLD : Number(raw);
    const items = s.catalog
      .list()
      .filter((product) => product.visible)
      .map((product) => ({ productId: product.id, name: product.name, stock: s.inventory.get(product.id) ?? 0 }))
      .filter((item) => item.stock <= threshold)
      .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name));
    return json(200, { items });
  });
}

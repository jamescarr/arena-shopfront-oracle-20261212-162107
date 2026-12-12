export interface Product {
  id: string;
  name: string;
  priceCents: number;
  visible: boolean;
}

export class Catalog {
  private readonly products = new Map<string, Product>();
  private nextId = 1;

  create(input: { name: string; priceCents: number; visible: boolean }): Product {
    const product: Product = { id: `p${this.nextId++}`, ...input };
    this.products.set(product.id, product);
    return product;
  }

  get(id: string): Product | undefined {
    return this.products.get(id);
  }

  /** Products in creation order whose name matches `search`. */
  list(search = ""): Product[] {
    const needle = search.trim().toLowerCase();
    return [...this.products.values()].filter((p) => p.visible && p.name.toLowerCase().includes(needle));
  }

  setPrice(id: string, priceCents: number): Product | undefined {
    const product = this.products.get(id);
    if (product) product.priceCents = priceCents;
    return product;
  }

  remove(id: string): boolean {
    return this.products.delete(id);
  }
}

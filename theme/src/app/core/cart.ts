import { computed, inject, Service, signal } from '@angular/core';
import { Catalog } from './catalog';
import { CartLine, Colour, OrderSummary, Product } from './models';
import { persisted } from './persisted';
import { THEME } from './theme.config';

export interface CartItem extends CartLine {
  key: string;
  product: Product;
  tint: Colour;
  total: number;
}

export const MAX_QTY = 10;

export const lineKey = (l: Pick<CartLine, 'slug' | 'colour' | 'size'>) =>
  `${l.slug}|${l.colour}|${l.size}`;

const isLines = (v: unknown): v is CartLine[] =>
  Array.isArray(v) &&
  v.every(
    (l) =>
      typeof l?.slug === 'string' &&
      typeof l.colour === 'string' &&
      typeof l.size === 'string' &&
      Number.isInteger(l.qty) &&
      l.qty > 0,
  );

const isOrders = (v: unknown): v is OrderSummary[] =>
  Array.isArray(v) &&
  v.every((o) => typeof o?.id === 'string' && isLines(o.lines) && typeof o.total === 'number');

/** Rounds to cents, so sums never show 0.30000000000000004. */
const cents = (n: number) => Math.round(n * 100) / 100;

@Service()
export class Cart {
  private readonly catalog = inject(Catalog);
  private readonly lines = persisted<CartLine[]>('cart', [], isLines);

  readonly orders = persisted<OrderSummary[]>('orders', [], isOrders);
  readonly promo = signal<string | null>(null);
  readonly delivery = signal(THEME.shipping.methods[0].id);

  /** Lines whose product no longer exists are skipped. */
  readonly items = computed<CartItem[]>(() =>
    this.lines().flatMap((l) => {
      const product = this.catalog.find(l.slug);
      if (!product) return [];
      return [
        {
          ...l,
          key: lineKey(l),
          product,
          tint: this.catalog.colour(product, l.colour),
          total: cents(product.price * l.qty),
        },
      ];
    }),
  );
  readonly count = computed(() => this.items().reduce((n, l) => n + l.qty, 0));
  readonly subtotal = computed(() => cents(this.items().reduce((n, l) => n + l.total, 0)));
  readonly discount = computed(() =>
    cents(this.subtotal() * (THEME.promoCodes[this.promo() ?? ''] ?? 0)),
  );
  readonly missingForFree = computed(() =>
    Math.max(0, cents(THEME.shipping.freeFrom - (this.subtotal() - this.discount()))),
  );
  readonly shipping = computed(() => {
    const method =
      THEME.shipping.methods.find((m) => m.id === this.delivery()) ?? THEME.shipping.methods[0];
    if (!this.count()) return 0;
    return method.id === 'standard' && this.missingForFree() === 0 ? 0 : method.price;
  });
  readonly total = computed(() => cents(this.subtotal() - this.discount() + this.shipping()));

  add(line: CartLine) {
    const key = lineKey(line);
    this.lines.update((all) =>
      all.some((l) => lineKey(l) === key)
        ? all.map((l) =>
            lineKey(l) === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l,
          )
        : [...all, { ...line, qty: Math.min(MAX_QTY, line.qty) }],
    );
  }

  setQty(key: string, qty: number) {
    if (qty < 1) return this.remove(key);
    this.lines.update((all) =>
      all.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
    );
  }

  remove(key: string) {
    this.lines.update((all) => all.filter((l) => lineKey(l) !== key));
  }

  clear() {
    this.lines.set([]);
    this.promo.set(null);
  }

  /** Returns false when the code is unknown. */
  applyPromo(code: string): boolean {
    const clean = code.trim().toUpperCase();
    if (!(clean in THEME.promoCodes)) return false;
    this.promo.set(clean);
    return true;
  }

  /**
   * Demo checkout: turns the cart into a stored order. Replace the body with a
   * request to your backend and keep the return value.
   */
  async placeOrder(email: string): Promise<OrderSummary> {
    const order: OrderSummary = {
      id: `AN-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      date: new Date().toISOString(),
      lines: this.items().map(({ slug, colour, size, qty }) => ({ slug, colour, size, qty })),
      subtotal: this.subtotal(),
      discount: this.discount(),
      shipping: this.shipping(),
      total: this.total(),
      status: 'Preparing',
      email,
      delivery: this.delivery(),
    };
    this.orders.update((all) => [order, ...all].slice(0, 20));
    this.clear();
    return order;
  }
}

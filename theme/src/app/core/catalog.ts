import { Service, signal } from '@angular/core';
import { CATEGORIES, COLLECTIONS, LOOKBOOK, PRODUCTS } from './data/products';
import { CategoryId, Colour, Product, View } from './models';

export type Sort = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating';

export interface Filters {
  category?: CategoryId | null;
  collection?: string | null;
  colours?: string[];
  sizes?: string[];
  maxPrice?: number | null;
  sale?: boolean;
  text?: string;
  sort?: Sort;
}

/** Families the colour filter offers, so shoppers are not faced with 25 shades. */
export const COLOUR_FAMILIES: { id: string; name: string; hex: string; shades: string[] }[] = [
  {
    id: 'red',
    name: 'Red and rust',
    hex: '#9c3d22',
    shades: ['lingon', 'rust', 'burgundy', 'clay'],
  },
  {
    id: 'brown',
    name: 'Brown',
    hex: '#8a4a2c',
    shades: ['chestnut', 'cocoa', 'tobacco', 'bark', 'tan'],
  },
  {
    id: 'camel',
    name: 'Camel',
    hex: '#c9985a',
    shades: ['camel', 'caramel', 'barley', 'champagne'],
  },
  { id: 'light', name: 'Light', hex: '#e2d6c0', shades: ['oat', 'cream', 'chalk', 'sand'] },
  { id: 'green', name: 'Green', hex: '#5f6a4c', shades: ['moss', 'forest', 'olive'] },
  { id: 'blue', name: 'Blue', hex: '#2c3a5c', shades: ['fjord', 'navy', 'midnight', 'sky'] },
  {
    id: 'dark',
    name: 'Grey and black',
    hex: '#2a2628',
    shades: ['black', 'charcoal', 'stone', 'ash', 'slate'],
  },
];

const SORTERS: Record<Sort, (a: Product, b: Product) => number> = {
  featured: () => 0,
  newest: (a, b) => b.added.localeCompare(a.added),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
};

export function filterProducts(products: readonly Product[], f: Filters): Product[] {
  const shades = new Set(
    (f.colours ?? []).flatMap((id) => COLOUR_FAMILIES.find((c) => c.id === id)?.shades ?? []),
  );
  const words = (f.text ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  return products
    .filter((p) => {
      if (f.category && p.category !== f.category) return false;
      if (f.collection && p.collection !== f.collection) return false;
      if (f.colours?.length && !p.colours.some((c) => shades.has(c.id))) return false;
      if (f.sizes?.length && !p.sizes.some((s) => f.sizes!.includes(s) && !p.soldOut?.includes(s)))
        return false;
      if (f.maxPrice && p.price > f.maxPrice) return false;
      if (f.sale && !p.was) return false;
      if (words.length) {
        const hay = [
          p.name,
          p.headline,
          p.description,
          p.material,
          p.category,
          ...p.colours.map((c) => c.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    })
    .sort(SORTERS[f.sort ?? 'featured']);
}

/**
 * Read side of the shop. The demo keeps its products in memory; to use an API,
 * load them here and fill `products`. Nothing else in the theme needs to change.
 */
@Service()
export class Catalog {
  readonly products = signal<readonly Product[]>(PRODUCTS);
  readonly categories = CATEGORIES;
  readonly collections = COLLECTIONS;

  find(slug: string | undefined): Product | undefined {
    return this.products().find((p) => p.slug === slug);
  }

  pick(slugs: readonly string[]): Product[] {
    return slugs.map((s) => this.find(s)).filter((p): p is Product => !!p);
  }

  lookbook(): Product[] {
    return this.pick(LOOKBOOK);
  }

  query(filters: Filters): Product[] {
    return filterProducts(this.products(), filters);
  }

  related(product: Product, count = 4): Product[] {
    const others = this.products().filter(
      (p) => p.slug !== product.slug && !product.pairs.includes(p.slug),
    );
    const score = (p: Product) =>
      (p.category === product.category ? 2 : 0) + (p.collection === product.collection ? 1 : 0);
    return [...others].sort((a, b) => score(b) - score(a)).slice(0, count);
  }

  neighbours(product: Product): { index: number; total: number; previous: Product; next: Product } {
    const all = this.products();
    const index = all.findIndex((p) => p.slug === product.slug);
    return {
      index,
      total: all.length,
      previous: all[(index - 1 + all.length) % all.length],
      next: all[(index + 1) % all.length],
    };
  }

  colour(product: Product, id: string | null | undefined): Colour {
    return product.colours.find((c) => c.id === id) ?? product.colours[0];
  }
}

/** Where the pictures of a product live. Change this if you use another naming scheme or a CDN. */
export const pictures = {
  cutout: (p: Product, colour: string, view: View) =>
    `images/looks/${p.slug}-${colour}${view === 'back' && p.framing !== 'object' ? '-back' : ''}`,
  backdrop: (p: Product) => `images/backdrops/${p.slug}`,
  fabric: (p: Product, colour: string) => `images/fabrics/${p.slug}-${colour}.webp`,
};

export const viewsOf = (p: Product): View[] =>
  p.framing === 'object' ? ['front', 'detail', 'fabric'] : ['front', 'back', 'detail', 'fabric'];

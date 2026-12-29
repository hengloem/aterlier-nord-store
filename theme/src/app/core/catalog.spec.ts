import { TestBed } from '@angular/core/testing';
import { Catalog, COLOUR_FAMILIES, filterProducts } from './catalog';
import { ARTICLES } from './data/journal';
import { CATEGORIES, COLLECTIONS, LOOKBOOK, PRODUCTS } from './data/products';

describe('filterProducts', () => {
  it('returns everything without filters', () => {
    expect(filterProducts(PRODUCTS, {})).toHaveLength(PRODUCTS.length);
  });

  it('combines category, price and sale', () => {
    const found = filterProducts(PRODUCTS, { category: 'knitwear', maxPrice: 70 });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((p) => p.category === 'knitwear' && p.price <= 70)).toBe(true);
    expect(filterProducts(PRODUCTS, { sale: true }).every((p) => p.was! > p.price)).toBe(true);
  });

  it('matches any shade of a colour family', () => {
    const red = COLOUR_FAMILIES.find((c) => c.id === 'red')!;
    const found = filterProducts(PRODUCTS, { colours: ['red'] });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((p) => p.colours.some((c) => red.shades.includes(c.id)))).toBe(true);
  });

  it('leaves out products whose chosen size is sold out', () => {
    const product = { ...PRODUCTS[0], sizes: ['S', 'M'], soldOut: ['S'] };
    expect(filterProducts([product], { sizes: ['S'] })).toEqual([]);
    expect(filterProducts([product], { sizes: ['S', 'M'] })).toHaveLength(1);
  });

  it('finds every word of a search, in any order and case', () => {
    expect(filterProducts(PRODUCTS, { text: 'COAT wool' }).length).toBeGreaterThan(0);
    expect(filterProducts(PRODUCTS, { text: 'coat submarine' })).toEqual([]);
  });

  it('sorts by price without changing the source', () => {
    const before = PRODUCTS.map((p) => p.slug);
    const prices = filterProducts(PRODUCTS, { sort: 'price-asc' }).map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(PRODUCTS.map((p) => p.slug)).toEqual(before);
  });
});

describe('Catalog', () => {
  it('wraps around at both ends of the range', () => {
    const catalog = TestBed.inject(Catalog);
    expect(catalog.neighbours(PRODUCTS[0]).previous.slug).toBe(PRODUCTS.at(-1)!.slug);
    expect(catalog.neighbours(PRODUCTS.at(-1)!).next.slug).toBe(PRODUCTS[0].slug);
  });
});

describe('demo content', () => {
  const slugs = new Set(PRODUCTS.map((p) => p.slug));

  it('has unique addresses', () => {
    expect(slugs.size).toBe(PRODUCTS.length);
  });

  it('only points at products, categories and collections that exist', () => {
    const missing = [
      ...PRODUCTS.flatMap((p) => p.pairs),
      ...LOOKBOOK,
      ...COLLECTIONS.map((c) => c.lead),
      ...ARTICLES.flatMap((a) => a.body.flatMap((b) => (b.type === 'product' ? [b.slug] : []))),
    ].filter((s) => !slugs.has(s));
    expect(missing).toEqual([]);
    expect(
      PRODUCTS.filter(
        (p) =>
          !CATEGORIES.some((c) => c.id === p.category) ||
          !COLLECTIONS.some((c) => c.slug === p.collection),
      ),
    ).toEqual([]);
  });

  it('files every colour under a colour family', () => {
    const known = new Set(COLOUR_FAMILIES.flatMap((f) => f.shades));
    expect(
      [...new Set(PRODUCTS.flatMap((p) => p.colours.map((c) => c.id)))].filter(
        (c) => !known.has(c),
      ),
    ).toEqual([]);
  });
});

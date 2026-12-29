import { TestBed } from '@angular/core/testing';
import { PRODUCTS } from '../core/data/products';
import { Product } from '../core/models';
import { Look } from './look';

const pictures = async (inputs: Record<string, unknown>) => {
  const fixture = TestBed.createComponent(Look);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return [...(fixture.nativeElement as HTMLElement).querySelectorAll('img')].map((i) =>
    i.getAttribute('src'),
  );
};

describe('Look', () => {
  const coat = PRODUCTS.find((p) => p.framing === 'upper')!;
  const bag = PRODUCTS.find((p) => p.framing === 'object')!;
  const colour = coat.colours[1].id;

  it('layers the cut-out over its backdrop', async () => {
    expect(await pictures({ product: coat, colour })).toEqual([
      `images/backdrops/${coat.slug}-sm.webp`,
      `images/looks/${coat.slug}-${colour}-sm.webp`,
    ]);
  });

  it('shows the back of a person, but not of an object', async () => {
    expect((await pictures({ product: coat, view: 'back' }))[1]).toContain('-back-sm.webp');
    expect((await pictures({ product: bag, view: 'back' }))[1]).not.toContain('-back');
  });

  it('uses only photographs when a product has them', async () => {
    const product: Product = { ...coat, photos: ['a.webp', 'b.webp'] };
    expect(await pictures({ product })).toEqual(['a.webp']);
    expect(await pictures({ product, index: 1 })).toEqual(['b.webp']);
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { Cart } from './core/cart';
import { PRODUCTS } from './core/data/products';
import { THEME } from './core/theme.config';

// jsdom has no layout, so nothing ever scrolls into view.
class NoObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', NoObserver);
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shows the brand, the main region and a skip link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('an-header')?.textContent).toContain(THEME.brand);
    expect(el.querySelector('main#main')).toBeTruthy();
    expect(el.querySelector('a.skip')).toBeTruthy();
  });

  const pages = routes.map((r) => r.path!).filter((p) => !p.includes(':') && p !== '**');

  it.each(pages)('opens /%s with exactly one main heading', async (path) => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/' + path);
    expect(harness.routeNativeElement!.querySelectorAll('h1')).toHaveLength(1);
  });

  it('shows the not found page for an unknown product', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/product/nothing-here');
    expect(harness.routeNativeElement!.querySelector('an-not-found')).toBeTruthy();
  });

  it('asks for a size, then puts the product into the cart', async () => {
    const harness = await RouterTestingHarness.create();
    const product = PRODUCTS[0];
    await harness.navigateByUrl('/product/' + product.slug);
    const el = harness.routeNativeElement!;
    expect(el.querySelector('h1')?.textContent).toContain(product.headline);

    const cart = TestBed.inject(Cart);
    const add = [...el.querySelectorAll('button')].find((b) =>
      /add to cart/i.test(b.textContent!),
    )!;
    add.click();
    await harness.fixture.whenStable();
    expect(cart.count()).toBe(0);
    expect(el.querySelector('.need')?.textContent).toContain('Choose a size');

    el.querySelector<HTMLButtonElement>('an-sizes button:not(:disabled)')!.click();
    add.click();
    await harness.fixture.whenStable();
    expect(cart.items().map((l) => l.slug)).toEqual([product.slug]);
  });
});

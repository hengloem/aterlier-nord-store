import { TestBed } from '@angular/core/testing';
import { Cart, lineKey, MAX_QTY } from './cart';
import { THEME } from './theme.config';

const coat = { slug: 'wool-blend-coat', colour: 'lingon', size: 'M', qty: 1 };
const beanie = { slug: 'ribbed-beanie', colour: 'oat', size: 'One size', qty: 1 };

describe('Cart', () => {
  let cart: Cart;

  beforeEach(() => {
    localStorage.clear();
    cart = TestBed.inject(Cart);
  });

  it('starts empty and costs nothing', () => {
    expect(cart.count()).toBe(0);
    expect(cart.total()).toBe(0);
    expect(cart.shipping()).toBe(0);
  });

  it('merges the same product, colour and size into one line', () => {
    cart.add(coat);
    cart.add(coat);
    cart.add({ ...coat, size: 'L' });
    expect(cart.items().map((l) => l.qty)).toEqual([2, 1]);
    expect(cart.count()).toBe(3);
  });

  it('never exceeds the maximum quantity', () => {
    cart.add({ ...coat, qty: MAX_QTY });
    cart.add(coat);
    expect(cart.items()[0].qty).toBe(MAX_QTY);
    cart.setQty(lineKey(coat), 99);
    expect(cart.items()[0].qty).toBe(MAX_QTY);
  });

  it('removes a line when its quantity drops to zero', () => {
    cart.add(coat);
    cart.setQty(lineKey(coat), 0);
    expect(cart.items()).toEqual([]);
  });

  it('skips products that no longer exist', () => {
    cart.add({ ...coat, slug: 'gone' });
    expect(cart.count()).toBe(0);
  });

  it('charges delivery below the free limit and not above it', () => {
    const standard = THEME.shipping.methods.find((m) => m.id === 'standard')!;
    cart.add(beanie);
    expect(cart.subtotal()).toBeLessThan(THEME.shipping.freeFrom);
    expect(cart.shipping()).toBe(standard.price);
    cart.add({ ...coat, qty: 3 });
    expect(cart.subtotal()).toBeGreaterThan(THEME.shipping.freeFrom);
    expect(cart.shipping()).toBe(0);
    cart.delivery.set('express');
    expect(cart.shipping()).toBeGreaterThan(0);
  });

  it('applies known promo codes and rejects others', () => {
    cart.add(coat);
    expect(cart.applyPromo('nope')).toBe(false);
    expect(cart.applyPromo('')).toBe(false);
    expect(cart.discount()).toBe(0);
    expect(cart.applyPromo(' nord10 ')).toBe(true);
    expect(cart.discount()).toBeCloseTo(cart.subtotal() * 0.1, 2);
    expect(cart.total()).toBeCloseTo(cart.subtotal() - cart.discount() + cart.shipping(), 2);
  });

  it('turns the cart into an order and empties it', async () => {
    cart.add(coat);
    const total = cart.total();
    const order = await cart.placeOrder('someone@example.com');
    expect(order.total).toBe(total);
    expect(order.lines).toEqual([coat]);
    expect(cart.count()).toBe(0);
    expect(cart.orders()[0].id).toBe(order.id);
  });
});

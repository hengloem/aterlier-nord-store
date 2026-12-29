import { Component, inject } from '@angular/core';
import { Cart } from '../../core/cart';
import { Price } from '../../shared/controls';

@Component({
  selector: 'an-totals',
  imports: [Price],
  template: `
    <dl>
      <div>
        <dt>Subtotal</dt>
        <dd><an-price [value]="cart.subtotal()" /></dd>
      </div>
      @if (cart.discount()) {
        <div class="off">
          <dt>Discount</dt>
          <dd><an-price [value]="-cart.discount()" /></dd>
        </div>
      }
      <div>
        <dt>Delivery</dt>
        <dd>
          @if (cart.shipping()) {
            <an-price [value]="cart.shipping()" />
          } @else {
            Free
          }
        </dd>
      </div>
      <div class="total">
        <dt>Total</dt>
        <dd><an-price [value]="cart.total()" /></dd>
      </div>
    </dl>
  `,
  styles: `
    dl {
      display: grid;
      gap: 0.6rem;
    }
    dl div {
      display: flex;
      justify-content: space-between;
    }
    .off {
      color: var(--rust);
    }
    .total {
      margin-top: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
      font-size: 1.25rem;
    }
  `,
})
export class Totals {
  protected readonly cart = inject(Cart);
}

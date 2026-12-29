import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../../core/cart';
import { Catalog } from '../../core/catalog';
import { Ui } from '../../core/ui';
import { CartLines } from '../../shared/cart-lines';
import { ProductCard } from '../../shared/product-card';
import { Totals } from './totals';

@Component({
  selector: 'an-cart-page',
  imports: [CartLines, ProductCard, RouterLink, Totals],
  template: `
    <header class="page-head"><h1 class="title-l">Your cart</h1></header>
    @if (cart.count()) {
      <div class="wrap layout">
        <an-cart-lines />
        <aside aria-label="Summary">
          <an-totals />
          @if (cart.promo()) {
            <p class="promo">
              Code {{ cart.promo() }} is active.
              <button type="button" class="link" (click)="cart.promo.set(null)">Remove</button>
            </p>
          } @else {
            <form (submit)="apply($event, code.value)">
              <label class="field"
                ><span>Promo code</span
                ><input
                  #code
                  class="input"
                  autocomplete="off"
                  [attr.aria-invalid]="wrong()"
                  (input)="wrong.set(false)"
              /></label>
              <button type="submit" class="btn ghost">Apply</button>
              @if (wrong()) {
                <em role="alert">We do not know this code</em>
              }
            </form>
          }
          <a class="btn wide" routerLink="/checkout">Check out</a>
          <p class="soft small">Free returns within 30 days.</p>
        </aside>
      </div>
    } @else {
      <div class="wrap empty">
        <p class="lead">There is nothing in it yet.</p>
        <a class="btn" routerLink="/shop">Go to the shop</a>
      </div>
    }
    <section class="wrap section" aria-labelledby="often">
      <h2 id="often" class="title-m">Goes with everything</h2>
      <div class="product-grid">
        @for (p of extras; track p.slug) {
          <an-product-card [product]="p" />
        }
      </div>
    </section>
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem);
      gap: 2rem clamp(2rem, 7vw, 8rem);
      align-items: start;
    }
    an-cart-lines {
      border-top: 1px solid var(--line);
    }
    aside {
      position: sticky;
      top: calc(var(--header) + 1rem);
      display: grid;
      gap: 1.5rem;
      padding: clamp(1.25rem, 3vw, 2rem);
      background: var(--panel);
    }
    form {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: end;
      gap: 0.5rem 1rem;
    }
    em {
      grid-column: 1 / -1;
      font-style: normal;
      font-size: var(--small);
      color: var(--rust);
    }
    .small,
    .promo {
      font-size: var(--small);
    }
    .small {
      text-align: center;
    }
    .empty {
      display: grid;
      justify-items: start;
      gap: 1.5rem;
    }
    h2 {
      margin-bottom: 2rem;
    }
    @media (width < 60rem) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
      }
      aside {
        position: static;
      }
    }
  `,
})
export class CartPage {
  protected readonly cart = inject(Cart);
  private readonly ui = inject(Ui);
  protected readonly extras = inject(Catalog).pick([
    'checked-wool-scarf',
    'ribbed-beanie',
    'leather-bucket-bag',
    'chelsea-boots',
  ]);
  protected readonly wrong = signal(false);

  protected apply(e: Event, code: string) {
    e.preventDefault();
    if (this.cart.applyPromo(code)) this.ui.say('Code applied');
    else this.wrong.set(true);
  }
}

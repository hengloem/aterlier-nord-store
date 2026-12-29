import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../core/cart';
import { THEME } from '../core/theme.config';
import { Preferences } from '../core/ui';
import { CartLines } from '../shared/cart-lines';
import { Price } from '../shared/controls';

@Component({
  selector: 'an-cart-panel',
  imports: [CartLines, Price, RouterLink],
  template: `
    @if (cart.count()) {
      <div class="lines"><an-cart-lines [compact]="true" /></div>
      <footer>
        <p class="free">
          @if (cart.missingForFree(); as missing) {
            {{ prefs.money(missing) }} to go for free delivery
          } @else {
            Standard delivery is free
          }
          <span class="bar" aria-hidden="true"><i [style.width.%]="progress()"></i></span>
        </p>
        <p class="sum"><span>Subtotal</span><an-price [value]="cart.subtotal()" /></p>
        <a class="btn wide" routerLink="/checkout">Check out</a>
        <a class="btn ghost wide" routerLink="/cart">View cart</a>
      </footer>
    } @else {
      <div class="empty">
        <p class="title-s">Your cart is empty</p>
        <p class="soft">Start with the coats. They set the tone for everything else.</p>
        <a class="btn" routerLink="/shop/outerwear">Shop coats</a>
      </div>
    }
  `,
  styles: `
    :host {
      flex: 1;
      display: flex;
      flex-direction: column;
      --pad: clamp(1.25rem, 4vw, 2.25rem);
    }
    .lines {
      flex: 1;
      padding-inline: var(--pad);
    }
    footer {
      position: sticky;
      bottom: 0;
      display: grid;
      gap: 0.75rem;
      padding: 1.25rem var(--pad) 1.75rem;
      background: var(--paper);
      border-top: 1px solid var(--line);
    }
    .free {
      font-size: var(--small);
      color: var(--soft);
    }
    .bar {
      display: block;
      height: 1px;
      margin-top: 0.75rem;
      background: var(--line);
    }
    .bar i {
      display: block;
      height: 2px;
      background: var(--ink);
      transition: width 0.6s var(--ease);
    }
    .sum {
      display: flex;
      justify-content: space-between;
      padding-block: 0.5rem;
      font-size: 1.1rem;
    }
    .empty {
      display: grid;
      justify-items: start;
      gap: 0.75rem;
      padding: 2rem var(--pad);
    }
    .empty .btn {
      margin-top: 1rem;
    }
  `,
})
export class CartPanel {
  protected readonly cart = inject(Cart);
  protected readonly prefs = inject(Preferences);
  protected readonly progress = computed(() =>
    Math.min(
      100,
      ((THEME.shipping.freeFrom - this.cart.missingForFree()) / THEME.shipping.freeFrom) * 100,
    ),
  );
}

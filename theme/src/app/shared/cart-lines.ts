import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart, CartItem } from '../core/cart';
import { Ui } from '../core/ui';
import { Price, Quantity } from './controls';
import { Look } from './look';

@Component({
  selector: 'an-cart-lines',
  imports: [Look, Price, Quantity, RouterLink],
  template: `
    <ul [class.compact]="compact()">
      @for (l of cart.items(); track l.key) {
        <li>
          <a
            class="pic"
            [routerLink]="['/product', l.slug]"
            [queryParams]="{ colour: l.colour }"
            tabindex="-1"
            aria-hidden="true"
          >
            <an-look [product]="l.product" [colour]="l.colour" sizes="8rem" />
          </a>
          <div class="text">
            <a
              class="name"
              [routerLink]="['/product', l.slug]"
              [queryParams]="{ colour: l.colour }"
              >{{ l.product.name }}</a
            >
            <p class="soft">
              {{ l.tint.name }}, {{ l.size === 'One size' ? 'one size' : 'size ' + l.size }}
            </p>
            <div class="row">
              <an-quantity [value]="l.qty" (changed)="cart.setQty(l.key, $event)" />
              <button type="button" class="link" (click)="remove(l)">
                Remove<span class="visually-hidden"> {{ l.product.name }}</span>
              </button>
            </div>
          </div>
          <an-price class="price" [value]="l.total" />
        </li>
      }
    </ul>
  `,
  styles: `
    li {
      display: grid;
      grid-template-columns: 8rem 1fr auto;
      gap: 0.5rem 1.5rem;
      padding-block: 1.5rem;
      border-bottom: 1px solid var(--line);
    }
    .compact li {
      grid-template-columns: 5.5rem 1fr auto;
      gap: 0.5rem 1rem;
    }
    .compact li:last-child {
      border-bottom: 0;
    }
    .text {
      display: grid;
      align-content: start;
      gap: 0.2rem;
      min-width: 0;
    }
    .text p {
      font-size: var(--small);
    }
    .name {
      text-decoration: none;
      font-weight: 700;
    }
    .name:hover {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem 1.25rem;
      margin-top: 0.75rem;
    }
    .link {
      min-height: 2.75rem;
      font-size: var(--small);
      color: var(--soft);
    }
    @media (width < 30rem) {
      li {
        grid-template-columns: 5.5rem 1fr auto;
        gap: 0.5rem 1rem;
      }
    }
  `,
})
export class CartLines {
  protected readonly cart = inject(Cart);
  private readonly ui = inject(Ui);
  readonly compact = input(false);

  protected remove(l: CartItem) {
    this.cart.remove(l.key);
    this.ui.say(`Removed: ${l.product.name}`);
  }
}

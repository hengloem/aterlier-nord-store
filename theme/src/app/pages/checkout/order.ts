import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../../core/cart';
import { Catalog } from '../../core/catalog';
import { Price } from '../../shared/controls';
import { Look } from '../../shared/look';

@Component({
  selector: 'an-order',
  imports: [DatePipe, Look, Price, RouterLink],
  template: `
    @if (order(); as o) {
      <header class="page-head">
        <h1 class="title-l">Thank you.<br />We are packing it now.</h1>
        <p>
          Order {{ o.id }}, placed on {{ o.date | date: 'd MMMM y' }}.
          @if (o.email) {
            In a live shop the confirmation would go to {{ o.email }}.
          }
        </p>
      </header>
      <div class="wrap">
        <ul>
          @for (l of lines(); track $index) {
            <li>
              <an-look
                [product]="l.product"
                [colour]="l.colour"
                sizes="(width < 40rem) 45vw, 16rem"
              />
              <p>
                <b>{{ l.product.name }}</b>
              </p>
              <p class="soft">{{ l.tint.name }}, {{ l.size }}, quantity {{ l.qty }}</p>
            </li>
          }
        </ul>
        <p class="total">Total <an-price [value]="o.total" /></p>
        <a class="btn" routerLink="/shop">Keep looking</a>
        <a class="btn ghost" routerLink="/account">See your orders</a>
      </div>
    } @else {
      <header class="page-head">
        <h1 class="title-l">We cannot find this order</h1>
        <p>Orders in the demo are kept in the browser that placed them.</p>
        <a class="btn" routerLink="/account">Go to your account</a>
      </header>
    }
  `,
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(45%, 13rem), 1fr));
      gap: 1.5rem;
    }
    an-look {
      margin-bottom: 0.75rem;
    }
    .total {
      display: flex;
      gap: 1rem;
      margin-block: 2rem;
      font-size: 1.35rem;
    }
    .btn {
      margin: 0 0.75rem 0.75rem 0;
    }
    header .btn {
      margin-top: 2rem;
    }
  `,
})
export class Order {
  private readonly cart = inject(Cart);
  private readonly catalog = inject(Catalog);
  readonly id = input.required<string>();
  protected readonly order = computed(() => this.cart.orders().find((o) => o.id === this.id()));
  protected readonly lines = computed(() =>
    (this.order()?.lines ?? []).flatMap((l) => {
      const product = this.catalog.find(l.slug);
      return product ? [{ ...l, product, tint: this.catalog.colour(product, l.colour) }] : [];
    }),
  );
}

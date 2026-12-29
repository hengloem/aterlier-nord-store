import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { Wishlist as Saved } from '../core/ui';
import { ProductCard } from '../shared/product-card';

@Component({
  selector: 'an-wishlist',
  imports: [ProductCard, RouterLink],
  template: `
    <header class="page-head">
      <h1 class="title-l">Saved items</h1>
      <p>
        {{
          products().length
            ? 'Kept in this browser until you change your mind.'
            : 'Tap the heart on any piece to keep it here.'
        }}
      </p>
      @if (!products().length) {
        <a class="btn" routerLink="/shop">Go to the shop</a>
      }
    </header>
    <div class="wrap">
      @if (products().length) {
        <h2 class="visually-hidden">Your pieces</h2>
      }
      <div class="product-grid">
        @for (p of products(); track p.slug) {
          <an-product-card [product]="p" [morph]="true" />
        }
      </div>
    </div>
  `,
  styles: `
    .btn {
      margin-top: 2rem;
    }
  `,
})
export class Wishlist {
  private readonly saved = inject(Saved);
  private readonly catalog = inject(Catalog);
  protected readonly products = computed(() => this.catalog.pick(this.saved.slugs()));
}

import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../core/cart';
import { Product } from '../core/models';
import { Ui, Wishlist } from '../core/ui';
import { Price, Swatches } from './controls';
import { Icon } from './icon';
import { Look } from './look';

@Component({
  selector: 'an-product-card',
  imports: [Icon, Look, Price, RouterLink, Swatches],
  template: `
    <div class="pic">
      <a
        [routerLink]="['/product', product().slug]"
        [queryParams]="colour() === first() ? {} : { colour: colour() }"
        tabindex="-1"
        aria-hidden="true"
        (click)="travel()"
      >
        <an-look
          [product]="product()"
          [colour]="colour()"
          [priority]="priority()"
          [sizes]="sizes()"
          [style.view-transition-name]="
            morph() && ui.travelling() === product().slug ? 'product-picture' : null
          "
        />
      </a>
      @if (product().was) {
        <span class="tag label">Sale</span>
      } @else if (product().isNew) {
        <span class="tag label">New</span>
      }
      <button
        type="button"
        class="save"
        [attr.aria-pressed]="saved()"
        [attr.aria-label]="'Save ' + product().name"
        (click)="save()"
      >
        <an-icon name="heart" [size]="18" [filled]="saved()" />
      </button>
      <div
        class="quick"
        role="group"
        [attr.aria-label]="'Add ' + product().name + ' to cart, choose a size'"
      >
        @for (s of available(); track s) {
          <button type="button" (click)="add(s)">{{ s === 'One size' ? 'Add to cart' : s }}</button>
        }
      </div>
    </div>
    <div class="text">
      <h3>
        <a
          [routerLink]="['/product', product().slug]"
          [queryParams]="colour() === first() ? {} : { colour: colour() }"
          (click)="travel()"
          >{{ product().name }}</a
        >
      </h3>
      <an-price [value]="product().price" [was]="product().was" />
    </div>
    <an-swatches [colours]="product().colours" [(value)]="colour" />
  `,
  styleUrl: './product-card.scss',
})
export class ProductCard {
  private readonly cart = inject(Cart);
  private readonly wishlist = inject(Wishlist);
  protected readonly ui = inject(Ui);

  readonly product = input.required<Product>();
  readonly priority = input(false);
  readonly sizes = input('(width < 40rem) 90vw, 40vw');
  /** Lets the picture travel to the product page. Use it once per product and page. */
  readonly morph = input(false);

  protected readonly first = computed(() => this.product().colours[0].id);
  protected readonly colour = linkedSignal(() => this.first());
  protected readonly saved = computed(() => this.wishlist.has(this.product().slug));
  protected readonly available = computed(() =>
    this.product().sizes.filter((s) => !this.product().soldOut?.includes(s)),
  );

  protected travel() {
    this.ui.travelling.set(this.morph() ? this.product().slug : null);
  }

  protected save() {
    const added = this.wishlist.toggle(this.product().slug);
    this.ui.say(
      added ? `Saved: ${this.product().name}` : `No longer saved: ${this.product().name}`,
    );
  }

  protected add(size: string) {
    this.cart.add({ slug: this.product().slug, colour: this.colour(), size, qty: 1 });
    this.ui.open('cart');
  }
}

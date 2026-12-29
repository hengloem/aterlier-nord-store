import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Cart } from '../core/cart';
import { THEME } from '../core/theme.config';
import { Ui, Wishlist } from '../core/ui';
import { Icon } from '../shared/icon';

@Component({
  selector: 'an-header',
  host: { role: 'banner' },
  imports: [Icon, RouterLink, RouterLinkActive],
  template: `
    <a class="logo" routerLink="/">{{ theme.brand }}</a>
    <nav aria-label="Main">
      @for (l of theme.nav.header; track l.path) {
        <a
          class="label"
          [routerLink]="l.path"
          [queryParams]="l.query"
          routerLinkActive="on"
          ariaCurrentWhenActive="page"
          >{{ l.label }}</a
        >
      }
    </nav>
    <div class="tools">
      <button type="button" class="cart label" (click)="ui.open('cart')">
        Cart<span class="rule" aria-hidden="true"></span
        ><span class="badge">{{ cart.count() }}</span>
        <span class="visually-hidden">{{ cart.count() === 1 ? 'item' : 'items' }}</span>
      </button>
      <a
        class="icon-btn saved"
        routerLink="/wishlist"
        [attr.aria-label]="'Saved items: ' + wishlist.count()"
      >
        <an-icon name="heart" [filled]="wishlist.count() > 0" />
      </a>
      <button type="button" class="icon-btn" aria-label="Search" (click)="ui.open('search')">
        <an-icon name="search" />
      </button>
      <button type="button" class="icon-btn" aria-label="Menu" (click)="ui.open('menu')">
        <an-icon name="menu" [size]="24" />
      </button>
    </div>
  `,
  styleUrl: './header.scss',
})
export class Header {
  protected readonly theme = THEME;
  protected readonly ui = inject(Ui);
  protected readonly cart = inject(Cart);
  protected readonly wishlist = inject(Wishlist);
}

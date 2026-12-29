import { afterNextRender, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { THEME } from './core/theme.config';
import { Preferences, Ui } from './core/ui';
import { CartPanel } from './layout/cart-panel';
import { Footer } from './layout/footer';
import { Header } from './layout/header';
import { MenuPanel } from './layout/menu-panel';
import { Panel } from './layout/panel';
import { SearchPanel } from './layout/search-panel';

@Component({
  selector: 'an-root',
  imports: [CartPanel, Footer, Header, MenuPanel, Panel, RouterOutlet, SearchPanel],
  template: `
    @if (!ready()) {
      <div class="loader" aria-hidden="true">
        <b>{{ brand }}</b>
      </div>
    }
    <a class="skip" href="#main" (click)="skip($event)">Skip to content</a>
    @if (chrome() !== 'none') {
      <an-header />
    }
    <main id="main" tabindex="-1"><router-outlet /></main>
    @if (chrome() === 'full') {
      <an-footer />
    }

    <an-panel label="Menu" [open]="ui.panel() === 'menu'" (closed)="closed('menu')"
      ><an-menu-panel
    /></an-panel>
    <an-panel label="Your cart" [open]="ui.panel() === 'cart'" (closed)="closed('cart')"
      ><an-cart-panel
    /></an-panel>
    <an-panel
      label="Search"
      side="top"
      [open]="ui.panel() === 'search'"
      (closed)="closed('search')"
    >
      <an-search-panel />
    </an-panel>

    <div class="toast" role="status" [class.show]="ui.toast().open">{{ ui.toast().text }}</div>
  `,
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly ui = inject(Ui);
  protected readonly brand = THEME.brand;
  protected readonly ready = signal(false);

  /** Pages choose their surroundings with route data: full, stage (no footer) or none. */
  protected readonly chrome = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => {
        let r = this.route.snapshot;
        while (r.firstChild) r = r.firstChild;
        return (r.data['chrome'] as 'full' | 'stage' | 'none' | undefined) ?? 'full';
      }),
    ),
    { initialValue: 'stage' },
  );

  constructor() {
    // Applies the saved colour scheme.
    inject(Preferences);
    this.router.events
      .pipe(filter((e) => e instanceof NavigationStart))
      .subscribe(() => this.ui.close());
    // The opening curtain leaves by itself (see app.scss); this removes it from the page.
    afterNextRender(() => setTimeout(() => this.ready.set(true), 1600));
  }

  protected closed(panel: 'menu' | 'cart' | 'search') {
    if (this.ui.panel() === panel) this.ui.close();
  }

  protected skip(e: Event) {
    e.preventDefault();
    document.getElementById('main')?.focus();
  }
}

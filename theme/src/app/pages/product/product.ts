import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../../core/cart';
import { Catalog, viewsOf } from '../../core/catalog';
import { Product as ProductModel, View } from '../../core/models';
import { Seo } from '../../core/seo';
import { THEME } from '../../core/theme.config';
import { Preferences, Recent, Ui, Wishlist } from '../../core/ui';
import { Panel } from '../../layout/panel';
import { Price, Quantity, Reveal, Sizes, Stars, Swatches } from '../../shared/controls';
import { Icon } from '../../shared/icon';
import { Look } from '../../shared/look';
import { ProductCard } from '../../shared/product-card';
import { SizeTable } from '../../shared/size-table';
import { NotFound } from '../not-found';
import { Reviews } from './reviews';

@Component({
  selector: 'an-product',
  imports: [
    Icon,
    Look,
    NotFound,
    Panel,
    Price,
    ProductCard,
    Quantity,
    Reveal,
    Reviews,
    RouterLink,
    Sizes,
    SizeTable,
    Stars,
    Swatches,
  ],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class Product {
  private readonly catalog = inject(Catalog);
  private readonly cart = inject(Cart);
  private readonly wishlist = inject(Wishlist);
  private readonly recent = inject(Recent);
  private readonly prefs = inject(Preferences);
  private readonly seo = inject(Seo);
  protected readonly ui = inject(Ui);
  protected readonly season = THEME.season;

  // Bound by the router: /product/:slug?colour=
  readonly slug = input.required<string>();
  readonly colour = input<string>();

  protected readonly product = computed(() => this.catalog.find(this.slug()));
  protected readonly colourId = linkedSignal(() => {
    const p = this.product();
    return p ? this.catalog.colour(p, this.colour()).id : '';
  });
  protected readonly tint = computed(() =>
    this.product()?.colours.find((c) => c.id === this.colourId()),
  );
  protected readonly size = linkedSignal<string | null>(() => {
    const sizes = this.product()?.sizes ?? [];
    return sizes.length === 1 ? sizes[0] : null;
  });
  protected readonly qty = linkedSignal({ source: this.slug, computation: () => 1 });
  protected readonly needSize = linkedSignal({ source: this.size, computation: () => false });

  protected readonly views = computed<{ view: View; index: number }[]>(() => {
    const p = this.product();
    if (!p) return [];
    if (p.photos?.length) return p.photos.map((_, index) => ({ view: 'front' as View, index }));
    return viewsOf(p).map((view, index) => ({ view, index }));
  });
  protected readonly active = linkedSignal({ source: this.slug, computation: () => 0 });
  protected readonly shown = computed(() => this.views()[this.active()] ?? this.views()[0]);
  protected readonly zoom = signal<{ x: number; y: number } | null>(null);
  protected readonly guideOpen = signal(false);

  protected readonly saved = computed(() => this.wishlist.has(this.slug()));
  protected readonly place = computed(() => this.catalog.neighbours(this.product()!));
  protected readonly pairs = computed(() => this.catalog.pick(this.product()?.pairs ?? []));
  protected readonly related = computed(() => this.catalog.related(this.product()!));
  protected readonly freeFrom = computed(() => this.prefs.money(THEME.shipping.freeFrom));
  protected readonly viewLabel: Record<View, string> = {
    front: 'Front',
    back: 'Back',
    detail: 'Close up',
    fabric: 'Fabric',
  };

  constructor() {
    effect(() => {
      const p = this.product();
      if (p) this.describe(p);
    });
    // Browser only: remember what was looked at.
    afterRenderEffect(() => {
      const p = this.product();
      if (p) this.recent.add(p.slug);
    });
  }

  protected add() {
    const size = this.size();
    if (!size) {
      this.needSize.set(true);
      return;
    }
    this.cart.add({ slug: this.slug(), colour: this.colourId(), size, qty: this.qty() });
    this.ui.open('cart');
  }

  protected save() {
    const added = this.wishlist.toggle(this.slug());
    this.ui.say(added ? 'Saved for later' : 'No longer saved');
  }

  protected toggleZoom(e: MouseEvent) {
    if (this.zoom()) return this.zoom.set(null);
    this.pan(e, true);
  }

  protected pan(e: MouseEvent, start = false) {
    if (!start && !this.zoom()) return;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.zoom.set({
      x: ((e.clientX - box.left) / box.width) * 100,
      y: ((e.clientY - box.top) / box.height) * 100,
    });
  }

  protected toLook() {
    document.getElementById('the-look')?.scrollIntoView({ behavior: 'smooth' });
  }

  private describe(p: ProductModel) {
    this.seo.set(
      {
        title: p.name,
        description: p.description,
        image: p.photos?.[0] ?? `images/looks/${p.slug}-${p.colours[0].id}.webp`,
        data: {
          '@type': 'Product',
          name: p.name,
          description: p.description,
          sku: p.slug,
          material: p.material,
          brand: { '@type': 'Brand', name: THEME.brand },
          offers: {
            '@type': 'Offer',
            price: p.price,
            priceCurrency: THEME.currencies[0].code,
            availability: 'https://schema.org/InStock',
          },
        },
      },
      `/product/${p.slug}`,
    );
  }
}

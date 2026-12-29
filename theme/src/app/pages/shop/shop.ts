import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Catalog, COLOUR_FAMILIES, Filters, Sort } from '../../core/catalog';
import { CategoryId } from '../../core/models';
import { Seo } from '../../core/seo';
import { Preferences } from '../../core/ui';
import { Panel } from '../../layout/panel';
import { Crumbs } from '../../shared/controls';
import { Icon } from '../../shared/icon';
import { ProductCard } from '../../shared/product-card';
import { ShopFilters } from './shop-filters';

const PAGE = 12;
const list = (v?: string) => v?.split(',').filter(Boolean) ?? [];

/** All filters live in the address, so every view can be shared and the back button works. */
@Component({
  selector: 'an-shop',
  imports: [Crumbs, Icon, Panel, ProductCard, RouterLink, ShopFilters],
  templateUrl: './shop.html',
  styleUrl: './shop.scss',
})
export class Shop {
  private readonly catalog = inject(Catalog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly prefs = inject(Preferences);
  private readonly seo = inject(Seo);

  // Bound by the router from the path and the query string.
  readonly category = input<string>();
  readonly q = input<string>();
  readonly colour = input<string>();
  readonly size = input<string>();
  readonly max = input<string>();
  readonly sale = input<string>();
  readonly sort = input<string>();

  protected readonly categories = this.catalog.categories;
  protected readonly current = computed(() =>
    this.categories.find((c) => c.id === this.category()),
  );
  protected readonly filters = computed<Filters>(() => ({
    category: this.current()?.id ?? null,
    text: this.q() ?? '',
    colours: list(this.colour()),
    sizes: list(this.size()),
    maxPrice: Number(this.max()) || null,
    sale: this.sale() === '1',
    sort: (this.sort() as Sort) || 'featured',
  }));
  protected readonly results = computed(() => this.catalog.query(this.filters()));
  protected readonly limit = linkedSignal({ source: this.filters, computation: () => PAGE });
  protected readonly shown = computed(() => this.results().slice(0, this.limit()));
  protected readonly columns = signal<'roomy' | 'dense'>('roomy');
  protected readonly filtersOpen = signal(false);

  protected readonly heading = computed(() =>
    this.q() ? `Results for “${this.q()}”` : (this.current()?.name ?? 'All pieces'),
  );
  protected readonly intro = computed(() =>
    this.q()
      ? ''
      : (this.current()?.intro ??
        'The whole season in one place, from the heaviest coat to the last button.'),
  );
  protected readonly trail = computed(() =>
    this.current()
      ? [{ label: 'Shop', path: '/shop' }, { label: this.current()!.name }]
      : [{ label: 'Shop' }],
  );

  /** What is switched on, as removable labels. */
  protected readonly active = computed(
    (): { label: string; params: Record<string, string | null> }[] => {
      const f = this.filters();
      return [
        ...f.colours!.map((id) => ({
          label: COLOUR_FAMILIES.find((c) => c.id === id)?.name ?? id,
          params: { colour: this.without(f.colours!, id) },
        })),
        ...f.sizes!.map((id) => ({
          label: `Size ${id}`,
          params: { size: this.without(f.sizes!, id) },
        })),
        ...(f.maxPrice
          ? [{ label: `Up to ${this.prefs.money(f.maxPrice)}`, params: { max: null } }]
          : []),
        ...(f.sale ? [{ label: 'On sale', params: { sale: null } }] : []),
      ];
    },
  );

  protected readonly sorts: { id: Sort; label: string }[] = [
    { id: 'featured', label: 'Featured' },
    { id: 'newest', label: 'Newest' },
    { id: 'price-asc', label: 'Price, low to high' },
    { id: 'price-desc', label: 'Price, high to low' },
    { id: 'rating', label: 'Best rated' },
  ];

  constructor() {
    effect(() => {
      const c = this.current();
      this.seo.set(
        { title: c?.name ?? 'Shop', description: c?.intro },
        c ? `/shop/${c.id as CategoryId}` : '/shop',
      );
    });
  }

  protected patch(params: Record<string, string | null>) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected reset() {
    this.patch({ colour: null, size: null, max: null, sale: null, q: null });
  }

  private without(all: string[], id: string) {
    return all.filter((x) => x !== id).join(',') || null;
  }
}

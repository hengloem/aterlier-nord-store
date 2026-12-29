import { Component, computed, inject, input, output } from '@angular/core';
import { Catalog, COLOUR_FAMILIES, Filters } from '../../core/catalog';
import { Preferences } from '../../core/ui';

const ORDER = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '34',
  '36',
  '37',
  '38',
  '39',
  '40',
  '41',
  '42',
  '44',
];

@Component({
  selector: 'an-shop-filters',
  template: `
    <fieldset>
      <legend class="label">Colour</legend>
      <div class="colours">
        @for (c of colours; track c.id) {
          <label>
            <input
              type="checkbox"
              [checked]="filters().colours?.includes(c.id)"
              (change)="toggle('colour', filters().colours ?? [], c.id)"
            />
            <i [style.background]="c.hex"></i>{{ c.name }}
          </label>
        }
      </div>
    </fieldset>
    <fieldset>
      <legend class="label">Size</legend>
      <div class="sizes">
        @for (s of sizes(); track s) {
          <label>
            <input
              type="checkbox"
              class="visually-hidden"
              [checked]="filters().sizes?.includes(s)"
              (change)="toggle('size', filters().sizes ?? [], s)"
            />
            <span>{{ s }}</span>
          </label>
        }
      </div>
    </fieldset>
    <fieldset>
      <legend class="label">Price</legend>
      <label>
        <span class="visually-hidden">Highest price</span>
        <input
          type="range"
          [min]="20"
          [max]="top()"
          step="10"
          [value]="filters().maxPrice ?? top()"
          [attr.aria-valuetext]="priceText()"
          (input)="onPrice($any($event.target).valueAsNumber)"
        />
      </label>
      <p class="soft">{{ priceText() }}</p>
    </fieldset>
    <label class="check">
      <input
        type="checkbox"
        [checked]="filters().sale"
        (change)="changed.emit({ sale: filters().sale ? null : '1' })"
      />
      On sale only
    </label>
  `,
  styles: `
    :host {
      display: grid;
      gap: 2rem;
      padding: 0.25rem 0.25rem 1rem;
    }
    legend {
      margin-bottom: 0.75rem;
    }
    .colours label {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-height: 2.25rem;
      cursor: pointer;
    }
    .colours input {
      position: absolute;
      opacity: 0;
    }
    i {
      flex: none;
      width: 0.9rem;
      height: 0.9rem;
      margin: 0.3rem;
      border-radius: 50%;
      box-shadow:
        inset 0 0 0 1px rgb(0 0 0 / 12%),
        0 0 0 3px var(--paper),
        0 0 0 4px transparent;
    }
    .colours label:hover i {
      box-shadow:
        inset 0 0 0 1px rgb(0 0 0 / 12%),
        0 0 0 3px var(--paper),
        0 0 0 4px var(--line);
    }
    .colours input:checked + i {
      box-shadow:
        inset 0 0 0 1px rgb(0 0 0 / 12%),
        0 0 0 3px var(--paper),
        0 0 0 4px var(--ink);
    }
    .colours label:has(:checked) {
      font-weight: 700;
    }
    label:has(input:focus-visible) {
      outline: 2px solid var(--ink);
      outline-offset: 2px;
    }
    .sizes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .sizes label {
      position: relative;
      cursor: pointer;
    }
    .sizes span {
      display: grid;
      place-items: center;
      min-width: 2.6rem;
      height: 2.6rem;
      padding-inline: 0.5rem;
      border: 1px solid var(--line);
      border-radius: 1.3rem;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .sizes label:hover span {
      border-color: var(--ink);
    }
    .sizes input:checked + span {
      background: var(--ink);
      border-color: var(--ink);
      color: var(--paper);
    }
    input[type='range'] {
      width: 100%;
      height: 1.75rem;
      margin: 0;
      accent-color: var(--ink);
      cursor: pointer;
    }
    p {
      font-size: var(--small);
    }
  `,
})
export class ShopFilters {
  private readonly catalog = inject(Catalog);
  private readonly prefs = inject(Preferences);

  readonly filters = input.required<Filters>();
  /** Query parameters to merge into the address. */
  readonly changed = output<Record<string, string | null>>();

  protected readonly colours = COLOUR_FAMILIES;
  /** Sizes that exist in the current category. */
  protected readonly sizes = computed(() => {
    const all = new Set(
      this.catalog.query({ category: this.filters().category }).flatMap((p) => p.sizes),
    );
    return ORDER.filter((s) => all.has(s));
  });
  protected readonly top = computed(
    () => Math.ceil(Math.max(...this.catalog.products().map((p) => p.price)) / 10) * 10,
  );
  protected readonly priceText = computed(() => {
    const max = this.filters().maxPrice;
    return max ? `Up to ${this.prefs.money(max)}` : 'Any price';
  });

  protected toggle(param: string, all: string[], id: string) {
    const next = all.includes(id) ? all.filter((x) => x !== id) : [...all, id];
    this.changed.emit({ [param]: next.join(',') || null });
  }

  protected onPrice(value: number) {
    this.changed.emit({ max: value >= this.top() ? null : String(value) });
  }
}

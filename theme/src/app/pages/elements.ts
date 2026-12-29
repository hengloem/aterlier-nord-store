import { Component, inject, signal } from '@angular/core';
import { Catalog } from '../core/catalog';
import { Panel } from '../layout/panel';
import { Crumbs, Price, Quantity, Sizes, Stars, Swatches } from '../shared/controls';
import { Icon, IconName } from '../shared/icon';
import { Look } from '../shared/look';
import { Newsletter } from '../shared/newsletter';
import { ProductCard } from '../shared/product-card';

/** Every building block of the theme on one page. */
@Component({
  selector: 'an-elements',
  imports: [
    Crumbs,
    Icon,
    Look,
    Newsletter,
    Panel,
    Price,
    ProductCard,
    Quantity,
    Sizes,
    Stars,
    Swatches,
  ],
  template: `
    <header class="page-head">
      <h1 class="title-l">Elements</h1>
      <p>The parts this theme is built from. Copy the markup from src/app/pages/elements.ts.</p>
    </header>
    <div class="wrap">
      <section>
        <h2 class="title-s">Colour</h2>
        <ul class="tokens">
          @for (t of tokens; track t) {
            <li>
              <i [style.background]="'var(--' + t + ')'"></i><code>--{{ t }}</code>
            </li>
          }
        </ul>
      </section>
      <section>
        <h2 class="title-s">Type</h2>
        <div class="stack">
          <p class="title-l">Large title</p>
          <p class="title-m">Medium title</p>
          <p class="title-s">Small title</p>
          <p class="lead">Lead text introduces a page or a section.</p>
          <p>Body text is set in Lato at sixteen pixels with room to breathe.</p>
          <p class="soft">Soft text carries secondary information.</p>
          <p class="label">Label for buttons and short names</p>
        </div>
      </section>
      <section>
        <h2 class="title-s">Buttons and links</h2>
        <div class="row">
          <button type="button" class="btn">Solid</button>
          <button type="button" class="btn ghost">Ghost</button>
          <button type="button" class="btn" disabled>Disabled</button>
          <button type="button" class="link">Text link</button>
          <button type="button" class="btn ghost" (click)="open.set('end')">Side panel</button>
          <button type="button" class="btn ghost" (click)="open.set('center')">Dialog</button>
        </div>
      </section>
      <section>
        <h2 class="title-s">Icons</h2>
        <ul class="icons">
          @for (i of icons; track i) {
            <li>
              <an-icon [name]="i" [size]="26" /><code>{{ i }}</code>
            </li>
          }
        </ul>
      </section>
      <section>
        <h2 class="title-s">Form fields</h2>
        <div class="form-grid">
          <label class="field half"
            ><span>Text field</span><input class="input" placeholder="Placeholder"
          /></label>
          <label class="field half"
            ><span>Select</span
            ><select class="input">
              <option>First choice</option>
              <option>Second choice</option>
            </select></label
          >
          <label class="field half"
            ><span>With an error</span><input class="input" aria-invalid="true" value="hello@" /><em
              >This address looks incomplete</em
            ></label
          >
          <div class="half">
            <label class="check"><input type="checkbox" checked /> Checkbox</label>
            <label class="check"><input type="radio" name="demo" checked /> Radio one</label>
            <label class="check"><input type="radio" name="demo" /> Radio two</label>
          </div>
          <label class="field"><span>Text area</span><textarea class="input"></textarea></label>
        </div>
      </section>
      <section>
        <h2 class="title-s">Shop controls</h2>
        <div class="stack">
          <an-crumbs [trail]="[{ label: 'Shop', path: '/shop' }, { label: 'Current page' }]" />
          <an-swatches [colours]="products[0].colours" [(value)]="colour" />
          <an-sizes [sizes]="['XS', 'S', 'M', 'L', 'XL']" [soldOut]="['XL']" [(value)]="size" />
          <an-quantity [value]="qty()" (changed)="qty.set($event)" />
          <an-stars [value]="4.4" />
          <an-price [value]="49.99" [was]="69.99" />
        </div>
      </section>
      <section>
        <h2 class="title-s">Product pictures</h2>
        <div class="looks">
          <figure>
            <an-look [product]="products[0]" [colour]="colour()" />
            <figcaption>Contained</figcaption>
          </figure>
          <figure>
            <an-look [product]="products[0]" [colour]="colour()" view="back" />
            <figcaption>view="back"</figcaption>
          </figure>
          <figure>
            <an-look [product]="products[0]" [colour]="colour()" view="detail" />
            <figcaption>view="detail"</figcaption>
          </figure>
          <figure>
            <an-look [product]="products[0]" [colour]="colour()" view="fabric" />
            <figcaption>view="fabric"</figcaption>
          </figure>
          <figure class="pop">
            <an-look [product]="products[0]" [colour]="colour()" [pop]="true" />
            <figcaption>[pop]="true"</figcaption>
          </figure>
        </div>
      </section>
      <section>
        <h2 class="title-s">Product card</h2>
        <div class="product-grid">
          @for (p of products; track p.slug) {
            <an-product-card [product]="p" />
          }
        </div>
      </section>
      <section>
        <h2 class="title-s">Newsletter</h2>
        <div class="narrow"><an-newsletter /></div>
      </section>
    </div>
    <an-panel
      label="Example panel"
      [side]="open() === 'center' ? 'center' : 'end'"
      [open]="!!open()"
      (closed)="open.set(null)"
    >
      <p class="inside">
        Any content can go in here. Escape, the cross and a click outside all close it.
      </p>
    </an-panel>
  `,
  styles: `
    section {
      display: grid;
      grid-template-columns: 11rem minmax(0, 1fr);
      gap: 1.5rem 3rem;
      padding-block: 2.5rem;
      border-top: 1px solid var(--line);
    }
    .stack {
      display: grid;
      justify-items: start;
      gap: 1.25rem;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem;
    }
    .tokens,
    .icons {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
      gap: 1.25rem;
    }
    .tokens i {
      display: block;
      height: 5rem;
      margin-bottom: 0.5rem;
      border: 1px solid var(--line);
    }
    .icons li {
      display: grid;
      gap: 0.5rem;
    }
    code,
    figcaption {
      font-size: 0.8rem;
      color: var(--soft);
    }
    .looks {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
      gap: 1.5rem;
    }
    figcaption {
      margin-top: 0.5rem;
    }
    .pop {
      padding-top: 5.5rem;
    }
    .narrow {
      max-width: 27rem;
    }
    .inside {
      padding: 0 2.25rem 2rem;
    }
    @media (width < 48rem) {
      section {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class Elements {
  protected readonly tokens = ['paper', 'panel', 'well', 'ink', 'soft', 'line', 'rust', 'moss'];
  protected readonly icons: IconName[] = [
    'search',
    'menu',
    'close',
    'heart',
    'share',
    'back',
    'next',
    'plus',
    'minus',
    'check',
    'user',
    'filter',
    'sun',
    'moon',
    'auto',
  ];
  protected readonly products = inject(Catalog).pick([
    'rib-knit-dress',
    'camel-wool-jacket',
    'chelsea-boots',
  ]);
  protected readonly colour = signal('rust');
  protected readonly size = signal<string | null>('M');
  protected readonly qty = signal(1);
  protected readonly open = signal<'end' | 'center' | null>(null);
}

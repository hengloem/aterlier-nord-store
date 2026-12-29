import { Component, computed, input } from '@angular/core';
import { pictures } from '../core/catalog';
import { Product, View } from '../core/models';

/**
 * A product picture in two layers: a backdrop and a cut-out in front of it.
 *
 * With `pop` the cut-out rises out of the top of its frame. A parent can set
 * `--shift` (-1 to 1) to slide the layers against each other.
 * Products with `photos` show those photographs instead.
 */
@Component({
  selector: 'an-look',
  template: `
    <span class="frame">
      @if (photo(); as src) {
        <img
          [src]="src"
          [alt]="alt()"
          [attr.loading]="loading()"
          [attr.fetchpriority]="priority() ? 'high' : null"
          decoding="async"
        />
      } @else if (view() === 'fabric') {
        <img
          [src]="fabric()"
          [alt]="alt()"
          [attr.loading]="loading()"
          decoding="async"
          width="700"
          height="700"
        />
      } @else {
        <img
          class="backdrop"
          alt=""
          [attr.srcset]="set(backdrop(), 500, 1000)"
          [attr.sizes]="sizes()"
          [src]="backdrop() + '-sm.webp'"
          [attr.loading]="loading()"
          decoding="async"
          width="1000"
          height="1250"
        />
      }
    </span>
    @if (!photo() && view() !== 'fabric') {
      <span class="figure">
        <img
          [attr.srcset]="set(cutout(), 440, 800)"
          [attr.sizes]="sizes()"
          [src]="cutout() + '-sm.webp'"
          [alt]="alt()"
          [attr.loading]="loading()"
          [attr.fetchpriority]="priority() ? 'high' : null"
          decoding="async"
          width="800"
          [attr.height]="product().framing === 'object' ? 1000 : 1400"
        />
      </span>
    }
  `,
  styleUrl: './look.scss',
  host: {
    '[attr.data-framing]': 'product().framing',
    '[attr.data-view]': 'view()',
    '[class.pop]': 'pop()',
  },
})
export class Look {
  readonly product = input.required<Product>();
  readonly colour = input<string>();
  readonly view = input<View>('front');
  readonly pop = input(false);
  readonly priority = input(false);
  /** Same meaning as the img attribute. */
  readonly sizes = input('(width < 40rem) 50vw, 25vw');
  /** Index into product.photos, when the product uses photographs. */
  readonly index = input(0);

  private readonly tint = computed(
    () => this.product().colours.find((c) => c.id === this.colour()) ?? this.product().colours[0],
  );
  protected readonly loading = computed(() => (this.priority() ? 'eager' : 'lazy'));
  protected readonly photo = computed(() => this.product().photos?.[this.index()]);
  protected readonly backdrop = computed(() => pictures.backdrop(this.product()));
  protected readonly cutout = computed(() =>
    pictures.cutout(this.product(), this.tint().id, this.view()),
  );
  protected readonly fabric = computed(() => pictures.fabric(this.product(), this.tint().id));
  protected readonly alt = computed(() => {
    const what = `${this.product().name} in ${this.tint().name.toLowerCase()}`;
    return {
      front: what,
      back: `${what}, seen from behind`,
      detail: `${what}, close up`,
      fabric: `Fabric of the ${what}`,
    }[this.view()];
  });

  protected set(base: string, small: number, large: number) {
    return `${base}-sm.webp ${small}w, ${base}.webp ${large}w`;
  }
}

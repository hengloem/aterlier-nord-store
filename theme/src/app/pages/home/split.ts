import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../../core/catalog';
import { Ui } from '../../core/ui';
import { Price } from '../../shared/controls';
import { Look } from '../../shared/look';

/** One product per screen, picture and words changing sides. */
@Component({
  selector: 'an-split',
  imports: [Look, Price, RouterLink],
  template: `
    <h1 class="visually-hidden">New season, one look at a time</h1>
    <div #scroller class="scroller" tabindex="0" role="region" aria-label="Looks">
      @for (p of looks; track p.slug; let i = $index) {
        <section [attr.aria-label]="p.name" [class.flip]="$odd">
          <a
            class="pic"
            [routerLink]="['/product', p.slug]"
            tabindex="-1"
            aria-hidden="true"
            (click)="ui.travelling.set(p.slug)"
          >
            <an-look
              [product]="p"
              [priority]="i === 0"
              sizes="(width < 48rem) 100vw, 60vw"
              [style.view-transition-name]="ui.travelling() === p.slug ? 'product-picture' : null"
            />
          </a>
          <div class="words">
            <h2 class="title-l">{{ p.name }}</h2>
            <p class="lead soft">{{ p.description }}</p>
            <p class="buy">
              <an-price [value]="p.price" [was]="p.was" /><a
                class="btn"
                [routerLink]="['/product', p.slug]"
                (click)="ui.travelling.set(p.slug)"
                >Look closer</a
              >
            </p>
          </div>
        </section>
      }
    </div>
    <nav aria-label="Jump to a look">
      @for (p of looks; track p.slug; let i = $index) {
        <button
          type="button"
          [attr.aria-label]="p.name"
          [attr.aria-current]="i === current()"
          (click)="jump(i)"
        ></button>
      }
    </nav>
  `,
  styleUrl: './split.scss',
})
export class Split {
  protected readonly looks = inject(Catalog).pick([
    'rib-knit-dress',
    'quilted-liner-jacket',
    'botanical-midi-dress',
    'cable-knit-jumper',
    'satin-slip-skirt',
    'leather-bucket-bag',
  ]);
  protected readonly ui = inject(Ui);
  protected readonly current = signal(0);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const root = this.scroller().nativeElement;
      const sections = Array.from(root.children);
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            e.target.classList.toggle('in', e.isIntersecting);
            if (e.isIntersecting) this.current.set(sections.indexOf(e.target));
          }
        },
        { root, threshold: 0.55 },
      );
      sections.forEach((s) => io.observe(s));
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected jump(i: number) {
    this.scroller().nativeElement.children[i].scrollIntoView({ behavior: 'smooth' });
  }
}

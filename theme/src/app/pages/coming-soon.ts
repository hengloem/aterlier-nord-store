import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { THEME } from '../core/theme.config';
import { Look } from '../shared/look';
import { Newsletter } from '../shared/newsletter';

/** Stands alone, without header and footer. */
@Component({
  selector: 'an-coming-soon',
  imports: [Look, Newsletter, RouterLink],
  template: `
    <div class="words">
      <a class="logo" routerLink="/">{{ theme.brand }}</a>
      <div>
        <h1 class="title-l">We open with the first frost</h1>
        <p class="lead soft">
          Leave your address and we will write once, on the day the shop opens.
        </p>
        <an-newsletter />
      </div>
      <p class="soft">{{ theme.contact.email }}</p>
    </div>
    <an-look [product]="look" [priority]="true" sizes="(width < 48rem) 100vw, 60vw" />
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 1fr 1fr;
      min-height: 100dvh;
    }
    .words {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 3rem;
      padding: 2rem var(--gutter);
    }
    .words > div {
      display: grid;
      gap: 1.5rem;
      max-width: 32rem;
    }
    .logo {
      font-size: 1.2rem;
      font-weight: 900;
      letter-spacing: var(--track);
      text-transform: uppercase;
      text-decoration: none;
    }
    an-look {
      height: 100%;
      aspect-ratio: auto;
    }
    @media (width < 48rem) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
      an-look {
        order: -1;
        height: 52dvh;
      }
    }
  `,
})
export class ComingSoon {
  protected readonly theme = THEME;
  protected readonly look = inject(Catalog).find('belted-wrap-coat')!;
}

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { Look } from '../shared/look';

@Component({
  selector: 'an-not-found',
  imports: [Look, RouterLink],
  template: `
    <div class="wrap">
      <an-look
        [product]="look"
        view="back"
        [pop]="true"
        [priority]="true"
        sizes="(width < 48rem) 70vw, 26rem"
      />
      <div>
        <h1 class="title-l">This page has walked off</h1>
        <p class="lead soft">
          The address may be old or have a typo in it. The coats are still where you left them.
        </p>
        <p>
          <a class="btn" routerLink="/shop">Go to the shop</a>
          <a class="btn ghost" routerLink="/">Back to the start</a>
        </p>
      </div>
    </div>
  `,
  styles: `
    .wrap {
      display: grid;
      grid-template-columns: minmax(12rem, 24rem) minmax(0, 34rem);
      justify-content: center;
      align-items: center;
      gap: 2.5rem clamp(2rem, 8vw, 9rem);
      padding-top: clamp(9rem, 15vw, 13rem);
    }
    .wrap > div {
      display: grid;
      gap: 1.5rem;
    }
    .btn {
      margin: 0 0.5rem 0.5rem 0;
    }
    @media (width < 48rem) {
      .wrap {
        grid-template-columns: minmax(0, 1fr);
      }
      an-look {
        width: 70%;
      }
    }
  `,
})
export class NotFound {
  protected readonly look =
    inject(Catalog).find('wool-blend-coat') ?? inject(Catalog).products()[0];
}

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { THEME } from '../core/theme.config';
import { Reveal } from '../shared/controls';
import { Look } from '../shared/look';

@Component({
  selector: 'an-about',
  imports: [Look, Reveal, RouterLink],
  template: `
    <header class="wrap">
      <h1 class="title-l">Clothes for a long winter</h1>
      <div class="pair">
        <an-look
          [product]="looks[0]"
          [pop]="true"
          [priority]="true"
          sizes="(width < 48rem) 45vw, 24rem"
        />
        <an-look
          [product]="looks[1]"
          [pop]="true"
          [priority]="true"
          sizes="(width < 48rem) 45vw, 24rem"
        />
      </div>
      <p class="lead">
        {{ brand }} is a small studio by the water. We design around one question: will you still
        want to wear this in five years?
      </p>
    </header>

    <img
      class="wide"
      src="images/editorial/fjord.webp"
      srcset="images/editorial/fjord-sm.webp 800w, images/editorial/fjord.webp 1600w"
      sizes="100vw"
      alt="Layered hills fading into mist above still water"
      width="1600"
      height="1200"
    />

    <section class="wrap section" aria-labelledby="how">
      <h2 id="how" class="title-m">From the hillside to the hanger</h2>
      <ol>
        @for (s of steps; track s.title; let i = $index) {
          <li anReveal>
            <img
              [src]="'images/editorial/' + s.image + '.webp'"
              [alt]="s.alt"
              loading="lazy"
              width="1600"
              height="1200"
            />
            <div>
              <span class="n" aria-hidden="true">{{ i + 1 }}</span>
              <h3 class="title-s">{{ s.title }}</h3>
              <p class="soft">{{ s.text }}</p>
            </div>
          </li>
        }
      </ol>
    </section>

    <section class="promise wrap" anReveal>
      <h2 class="title-m">What you can hold us to</h2>
      <dl>
        @for (p of promises; track p.title) {
          <div>
            <dt>{{ p.title }}</dt>
            <dd class="soft">{{ p.text }}</dd>
          </div>
        }
      </dl>
      <p><a class="btn" routerLink="/contact">Visit us</a></p>
    </section>
  `,
  styles: `
    header {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 2rem clamp(2rem, 6vw, 7rem);
      padding-block: clamp(2.5rem, 6vw, 6rem) clamp(4rem, 8vw, 8rem);
    }
    h1 {
      align-self: end;
    }
    header .lead {
      max-width: 30rem;
    }
    .pair {
      grid-row: span 2;
      align-items: start;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: clamp(1.5rem, 3vw, 3.5rem);
      padding-top: 8rem;
    }
    .pair an-look:last-child {
      margin-top: 4.5rem;
    }
    .wide {
      width: 100%;
      height: clamp(18rem, 70dvh, 46rem);
      object-fit: cover;
      object-position: 50% 60%;
    }
    ol {
      display: grid;
      gap: clamp(2.5rem, 6vw, 6rem);
      margin-top: clamp(2rem, 5vw, 4rem);
    }
    li {
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      gap: 1.25rem clamp(2rem, 7vw, 8rem);
    }
    li:nth-child(even) img {
      order: 1;
    }
    li img {
      width: 100%;
      height: auto;
    }
    li div {
      display: grid;
      gap: 0.75rem;
      max-width: 27rem;
    }
    .n {
      font-size: 3.5rem;
      font-weight: 300;
      line-height: 1;
    }
    .promise {
      display: grid;
      gap: 2.5rem;
    }
    dl {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
      gap: 2rem clamp(1.5rem, 3vw, 3rem);
    }
    dl div {
      padding-top: 1.25rem;
      border-top: 1px solid var(--ink);
    }
    dt {
      margin-bottom: 0.4rem;
      font-weight: 700;
    }
    @media (width < 48rem) {
      header,
      li {
        grid-template-columns: minmax(0, 1fr);
      }
      .pair {
        grid-row: auto;
        padding-top: 5rem;
      }
      li:nth-child(even) img {
        order: 0;
      }
    }
  `,
})
export class About {
  protected readonly brand = THEME.brand;
  protected readonly looks = inject(Catalog).pick(['longline-cardigan', 'check-overshirt']);
  protected readonly steps = [
    {
      title: 'We choose the yarn first',
      text: 'Before a single sketch we decide on the wool. Its weight tells us whether it wants to be a coat, a jumper or a scarf.',
      image: 'yarn',
      alt: 'Balls of yarn in rust, moss, cream and navy',
    },
    {
      title: 'We argue about cloth',
      text: 'Every fabric is pinned to one board. If two of them do not get along, one goes. The palette is whatever survives.',
      image: 'swatches',
      alt: 'Eight fabric swatches pinned to a board',
    },
    {
      title: 'We cut in daylight',
      text: 'Colour lies under lamps. The cutting table stands by the window, and work on it starts when the sun does.',
      image: 'studio',
      alt: 'Rolls of cloth leaning on a wall in window light',
    },
  ];
  protected readonly promises = [
    {
      title: 'Small runs',
      text: 'We make what we expect to sell and repeat only what you ask for again.',
    },
    {
      title: 'Repairs',
      text: 'We replace buttons and close small holes in anything that carries our label.',
    },
    {
      title: 'Plain labels',
      text: 'Every product page lists what it is made of and how to look after it.',
    },
  ];
}

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { THEME } from '../core/theme.config';
import { Preferences } from '../core/ui';
import { Newsletter } from '../shared/newsletter';

@Component({
  selector: 'an-footer',
  host: { role: 'contentinfo' },
  imports: [Newsletter, RouterLink],
  template: `
    <div class="top">
      <section class="news" aria-labelledby="news-title">
        <h2 id="news-title" class="title-m">Letters from the atelier</h2>
        <p class="soft">New pieces, care tips and the occasional leaf. Twice a month.</p>
        <an-newsletter />
      </section>
      @for (group of theme.nav.footer; track group.title) {
        <nav [attr.aria-label]="group.title">
          <h2 class="label">{{ group.title }}</h2>
          <ul>
            @for (l of group.links; track l.label) {
              <li>
                <a [routerLink]="l.path">{{ l.label }}</a>
              </li>
            }
          </ul>
        </nav>
      }
    </div>
    <p class="mark" aria-hidden="true" [attr.data-brand]="theme.brand"></p>
    <div class="base soft">
      <p>© {{ theme.season.year }} {{ theme.brand }}</p>
      <ul>
        @for (s of theme.social; track s.label) {
          <li>
            <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a>
          </li>
        }
      </ul>
      <ul>
        <li><a routerLink="/privacy">Privacy</a></li>
        <li><a routerLink="/terms">Terms</a></li>
      </ul>
      <label>
        <span class="visually-hidden">Currency</span>
        <select
          [value]="prefs.currencyCode()"
          (change)="prefs.currencyCode.set($any($event.target).value)"
        >
          @for (c of theme.currencies; track c.code) {
            <option [value]="c.code">{{ c.code }}</option>
          }
        </select>
      </label>
    </div>
  `,
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly theme = THEME;
  protected readonly prefs = inject(Preferences);
}

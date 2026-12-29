import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { THEME } from '../core/theme.config';
import { ColourScheme, Preferences, Ui, Wishlist } from '../core/ui';
import { Icon, IconName } from '../shared/icon';

@Component({
  selector: 'an-menu-panel',
  imports: [Icon, RouterLink],
  template: `
    <nav aria-label="Shop">
      <ul class="big">
        @for (l of theme.nav.menu; track l.label) {
          <li>
            <a [routerLink]="l.path" [queryParams]="l.query">{{ l.label }}</a>
          </li>
        }
      </ul>
      <ul class="small">
        @for (l of theme.nav.header.slice(1); track l.path) {
          <li>
            <a [routerLink]="l.path">{{ l.label }}</a>
          </li>
        }
        <li>
          <a routerLink="/wishlist">Saved items ({{ wishlist.count() }})</a>
        </li>
        <li><a routerLink="/account">Account</a></li>
        <li><a routerLink="/contact">Contact and stores</a></li>
      </ul>
    </nav>
    <div class="prefs">
      <label class="field">
        <span>Currency</span>
        <select
          class="input"
          [value]="prefs.currencyCode()"
          (change)="prefs.currencyCode.set($any($event.target).value)"
        >
          @for (c of theme.currencies; track c.code) {
            <option [value]="c.code">{{ c.code }}</option>
          }
        </select>
      </label>
      <fieldset>
        <legend>Display</legend>
        @for (s of schemes; track s.id) {
          <button
            type="button"
            class="icon-btn"
            [attr.aria-pressed]="prefs.scheme() === s.id"
            [attr.aria-label]="s.label"
            [title]="s.label"
            (click)="prefs.scheme.set(s.id)"
          >
            <an-icon [name]="s.icon" />
          </button>
        }
      </fieldset>
    </div>
  `,
  styles: `
    :host {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2rem;
      padding: 0.5rem clamp(1.25rem, 4vw, 2.25rem) 2rem;
    }
    a {
      text-decoration: none;
    }
    .big a {
      display: block;
      padding-block: 0.35rem;
      font-size: clamp(1.45rem, 3.6dvh, 1.9rem);
      font-weight: 300;
      line-height: 1.3;
      transition: translate 0.4s var(--ease);
    }
    .big a:hover {
      translate: 0.6rem 0;
    }
    .small {
      display: grid;
      grid-template-columns: 1fr 1fr;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--line);
    }
    .small a {
      display: block;
      padding-block: 0.45rem;
    }
    .small a:hover {
      text-decoration: underline;
      text-underline-offset: 0.3em;
    }
    .prefs {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 2rem;
      align-items: end;
    }
    fieldset {
      display: flex;
    }
    legend {
      font-size: var(--small);
      color: var(--soft);
    }
    fieldset button {
      border-bottom: 1px solid var(--line);
    }
    fieldset button[aria-pressed='true'] {
      border-color: var(--ink);
      box-shadow: inset 0 -1px var(--ink);
    }
  `,
})
export class MenuPanel {
  protected readonly theme = THEME;
  protected readonly ui = inject(Ui);
  protected readonly prefs = inject(Preferences);
  protected readonly wishlist = inject(Wishlist);
  protected readonly schemes: { id: ColourScheme; label: string; icon: IconName }[] = [
    { id: 'light', label: 'Light', icon: 'sun' },
    { id: 'dark', label: 'Dark', icon: 'moon' },
    { id: 'auto', label: 'Same as device', icon: 'auto' },
  ];
}

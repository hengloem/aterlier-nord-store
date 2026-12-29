import { DOCUMENT, inject, Injectable, Service } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { THEME } from './theme.config';

export interface PageInfo {
  title: string;
  description?: string;
  image?: string;
  /** schema.org data for search engines. */
  data?: Record<string, unknown>;
}

@Service()
export class Seo {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  set(
    { title, description = THEME.tagline, image = 'images/share.jpg', data }: PageInfo,
    path?: string,
  ) {
    const full = title === THEME.brand ? title : `${title} – ${THEME.brand}`;
    const url = THEME.siteUrl + (path ?? this.doc.location.pathname);
    this.title.setTitle(full);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: full });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: `${THEME.siteUrl}/${image}` });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.link(url);
    this.structured(data);
  }

  private link(href: string) {
    let el = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!el) {
      el = this.doc.createElement('link');
      el.rel = 'canonical';
      this.doc.head.appendChild(el);
    }
    el.href = href;
  }

  private structured(data?: Record<string, unknown>) {
    this.doc.getElementById('page-data')?.remove();
    if (!data) return;
    const el = this.doc.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'page-data';
    // "<" is escaped so product copy can never close the script element.
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(
      /</g,
      '\\u003c',
    );
    this.doc.head.appendChild(el);
  }
}

/** Sets title and meta tags from the route. Pages with live data call Seo themselves. */
@Injectable()
export class PageTitles extends TitleStrategy {
  private readonly seo = inject(Seo);

  override updateTitle(state: RouterStateSnapshot) {
    const title = this.buildTitle(state);
    if (!title) return;
    let route = state.root;
    while (route.firstChild) route = route.firstChild;
    this.seo.set({ title, description: route.data['description'] }, state.url.split(/[?#]/)[0]);
  }
}

import { RenderMode, ServerRoute } from '@angular/ssr';
import { ARTICLES } from './core/data/journal';
import { CATEGORIES, COLLECTIONS, PRODUCTS } from './core/data/products';

/** Everything that can be known at build time becomes a plain HTML file. */
export const serverRoutes: ServerRoute[] = [
  {
    path: 'product/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => PRODUCTS.map(({ slug }) => ({ slug })),
  },
  {
    path: 'shop/:category',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => CATEGORIES.map(({ id }) => ({ category: id })),
  },
  {
    path: 'collections/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => COLLECTIONS.map(({ slug }) => ({ slug })),
  },
  {
    path: 'journal/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ARTICLES.map(({ slug }) => ({ slug })),
  },
  // Orders live in the visitor's browser.
  { path: 'order/:id', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];

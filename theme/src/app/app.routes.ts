import { Routes } from '@angular/router';
import { THEME } from './core/theme.config';

/**
 * `data.chrome` decides what surrounds a page:
 * full (default) header and footer, stage header only, none neither.
 *
 * To start with another homepage, change the component of the first route.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: THEME.brand,
    data: { chrome: 'stage' },
    loadComponent: () => import('./pages/home/lookbook').then((m) => m.Lookbook),
  },
  {
    path: 'home/editorial',
    title: 'New season',
    loadComponent: () => import('./pages/home/editorial').then((m) => m.Editorial),
  },
  {
    path: 'home/split',
    title: 'One look at a time',
    data: { chrome: 'stage' },
    loadComponent: () => import('./pages/home/split').then((m) => m.Split),
  },

  { path: 'shop', loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop) },
  { path: 'shop/:category', loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop) },
  {
    path: 'product/:slug',
    loadComponent: () => import('./pages/product/product').then((m) => m.Product),
  },
  {
    path: 'collections',
    title: 'Collections',
    loadComponent: () => import('./pages/collections').then((m) => m.Collections),
  },
  {
    path: 'collections/:slug',
    loadComponent: () => import('./pages/collections').then((m) => m.CollectionPage),
  },
  {
    path: 'wishlist',
    title: 'Saved items',
    loadComponent: () => import('./pages/wishlist').then((m) => m.Wishlist),
  },

  {
    path: 'cart',
    title: 'Your cart',
    loadComponent: () => import('./pages/checkout/cart-page').then((m) => m.CartPage),
  },
  {
    path: 'checkout',
    title: 'Check out',
    loadComponent: () => import('./pages/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'order/:id',
    title: 'Your order',
    loadComponent: () => import('./pages/checkout/order').then((m) => m.Order),
  },

  {
    path: 'account',
    title: 'Your account',
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
  },
  {
    path: 'account/sign-in',
    title: 'Sign in',
    loadComponent: () => import('./pages/account/sign-in').then((m) => m.SignIn),
  },

  {
    path: 'journal',
    title: 'Journal',
    data: { description: 'Notes on wearing, making and looking after clothes.' },
    loadComponent: () => import('./pages/journal').then((m) => m.Journal),
  },
  {
    path: 'journal/:slug',
    loadComponent: () => import('./pages/journal').then((m) => m.ArticlePage),
  },

  {
    path: 'about',
    title: 'About',
    loadComponent: () => import('./pages/about').then((m) => m.About),
  },
  {
    path: 'contact',
    title: 'Contact',
    loadComponent: () => import('./pages/help').then((m) => m.Contact),
  },
  {
    path: 'faq',
    title: 'Questions',
    loadComponent: () => import('./pages/help').then((m) => m.Faq),
  },
  {
    path: 'size-guide',
    title: 'Size guide',
    loadComponent: () => import('./pages/help').then((m) => m.SizeGuide),
  },
  {
    path: 'delivery-returns',
    title: 'Delivery and returns',
    data: { text: 'delivery-returns' },
    loadComponent: () => import('./pages/help').then((m) => m.TextPage),
  },
  {
    path: 'privacy',
    title: 'Privacy',
    data: { text: 'privacy' },
    loadComponent: () => import('./pages/help').then((m) => m.TextPage),
  },
  {
    path: 'terms',
    title: 'Terms of sale',
    data: { text: 'terms' },
    loadComponent: () => import('./pages/help').then((m) => m.TextPage),
  },

  {
    path: 'elements',
    title: 'Elements',
    loadComponent: () => import('./pages/elements').then((m) => m.Elements),
  },
  {
    path: 'coming-soon',
    title: 'Coming soon',
    data: { chrome: 'none' },
    loadComponent: () => import('./pages/coming-soon').then((m) => m.ComingSoon),
  },
  {
    path: '404',
    title: 'Page not found',
    loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
  },
];

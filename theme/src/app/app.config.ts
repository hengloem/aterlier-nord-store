import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { PageTitles } from './core/seo';

const pathOf = (r: ActivatedRouteSnapshot): string =>
  r.firstChild ? pathOf(r.firstChild) : r.pathFromRoot.flatMap((x) => x.url).join('/');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay()),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          // Changing a filter stays on the same page: no animation.
          if (pathOf(from.root) === pathOf(to.root)) transition.skipTransition();
        },
      }),
    ),
    { provide: TitleStrategy, useClass: PageTitles },
  ],
};

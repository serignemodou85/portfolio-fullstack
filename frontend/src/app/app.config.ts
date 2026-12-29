// src/app/app.config.ts
import { ApplicationConfig, isDevMode, provideZoneChangeDetection, provideAppInitializer, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';
import { AuthService } from './core/services/auth';
import { catchError, switchMap, of } from 'rxjs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Haut de page sur une nouvelle navigation, position restaurée sur "retour" :
    // sans ça, un clic dans le footer ouvre la page suivante déjà scrollée en bas.
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      // Fondu natif entre les pages (ignoré par les navigateurs qui ne le supportent pas).
      withViewTransitions()
    ),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, errorInterceptor])),
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
      if (!isBrowser) return of(undefined);
      return auth.refreshToken().pipe(
        switchMap(() => auth.fetchCurrentUser()),
        catchError(() => of(undefined))
      );
    }),
    // PWA (build de production uniquement). Enregistré une fois l'app stable
    // pour ne pas concurrencer le premier affichage.
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};

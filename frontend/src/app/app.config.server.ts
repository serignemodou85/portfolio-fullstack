import { ApplicationConfig, ErrorHandler } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideServerRendering as provideServerPlatform } from '@angular/platform-server';
import { provideServerRendering, RenderMode, withRoutes } from '@angular/ssr';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';
import { MonitoringErrorHandler } from './core/monitoring/sentry';

export const config: ApplicationConfig = {
  providers: [
    { provide: ErrorHandler, useClass: MonitoringErrorHandler },
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideServerPlatform(),
    provideServerRendering(
      withRoutes([
        { path: '', renderMode: RenderMode.Prerender },
        { path: 'projects', renderMode: RenderMode.Prerender },
        { path: 'experience', renderMode: RenderMode.Prerender },
        { path: 'skills', renderMode: RenderMode.Prerender },
        { path: 'blog', renderMode: RenderMode.Prerender },
        { path: 'contact', renderMode: RenderMode.Prerender },
        { path: '**', renderMode: RenderMode.Client },
      ])
    ),
  ]
};

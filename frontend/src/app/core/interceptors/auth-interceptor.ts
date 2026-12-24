import { HttpInterceptorFn, HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../services/auth';
import { catchError, switchMap, throwError } from 'rxjs';

function isPublicReadRequest(url: string, method: string): boolean {
  if (method !== 'GET') return false;
  return (
    url.includes('/api/projects') ||
    url.includes('/api/experiences') ||
    url.includes('/api/skills') ||
    url.includes('/api/skill-categories') ||
    url.includes('/api/blog/articles') ||
    url.includes('/api/blog/categories') ||
    url.includes('/api/blog/tags') ||
    url.includes('/api/users/public_profile')
  );
}

function addAuth(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  if (!token) return req;
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}

// Endpoints d'auth "anonymes" : ils transportent le cookie de refresh et un 401 y est
// une réponse normale (mauvais mot de passe, session expirée), pas un signal de refresh.
// Les endpoints de gestion 2FA (/auth/2fa/setup|enable|disable) restent authentifiés normalement.
const SESSION_ENDPOINT = /\/auth\/(login|refresh|logout|2fa\/verify|password-reset)\//;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  const isAuthEndpoint = SESSION_ENDPOINT.test(req.url);
  const publicRead = isPublicReadRequest(req.url, req.method);

  let outgoing = isAuthEndpoint ? req.clone({ withCredentials: true }) : req;
  if (!publicRead) {
    outgoing = addAuth(outgoing, authService.getAccessToken());
  }

  const redirectToLogin = () => {
    if (!isBrowser) return;
    const current = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/admin/login?returnUrl=${encodeURIComponent(current)}`);
  };

  return next(outgoing).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint && !publicRead) {
        return authService.refreshToken().pipe(
          switchMap(() => next(addAuth(outgoing, authService.getAccessToken()))),
          catchError((refreshError: HttpErrorResponse) => {
            if (refreshError?.status === 401 || refreshError?.status === 403) {
              authService.logout();
              redirectToLogin();
            }
            return throwError(() => refreshError);
          })
        );
      }
      return throwError(() => error);
    })
  );
};

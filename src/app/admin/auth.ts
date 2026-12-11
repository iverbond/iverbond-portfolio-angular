import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, firstValueFrom, map, of, tap, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly email = signal<string | null>(null);

  me() {
    return this.http.get<{ email: string }>('/api/auth/me').pipe(
      tap((u) => this.email.set(u.email)),
      map(() => true),
      catchError(() => of(false)),
    );
  }

  login(email: string, password: string) {
    return firstValueFrom(
      this.http.post<{ email: string }>('/api/auth/login', { email, password }).pipe(tap((u) => this.email.set(u.email))),
    );
  }

  async logout() {
    await firstValueFrom(this.http.post('/api/auth/logout', {})).catch(() => {});
    this.email.set(null);
  }
}

/** Bloque /admin tant que la session n'est pas valide. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.me().pipe(map((ok) => ok || router.createUrlTree(['/admin/login'])));
};

/** Session expirée pendant l'utilisation : retour à la connexion. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isAuthCall = req.url.startsWith('/api/auth/');
      if (err.status === 401 && req.url.startsWith('/api/admin') && !isAuthCall) {
        router.navigate(['/admin/login']);
      }
      return throwError(() => err);
    }),
  );
};

/** Message d'erreur lisible depuis une réponse de l'API. */
export function apiError(e: unknown): string {
  const err = e as HttpErrorResponse;
  return err?.error?.error ?? (err?.status === 0 ? 'Serveur injoignable' : 'Une erreur est survenue');
}

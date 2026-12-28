import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../service/auth.service';

const PUBLIC_URLS = ['/api/login', '/api/register'];

/** Runs around every HTTP call: adds the token, and handles an expired session. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (PUBLIC_URLS.includes(request.url)) {
    return next(request);
  }

  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();
  const authorized = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/login'], { state: { message: 'Your session has expired, please log in again.' } });
      }
      return throwError(() => error);
    })
  );
};

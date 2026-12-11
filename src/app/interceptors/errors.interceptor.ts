import {
  HttpErrorResponse,
  HttpHandlerFn,
  HttpRequest,
  HttpStatusCode,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { ApiError } from '../../contexts/shared/domain/errors/api.error';
import { AuthService } from '../services/auth/auth.service';
import { ToastService } from '../services/toast/toast.service';

export function errorsInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  const isLoginRequest = req.url.includes('/auth/login');
  const isRefreshRequest = req.url.includes('/auth/refresh');

  // Every failure ends here exactly once: translate, show a toast, rethrow
  const reportError = (error: unknown) => {
    const apiError = toApiError(error);
    toastService.error(apiError.message);
    return throwError(() => apiError);
  };

  return next(req).pipe(
    catchError((error: unknown) => {
      // A failed refresh is reported by the request that asked for it
      if (isRefreshRequest) {
        return throwError(() => error);
      }

      const isUnauthorized =
        error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized;

      if (!isUnauthorized || isLoginRequest) {
        return reportError(error);
      }

      return from(authService.refresh()).pipe(
        catchError(() => {
          return throwError(
            () => new ApiError(HttpStatusCode.Unauthorized, 'Your session has expired'),
          );
        }),
        switchMap((newToken) => {
          const authReq = req.clone({
            setHeaders: {
              Authorization: `Bearer ${newToken}`,
            },
          });

          return next(authReq);
        }),
        catchError((finalError: unknown) => reportError(finalError)),
      );
    }),
  );
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (!(error instanceof HttpErrorResponse)) {
    return new ApiError(0, 'Unexpected error');
  }

  const serverMessage = error.error?.message;
  const message = typeof serverMessage === 'string' ? serverMessage : fallbackMessage(error.status);

  return new ApiError(error.status, message);
}

function fallbackMessage(status: number): string {
  switch (status) {
    case 0:
      return 'Cannot reach the server';
    case HttpStatusCode.Unauthorized:
      return 'Your session has expired';
    case HttpStatusCode.Forbidden:
      return 'You do not have permission to do this';
    case HttpStatusCode.NotFound:
      return 'Not found';
    default:
      return 'Unexpected error';
  }
}

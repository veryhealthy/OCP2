import { HttpErrorResponse } from '@angular/common/http';

/** Turns a failed HTTP call into a sentence for the user. */
export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Cannot reach the server.';
  }
  // our errors carry "message"; Spring's built-in ones (malformed request) carry "detail"
  return error.error?.message ?? error.error?.detail ?? `Server error (${error.status}).`;
}

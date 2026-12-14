import { HttpErrorResponse } from '@angular/common/http';

/** El mensaje que manda la API, o uno genérico si no llega. */
export function errorText(err: HttpErrorResponse): string {
  const message = (err.error as { message?: unknown } | null)?.message;
  return typeof message === 'string' ? message : 'No se ha podido conectar. Inténtalo de nuevo.';
}

import { isPlatformBrowser } from '@angular/common';
import { inject, makeStateKey, PLATFORM_ID, TransferState } from '@angular/core';
import { Observable, of, tap } from 'rxjs';

/**
 * Lo que pidió el servidor al renderizar viaja con la página y el navegador no lo vuelve a pedir.
 * Devuelve una función que envuelve las peticiones; hay que crearla en un contexto de inyección.
 */
export function transferred() {
  const state = inject(TransferState);
  const inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  return <T>(name: string, request: Observable<T>): Observable<T> => {
    const key = makeStateKey<T>(name);
    if (inBrowser && state.hasKey(key)) {
      const value = state.get(key, undefined as T);
      state.remove(key);
      return of(value);
    }
    return request.pipe(tap((value) => !inBrowser && state.set(key, value)));
  };
}

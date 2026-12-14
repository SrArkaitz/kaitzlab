import { InjectionToken } from '@angular/core';

/** Delante de las rutas /api. En el navegador no hace falta; en el servidor es la dirección interna. */
export const API_BASE = new InjectionToken<string>('API_BASE', { providedIn: 'root', factory: () => '' });

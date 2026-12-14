import { RenderMode, ServerRoute } from '@angular/ssr';

/** Todo se renderiza al pedirlo, para que el contenido nuevo se vea sin recompilar. */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Server }];

import { AngularNodeAppEngine, createNodeRequestHandler, writeResponseToNodeResponse } from '@angular/ssr/node';

/**
 * Detrás del túnel de Cloudflare las peticiones llegan con cabeceras X-Forwarded-*. Si Angular no
 * confía en una, deja de renderizar en servidor. El host se sigue comprobando con NG_ALLOWED_HOSTS.
 */
const engine = new AngularNodeAppEngine({
  trustProxyHeaders: ['x-forwarded-for', 'x-forwarded-host', 'x-forwarded-port', 'x-forwarded-proto'],
});

/** Renderiza en servidor. Lo usan `ng serve` y, en producción, el backend (backend/src/web). */
export const reqHandler = createNodeRequestHandler((req, res, next) => {
  engine
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

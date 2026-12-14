import { AngularNodeAppEngine, createNodeRequestHandler, writeResponseToNodeResponse } from '@angular/ssr/node';

const engine = new AngularNodeAppEngine();

/** Renderiza en servidor. Lo usan `ng serve` y, en producción, el backend (backend/src/web). */
export const reqHandler = createNodeRequestHandler((req, res, next) => {
  engine
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

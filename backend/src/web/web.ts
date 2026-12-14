import { Logger } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { existsSync } from 'fs';
import { join, resolve } from 'path';
import { pathToFileURL } from 'url';

const NEST_FILES = ['/rss.xml', '/sitemap.xml', '/robots.txt'];

type Handler = (req: Request, res: Response, next: NextFunction) => void;

/**
 * Sirve la web compilada en el mismo proceso que la API: primero los archivos estáticos y, para el
 * resto de rutas, el renderizado en servidor (SSR) de Angular. En desarrollo no hay nada compilado
 * junto al backend y la web la sirve `ng serve`.
 *
 * En Docker, los estáticos van a backend/public y el servidor SSR a backend/ssr.
 */
export async function serveWeb(app: NestExpressApplication): Promise<void> {
  const publicDir = resolve(process.env.PUBLIC_DIR ?? join(__dirname, '..', '..', 'public'));
  const serverFile = resolve(process.env.SSR_DIR ?? join(__dirname, '..', '..', 'ssr'), 'server.mjs');
  if (!existsSync(serverFile)) {
    new Logger('Web').warn(`Sin servidor SSR en ${serverFile}: solo se sirve la API`);
    return;
  }

  const { reqHandler } = (await import(pathToFileURL(serverFile).href)) as { reqHandler: Handler };
  // Los archivos compilados llevan un hash en el nombre, así que se pueden guardar para siempre.
  app.useStaticAssets(publicDir, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      if (/-[A-Z0-9]{8}\.(js|css)$/.test(path)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  });
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Lo que responde NestJS y no la web.
    if (req.path === '/api' || req.path.startsWith('/api/') || NEST_FILES.includes(req.path)) return next();
    reqHandler(req, res, next);
  });
}

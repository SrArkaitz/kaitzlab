import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_BASE } from './core/api-base';

export const serverConfig: ApplicationConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    // La API está en el mismo proceso (o, con `ng serve`, en el puerto 3000).
    { provide: API_BASE, useFactory: () => `http://127.0.0.1:${process.env['PORT'] || 3000}` },
  ],
});

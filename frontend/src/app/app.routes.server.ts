import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Lo público se renderiza al pedirlo, para que el contenido nuevo se vea sin recompilar.
 * El panel necesita la cookie de sesión, así que se renderiza solo en el navegador.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Server },
  { path: 'sobre-mi', renderMode: RenderMode.Server },
  { path: 'cv', renderMode: RenderMode.Server },
  { path: 'proyectos', renderMode: RenderMode.Server },
  { path: 'proyectos/:slug', renderMode: RenderMode.Server },
  { path: 'blog', renderMode: RenderMode.Server },
  { path: 'blog/:slug', renderMode: RenderMode.Server },
  { path: 'ocio', renderMode: RenderMode.Server },
  { path: 'ocio/:slug', renderMode: RenderMode.Server },
  { path: 'contacto', renderMode: RenderMode.Server },
  { path: 'privacidad', renderMode: RenderMode.Server },
  { path: 'admin', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];

# kaitzlab

Web personal de Arkaitz Galisteo en [kaitzlab.com](https://kaitzlab.com): portada, CV, proyectos, blog, ocio y contacto.

## Stack

- **Frontend:** Angular con SSR
- **Backend:** NestJS
- **Base de datos:** SQLite
- **Despliegue:** Docker Compose en Portainer, publicado mediante un túnel de Cloudflare

## Desarrollo

Requiere Node 22.

```bash
npm install
cp backend/.env.example backend/.env
# Para entrar en /admin, añade ADMIN_PASSWORD_HASH a backend/.env:
#   npm run build && node backend/dist/auth/hash.js 'tu contraseña'
npm run db:migrate   # crea la base de datos local
npm run dev:api   # API en http://localhost:3000
npm run dev:web   # web en http://localhost:4200 (en otra terminal)
```

`npm run build` compila todo. En desarrollo, `rss.xml`, `sitemap.xml` y `robots.txt` se ven en el puerto 3000 (`ng serve` no los reenvía).

## Documentación

- [Despliegue](docs/DESPLIEGUE.md): Portainer, túnel de Cloudflare y copias de seguridad.
- [Documento de diseño](docs/DISENO.md): objetivos, arquitectura, mapa del sitio, modelo de datos, API y fases.

## Estado

Versión 1.0: fases 0 a 5 hechas. El PDF del CV se guarda desde la página `/cv` con la impresión del navegador.

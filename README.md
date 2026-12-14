# kaitzlab

Web personal de Arkaitz Galisteo en [kaitzlab.com](https://kaitzlab.com): portada, CV, proyectos, blog y contacto.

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

`npm run build` compila todo.

## Documentación

- [Despliegue](docs/DESPLIEGUE.md): Portainer, túnel de Cloudflare y copias de seguridad.
- [Documento de diseño](docs/DISENO.md): objetivos, arquitectura, mapa del sitio, modelo de datos, API y fases.

## Estado

🚧 En construcción. Fases 0 a 4 hechas (proyectos, blog y contacto). Queda pendiente el PDF del CV (fase 1).

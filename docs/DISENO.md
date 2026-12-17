# kaitzlab — Documento de diseño

> Web personal de Arkaitz Galisteo en **kaitzlab.com**: portada, CV, proyectos, blog y contacto.
> Este documento define qué es la web y cómo se construye. Se actualiza antes de empezar cada fase.

---

## 1. Objetivo

- Tener una web **propia** que sirva de carta de presentación y que se pueda enlazar desde LinkedIn.
- Que la propia web sea un **proyecto de portfolio**: demostrar frontend cuidado (Angular, animaciones, SSR) y backend completo (NestJS, base de datos, autenticación, generación de PDF, correo).
- Poder escribir en un blog y mantener CV y proyectos **desde un panel de administración**, sin tocar código.

## 2. Decisiones de partida

| Tema | Decisión |
|---|---|
| Idioma | Solo español por ahora |
| Estructura | Portada (landing) + secciones propias |
| Estilo | Inspirado en el *tono* de joshwcomeau.com: color, personalidad, microinteracciones. Inspiración, no copia |
| Modo oscuro | Por defecto; se puede cambiar a claro y se recuerda la preferencia |
| Blog | Posts en base de datos, escritos en Markdown desde el panel de admin |
| Contacto | Formulario real con antispam (Cloudflare Turnstile) y aviso por correo |
| CV | Página web + PDF descargable generado a partir de los mismos datos |
| Comentarios | No |
| Estadísticas de visitas | No |
| Usuarios | Uno solo: el administrador (Arkaitz) |

## 3. Arquitectura

```
Navegador ──► Cloudflare (túnel) ──► Beelink (Portainer)
                                       └── kaitzlab  (un contenedor, un proceso Node, un puerto)
                                              ├── NestJS: /api, archivos estáticos y SSR de Angular
                                              └── volumen /app/data: base de datos, imágenes, PDF, copias
```

- **Una sola imagen**, como gestion-hogar. NestJS sirve la API y los archivos compilados, y ejecuta el renderizado en servidor de Angular.
- **Frontend: Angular con SSR.** Cada página se renderiza en el servidor al pedirla: buen SEO y contenido nuevo visible al instante sin recompilar. Sirve tanto la web pública como el panel `/admin`.
- **Backend: NestJS.** API REST bajo `/api`. Contenido, autenticación, subida de imágenes, PDF del CV y formulario de contacto.
- **Base de datos: SQLite** con **Prisma** como ORM (adaptador `better-sqlite3`), igual que en gestion-hogar, en un volumen. Suficiente para un solo usuario; migrable a PostgreSQL si algún día hace falta.
- **Copias de seguridad:** diarias, como en gestion-hogar (ver [DESPLIEGUE.md](DESPLIEGUE.md)).
- **Versiones:** las de gestion-hogar (Node 22, Angular 20, NestJS 11, Prisma 7.10).
- **Despliegue:** Docker Compose como stack de Portainer, publicado en `kaitzlab.com` por el túnel de Cloudflare (igual que `hogar.kaitzlab.com`).

### Estructura del repositorio

```
kaitzlab/              # npm workspaces, un único package-lock.json (como gestion-hogar)
├── frontend/          # Angular (SSR)
├── backend/           # NestJS + Prisma
├── shared/            # Tipos TypeScript compartidos entre frontend y backend
├── docs/
│   └── DISENO.md
├── docker-compose.yml
└── README.md
```

## 4. Mapa del sitio

### Parte pública

| Ruta | Contenido |
|---|---|
| `/` | Portada: presentación, proyectos destacados, últimos posts, llamada a contactar |
| `/sobre-mi` | Texto personal (aficiones, servidor casero, qué busco) y tecnologías. Se edita en el panel |
| `/cv` | Experiencia, habilidades, formación, certificaciones, idiomas y botón **Descargar CV (PDF)** |
| `/proyectos` | Listado de proyectos (tarjetas) |
| `/proyectos/:slug` | Detalle: descripción, capturas, tecnologías, enlaces a GitHub y demo |
| `/blog` | Listado de posts, filtrable por etiqueta |
| `/blog/:slug` | Post completo |
| `/ocio` | Videojuegos, viajes, montes, series y pelis (tarjetas con filtros) |
| `/ocio/:slug` | Detalle, solo si la tarjeta tiene texto largo o más de una foto |
| `/contacto` | Formulario de contacto (también accesible desde la portada) |
| `/privacidad` | Qué datos se recogen y para qué (enlazada en el pie) |
| `/cv.pdf` | PDF del CV generado |
| `/rss.xml`, `/sitemap.xml` | Feed del blog y mapa del sitio para buscadores |

### Panel de administración (`/admin`, requiere login)

- **Posts:** crear, editar, publicar/despublicar, borrar. Editor Markdown con vista previa. Etiquetas e imagen de portada.
- **Proyectos:** crear, editar, ordenar, marcar como destacado o como juego, subir capturas.
- **Ocio:** crear, editar, ordenar, poner un enlace, la dificultad y los datos de la ruta en los montes, subir y encuadrar fotos. La pestaña del menú sale al publicar la primera tarjeta.
- **CV:** editar perfil, experiencias, formación y habilidades. Regenerar el PDF.
- **Sobre mí:** editar el texto y las tarjetas de aficiones. Se guarda aparte del CV.
- **Mensajes:** ver los mensajes recibidos por el formulario y marcarlos como leídos.

## 5. Modelo de datos (borrador)

```
Perfil         nombre, titular, resumen, ubicación, email, enlaces (GitHub, LinkedIn), foto
Experiencia    empresa, puesto, inicio, fin (null = actual), descripción, tecnologías[], orden
Formacion      centro, titulo, inicio, fin, descripción, orden
Habilidad      nombre, categoría (frontend, backend, devops…), orden

Proyecto       slug, titulo, resumen, contenido (Markdown), tecnologías[], urlRepo, urlDemo,
               imágenes[], destacado, juego, orden, publicado, creadoEn, actualizadoEn

Ocio           slug, tipo (juego, viaje, monte, serie, peli), titulo, resumen, dato, dificultad, km, desnivel, tiempo, url, urlTexto,
               contenido (Markdown), imágenes[], orden, publicado, creadoEn, actualizadoEn

Post           slug, titulo, resumen, contenido (Markdown), imagenPortada, etiquetas[],
               estado (borrador | publicado), publicadoEn, creadoEn, actualizadoEn
Etiqueta       nombre, slug

MensajeContacto nombre, email, mensaje, leido, recibidoEn
```

Además: `Certificacion` (nombre, centro, año), `Idioma` (nombre, nivel), `Aficion` (título, texto, foto y enlace: las tarjetas de "Sobre mí") y `Session`. `Experiencia` tiene también ubicación y una marca para "Otras experiencias". El orden de cada lista del CV se guarda en `orden`.

Autenticación: un único administrador cuyas credenciales salen de variables de entorno (contraseña guardada con hash). No hace falta una tabla de usuarios.

Prisma no admite campos de lista en SQLite: `tecnologías[]` e `imágenes[]` se guardan como JSON. Las `etiquetas` del blog son una tabla aparte relacionada con `Post`; las que se quedan sin entradas se borran.

## 6. API (borrador)

**Pública**
- `GET /api/cv` (todo el CV agrupado, con el perfil)
- `GET /api/proyectos`, `GET /api/proyectos/:slug`
- `GET /api/ocio`, `GET /api/ocio/:slug`
- `GET /api/posts?etiqueta=&pagina=`, `GET /api/posts/:slug`, `GET /api/etiquetas`
- `POST /api/contacto`
- `GET /cv.pdf` (fuera de `/api`: es el enlace público)
- `GET /api/health`

**Admin** (protegida)
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `PUT /api/admin/cv` (guarda el CV entero en una transacción)
- `PUT /api/admin/sobre-mi` (texto y aficiones de "Sobre mí")
- CRUD de `/api/admin/posts`, `/api/admin/proyectos`, `/api/admin/ocio`
- `POST /api/admin/imagenes` (subida), `PUT /api/admin/proyectos/orden`, `PUT /api/admin/ocio/orden`
- `GET /api/admin/mensajes`, `PATCH` y `DELETE /api/admin/mensajes/:id`
- `GET /api/admin/cambios` (última vez que se cambió cada apartado del panel)
- `POST /api/admin/cv/regenerar-pdf`

## 7. Detalles técnicos

### Autenticación
- Login con usuario y contraseña (hash con argon2) → sesión guardada en la base de datos, como en gestion-hogar, con un token en **cookie httpOnly, Secure, SameSite=Strict**.
- Límite de intentos de login (rate limiting).
- Las rutas `/admin` del frontend se protegen con un guard; la seguridad real está en el backend.

### CV en PDF
- **Aplazado:** de momento el botón "Descargar CV" avisa de que está en construcción.
- El PDF lo genera el navegador de quien lo descarga: el botón de `/cv` abre la impresión y la página tiene una versión para papel (A4). Así siempre tiene los datos actuales y no hace falta `/cv.pdf`, regenerarlo ni un navegador sin cabeza en Docker.
- Se guarda en disco y solo se regenera cuando cambia el CV, así la descarga es instantánea.

### Formulario de contacto
- Campos: nombre, email, mensaje. Validación en frontend y backend.
- Antispam: **Cloudflare Turnstile** (verificado en el backend) + límite de envíos por IP.
- El mensaje se guarda en la base de datos y se envía un correo de aviso a Arkaitz por SMTP (cualquier proveedor, se configura con variables de entorno).
- Sin claves de Turnstile o sin SMTP el formulario sigue funcionando. Además del límite por IP (5 por hora) hay un campo trampa contra bots y un tope total.
- En el panel los mensajes se pueden marcar como leídos y borrar. Al cumplir un año se borran solos.

### Blog
- Markdown renderizado en el servidor (SSR) con resaltado de sintaxis para el código.
- Tiempo de lectura estimado, índice del post (apartados `##` y `###`) y posts relacionados por etiqueta.
- Markdown con `marked` y resaltado con `highlight.js` (TypeScript, JavaScript, HTML, CSS, JSON, Bash, YAML, Dockerfile y SQL).
- El listado muestra 10 entradas por página. El RSS está en `/rss.xml`, con la dirección pública de `PUBLIC_URL` (por defecto `https://kaitzlab.com`).
- Más adelante: componentes interactivos dentro de los posts (demos que se pueden tocar), estilo Josh Comeau.

### SEO
- Títulos, descripción, dirección canónica y Open Graph por página (vista previa al compartir en LinkedIn). La imagen es la portada del proyecto o entrada; si no hay, `og.png`.
- `sitemap.xml`, `robots.txt` y `rss.xml` los genera el backend con `PUBLIC_URL`.

### Imágenes
- Subidas desde el panel, guardadas en `/app/data/images` y servidas en `/api/imagenes/:archivo`.
- El navegador las reduce (1600 px de lado mayor, WebP) antes de subirlas, como en gestion-hogar. El backend comprueba el tipo por sus primeros bytes.
- Se borran del disco cuando ningún proyecto las usa; la copia de seguridad conserva la suya.

## 8. Diseño visual

- **Personalidad antes que plantilla:** color, ilustraciones o detalles propios, nada de "portfolio oscuro genérico".
- **Microinteracciones:** botones, enlaces y tarjetas con respuesta al pasar el ratón y al pulsar; animaciones suaves que respetan `prefers-reduced-motion`.
- **Lectura cómoda:** tipografía grande, buen interlineado y ancho de línea limitado en los posts.
- **Modo claro y oscuro** con paletas definidas como variables CSS.
- **Móvil primero:** todo debe verse bien en el teléfono.

## 9. Fases

| Fase | Contenido | Resultado |
|---|---|---|
| **0. Esqueleto** | Repo con `frontend` y `backend`, Angular SSR, NestJS con SQLite, `/api/health`, Docker Compose, despliegue en Portainer y túnel en `kaitzlab.com` | La web vacía funcionando en producción |
| **1. Base visual + CV** | Layout, cabecera, pie, modo oscuro, sistema de diseño. Login de admin. CV en base de datos con su página pública, edición en el panel y PDF | Ya se puede enlazar desde LinkedIn |
| **2. Proyectos** | Listado, detalle, gestión en el panel, subida de imágenes | Portfolio visible |
| **3. Blog** | Posts y etiquetas, editor Markdown con vista previa, listado y detalle públicos, RSS | Se puede empezar a escribir |
| **4. Contacto** | Formulario con Turnstile, correo de aviso, bandeja de mensajes en el panel | Web completa |
| **5. Portada y pulido** | Portada definitiva con destacados y últimos posts, animaciones, SEO, Open Graph, sitemap | Versión 1.0 |
| **Futuro** | Componentes interactivos en posts, versión en inglés, búsqueda en el blog | — |

## 10. Decisiones pendientes

- [x] **Paleta de colores y tipografías:** naranja y azul marino; Fredoka para títulos y Nunito Sans para leer.
- [ ] **Proveedor de correo:** el código admite cualquier SMTP; falta elegir uno y configurarlo al desplegar.
- [ ] **Librería para el PDF:** plantilla HTML renderizada con un navegador sin cabeza (más bonita, más pesada en Docker) o librería de PDF por código (más ligera).
- [x] **Raíz de kaitzlab.com:** libre.
- [x] **Foto:** foto real sin fondo, sobre un círculo de color.

# Despliegue

Cómo publicar la web en el Beelink con Portainer y el túnel de Cloudflare. Cada paso termina con una comprobación.

## 1. Stack en Portainer

1. **Stacks → Add stack**. Nombre: `kaitzlab`.
2. **Build method: Repository**.
   - Repository URL: `https://github.com/SrArkaitz/kaitzlab`
   - Repository reference: `refs/heads/main`
   - Compose path: `docker-compose.yml`
   - Si el repositorio es privado, activa **Authentication** con un *personal access token* de solo lectura.
3. **Deploy the stack**. La primera vez tarda unos minutos porque compila dentro de la imagen.

**Comprobación:** `http://IP-DEL-SERVIDOR:8086/api/health` responde `{"ok":true}`. En los logs deben salir "Copia de seguridad hecha" y "kaitzlab escuchando".

Si el 8086 está ocupado, añade la variable `HOST_PORT` al stack con otro puerto.

## 2. Publicar kaitzlab.com con el túnel

1. **Zero Trust → Networks → Tunnels**, entra en el túnel que ya usa `hogar.kaitzlab.com`.
2. En **Public Hostname**, añade:
   - Subdomain: (vacío) · Domain: `kaitzlab.com`
   - Service: `HTTP` · URL: `IP-DEL-SERVIDOR:8086`
3. Si quieres también `www.kaitzlab.com`, añade otro igual con subdomain `www`.

**Comprobación:** con los datos móviles, `https://kaitzlab.com` muestra la portada. Para confirmar que se renderiza en servidor, en *Ver código fuente* de la página tiene que aparecer `ng-server-context="ssr"`. Si Cloudflare avisa de que ya existe un registro DNS para la raíz, bórralo en **DNS → Records** y repite el paso.

## 3. Entrar al panel

1. Portainer → Containers → `kaitzlab` → **Console** → *Connect*, y ejecuta (contraseña de 10 caracteres o más):
   `node dist/auth/hash.js 'tu contraseña'`
2. Copia el texto que sale. En el stack `kaitzlab`, **Environment variables**, añade `ADMIN_PASSWORD_HASH` con ese valor (y `ADMIN_USER` si no quieres que sea `arkaitz`).
3. **Update the stack**.

**Comprobación:** en `https://kaitzlab.com/admin` entras con tu usuario y contraseña.

La primera vez, en el panel usa **Importar desde un archivo JSON** para cargar el CV (`backend/data/cv.json`, que está solo en tu ordenador), revísalo y pulsa **Guardar CV**.

Tras 5 intentos fallidos desde una IP hay que esperar 15 minutos.

## 4. Formulario de contacto

El formulario funciona sin configurar nada: los mensajes se ven en `/admin` → **Mensajes**. Lo siguiente es recomendable.

**Antispam (Cloudflare Turnstile)**

1. Panel de Cloudflare → **Turnstile → Add widget**. Dominio: `kaitzlab.com`. Modo: *Managed*.
2. En el stack añade `TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY` con las dos claves. Hacen falta las dos.

**Aviso por correo**

Añade `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS`. Por ejemplo, con Gmail: `smtp.gmail.com`, `465`, tu dirección y una [contraseña de aplicación](https://myaccount.google.com/apppasswords) (no la de la cuenta). El aviso llega al email de tu CV, o a `MAIL_TO` si lo pones.

**Comprobación:** envía un mensaje desde `https://kaitzlab.com/contacto`. Tiene que aparecer en el panel y llegarte el correo. Si el correo no llega, el motivo sale en los logs del contenedor.

## Entrar por la IP desde casa

El renderizado en servidor solo responde a los nombres de `NG_ALLOWED_HOSTS`; con cualquier otro, la portada devuelve un error 400 (`/api` sí responde). Para verla por `http://IP:8086`, añade al stack:

`NG_ALLOWED_HOSTS` = `kaitzlab.com,www.kaitzlab.com,localhost,IP-DEL-SERVIDOR` (la IP, sin puerto)

Para entrar al panel por HTTP hace falta además `COOKIE_SECURE` = `false`.

## Copias de seguridad

Una copia diaria de la base de datos a las 03:30, y otra al arrancar si ese día no la había. Se guardan las últimas 14 (`BACKUP_KEEP`) en `/app/data/backups`; las imágenes nuevas van a `backups/imagenes`.

Para guardarlas en otro disco, descomenta en `docker-compose.yml` las líneas de `BACKUP_DIR` y del volumen `/backups`.

**Restaurar:** `docker stop kaitzlab`, `docker cp ./kaitzlab-AAAA-MM-DD.db kaitzlab:/app/data/kaitzlab.db`, `docker start kaitzlab`. Si se han perdido las imágenes: `docker cp ./imagenes/. kaitzlab:/app/data/images/` (desde la carpeta `backups`).

## Actualizar

Portainer → Stacks → `kaitzlab` → **Pull and redeploy**. Las migraciones se aplican solas al arrancar.

# TLEC — Landing Page Base

Sitio web de **TLEC — Trabajando la Economía Circular (`www.tlec.cl`)**, desarrollado con **HTML5 + CSS3 moderno + JavaScript Vanilla ES6+** y desplegado en un contenedor endurecido `nginxinc/nginx-unprivileged:1.27-alpine` listo para migrar al hosting final.

## Estructura del proyecto
- `site/` — Sitio estático 100% autocontenido (subir esta carpeta a `public_html/` al migrar a hosting tradicional).
- `Dockerfile`, `nginx.conf`, `docker-compose.yml` — Contenedor sin privilegios (`read_only`, `cap_drop: ALL`, límites de tasa y cabeceras de seguridad) escuchando solo en `127.0.0.1:3090` y `100.70.40.7:3090`.
- `scripts/deploy.sh` — Script de despliegue seguro ejecutado en el VPS.
- `.github/workflows/deploy.yml` — Pipeline de CI/CD en GitHub Actions.

## Revisión externa (fuera de Tailscale)
La vista previa se expone de forma segura a través de **Tailscale Funnel** en HTTPS sin abrir puertos del firewall del VPS:
- **URL pública de revisión:** `https://rektressserver.tailda85b3.ts.net/tlec/`
- **Desactivar acceso externo cuando ya no lo necesites:**
  ```bash
  tailscale funnel --https=443 --set-path=/tlec off
  ```

## Despliegue automático con GitHub Actions
Cada `push` a `main` ejecuta automáticamente:
1. Validación de archivos, sintaxis JS y smoke test del contenedor Docker endurecido.
2. Conexión efímera a tu red Tailscale (`tag:ci`) y ejecución de la llave SSH restringida (que solo puede invocar `scripts/deploy.sh` y nunca abrir shell).

### Secrets requeridos en GitHub (`Settings → Secrets and variables → Actions`)
| Secret | Descripción |
| :--- | :--- |
| `TS_OAUTH_CLIENT_ID` y `TS_OAUTH_SECRET` *(o `TS_AUTHKEY`)* | Credenciales de Tailscale: OAuth Client con permiso `auth_keys` (write) en `tag:ci`, o bien una Auth Key efímera reutilizable en `TS_AUTHKEY`. |
| `VPS_DEPLOY_SSH_KEY` | Clave privada exclusiva de despliegue (`~/.ssh/tlec_gh_deploy_ed25519`), bloqueada en el VPS con `forced-command`. |
| `VPS_SSH_HOST_KEY` *(opcional pero recomendado)* | Salida de `ssh-keyscan -t ed25519 100.70.40.7` para fijar la huella SSH del VPS. |

## Migración al hosting final (`www.tlec.cl`)
1. Si migras a **hosting tradicional (cPanel / Apache / Nginx)**: sube únicamente el contenido de `site/` a `public_html/`.
2. Si migras a **otro servidor Docker**: copia el repositorio completo, remueve la cabecera `X-Robots-Tag` de `nginx.conf` para permitir indexación en buscadores y ajusta los puertos en `docker-compose.yml`.

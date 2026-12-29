#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/home/matteo_admin/tlec-web"
BRANCH="main"

cd "$APP_DIR"

echo "[deploy] Actualizando repositorio desde origin/$BRANCH..."
git fetch --prune origin "$BRANCH"
git reset --hard "origin/$BRANCH"

chmod -R a+rX "$APP_DIR/site"
chmod +x "$APP_DIR/scripts/deploy.sh"

echo "[deploy] Construyendo y levantando contenedor tlec_web..."
docker compose up -d --build --remove-orphans

echo "[deploy] Verificando salud HTTP en 127.0.0.1:3090..."
for i in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS http://127.0.0.1:3090/ >/dev/null 2>&1; then
    echo "[deploy] OK: tlec_web respondiendo correctamente."
    docker compose ps
    exit 0
  fi
  sleep 2
done

echo "[deploy] ERROR: tlec_web no respondiÃ³ a tiempo."
docker compose logs --tail=30
exit 1

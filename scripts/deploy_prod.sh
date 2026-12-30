#!/usr/bin/env bash
# ==============================================================================
# 360PARTES — Zero-Data-Loss Production Deploy Script (GitOps)
# ------------------------------------------------------------------------------
# GARANTÍAS DE PROTECCIÓN DE DATOS:
#   1. NUNCA detiene, recrea ni toca el contenedor PostgreSQL (360partes_db)
#      ni su volumen persistente (postgres_data).
#   2. NUNCA ejecuta `docker-compose down`, `down -v`, ni `git clean`,
#      preservando siempre `.env`, `backend/.env` y `./uploads/`.
#   3. Antes de reconstruir backend, genera un respaldo comprimido automático
#      de la BD en /var/backups/360partes/ (con rotación de los últimos 15).
#   4. Etiqueta la imagen backend previa como `app_backend:rollback` y realiza
#      rollback automático si `/health` no responde 200 OK.
#   5. Despliega el frontend validando el paquete y guardando los últimos 5
#      releases en /var/www/360partes_releases/ para rollback instantáneo.
# ==============================================================================

set -euo pipefail

REPO_DIR="${REPO_DIR:-/home/alfredo/app}"
WEB_ROOT="${WEB_ROOT:-/var/www/360partes}"
RELEASES_DIR="${RELEASES_DIR:-/var/www/360partes_releases}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/360partes}"

DEPLOY_BACKEND=0
DEPLOY_FRONTEND=0
TARGET_SHA=""
FRONTEND_ARCHIVE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --backend)
      DEPLOY_BACKEND=1
      shift
      ;;
    --frontend)
      DEPLOY_FRONTEND=1
      shift
      ;;
    --sha)
      TARGET_SHA="${2:-}"
      shift 2
      ;;
    --frontend-archive)
      FRONTEND_ARCHIVE="${2:-}"
      shift 2
      ;;
    *)
      echo "Argumento desconocido: $1" >&2
      exit 1
      ;;
  esac
done

STAMP="$(date -u +%Y%m%d_%H%M%S)"
SHORT_SHA="${TARGET_SHA:0:8}"
if [[ -z "$SHORT_SHA" ]]; then
  SHORT_SHA="manual"
fi

echo "============================================================"
echo "[360PARTES GitOps] Inicio despliegue · UTC=${STAMP} · SHA=${SHORT_SHA}"
echo "  Backend : ${DEPLOY_BACKEND}"
echo "  Frontend: ${DEPLOY_FRONTEND}"
echo "============================================================"

# ------------------------------------------------------------------------------
# 1. DESPLIEGUE BACKEND (con respaldo previo de BD + rollback automático)
# ------------------------------------------------------------------------------
if [[ "$DEPLOY_BACKEND" -eq 1 ]]; then
  echo "[1/5] Verificando contenedor de base de datos 360partes_db..."
  if ! docker ps --format '{{.Names}}' | grep -qx '360partes_db'; then
    echo "ERROR: 360partes_db no está activo. Abortando despliegue por seguridad." >&2
    exit 1
  fi

  echo "[2/5] Creando snapshot preventivo de PostgreSQL en ${BACKUP_DIR}..."
  mkdir -p "$BACKUP_DIR"
  chmod 700 "$BACKUP_DIR"
  SNAP_FILE="${BACKUP_DIR}/predeploy_${STAMP}_${SHORT_SHA}.sql.gz"
  docker exec 360partes_db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-privileges' \
    | gzip -9 > "$SNAP_FILE"

  SNAP_SIZE="$(stat -c%s "$SNAP_FILE" 2>/dev/null || echo 0)"
  if [[ "$SNAP_SIZE" -lt 200 ]]; then
    echo "ERROR: Snapshot preventivo demasiado pequeño (${SNAP_SIZE} bytes). Abortando." >&2
    rm -f "$SNAP_FILE"
    exit 1
  fi
  echo "  -> Snapshot guardado: ${SNAP_FILE} (${SNAP_SIZE} bytes)"

  # Rotar snapshots antiguos conservando los 15 más recientes
  ls -1t "${BACKUP_DIR}"/predeploy_*.sql.gz 2>/dev/null | tail -n +16 | xargs -r rm -f

  echo "[3/5] Sincronizando código en ${REPO_DIR} (sin tocar .env ni uploads/)..."
  cd "$REPO_DIR"
  git fetch origin main
  if [[ -n "$TARGET_SHA" ]]; then
    git reset --hard "$TARGET_SHA"
  else
    git reset --hard origin/main
  fi

  # Etiquetar imagen actual para rollback automático en caso de fallo
  PREV_IMAGE_ID="$(docker inspect --format='{{.Image}}' 360partes_backend 2>/dev/null || true)"
  if [[ -n "$PREV_IMAGE_ID" ]]; then
    docker tag "$PREV_IMAGE_ID" app_backend:rollback || true
    echo "  -> Imagen previa preservada como app_backend:rollback"
  fi

  echo "[4/5] Reconstruyendo únicamente el servicio backend (360partes_db intacta)..."
  docker-compose build backend
  docker rm -f 360partes_backend || true
  docker-compose up -d --no-deps backend

  echo "[5/5] Verificando salud de API (http://127.0.0.1:8000/api/v1/health)..."
  HEALTH_OK=0
  for i in $(seq 1 25); do
    if curl -sf http://127.0.0.1:8000/api/v1/health | grep -q '"ok"'; then
      HEALTH_OK=1
      echo "  -> Backend saludable en intento ${i}!"
      break
    fi
    sleep 2
  done

  if [[ "$HEALTH_OK" -ne 1 ]]; then
    echo "ERROR: Backend no respondió saludable tras 50s. Ejecutando ROLLBACK automático..." >&2
    docker logs --tail 50 360partes_backend || true
    if docker image inspect app_backend:rollback >/dev/null 2>&1; then
      docker tag app_backend:rollback app_backend:latest
      docker rm -f 360partes_backend || true
      docker-compose up -d --no-deps --no-build backend
      echo "  -> Rollback ejecutado a app_backend:rollback" >&2
    fi
    exit 1
  fi

  # Limpiar únicamente imágenes huérfanas sin tocar volúmenes ni datos
  docker image prune -f >/dev/null 2>&1 || true
fi

# ------------------------------------------------------------------------------
# 2. DESPLIEGUE FRONTEND (validación previa + swap limpio + historial de releases)
# ------------------------------------------------------------------------------
if [[ "$DEPLOY_FRONTEND" -eq 1 ]]; then
  if [[ -z "$FRONTEND_ARCHIVE" || ! -f "$FRONTEND_ARCHIVE" ]]; then
    echo "ERROR: Archivo frontend no encontrado: ${FRONTEND_ARCHIVE}" >&2
    exit 1
  fi

  echo "[Frontend 1/4] Validando paquete ${FRONTEND_ARCHIVE}..."
  TAR_LIST="$(tar -tzf "$FRONTEND_ARCHIVE")"
  if ! grep -qE '(^|\./)index\.html$' <<< "$TAR_LIST"; then
    echo "ERROR: El archivo frontend no contiene index.html. Abortando." >&2
    exit 1
  fi

  RELEASE_PATH="${RELEASES_DIR}/${STAMP}_${SHORT_SHA}"
  echo "[Frontend 2/4] Extrayendo release en ${RELEASE_PATH}..."
  mkdir -p "$RELEASE_PATH" "$WEB_ROOT"
  tar -xzf "$FRONTEND_ARCHIVE" -C "$RELEASE_PATH"
  rm -f "$FRONTEND_ARCHIVE"

  echo "[Frontend 3/4] Publicando en ${WEB_ROOT} sin dejar assets rotos..."
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "${RELEASE_PATH}/" "${WEB_ROOT}/"
  else
    rm -rf "${WEB_ROOT}/assets"
    cp -a "${RELEASE_PATH}/." "${WEB_ROOT}/"
  fi
  chown -R www-data:www-data "$WEB_ROOT"

  # Conservar los últimos 5 releases para rollback instantáneo
  ls -1dt "${RELEASES_DIR}"/* 2>/dev/null | tail -n +6 | xargs -r rm -rf

  echo "[Frontend 4/4] Verificando respuesta HTTPS en https://360partes.cloud/..."
  HTTP_CODE="$(curl -s -o /dev/null -w '%{http_code}' https://360partes.cloud/ || echo 000)"
  if [[ "$HTTP_CODE" != "200" ]]; then
    echo "ERROR: https://360partes.cloud/ devolvió HTTP ${HTTP_CODE}" >&2
    exit 1
  fi
  echo "  -> Frontend publicado y verificado (HTTP 200 OK)"
fi

echo "============================================================"
echo "[360PARTES GitOps] Despliegue completado con éxito · SHA=${SHORT_SHA}"
echo "============================================================"

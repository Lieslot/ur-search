#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/ur-search}"
API_PROCESS_NAME="${API_PROCESS_NAME:-ur-api}"
WEB_PROCESS_NAME="${WEB_PROCESS_NAME:-ur-web}"
WEB_PORT="${WEB_PORT:-4173}"

echo "[deploy] app dir: $APP_DIR"
cd "$APP_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "[deploy] node is not installed. Run: pkg install nodejs-lts"
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "[deploy] npm is not installed."
  exit 1
fi

if ! command -v git >/dev/null 2>&1; then
  echo "[deploy] git is not installed. Run: pkg install git"
  exit 1
fi

if ! command -v pm2 >/dev/null 2>&1; then
  echo "[deploy] pm2 is not installed. Installing globally..."
  npm install -g pm2
fi

echo "[deploy] pulling latest code"
git pull --ff-only

echo "[deploy] installing dependencies"
npm install

echo "[deploy] applying database migrations"
npm run prisma:deploy

echo "[deploy] building app"
npm run build

echo "[deploy] restarting api"
pm2 restart "$API_PROCESS_NAME" || pm2 start "npm run start --workspace apps/api" --name "$API_PROCESS_NAME"

echo "[deploy] restarting web"
pm2 restart "$WEB_PROCESS_NAME" || pm2 start "npm run preview --workspace apps/web -- --host 0.0.0.0 --port $WEB_PORT" --name "$WEB_PROCESS_NAME"

pm2 save
pm2 status

echo "[deploy] done"

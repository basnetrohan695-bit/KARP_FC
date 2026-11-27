#!/usr/bin/env bash
set -euo pipefail

# Executed on EC2 by the GitHub Actions self-hosted runner (or manually on EC2).
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="/var/www/karpfc"
BACKEND_DIR="${APP_DIR}/backend"
FRONTEND_DIR="${APP_DIR}/frontend"

for cmd in node npm rsync curl systemctl nginx; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "Missing required command '${cmd}'. Run 'sudo bash deploy/ec2-setup.sh' on EC2 first." >&2
    exit 1
  fi
done

if [[ ! -f "${BACKEND_DIR}/.env" ]]; then
  echo "Missing ${BACKEND_DIR}/.env. Run 'sudo bash deploy/ec2-setup.sh' on EC2 first." >&2
  exit 1
fi

echo "==> Ensuring MongoDB is running..."
systemctl is-active --quiet mongod || sudo systemctl start mongod

echo "==> Deploying Express backend to ${BACKEND_DIR}..."
rsync -a --delete \
  --exclude node_modules \
  --exclude .env \
  --exclude '*.log' \
  "${REPO_ROOT}/Express/" "${BACKEND_DIR}/"

npm --prefix "${BACKEND_DIR}" ci --omit=dev
npm --prefix "${BACKEND_DIR}" run seed

echo "==> Building React frontend with VITE_API_URL=/api..."
npm --prefix "${REPO_ROOT}/integration/Frontend" ci --include=dev
VITE_API_URL=/api npm --prefix "${REPO_ROOT}/integration/Frontend" run build

echo "==> Publishing frontend dist to ${FRONTEND_DIR}..."
rsync -a --delete "${REPO_ROOT}/integration/Frontend/dist/" "${FRONTEND_DIR}/"
chmod -R a+rX "${FRONTEND_DIR}"

echo "==> Updating Nginx config and reloading Nginx..."
sudo tee /etc/nginx/conf.d/karpfc.conf >/dev/null < "${REPO_ROOT}/deploy/nginx-karpfc.conf"
sudo nginx -t
if systemctl is-active --quiet nginx; then
  sudo systemctl reload nginx
else
  sudo systemctl start nginx
fi

echo "==> Restarting karpfc-api service..."
sudo systemctl restart karpfc-api

echo "==> Verifying live endpoints on EC2..."
for attempt in $(seq 1 20); do
  if curl --fail --silent http://127.0.0.1:8000/health >/dev/null; then
    break
  fi
  if [[ "${attempt}" -eq 20 ]]; then
    echo "Backend failed health check after 20s" >&2
    exit 1
  fi
  sleep 1
done

curl --fail --silent http://127.0.0.1/api/health
echo ""
curl --fail --silent http://127.0.0.1/api/match >/dev/null
curl --fail --silent http://127.0.0.1/ | grep -q "KARP FC"
echo "==> Deploy verified successfully!"

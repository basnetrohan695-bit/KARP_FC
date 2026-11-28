#!/usr/bin/env bash
set -euo pipefail

# One-time setup for Amazon Linux 2023 EC2 instance:
#   sudo bash deploy/ec2-setup.sh
# Optional overrides:
#   APP_USER=ec2-user ADMIN_EMAIL=admin@karpfc.local ADMIN_PASSWORD=... CLIENT_URL=* sudo -E bash deploy/ec2-setup.sh

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run as root: sudo bash deploy/ec2-setup.sh" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_USER="${APP_USER:-${SUDO_USER:-ec2-user}}"
if ! id "${APP_USER}" >/dev/null 2>&1; then
  echo "User '${APP_USER}' does not exist. Set APP_USER to an existing Linux user." >&2
  exit 1
fi

APP_DIR="/var/www/karpfc"
BACKEND_DIR="${APP_DIR}/backend"
FRONTEND_DIR="${APP_DIR}/frontend"

echo "==> Updating system packages and installing prerequisites..."
dnf update -y
dnf install -y nodejs22 nginx git tar rsync libicu perl-Digest-SHA openssl

# Add a 2 GB swap file if none exists (prevents OOM during npm/Vite builds on 1 GB instances)
if [[ -z "$(swapon --show --noheadings)" && ! -f /swapfile ]]; then
  echo "==> Creating 2 GB swapfile..."
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile swap swap defaults 0 0' >> /etc/fstab
fi

# Ensure /usr/bin/node and /usr/bin/npm exist for systemd and CI runner
if ! command -v node >/dev/null 2>&1 && command -v node-22 >/dev/null 2>&1; then
  alternatives --set node /usr/bin/node-22 2>/dev/null || ln -sf /usr/bin/node-22 /usr/bin/node
fi
if ! command -v npm >/dev/null 2>&1 && command -v npm-22 >/dev/null 2>&1; then
  alternatives --set npm /usr/bin/npm-22 2>/dev/null || ln -sf /usr/bin/npm-22 /usr/bin/npm
fi

echo "==> Node version: $(node -v), npm version: $(npm -v)"

echo "==> Installing MongoDB 8.0 Community Edition for Amazon Linux 2023..."
cat >/etc/yum.repos.d/mongodb-org-8.0.repo <<'EOF'
[mongodb-org-8.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/amazon/2023/mongodb-org/8.0/$basearch/
gpgcheck=1
enabled=1
gpgkey=https://pgp.mongodb.com/server-8.0.asc
EOF

dnf install -y mongodb-org
systemctl enable --now mongod

echo "==> Creating application directories under ${APP_DIR}..."
mkdir -p "${BACKEND_DIR}" "${FRONTEND_DIR}"
chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}"
chmod 755 "${APP_DIR}" "${BACKEND_DIR}" "${FRONTEND_DIR}"

ENV_FILE="${BACKEND_DIR}/.env"
if [[ ! -f "${ENV_FILE}" ]]; then
  JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"
  ADMIN_EMAIL="${ADMIN_EMAIL:-admin@karpfc.local}"
  ADMIN_PASSWORD="${ADMIN_PASSWORD:-Karp-$(openssl rand -hex 4)-Admin}"
  CLIENT_URL="${CLIENT_URL:-*}"
  DB_URL="${DB_URL:-mongodb://127.0.0.1:27017/karpfc}"

  cat >"${ENV_FILE}" <<EOF
PORT=8000
DB_URL=${DB_URL}
CLIENT_URL=${CLIENT_URL}
JWT_SECRET=${JWT_SECRET}
ADMIN_EMAIL=${ADMIN_EMAIL}
ADMIN_PASSWORD=${ADMIN_PASSWORD}
EOF
  chown "${APP_USER}:${APP_USER}" "${ENV_FILE}"
  chmod 600 "${ENV_FILE}"
  echo "==> Created ${ENV_FILE}"
  echo "    ADMIN_EMAIL=${ADMIN_EMAIL}"
  echo "    ADMIN_PASSWORD=${ADMIN_PASSWORD}"
else
  echo "==> Keeping existing ${ENV_FILE}"
fi

echo "==> Installing systemd unit karpfc-api.service..."
sed "s|__APP_USER__|${APP_USER}|g" "${SCRIPT_DIR}/karpfc-api.service" >/etc/systemd/system/karpfc-api.service
systemctl daemon-reload
systemctl enable karpfc-api

echo "==> Configuring Nginx on Amazon Linux 2023..."
if [[ ! -f /etc/nginx/nginx.conf.bak ]]; then
  cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak
fi

# Strip any default server { ... } block in stock /etc/nginx/nginx.conf so karpfc.conf owns port 80
node -e '
const fs = require("fs");
const p = "/etc/nginx/nginx.conf";
let src = fs.readFileSync(p, "utf8");
const m = src.match(/\n\s*server\s*\{/);
if (m && m.index !== undefined) {
  let i = src.indexOf("{", m.index);
  let depth = 0;
  let end = -1;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") {
      depth--;
      if (depth === 0) { end = i + 1; break; }
    }
  }
  if (end !== -1) {
    src = src.slice(0, m.index) + "\n" + src.slice(end);
    fs.writeFileSync(p, src, "utf8");
  }
}
'

cp "${SCRIPT_DIR}/nginx-karpfc.conf" /etc/nginx/conf.d/karpfc.conf
if ! nginx -t; then
  cp /etc/nginx/nginx.conf.bak /etc/nginx/nginx.conf
  echo "Nginx config test failed; restored /etc/nginx/nginx.conf.bak" >&2
  exit 1
fi
systemctl enable --now nginx
systemctl reload nginx

echo "==> Granting ${APP_USER} passwordless sudo for exact deployment commands..."
SYSTEMCTL_BIN="$(command -v systemctl)"
NGINX_BIN="$(command -v nginx)"
TEE_BIN="$(command -v tee)"
cat >/etc/sudoers.d/karpfc-deploy <<EOF
${APP_USER} ALL=(root) NOPASSWD: ${SYSTEMCTL_BIN} restart karpfc-api, ${SYSTEMCTL_BIN} start karpfc-api, ${SYSTEMCTL_BIN} start mongod, ${SYSTEMCTL_BIN} reload nginx, ${SYSTEMCTL_BIN} start nginx, ${NGINX_BIN} -t, ${TEE_BIN} /etc/nginx/conf.d/karpfc.conf
EOF
chmod 440 /etc/sudoers.d/karpfc-deploy
visudo -cf /etc/sudoers.d/karpfc-deploy

echo ""
echo "EC2 setup complete! Next steps:"
echo "1. Open port 80 (HTTP) in your EC2 Security Group."
echo "2. Register the GitHub Actions self-hosted runner as user '${APP_USER}' (labels: self-hosted, linux)."
echo "3. Push to 'main' (or trigger 'Deploy to AWS EC2' via workflow_dispatch)."

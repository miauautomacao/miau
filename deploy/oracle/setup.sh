#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/opt/miau
REPO_URL="${MIAU_REPO_URL:-https://github.com/miauautomacao/miau.git}"
BRANCH="${MIAU_BRANCH:-main}"

if [[ "$(id -u)" -eq 0 ]]; then
  echo "Rode este script como o usuário ubuntu, com sudo quando pedir."
  exit 1
fi

sudo apt-get update
sudo apt-get install -y ca-certificates curl git nginx

if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

sudo mkdir -p "$APP_DIR"
sudo chown ubuntu:ubuntu "$APP_DIR"

if [[ -d "$APP_DIR/.git" ]]; then
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout "$BRANCH"
  git -C "$APP_DIR" pull --ff-only origin "$BRANCH"
else
  git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi

cd "$APP_DIR"
npm ci
npm run build

if [[ ! -f "$APP_DIR/.env.forja" ]]; then
  cp "$APP_DIR/.env.forja.example" "$APP_DIR/.env.forja"
fi
chmod 600 "$APP_DIR/.env.forja"

sudo cp "$APP_DIR/deploy/oracle/miau-forja.service" /etc/systemd/system/miau-forja.service
sudo systemctl daemon-reload
sudo systemctl enable --now miau-forja

sudo cp "$APP_DIR/deploy/oracle/nginx.conf" /etc/nginx/sites-available/miau
sudo ln -sfn /etc/nginx/sites-available/miau /etc/nginx/sites-enabled/miau
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

if ! sudo iptables -C INPUT -m state --state NEW -p tcp --dport 80 -j ACCEPT 2>/dev/null; then
  sudo iptables -I INPUT 1 -m state --state NEW -p tcp --dport 80 -j ACCEPT
fi
if ! sudo iptables -C INPUT -m state --state NEW -p tcp --dport 443 -j ACCEPT 2>/dev/null; then
  sudo iptables -I INPUT 1 -m state --state NEW -p tcp --dport 443 -j ACCEPT
fi
sudo apt-get install -y iptables-persistent
sudo netfilter-persistent save

echo
echo "Site no ar em http://$(curl -fsS ifconfig.me || hostname -I | awk '{print $1}')"
echo "Agora edite $APP_DIR/.env.forja com as chaves reais e rode:"
echo "  sudo systemctl restart miau-forja"

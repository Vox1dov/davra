#!/usr/bin/env bash
# Davra: Ubuntu serverga avtomatik o'rnatish.
# Ishlatish:  sudo bash deploy/install.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$APP_DIR"

if [ "${EUID}" -ne 0 ]; then
  echo "Iltimos, sudo bilan ishga tushiring: sudo bash deploy/install.sh"
  exit 1
fi

echo "=== Davra o'rnatish ==="
echo "Loyiha papkasi: $APP_DIR"
echo

read -rp "Domen (masalan davra.uz): " DOMAIN
DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN#http://}"; DOMAIN="${DOMAIN%%/*}"
[ -n "$DOMAIN" ] || { echo "Domen kiritilmadi"; exit 1; }

while true; do
  read -rsp "Bot token (@BotFather bergan, yozganda ko'rinmaydi): " TOKEN; echo
  if [[ "$TOKEN" =~ ^[0-9]+:[A-Za-z0-9_-]{30,}$ ]]; then break; fi
  echo "Token noto'g'ri ko'rinadi. Masalan: 1234567890:AAH...  Qayta kiriting."
done

read -rp "Sizning Telegram ID raqamingiz (@userinfobot dan bilib oling): " ADMIN
[[ "$ADMIN" =~ ^[0-9]+$ ]] || { echo "ID faqat raqamlardan iborat bo'lishi kerak"; exit 1; }
read -rp "Rasmiy guruh havolasi (bo'lmasa Enter bosing): " GROUP_URL
read -rp "Kanal havolasi (bo'lmasa Enter bosing): " CHANNEL_URL
read -rp "Ochiq xonalar e'lon qilinadigan guruh ID si (bo'lmasa Enter bosing): " ANNOUNCE

echo
# Kichik serverlar (512 MB RAM) uchun 1 GB swap
if [ "$(swapon --show | wc -l)" -eq 0 ] && [ "$(awk '/MemTotal/{print $2}' /proc/meminfo)" -lt 1500000 ]; then
  echo ">>> Swap (qo'shimcha xotira) yaratilmoqda..."
  fallocate -l 1G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=1024
  chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo ">>> Paketlar o'rnatilmoqda..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y python3 python3-venv python3-pip curl ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https

if ! command -v caddy >/dev/null 2>&1; then
  if ! apt-get install -y caddy; then
    echo ">>> Caddy rasmiy omboridan o'rnatilmoqda..."
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
    apt-get update -y
    apt-get install -y caddy
  fi
fi

echo ">>> Python muhiti tayyorlanmoqda..."
id davra >/dev/null 2>&1 || useradd --system --home-dir "$APP_DIR" --shell /usr/sbin/nologin davra
python3 -m venv "$APP_DIR/.venv"
"$APP_DIR/.venv/bin/pip" install --upgrade pip -q
"$APP_DIR/.venv/bin/pip" install -r "$APP_DIR/requirements.txt" -q

echo ">>> .env fayli yozilmoqda..."
cat > "$APP_DIR/.env" <<EOF
BOT_TOKEN=$TOKEN
WEBAPP_URL=https://$DOMAIN
ADMIN_ID=$ADMIN
ANNOUNCE_CHAT_ID=$ANNOUNCE
GROUP_URL=$GROUP_URL
CHANNEL_URL=$CHANNEL_URL
HOST=127.0.0.1
PORT=8000
DEV_MODE=0
EOF
chown -R davra:davra "$APP_DIR"
git config --global --add safe.directory "$APP_DIR" 2>/dev/null || true
chmod 600 "$APP_DIR/.env"

echo ">>> Doimiy ishlash xizmati (systemd)..."
cat > /etc/systemd/system/davra.service <<EOF
[Unit]
Description=Davra Telegram bot va Mini App
After=network-online.target
Wants=network-online.target

[Service]
User=davra
WorkingDirectory=$APP_DIR
ExecStart=$APP_DIR/.venv/bin/python -m app.main
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

echo ">>> HTTPS (Caddy)..."
if [ -f /etc/caddy/Caddyfile ] && ! grep -q "# davra" /etc/caddy/Caddyfile; then
  cp /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.bak.$(date +%s)"
fi
cat > /etc/caddy/Caddyfile <<EOF
# davra
$DOMAIN {
    encode gzip
    reverse_proxy 127.0.0.1:8000
}
EOF

if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow OpenSSH >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
fi

systemctl daemon-reload
systemctl enable --now davra
systemctl restart davra
systemctl reload caddy || systemctl restart caddy

echo ">>> Tekshirilmoqda..."
OK=0
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1; then OK=1; break; fi
  sleep 2
done
if [ "$OK" = 1 ]; then
  echo "✅ Bot va server ishlayapti."
else
  echo "❌ Server javob bermadi. Loglarni ko'ring: journalctl -u davra -n 50"
  exit 1
fi

SERVER_IP="$(curl -fsS https://api.ipify.org || true)"
DOMAIN_IP="$(getent hosts "$DOMAIN" | awk '{print $1}' | head -1 || true)"
if [ -n "$SERVER_IP" ] && [ "$SERVER_IP" != "$DOMAIN_IP" ]; then
  echo "⚠️  Domen $DOMAIN hali bu serverga ($SERVER_IP) qaratilmagan (hozir: ${DOMAIN_IP:-topilmadi})."
  echo "   Domen sozlamalarida A yozuvini $SERVER_IP ga qo'ying. 5-30 daqiqadan keyin HTTPS o'zi ishlaydi."
else
  echo "✅ Domen serverga qaratilgan. Tekshiring: https://$DOMAIN/health"
fi

echo
echo "=== Tayyor! ==="
echo "Endi @BotFather da: /mybots -> botingiz -> Bot Settings -> Configure Mini App -> https://$DOMAIN"
echo "Keyin botga /start yozing."
echo "Loglar:        journalctl -u davra -f"
echo "Qayta ishga tushirish: systemctl restart davra"

#!/usr/bin/env bash
# Yangi kodni o'rnatgandan keyin: sudo bash deploy/update.sh
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
[ "${EUID}" -eq 0 ] || { echo "sudo bilan ishga tushiring"; exit 1; }
"$APP_DIR/.venv/bin/pip" install -r "$APP_DIR/requirements.txt" -q
chown -R davra:davra "$APP_DIR"
systemctl restart davra
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1; then echo "✅ Yangilandi va ishlayapti"; exit 0; fi
  sleep 2
done
echo "❌ Xato: journalctl -u davra -n 50"

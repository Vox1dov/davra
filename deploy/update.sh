#!/usr/bin/env bash
# Yangi kodni o'rnatgandan keyin: sudo bash deploy/update.sh
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
[ "${EUID}" -eq 0 ] || { echo "sudo bilan ishga tushiring"; exit 1; }
"$APP_DIR/.venv/bin/pip" install -r "$APP_DIR/requirements.txt" -q
chown -R davra:davra "$APP_DIR"
systemctl restart davra
sleep 3
curl -fsS http://127.0.0.1:8000/health >/dev/null && echo "✅ Yangilandi va ishlayapti" || echo "❌ Xato: journalctl -u davra -n 50"

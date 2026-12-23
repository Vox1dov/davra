import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _int(name: str, default: int = 0) -> int:
    value = os.getenv(name, "").strip()
    return int(value) if value.lstrip("-").isdigit() else default


BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
# Mini App manzili (HTTPS), masalan: https://davra.example.uz
WEBAPP_URL = os.getenv("WEBAPP_URL", "").strip().rstrip("/")
# Izoh va takliflar shu Telegram ID ga boradi
ADMIN_ID = _int("ADMIN_ID")
# Ochiq xonalar e'lon qilinadigan guruh ID si (ixtiyoriy), masalan -1001234567890
ANNOUNCE_CHAT_ID = _int("ANNOUNCE_CHAT_ID")
GROUP_URL = os.getenv("GROUP_URL", "").strip()
CHANNEL_URL = os.getenv("CHANNEL_URL", "").strip()
# Rejadagi postlar (content/plan.json) chiqadigan kanal; bot u yerda admin bo'lishi kerak
POST_CHANNEL = os.getenv("POST_CHANNEL", "@davra_online").strip()

DB_PATH = os.getenv("DB_PATH", str(BASE_DIR / "davra.db"))
HOST = os.getenv("HOST", "0.0.0.0")
PORT = _int("PORT", 8000)
# DEV_MODE=1 bo'lsa, Telegramsiz brauzerda sinash mumkin (faqat sinov uchun!)
DEV_MODE = os.getenv("DEV_MODE", "0") == "1"

WEBAPP_DIR = BASE_DIR / "webapp"
START_RATING = 1000
# Bazaning kunlik zaxira nusxalari
BACKUP_DIR = Path(os.getenv("BACKUP_DIR", str(Path(DB_PATH).resolve().parent / "backups")))

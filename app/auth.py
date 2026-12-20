"""Telegram Mini App initData ni tekshirish.

https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
"""
from __future__ import annotations

import hashlib
import hmac
import json
import time
from urllib.parse import parse_qsl

from . import config

MAX_AGE = 24 * 3600


def validate_init_data(init_data: str) -> dict | None:
    """To'g'ri bo'lsa foydalanuvchi ma'lumotini qaytaradi, aks holda None."""
    if config.DEV_MODE and init_data.startswith("dev:"):
        # dev:<id>:<ism> - faqat DEV_MODE=1 da, brauzerda sinash uchun
        parts = init_data.split(":", 2)
        if len(parts) == 3 and parts[1].isdigit():
            name, _, start = (parts[2] or "Dev").partition("@")  # dev:<id>:<ism>@<start_param>
            u = {"id": int(parts[1]), "first_name": name or "Dev", "language_code": "uz"}
            if start:
                u["_start"] = start
            return u
        return None
    if not init_data or not config.BOT_TOKEN:
        return None
    try:
        pairs = dict(parse_qsl(init_data, strict_parsing=True))
    except ValueError:
        return None
    # "hash" dan boshqa barcha maydonlar (shu jumladan "signature") tekshiruv qatoriga kiradi
    received_hash = pairs.pop("hash", "")
    check_string = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
    secret = hmac.new(b"WebAppData", config.BOT_TOKEN.encode(), hashlib.sha256).digest()
    expected = hmac.new(secret, check_string.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, received_hash):
        return None
    try:
        age = time.time() - int(pairs.get("auth_date", "0") or 0)
    except ValueError:
        return None
    if age > MAX_AGE or age < -300:  # juda eski yoki kelajakdagi sana
        return None
    try:
        user = json.loads(pairs.get("user", "{}"))
    except json.JSONDecodeError:
        return None
    if not isinstance(user, dict) or "id" not in user:
        return None
    if pairs.get("start_param"):  # t.me/<bot>/<app>?startapp=... (manba yoki xona)
        user["_start"] = pairs["start_param"][:64]
    return user

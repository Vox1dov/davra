"""Analitika: DAU/WAU, D1/D7 qaytish, manbalar."""
import asyncio
import os
import tempfile
from datetime import datetime

import aiosqlite
import pytest

from app import api, auth, config, db


@pytest.fixture
def tmpdb(monkeypatch):
    with tempfile.TemporaryDirectory() as d:
        monkeypatch.setattr(config, "DB_PATH", os.path.join(d, "t.db"))
        asyncio.run(db.init())
        yield


def ts(day: str, hour=12) -> int:
    return int(datetime.strptime(day, "%Y-%m-%d").replace(hour=hour, tzinfo=db.TZ).timestamp())


async def add_user(uid, created_day, source=""):
    await db.upsert_user(uid, f"U{uid}")
    async with aiosqlite.connect(config.DB_PATH) as c:
        await c.execute("UPDATE users SET created_at = ?, source = ? WHERE id = ?", (ts(created_day), source, uid))
        await c.commit()


def test_clean_source():
    assert db.clean_source("src_Kanal1") == "kanal1"
    assert db.clean_source("src_tg kanal!") == "tgkanal"
    assert db.clean_source("room_ABC123") == "invite"
    assert db.clean_source("izoh") is None and db.clean_source("") is None and db.clean_source("src_") is None


def test_retention_and_sources(tmpdb):
    today = "2026-12-20"

    async def go():
        # 10-dekabr kogortasi: 4 kishi, 2 tasi ertasi kuni qaytdi, 1 tasi 7-kuni
        for uid in (1, 2, 3, 4):
            await add_user(uid, "2026-12-10", "kanal1" if uid < 3 else "")
            await db.mark_active(uid, "2026-12-10")
        await db.mark_active(1, "2026-12-11")
        await db.mark_active(2, "2026-12-11")
        await db.mark_active(1, "2026-12-17")
        # 18-dekabr kogortasi: 2 kishi, 1 tasi qaytdi
        for uid in (5, 6):
            await add_user(uid, "2026-12-18", "invite")
            await db.mark_active(uid, "2026-12-18")
        await db.mark_active(5, "2026-12-19")
        # 19-dekabr kogortasi: ertasi kun (bugun) hali tugamagan -> D1 da hisoblanmaydi
        await add_user(7, "2026-12-19")
        await db.mark_active(7, "2026-12-19")
        await db.mark_active(7, "2026-12-20")
        # eski foydalanuvchi: ro'yxatdan o'tgan kuni faolligi yo'q -> kogortaga kirmaydi
        await add_user(8, "2026-11-01")
        await db.mark_active(8, "2026-12-11")
        await db.mark_active(8, "2026-12-20")
        await db.mark_active(8, "2026-12-20")  # takror yozilmaydi
        return await db.analytics(today)

    a = asyncio.run(go())
    assert a["dau"] == 2 and a["dau_yesterday"] == 2
    assert a["wau"] == 5  # 14..20: 1(17), 5, 6, 7, 8
    assert a["d1"] == (2, 1)  # 13..19 oralig'idagi kogortalar: faqat 18-dekabr
    assert a["d7"] == (4, 1)  # 6..12: 10-dekabr, 1 tasi 17-da qaytgan
    assert dict(a["sources"]) == {"kanal1": 2, "-": 3, "invite": 2}  # 8 - 30 kundan oldin


def test_api_marks_activity_and_source(tmpdb, monkeypatch):
    monkeypatch.setattr(config, "DEV_MODE", True)
    api._active.clear(); api._seen.clear()

    async def go():
        await api.current_user("dev:9001:Ali@src_tiktok")
        await api.current_user("dev:9001:Ali@src_boshqa")  # manba qayta yozilmaydi
        await api.current_user("dev:9002:Vali")
        u1, u2 = await db.get_user(9001), await db.get_user(9002)
        return u1["source"], u2["source"], await db.analytics()

    s1, s2, a = asyncio.run(go())
    assert s1 == "tiktok" and s2 == ""
    assert a["dau"] == 2


def test_admin_texts_render(tmpdb):
    from app import bot
    asyncio.run(db.mark_active(1))
    text = asyncio.run(bot.admin_stats_text())
    assert "DAU" in text and "D1" in text
    assert "src_kanal1" in bot.admin_links_text()


def test_fresh_until_first_finished_game(tmpdb):
    """"Birinchi o'yin" taklifi faqat birorta o'yinni tugatmagan odamga chiqadi."""
    async def go():
        await db.upsert_user(1, "A")
        a = (await api.me({"id": 1}))["fresh"]
        async with aiosqlite.connect(config.DB_PATH) as c:
            await c.execute("INSERT INTO game_players (game_id, user_id, name, result) VALUES (1, 1, 'A', 'loss')")
            await c.commit()
        return a, (await api.me({"id": 1}))["fresh"]
    assert asyncio.run(go()) == (True, False)


def test_bot_description_fits_telegram_limit():
    from app.i18n import t
    for lang in ("uz", "ru"):
        assert len(t(lang, "bot_desc")) <= 512
        assert len(t(lang, "bot_short")) <= 120

"""Kanalga rejadagi postlarni o'zi joylaydi: content/plan.json + content/videos/.

Vaqti kelganda video kanalga chiqadi, adminga esa Instagram videosi va tayyor matni boradi.
Har bir post faqat bir marta chiqadi (db.posts).
"""
from __future__ import annotations

import asyncio
import html
import json
import logging
from datetime import datetime, timedelta

from aiogram import Bot
from aiogram.exceptions import TelegramBadRequest, TelegramForbiddenError, TelegramRetryAfter
from aiogram.types import FSInputFile

from . import config, db

log = logging.getLogger("davra.autopost")
CONTENT = config.BASE_DIR / "content"
LATE = timedelta(hours=3)  # server shuncha vaqtgacha o'chiq tursa ham post chiqadi, undan keyin eskirgan
UPLOAD_TIMEOUT = 180
_warned: set[str] = set()


def load_plan() -> list[dict]:
    plan = json.loads((CONTENT / "plan.json").read_text(encoding="utf-8"))
    for p in plan:
        p["when"] = datetime.strptime(p["at"], "%Y-%m-%d %H:%M").replace(tzinfo=db.TZ)
    return sorted(plan, key=lambda p: p["when"])


def _video(part: dict) -> FSInputFile:
    return FSInputFile(CONTENT / "videos" / part["video"])


async def _tell_admin(bot: Bot, text: str):
    if config.ADMIN_ID:
        try:
            await bot.send_message(config.ADMIN_ID, text)
        except Exception:
            log.warning("Adminga xabar bormadi")


async def _publish(bot: Bot, post: dict):
    pid, title = post["id"], html.escape(post["title"])
    if not await db.post_claim(pid):
        return
    try:
        part = post["channel"]
        await bot.send_video(config.POST_CHANNEL, _video(part), caption=html.escape(part["text"], quote=False),
                             width=1080, height=1920, supports_streaming=True, request_timeout=UPLOAD_TIMEOUT)
    except (TelegramForbiddenError, TelegramBadRequest, TelegramRetryAfter) as e:
        # Telegram aniq rad etdi: post chiqmagan, muammo tuzalsa keyingi daqiqada qayta urinadi
        await db.post_status(pid, None)
        log.warning("Post chiqmadi %s: %s", pid, e)
        if pid not in _warned:
            _warned.add(pid)
            await _tell_admin(bot, f"⚠️ {title} kanalga chiqmadi. Botni {html.escape(config.POST_CHANNEL)} kanaliga "
                                   "admin qilib, xabar yozishga ruxsat bering, keyin o'zi qayta urinadi.")
        return
    except Exception:
        # Javob kelmadi: post chiqqan bo'lishi ham mumkin, ikki marta chiqmasligi uchun qayta urinmaydi
        await db.post_status(pid, "unknown")
        log.exception("Post natijasi noma'lum: %s", pid)
        await _tell_admin(bot, f"⚠️ {title}: Telegram javob bermadi. Kanalni ochib, post chiqqanini tekshiring.")
        return
    await db.post_status(pid, "sent")
    log.info("Kanalga chiqdi: %s", pid)
    ig = post.get("instagram")
    if not (ig and config.ADMIN_ID):
        await _tell_admin(bot, f"✅ {title} kanalga chiqdi.")
        return
    try:
        await bot.send_video(config.ADMIN_ID, _video(ig), width=1080, height=1920, request_timeout=UPLOAD_TIMEOUT,
                             caption=f"✅ {title} kanalga chiqdi. Endi shu videoni Instagramga qo'ying, matni pastda 👇")
        await bot.send_message(config.ADMIN_ID, f"<pre>{html.escape(ig['text'], quote=False)}</pre>")
    except Exception:
        log.exception("Instagram videosi adminga bormadi: %s", pid)
        await _tell_admin(bot, f"✅ {title} kanalga chiqdi, lekin Instagram videosini yubora olmadim.")


async def run_due(bot: Bot, now: datetime | None = None):
    now = now or datetime.now(db.TZ)
    done = await db.post_statuses()
    for post in load_plan():
        if post["id"] not in done and post["when"] <= now < post["when"] + LATE:
            await _publish(bot, post)


async def loop(bot: Bot):
    while True:
        try:
            await run_due(bot)
        except Exception:
            log.exception("Kanal rejasida xato")
        await asyncio.sleep(60)


async def can_post(bot: Bot) -> bool:
    try:
        me = await bot.get_chat_member(config.POST_CHANNEL, bot.id)
        return bool(getattr(me, "can_post_messages", False))
    except Exception:
        return False


async def status_text(bot: Bot, now: datetime | None = None) -> str:
    now = now or datetime.now(db.TZ)
    ok = await can_post(bot)
    channel = html.escape(config.POST_CHANNEL)
    lines = ["🗓 <b>Kanal rejasi</b>", "",
             f"✅ Bot {channel} kanaliga yoza oladi" if ok else
             f"❌ Bot {channel} kanaliga yoza olmaydi: uni kanalga admin qiling", ""]
    done = await db.post_statuses()
    for p in load_plan():
        st = done.get(p["id"])
        if st == "sent":
            mark = "✅"
        elif st:
            mark = "❓"
        else:
            mark = "⏳" if now < p["when"] + LATE else "➖"
        lines.append(f"{mark} {p['when']:%d.%m %H:%M} · {html.escape(p['title'])}")
    return "\n".join(lines)

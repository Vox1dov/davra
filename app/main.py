"""Davra: bot va Mini App serverini birga ishga tushiradi.

    python -m app.main
"""
from __future__ import annotations

import asyncio
import contextlib
import logging
import sys
import time

import uvicorn
from aiogram import Bot, Dispatcher
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.fsm.storage.memory import MemoryStorage
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import api, chat, config, db
from . import bot as botmod
from .duel import duels
from .rooms import manager

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("davra")


async def _cleanup_loop():
    while True:
        await asyncio.sleep(600)
        manager.cleanup()


async def _flush_loop():
    while True:
        await asyncio.sleep(1.0)
        try:
            await manager.tick()
        except Exception:
            log.exception("Fon tsiklida xato")
        try:
            await manager.flush()
        except Exception:
            log.exception("Xonalarni saqlashda xato")
        try:
            await duels.tick()
        except Exception:
            log.exception("Duel tsiklida xato")


async def _backup_loop():
    """Har kuni bazaning zaxira nusxasi; oxirgi 7 tasi saqlanadi."""
    folder = config.BACKUP_DIR
    while True:
        try:
            folder.mkdir(parents=True, exist_ok=True)
            name = folder / f"davra-{time.strftime('%Y%m%d')}.db"
            if not name.exists():
                await asyncio.to_thread(db.backup_to, str(name))
                log.info("Zaxira nusxa: %s", name)
                for old in sorted(folder.glob("davra-*.db"))[:-7]:
                    old.unlink()
        except Exception:
            log.exception("Zaxira nusxa olinmadi")
        await asyncio.sleep(3600)


@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    sys.setswitchinterval(0.0005)  # bot o'ylayotganda ham so'rovlarga tez navbat tegsin (standart 0.005)
    await db.init()
    await manager.restore()
    tasks = [asyncio.create_task(_cleanup_loop()), asyncio.create_task(_flush_loop()),
             asyncio.create_task(_backup_loop())]
    bot = None
    if config.BOT_TOKEN:
        bot = Bot(config.BOT_TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
        me = await bot.get_me()
        botmod.BOT_USERNAME = me.username or ""
        manager.notifier = botmod.make_notifier(bot)
        manager.announcer = botmod.make_announcer(bot)
        duels.on_join = botmod.make_duel_notifier(bot)
        chat.on_report = botmod.make_chat_report(bot)
        await botmod.setup_commands(bot)
        await botmod.setup_branding(bot)
        dp = Dispatcher(storage=MemoryStorage())
        dp.include_router(botmod.router)
        tasks.append(asyncio.create_task(dp.start_polling(bot, handle_signals=False)))
        log.info("Bot ishga tushdi: @%s", botmod.BOT_USERNAME)
    else:
        log.warning("BOT_TOKEN yo'q: faqat Mini App serveri ishlaydi")
    try:
        yield
    finally:
        for task in tasks:
            task.cancel()
        await manager.flush()
        if bot:
            await bot.session.close()


app = FastAPI(title="Davra", lifespan=lifespan)
app.include_router(api.router)
app.include_router(api.ws_router)


class Static(StaticFiles):
    """`?v=` li fayl hech qachon o'zgarmaydi: telefon uni qayta so'ramaydi, ilova tez ochiladi."""

    def file_response(self, full_path, stat_result, scope, status_code=200):
        r = super().file_response(full_path, stat_result, scope, status_code)
        r.headers["Cache-Control"] = ("public, max-age=31536000, immutable" if b"v=" in scope.get("query_string", b"")
                                      else "public, max-age=3600, stale-while-revalidate=604800")
        return r


app.mount("/static", Static(directory=config.WEBAPP_DIR), name="static")


@app.get("/")
async def index():
    return FileResponse(config.WEBAPP_DIR / "index.html", headers={"Cache-Control": "no-cache"})


@app.get("/health")
async def health():
    return {"ok": True}


if __name__ == "__main__":
    uvicorn.run("app.main:app", host=config.HOST, port=config.PORT, proxy_headers=True, forwarded_allow_ips="*")

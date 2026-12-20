"""Davra: bot va Mini App serverini birga ishga tushiradi.

    python -m app.main
"""
from __future__ import annotations

import asyncio
import contextlib
import logging

import uvicorn
from aiogram import Bot, Dispatcher
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.fsm.storage.memory import MemoryStorage
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import api, config, db
from . import bot as botmod
from .rooms import manager

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("davra")


async def _cleanup_loop():
    while True:
        await asyncio.sleep(600)
        manager.cleanup()


@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    await db.init()
    tasks = [asyncio.create_task(_cleanup_loop())]
    bot = None
    if config.BOT_TOKEN:
        bot = Bot(config.BOT_TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
        me = await bot.get_me()
        botmod.BOT_USERNAME = me.username or ""
        manager.notifier = botmod.make_notifier(bot)
        manager.announcer = botmod.make_announcer(bot)
        await botmod.setup_commands(bot)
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
        if bot:
            await bot.session.close()


app = FastAPI(title="Davra", lifespan=lifespan)
app.include_router(api.router)
app.include_router(api.ws_router)
app.mount("/static", StaticFiles(directory=config.WEBAPP_DIR), name="static")


@app.get("/")
async def index():
    return FileResponse(config.WEBAPP_DIR / "index.html", headers={"Cache-Control": "no-cache"})


@app.get("/health")
async def health():
    return {"ok": True}


if __name__ == "__main__":
    uvicorn.run("app.main:app", host=config.HOST, port=config.PORT, proxy_headers=True, forwarded_allow_ips="*")

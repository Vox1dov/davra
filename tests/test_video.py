"""Bot orqali to'liq video: admin /video, odam /start video_N."""
import asyncio
import os
import tempfile
from types import SimpleNamespace as NS

import pytest

from app import bot, config, db


@pytest.fixture(autouse=True)
def tmpdb(monkeypatch):
    with tempfile.TemporaryDirectory() as d:
        monkeypatch.setattr(config, "DB_PATH", os.path.join(d, "t.db"))
        monkeypatch.setattr(config, "ADMIN_ID", 1)
        monkeypatch.setattr(config, "WEBAPP_URL", "https://x.uz")
        monkeypatch.setattr(bot, "BOT_USERNAME", "davra_bot")
        asyncio.run(db.init())
        yield


class Msg:
    def __init__(self, uid, reply=None, fail=False):
        self.from_user = NS(id=uid, first_name="A", last_name="", username="", language_code="uz")
        self.chat, self.reply_to_message, self.out, self.fail = NS(id=uid), reply, [], fail
        self.bot = self

    async def set_chat_menu_button(self, **k):
        pass

    async def answer(self, text, **k):
        self.out.append(("text", text))

    async def answer_video(self, fid, **k):
        if self.fail:
            raise RuntimeError("telegram")
        self.out.append(("video", fid, k["caption"], k["reply_markup"] is not None))


def clip(**k):
    return NS(**{"animation": None, "video": None, "caption": None, "html_text": "", **k})


def start(m, arg):
    return bot.cmd_start(m, NS(args=arg), NS(clear=lambda: asyncio.sleep(0)))


def test_video_goes_to_new_user_and_is_counted():
    async def go():
        a = Msg(1, clip(video=NS(file_id="F1"), caption="Topa olasizmi?", html_text="<b>Topa</b> olasizmi?"))
        await bot.cmd_video(a)
        assert "https://t.me/davra_bot?start=video_1" in a.out[0][1]
        u = Msg(50)
        await start(u, "video_1")
        assert u.out == [("video", "F1", "<b>Topa</b> olasizmi?", True)]
        assert (await db.get_user(50))["source"] == "video_1"
        v = (await db.list_videos())[0]
        assert (v["sent"], v["users"]) == (1, 1)
        text = await bot.admin_videos_text()
        assert "yangi odam: 1" in text and "&lt;b" not in text
    asyncio.run(go())


@pytest.mark.parametrize("arg", ["video_99", "video_", "video_abc", "video_-1", "video_²"])
def test_missing_video_still_offers_games(arg):
    u = Msg(51)
    asyncio.run(start(u, arg))
    assert len(u.out) == 1 and "o'yinlar shu yerda" in u.out[0][1]


def test_telegram_error_does_not_break_start():
    async def go():
        await bot.cmd_video(Msg(1, clip(video=NS(file_id="F1"))))
        u = Msg(52, fail=True)
        await start(u, "video_1")
        assert u.out[0][0] == "text" and (await db.list_videos())[0]["sent"] == 0
    asyncio.run(go())


def test_only_admin_and_only_video():
    async def go():
        x = Msg(2, clip(video=NS(file_id="F")))
        await bot.cmd_video(x)
        y = Msg(1, clip())
        await bot.cmd_video(y)
        assert x.out == [] and "video emas" in y.out[0][1] and await db.list_videos() == []
    asyncio.run(go())

"""/start: faqat bitta xabar ketadi (o'chiriladigan oraliq xabar suhbatni sakratardi)."""
import asyncio
import os
import tempfile
from types import SimpleNamespace as NS

import pytest

from app import bot, config, db


class Msg:
    def __init__(self, uid):
        self.from_user = NS(id=uid, first_name="A", last_name="", username="", language_code="uz")
        self.chat, self.bot, self.out = NS(id=uid), self, []

    async def set_chat_menu_button(self, **k):
        pass

    async def answer(self, text, **k):
        self.out.append("text")

        async def delete():
            self.out.append("delete")
        return NS(delete=delete)

    async def answer_photo(self, photo, **k):
        self.kb = k["reply_markup"].inline_keyboard
        self.out.append("photo")
        return NS(photo=[NS(file_id="f")])


@pytest.mark.parametrize("uid", [1, 5])  # admin va oddiy odam
@pytest.mark.parametrize("arg", [None, "src_kanal"])
def test_start_sends_one_message(monkeypatch, uid, arg):
    async def clear():
        pass
    with tempfile.TemporaryDirectory() as d:
        monkeypatch.setattr(config, "DB_PATH", os.path.join(d, "t.db"))
        monkeypatch.setattr(config, "ADMIN_ID", 1)
        monkeypatch.setattr(config, "WEBAPP_URL", "https://x.uz")
        monkeypatch.setattr(bot, "_banner_id", None)
        asyncio.run(db.init())
        m = Msg(uid)
        for _ in range(2):  # qayta bosilganda ham
            asyncio.run(bot.cmd_start(m, NS(args=arg), NS(clear=clear)))
        assert m.out == ["photo", "photo"]
        # birinchi tugma shashka menyusini, ikkinchisi hamma o'yinni ochadi
        assert m.kb[0][0].web_app.url == "https://x.uz/?play=shashka"
        assert m.kb[1][0].web_app.url == "https://x.uz/"


@pytest.mark.parametrize("arg", ["src_insta", "src_youtube"])
def test_puzzle_visitors_get_puzzle_button(monkeypatch, tmp_path, arg):
    """Instagram va YouTube'dan kelganlarga birinchi tugma jumboqlar ro'yxatini ochadi."""
    async def clear():
        pass
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))
    monkeypatch.setattr(config, "WEBAPP_URL", "https://x.uz")
    monkeypatch.setattr(bot, "_banner_id", None)
    asyncio.run(db.init())
    m = Msg(5)
    asyncio.run(bot.cmd_start(m, NS(args=arg), NS(clear=clear)))
    assert [r[0].web_app.url for r in m.kb[:2]] == ["https://x.uz/?play=jumboq", "https://x.uz/"]

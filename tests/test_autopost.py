"""Kanal rejasi: vaqtida, bir marta, xatoda takrorlanmasdan."""
import asyncio
import os
import tempfile
from datetime import timedelta
from types import SimpleNamespace as NS

import pytest
from aiogram.exceptions import TelegramForbiddenError

from app import autopost, config, db


@pytest.fixture(autouse=True)
def env(monkeypatch):
    with tempfile.TemporaryDirectory() as d:
        monkeypatch.setattr(config, "DB_PATH", os.path.join(d, "t.db"))
        monkeypatch.setattr(config, "ADMIN_ID", 1)
        autopost._warned.clear()
        asyncio.run(db.init())
        yield


class Bot:
    id = 9

    def __init__(self, err=None, can=True):
        self.err, self.can, self.videos, self.texts = err, can, [], []

    async def send_video(self, chat, video, **k):
        if chat != 1 and self.err:
            raise self.err
        self.videos.append((chat, video.path.name, k["caption"]))

    async def send_message(self, chat, text, **k):
        self.texts.append((chat, text))

    async def get_chat_member(self, chat, uid):
        return NS(can_post_messages=self.can)


FIRST = autopost.load_plan()[0]
run = lambda b, dt: asyncio.run(autopost.run_due(b, FIRST["when"] + dt))  # noqa: E731


def test_plan_is_valid():
    plan = autopost.load_plan()
    assert len({p["id"] for p in plan}) == len(plan)
    for p in plan:
        for part in (p["channel"], p["instagram"]):
            f = autopost.CONTENT / "videos" / part["video"]
            assert 0 < f.stat().st_size < 50 * 2 ** 20  # bot yuboradigan fayl chegarasi
        assert len(p["channel"]["text"]) <= 1024
        n = p["title"].split("-")[0]
        assert p["channel"]["video"] == f"{n}_kanal_yechim.mp4"
        assert p["instagram"]["video"] == f"{n}_instagram_jumboq.mp4"
        assert p["channel"]["text"].startswith(f"🧩 {n}-") and p["instagram"]["text"].startswith(f"{n}-")


def test_posts_once_on_time():
    b = Bot()
    run(b, timedelta(minutes=-1))
    assert not b.videos
    run(b, timedelta(0))
    run(b, timedelta(minutes=1))
    assert [v[:2] for v in b.videos] == [("@davra_online", "3_kanal_yechim.mp4"), (1, "3_instagram_jumboq.mp4")]
    assert "#shashka" in b.texts[0][1]


def test_stale_post_is_skipped():
    b = Bot()
    run(b, autopost.LATE)
    assert not b.videos


def test_not_admin_retries_and_warns_once():
    b = Bot(err=TelegramForbiddenError(method=None, message="not a member"))
    run(b, timedelta(0))
    run(b, timedelta(minutes=1))
    assert not b.videos and len(b.texts) == 1
    b.err = None
    run(b, timedelta(minutes=2))
    assert len(b.videos) == 2


def test_unknown_result_is_not_repeated():
    b = Bot(err=TimeoutError())
    run(b, timedelta(0))
    b.err = None
    run(b, timedelta(minutes=1))
    assert not b.videos and len(b.texts) == 1


@pytest.mark.parametrize("can,mark", [(True, "✅ Bot"), (False, "❌ Bot")])
def test_status(can, mark):
    text = asyncio.run(autopost.status_text(Bot(can=can), FIRST["when"] - timedelta(hours=1)))
    assert mark in text and text.count("⏳") == len(autopost.load_plan())

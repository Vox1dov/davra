"""Shashka bali: jadval, eski o'yinlar hisobi, tashlab ketish, jumboq va reyting ro'yxati."""
import asyncio
import re
import sqlite3
from pathlib import Path

import pytest

from app import bal, config, db, jumboq, rooms

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture
def base(monkeypatch, tmp_path):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))
    asyncio.run(db.init())
    for uid, name in ((1, "Ali"), (2, "Vali"), (3, "Gani")):
        asyncio.run(db.upsert_user(uid, name))


async def play(uid, result, bot=None, moves=20, other=2, game="shashka"):
    opp = {"user_id": None, "name": bot, "is_bot": True} if bot else {"user_id": other, "name": "x"}
    back = {"win": "loss", "loss": "win"}.get(result, "draw")
    await db.save_game(game, "R", bool(bot), moves, [{"user_id": uid, "name": "a", "result": result}, {**opp, "result": back}])


async def my(uid):
    return (await db.shashka_top(uid, 5))["me"]


def test_points_match_rivals():
    assert bal.BOT == {rooms.SH_RIVALS[lv]: i + 1 for i, lv in enumerate(("easy", "medium", "hard"))}


@pytest.mark.parametrize("bot,points", [("Nevara", 1), ("Bobo", 2), ("Qora Burgut", 3), ("Eski bot", 2), (None, 7)])
def test_table(bot, points):
    d = lambda r: bal.delta(bool(bot), 20, bot, r)
    assert (d("win"), d("loss"), d("draw")) == (points, -points, 0)


def test_games_change_bal(base):
    async def run():
        assert await my(1) == {"bal": 100, "place": None}
        await play(1, "win", "Qora Burgut")
        await play(1, "loss", "Nevara")
        await play(1, "loss", "Bobo", moves=5)  # juda qisqa: hisoblanmaydi
        await play(1, "win", game="chess")       # boshqa o'yin
        assert await my(1) == {"bal": 102, "place": 1}
        await play(1, "win")
        assert (await my(1))["bal"] == 109 and (await my(2)) == {"bal": 93, "place": 2}
        for _ in range(20):
            await play(1, "win")
        assert (await my(2))["bal"] == 0  # minusga tushmaydi
        assert (await db.get_user(1))["rating"] == config.START_RATING  # umumiy reytingga aloqasi yo'q
        top = await db.shashka_top(2, 5)
        assert [(r["name"], r["bal"], r["me"]) for r in top["rows"]] == [("Ali", 249, False), ("Vali", 0, True)]
    asyncio.run(run())


def test_puzzle_once(base):
    async def run():
        await db.jumboq_mark(1, 7, False, 3)
        assert (await my(1))["place"] is None
        await asyncio.gather(*(db.jumboq_mark(1, 7, True, 3) for _ in range(4)))
        await db.jumboq_mark(1, 7, False, 3)
        assert (await my(1))["bal"] == 103 and await db.jumboq_solved(1) == [7]
    asyncio.run(run())
    assert {p["n"]: p["bal"] for p in jumboq.base()} == {**dict.fromkeys(range(1, 7), 1), 7: 3, 8: 2}


def test_old_games_counted_once(base):
    async def fill():
        await play(1, "win", "Bobo")
        await play(1, "win", "Botir")  # daraja yozilmagan eski o'yin
        await play(3, "loss", other=1)
        await play(2, "draw", other=3)
        await db.jumboq_mark(1, 7, True, 3)
        await db.jumboq_mark(2, 8, True, 2)
    asyncio.run(fill())
    want = {1: 114, 2: 102, 3: 93}
    read = lambda: dict(sqlite3.connect(config.DB_PATH).execute("SELECT user_id, bal FROM shashka_bal"))
    assert read() == want
    c = sqlite3.connect(config.DB_PATH)
    c.execute("DROP TABLE shashka_bal")
    c.commit()
    asyncio.run(db.init())  # yangilanishdan keyingi birinchi ishga tushish
    assert read() == want
    asyncio.run(db.init())  # keyingi ishga tushishlarda qayta qo'shilmaydi
    assert read() == want


@pytest.mark.parametrize("game,plies,want", [("shashka", 8, 97), ("shashka", 5, 100)])
def test_abandoned_bot_game(base, monkeypatch, game, plies, want):
    async def run():
        m = rooms.RoomManager()
        r = await m.create({"id": 1, "first_name": "Ali"}, game, True, "hard")
        r.game.move_count = plies
        await m.tick()
        assert r.code in m.rooms and (await my(1))["bal"] == 100
        r.away_since -= rooms.BOT_AWAY
        await m.tick()
        await m.tick()
        assert r.code not in m.rooms and (await my(1))["bal"] == want
    asyncio.run(run())


def test_history(base):
    async def run():
        await play(1, "win", "Bobo")
        await play(1, "loss", "Bobo")
        await play(1, "win", "Bobo", moves=3)  # hisoblanmaydi
        await play(1, "win", "Botir")
        await play(1, "win", game="chess")
        await db.shashka_abandoned(1, 9, "Qora Burgut")
        await play(1, "loss", other=3)
        await db.jumboq_mark(1, 7, True, 3)
        h = await db.shashka_history(1)
        g = lambda k: tuple(h["groups"][k][x] for x in ("win", "loss", "draw", "bal"))
        assert (g("Bobo"), g("old"), g("Qora Burgut"), g("friend"), g("Nevara")) == (
            (1, 1, 0, 0), (1, 0, 0, 2), (0, 1, 0, -3), (0, 1, 0, -7), (0, 0, 0, 0))
        assert h["puzzles"] == {"solved": 1, "all": 8, "bal": 3} and h["bal"] == 95
        assert len(h["last"]) == 3 and {"Gani", "Qora Burgut"} <= {x["name"] for x in h["last"]}
        assert [x["name"] for x in h["last"] if x["left"]] == ["Qora Burgut"]
        other = await db.shashka_history(2)
        assert other["last"] == [] and other["bal"] == 100
    asyncio.run(run())


def test_info_for_every_game():
    js, info = (ROOT / "webapp/app.js").read_text(), (ROOT / "webapp/info.js").read_text()
    for g in re.findall(r'"(\w+)"', re.search(r"const HOME_ROWS = (.+);", js)[1]):
        assert len(re.findall(rf"^  {g}: \[", info, re.M)) == 2, g  # o'zbekcha va ruscha

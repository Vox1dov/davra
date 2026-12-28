"""Shashka bali: jadval, eski o'yinlar hisobi, tashlab ketish, jumboq va reyting ro'yxati."""
import asyncio
import re
import sqlite3
from pathlib import Path

import pytest

from app import api, bal, config, db, duel, jumboq, rooms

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
    return (await db.bal_top("shashka", uid, 5))["me"]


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
        top = await db.bal_top("shashka", 2, 5)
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
    read = lambda: dict(sqlite3.connect(config.DB_PATH).execute("SELECT user_id, bal FROM game_bal WHERE game = 'shashka'"))
    assert read() == want
    c = sqlite3.connect(config.DB_PATH)
    c.execute("DROP TABLE game_bal")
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
        await db.bot_abandoned("shashka", 1, 9, "hard", "Qora Burgut")
        await play(1, "loss", other=3)
        await db.jumboq_mark(1, 7, True, 3)
        h = await db.bal_history("shashka", 1)
        g = lambda k: tuple(h["groups"][k][x] for x in ("win", "loss", "draw", "bal"))
        assert (g("Bobo"), g("old"), g("Qora Burgut"), g("friend"), g("Nevara")) == (
            (1, 1, 0, 0), (1, 0, 0, 2), (0, 1, 0, -3), (0, 1, 0, -7), (0, 0, 0, 0))
        assert h["puzzles"] == {"solved": 1, "all": 8, "bal": 3} and h["bal"] == 95
        assert len(h["last"]) == 3 and {"Gani", "Qora Burgut"} <= {x["name"] for x in h["last"]}
        assert [x["name"] for x in h["last"] if x["left"]] == ["Qora Burgut"]
        other = await db.bal_history("shashka", 2)
        assert other["last"] == [] and other["bal"] == 100
    asyncio.run(run())


def test_info_for_every_game():
    js, info = (ROOT / "webapp/app.js").read_text(), (ROOT / "webapp/info.js").read_text()
    for g in re.findall(r'"(\w+)"', re.search(r"const HOME_ROWS = (.+);", js)[1]):
        assert len(re.findall(rf"^  {g}: \[", info, re.M)) == 2, g  # o'zbekcha va ruscha


# ---------- hamma o'yin ----------
def test_same_points_everywhere(base):
    async def run():
        for g in bal.GAMES[1:]:
            for i, lv in enumerate(bal.LEVELS):
                for res, k in (("win", 1), ("loss", -1), ("draw", 0)):
                    assert bal.level_delta(g, True, 20, lv, res) == k * (i + 1)
            assert bal.level_delta(g, False, 1, "easy", "loss") == -7
        ps = lambda a, b: [{"user_id": 1, "name": "Ali", "result": a}, {"user_id": 2, "name": "Vali", "result": b}]
        out = await db.save_game("chess", "R", False, 30, ps("win", "loss"))
        assert out == {1: {"d": 7, "bal": 107, "place": 1}, 2: {"d": -7, "bal": 93, "place": 2}}
        assert (await db.bal_top("narda", 1, 5)) == {"rows": [], "me": {"bal": 100, "place": None}}
        for _ in range(15):
            out = await db.save_game("chess", "R", False, 30, ps("win", "loss"))
        assert out[2] == {"d": 0, "bal": 0, "place": 2}
        await db.save_game("chess", "R", True, 30, [{"user_id": 2, "name": "Vali", "result": "win"}, {"user_id": None, "is_bot": True, "name": "Botir", "result": "loss"}], level="hard")
        await db.bot_abandoned("chess", 2, 9, "easy", "Botir")
        h = await db.bal_history("chess", 2)
        assert h["bal"] == 2 and h["groups"]["hard"]["bal"] == 3 and h["groups"]["friend"]["loss"] == 16
        assert [(x["left"], x["level"], x["bal"]) for x in h["last"][:2]] == [(True, "easy", -1), (False, "hard", 3)]
        assert (await db.bal_top("shashka", 1, 5))["rows"] == []  # o'yinlar aralashmaydi
    asyncio.run(run())


def test_first_and_last_of_many():
    P = lambda *a: [{"result": r, "score": s} for r, s in a]
    assert bal.ranks("durak", P(("win", 2), ("loss", 0), ("win", 1), ("win", 3))) == [0, -1, 1, 0]
    assert bal.ranks("k108", P(("win", 20), ("loss", 110), ("loss", 60))) == [1, -1, 0]
    assert bal.ranks("bura", P(("win", 4), ("loss", 12), ("win", 7))) == [1, -1, 0]
    assert bal.ranks("domino", P(("loss", 60), ("win", 101), ("loss", 30))) == [0, 1, -1]
    assert bal.ranks("domino", P(("draw", 60), ("draw", 60), ("draw", 30))) == [0, 0, 0]


def test_old_table_is_moved(base):
    c = sqlite3.connect(config.DB_PATH)
    c.executescript("DROP TABLE game_bal; CREATE TABLE shashka_bal (user_id INTEGER PRIMARY KEY, bal INTEGER, at INTEGER); INSERT INTO shashka_bal VALUES (1, 143, 5), (2, 88, 6);")
    c.close()
    for _ in range(2):
        asyncio.run(db.init())
    top = asyncio.run(db.bal_top("shashka", 1, 5))
    assert [r["bal"] for r in top["rows"]] == [143, 88] and top["me"] == {"bal": 143, "place": 1}


@pytest.mark.parametrize("game", [g for g in bal.GAMES if g not in ("minora", "qochdi")])
def test_every_room_game_gives_bal(base, monkeypatch, game):
    """Bot bilan haqiqiy xona: taslim bo'lganda natijada bal o'zgarishi bor va bazaga yozilgan."""
    async def run():
        m = rooms.RoomManager()
        r = await m.create({"id": 1, "first_name": "Ali"}, game, True, "hard")
        monkeypatch.setattr(type(r.game), "move_count", 12, raising=False)
        r.game.__dict__.pop("move_count", None)
        await m.resign(r.code, 1)
        me = next(p for p in r.result["players"] if p["user_id"] == 1)
        assert me["bal"] == {"d": -3, "bal": 97, "place": 1}
    asyncio.run(run())


def test_solo_games(base, monkeypatch):
    async def run():
        u = {"id": 1}
        Q, M = api.QochdiIn, api.MinoraIn
        assert (await api.qochdi_finish(Q(level=2, wins=2), u))["bal"] == {"d": 3, "bal": 103, "place": 1}
        assert (await api.qochdi_finish(Q(level=1, wins=1), u))["bal"]["d"] == 0
        assert (await api.qochdi_finish(Q(level=1, wins=0, left=True), u))["bal"]["d"] == -2
        m = lambda **k: api.minora_finish(M(**{"floors": 14, "score": 100, "lv": 2, **k}), u)
        assert "bal" not in (await m(res="win"))  # boshlanmagan o'yin
        now = api.time.monotonic()
        go = lambda: api._minora.__setitem__(1, now - 60)
        go(); assert (await m(res="win"))["bal"]["bal"] == 103
        go(); assert "bal" not in (await m(res="win", floors=11))  # Bobodan past qurib yutib bo'lmaydi
        go(); assert (await m(res="loss", floors=0))["bal"]["bal"] == 100
        go(); assert "bal" not in (await m())  # eski ilova
        d = duel.duels.create(u, "minora", 0)
        duel.duels.enter(d.code, {"id": 2, "first_name": "Vali"})
        d.state, d.win = "end", 2
        await api._duel_end(d)
        assert d.view(d.players[0], 0)["bal"] == {"d": -7, "bal": 93, "place": 2} and d.bal[2]["bal"] == 107
    asyncio.run(run())


def test_end_buttons_are_the_same_everywhere():
    js = (ROOT / "webapp/app.js").read_text()
    assert js.count("${endBtns(r") + js.count("= endBtns(r") == 9 and "endInner(r, canSet" in js  # 8 o'yin (shaxmatda ikki joy) va shashka
    assert not re.search(r"rating_delta\b", js)  # natijada faqat o'yin bali


def test_old_games_enter_every_rating(base):
    """Reyting chiqquncha o'ynaganlar ham ro'yxatda; yangilanishdan keyingi o'yin ikki marta hisoblanmaydi."""
    async def run():
        T0 = 1_700_000_000
        async def old(game, at, ps, vs_bot=0, moves=20):
            async with db._connect() as c:
                gid = (await c.execute("INSERT INTO games (game, room_code, vs_bot, moves, finished_at) VALUES (?, 'R', ?, ?, ?)", (game, vs_bot, moves, at))).lastrowid
                for uid, name, score, res in ps:
                    await c.execute("INSERT INTO game_players (game_id, user_id, name, is_bot, score, result) VALUES (?, ?, ?, ?, ?, ?)", (gid, uid, name, int(not uid), score, res))
                await c.commit()
        await db.save_game("chess", "R", False, 30, [{"user_id": 1, "name": "Ali", "result": "win"}, {"user_id": 2, "name": "Vali", "result": "loss"}])
        await old("chess", T0, [(1, "Ali", 0, "win"), (2, "Vali", 0, "loss")])
        await old("pool", T0, [(1, "Ali", 8, "win"), (None, "Botir", 2, "loss")], vs_bot=1)
        await old("pool", T0, [(1, "Ali", 0, "loss"), (None, "Botir", 0, "win")], vs_bot=1, moves=2)  # hisoblanmaydi
        await old("durak", T0, [(1, "Ali", 1, "win"), (2, "Vali", 2, "win"), (3, "Guli", 0, "loss")])
        await old("domino", T0, [(1, "Ali", 101, "win"), (2, "Vali", 60, "loss"), (3, "Guli", 101, "win"), (4, "Soli", 60, "loss")])
        for _ in range(16):
            await old("sea", T0, [(1, "Ali", 0, "loss"), (2, "Vali", 9, "win")])
        await db.minora_save(3, 9, 100)
        for w in (True, False, True):
            await db.qochdi_save(2, w)
        async with db._connect() as c:
            await c.execute("PRAGMA user_version = 0")
            await c.commit()
        for _ in range(2):
            await db.init()
        async with db._connect() as c:
            got = {(g, u): b for g, u, b in await (await c.execute("SELECT game, user_id, bal FROM game_bal")).fetchall()}
        assert got == {("chess", 1): 114, ("chess", 2): 86, ("pool", 1): 102, ("durak", 1): 107, ("durak", 2): 100, ("durak", 3): 93,
                       ("domino", 1): 107, ("domino", 2): 93, ("domino", 3): 107, ("domino", 4): 93, ("sea", 1): 0, ("sea", 2): 212,
                       ("minora", 3): 100, ("qochdi", 2): 104}
        h = await db.bal_history("pool", 1)
        assert h["groups"]["old"] == {"win": 1, "loss": 0, "draw": 0, "bal": 2} and h["last"][0]["level"] == "old"
        h = await db.bal_history("qochdi", 2)
        assert h["groups"]["old"]["bal"] == 4 and h["last"] == []
        assert sum(g["bal"] for g in (await db.bal_history("sea", 1))["groups"].values()) == -100
    asyncio.run(run())

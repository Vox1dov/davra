"""Shashka jumboqlari: yagona yechim, ro'yxat tartibi, admin qo'shishi, belgilash va fayllar."""
import asyncio
import re
from pathlib import Path
from types import SimpleNamespace as NS

import pytest
from fastapi import HTTPException

from app import api, bot, config, db, jumboq

ROOT = Path(__file__).resolve().parent.parent
NEW = "JUMBOQ 9 green p1 2 ......../..b.b.b./......../b.b...../.......w/w.w...../.w....../w......."


@pytest.fixture
def base(monkeypatch, tmp_path):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))
    monkeypatch.setattr(config, "ADMIN_ID", 1)
    monkeypatch.setattr(config, "WEBAPP_URL", "https://x.uz")
    asyncio.run(db.init())


def test_every_puzzle_has_one_solution():
    ps = jumboq.base()
    assert [p["n"] for p in ps] == [1, 2, 3, 4, 5, 6, 7, 8]
    for p in ps:
        assert len(p["line"]) == 2 * p["k"] - 1 and len(p["moves"]) == p["k"]
        for i, legal in enumerate(p["moves"]):  # yechim har doim ruxsat etilgan yurishlar ichida
            assert "".join(p["line"][2 * i][:2]) in legal
        assert len(p["line"][-1]) >= 5  # oxirida kamida 4 ta urish


@pytest.mark.parametrize("bad", [
    "JUMBOQ 9 green p1 2", "JUMBOQ 9 pink p1 2 " + NEW.split()[-1], "JUMBOQ 9 green p1 3 " + NEW.split()[-1],
    "JUMBOQ 9 green p1 2 w......./......../......../......../......../......../......../........",
    "JUMBOQ 9 green p1 1 ......../......../......../..b...../......../......../.w....../........",
    "JUMBOQ 9 green p1 9 " + NEW.split()[-1],
])
def test_wrong_puzzles_refused(bad):
    with pytest.raises(ValueError):
        jumboq.build(*jumboq.parse(bad))


def test_admin_adds_and_newest_is_first(base):
    out = []

    async def send(text, uid=1):
        async def answer(t, **k):
            out.append(t)

        async def clear():
            pass
        await bot.admin_jumboq(NS(text=text, answer=answer, from_user=NS(id=uid)), NS(clear=clear))

    async def run():
        ns = lambda: api.jumboq_list({"id": 5})
        assert [p["n"] for p in (await ns())["list"]] == [8, 7, 6, 5, 4, 3, 2, 1]
        await send(NEW)
        assert out[-1].startswith("✅") and [p["n"] for p in (await ns())["list"]][:2] == [9, 8]
        await send(NEW)
        assert "allaqachon" in out[-1]
        await send(NEW.replace(" 9 ", " 3 "))
        assert "allaqachon" in out[-1]
        await api.jumboq_mark(api.JumboqIn(n=9, solved=True), {"id": 5})
        await send("JUMBOQ 9 -")
        await send("JUMBOQ 8 -")
        assert out[-2].startswith("🗑") and "o'chmaydi" in out[-1]
        r = await ns()
        assert r["list"][0]["n"] == 8 and r["solved"] == []
    asyncio.run(run())
    assert bot.is_admin(NS(from_user=NS(id=1))) and not bot.is_admin(NS(from_user=NS(id=5)))


def test_solved_is_kept(base):
    async def run():
        for solved in (False, True, False):
            r = await api.jumboq_mark(api.JumboqIn(n=7, solved=solved), {"id": 5})
        assert r == {"solved": [7]}
        await api.jumboq_mark(api.JumboqIn(n=2), {"id": 6})
        assert (await db.admin_stats())["jumboq"] == (2, 1, 1)
        with pytest.raises(HTTPException):
            await api.jumboq_mark(api.JumboqIn(n=99), {"id": 5})
    asyncio.run(run())


def test_files_and_languages():
    js = (ROOT / "webapp/jumboq.js").read_text()
    uz, ru = js[js.index("\nuz:{"):js.index("\nru:{")], js[js.index("\nru:{"):js.index("const FACE=")]
    keys = lambda t: re.findall(r"[{,\n ](\w+):[\"\[]", t)
    assert keys(uz) == keys(ru) and len(keys(uz)) > 20
    for f in re.findall(r'"(\w+\.wav)"', js):
        assert (ROOT / "webapp/sounds" / f).exists(), f
    for s in jumboq.STYLES:
        assert (ROOT / f"webapp/board/{s}_d.jpg").exists() and (ROOT / f"webapp/board/{s}_l.jpg").exists()
    for p in jumboq.PIECES:
        assert all((ROOT / f"webapp/checkers/{p}_{c}.webp").exists() for c in ("w", "b", "kw")), p


def test_fresh_badge(base, monkeypatch):
    """"Yangi": oxirgi kunda yuklanganlarning hammasida, keyingi kuni yangisiga o'tadi, bir sutkadan keyin o'chadi."""
    H = 3600
    t0 = jumboq.ADDED[8]  # Toshkentda yarim tun
    p = lambda n, h: {"n": n, "at": t0 + h * H}
    old = [{"n": 6, "at": 0}, {"n": 5}]
    f = lambda ps, h: jumboq.fresh(ps + old, t0 + h * H)
    assert f([p(8, 1), p(7, 10)], 12) == [8, 7]
    assert f([p(8, 1), p(7, 10)], 26) == [7] and f([p(8, 1), p(7, 10)], 35) == []
    assert f([p(9, 25), p(8, 20)], 26) == [9]
    assert f([], 1) == [] and jumboq.fresh(jumboq.base(), t0 + 5) == [7, 8]
    monkeypatch.setattr("time.time", lambda: t0 + 80 * H)

    async def run():
        await db.jumboq_add(jumboq.build(*jumboq.parse(NEW)))
        await db.jumboq_add(jumboq.build(*jumboq.parse(NEW.replace(" 9 ", " 10 "))))
        assert (await api.jumboq_list({"id": 5}))["fresh"] == [10, 9]
    asyncio.run(run())


def test_home_tiles():
    """Bosh sahifada hamma o'yin bor, har birining rasmi va rangi bor."""
    js, css = (ROOT / "webapp/app.js").read_text(), (ROOT / "webapp/style.css").read_text()
    games = re.findall(r'"(\w+)"', re.search(r"const HOME_ROWS = (.+);", js)[1])
    assert len(games) == len(set(games)) == 11
    for g in games:
        assert f".t-{g} {{ --g1" in css
        assert g in ("minora", "qochdi") or (ROOT / f"webapp/brand/tiles/{g}.webp").exists()

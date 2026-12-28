"""Minora: rekord faqat oshadi, reyting tartibi va juda tez (soxta) natija."""
import asyncio
import re
from pathlib import Path

import pytest

from app import api, config, db

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture
def base(monkeypatch, tmp_path):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))
    asyncio.run(db.init())
    for i in (1, 2, 3):
        asyncio.run(db.upsert_user(i, f"U{i}"))


def test_best_only_grows(base):
    async def run():
        await db.minora_save(1, 10, 100)
        await db.minora_save(1, 4, 900)
        await db.minora_save(2, 12, 50)
        await db.minora_save(3, 12, 80)
        assert (await db.minora_top(1))["best"] == 10
        t = await db.minora_top(1, limit=2)
        assert [r["name"] for r in t["rows"]] == ["U3", "U2"] and t["place"] == 3
        assert (await db.minora_top(3))["rows"][0]["me"]
        assert (await db.admin_stats())["minora"] == (4, 3)
    asyncio.run(run())


def test_impossible_result_ignored(base, monkeypatch):
    now = [1000.0]
    monkeypatch.setattr(api.time, "monotonic", lambda: now[0])
    fin = lambda n: asyncio.run(api.minora_finish(api.MinoraIn(floors=n, score=n), {"id": 1}))
    assert fin(5)["best"] == 0  # boshlanmagan o'yin
    asyncio.run(api.minora_start({"id": 1}))
    now[0] += 10
    assert fin(500)["best"] == 0  # 10 soniyada 500 qavat bo'lmaydi
    asyncio.run(api.minora_start({"id": 1}))
    now[0] += 60
    assert fin(20) == {"best": 20, "place": 1, "rows": [{"name": "U1", "best": 20, "me": True}]}
    assert fin(30)["best"] == 20  # bitta o'yin bir marta yoziladi


def test_files_and_languages():
    js = (ROOT / "webapp/minora.js").read_text()
    uz, ru = js[js.index("\nuz:{"):js.index("\nru:{")], js[js.index("\nru:{"):js.index("const IMG=")]
    keys = lambda t: re.findall(r"[{,\n ](\w+):[\"\[{]", t)
    assert keys(uz)[1:] == keys(ru)[1:]
    for f in re.findall(r"'(\w+\.(?:wav|mp3))'", js):
        assert (ROOT / "webapp/sounds" / f).exists(), f
    assert (ROOT / "webapp/brand/tiles/minora.webp").exists()


def test_menu_looks_and_levels():
    js = (ROOT / "webapp/minora.js").read_text()
    for kind, block in (("w", js[js.index("const WORLDS="):js.index("let TH=")]), ("k", js[js.index("return{kran:null"):js.index("const IMG=")])):
        names = re.findall(r"(?:^|\{)(\w+):(?:\{|null|\(g)", block, re.M)
        assert len(names) == 6, names
        for n in names:
            assert (ROOT / f"webapp/brand/minora/{kind}_{n}.webp").exists(), n
    assert "LIVES=[3,2,1]" in js  # Oson 3, O'rta 2, Qiyin 1 xato
    assert "lives<LIVES[lvl()]" in js  # choyxona chegaradan oshirmaydi
    fns = re.findall(r"^\s*function (\w+)\(", js[js.index("function start(o)"):], re.M)
    assert len(fns) == len(set(fns))  # bir xil nomli funksiya jimgina ustidan yozib yuboradi


def test_duel_rules_match_server():
    from app import duel
    js = (ROOT / "webapp/minora.js").read_text()
    assert f"LIVES={str(duel.LIVES).replace(' ', '')}" in js
    assert "return d<8?1:Math.max(0,1-(d-8)/50)" in js  # app/duel.py even() bilan bir xil
    assert "Math.round(10*e.length+5*s)" in js

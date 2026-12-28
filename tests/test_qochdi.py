"""Quvlashmachoq: natija saqlanishi, uz/ru matnlar va fayllar joyidami."""
import asyncio
import re
from pathlib import Path

import pytest
from pydantic import ValidationError

from app import api, config, db

ROOT = Path(__file__).resolve().parent.parent


def test_wins_counted(monkeypatch, tmp_path):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))

    async def run():
        await db.init()
        await db.upsert_user(1, "U1")
        await db.upsert_user(2, "U2")
        async def fin(u, w):
            r = await api.qochdi_finish(api.QochdiIn(level=1, wins=w), {"id": u})
            return {k: r[k] for k in ("games", "wins")}
        assert await fin(1, 2) == {"games": 1, "wins": 1}
        assert await fin(1, 1) == {"games": 2, "wins": 1}  # durang g'alaba emas
        assert await fin(2, 0) == {"games": 1, "wins": 0}
        assert (await db.admin_stats())["qochdi"] == (3, 2)
    asyncio.run(run())
    with pytest.raises(ValidationError):
        api.QochdiIn(level=1, wins=3)


def test_files_and_languages():
    js = (ROOT / "webapp/qochdi.js").read_text()
    txt = js[js.index("const TXT={"):js.index("const V=")]
    uz, ru = txt[txt.index("\nuz:{"):txt.index("\nru:{")], txt[txt.index("\nru:{"):]
    keys = lambda t: re.findall(r"[{,\n ](\w+):[\"\[]", t)
    assert keys(uz) == keys(ru) and len(keys(uz)) > 35
    lists = lambda t: [len(re.findall(r'"[^"]*"', x)) for x in re.findall(r"\w+:\[([^\]]*)\]", t)]
    assert lists(uz) == lists(ru)
    for f in re.findall(r'"(\w+\.(?:wav|mp3))"', js):
        assert (ROOT / "webapp/sounds" / f).exists(), f
    obj = lambda a, b: re.findall(r"^ (\w+):\{n:", js[js.index(a):js.index(b)], re.M)
    worlds, fits = obj("const WORLDS={", "/* ---------- Bobo kiyimlari"), obj("const FITS={", "const doppi=")
    assert len(worlds) == len(fits) == 6
    for f in ["w_" + k for k in worlds] + ["f_" + k for k in fits] + ["tile"]:
        assert (ROOT / f"webapp/brand/qochdi/{f}.jpg").exists(), f
    assert (ROOT / "webapp/lib/three.min.js").exists()


def test_duel_rules_match_server():
    """Do'st bilan: yo'l formulasi va tezliklar serverdagi bilan bir xil, yo'l faqat urug'dan chiqadi."""
    import json
    import subprocess
    from app import duel
    js = (ROOT / "webapp/qochdi.js").read_text()
    assert [float(x) for x in re.findall(r"\{sp:([\d.]+),gap:\d+,fill:[\d.]+,yuk", js)][-3:] == duel.SPEED
    way = re.search(r"const (way=q=>\{.*?\}),pace", js)[1]
    ts = [0, 1, 30, 45, 60, 165, 200, 600]
    out = subprocess.run(["node", "-e", f"const cfg={{sp:13.5}},{way};console.log(JSON.stringify({ts}.map(way)))"], capture_output=True, text=True, check=True)
    assert json.loads(out.stdout) == pytest.approx([duel.meters(1, t) for t in ts])
    row = js[js.index(" function row(z,s){"):js.index(" let next=0,mode=")]
    assert "Math.random" not in row and "rnd()" in row
    assert not re.search(r"45 (soniya|секунд)", js)

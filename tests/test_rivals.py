"""Shashkadagi qahramonlar: daraja = raqib, ilovadagi ro'yxat va rasmlar server bilan mos."""
import asyncio
import re
from pathlib import Path

import pytest

from app import config, db
from app.rooms import BOT_NAMES, SH_RIVALS, RoomManager

ROOT = Path(__file__).resolve().parent.parent
JS = (ROOT / "webapp/app.js").read_text()


@pytest.mark.parametrize("game,level,names", [
    *[("shashka", lv, [n]) for lv, n in SH_RIVALS.items()],
    ("shashka", "xato", [SH_RIVALS["medium"]]),
    ("chess", "easy", BOT_NAMES),
])
def test_bot_name(monkeypatch, tmp_path, game, level, names):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))

    async def run():
        await db.init()
        m = RoomManager()
        r = await m.create({"id": 5, "first_name": "A"}, game, True, level)
        return next(p.name for p in r.players if p.is_bot)
    assert asyncio.run(run()) in names


def test_app_knows_rivals():
    rivals = dict(re.findall(r'"([^"]+)": "(\w+)"', re.search(r"const RIVALS = \{(.*?)\}", JS)[1]))
    levels = dict(re.findall(r'(\w+): "(\w+)"', re.search(r"const RV_LEVELS = \{(.*?)\}", JS)[1]))
    assert {lv: rivals[n] for lv, n in SH_RIVALS.items()} == levels
    for f in [*rivals.values(), "bobo_voy"]:
        assert (ROOT / f"webapp/brand/bots/{f}.jpg").exists()

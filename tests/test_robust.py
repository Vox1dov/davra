"""Qotib qolmaslik: bot xatosi, o'lik ulanish, bitta xonadagi xato, fayllarni keshlash."""
import asyncio
import time

import pytest

from app import config, db, durak, rooms
from app.rooms import RoomManager

U = {"id": 1, "first_name": "Ali"}


class WS:
    def __init__(self, dead=False):
        self.out, self.dead, self.closed = [], dead, None

    async def send_json(self, m):
        if self.dead:
            await asyncio.sleep(3600)
        self.out.append(m)

    async def close(self, code=1000):
        if self.dead:
            await asyncio.sleep(3600)
        self.closed = code


@pytest.fixture
def run(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))

    def go(test):
        async def main():
            await db.init()
            await test(RoomManager())
        asyncio.run(main())
    return go


def test_crashed_bot_is_restarted(run, monkeypatch):
    async def t(m):
        monkeypatch.setattr(durak, "bot_action", lambda *a: 1 / 0)
        r = await m.create(U, "durak", True, "easy")
        r.game.turn = 1  # navbat botda
        m._go_bot(r)
        await r.bot_task  # xato chiqdi, vazifa tugadi
        before = r.bot_task
        await m.tick()
        assert r.bot_task is before  # hali erta
        r.updated_at = time.time() - 60
        await m.tick()
        assert r.bot_task is not before and not r.bot_task.done()
        again = r.bot_task
        r.updated_at = time.time() - 60
        await m.tick()
        assert r.bot_task is again  # o'ylayotgan botga tegmaydi
        again.cancel()
    run(t)


def test_illegal_bot_move_is_replaced(run, monkeypatch):
    async def t(m):
        monkeypatch.setattr(durak, "bot_action", lambda *a: ("attack", ["ZZ"]))
        r = await m.create(U, "durak", True, "easy")
        if r.bot_task:
            r.bot_task.cancel()
        while r.game.phase() != "attack" and r.turn_player():
            break
        r.game.turn = r.game.attacker = 1
        r.game.defender = 0
        n = r.game.move_count
        m._go_bot(r)
        await asyncio.wait([r.bot_task], timeout=3)
        assert r.game.move_count > n
    run(t)


def test_dead_phone_does_not_block_others(run, monkeypatch):
    monkeypatch.setattr(rooms, "SEND_WAIT", 0.1)

    async def t(m):
        r = await m.create(U, "shashka")
        await m.join(r.code, {"id": 2, "first_name": "Vali"})
        dead, ok = WS(True), WS()
        r.sockets[1], r.sockets[2] = {dead}, {ok}
        t0 = time.monotonic()
        await m.broadcast(r)
        assert time.monotonic() - t0 < 1 and ok.out and not r.sockets[1]
        r.sockets[1] = {WS(True) for _ in range(rooms.MAX_SOCKETS)}  # eski o'lik ulanishlar
        new = WS()
        await asyncio.wait_for(m.connect(r, 1, new), 1)
        assert new in r.sockets[1]
        r.sockets[2] = {ok, WS(True)}
        await asyncio.wait_for(m.close_room(r, "away"), 1)
        await asyncio.sleep(0.05)
        assert ok.closed == 4404 and ok.out[-1]["type"] == "closed"
    run(t)


def test_one_bad_room_does_not_stop_tick(run):
    async def t(m):
        bad = await m.create(U, "shashka")
        good = await m.create({"id": 2, "first_name": "Vali"}, "shashka")
        bad.leave_loses = lambda: 1 / 0
        await m.tick()
        assert good.away_since is not None
    run(t)


def test_static_cache_headers():
    from app.main import app

    async def get(path, query=b""):
        out = []

        async def send(m):
            out.append(m)

        async def receive():
            await asyncio.sleep(3600)
        await app({"type": "http", "method": "GET", "path": path, "raw_path": path.encode(), "query_string": query,
                   "headers": [], "root_path": "", "scheme": "http", "http_version": "1.1"}, receive, send)
        return dict(out[0]["headers"])[b"cache-control"]
    assert b"immutable" in asyncio.run(get("/static/duel.js", b"v=1"))
    assert b"immutable" not in asyncio.run(get("/static/duel.js"))
    assert asyncio.run(get("/")) == b"no-cache"

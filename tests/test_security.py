"""Audit topilmalari bo'yicha himoya testlari."""
import asyncio
import json

import pytest

from app import api, auth, config
from app.rooms import MAX_SOCKETS, RoomError, manager


class FakeWS:
    def __init__(self, msgs):
        self.msgs = list(msgs)
        self.sent, self.closed = [], None

    async def accept(self):
        pass

    async def receive_json(self):
        if not self.msgs:
            from fastapi import WebSocketDisconnect
            raise WebSocketDisconnect()
        m = self.msgs.pop(0)
        if isinstance(m, str):
            return json.loads(m)  # buzilgan JSON -> ValueError
        return m

    async def send_json(self, data):
        self.sent.append(data)

    async def close(self, code=1000):
        self.closed = code


@pytest.fixture(autouse=True)
def dev(monkeypatch):
    monkeypatch.setattr(config, "DEV_MODE", True)
    monkeypatch.setattr(manager, "mark", lambda room: None)


def run(coro):
    return asyncio.new_event_loop().run_until_complete(coro)


def test_ws_rejects_non_member():
    async def go():
        room = await manager.create({"id": 501, "first_name": "A"}, "durak")
        ws = FakeWS([{"init_data": "dev:777:Begona"}])
        await api.room_socket(ws, room.code)
        assert ws.closed == 4403
        assert 777 not in room.sockets
        # a'zo ulanadi
        ok = FakeWS([{"init_data": "dev:501:A"}])
        await api.room_socket(ok, room.code)
        assert ok.closed is None and any(m.get("type") == "room" for m in ok.sent)
    run(go())


def test_ws_bad_json_closes_quietly():
    async def go():
        room = await manager.create({"id": 502, "first_name": "B"}, "durak")
        ws = FakeWS([{"init_data": "dev:502:B"}, "{buzuq"])
        await api.room_socket(ws, room.code)
        assert ws.closed == 1003
    run(go())


def test_socket_cap_per_user():
    async def go():
        room = await manager.create({"id": 503, "first_name": "C"}, "durak")
        socks = [FakeWS([]) for _ in range(MAX_SOCKETS + 2)]
        for s in socks:
            await manager.connect(room, 503, s)
        assert len(room.sockets[503]) == MAX_SOCKETS
        assert [s.closed for s in socks] == [4409, 4409, None, None, None]  # eng eskilari yopiladi
    run(go())


def test_checkers_rejects_malformed_path():
    async def go():
        room = await manager.create({"id": 504, "first_name": "D"}, "shashka", vs_bot=True)
        bad = [[], [[0]], [[0, 1, 2], [1, 1]], [["a", 1], [2, 3]], [[9, 9], [8, 8]], [[0, 1]] * 50, "xx", [[True, 1], [2, 3]]]
        for path in bad:
            with pytest.raises(RoomError):
                await manager.move(room.code, 504, path)
    run(go())


def test_auth_rejects_future_date(monkeypatch):
    import hashlib, hmac, time
    from urllib.parse import urlencode
    monkeypatch.setattr(config, "DEV_MODE", False)
    monkeypatch.setattr(config, "BOT_TOKEN", "123:TEST")

    def signed(ts):
        pairs = {"auth_date": str(ts), "user": json.dumps({"id": 1})}
        cs = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
        secret = hmac.new(b"WebAppData", b"123:TEST", hashlib.sha256).digest()
        pairs["hash"] = hmac.new(secret, cs.encode(), hashlib.sha256).hexdigest()
        return urlencode(pairs)

    now = int(time.time())
    assert auth.validate_init_data(signed(now))["id"] == 1
    assert auth.validate_init_data(signed(now + 3600)) is None
    assert auth.validate_init_data(signed(now - 25 * 3600)) is None


def test_ws_hello_must_be_object():
    async def go():
        for bad in ([1, 2], "nul", 5):
            ws = FakeWS([bad])
            await api.room_socket(ws, "ABCD")
            assert ws.closed == 4400
    run(go())


def test_ws_hello_timeout(monkeypatch):
    class Silent(FakeWS):
        async def receive_json(self):
            await asyncio.sleep(60)
    monkeypatch.setattr(api, "HELLO_TIMEOUT", 0.05)

    async def go():
        ws = Silent([])
        await api.room_socket(ws, "ABCD")
        assert ws.closed == 4400
    run(go())


def test_repeated_create_opens_one_room():
    """Javob yo'lda yo'qolib, ilova qayta so'rasa, ikkinchi xona ochilmaydi."""
    async def go():
        user = {"id": 7788, "first_name": "A"}
        body = api.RoomIn(game="shashka", vs_bot=True, rid="abc")
        a, b = await asyncio.gather(api.create_room(body, user), api.create_room(body, user))
        c = await api.create_room(body, user)
        d = await api.create_room(api.RoomIn(game="shashka", vs_bot=True, rid="xyz"), user)
        other = await api.create_room(body, {"id": 7789, "first_name": "B"})
        assert a["code"] == b["code"] == c["code"]
        assert len({a["code"], d["code"], other["code"]}) == 3
    run(go())

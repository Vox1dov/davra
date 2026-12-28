"""Do'st bilan bahs: sanoq, ball, g'olib, chiqib ketish, qayta ulanish va soxta xabarlar."""
import asyncio
import types

import pytest

from app import db, duel
from app.duel import DuelError, Duels, even


class WS:
    def __init__(self):
        self.out, self.closed = [], None

    async def send_json(self, m):
        self.out.append(m)

    async def close(self, code=1000):
        self.closed = code

    @property
    def last(self):
        return [m for m in self.out if m["type"] == "duel"][-1]


@pytest.fixture
def g(monkeypatch):
    class G:
        now = 1000.0
    monkeypatch.setattr(duel, "time", types.SimpleNamespace(monotonic=lambda: G.now))
    G.m = Duels()
    G.run = staticmethod(asyncio.run)

    async def start(lv=1):
        d = G.m.create({"id": 1, "first_name": "Aziz"}, "minora", lv)
        a, b = WS(), WS()
        _, p = G.m.enter(d.code, {"id": 1})
        await G.m.connect(d, p, a, "dirij")
        _, q = G.m.enter(d.code.lower(), {"id": 2, "first_name": "Sardor"})
        await G.m.connect(d, q, b, "shar")
        return d, p, q, a, b

    async def ev(d, p, *es):
        for e in es:
            G.now += 2
            if p.ws:
                p.seen = G.now
            await G.m.message(d, p, {"type": "ev", "round": d.round, "i": len(p.log), "e": e})
    G.start, G.ev = staticmethod(start), staticmethod(ev)
    return G


F = lambda dx=0, v=1: ["f", 200, dx, v]
M = ["m"]


def test_even():
    assert even(0) == even(-7.9) == 1 and even(58) == 0 and even(33) == 0.5


def test_full_game(g):
    async def run():
        d, p, q, a, b = await g.start(1)
        assert d.state == "count" and a.last["go"] == 3.6 and a.last["opp"]["name"] == "Sardor" and a.last["opp"]["look"] == "shar"
        await g.m.message(d, p, {"type": "ev", "round": 1, "i": 0, "e": F()})
        assert not p.log  # sanoq tugamagan
        g.now += 4
        await g.m.tick()
        assert d.state == "play" and b.last["state"] == "play"
        await g.ev(d, p, F(), F(33), F(), M)
        assert b.out[-1] == {"type": "ev", "round": 1, "i": 3, "e": ["m"], "lives": 1}
        await g.ev(d, p, M)
        assert p.done and d.state == "play"
        await g.ev(d, q, F(), F(), F(), F(20), M, M)  # 4 qavat
        assert d.state == "end" and a.last["res"] == -1 and b.last["res"] == 1
        assert a.last["you"]["ball"] == 42 and a.last["you"]["even"] == 83 and b.last["you"]["n"] == 4
        await g.m.message(d, p, {"type": "again"})
        assert d.state == "end" and b.last["opp"]["again"]
        await g.m.message(d, q, {"type": "again"})
        assert d.state == "count" and d.round == 2 and not p.log and a.last["res"] is None
    g.run(run())


def test_even_beats_height(g):
    async def run():
        d, p, q, a, b = await g.start(2)
        g.now += 4
        await g.ev(d, p, *[F()] * 6, M)  # 90 ball
        await g.ev(d, q, F(), *[F(50)] * 6, M)  # 7 qavat, qiyshiq
        assert q.result()["n"] == 7 and d.win == 1
    g.run(run())


def test_leaver_loses_and_returns_in_time(g):
    async def run():
        d, p, q, a, b = await g.start()
        g.now += 4
        await g.ev(d, p, F(), F())
        await g.m.drop(d, p, a)
        assert b.last["opp"]["on"] is False
        g.now += 50
        q.seen = g.now
        await g.m.tick()
        c = WS()
        _, p2 = g.m.enter(d.code, {"id": 1})
        assert p2 is p
        await g.m.connect(d, p, c)
        assert d.state == "play" and len(c.last["you"]["log"]) == 2  # minorasi saqlangan
        await g.m.message(d, p, {"type": "shown", "on": False})  # ilovani yig'ib qo'ydi
        g.now += 61
        p.seen = q.seen = g.now
        await g.m.tick()
        assert d.state == "end" and d.win == 2 and c.last["you"]["left"]
    g.run(run())


def test_count_waits_for_both(g):
    async def run():
        d, p, q, a, b = await g.start()
        await g.m.message(d, p, {"type": "shown", "on": False})
        assert d.state == "wait"
        g.now += 10
        p.seen = q.seen = g.now
        await g.m.tick()
        assert d.state == "wait"
        await g.m.message(d, p, {"type": "shown", "on": True})
        assert d.state == "count" and a.last["go"] == 3.6
    g.run(run())


def test_bad_events_ignored(g):
    async def run():
        d, p, q, a, b = await g.start()
        g.now += 4
        send = lambda **k: g.m.message(d, p, {"type": "ev", "round": 1, "i": 0, "e": F(), **k})
        for k in ({"i": 5}, {"i": None}, {"round": 9}, {"e": F(500)}, {"e": ["f"]}, {"e": ["f", "x", 0, 1]}, {"e": "f"}, {"e": ["f", float("nan"), 0, 1]}):
            await send(**k)
        assert not p.log
        for i in range(30):  # bir zumda 30 qavat bo'lmaydi
            await send(i=len(p.log))
        assert len(p.log) <= 3
    g.run(run())


def test_slow_player_and_silent_socket(g):
    async def run():
        d, p, q, a, b = await g.start(2)
        g.now += 4
        await g.ev(d, p, F(), M)
        g.now += 61
        p.seen = q.seen = g.now
        await g.m.tick()
        assert d.state == "end" and d.win == 1 and not q.left
        g.now += 26
        p.seen = g.now
        await g.m.tick()
        await asyncio.sleep(0)
        assert q.ws is None
        g.now += 1000
        await g.m.tick()
        assert not g.m.all
    g.run(run())


def test_third_person_and_new_invite(g):
    async def run():
        d, *_ = await g.start()
        with pytest.raises(DuelError):
            g.m.enter(d.code, {"id": 3})
        x = g.m.create({"id": 5}, "minora", 0)
        y = g.m.create({"id": 5}, "minora", 1)
        assert x.code not in g.m.all and y.code in g.m.all and d.code in g.m.all
        with pytest.raises(DuelError):
            g.m.create({"id": 5}, "poker", 0)
    g.run(run())


def test_owner_notified_only_when_away(g):
    async def run():
        got = []

        async def note(*a):
            got.append(a)
        g.m.on_join = note
        await g.start()
        d = g.m.create({"id": 7, "first_name": "A"}, "minora", 1)
        g.m.enter(d.code, {"id": 8, "first_name": "B"})
        await asyncio.sleep(0.01)
        assert got == [(7, "minora", d.code, "B")]
    g.run(run())


def test_source():
    assert db.clean_source("duel_ABC123") == "invite"


# ---------- Quvlashmachoq ----------
def chase(g, lv=1):
    async def start():
        d = g.m.create({"id": 1, "first_name": "Aziz"}, "qochdi", lv)
        a, b = WS(), WS()
        _, p = g.m.enter(d.code, {"id": 1})
        await g.m.connect(d, p, a, "zar")
        _, q = g.m.enter(d.code, {"id": 2, "first_name": "Sardor"})
        await g.m.connect(d, q, b, "adras")
        return d, p, q, a, b
    return start()


async def beat(g, d, sec):
    g.now += sec
    for p in d.players:
        if p.ws:
            p.seen = g.now
    await g.m.tick()


def test_chase_two_legs_and_meters(g):
    async def run():
        ends = []

        async def end(d):
            ends.append(d.win)
        g.m.on_end = end
        d, p, q, a, b = await chase(g)
        say = lambda who, **k: g.m.message(d, who, {"turn": d.turn, **k})
        assert (a.last["role"], b.last["role"], a.last["leg"], a.last["state"]) == ("run", "chase", 1, "count")
        assert a.last["seed"] == b.last["seed"]
        await beat(g, d, 4)
        assert d.state == "play"
        await say(p, type="q", T=0.4, G=0.55, e=["l", 0, 12.5])
        assert b.out[-1] == {"type": "q", "turn": 1, "e": ["l", 0, 12.5], "G": 0.55}
        await say(q, type="q", P=0.022)
        assert a.out[-1] == {"type": "q", "turn": 1, "P": 0.022}
        await say(q, type="fin", k="catch")  # tutganini faqat qochayotgan tomon aytadi
        await say(p, type="fin", k="bob")
        assert d.state == "play"
        await beat(g, d, 20)
        await say(p, type="fin", k="nev", ob="tandir", T=20)
        assert d.state == "break" and b.last["sc"] == [1, 0] and b.last["last"]["win"] and a.last["last"]["role"] == "run"
        assert a.last["m"][0] == round(duel.meters(1, 20))
        await say(q, type="fin", k="bob")
        assert d.score == {2: 1}
        await beat(g, d, 7.1)
        assert d.state == "count" and d.leg == 2 and a.last["role"] == "chase" and d.T == 0
        await beat(g, d, 4)
        await beat(g, d, 30)
        await say(q, type="fin", k="catch", T=30)
        assert d.state == "end" and d.win == 2 and b.last["res"] == 1 and a.last["sc"] == [1, 1]  # 1:1, Sardor uzoqroq qochgan
        await asyncio.sleep(0.01)
        assert ends == [2]
        await say(p, type="again")
        await say(q, type="again")
        assert d.state == "count" and d.leg == 1 and d.round == 2 and b.last["role"] == "run" and d.score == {}
    g.run(run())


def test_chase_pauses_and_resumes(g):
    async def run():
        d, p, q, a, b = await chase(g)
        await beat(g, d, 4)
        await beat(g, d, 10)
        await g.m.message(d, p, {"type": "q", "turn": 1, "T": 10, "G": 0.3})
        await g.m.message(d, p, {"type": "q", "turn": 1, "T": 900})  # kelajakka sakrab bo'lmaydi
        assert d.T < 12
        await g.m.message(d, q, {"type": "shown", "on": False})
        assert d.state == "wait" and d.leg == 1
        seed, t = d.seed, d.T
        await beat(g, d, 50)
        await g.m.message(d, q, {"type": "shown", "on": True})
        assert d.state == "count" and d.turn == 2 and (d.seed, d.T, d.G) == (seed, t, 0.3)
        await g.m.message(d, p, {"type": "fin", "turn": 1, "k": "nev"})
        assert d.state == "count"
        await g.m.drop(d, q, b)
        await beat(g, d, 61)
        assert d.state == "end" and d.win == 1 and a.last["opp"]["left"]
    g.run(run())


def test_chase_break_skipped_when_both_ready(g):
    async def run():
        d, p, q, a, b = await chase(g)
        await beat(g, d, 4)
        await g.m.message(d, p, {"type": "fin", "turn": 1, "k": "catch"})
        await g.m.message(d, p, {"type": "again"})
        assert d.state == "break" and b.last["opp"]["again"]
        await g.m.message(d, q, {"type": "again"})
        assert d.state == "count" and d.leg == 2 and not p.again and not q.again
    g.run(run())


def test_chase_leaver_in_break(g):
    async def run():
        d, p, q, a, b = await chase(g)
        await beat(g, d, 4)
        await g.m.message(d, p, {"type": "fin", "turn": 1, "k": "catch"})
        await g.m.drop(d, p, a)
        await beat(g, d, 8)
        assert d.state == "wait"
        await beat(g, d, 53)
        assert d.state == "end" and d.win == 2
    g.run(run())

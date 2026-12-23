"""Dengiz jangi: qoidalar, sir saqlash, soat, botlar va xona."""
import asyncio
import json
import pickle
import random
import time

import pytest

from app import db, rooms, sea
from app.rooms import RoomError, RoomManager

FLEET = [[0, 1, 2, 3], [16, 17, 18], [32, 33], [48, 49], [6], [22], [38]]


def ready(turn=0):
    g = sea.Game()
    g.place(0, [list(s) for s in FLEET])
    g.place(1, [list(s) for s in FLEET])
    g.turn = turn
    return g


def test_random_fleet_is_always_valid():
    for _ in range(500):
        f = sea.random_fleet()
        assert [len(s) for s in f] == list(sea.FLEET)
        assert sea.check_fleet([list(s) for s in f])


@pytest.mark.parametrize("bad", [
    None, [], "x", FLEET[:-1], FLEET + [[63]], [[0, 1, 2, 3]] * 7,
    [[0, 1, 2, 3], [8, 9, 10], *FLEET[2:]],            # yonma-yon
    [[0, 1, 2, 3], [12, 13, 14], *FLEET[2:]],          # burchagi tegadi
    [[5, 6, 7, 8], *FLEET[1:]],                        # keyingi qatorga o'tib ketgan
    [[0, 1, 2, 4], *FLEET[1:]], [[0, 1, 2, "3"], *FLEET[1:]], [[0, 1, 2, True], *FLEET[1:]],
    [[0, 1, 2, 3], [16, 17, 18], [32, 33], [48, 49], [6], [22], [64]],
    [[0, 1, 2, 3], [16, 17, 18], [32, 33], [48, 49], [6], [22], []],
    [[0, 1, 2, 3], [16, 17, 18], [32, 33], [48, 49], [6], [22], [[1]]],
])
def test_bad_fleet_rejected(bad):
    g = sea.Game()
    with pytest.raises(ValueError):
        g.action(0, "place", bad)
    assert g.fleets[0] is None


def test_place_once_and_no_shot_before_both_ready():
    g = sea.Game()
    g.place(0)
    with pytest.raises(ValueError):
        g.place(0)
    with pytest.raises(ValueError):
        g.shoot(0, 5)
    assert g.phase == "place" and g.turn is None
    g.place(1)
    assert g.phase == "play" and g.turn in (0, 1)


def test_hit_shoots_again_miss_passes_turn():
    g = ready()
    g.shoot(0, 0)
    assert g.turn == 0 and g.last["res"] == "hit"
    g.shoot(0, 63)
    assert g.turn == 1 and g.last["res"] == "miss"
    with pytest.raises(ValueError):
        g.shoot(0, 1)
    g.turn = 0
    for bad in (0, 63, -1, 64, "5", None, True, [1]):  # otilgan yoki noto'g'ri katak
        with pytest.raises(ValueError):
            g.shoot(0, bad)
    assert g.move_count == 2


def test_sunk_marks_neighbours_and_keeps_turn():
    g = ready()
    g.shoot(0, 32)
    g.shoot(0, 33)
    assert g.last["res"] == "sunk" and g.last["ship"] == [32, 33] and g.turn == 0
    grid = g.grid[1]
    assert grid[32] == grid[33] == sea.SUNK
    assert all(grid[c] == sea.AUTO for c in (24, 25, 26, 34, 40, 41, 42))
    with pytest.raises(ValueError):
        g.shoot(0, 34)


def test_win_when_all_sunk():
    g = ready()
    for s in FLEET:
        for c in s:
            g.shoot(0, c)
    assert g.winner == "done" and g.win_seat == 0 and g.reason == "fleet" and g.shots[0] == sea.CELLS
    with pytest.raises(ValueError):
        g.shoot(0, 63)


def test_opponent_ships_never_leak():
    g = ready()
    g.shoot(0, 0)
    me = g.to_json(0)
    assert me["ships"][0] and me["ships"][1] is None and me["sunk"][1] == []
    assert g.to_json(None)["ships"] == [None, None]
    assert "ship" in me["last"] and me["last"]["ship"] is None
    p = sea.Game()
    p.place(1)
    assert p.to_json(0)["ships"] == [None, None] and p.to_json(0)["ready"] == [False, True]
    g.resign(0)
    assert g.to_json(0)["ships"][1] and g.win_seat == 1  # tugagach ochiladi
    json.dumps(g.to_json(0))


def test_clock_runs_only_for_turn_and_flags():
    g = sea.Game()
    g.start_clock(300)
    g.place(0)
    assert not g.clock_running()
    g.place(1)
    g.turn, g.turn_started = 0, time.monotonic() - 100
    assert 199_000 < g.remaining(0) < 201_000 and g.remaining(1) == 300_000
    miss = next(c for c in range(64) if all(c not in s for s in g.fleets[1]))
    g.shoot(0, miss)
    assert g.turn == 1 and g.clock[0] < 201_000
    g.turn_started -= 301
    assert g.check_timeout() and g.win_seat == 0 and g.reason == "timeout"


@pytest.mark.parametrize("level", ["easy", "medium", "hard"])
def test_bots_finish_and_see_only_the_grid(level):
    for _ in range(40):
        g = sea.Game()
        g.place(0)
        g.place(1)
        while g.winner is None:
            seat = g.turn
            snap = pickle.loads(pickle.dumps(g))
            snap.fleets[1 - seat] = snap.sunk(1 - seat)  # yashirin kemalar botga kerak emas
            g.action(seat, *sea.bot_action(snap, seat, level))
        assert g.move_count <= 128


def test_harder_bot_is_better():
    random.seed(4)

    def shots(level):
        n = 0
        for _ in range(150):
            g = ready()
            g.fleets[1] = sea.random_fleet()
            while g.winner is None:
                g.turn = 0
                g.action(0, *sea.bot_action(g, 0, level))
                n += 1
        return n / 150
    e, m, h = shots("easy"), shots("medium"), shots("hard")
    assert e > m > h


# ---------- xona ----------

class WS:
    def __init__(self):
        self.out = []

    async def send_json(self, m):
        self.out.append(json.loads(json.dumps(m)))

    async def close(self, code=1000):
        pass


U = [{"id": 1, "first_name": "A"}, {"id": 2, "first_name": "B"}]


def run(tmp_path, monkeypatch, fn):
    async def go():
        monkeypatch.setattr(db.config, "DB_PATH", str(tmp_path / "t.db"))
        await db.init()
        for u in U:
            await db.upsert_user(u["id"], u["first_name"])
        await fn(RoomManager())
    asyncio.run(go())


async def friends(m, rules=None):
    r = await m.create(U[0], "sea", rules=rules)
    await m.join(r.code, U[1])
    return r


def test_friend_room_full_game(tmp_path, monkeypatch):
    async def go(m):
        r = await friends(m, {"time": "5"})
        assert r.status == "playing" and r.game.clock[0] == 300_000 and r.turn_player() is None and r.turn_limit() is None
        ws = [WS(), WS()]
        for i in (0, 1):
            await m.connect(r, i + 1, ws[i])
            await m.sea_action(r.code, i + 1, "place", [list(s) for s in FLEET])
        with pytest.raises(RoomError):
            await m.card_action(r.code, 1, "shoot", [])
        r.game.turn = 0
        with pytest.raises(RoomError):
            await m.sea_action(r.code, 2, "shoot", 1)
        with pytest.raises(RoomError):
            await m.sea_action(r.code, 1, "hack", 1)
        for s in FLEET:
            for c in s:
                await m.sea_action(r.code, 1, "shoot", c)
        for msg in ws[1].out[:-1]:
            assert msg["room"]["state"]["ships"][0] is None  # raqib kemalari oxirigacha yashirin
        assert r.status == "finished" and r.result["seat"] == 0
        res = {p["user_id"]: p for p in r.result["players"]}
        assert res[1]["result"] == "win" and res[1]["score"] == 7 and res[1]["rating_delta"] > 0 > res[2]["rating_delta"]
        assert (await db.user_record(1)) is not None
        assert [x["id"] for x in await db.leaderboard("today", game="sea")][0] == 1
        # revansh: shu ikki kishi, yangi xona
        await m.rematch(r.code, 1, "offer")
        await m.rematch(r.code, 2, "offer")
        n = m.get(r.next_code)
        assert n.game_type == "sea" and n.status == "playing" and [p.seat for p in n.players] == [0, 1]
        assert n.game.clock[0] == 300_000 and n.game.phase == "place"
    run(tmp_path, monkeypatch, go)


def test_place_time_runs_out(tmp_path, monkeypatch):
    async def go(m):
        r = await friends(m)
        for i in (1, 2):
            await m.connect(r, i, WS())
        await m.sea_action(r.code, 1, "place", [list(s) for s in FLEET])
        await m.tick()
        await asyncio.sleep(0.01)
        assert r.game.phase == "place"
        r.game.place_until = time.time() - 1
        await m.tick()
        await asyncio.sleep(0.05)
        assert r.game.phase == "play" and r.game.fleets[0] == FLEET and r.game.fleets[1]
    run(tmp_path, monkeypatch, go)


def test_clock_flag_and_leaving_loses(tmp_path, monkeypatch):
    async def go(m):
        r = await friends(m)
        for i in (1, 2):
            await m.connect(r, i, WS())
            await m.sea_action(r.code, i, "place", [list(s) for s in FLEET])
        r.game.turn, r.game.turn_started = 1, time.monotonic() - 601
        await m.tick()
        await asyncio.sleep(0.05)
        assert r.status == "finished" and r.result["seat"] == 0 and r.result["reason"] == "timeout"

        monkeypatch.setattr(rooms, "LEAVE_LIMIT", 0)
        r = await friends(m)
        await m.connect(r, 1, WS())
        await m.tick()
        await asyncio.sleep(0.05)
        assert r.status == "finished" and r.result["seat"] == 0 and r.result["left"]

        r = await friends(m)  # ikkalasi ham yo'q: durang, reyting o'zgarmaydi
        await m.tick()
        await asyncio.sleep(0.05)
        assert r.status == "finished" and r.result["seat"] is None
        assert all(p["result"] == "draw" and p["rating_delta"] == 0 for p in r.result["players"])
    run(tmp_path, monkeypatch, go)


def test_bot_room_no_clock_and_bot_plays(tmp_path, monkeypatch):
    async def go(m):
        real = asyncio.sleep
        r = await m.create(U[0], "sea", vs_bot=True, level="hard")
        assert r.game.clock is None and r.game.fleets[1] and r.game.phase == "place" and not r.leave_loses()
        monkeypatch.setattr(rooms.asyncio, "sleep", lambda s: real(0))
        await m.sea_action(r.code, 1, "place", [list(s) for s in FLEET])
        for _ in range(4000):
            if r.status == "finished":
                break
            if r.game.turn == 0:
                free = [i for i in range(64) if r.game.grid[1][i] == "."]
                await m.sea_action(r.code, 1, "shoot", random.choice(free))
            await real(0.002)
        assert r.status == "finished" and r.result["seat"] in (0, 1)
    run(tmp_path, monkeypatch, go)


def test_restore_keeps_game_and_clock(tmp_path, monkeypatch):
    async def go(m):
        r = await friends(m)
        for i in (1, 2):
            await m.sea_action(r.code, i, "place", [list(s) for s in FLEET])
        left = r.game.remaining(r.game.turn)
        await m.flush()
        n = RoomManager()
        await n.restore()
        q = n.get(r.code)
        assert q.game.phase == "play" and q.game.fleets == r.game.fleets and abs(q.game.remaining(q.game.turn) - left) < 2000
    run(tmp_path, monkeypatch, go)

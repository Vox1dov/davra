"""Do'st bilan xona: 2-4 kishi, tomoshabinlar, o'rinbosar bot."""
import asyncio
import json
import os
import pickle
import tempfile

import pytest

from app import bura, config, db, domino, durak, k108, rooms
from app.rooms import RoomError, RoomManager

GAMES = ("bura", "k108", "durak", "domino")
U = lambda i: {"id": i, "first_name": f"U{i}"}


class WS:
    def __init__(self):
        self.out, self.closed = [], None

    async def send_json(self, m):
        self.out.append(json.loads(json.dumps(m)))

    async def close(self, code=1000):
        self.closed = code


def play(coro):
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in range(1, 7):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            await coro(RoomManager())

        asyncio.run(run())


async def seat(m, game, n, on=True, **rules):
    r = await m.create(U(1), game, fmt="friends", rules=rules)
    ws = {}
    for i in range(1, n + 1):
        if i > 1:
            await m.join(r.code, U(i))
        if on:
            ws[i] = WS()
            await m.connect(r, i, ws[i])
    return r, ws


async def until(cond, t=6):
    for _ in range(int(t / 0.02)):
        if cond():
            return True
        await asyncio.sleep(0.02)
    return False


def mod(r):
    return {"bura": bura, "k108": k108, "durak": durak, "domino": domino}[r.game_type]


async def human_step(m, r):
    p = r.turn_player()
    mv = mod(r).bot_action(r.game, p.seat, "easy")
    if r.game_type == "bura":
        await m.card_action(r.code, p.user_id, mv[0], mv[1])
    elif r.game_type == "k108":
        await m.card_action(r.code, p.user_id, mv[0], [mv[1]] if mv[1] else [], mv[2])
    elif r.game_type == "domino":
        await m.card_action(r.code, p.user_id, mv[0], [mv[1]] if len(mv) > 1 else [], None, mv[2] if len(mv) > 2 else None)
    else:
        await m.card_action(r.code, p.user_id, mv[0], mv[1] if len(mv) > 1 else [], mv[2] if len(mv) > 2 else None)


@pytest.mark.parametrize("game", GAMES)
def test_owner_starts_with_any_number(game):
    async def go(m):
        for n, fmt in ((2, "1v1"), (3, "3p"), (4, "2v2" if game in ("bura", "domino") else "4p")):
            r, _ = await seat(m, game, n)
            assert r.status == "waiting" and r.capacity() == 4
            with pytest.raises(RoomError):
                await m.start(r.code, 2)  # egasi emas
            if n == 4:
                with pytest.raises(RoomError):
                    await m.join(r.code, U(5))
            await m.start(r.code, 1)
            assert r.status == "playing" and r.fmt == fmt and r.game.n == n
            assert r.turn_limit() == (20 if n > 2 else rooms.TURN_LIMIT[game])
        r, _ = await seat(m, game, 1)
        with pytest.raises(RoomError):
            await m.start(r.code, 1)
    play(go)


def test_owner_passes_to_human():
    async def go(m):
        r, _ = await seat(m, "k108", 3)
        m.hide(r.code, 1)
        assert r.owner_id == 2 and [p.seat for p in r.players] == [0, 1]
        m.hide(r.code, 2)
        assert r.owner_id == 3
        m.hide(r.code, 3)
        assert r.code not in m.rooms
        # egasi uzoq vaqt yo'q bo'lsa ham o'tadi
        r, ws = await seat(m, "k108", 2)
        await m.disconnect(r, 1, ws[1])
        await m.tick()
        assert r.owner_id == 1
        r.left_at[1] -= rooms.LEAVE_LIMIT
        await m.tick()
        assert r.owner_id == 2
    play(go)


@pytest.mark.parametrize("late", ((3,), (3, 4)))
@pytest.mark.parametrize("game", ("bura", "k108", "domino"))
def test_watchers_join_after_round(game, late):
    async def go(m):
        r, _ = await seat(m, game, 2, target=101)
        await m.start(r.code, 1)
        n = 2 + len(late)
        for i in late:
            await m.join(r.code, U(i))
            w = WS()
            await m.connect(r, i, w)
        if n == 4:
            with pytest.raises(RoomError):
                await m.join(r.code, U(5))
        g = r.game
        view = r.to_json(3)
        assert view["watching"] and view["seat"] is None and view["state"]["hand"] == []
        with pytest.raises(RoomError):
            await m.card_action(r.code, 3, "draw", [])
        assert r.owner_id == 1
        for _ in range(400):
            # tomoshabin yopiq kartalarni ko'rmaydi
            js = r.to_json(3)["state"]
            assert js["hand"] == [] and "playable" not in js and "special" not in js
            await human_step(m, r)
            if g.round_no == 2 or r.status != "playing":
                break
        assert r.status == "playing" and r.game is g and g.n == n and len(g.hands) == n
        size = 7 if game == "domino" else 4
        assert not r.watchers and all(len(h) == size for h in g.hands)
        assert sum(g.penalties if game == "bura" else g.scores) == 0
        assert g.last_round["reset"] and g.round_no == 2
        assert r.to_json(3)["seat"] == 2 and len(r.to_json(3)["state"]["hand"]) == size
        no = g.round_no
        for _ in range(600):  # keyingi raund ham buzilmasdan o'ynaladi
            if r.status != "playing" or g.round_no != no:
                break
            await human_step(m, r)
        assert g.round_no > no or r.status == "finished"
    play(go)


def test_watcher_who_left_is_not_dealt_in():
    async def go(m):
        r, _ = await seat(m, "k108", 2)
        await m.start(r.code, 1)
        await m.join(r.code, U(3))
        await m.leave(r.code, 3)
        assert not r.watchers
        await m.join(r.code, U(4))
        r.left_at[4] = 0  # uzilib qolgan
        while r.game.round_no == 1 and r.status == "playing":
            await human_step(m, r)
        assert r.game.n == 2
        await m.tick()
        assert not r.watchers
    play(go)


def test_durak_next_game_includes_watchers():
    async def go(m):
        r, _ = await seat(m, "durak", 2)
        await m.start(r.code, 1)
        await m.join(r.code, U(3))
        while r.status == "playing":
            await human_step(m, r)
        assert len(r.players) == 2
        with pytest.raises(RoomError):
            await m.start(r.code, 3)
        await m.start(r.code, 1)
        assert r.status == "playing" and r.game.n == 3 and r.game_no == 2 and r.result is None
        await m.leave(r.code, 1)  # 3 kishi: bot o'rniga o'tadi, egalik odamga
        assert 1 in r.subs and r.owner_id == 2 and r.status == "playing"
    play(go)


@pytest.mark.parametrize("game", GAMES)
def test_idle_player_replaced_and_returns(game):
    async def go(m):
        r, ws = await seat(m, game, 3)
        await m.start(r.code, 1)
        slow = r.turn_player()
        uid = slow.user_id
        r.turn_deadline = 1.0
        await m.tick()
        assert await until(lambda: uid in r.subs)
        assert r.subs[uid] == "medium" and r.to_json(uid)["sub"] and not r.to_json(uid)["your_turn"]
        assert r.owner_id != uid
        before = r.game.move_count
        assert await until(lambda: r.game.move_count > before)  # bot o'ynadi
        await m.take_back(r, uid)
        assert uid not in r.subs and not r.to_json(uid)["sub"]
        assert r.status == "playing"
    play(go)


def test_disconnected_replaced_all_gone_paused():
    async def go(m):
        r, ws = await seat(m, "k108", 3)
        await m.start(r.code, 1)
        for i in (1, 2, 3):
            await m.disconnect(r, i, ws[i])
        await m.tick()
        assert not r.subs
        for i in (1, 2, 3):
            r.left_at[i] -= rooms.SUB_LIMIT
        await m.tick()
        assert await until(lambda: len(r.subs) == 3)
        await asyncio.sleep(1.5)
        n = r.game.move_count
        await asyncio.sleep(1.5)
        assert r.game.move_count == n and r.status == "playing"  # botlar o'zaro o'ynamaydi
        await m.connect(r, 2, WS())
        assert set(r.subs) == {1, 3} and r.owner_id == 2
        r2 = pickle.loads(pickle.dumps(r))
        assert r2.subs == r.subs and r2.flex
    play(go)


def test_substituted_player_gets_no_record():
    async def go(m):
        r, ws = await seat(m, "durak", 3)
        await m.start(r.code, 1)
        await m.resign(r.code, 2)
        assert r.status == "playing" and set(r.subs) == {2}
        g = r.game
        for s in (0, 2):
            g.out.append(s)
        g.durak, g.winner, g.turn = 1, "done", -1
        await m._after_move(r)
        assert (await db.user_record(2)) == {"win": 0, "draw": 0, "loss": 0}
        assert (await db.user_record(1))["win"] == 1 and (await db.user_record(3))["win"] == 1
        assert (await db.get_user(2))["rating"] == 1000
    play(go)


def test_kick_bot_restarts_from_zero():
    async def go(m):
        r, ws = await seat(m, "bura", 4)
        await m.start(r.code, 1)
        old = r.game
        old.penalties = [4, 2]
        await m.resign(r.code, 2)
        with pytest.raises(RoomError):
            await m.kick_bot(r.code, 3, 2)
        with pytest.raises(RoomError):
            await m.kick_bot(r.code, 1, 3)  # odamni chiqarib bo'lmaydi
        await m.kick_bot(r.code, 1, 2)
        assert ws[2].closed and r.game is not old and r.game.n == 3 and r.game.penalties == [0, 0, 0]
        assert [p.user_id for p in r.players] == [1, 3, 4] and r.fmt == "3p"
        # ikkitasi ketsa: biri chiqarilgach bitta odam qoladi — xona yana kutadi
        await m.resign(r.code, 3)
        await m.resign(r.code, 4)
        await m.kick_bot(r.code, 1, 3)
        assert r.status == "waiting" and [p.user_id for p in r.players] == [1] and not r.subs
        await m.join(r.code, U(5))
        await m.start(r.code, 1)
        assert r.status == "playing" and r.fmt == "1v1"
    play(go)


@pytest.mark.parametrize("game", GAMES)
def test_two_players_leaver_loses(game):
    async def go(m):
        r, ws = await seat(m, game, 2)
        await m.start(r.code, 1)
        await m.disconnect(r, 1, ws[1])
        await m.tick()
        r.left_at[1] -= rooms.LEAVE_LIMIT - 5
        await m.tick()
        await asyncio.sleep(0.05)
        assert r.status == "playing" and not r.subs
        r.left_at[1] -= 6
        await m.tick()
        assert await until(lambda: r.status == "finished" and r.result.get("left"))
        assert (await db.user_record(1))["loss"] == 1 and (await db.user_record(2))["win"] == 1
        assert (await db.get_user(1))["rating"] < 1000 < (await db.get_user(2))["rating"]
        assert r.owner_id == 2
        await m.start(r.code, 2)  # yolg'iz qoldi: xona yana do'st kutadi
        assert r.status == "waiting"
    play(go)


def test_play_level():
    async def go(m):
        assert await db.play_level(1, "bura") == "medium"
        assert await db.play_level(999, "bura") == "medium"
        await db.update_user(1, lang="uz")
        for i in range(12):
            await db.save_game("bura", "X", False, 5, [
                {"user_id": 1, "name": "a", "is_bot": False, "score": 0, "result": "win", "rating_delta": 0},
                {"user_id": 2, "name": "b", "is_bot": False, "score": 0, "result": "loss", "rating_delta": 0}])
        assert await db.play_level(1, "bura") == "hard" and await db.play_level(2, "bura") == "easy"
        assert await db.play_level(1, "durak") == "medium"
    play(go)


def test_domino_three_players():
    """3 kishi: har kim o'zi uchun, 7 tadan tosh, 7 tasi bozorda; g'olib ikkala raqib ochkosini oladi."""
    import random
    for seed in range(120):
        for variant in ("draw", "block"):
            g = domino.Game("3p", {"variant": variant, "target": 51}, seed)
            assert [len(h) for h in g.hands] == [7, 7, 7] and len(g.boneyard) == 7 and g.scores == [0, 0, 0]
            steps = 0
            while not g.winner:
                steps += 1
                assert steps < 3000
                no = g.round_no
                if no == g.round_no and not g.winner:
                    tiles = [t for h in g.hands for t in h] + g.boneyard + [tuple(sorted(t)) for t in g.chain]
                    assert sorted(tiles) == sorted(domino.ALL_TILES)
                before = list(g.scores)
                g.action(g.turn, *domino.bot_action(g, g.turn, "medium"))
                if g.round_no != no or g.winner:
                    lr = g.last_round
                    w = lr["winner"]
                    if w is None:
                        assert g.scores == before and lr["pips"].count(min(lr["pips"])) > 1
                    else:
                        assert lr["points"] == sum(lr["pips"]) - lr["pips"][w]
                        assert g.scores[w] == before[w] + lr["points"]
            assert g.scores[g.match_winner] == max(g.scores) >= 51
    g = domino.Game("3p", {}, 1)
    assert domino.bot_action(g, g.turn, "hard")[0] == "play"


def test_domino_single_round_then_watchers():
    async def go(m):
        r, _ = await seat(m, "domino", 2)
        await m.start(r.code, 1)
        await m.join(r.code, U(3))
        while r.status == "playing":
            await human_step(m, r)
        assert r.result["side"] in (0, 1, None)
        await m.start(r.code, 1)
        assert r.game.n == 3 and r.fmt == "3p"
    play(go)

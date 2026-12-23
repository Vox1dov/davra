"""Uzun narda: qoidalar, zar, navbat, soat, botlar va server tekshiruvi."""
import asyncio
import copy
import pickle
import random
import time

import pytest

from app import db, narda
from app.narda import N, Game, Solver, head_limit, pips
from app.rooms import RoomError, RoomManager


def game(me=None, opp=None, dice=(5, 3), off=(0, 0), played=(1, 1)):
    """0-o'rindiq navbatda; me/opp - {xona: soni} har kimning o'z yo'lida."""
    g = Game()
    for s, d in ((0, me), (1, opp)):
        if d is not None:
            g.pos[s] = [d.get(i, 0) for i in range(24)]
    g.off, g.turns_played, g.turn, g.hist, g.turn_no = list(off), list(played), 0, [], 0
    g._begin(dice)
    return g


def test_start_position_and_opening():
    for _ in range(30):
        g = Game()
        a, b = g.opening
        assert a != b and [sum(p) for p in g.pos] == [N, N] and g.pos[0][0] == g.pos[1][0] == N
        assert pips([N] + [0] * 23) == 360


def test_one_checker_from_head():
    g = game(dice=(5, 3))
    assert {m[0] for m in g.legal()} == {0}
    g.step(0, 0, 5)
    assert g.legal() == [(5, 8, 3)]  # ikkinchi tosh boshdan olinmaydi


@pytest.mark.parametrize("d,heads", [(6, 2), (4, 2), (3, 2), (5, 1), (2, 1), (1, 1)])
def test_first_turn_doubles(d, heads):
    assert head_limit((d,) * 4, True) == heads
    assert head_limit((d,) * 4, False) == 1


def test_first_turn_six_six_plays_two():
    g = game(dice=(6, 6), played=(0, 0))  # 12-xonada raqib boshi: har tosh faqat bir marta yuradi
    assert g.need == 2
    g.step(0, 0, 6)
    g.step(0, 0, 6)
    assert g.legal() == [] and g.pos[0][6] == 2


def test_double_gives_four_moves():
    g = game({0: 10, 4: 5}, dice=(2, 2))
    assert g.need == 4 and g.left == (2, 2, 2, 2)


def test_cannot_land_on_opponent_even_single():
    g = game({0: 14, 2: 1}, {0: 14, 17: 1}, dice=(5, 3))  # raqibning 17-xonasi = mening 5-xonam
    assert all(m[1] != 5 for m in g.legal())
    with pytest.raises(ValueError):
        g.step(0, 0, 5)


def test_both_dice_required():
    # 5 ni 10 dan yursa 3 qolmaydi: server ikkala zar ham o'ynaladigan yo'lni talab qiladi
    for seed in range(300):
        g = Game()
        rnd = random.Random(seed)
        while g.winner is None and g.move_count < 60:
            n = 0
            while (lg := g.legal()):
                m = rnd.choice(lg)
                g.step(g.turn, m[0], m[1])
                n += 1
                if g.winner:
                    break
            if g.winner is None:
                assert n == g.need  # qonuniy yurishlar hech qachon boshi berk yo'lga olib bormaydi
                g.done(g.turn)


def test_only_one_die_must_be_larger():
    # bitta tosh: 20 dan 6 yoki 1; boshqalari raqib bilan to'silgan holatda faqat bittasi o'ynaladi
    me, opp = {10: 1, 23: 14}, {}
    # 10+6=16, 10+1=11 mumkin; 17 (16+1, 11+6) raqibda = raqibning 5-xonasi
    opp = {5: 1, 0: 14}
    g = game(me, opp, dice=(6, 1))
    assert g.need == 1 and g.only == 6 and g.legal() == [(10, 16, 6)]


def test_smaller_die_when_larger_impossible():
    g = game({10: 1, 23: 14}, {4: 1, 0: 14, 5: 0}, dice=(6, 1))  # 16 raqibda
    assert all(m[2] == 1 for m in g.legal()[:1]) and g.legal()[0][:2] == (10, 11)


def test_wall_of_six_needs_opponent_ahead():
    me = {1: 2, 2: 1, 3: 1, 4: 1, 5: 1, 15: 9}  # 6-xonaga qo'yilsa 1..6 = raqibning 13..18
    assert (1, 6, 5) not in game(me, {0: 15}, dice=(5, 3)).legal()
    assert (1, 6, 5) in game(me, {0: 14, 20: 1}, dice=(5, 3)).legal()  # oldinda raqib toshi bor
    assert (1, 6, 5) not in game(me, {0: 14, 12: 1}, dice=(5, 3)).legal()  # orqada - bo'lmaydi


def test_no_moves_passes_turn():
    me = {17: 15}
    opp = {7: 5, 8: 5, 0: 5}  # mening 19 va 20-xonam band
    g = game(me, opp, dice=(3, 2))
    assert g.hist[0]["steps"] == [] and g.turn_no >= 1
    assert g.hist[0]["seat"] == 0 and g.hist[0]["dice"] == [3, 2]


def test_deadlock_ends_as_draw():
    g = game({17: 15}, {6: 5, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2}, dice=(3, 2))  # sun'iy: ikkalasi ham yura olmaydi
    assert (g.winner, g.win_seat, g.reason) == ("draw", None, "stuck")
    assert g.legal() == [] and g.to_json(0)["winner"] == "draw"


def test_bear_off_only_from_home():
    assert all(m[1] < 24 for m in game({17: 1, 23: 14}, {0: 15}, dice=(5, 1)).legal())
    g = game({18: 1, 23: 14}, {0: 15}, dice=(6, 1))
    assert (18, 24, 6) in g.legal() and (23, 24, 1) in g.legal()


def test_bear_off_bigger_die_takes_farthest():
    g = game({20: 2, 22: 3}, {0: 15}, dice=(6, 5), off=(10, 0))
    assert g.legal() == [(20, 24, 6)] or {m[0] for m in g.legal()} == {20}
    g.step(0, 20, 24)
    assert g.off[0] == 11


def test_win_and_mars():
    g = game({23: 1}, {0: 15}, dice=(4, 2), off=(14, 0))
    g.step(0, 23, 24)
    assert (g.winner, g.win_seat, g.reason, g.mars) == ("done", 0, "off", True)
    g = game({23: 1}, {23: 14}, dice=(4, 2), off=(14, 1))
    g.step(0, 23, 24)
    assert g.mars is False
    with pytest.raises(ValueError):
        g.step(0, 23, 24)


def test_undo_and_done():
    g = game(dice=(5, 3))
    with pytest.raises(ValueError):
        g.done(0)  # majburiy yurish qolgan
    with pytest.raises(ValueError):
        g.undo(0)
    g.step(0, 0, 5)
    g.step(0, 5, 8)
    g.undo(0)
    assert g.pos[0][5] == 1 and g.left == (3,) and g.head == 1
    g.undo(0)
    assert g.pos[0][0] == N and g.left == (5, 3) and g.head == 0 and len(g.legal()) == 2
    g.step(0, 0, 3)
    g.step(0, 3, 8)
    g.done(0)
    assert g.hist[0]["steps"] == [[0, 3, 3], [3, 8, 5]] and g.turn == 1
    with pytest.raises(ValueError):
        g.undo(0)


@pytest.mark.parametrize("bad", [None, [], [0], [0, 5, 5], ["0", "5"], [True, 5], [0.0, 5], [-1, 4], [0, 99], {"a": 1}])
def test_bad_input(bad):
    g = game(dice=(5, 3))
    with pytest.raises(ValueError):
        g.action(0, "step", bad)
    assert g.pos[0][0] == N


def test_wrong_seat():
    g = game()
    for act in ("undo", "done"):
        with pytest.raises(ValueError):
            g.action(1, act)
    with pytest.raises(ValueError):
        g.action(1, "step", [0, 5])


def test_json_hides_legal_from_opponent_and_state_consistent():
    g = game()
    assert g.to_json(0)["legal"] and not g.to_json(1)["legal"]
    assert g.to_json(None)["legal"] == []


def test_dice_are_fair():
    c = [0] * 7
    for _ in range(12000):
        for x in narda.roll():
            c[x] += 1
    assert c[0] == 0 and all(3600 < v < 4400 for v in c[1:])


def test_clock():
    g = Game()
    g.start_clock(300)
    s = g.turn
    g.turn_started -= 100
    assert 199000 < g.remaining(s) <= 200000 and g.remaining(1 - s) == 300000
    g.turn_started -= 250
    g.action(s, "undo")
    assert (g.reason, g.win_seat) == ("timeout", 1 - s)


@pytest.mark.parametrize("a,b", [("easy", "medium"), ("medium", "hard"), ("hard", "easy")])
def test_bots_play_full_games(a, b):
    for _ in range(2 if "hard" in (a, b) else 6):
        g = Game()
        n = 0
        while g.winner is None:
            s = g.turn
            g.action(s, *narda.bot_action(copy.deepcopy(g), s, (a, b)[s]))
            n += 1
            assert n < 400 and all(sum(g.pos[i]) + g.off[i] == N for i in (0, 1))
            assert not any(g.pos[0][p] and g.pos[1][(p + 12) % 24] for p in range(24))
        assert g.off[g.win_seat] == N


def test_levels_differ():
    def wins(a, b, n):
        w = 0
        for i in range(n):
            g = Game()
            while g.winner is None:
                s = g.turn
                g.action(s, *narda.bot_action(g, s, a if (s == i % 2) else b))
            w += g.win_seat == i % 2
        return w / n
    assert wins("medium", "easy", 60) > 0.6  # Qiyin alohida o'lchangan: O'rtaga qarshi 140/185 (har safar tekshirish uzoq)


def test_hard_wins_at_once_when_possible():
    g = game({22: 1, 23: 1}, {0: 15}, dice=(6, 5), off=(13, 0))
    g.action(0, *narda.bot_action(g, 0, "hard"))
    assert g.win_seat == 0


def test_bot_is_fast():
    g = Game()
    worst = 0.0
    for _ in range(50):
        if g.winner:
            g = Game()
        t = time.perf_counter()
        mv = narda.bot_action(g, g.turn, "hard")
        worst = max(worst, time.perf_counter() - t)
        g.action(g.turn, *mv)
    assert worst < 3


def test_pickle_midgame():
    g = game()
    g.step(0, 0, 5)
    h = pickle.loads(pickle.dumps(g))
    assert h._solver is None and h.legal() == g.legal()
    assert len(pickle.dumps(g)) < 3000


# ---------- xona darajasida ----------

A, B = {"id": 1, "first_name": "Ali"}, {"id": 2, "first_name": "Vali"}


@pytest.fixture
def mgr(tmp_path, monkeypatch):
    monkeypatch.setattr("app.config.DB_PATH", str(tmp_path / "t.db"))

    async def nb(self, room):
        return None
    monkeypatch.setattr(RoomManager, "_bot_turn", nb)
    return RoomManager()


async def _friends(m):
    await db.init()
    for u in (A, B):
        await db.upsert_user(u["id"], u["first_name"], "", "", "")
    room = await m.create(A, "narda", False, "medium", "private", "1v1", {"time": "5"})
    await m.join(room.code, B)
    return room


def test_room_flow_duplicate_and_forged(mgr):
    async def go():
        room = await _friends(mgr)
        g = room.game
        assert g.clock and room.status == "playing"
        cur = next(p for p in room.players if p.seat == g.turn)
        other = next(p for p in room.players if p.seat != g.turn)
        m = g.legal()[0]
        mc = g.move_count
        with pytest.raises(RoomError):
            await mgr.narda_action(room.code, other.user_id, "step", [m[0], m[1]], mc)
        with pytest.raises(RoomError):  # butun navbat faqat bot uchun
            await mgr.narda_action(room.code, cur.user_id, "turn", [[0, 23, 1]], mc)
        with pytest.raises(RoomError):
            await mgr.narda_action(room.code, 999, "step", [m[0], m[1]], mc)
        await asyncio.gather(*[mgr.narda_action(room.code, cur.user_id, "step", [m[0], m[1]], mc) for _ in range(5)])
        assert len(g.steps) == 1  # takroriy xabarlar bajarilmadi
        await mgr.resign(room.code, cur.user_id)
        assert room.status == "finished" and room.result["seat"] == other.seat
        d = {p["user_id"]: p["rating_delta"] for p in room.result["players"]}
        assert d[other.user_id] > 0 > d[cur.user_id]
        st = await db.user_stats(other.user_id)
        assert st
    asyncio.run(go())


def test_normal_finish_saved(mgr):
    async def go():
        room = await _friends(mgr)
        g = room.game
        s = g.turn
        g.pos[s] = [0] * 23 + [1]
        g.off[s] = 14
        g._begin((3, 1))
        uid = next(p.user_id for p in room.players if p.seat == s)
        await mgr.narda_action(room.code, uid, "step", [23, 24], g.move_count)
        assert room.status == "finished" and room.result["reason"] == "off"
        assert {p["score"] for p in room.result["players"]} == {15, 0}
        js = room.to_json(uid)
        assert js["state"]["mars"] is True
    asyncio.run(go())


def test_wall_split_over_opponent_path_is_allowed():
    # raqib yo'lining oxiri va boshiga bo'lingan qator uning yo'lida 6 talik to'siq emas
    me = [0] * 24
    for i in range(8, 14):
        me[i] = 1
    opp = [0] * 24
    opp[5] = 15
    assert narda._wall_ok(me, opp, 0)
    assert Solver(opp, 0, 1).most(me, 0, (1, 2), 0) >= 1

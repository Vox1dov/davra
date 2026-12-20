import asyncio
import os
import tempfile

import pytest

from app import config, db, domino as D
from app.rooms import RoomError, RoomManager


def T(s):
    return D.parse(s)


def test_deal_is_complete_and_unique():
    for fmt, n, bone in (("1v1", 2, 14), ("2v2", 4, 0)):
        for seed in range(20):
            g = D.Game(fmt, seed=seed)
            tiles = [t for h in g.hands for t in h] + g.boneyard
            assert len(tiles) == 28 and len(set(tiles)) == 28
            assert all(len(h) == 7 for h in g.hands) and len(g.boneyard) == bone
            assert all(0 <= a <= b <= 6 for a, b in tiles)
    assert D.Game("2v2", {"variant": "draw"}).rules["variant"] == "block"  # 4 kishida bozor yo'q


def test_opening_highest_double_must_be_played():
    for seed in range(30):
        g = D.Game("1v1", seed=seed)
        doubles = [(s, t) for s in range(2) for t in g.hands[s] if t[0] == t[1]]
        if doubles:
            s, t = max(doubles, key=lambda x: x[1][0])
            assert g.turn == s and g.opening == D.key(t)
            assert g.legal(s) == [(D.key(t), 1)]
            other = next(x for x in g.hands[s] if x != t)
            with pytest.raises(ValueError):
                g.action(s, "play", D.key(other), 1)
            g.action(s, "play", D.key(t), 1)
            assert g.chain == [t] and g.turn == 1 - s


def _setup(g, hands, chain, turn=0, bone=None):
    g.hands = [sorted(T(x) for x in h) for h in hands]
    g.chain = [tuple(int(v) for v in c.split("-")) for c in chain]
    g.placed = [{"seat": 0} for _ in g.chain]
    g.opening = None
    g.turn = turn
    g.passes = 0
    if bone is not None:
        g.boneyard = [T(x) for x in bone]


def test_legal_moves_and_ends():
    g = D.Game("1v1", seed=1)
    _setup(g, [["2-5", "3-3", "1-6", "0-2"], ["4-4"]], ["2-4", "4-5"])  # uchlar: 2 va 5
    legal = set(g.legal(0))
    assert legal == {("2-5", 0), ("2-5", 1), ("0-2", 0)}
    with pytest.raises(ValueError):
        g.action(0, "play", "3-3", 0)  # mos emas
    with pytest.raises(ValueError):
        g.action(0, "play", "0-2", 1)  # o'ng uchga mos emas
    with pytest.raises(ValueError):
        g.action(1, "play", "4-4", 0)  # navbat emas
    with pytest.raises(ValueError):
        g.action(0, "play", "6-6", 0)  # qo'lda yo'q
    g.action(0, "play", "0-2", 0)
    assert g.chain[0] == (0, 2) and g.ends() == (0, 5)
    # ikki uch bir xil bo'lsa bitta variant
    g2 = D.Game("1v1", seed=2)
    _setup(g2, [["3-6"], ["1-1"]], ["3-3"])
    assert g2.legal(0) == [("3-6", 0)]


def test_draw_until_playable_then_auto_pass():
    g = D.Game("1v1", seed=3)
    _setup(g, [["0-0", "0-1"], ["6-6", "5-6"]], ["2-4"], bone=["3-3", "1-4"])
    assert g.phase() == "draw" and not g.legal(0)
    with pytest.raises(ValueError):
        g.action(0, "pass")  # bozor bor: o'tkazib bo'lmaydi
    g.action(0, "draw")  # 1-4 olindi (oxiridan)
    assert (1, 4) in g.hands[0] and g.legal(0) == [("1-4", 1)]
    g.action(0, "play", "1-4", 1)
    # 1-o'yinchida yurish yo'q, bozorda 3-3: oladi, baribir yo'q -> avtomatik o'tkazadi
    assert g.turn == 1 and g.phase() == "draw"
    g.action(1, "draw")
    assert g.turn == 0 and g.last["type"] == "pass"
    assert {1, 2} <= g.missing[1]


def test_domino_win_scores_opponent_pips():
    g = D.Game("1v1", seed=4)
    _setup(g, [["4-5"], ["6-6", "1-2"]], ["2-4"])
    g.action(0, "play", "4-5", 1)
    assert g.winner == "done" and g.match_winner == 0
    assert g.scores == [15, 0] and g.last_round["reason"] == "domino"
    assert g.to_json(1)["hands_left"][1] == ["1-2", "6-6"]


def test_blocked_game_lowest_pips_and_draw():
    g = D.Game("1v1", {"variant": "block"}, seed=5)
    _setup(g, [["0-1", "5-5"], ["0-0", "6-6"]], ["3-4"], bone=[])
    g._skip_stuck()
    assert g.winner == "done" and g.last_round["reason"] == "blocked"
    assert g.match_winner == 0 and g.scores[0] == 12  # 11 < 12
    g = D.Game("1v1", {"variant": "block"}, seed=6)
    _setup(g, [["0-1", "5-5"], ["0-0", "5-6"]], ["3-4"], bone=[])
    g._skip_stuck()
    assert g.winner == "done" and g.match_winner is None and g.scores == [0, 0]


def test_two_vs_two_teams():
    g = D.Game("2v2", seed=7)
    assert g.teams == [0, 1, 0, 1]
    _setup(g, [["1-2"], ["6-6"], ["5-5"], ["4-4"]], ["3-1"], turn=0, bone=[])
    g.action(0, "play", "1-2", 1)
    assert g.match_winner == 0 and g.scores[0] == 12 + 8  # 1 va 3 o'rindiqlar (raqib jamoa)


def test_multi_round_match_to_target():
    g = D.Game("1v1", {"target": 51}, seed=8)
    rounds = 0
    while not g.winner:
        s = g.turn
        g.action(s, *D.bot_action(g, s, "medium"))
        if g.last.get("type") == "round":
            rounds += 1
    assert max(g.scores) >= 51 and g.match_winner is not None and rounds >= 1


def test_hidden_hands_and_resign():
    g = D.Game("1v1", seed=9)
    js = g.to_json(0)
    assert len(js["hand"]) == 7 and js["hand_counts"] == [7, 7] and js["hands_left"] is None
    assert D.Game("1v1", seed=9).to_json(None)["hand"] == []
    g.resign(1)
    assert g.winner == "done" and g.match_winner == 0


def test_full_bot_games_all_levels():
    D.HARD_TIME = 0.05
    for fmt in ("1v1", "2v2"):
        for seed in range(25):
            g = D.Game(fmt, {"variant": "draw" if seed % 2 else "block"}, seed=seed)
            levels = ["easy", "medium", "hard", "medium"]
            steps = 0
            while not g.winner:
                steps += 1
                assert steps < 500
                s = g.turn
                g.action(s, *D.bot_action(g, s, levels[s]))
            tiles = [t for h in g.hands for t in h] + g.boneyard + g.chain
            assert len(set(tiles)) == 28
    D.HARD_TIME = 0.9


def test_room_flow_2v2_and_bot():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2, 3, 4):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            r = await m.create({"id": 1, "first_name": "U1"}, "domino", fmt="2v2")
            assert r.capacity() == 4
            for uid in (2, 3, 4):
                await m.join(r.code, {"id": uid, "first_name": f"U{uid}"})
            assert r.status == "playing" and r.turn_limit() == 40
            g = r.game
            # navbatsiz yurish rad etiladi
            other = next(p for p in r.players if p.seat != g.turn)
            with pytest.raises(RoomError):
                await m.card_action(r.code, other.user_id, "play", [D.key(g.hands[other.seat][0])], None, 1)
            # o'yinni oxirigacha qonuniy yurishlar bilan o'ynaymiz
            steps = 0
            while r.status == "playing":
                steps += 1
                assert steps < 400
                p = r.turn_player()
                mv = D.bot_action(g, p.seat, "medium")
                await m.card_action(r.code, p.user_id, mv[0], [mv[1]] if len(mv) > 1 else [], None,
                                    mv[2] if len(mv) > 2 else None)
            assert r.result["players"] and {x["result"] for x in r.result["players"]} <= {"win", "loss", "draw"}
            # bot bilan
            b = await m.create({"id": 1, "first_name": "U1"}, "domino", vs_bot=True, level="easy")
            assert b.status == "playing" and len(b.players) == 2 and b.turn_limit() is None
        asyncio.run(run())


def test_double_move_and_many_rooms():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in range(1, 81):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            # bir xil yurishni bir vaqtda ikki marta yuborish: faqat bittasi o'tadi
            r = await m.create({"id": 1, "first_name": "U1"}, "domino", fmt="1v1", rules={"variant": "block"})
            await m.join(r.code, {"id": 2, "first_name": "U2"})
            p = r.turn_player()
            mv = D.bot_action(r.game, p.seat, "medium")
            res = await asyncio.gather(*[m.card_action(r.code, p.user_id, mv[0], [mv[1]], None, mv[2]) for _ in range(2)],
                                       return_exceptions=True)
            assert sum(isinstance(x, RoomError) for x in res) == 1
            assert r.game.move_count == 1 and len(r.game.chain) == 1

            # 40 ta xona parallel o'ynaladi
            async def play(i):
                a, b = 3 + 2 * i, 4 + 2 * i
                room = await m.create({"id": a, "first_name": "A"}, "domino", fmt="1v1")
                await m.join(room.code, {"id": b, "first_name": "B"})
                steps = 0
                while room.status == "playing":
                    steps += 1
                    assert steps < 300
                    pl = room.turn_player()
                    mv = D.bot_action(room.game, pl.seat, "easy")
                    await m.card_action(room.code, pl.user_id, mv[0], [mv[1]] if len(mv) > 1 else [], None,
                                        mv[2] if len(mv) > 2 else None)
                    await asyncio.sleep(0)
                return room
            rooms = await asyncio.gather(*[play(i) for i in range(38)])
            assert len({x.code for x in rooms}) == 38 and all(x.status == "finished" for x in rooms)
        asyncio.run(run())

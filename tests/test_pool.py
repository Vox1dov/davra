import asyncio
import math
import os
import pickle
import random
import tempfile

import pytest

from app import config, db
from app import pool as G
from app import pool_physics as P
from app.rooms import RoomError, RoomManager
from app.tournament import Tournament, TournamentManager, seed_order


def aim(balls, ball, pocket):
    """Shar `ball` ni `pocket` cho'ntakka yo'naltiruvchi zarba (ghost-ball usuli)."""
    bx, by = balls[ball]
    px, py = P.POCKET_AIM[pocket]
    ux, uy = px - bx, py - by
    d = math.hypot(ux, uy)
    gx, gy = bx - ux / d * P.D, by - uy / d * P.D
    cx, cy = balls[0]
    ax, ay = gx - cx, gy - cy
    n = math.hypot(ax, ay)
    return {"ax": ax / n, "ay": ay / n}


def game_with(balls, groups=(None, None), turn=0):
    g = G.Game(rules={"kind": "eight"}, seed=1)
    g.balls = dict(balls)
    g.groups = list(groups)
    g.turn = turn
    g.is_break = False
    g.ball_in_hand = False
    g.kitchen = False
    return g


def no_overlap(pos):
    ids = list(pos)
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            assert math.dist(pos[ids[i]], pos[ids[j]]) >= P.D - 1e-6, (ids[i], ids[j])


# ---------------- fizika ----------------

def test_rack_has_16_balls_correctly_placed():
    for s in range(20):
        b = P.rack(random.Random(s))
        assert sorted(b) == list(range(16))
        no_overlap(b)
        # 8-shar uchburchak markazida (3-qator o'rtasi)
        assert abs(b[8][1] - P.W / 2) < 0.001 and b[8][0] > P.FOOT[0] + P.D
        # orqa burchaklarda bitta solid va bitta striped
        back = sorted((k for k in b if k), key=lambda k: -b[k][0])[:5]
        corners = [min(back, key=lambda k: b[k][1]), max(back, key=lambda k: b[k][1])]
        assert {G.group_of(c) for c in corners} == {"solid", "stripe"}
        assert b[0] == P.HEAD


def test_straight_pot_and_cushion_and_stop():
    balls = {0: (1.2, 0.5), 1: (1.7, 0.3)}
    s = P.simulate(balls, tuple(aim(balls, 1, 2).values()), 0.4)
    assert s.first_hit == 1 and (1, 2) in s.potted
    # yolg'iz shar bortdan qaytadi va to'xtaydi
    s = P.simulate({0: (0.4, 0.56)}, (1, 0), 0.6)
    assert any(e[1] == "c" for e in s.events)
    x, y = s.positions()[0]
    assert P.on_table(x, y) and s.t < P.MAX_TIME
    # aylanish: pastdan urilgan oq shar orqaga qaytadi
    balls = {0: (1.0, 0.56), 3: (1.4, 0.56)}
    def cue_xs(spin):
        sim = P.simulate(balls, (1, 0), 0.35, spin=spin)
        return [f[0] / 1000 for f in sim.frames if f[0] >= 0][:int(20 * P.FPS / 30)]
    xs = cue_xs(-1)
    hit = next(i for i, x in enumerate(xs) if x > 1.33)
    assert min(xs[hit:]) < 1.25            # orqaga qaytdi
    assert max(cue_xs(1)) > 1.5            # oldinga ergashdi


def test_random_shots_keep_balls_apart_and_on_table():
    rng = random.Random(7)
    for s in range(25):
        b = P.rack(random.Random(s))
        for _ in range(4):
            if 0 not in b:
                b[0] = P.HEAD
            ang = rng.uniform(0, 2 * math.pi)
            sim = P.simulate(b, (math.cos(ang), math.sin(ang)), rng.uniform(0.1, 1.0), rng.uniform(-1, 1))
            pos = sim.positions()
            no_overlap(pos)
            assert len(pos) + len(sim.potted) == len(b)  # shar yo'qolmaydi
            for x, y in pos.values():
                assert -0.06 < x < P.L + 0.06 and -0.06 < y < P.W + 0.06
            assert sim.t < P.MAX_TIME
            # kadrlar har bir sharni o'z ichiga oladi
            assert all(len(f) == 2 * len(sim.ids) for f in sim.frames)
            b = pos


def test_break_is_fast_and_moves_rack():
    import time
    b = P.rack(random.Random(3))
    t = time.time()
    sim = P.simulate(b, (P.FOOT[0] - P.HEAD[0], 0.001), 1.0)
    assert time.time() - t < 1.0
    moved = sum(1 for k, v in sim.positions().items() if k and math.dist(v, b[k]) > 0.05)
    assert moved + len(sim.potted) >= 8


# ---------------- qoidalar ----------------

def test_scratch_gives_ball_in_hand():
    balls = {0: (1.0, 0.5), 1: (0.6, 0.5), 9: (1.6, 0.9)}
    g = game_with(balls, ("solid", "stripe"))
    # oq sharni to'g'ridan-to'g'ri cho'ntakka
    px, py = P.POCKET_AIM[1]
    g.action(0, "shot", {"ax": px - 1.0, "ay": py - 0.5, "power": 0.5})
    assert g.last["foul"] == "scratch" and g.turn == 1 and g.ball_in_hand and 0 in g.balls
    # erkin shar: raqib istalgan joyga qo'yadi, lekin boshqa shar ustiga emas
    g.anim_until = 0
    with pytest.raises(ValueError):
        g.action(1, "shot", {"ax": 1, "ay": 0, "power": 0.5, "cue": [0.6, 0.5]})
    g.action(1, "shot", {"ax": 1, "ay": 0.0, "power": 0.3, "cue": [0.3, 0.9]})


def test_fouls_no_hit_wrong_first_no_rail():
    balls = {0: (0.5, 0.56), 1: (1.5, 0.2), 9: (1.0, 0.56)}
    g = game_with(balls, ("solid", "stripe"))
    g.action(0, "shot", {"ax": 1, "ay": 0, "power": 0.6})  # birinchi bo'lib 9 (raqibniki)
    assert g.last["foul"] == "wrong_first" and g.turn == 1 and g.ball_in_hand
    # hech narsaga tegmadi
    g = game_with({0: (0.5, 0.2), 1: (1.5, 0.9), 9: (1.5, 0.3)}, ("solid", "stripe"))
    g.action(0, "shot", {"ax": -1, "ay": 0, "power": 0.3})
    assert g.last["foul"] == "no_hit"
    # tegdi, lekin hech bir shar bortga bormadi va tushmadi
    g = game_with({0: (0.8, 0.56), 1: (0.9, 0.56), 9: (1.8, 0.9)}, ("solid", "stripe"))
    g.action(0, "shot", {"ax": 1, "ay": 0, "power": 0.05})
    assert g.last["foul"] == "no_rail" and g.turn == 1


def test_group_assignment_and_turn_continues():
    balls = {0: (1.2, 0.5), 3: (1.7, 0.3), 12: (0.5, 0.8), 8: (0.6, 0.3)}
    g = game_with(balls)
    g.action(0, "shot", dict(aim(balls, 3, 2), power=0.4))
    assert g.groups == ["solid", "stripe"] and g.turn == 0 and not g.last["foul"]
    assert g.last["assigned"] == "solid"
    # raqib sharini tushirsa navbat o'tadi
    b2 = dict(g.balls)
    b2[0] = (1.2, 0.5)
    b2[12] = (1.7, 0.3)
    g2 = game_with(b2, ("solid", "stripe"))
    g2.balls.pop(3, None)
    g2.balls[1] = (0.3, 0.9)
    g2.action(0, "shot", dict(aim(g2.balls, 12, 2), power=0.4))
    assert g2.last["foul"] == "wrong_first" and g2.turn == 1


def test_eight_ball_rules():
    # o'z sharlari tugamagan holda 8 ni tushirish -> mag'lubiyat
    balls = {0: (1.2, 0.5), 8: (1.7, 0.3), 2: (0.4, 0.9), 10: (0.4, 0.2)}
    g = game_with(balls, ("solid", "stripe"))
    g.action(0, "shot", dict(aim(balls, 8, 2), power=0.4, pocket=2))
    assert g.winner == 1 and g.reason in ("eight_early", "eight_foul")
    # o'z sharlari tugagan, to'g'ri cho'ntak -> g'alaba
    balls = {0: (1.2, 0.5), 8: (1.7, 0.3), 10: (0.4, 0.2)}
    g = game_with(balls, ("solid", "stripe"))
    assert g.on_eight(0) and g.target_group(0) == {8}
    g.action(0, "shot", dict(aim(balls, 8, 2), power=0.4, pocket=2))
    assert g.winner == 0 and g.reason == "eight"
    # noto'g'ri e'lon qilingan cho'ntak -> mag'lubiyat
    g = game_with(balls, ("solid", "stripe"))
    g.action(0, "shot", dict(aim(balls, 8, 2), power=0.4, pocket=5))
    assert g.winner == 1 and g.reason == "eight_pocket"
    # 8 + oq shar birga tushsa -> mag'lubiyat
    balls = {0: (1.85, 0.15), 8: (2.0, 0.07), 10: (0.4, 0.2)}
    g = game_with(balls, ("solid", "stripe"))
    for pw in (0.6, 0.8, 1.0):
        g = game_with(balls, ("solid", "stripe"))
        g.action(0, "shot", {"ax": 1, "ay": -0.53, "power": pw, "spin": 1, "pocket": 2})
        if 8 in g.last["potted"] and 0 in g.last["potted"]:
            assert g.winner == 1
            break


def test_break_rules_and_rerack():
    g = G.Game(rules={"kind": "eight"}, seed=5)
    assert g.is_break and g.ball_in_hand and g.kitchen
    # break: oq shar faqat "uy" chizig'idan chapda
    with pytest.raises(ValueError):
        g.action(g.turn, "shot", {"ax": 1, "ay": 0, "power": 1, "cue": [1.0, 0.56]})
    s = g.turn
    g.action(s, "shot", {"ax": 1, "ay": 0.001, "power": 1.0, "cue": [0.5, 0.56]})
    assert not g.is_break and g.groups == [None, None]  # break dan keyin stol ochiq
    # 8 break da tushsa qayta teriladi
    g = G.Game(rules={"kind": "eight"}, seed=5)
    g.balls = {0: P.HEAD, 8: (P.L - 0.15, 0.06), 1: (1.5, 0.9)}
    bx, by = g.balls[8]
    g.action(g.turn, "shot", dict(aim(g.balls, 8, 2), power=0.7))
    if 8 in g.last["potted"]:
        assert g.message.get("rerack") and g.is_break and len(g.balls) == 16


def test_duplicate_and_early_shots_rejected_and_timeout():
    g = G.Game(seed=2)
    s = g.turn
    g.action(s, "shot", {"ax": 1, "ay": 0, "power": 1, "no": 0})
    with pytest.raises(ValueError):
        g.action(g.turn, "shot", {"ax": 1, "ay": 0, "power": 0.5, "no": 0})  # takroriy
    with pytest.raises(ValueError):
        g.action(g.turn, "shot", {"ax": 1, "ay": 0, "power": 0.5, "no": 1})  # sharlar harakatda
    with pytest.raises(ValueError):
        g.action(1 - g.turn, "shot", {"ax": 1, "ay": 0, "power": 0.5})  # navbat emas
    with pytest.raises(ValueError):
        g.action(g.turn, "shot", {"ax": "nan", "ay": 0, "power": 0.5})
    g.anim_until = 0
    t = g.turn
    g.action(t, "timeout")
    assert g.turn == 1 - t and g.ball_in_hand and g.last["foul"] == "timeout"


def test_rus_rack_and_rules():
    b = P.rack_rus(random.Random(1))
    assert sorted(b) == list(range(16)) and b[0] == P.HEAD
    no_overlap(b)
    g = G.Game(seed=3)
    assert g.rus and g.rules["kind"] == "rus" and g.table is P.TABLE_RUS
    js = g.to_json(0)
    assert js["scores"] == [0, 0] and js["on_eight"] == [False, False] and len(js["targets"]) == 15
    assert js["table"]["corner"] == P.TABLE_RUS.CORNER_CUT < P.TABLE_8.CORNER_CUT

    def rus_game(balls, turn=0):
        g = G.Game(seed=1)
        g.balls = dict(balls); g.turn = turn
        g.is_break = False; g.ball_in_hand = False; g.kitchen = False
        return g

    # 8-shar oddiy shar: istalgan shar istalgan cho'ntakka, guruh yo'q, navbat davom etadi
    g = rus_game({0: (0.8, 0.56), 8: (1.2, 0.56), 3: (1.0, 0.3)})
    sim = P.simulate(g.balls, (1, 0), 0.5, 0, g.table)
    g._resolve(0, dict(g.balls), sim, None, 0.5)
    assert g.groups == [None, None]
    if 8 in [b for b, _ in sim.potted]:
        assert g.scores[0] == 1 and g.turn == 0
    # 8 ta tushirgan yutadi
    g = rus_game({0: (0.8, 0.56), 5: (1.2, 0.56)})
    g.scores = [7, 3]
    g.potted_by = [[1, 2, 3, 4, 6, 7, 8], [9, 10, 11]]
    sim = P.Sim(g.balls, g.table)
    sim.potted = [(5, 0)]
    sim.first_hit = 5
    sim.rail_after_hit = True
    sim.b = {0: [0.8, 0.56, 0, 0]}
    g._resolve(0, dict(g.balls), sim, None, 0.5)
    assert g.winner == 0 and g.reason == "rus8" and g.scores[0] == 8
    # oq shar tushsa - foul: navbat raqibga, oq shar qo'lda; tushgan shar hisoblanadi
    g = rus_game({0: (0.8, 0.56), 5: (1.2, 0.56), 6: (1.5, 0.3)})
    sim = P.Sim(g.balls, g.table)
    sim.potted = [(5, 0), (0, 1)]
    sim.first_hit = 5
    sim.rail_after_hit = True
    sim.b = {6: [1.5, 0.3, 0, 0]}
    g._resolve(0, dict(g.balls), sim, None, 0.5)
    assert g.last["foul"] == "scratch" and g.turn == 1 and g.ball_in_hand and g.scores[0] == 1
    # hech narsa tushmasa va bortga tegmasa - foul
    g = rus_game({0: (0.8, 0.56), 5: (1.2, 0.56)})
    sim = P.Sim(g.balls, g.table)
    sim.first_hit = 5
    sim.rail_after_hit = False
    g._resolve(0, dict(g.balls), sim, None, 0.5)
    assert g.last["foul"] == "no_rail" and g.turn == 1


def test_rus_pockets_are_tighter_than_8ball():
    for k in range(6):
        assert P.TABLE_RUS.POCKETS[k][2] < P.TABLE_8.POCKETS[k][2]
    assert P.TABLE_RUS.CORNER_CUT < P.TABLE_8.CORNER_CUT and P.TABLE_RUS.SIDE_HALF < P.TABLE_8.SIDE_HALF


def test_bots_finish_games_all_levels():
    G.BOT_TIME["hard"] = 0.2
    for kind, lv, seed in [(k, l, sd) for k in ("eight", "rus") for l in (("easy", "medium"), ("hard", "easy"))
                           for sd in range(3)]:
        if True:
            g = G.Game(rules={"kind": kind}, seed=seed)
            n = 0
            while g.winner is None:
                n += 1
                assert n < 400
                s = g.turn
                g.anim_until = 0
                g.action(s, *G.bot_action(g, s, lv[s]))
                b = g.balls
                assert len(b) + sum(1 for k in range(16) if k not in b) == 16
    G.BOT_TIME["hard"] = 1.4


# ---------------- xonalar ----------------

def test_room_flow_multiplayer_bot_and_restore():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            r = await m.create({"id": 1, "first_name": "U1"}, "pool")
            await m.join(r.code, {"id": 2, "first_name": "U2"})
            assert r.status == "playing" and r.turn_limit() == 45
            g = r.game
            other = next(p for p in r.players if p.seat != g.turn)
            with pytest.raises(RoomError):
                await m.pool_action(r.code, other.user_id, {"ax": 1, "ay": 0, "power": 1})
            p = r.turn_player()
            # bir xil zarba bir vaqtda ikki marta: faqat bittasi o'tadi
            shot = {"ax": 1, "ay": 0.0005, "power": 1, "no": 0}
            res = await asyncio.gather(*[m.pool_action(r.code, p.user_id, dict(shot)) for _ in range(2)],
                                       return_exceptions=True)
            assert sum(isinstance(x, RoomError) for x in res) == 1 and g.shot_no == 1
            # ikkala o'yinchi bir xil natijani oladi
            j1, j2 = r.to_json(1), r.to_json(2)
            assert j1["state"]["last"]["frames"] == j2["state"]["last"]["frames"]
            assert j1["state"]["balls"] == j2["state"]["balls"]
            # taymer zarba animatsiyasi tugagandan keyin hisoblanadi
            assert r.turn_deadline - 45 > __import__("time").time() - 1
            # qayta ulanish / server qayta yonishi: holat to'liq tiklanadi
            r2 = pickle.loads(pickle.dumps(r))
            assert r2.game.balls == r.game.balls and r2.game.turn == r.game.turn
            # oxirigacha o'ynash
            while r.status == "playing":
                tp = r.turn_player()
                r.game.anim_until = 0
                _, prm = G.bot_action(r.game, tp.seat, "medium")
                prm["no"] = r.game.shot_no
                await m.pool_action(r.code, tp.user_id, prm)
            assert r.result["seat"] in (0, 1)
            assert {x["result"] for x in r.result["players"]} == {"win", "loss"}
            assert sum(x["rating_delta"] for x in r.result["players"]) == 0
            # vaqt tugashi: foul, ikkinchi marta — mag'lubiyat
            r = await m.create({"id": 1, "first_name": "U1"}, "pool")
            await m.join(r.code, {"id": 2, "first_name": "U2"})
            tp = r.turn_player()
            r.game.anim_until = 0
            r.turn_key = (r.game.move_count, tp.user_id)
            await m._turn_timeout(r)
            assert r.game.turn != tp.seat and r.game.ball_in_hand
            # bot bilan
            b = await m.create({"id": 1, "first_name": "U1"}, "pool", vs_bot=True, level="easy")
            assert b.status == "playing" and b.players[1].is_bot and b.turn_limit() is None
            # resign
            await m.resign(b.code, 1)
            assert b.status == "finished" and b.result["seat"] == 1
        asyncio.run(run())


def test_many_rooms_in_parallel():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in range(1, 41):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()

            async def play(i):
                a, b = 1 + 2 * i, 2 + 2 * i
                room = await m.create({"id": a, "first_name": "A"}, "pool")
                await m.join(room.code, {"id": b, "first_name": "B"})
                n = 0
                while room.status == "playing":
                    n += 1
                    assert n < 400
                    tp = room.turn_player()
                    room.game.anim_until = 0
                    _, prm = G.bot_action(room.game, tp.seat, "easy")
                    await m.pool_action(room.code, tp.user_id, prm)
                return room
            rooms = await asyncio.gather(*[play(i) for i in range(20)])
            assert len({r.code for r in rooms}) == 20 and all(r.status == "finished" for r in rooms)
            rows = await db.leaderboard("week", game="pool")
            assert rows and all(r["wins"] + r["losses"] > 0 for r in rows)
            assert await db.leaderboard("today", game="pool")
        asyncio.run(run())


# ---------------- turnir ----------------

def test_tournament_bracket():
    assert seed_order(8) == [0, 7, 3, 4, 1, 6, 2, 5]
    players = [{"id": i, "name": f"P{i}", "rating": 1000 + i * 10} for i in range(1, 7)]
    t = Tournament("t", "pool", {}, players)
    t.build()
    assert len(t.rounds) == 3
    # 6 o'yinchi: 2 ta eng kuchli o'yinchi 1-bosqichdan avtomatik o'tadi
    assert sum(1 for m in t.rounds[0] if m.winner) == 2
    while t.status != "finished":
        m = t.pending()[0]
        t.report(m.id, max(m.a["id"], m.b["id"]))
    assert t.champion == 6


def test_tournament_runs_real_rooms():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in range(1, 5):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            tm = TournamentManager(m)
            t = await tm.create("pool", [{"id": i, "name": f"U{i}"} for i in range(1, 5)])
            for _ in range(3):
                await asyncio.sleep(0.05)
                for code in [x.room for x in t.pending() if x.room]:
                    r = m.get(code)
                    if r.status == "playing":
                        loser = r.players[0].user_id
                        await m.resign(code, loser)
                await asyncio.sleep(0.05)
            assert t.status == "finished" and t.champion is not None
        asyncio.run(run())


def test_leave_playing_room_from_list():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            await db.upsert_user(1, "U1", "", "", "")
            m = RoomManager()
            for game in ("bura", "k108", "pool", "domino", "durak"):
                r = await m.create({"id": 1, "first_name": "U1"}, game, vs_bot=True, level="easy")
                await m.leave(r.code, 1)
                assert r.status == "finished" and r not in m.user_rooms(1)
        asyncio.run(run())


def test_pool_table_and_cue_styles():
    """Stolni xona egasi tanlaydi (o'yindan keyin ham), kiy har zarbada o'yinchidan keladi."""
    import asyncio
    import os
    import tempfile
    import pytest
    from app import pool as G
    assert G.clean_rules({"kind": "eight", "table": "bordo", "call8": False}) == {"kind": "eight", "call8": False, "table": "bordo"}
    assert G.clean_rules({"kind": "eight", "table": "rainbow"}) == {"kind": "eight", "call8": True}
    assert G.clean_rules({"table": "bordo"}) == {"kind": "rus", "call8": False, "table": "bordo"}
    assert G.clean_rules({"kind": "x"})["kind"] == "rus"
    assert G.clean_cue("carbon") == "carbon" and G.clean_cue("x") is None
    g = G.Game(rules={"table": "blue"}, seed=1)
    assert g.rules["table"] == "blue"
    seat = g.turn
    g.action(seat, "shot", {"ax": 1, "ay": 0, "power": 0.9, "cue": [0.5, 0.56], "cs": "silver"})
    assert g.last["cs"] == "silver"
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app import rooms as R
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = R.RoomManager()
            room = await m.create({"id": 1, "first_name": "U1"}, "pool", rules={"table": "uz"})
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            assert room.rules["table"] == "uz" and room.game.rules["table"] == "uz"
            with pytest.raises(R.RoomError):
                await m.shashka_settings(room.code, 1, {"table": "grey"})  # o'yin paytida mumkin emas
            room.status = "finished"
            with pytest.raises(R.RoomError):
                await m.shashka_settings(room.code, 2, {"table": "grey"})  # faqat egasi
            await m.shashka_settings(room.code, 1, {"table": "grey"})
            assert room.rules == {"kind": "rus", "call8": False, "table": "grey"}
        asyncio.run(run())

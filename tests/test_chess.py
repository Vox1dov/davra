import asyncio
import os
import tempfile

import pytest

from app import chess
from app.chess import Game, Pos


def perft(p: Pos, d: int) -> int:
    n = 0
    for m in p.pseudo_moves():
        c = p.make(m)
        if p.is_legal_after(c):
            n += perft(c, d - 1) if d > 1 else 1
    return n


@pytest.mark.parametrize("fen,counts", [
    ("start", [20, 400, 8902]),
    ("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", [48, 2039]),
    ("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", [14, 191, 2812]),
    ("r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", [6, 264, 9467]),
    ("rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", [44, 1486]),
])
def test_perft(fen, counts):
    p = Pos.start() if fen == "start" else Pos.from_fen(fen)
    assert [perft(p, d + 1) for d in range(len(counts))] == counts


def play(g: Game, moves: str):
    for m in moves.split():
        g.play(m)


def test_scholars_mate_and_san():
    g = Game({"time": "none"})
    play(g, "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7")
    assert g.sans == ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"]
    assert g.winner == "w" and g.reason == "mate"
    with pytest.raises(ValueError):
        g.play("a7a6")


def test_castling_en_passant_promotion():
    g = Game({"time": "none"})
    play(g, "e2e4 a7a6 e4e5 d7d5 e5d6")  # o'tib urish
    assert g.sans[-1] == "exd6" and g.captured["w"] == ["p"]
    g = Game({"time": "none"})
    play(g, "g1f3 a7a6 e2e3 a6a5 f1e2 a5a4 e1g1")
    assert g.sans[-1] == "O-O" and g.pos.board[chess.parse_sq("f1")] == "R"
    g = Game({"time": "none"})
    g.pos = Pos.from_fen("8/P6k/8/8/8/8/8/K7 w - - 0 1")
    g._legal_cache = None
    g.play("a7a8")  # shakl ko'rsatilmasa - farzin
    assert g.pos.board[0] == "Q" and g.sans[-1] == "a8=Q"


def test_cannot_castle_through_check():
    p = Pos.from_fen("4k3/8/8/8/8/8/5r2/4K2R w K - 0 1")
    assert (60, 62, "") not in p.legal_moves()


def test_stalemate_repetition_material():
    g = Game({"time": "none"})
    g.pos = Pos.from_fen("7k/8/6Q1/8/8/8/8/K7 w - - 0 1")
    g._legal_cache = None
    g.play("g6f7")
    assert g.winner == "draw" and g.reason == "stalemate"

    g = Game({"time": "none"})
    play(g, "g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8")
    assert g.winner == "draw" and g.reason == "repetition"

    assert Pos.from_fen("8/8/4k3/8/8/2B5/8/K7 w - - 0 1").insufficient()
    assert not Pos.from_fen("8/8/4k3/8/8/2R5/8/K7 w - - 0 1").insufficient()


def test_clock_timeout_and_draw_offer():
    g = Game({"time": "1+0"})
    play(g, "e2e4 e7e5")
    assert g.clock_running() and g.turn == "w"
    g.turn_started -= 61  # oq 61 soniya o'yladi
    assert g.check_timeout()
    assert g.winner == "b" and g.reason == "timeout"

    g = Game({"time": "none"})
    g.offer_draw("w")
    with pytest.raises(ValueError):
        g.offer_draw("w")
    g.answer_draw("b", False)
    assert g.draw_offer is None and g.winner is None
    play(g, "e2e4 e7e5")
    g.offer_draw("w")
    g.answer_draw("b", True)
    assert g.winner == "draw" and g.reason == "agreement"


def test_bot_finds_mate_and_plays_legal():
    p = Pos.from_fen("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1")
    assert chess.best_move(p, set(), ["x"] * 9, "medium") == "d1d8"
    g = Game({"time": "none"})
    for _ in range(12):
        if g.winner:
            break
        g.play(chess.best_move(g.pos, g.history_keys(), g.ucis, "easy"))
    assert g.move_count >= 1


def test_chess_room_flow():
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app.rooms import RoomManager
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            m.last_color[1] = "w"  # oxirgi marta oq edi: endi qora
            room = await m.create({"id": 1, "first_name": "U1"}, "chess", rules={"time": "5+0", "color": "w"})
            assert room.player(1).color == "b" and room.status == "waiting"
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            assert room.status == "playing" and room.player(2).color == "w"
            await m.chess_move(room.code, 2, "f2f3")
            with pytest.raises(Exception):
                await m.chess_move(room.code, 2, "e2e4")  # navbat qorada
            await m.chess_move(room.code, 1, "e7e5")
            await m.chess_move(room.code, 2, "g2g4")
            await m.chess_draw(room.code, 1, "offer")
            await m.chess_draw(room.code, 2, "decline")
            await m.chess_move(room.code, 1, "d8h4")
            assert room.status == "finished" and room.result["reason"] == "mate"
            res = {p["user_id"]: p for p in room.result["players"]}
            assert res[1]["result"] == "win" and res[1]["rating_delta"] > 0
            st = room.to_json(1)["state"]
            assert st["sans"][-1] == "Qh4#" and len(st["boards"]) == 5

            m.last_color[1] = "w"
            r2 = await m.create({"id": 1, "first_name": "U1"}, "chess", vs_bot=True, level="easy",
                                rules={"time": "5+0"})
            assert r2.game.clock is None and r2.rules["time"] == "none"  # bot bilan vaqtsiz
            for t, want in (("30+0", "30+0"), ("none", "10+0"), ("1+0", "10+0")):
                rt = await m.create({"id": 1, "first_name": "U1"}, "chess", rules={"time": t})
                assert rt.rules["time"] == want
            assert r2.status == "playing" and r2.player(1).color == "b"
            for _ in range(50):  # bot oq bilan birinchi yuradi
                await asyncio.sleep(0.1)
                if r2.game.move_count:
                    break
            assert r2.game.move_count == 1 and r2.game.turn == "b"
            await m.resign(r2.code, 1)
            assert r2.status == "finished" and r2.result["winner"] == "w"

        asyncio.run(run())


def test_colors_alternate():
    """Hech kim ketma-ket ikki marta bir xil rangda o'ynamaydi; server qayta yonsa ham eslab qoladi."""
    import asyncio
    import os
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app.rooms import RoomManager
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            await db.init()  # ustun ikkinchi marta qo'shilmaydi
            U = {i: {"id": i, "first_name": f"U{i}"} for i in range(1, 60)}
            for i in U:
                await db.upsert_user(i, f"U{i}", "", "", "")
            m = RoomManager()
            got = []
            for k in range(8):
                r = await m.create(U[1], "chess", vs_bot=True, level="easy")
                r.status = "finished"
                got.append(r.player(1).color)
                await asyncio.sleep(0.05)
                if k == 3:
                    m = RoomManager()  # server qayta yondi
            assert all(a != b for a, b in zip(got, got[1:]))
            firsts = set()
            for i in range(10, 40):  # birinchi o'yin tasodifiy
                r = await m.create(U[i], "chess", vs_bot=True, level="easy")
                r.status = "finished"
                firsts.add(r.player(i).color)
            assert firsts == {"w", "b"}
            # do'st bilan: birining oxirgi rangi bor, ikkinchisi yangi; ikkalasida qarama-qarshi
            for a, b, la, lb in ((2, 3, "w", ""), (4, 5, "", "b"), (6, 7, "w", "b"), (8, 9, "b", "w")):
                m.last_color.update({a: la, b: lb})
                r = await m.create(U[a], "chess")
                await m.join(r.code, U[b])
                assert r.status == "playing" and {p.color for p in r.players} == {"w", "b"}
                assert r.player(a).color != la and r.player(b).color != lb
                n = m._next_game(r)  # revansh
                assert n.player(a).color != r.player(a).color
                assert m.last_color[a] == n.player(a).color
            # ikkalasi ham oxirgi marta oq edi: qura, lekin ranglar har xil
            m.last_color.update({50: "w", 51: "w"})
            r = await m.create(U[50], "chess")
            await m.join(r.code, U[51])
            assert {p.color for p in r.players} == {"w", "b"}
            for _ in range(100):  # bazaga orqa fonda yoziladi: band kompyuterda ko'proq vaqt oladi
                if all([await db.chess_color(i) == m.last_color[i] for i in (2, 3, 6, 7, 8, 9)]):
                    break
                await asyncio.sleep(0.05)
            for i in (2, 3, 6, 7, 8, 9):
                assert await db.chess_color(i) == m.last_color[i]
        asyncio.run(run())


def test_leave_loses():
    """Do'st bilan: chiqib 1 daqiqada qaytmagan yutqazadi, qaytsa davom etadi; ikkalasi chiqsa durang; botda bu yo'q."""
    import time as _t
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app import rooms as R
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = R.RoomManager()

            async def tick():
                await m.tick(); await asyncio.sleep(0.3)

            async def new():
                r = await m.create({"id": 1, "first_name": "U1"}, "chess", rules={"time": "5+0"})
                await m.join(r.code, {"id": 2, "first_name": "U2"})
                r.sockets[1] = {object()}; r.sockets[2] = {object()}
                return r

            m.broadcast = lambda room: asyncio.sleep(0)
            r = await new()
            assert r.to_json(1)["leave_limit"] == R.LEAVE_LIMIT
            r.sockets[2] = set()
            await tick()
            r.left_at[2] -= R.LEAVE_LIMIT - 5
            await tick()
            assert r.status == "playing"      # hali 1 daqiqa bo'lmadi
            r.sockets[2] = {object()}
            await tick()
            assert r.status == "playing" and 2 not in r.left_at   # qaytdi: hisob noldan
            r.sockets[2] = set()
            await tick()
            r.left_at[2] -= R.LEAVE_LIMIT + 1
            await tick()
            assert r.status == "finished" and r.result["left"] and r.result["resigned"] == r.player(2).color
            assert r.result["winner"] == r.player(1).color and r.to_json(1)["leave_limit"] is None

            r = await new()                   # ikkalasi ham chiqib ketdi
            r.sockets[1] = set(); r.sockets[2] = set()
            await tick()
            r.left_at[1] -= R.LEAVE_LIMIT + 1
            await tick()
            assert r.status == "finished" and r.result["winner"] == "draw" and r.result["reason"] == "abandon"
            assert all(p["rating_delta"] == 0 for p in r.result["players"])

            b = await m.create({"id": 1, "first_name": "U1"}, "chess", vs_bot=True, level="easy")
            assert b.to_json(1)["leave_limit"] is None
            b.sockets[1] = set(); b.left_at[1] = _t.time() - R.LEAVE_LIMIT * 5
            await tick()
            assert b.status == "playing"
            for t in asyncio.all_tasks() - {asyncio.current_task()}:
                t.cancel()

        asyncio.run(run())

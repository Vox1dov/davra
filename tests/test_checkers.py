from app.checkers import Game, apply_move, best_move, initial_board, legal_moves


def empty():
    return [["." for _ in range(8)] for _ in range(8)]


def paths(moves):
    return sorted(tuple(tuple(p) for p in m.path) for m in moves)


def test_initial_position():
    b = initial_board()
    assert sum(r.count("w") for r in b) == 12
    assert sum(r.count("b") for r in b) == 12
    assert len(legal_moves(b, "w")) == 7


def test_capture_is_mandatory():
    b = empty()
    b[5][2] = "w"
    b[4][3] = "b"
    b[6][7] = "w"
    moves = legal_moves(b, "w")
    assert paths(moves) == [((5, 2), (3, 4))]


def test_man_captures_backwards():
    b = empty()
    b[3][4] = "w"
    b[4][3] = "b"
    moves = legal_moves(b, "w")
    assert paths(moves) == [((3, 4), (5, 2))]


def test_multi_jump():
    b = empty()
    b[7][0] = "w"
    b[6][1] = "b"
    b[4][3] = "b"
    moves = legal_moves(b, "w")
    assert paths(moves) == [((7, 0), (5, 2), (3, 4))]
    assert len(moves[0].captured) == 2


def test_promotion_mid_capture_continues_as_king():
    b = empty()
    # oq dona 2,1 dan 1,2 ni urib 0,3 ga tushadi -> damka bo'ladi
    # va damka sifatida 2,5 ni urib davom etadi
    b[2][1] = "w"
    b[1][2] = "b"
    b[2][5] = "b"
    moves = legal_moves(b, "w")
    longest = max(moves, key=lambda m: len(m.captured))
    assert len(longest.captured) == 2
    result = apply_move(b, longest)
    er, ec = longest.path[-1]
    assert result[er][ec] == "W"


def test_flying_king_moves_and_captures():
    b = empty()
    b[7][0] = "W"
    b[3][4] = "b"
    moves = legal_moves(b, "w")
    # damka uzoqdan uradi va 2,5 / 1,6 / 0,7 ga tusha oladi
    assert paths(moves) == [((7, 0), (0, 7)), ((7, 0), (1, 6)), ((7, 0), (2, 5))]


def test_king_must_land_where_capture_continues():
    b = empty()
    b[7][0] = "W"
    b[5][2] = "b"
    b[2][3] = "b"  # 3,4 ga tushsa, bu donani urish mumkin
    moves = legal_moves(b, "w")
    first_landings = {m.path[1] for m in moves}
    assert first_landings == {(3, 4)}
    assert all(len(m.captured) == 2 for m in moves)


def test_no_moves_loses():
    g = Game()
    g.board = empty()
    g.board[7][0] = "w"
    g.board[6][1] = "b"
    g.board[5][2] = "b"
    g.board[0][1] = "b"
    g.turn = "b"
    # oq dona qamalgan: 6,1 band, urib tushadigan 5,2 ham band
    m = g.find_move([(0, 1), (1, 0)])
    g.play(m)
    assert g.winner == "b"  # oqning yurishi yo'q


def test_bot_returns_legal_move():
    g = Game()
    for _ in range(10):
        if g.winner:
            break
        m = best_move(g.board, g.turn, "medium")
        assert g.find_move(m.path) is not None
        g.play(m)


def test_draw_offer_and_answer():
    import pickle
    import pytest
    from app.checkers import bot_accepts_draw
    g = Game()
    g.offer_draw("w")
    assert g.to_json()["draw_offer"] == "w"
    with pytest.raises(ValueError):
        g.offer_draw("w")  # takror
    g.answer_draw("b", False)
    assert g.draw_offer is None and g.draw_note["declined_by"] == "b"
    with pytest.raises(ValueError):
        g.offer_draw("w")  # darhol qayta taklif qilib bo'lmaydi
    g.play(g.moves()[0])
    g.offer_draw("b")
    g.play(g.moves()[0])  # yurish javobsiz taklifni bekor qiladi
    assert g.draw_offer is None
    g.offer_draw("w")
    g.answer_draw("b", True)
    assert g.winner == "draw" and g.reason == "agreement"
    # eski saqlangan o'yin (yangi maydonlarsiz) ham ishlaydi
    old = Game()
    for k in ("draw_offer", "draw_note", "offer_ply", "reason"):
        old.__dict__.pop(k, None)
    old = pickle.loads(pickle.dumps(old))
    assert old.to_json()["draw_offer"] is None
    old.offer_draw("b")
    # bot: 2 damka vs 1 damkada (bot kuchsiz tomonda) qabul qiladi, katta ustunlikda yo'q
    b = empty()
    b[0][1] = "W"; b[2][3] = "W"; b[7][6] = "B"
    assert bot_accepts_draw(b, "b") and not bot_accepts_draw(b, "w")
    assert not bot_accepts_draw(initial_board(), "b")  # boshida teng — o'ynaydi


def test_quiet_king_draw_reason():
    from app.checkers import DRAW_PLIES
    g = Game()
    b = empty()
    b[7][2] = "W"; b[0][1] = "B"; b[0][5] = "B"
    g.board = b
    g.quiet_king_plies = DRAW_PLIES - 1
    assert g.to_json()["quiet"] == DRAW_PLIES - 1
    g.play([m for m in g.moves() if not m.captured][0])
    assert g.winner == "draw" and g.reason == "quiet"


def test_rematch_flow():
    import asyncio
    import os
    import tempfile
    import pytest
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app.rooms import RoomManager
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            room = await m.create({"id": 1, "first_name": "U1"}, "shashka")
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            with pytest.raises(Exception):
                await m.rematch(room.code, 1, "offer")  # o'yin hali tugamagan
            await m.chess_draw(room.code, 1, "offer")
            await m.chess_draw(room.code, 2, "decline")
            assert room.status == "playing"  # rad etildi — o'yin davom etadi
            await m.resign(room.code, 1)
            assert room.status == "finished"
            c1 = room.player(1).color
            await m.rematch(room.code, 1, "offer")
            assert room.to_json(2)["rematch"] == [1] and not room.next_code
            await m.rematch(room.code, 2, "decline")
            assert room.rematch_declined == 2 and room.rematch == []
            with pytest.raises(Exception):
                await m.rematch(room.code, 1, "offer")  # raqib rad etgan
            await m.rematch(room.code, 2, "offer")  # fikrini o'zgartirdi
            await m.rematch(room.code, 1, "offer")
            new = m.get(room.next_code)
            assert new.status == "playing" and new.player(1).color != c1
            await m.rematch(room.code, 1, "offer")  # takror bosish zararsiz
            assert room.next_code == new.code
        asyncio.run(run())


def test_winner_not_decided_by_capture_count():
    """G'olib urilgan toshlar soniga qarab emas, qoidalar bo'yicha aniqlanadi."""
    g = Game()
    E = "........"
    # qora 8 tosh, oq 5 tosh; oq tinch yurgach qoraning yurishi qolmaydi
    rows = [E, E, E, "w.......", E, "b.b.b.b.", ".b.b.b.b", "w.w.w.w."]
    g.board = [list(r) for r in rows]
    m = g.find_move([(3, 0), (2, 1)])
    assert m is not None
    g.play(m)
    st = g.to_json()
    assert g.winner == "w"
    assert st["captured"]["w"] == 4 and st["captured"]["b"] == 7  # g'olib kamroq urgan
    assert st["ply"] == 1
    # taslim bo'lish: ko'p urgan tomon ham taslim bo'lsa yutqazadi
    g2 = Game()
    g2.board = [list(r) for r in [E, ".b......", E, E, E, E, "......w.", "w......."]]
    g2.resign("w")
    assert g2.winner == "b" and g2.to_json()["captured"]["w"] == 11 and g2.to_json()["captured"]["b"] == 10


def test_room_autoclose():
    """Ilovadan chiqilsa: bot xonasi 10, do'st bilan xona 20 daqiqada yopiladi; ilovada bo'lsa saqlanadi.
    Tugagan xonalar ro'yxatda ko'rinmaydi va natija ekrani yopilgach o'chadi."""
    import asyncio
    import os
    import tempfile
    import time as _t
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app import rooms as R
        config.DB_PATH = os.path.join(d, "t.db")

        class WS:
            def __init__(self): self.sent, self.code = [], None
            async def send_json(self, m): self.sent.append(m)
            async def close(self, code=None): self.code = code

        async def run():
            await db.init()
            for uid in (1, 2, 3):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = R.RoomManager()
            gone = await m.create({"id": 1, "first_name": "U1"}, "shashka", vs_bot=True)
            stay = await m.create({"id": 3, "first_name": "U3"}, "chess", vs_bot=True, rules={"time": "none"})
            pvp = await m.create({"id": 1, "first_name": "U1"}, "shashka")
            await m.join(pvp.code, {"id": 2, "first_name": "U2"})
            m.here(3)  # 3-o'yinchi ilovada (boshqa sahifada), xonaga ulanmagan
            await m.tick()
            assert gone.away_since and pvp.away_since and stay.away_since is None
            old = _t.time() - R.BOT_AWAY - 1
            gone.away_since = stay.away_since = pvp.away_since = old
            m.seen[1] = m.seen[2] = 0
            await m.tick()
            assert gone.code not in m.rooms          # bot xonasi: 10 daqiqa ilovada yo'q -> yopildi
            assert stay.code in m.rooms               # ilovada -> qoladi
            assert pvp.code in m.rooms                # do'st bilan: hali 20 daqiqa bo'lmadi
            m.here(2)                                 # ikkinchi o'yinchi ilovaga qaytdi
            await m.tick()
            assert pvp.away_since is None
            pvp.away_since = _t.time() - R.FRIEND_AWAY - 1
            m.seen[2] = 0
            ws = WS()
            await m.tick()
            assert pvp.code not in m.rooms
            # tugagan xona: ro'yxatda ko'rinmaydi, natija ekrani ochiq bo'lsa qoladi, yopilgach o'chadi
            stay.status = "finished"
            stay.sockets[3] = {ws}
            assert stay not in m.user_rooms(3)
            await m.tick()
            assert stay.code in m.rooms
            stay.sockets[3] = set()
            await m.tick()
            stay.away_since = _t.time() - R.FINISHED_KEEP - 1
            await m.tick()
            assert stay.code not in m.rooms
            await m.flush()
        asyncio.run(run())

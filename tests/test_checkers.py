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


def _advance(g, n):
    for _ in range(n):
        g.play(g.moves()[0])


def test_draw_offer_and_answer():
    import pickle
    import pytest
    from app.checkers import DRAW_MIN_PLY, bot_accepts_draw, evaluate
    g = Game()
    with pytest.raises(ValueError):
        g.offer_draw("w")  # 5 yurishdan oldin mumkin emas
    _advance(g, DRAW_MIN_PLY)
    g.offer_draw("w")
    assert g.to_json()["draw_offer"] == "w" and g.to_json()["offers"] == {"w": 1}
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
    _advance(old, DRAW_MIN_PLY)
    for k in ("draw_offer", "draw_note", "offer_ply", "reason", "offers"):
        old.__dict__.pop(k, None)
    old = pickle.loads(pickle.dumps(old))
    assert old.to_json()["draw_offer"] is None
    old.offer_draw("b")
    # bot: 2 damka vs 1 damkada (bot kuchsiz tomonda) qabul qiladi, katta ustunlikda yo'q
    b = empty()
    b[0][1] = "W"; b[2][3] = "W"; b[7][6] = "B"
    assert bot_accepts_draw(b, "b") and not bot_accepts_draw(b, "w")
    # osonroq: teng holatda rozi, bitta toshga ustun bo'lsa — yo'q
    assert bot_accepts_draw(initial_board(), "b", 20)
    b = initial_board(); b[5][0] = "."  # oqda bitta tosh kam
    assert evaluate(b, "b") >= 60 and not bot_accepts_draw(b, "b", 20)


def test_draw_offer_limit():
    import pytest
    from app.checkers import DRAW_MIN_PLY, DRAW_OFFERS
    g = Game()
    _advance(g, DRAW_MIN_PLY)
    for _ in range(DRAW_OFFERS):
        g.offer_draw("w", DRAW_OFFERS)
        g.answer_draw("b", False)
        _advance(g, 2)
    with pytest.raises(ValueError):
        g.offer_draw("w", DRAW_OFFERS)  # 4-taklif mumkin emas
    g.offer_draw("b", DRAW_OFFERS)      # raqibning o'z hisobi bor
    _advance(g, 2)
    g.offer_draw("w")                   # bot bilan o'yinda cheklov yo'q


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
            room.game.move_count = 10  # durang 5 yurishdan keyin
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
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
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
            left = await m.create({"id": 3, "first_name": "U3"}, "durak", vs_bot=True)
            ws = WS()
            stay.sockets[3] = {ws}  # 3-o'yinchi shu xonada, boshqa bot xonasidan (left) chiqib ketgan
            m.here(3); m.here(2)
            await m.tick()
            assert left.away_since and pvp.away_since is None
            m.seen[1] = m.seen[2] = 0
            await m.tick()
            assert gone.away_since and pvp.away_since and stay.away_since is None
            old = _t.time() - R.BOT_AWAY - 1
            gone.away_since = left.away_since = pvp.away_since = old
            await m.tick()
            assert gone.code not in m.rooms          # bot xonasi: 10 daqiqa ilovada yo'q -> yopildi
            assert left.code not in m.rooms          # ilova ochiq bo'lsa ham: xonaga 10 daqiqa qaytmadi -> yopildi
            assert stay.code in m.rooms               # xona ochiq turibdi -> qoladi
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
            # fon vazifalari (bot yurishi) bazaga yozib turganda papka o'chirilmasin
            rest = [t for t in asyncio.all_tasks() if t is not asyncio.current_task()]
            for t in rest:
                t.cancel()
            await asyncio.gather(*rest, return_exceptions=True)
            await asyncio.sleep(0.1)
        asyncio.run(run())


def test_lone_king_and_repeat_draw():
    from app.checkers import DRAW_PLIES, lone_king_case
    # 3 damka 1 yolg'iz damkaga qarshi
    b = empty()
    b[7][0] = "W"; b[7][2] = "W"; b[7][4] = "W"; b[0][7] = "B"
    assert lone_king_case(b)
    b2 = [r[:] for r in b]; b2[7][4] = "."
    assert not lone_king_case(b2)  # 2 damka — bu qoida emas
    g = Game(); g.board = b; g.turn = "w"; g.lone_plies = DRAW_PLIES - 2
    g.play(g.find_move([(7, 4), (6, 5)]))
    assert g.winner is None
    g.play(g.find_move([(0, 7), (1, 6)]))
    assert g.winner == "draw" and g.reason == "lone"
    # bir xil holat 5 marta takrorlansa
    g = Game(); g.board = empty(); g.board[7][0] = "W"; g.board[0][1] = "B"; g.turn = "w"
    g.board[7][6] = "W"; g.board[0][5] = "B"  # 2 vs 2 damka (1 vs 1 darhol durang bo'lardi)
    path = [[(7, 0), (6, 1)], [(0, 1), (1, 2)], [(6, 1), (7, 0)], [(1, 2), (0, 1)]]
    n = 0
    while g.winner is None:
        g.play(g.find_move(path[n % 4])); n += 1
    assert g.reason == "repeat" and n == 17  # 1-yurishdagi holat 5-marta 17-yurishda


def test_kings_one_each_and_two_vs_one_draw():
    from app.checkers import LONE2_PLIES, lone_limit, kings_one_each
    # 1 damka vs 1 damka: urish bo'lmasa darhol durang
    g = Game(); g.board = empty(); g.board[7][0] = "W"; g.board[6][3] = "w"; g.board[0][7] = "B"; g.turn = "b"
    assert not kings_one_each(g.board)
    g.board[5][2] = "B"; g.board[0][7] = "."  # qora damka oq toshni uradi -> 1 vs 1
    m = g.find_move([(5, 2), (7, 4)])
    assert m and m.captured
    g.play(m)
    assert kings_one_each(g.board) and g.winner == "draw" and g.reason == "kings1"
    # 1 vs 1, lekin navbatdagi tomon ura oladi - o'yin davom etadi
    g = Game(); g.board = empty(); g.board[7][0] = "W"; g.board[2][7] = "B"; g.board[4][3] = "w"; g.turn = "w"
    g.play(g.find_move([(4, 3), (3, 4)]))  # oq tosh yuradi, qora damka uni ura oladi
    assert g.winner is None
    # 2 damka vs 1 damka: 5 yurish (10 yarim yurish) urishsiz - durang
    g = Game(); g.board = empty(); g.board[7][0] = "W"; g.board[7][6] = "W"; g.board[0][1] = "B"; g.turn = "w"
    assert lone_limit(g.board) == LONE2_PLIES == 10
    assert g.to_json()["draw_left"] == 10
    path = [[(7, 0), (6, 1)], [(0, 1), (1, 0)], [(6, 1), (7, 0)], [(1, 0), (0, 1)]]
    n = 0
    while g.winner is None:
        g.play(g.find_move(path[n % 4])); n += 1
    assert g.reason == "lone" and n == 10
    g2 = Game(); g2.board = empty(); g2.board[7][0] = "W"; g2.board[7][6] = "w"; g2.board[0][1] = "B"
    assert lone_limit(g2.board) == 0  # damka + oddiy tosh - bu qoida emas


def test_shashka_clock_and_rules():
    from app.checkers import clean_rules
    assert clean_rules({}) == {"time": "10"}
    assert clean_rules({"time": 30, "board": "ruby", "pcs": "wood"}) == {"time": "30", "board": "ruby", "pcs": "wood"}
    assert clean_rules({"time": 30, "board": "wood", "pcs": "p1"}) == {"time": "30", "board": "wood", "pcs": "p1"}
    assert clean_rules({"time": "1440", "board": "x"}) == {"time": "10"}  # ruxsat etilmagan qiymatlar
    assert clean_rules({"time": "15"}) == clean_rules({"time": "60"}) == {"time": "10"}  # olib tashlangan vaqtlar
    g = Game(); g.start_clock(300)
    _advance(g, 2)
    assert g.clock_running() and g.to_json()["clock"]["running"] == g.turn
    g.turn_started -= 301  # navbatdagi o'yinchining vaqti tugadi
    assert g.check_timeout() and g.reason == "timeout" and g.winner != g.turn
    g = Game(); g.start_clock(300); _advance(g, 3)
    g.resign("w")
    assert not g.clock_running() and g.to_json()["clock"]["running"] is None


def test_shashka_leave_settings_timeout():
    """O'yindan chiqib 1 daqiqada qaytmagan yutqazadi; sozlamalarni faqat egasi va faqat o'yindan keyin o'zgartiradi."""
    import asyncio
    import os
    import tempfile
    import time as _t
    import pytest
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app import rooms as R
        config.DB_PATH = os.path.join(d, "t.db")

        async def settle():
            await asyncio.sleep(0.3)  # fon vazifasi (bazaga yozish) tugasin

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = R.RoomManager()
            room = await m.create({"id": 1, "first_name": "U1"}, "shashka", rules={"time": "5", "board": "wood", "pcs": "p1"})
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            assert room.game.clock and room.rules["board"] == "wood"
            j = room.to_json(1)
            assert j["leave_limit"] == R.LEAVE_LIMIT and j["is_owner"] and not room.to_json(2)["is_owner"]
            assert room.turn_limit() is None  # soat bor: yurish taymeri yo'q
            with pytest.raises(R.RoomError):
                await m.shashka_settings(room.code, 1, {"time": "30"})  # o'yin paytida mumkin emas
            room.sockets[1] = {object()}
            room.sockets[2] = set()
            await m.tick(); await settle()
            room.left_at[2] -= R.LEAVE_LIMIT + 1
            await m.tick(); await settle()
            assert room.status == "finished" and room.result["left"] and room.result["resigned"] == room.player(2).color
            with pytest.raises(R.RoomError):
                await m.shashka_settings(room.code, 2, {"time": "30"})  # faqat xona egasi
            await m.shashka_settings(room.code, 1, {"time": "30", "pcs": "uz"})
            assert room.rules == {"time": "30", "board": "wood", "pcs": "uz"}
            # do'st bilan: soat tugasa yutqazadi
            fr = await m.create({"id": 1, "first_name": "U1"}, "shashka", rules={"time": "5"})
            await m.join(fr.code, {"id": 2, "first_name": "U2"})
            fr.sockets[1] = {object()}
            fr.sockets[2] = {object()}
            g = fr.game
            g.turn_started = _t.monotonic() - 400
            g.clock[g.turn] = 1000
            await m.tick(); await settle()
            assert fr.status == "finished" and fr.result["timeout"] and fr.result["reason"] == "timeout"
            # bot bilan: vaqtsiz, o'yindan chiqqan o'yinchi yutqazmaydi
            br = await m.create({"id": 1, "first_name": "U1"}, "shashka", vs_bot=True, rules={"time": "5"})
            assert br.game.clock is None and br.turn_limit() is None and br.to_json(1)["leave_limit"] is None
            br.sockets[1] = set()
            br.left_at[1] = _t.time() - R.LEAVE_LIMIT * 5
            await m.tick(); await settle()
            assert br.status == "playing" and not br.turn_deadline
            await m.flush()
        asyncio.run(run())


def test_shashka_both_leave_draw_and_rejoin():
    """Ikkalasi chiqib ketsa durang; do'st xonasi 10 daqiqa saqlanadi, ikkalasi qaytsa yangi o'yin boshlanadi."""
    import asyncio
    import os
    import tempfile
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

            room = await m.create({"id": 1, "first_name": "U1"}, "shashka", rules={"time": "5"})
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            colors = {p.user_id: p.color for p in room.players}
            room.sockets[1] = set(); room.sockets[2] = set()
            await tick()
            room.left_at[1] -= R.LEAVE_LIMIT + 1   # 1-o'yinchi birinchi chiqdi, 2-si ham kutmasdan chiqdi
            room.left_at[2] -= 5
            await tick()
            assert room.status == "finished" and room.result["winner"] == "draw" and room.result["reason"] == "abandon"
            # ro'yxatda "qaytish mumkin"
            assert room in m.user_rooms(1) and room.summary(1)["rejoin"]
            # natija ekranida ikkalasi turgan bo'lsa (hech kim chiqmagan) - yangi o'yin o'zi boshlanmaydi
            r2 = await m.create({"id": 1, "first_name": "U1"}, "shashka", rules={"time": "5"})
            await m.join(r2.code, {"id": 2, "first_name": "U2"})
            r2.game.resign("w"); await m._after_move(r2, resigned="w")
            r2.sockets[1] = {object()}; r2.sockets[2] = {object()}
            await tick()
            assert r2.next_code is None
            # birinchi xona: ikkalasi chiqib ketgan (STEP_OUT dan ko'p), keyin qaytdi -> yangi o'yin, ranglar almashgan
            await tick()
            for uid in (1, 2):
                room.left_at[uid] -= R.STEP_OUT + 1
            await tick()
            assert room.stepped_out == {1, 2} and room.next_code is None
            room.sockets[1] = {object()}; room.sockets[2] = {object()}
            await tick()
            nr = m.rooms[room.next_code]
            assert nr.status == "playing" and {p.user_id: p.color for p in nr.players} == {u: ("b" if c == "w" else "w") for u, c in colors.items()}
            assert nr.rules == room.rules and room not in m.user_rooms(1)
            # tashlab ketilgan tugagan do'st xonasi 10 daqiqadan keyin o'chadi
            r2.sockets[1] = set(); r2.sockets[2] = set()
            await tick()
            r2.away_since -= R.FINISHED_KEEP + 5
            await tick()
            assert r2.code in m.rooms  # 1 daqiqa emas, 10 daqiqa saqlanadi
            r2.away_since -= R.REJOIN_KEEP
            await tick()
            assert r2.code not in m.rooms
            await m.flush()
        asyncio.run(run())

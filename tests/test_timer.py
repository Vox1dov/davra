import asyncio
import os
import tempfile

from app import config, db
from app.rooms import RoomManager


async def _expire(m, room):
    room.turn_deadline = 1.0
    await m.tick()
    for _ in range(50):
        await asyncio.sleep(0.02)
        if room.turn_deadline and room.turn_deadline > 1.0 or room.status == "finished":
            break


def test_turn_timeout_auto_and_forfeit():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2, 3):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            r = await m.create({"id": 1, "first_name": "U1"}, "durak", fmt="3p")
            await m.join(r.code, {"id": 2, "first_name": "U2"})
            await m.join(r.code, {"id": 3, "first_name": "U3"})
            await m.broadcast(r)
            assert r.turn_deadline and r.to_json(1)["turn_limit"] == 40
            slow = r.turn_player()
            before = r.game.move_count
            await _expire(m, r)
            assert r.game.move_count == before + 1  # o'rniga avtomatik yurildi
            assert r.afk[slow.user_id] == 1
            # boshqa o'yinchilar ham vaqtni o'tkazib yuborsa - 2-marta o'sha odamga kelguncha
            for _ in range(30):
                if r.status != "playing":
                    break
                await _expire(m, r)
            assert r.status == "finished"
            assert r.result["timeout"] is True

            # bot bilan o'yinda taymer yo'q
            b = await m.create({"id": 1, "first_name": "U1"}, "shashka", vs_bot=True)
            await m.broadcast(b)
            assert b.turn_deadline is None

        asyncio.run(run())


def test_manual_move_resets_afk():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            m.last_color[1] = "b"  # endi oq
            r = await m.create({"id": 1, "first_name": "U1"}, "chess", rules={"time": "none", "color": "w"})
            r.rules["time"] = "none"  # eski vaqtsiz xona
            await m.join(r.code, {"id": 2, "first_name": "U2"})
            await m.broadcast(r)
            assert r.to_json(1)["turn_limit"] == 180
            await _expire(m, r)  # oq o'rniga avtomatik yurildi
            assert r.afk.get(1) == 1 and len(r.game.ucis) == 1
            await m.chess_move(r.code, 2, r.game.legal_ucis()[0] if hasattr(r.game, "legal_ucis") else _any(r))
            assert r.status == "playing"

        def _any(r):
            from app.chess import uci
            return uci(r.game.legal()[0])

        asyncio.run(run())

import asyncio
import os
import tempfile
import time

from app import config, db
from app.rooms import RoomManager


def test_rooms_survive_restart():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2, 3):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            # shaxmat: ikki odam, soat bilan
            m.last_color[1] = "b"  # endi oq
            ch = await m.create({"id": 1, "first_name": "U1"}, "chess", rules={"time": "5+0", "color": "w"})
            await m.join(ch.code, {"id": 2, "first_name": "U2"})
            await m.chess_move(ch.code, 1, "e2e4")
            await m.chess_move(ch.code, 2, "e7e5")
            # durak: uch kishi
            du = await m.create({"id": 1, "first_name": "U1"}, "durak", fmt="3p")
            await m.join(du.code, {"id": 2, "first_name": "U2"})
            await m.join(du.code, {"id": 3, "first_name": "U3"})
            hands = [list(h) for h in du.game.hands]
            # kutayotgan xona
            wt = await m.create({"id": 3, "first_name": "U3"}, "bura")
            await m.flush()
            if ch.clock_task:
                ch.clock_task.cancel()

            m2 = RoomManager()
            await m2.restore()
            assert set(m2.rooms) == {ch.code, du.code, wt.code}
            ch2 = m2.rooms[ch.code]
            assert ch2.game.ucis == ["e2e4", "e7e5"] and ch2.status == "playing"
            assert ch2.game.remaining("w") > 290_000  # soat to'g'ri tiklandi
            await m2.chess_move(ch.code, 1, "g1f3")
            assert ch2.game.ucis[-1] == "g1f3"
            du2 = m2.rooms[du.code]
            assert [list(h) for h in du2.game.hands] == hands
            assert m2.rooms[wt.code].status == "waiting"
            # o'chirilgan xona bazadan ham ketadi
            m2.hide(wt.code, 3)
            await m2.flush()
            for r in m2.rooms.values():
                if r.clock_task:
                    r.clock_task.cancel()
            m3 = RoomManager()
            await m3.restore()
            assert wt.code not in m3.rooms
            for r in m3.rooms.values():
                if r.clock_task:
                    r.clock_task.cancel()

        asyncio.run(run())


def test_cleanup_abandoned():
    m = RoomManager()

    async def run():
        r = await m.create({"id": 5, "first_name": "A"}, "shashka", visibility="open")
        r.updated_at = r.created_at = time.time() - 4 * 3600
        m.cleanup()
        assert r.code not in m.rooms

    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")
        asyncio.run(db.init())
        asyncio.run(run())

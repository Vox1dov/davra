import asyncio
import os
import tempfile

from app import config, db
from app.matchmaking import Matchmaker
from app.rooms import RoomManager


def test_quick_match_pairs_two_players():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2, 3):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            mm = Matchmaker(m)
            r1 = await mm.search({"id": 1, "first_name": "A"}, "chess", {"time": "5+0"})
            assert r1["status"] == "searching"
            # boshqa vaqt nazorati - boshqa navbat
            r3 = await mm.search({"id": 3, "first_name": "C"}, "chess", {"time": "1+0"})
            assert r3["status"] == "searching"
            assert mm.lobby()["searching"] == {"chess": 2}
            r2 = await mm.search({"id": 2, "first_name": "B"}, "chess", {"time": "5+0"})
            assert r2["status"] == "matched"
            room = m.get(r2["room"]["code"])
            assert room.status == "playing" and room.rules["time"] == "5+0"
            assert {p.user_id for p in room.players} == {1, 2}
            p1 = await mm.poll(1)
            assert p1["status"] == "matched" and p1["room"]["code"] == room.code
            assert (await mm.poll(1))["status"] == "none"
            # bekor qilish
            await mm.cancel(3)
            assert mm.lobby()["searching"] == {}
            # o'zi bilan o'zi juftlashmaydi
            assert (await mm.search({"id": 3, "first_name": "C"}, "durak"))["status"] == "searching"
            assert (await mm.search({"id": 3, "first_name": "C"}, "durak"))["status"] == "searching"
            assert mm.lobby()["searching"] == {"durak": 1}
            assert mm.lobby()["playing"] == {"chess": 2}
            for r in m.rooms.values():
                if r.clock_task:
                    r.clock_task.cancel()

        asyncio.run(run())

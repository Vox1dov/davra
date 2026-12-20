import asyncio
import os
import tempfile

from app import bot as botmod, config, db
from app.rooms import RoomManager


class FakeBot:
    def __init__(self):
        self.sent, self.deleted, self.n = [], [], 0

    async def send_message(self, uid, text, reply_markup=None):
        self.n += 1
        self.sent.append(uid)

        class M:
            message_id = self.n
        return M()

    async def delete_message(self, uid, mid):
        self.deleted.append(mid)


def test_notifier_one_message_per_game():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            await db.upsert_user(7, "A", "", "", "")
            fb = FakeBot()
            notify = botmod.make_notifier(fb)
            await notify(7, "ABCD", "durak")
            await notify(7, "ABCD", "durak")  # darhol qayta: yuborilmaydi
            assert fb.sent == [7]
            botmod.NOTIFY_GAP = 0
            await notify(7, "ABCD", "durak")  # vaqt o'tdi: yangisi yuboriladi, eskisi o'chadi
            assert fb.sent == [7, 7] and fb.deleted == [1]
            botmod.NOTIFY_GAP = 60
        asyncio.run(run())


def test_room_notifies_once_per_turn():
    with tempfile.TemporaryDirectory() as d:
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            calls = []

            async def notifier(uid, code, game):
                calls.append(uid)
            m = RoomManager()
            m.notifier = notifier
            r = await m.create({"id": 1, "first_name": "U1"}, "chess")
            await m.join(r.code, {"id": 2, "first_name": "U2"})
            p = r.turn_player()
            await m._maybe_notify(r)
            await m._maybe_notify(r)  # navbat o'zgarmadi: qayta xabar yo'q
            await asyncio.sleep(0.01)
            assert calls == [p.user_id]
        asyncio.run(run())

"""O'yin ichidagi yozishuv: tozalash, tarqatish, o'chirish, shikoyat, taqiq."""
import asyncio

import pytest

from app import chat, config, db, duel
from app.chat import Blocked, Chat, clean
from app.rooms import RoomManager


@pytest.fixture
def run(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))

    def go(test):
        async def main():
            await db.init()
            for i, n in ((1, "Ali"), (2, "Vali"), (3, "Guli")):
                await db.upsert_user(i, n)
            await test()
        asyncio.run(main())
    return go


class WS:
    def __init__(self):
        self.out = []

    async def send_json(self, m):
        if m["type"] == "chat":
            self.out.append(m)

    async def close(self, code=1000):
        pass


@pytest.mark.parametrize("text", [
    "Salom! Qayerdansiz?", "Zo'r yurish! 👏", "Ko'taring, ko'tardim", "Nigora opa", "sikl tugadi", "Omad! 10 minut", "am, yaxshi", "Привет, отличный ход!",
    "Себе не хуже", "Небо голубое", "тебя вижу", "Hudud", "Yutdim. Uzr", "5-3 bo'ldi", "Kutaman", "Yana o'ynaymizmi?", "👨‍👩‍👧 ❤️", "Amaki", "Uzbekiston", "требую реванш"])
def test_ordinary_text_passes(text):
    assert clean(text) == text


@pytest.mark.parametrize("text", ["suka", "СУКА", "s u k a", "ssuuka", "blyat", "qo'toq", "Qoʻtoq", "jalab", "pidor", "п и д о р", "хуй", "нахуй", "ебать", "fuck", "5uka", "siktir", "onangni", "s\u200buka"])
def test_swearing_hidden(text):
    assert clean(f"sen {text} ket") == "sen *** ket"


@pytest.mark.parametrize("text", ["t.me/kanal", "https://a.b", "menga @ali_01 yoz", "sayt.uz ga kir", "+998 90 123 45 67", "90-123-45-67", "8600 1234 5678 9012", "www.x"])
def test_links_and_numbers_blocked(text):
    with pytest.raises(Blocked, match="link"):
        clean(text)


def test_empty_and_long():
    for t in ("", "  \n ", "\u200b\u202e"):
        with pytest.raises(Blocked, match="empty"):
            clean(t)
    assert len(clean("a " * 500)) <= chat.MAX_LEN and clean("a\nb") == "a b"


def test_room_chat(run):
    async def t():
        m = RoomManager()
        r = await m.create({"id": 1, "first_name": "Ali"}, "shashka")
        a, b = WS(), WS()
        await m.connect(r, 1, a)
        await m.chat(r, 1, {"text": "yolg'iz"})
        assert not a.out  # raqib yo'q
        await m.join(r.code, {"id": 2, "first_name": "Vali"})
        await m.connect(r, 2, b)
        await m.chat(r, 1, {"text": " Salom! "})
        x, y = a.out[-1]["m"], b.out[-1]["m"]
        assert x["me"] and not y["me"] and x["text"] == y["text"] == "Salom!" and y["name"] == "Ali" and y["seat"] == r.player(1).color
        assert "uid" not in y
        await m.chat(r, 3, {"text": "begona"})
        assert len(a.out) == len(b.out) == 1
        c = WS()
        await m.connect(r, 2, c)  # qayta ulandi: oldingilari ko'rinadi
        assert [q["text"] for q in c.out[-1]["all"]] == ["Salom!"]
        await m.chat(r, 1, {"text": "t.me/x"})
        assert a.out[-1] == {"type": "chat", "err": "link"}
        b.out.clear()
        await m.chat(r, 2, {"off": True})
        await m.chat(r, 1, {"text": "eshityapsizmi"})
        assert a.out[-1]["err"] == "off" and not b.out
        await m.chat(r, 2, {"off": False})
        await m.chat(r, 1, {"text": "ha"})
        assert b.out[-1]["m"]["text"] == "ha"
        for bad in ({"text": 5}, {"report": "x"}, {"report": None}, {}):
            await m.chat(r, 1, bad)
        n = m._next_game(r)
        assert n.chat is r.chat  # revanshda suhbat davom etadi
        import pickle
        assert not pickle.loads(pickle.dumps(r)).chat.log
    run(t)


def test_rate_and_ban(run):
    async def t():
        c, got = Chat(), []

        async def send(uid, m):
            got.append((uid, m))
        people = {1: ("Ali", 0), 2: ("Vali", 1)}
        for i in range(chat.RATE + 1):
            await c.handle(1, people, send, {"text": f"salom {i}"})
        assert got[-1] == (1, {"type": "chat", "err": "fast"}) and len(got) == chat.RATE * 2 + 1
        await db.set_chat_ban(2, 1)
        await c.handle(2, people, send, {"text": "salom"})
        assert got[-1] == (2, {"type": "chat", "err": "ban"})
        await db.set_chat_ban(2, 0)
        await c.handle(2, people, send, {"text": "salom"})
        assert got[-1][1]["m"]["text"] == "salom"
    run(t)


def test_report_goes_to_admin_once(run, monkeypatch):
    async def t():
        c, sent = Chat(), []

        async def rep(*a):
            sent.append(a)

        async def send(uid, m):
            pass
        monkeypatch.setattr(chat, "on_report", rep)
        people = {1: ("Ali", 0), 2: ("Vali", 1)}
        await c.handle(1, people, send, {"text": "yomon gap"})
        await c.handle(1, people, send, {"report": 1})  # o'zini emas
        assert not sent
        await c.handle(2, people, send, {"report": 1})
        await c.handle(2, people, send, {"report": 1})
        assert sent == [((2, "Vali"), (1, "Ali"), "", [("Ali", "yomon gap")])]
    run(t)


def test_admin_report_message(run, monkeypatch):
    from app import bot
    out = []

    class B:
        async def send_message(self, *a, **k):
            out.append((a, k))

    async def t():
        monkeypatch.setattr(config, "ADMIN_ID", 99)
        await bot.make_chat_report(B())((2, "Va<li"), (1, "Ali"), "durak", [("Ali", "<b>x")])
    run(t)
    (to, text), k = out[0]
    assert to == 99 and "ID <code>1</code>" in text and "Va&lt;li" in text and "&lt;b&gt;x" in text
    assert k["reply_markup"].inline_keyboard[0][0].callback_data == "chban:1:1"
    assert bot.ID_RE.search("Kim ustidan: Ali, ID 111\nKim yubordi: Vali, ID 222").group(1) == "111"  # Reply - shikoyat qilinganga boradi


def test_duel_chat(run):
    async def t():
        g = duel.Duels()
        d = g.create({"id": 1, "first_name": "Ali"}, "minora", 1)
        a, b = WS(), WS()
        await g.connect(d, d.players[0], a)
        _, q = g.enter(d.code, {"id": 2, "first_name": "Vali"})
        await g.connect(d, q, b)
        await g.message(d, q, {"type": "chat", "text": "Omad!"})
        assert a.out[-1]["m"]["text"] == b.out[-1]["m"]["text"] == "Omad!" and not a.out[-1]["m"]["me"]
    run(t)

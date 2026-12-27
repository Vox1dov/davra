"""Shashka bali: faqat shashka uchun alohida reyting (umumiy `users.rating` ga aloqasi yo'q).

Foydalanuvchi tanlagan qoidalar (so'ramasdan o'zgartirilmaydi):
- hamma 100 bal bilan boshlaydi, bal 0 dan pastga tushmaydi, kunlik cheklov yo'q;
- bot: Nevara 1, Bobo 2, Qora Burgut 3; do'st 7. Yutsa qo'shiladi, yutqazsa ayriladi, durang 0;
- jumboq: qiyinligiga qarab 1-3, har biri bir marta;
- bot bilan o'yinni tashlab, BOT_AWAY ichida qaytmagan yutqazgan hisoblanadi;
- bot bilan har tomon 3 martadan kam yurgan o'yin hisoblanmaydi.
"""
from __future__ import annotations

import json
import time

from . import jumboq

START = 100
BOT = {"Nevara": 1, "Bobo": 2, "Qora Burgut": 3}
OLD_BOT = 2  # qahramonlardan oldingi o'yinlarda daraja yozilmagan: o'rtacha
FRIEND = 7
MIN_PLIES = 6


def delta(vs_bot: bool, moves: int, bot_name: str | None, result: str) -> int | None:
    """O'yin uchun bal; None - o'yin hisoblanmaydi."""
    if vs_bot and moves < MIN_PLIES:
        return None
    points = BOT.get(bot_name or "", OLD_BOT) if vs_bot else FRIEND
    return {"win": points, "loss": -points}.get(result, 0)


async def add(c, user_id: int, d: int):
    """c - ochiq baza ulanishi; commit chaqiruvchida."""
    now = int(time.time())
    await c.execute("INSERT OR IGNORE INTO shashka_bal (user_id, bal, at) VALUES (?, ?, ?)", (user_id, START, now))
    await c.execute("UPDATE shashka_bal SET bal = MAX(0, bal + ?), at = ? WHERE user_id = ?", (d, now, user_id))


async def init(c):
    """Jadval birinchi marta ochilganda shu kungacha o'ynalgan o'yinlar va yechilgan jumboqlar hisoblanadi."""
    cur = await c.execute("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'shashka_bal'")
    if await cur.fetchone():
        return
    bal: dict[int, list[int]] = {}
    cur = await c.execute("SELECT game_id, name FROM game_players WHERE is_bot = 1")
    bots = dict(await cur.fetchall())
    cur = await c.execute(
        """SELECT gp.user_id, g.vs_bot, g.moves, g.finished_at, gp.result, g.id
           FROM games g JOIN game_players gp ON gp.game_id = g.id
           WHERE g.game = 'shashka' AND gp.user_id IS NOT NULL ORDER BY g.id""")
    for uid, vs_bot, moves, at, result, gid in await cur.fetchall():
        d = delta(bool(vs_bot), moves, bots.get(gid), result)
        if d is not None:
            bal[uid] = [max(0, bal.get(uid, [START])[0] + d), at]
    cur = await c.execute("SELECT data FROM jumboqs")
    points = {p["n"]: p.get("bal", 1) for p in jumboq.base() + [json.loads(r[0]) for r in await cur.fetchall()]}
    cur = await c.execute("SELECT user_id, n FROM jumboq_users WHERE solved = 1")
    for uid, n in await cur.fetchall():
        b = bal.setdefault(uid, [START, int(time.time())])
        b[0] += points.get(n, 1)
    await c.execute("BEGIN")  # jadval va eski hisob birga yoziladi: yarmida to'xtasa, keyingi safar boshidan
    await c.execute("CREATE TABLE shashka_bal (user_id INTEGER PRIMARY KEY, bal INTEGER NOT NULL, at INTEGER NOT NULL)")
    await c.execute("CREATE INDEX idx_shashka_bal ON shashka_bal(bal DESC, at, user_id)")
    await c.executemany("INSERT INTO shashka_bal (user_id, bal, at) VALUES (?, ?, ?)",
                        [(uid, b, at) for uid, (b, at) in bal.items()])
    await c.commit()


async def top(c, user_id: int, limit: int) -> dict:
    cur = await c.execute(
        """SELECT b.user_id, b.bal, u.first_name, u.last_name, u.username, u.photo_url
           FROM shashka_bal b JOIN users u ON u.id = b.user_id ORDER BY b.bal DESC, b.at, b.user_id LIMIT ?""", (limit,))
    rows = [{"name": " ".join(x for x in (f, l) if x).strip() or un, "photo_url": ph, "bal": b, "me": uid == user_id}
            for uid, b, f, l, un, ph in await cur.fetchall()]
    cur = await c.execute("SELECT bal, at FROM shashka_bal WHERE user_id = ?", (user_id,))
    mine = await cur.fetchone()
    if not mine:  # hali shashka o'ynamagan
        return {"rows": rows, "me": {"bal": START, "place": None}}
    cur = await c.execute(
        """SELECT COUNT(*) FROM shashka_bal b JOIN users u ON u.id = b.user_id
           WHERE (-b.bal, b.at, b.user_id) < (?, ?, ?)""", (-mine[0], mine[1], user_id))
    return {"rows": rows, "me": {"bal": mine[0], "place": (await cur.fetchone())[0] + 1}}

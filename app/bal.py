"""O'yin ballari: har o'yinning o'z reytingi (umumiy `users.rating` ga aloqasi yo'q), ballar hamma o'yinda bir xil.

Foydalanuvchi tanlagan qoidalar (so'ramasdan o'zgartirilmaydi):
- hamma 100 bal bilan boshlaydi, bal 0 dan pastga tushmaydi, kunlik cheklov yo'q;
- bot: oson 1, o'rta 2, qiyin 3 (shashkada Nevara, Bobo, Qora Burgut); do'st 7. Yutsa qo'shiladi, yutqazsa ayriladi, durang 0;
- 3-4 tomonli o'yin: birinchi +7, oxirgi -7, o'rtadagilar 0;
- jumboq (faqat shashka bali): qiyinligiga qarab 1-3, har biri bir marta;
- bot bilan o'yinni tashlab, BOT_AWAY ichida qaytmagan yutqazgan hisoblanadi;
- bot bilan har tomon 3 martadan kam yurgan o'yin hisoblanmaydi (shashka va shaxmatdan boshqasida faqat yutqazilgani).

Jadvallar: `game_bal` - ballar, `bal_log` - shashkadan boshqa o'yinlar tarixi (shashkaniki `games` va `shashka_left` dan).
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
LEVELS = ("easy", "medium", "hard")
GAMES = ("shashka", "chess", "pool", "sea", "minora", "qochdi", "k108", "bura", "durak", "narda", "domino")


def delta(vs_bot: bool, moves: int, bot_name: str | None, result: str) -> int | None:
    """O'yin uchun bal; None - o'yin hisoblanmaydi."""
    if vs_bot and moves < MIN_PLIES:
        return None
    points = BOT.get(bot_name or "", OLD_BOT) if vs_bot else FRIEND
    return {"win": points, "loss": -points}.get(result, 0)


def level_delta(game: str, vs_bot: bool, moves: int, level: str, result: str, rank: int | None = None) -> int | None:
    """Shashkadan boshqa o'yinlar. rank: 3-4 tomonli o'yinda 1 - birinchi, -1 - oxirgi, 0 - o'rtada; None - ikki tomon."""
    if vs_bot and moves < MIN_PLIES and (game == "chess" or result == "loss"):
        return None
    if rank is not None:
        return FRIEND * rank
    points = LEVELS.index(level) + 1 if vs_bot else FRIEND
    return {"win": points, "loss": -points}.get(result, 0)


def ranks(game: str, players: list[dict]) -> list[int]:
    """3-4 tomonli o'yinda har o'yinchining o'rni: 1 / 0 / -1. players - rooms dagi natija yozuvlari (score, result)."""
    won = [p["score"] for p in players if p["result"] == "win"]
    lost = [p["score"] for p in players if p["result"] == "loss"]

    def one(p: dict) -> int:
        n, res = p["score"], p["result"]
        if game == "durak":  # score - kartadan nechanchi bo'lib qutulgani
            return -1 if res == "loss" else int(n == 1)
        if game == "bura":  # score - jarima
            return -1 if res == "loss" else int(res == "win" and n == min(won))
        if res == "win":
            return 1
        return -1 if res == "loss" and n == (max(lost) if game == "k108" else min(lost)) else 0
    return [one(p) for p in players]


async def add(c, game: str, user_id: int, d: int) -> int:
    """c - ochiq baza ulanishi; commit chaqiruvchida. Bal amalda qanchaga o'zgarganini qaytaradi (0 dan pastga tushmaydi)."""
    now = int(time.time())
    await c.execute("INSERT OR IGNORE INTO game_bal (game, user_id, bal, at) VALUES (?, ?, ?, ?)", (game, user_id, START, now))
    old = (await (await c.execute("SELECT bal FROM game_bal WHERE game = ? AND user_id = ?", (game, user_id))).fetchone())[0]
    new = max(0, old + d)
    await c.execute("UPDATE game_bal SET bal = ?, at = ? WHERE game = ? AND user_id = ?", (new, now, game, user_id))
    return new - old


async def log(c, game: str, user_id: int, vs_bot: bool, level: str, name: str, result: str, d: int, left: bool = False):
    await c.execute(
        "INSERT INTO bal_log (game, user_id, at, vs_bot, level, name, result, d, left) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (game, user_id, int(time.time()), int(vs_bot), level, name, result, d, int(left)))


async def mine(c, game: str, user_id: int) -> dict:
    cur = await c.execute("SELECT bal, at FROM game_bal WHERE game = ? AND user_id = ?", (game, user_id))
    me = await cur.fetchone()
    if not me:  # hali o'ynamagan
        return {"bal": START, "place": None}
    cur = await c.execute(
        """SELECT COUNT(*) FROM game_bal b JOIN users u ON u.id = b.user_id
           WHERE b.game = ? AND (-b.bal, b.at, b.user_id) < (?, ?, ?)""", (game, -me[0], me[1], user_id))
    return {"bal": me[0], "place": (await cur.fetchone())[0] + 1}


async def init(c):
    """`game_bal` birinchi marta ochilganda shashka ballari ko'chiriladi; boshqa o'yinlarda hamma 100 dan boshlaydi."""
    has = lambda name: c.execute("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?", (name,))
    if await (await has("game_bal")).fetchone():
        return
    if await (await has("shashka_bal")).fetchone():  # avvalgi jadval zaxira bo'lib qoladi
        rows = await (await c.execute("SELECT user_id, bal, at FROM shashka_bal")).fetchall()
    else:
        rows = await _from_history(c)
    await c.execute("BEGIN")  # jadval va eski hisob birga yoziladi: yarmida to'xtasa, keyingi safar boshidan
    await c.execute("""CREATE TABLE game_bal (game TEXT NOT NULL, user_id INTEGER NOT NULL, bal INTEGER NOT NULL, at INTEGER NOT NULL,
                       PRIMARY KEY (game, user_id))""")
    await c.execute("CREATE INDEX idx_game_bal ON game_bal(game, bal DESC, at, user_id)")
    await c.executemany("INSERT INTO game_bal (game, user_id, bal, at) VALUES ('shashka', ?, ?, ?)", [tuple(r) for r in rows])
    await c.commit()


async def _from_history(c) -> list[tuple]:
    """Shashka: shu kungacha o'ynalgan o'yinlar va yechilgan jumboqlar bo'yicha ballar."""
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
    return [(uid, b, at) for uid, (b, at) in bal.items()]


async def top(c, game: str, user_id: int, limit: int) -> dict:
    cur = await c.execute(
        """SELECT b.user_id, b.bal, u.first_name, u.last_name, u.username, u.photo_url
           FROM game_bal b JOIN users u ON u.id = b.user_id WHERE b.game = ? ORDER BY b.bal DESC, b.at, b.user_id LIMIT ?""", (game, limit))
    rows = [{"name": " ".join(x for x in (f, l) if x).strip() or un, "photo_url": ph, "bal": b, "me": uid == user_id}
            for uid, b, f, l, un, ph in await cur.fetchall()]
    return {"rows": rows, "me": await mine(c, game, user_id)}


async def history(c, game: str, user_id: int, last: int = 3) -> dict:
    """O'yinchining o'z tarixi: daraja va do'stlar bo'yicha yutuq / mag'lubiyat / durang va bal, oxirgi o'yinlar."""
    if game == "shashka":
        return await _shashka_history(c, user_id, last)
    groups = {k: {"win": 0, "loss": 0, "draw": 0, "bal": 0} for k in (*LEVELS, "friend")}
    cur = await c.execute("SELECT vs_bot, level, result, COUNT(*), SUM(d) FROM bal_log WHERE user_id = ? AND game = ? GROUP BY 1, 2, 3", (user_id, game))
    for vs_bot, level, result, n, d in await cur.fetchall():
        s = groups[level if vs_bot else "friend"]
        s[result] += n
        s["bal"] += d
    cur = await c.execute("SELECT at, vs_bot, level, name, result, d, left FROM bal_log WHERE user_id = ? AND game = ? ORDER BY id DESC LIMIT ?",
                          (user_id, game, last))
    return {**await mine(c, game, user_id), "groups": groups, "puzzles": None,
            "last": [{"at": at, "bot": bool(b), "level": lv, "name": n, "result": r, "bal": d, "left": bool(lf)}
                     for at, b, lv, n, r, d, lf in await cur.fetchall()]}


async def _shashka_history(c, user_id: int, last: int) -> dict:
    """O'yinchining o'z tarixi: raqiblar bo'yicha yutuq / mag'lubiyat / durang va bal, jumboqlar, oxirgi o'yinlar."""
    cur = await c.execute(
        """SELECT g.finished_at, g.vs_bot, g.moves, me.result, o.name, u.first_name, u.last_name
           FROM game_players me JOIN games g ON g.id = me.game_id
           LEFT JOIN game_players o ON o.game_id = g.id AND o.rowid != me.rowid
           LEFT JOIN users u ON u.id = o.user_id
           WHERE me.user_id = ? AND g.game = 'shashka' ORDER BY g.id DESC""", (user_id,))
    games = []
    for at, vs_bot, moves, result, name, first, second in await cur.fetchall():
        d = delta(bool(vs_bot), moves, name, result)
        if d is not None:
            games.append({"at": at, "bot": bool(vs_bot), "result": result, "bal": d, "left": False,
                          "name": name if vs_bot else " ".join(x for x in (first, second) if x) or name or ""})
    cur = await c.execute("SELECT at, bot FROM shashka_left WHERE user_id = ?", (user_id,))
    games = [{"at": at, "bot": True, "result": "loss", "bal": delta(True, MIN_PLIES, bot, "loss"), "left": True, "name": bot}
              for at, bot in await cur.fetchall()] + games
    groups = {k: {"win": 0, "loss": 0, "draw": 0, "bal": 0} for k in (*BOT, "old", "friend")}
    for g in games:
        s = groups["friend" if not g["bot"] else g["name"] if g["name"] in BOT else "old"]
        s[g["result"]] += 1
        s["bal"] += g["bal"]
    cur = await c.execute("SELECT data FROM jumboqs")
    points = {p["n"]: p.get("bal", 1) for p in jumboq.base() + [json.loads(r[0]) for r in await cur.fetchall()]}
    cur = await c.execute("SELECT n FROM jumboq_users WHERE user_id = ? AND solved = 1", (user_id,))
    solved = [n for n, in await cur.fetchall() if n in points]
    return {**await mine(c, "shashka", user_id), "groups": groups,
            "puzzles": {"solved": len(solved), "all": len(points), "bal": sum(points[n] for n in solved)},
            "last": sorted(games, key=lambda g: -g["at"])[:last]}

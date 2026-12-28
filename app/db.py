"""SQLite ma'lumotlar bazasi: foydalanuvchilar, o'yinlar, izohlar."""
from __future__ import annotations

import json
import time
from datetime import datetime, timezone, timedelta

import aiosqlite

from . import bal, config

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY,
    first_name  TEXT NOT NULL DEFAULT '',
    last_name   TEXT NOT NULL DEFAULT '',
    username    TEXT NOT NULL DEFAULT '',
    photo_url   TEXT NOT NULL DEFAULT '',
    lang        TEXT NOT NULL DEFAULT 'uz',
    notify      INTEGER NOT NULL DEFAULT 1,
    rating      INTEGER NOT NULL DEFAULT 1000,
    created_at  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS games (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    game        TEXT NOT NULL,
    room_code   TEXT NOT NULL,
    vs_bot      INTEGER NOT NULL DEFAULT 0,
    moves       INTEGER NOT NULL DEFAULT 0,
    finished_at INTEGER NOT NULL,
    online      INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS game_players (
    game_id      INTEGER NOT NULL REFERENCES games(id),
    user_id      INTEGER,
    name         TEXT NOT NULL,
    is_bot       INTEGER NOT NULL DEFAULT 0,
    score        INTEGER NOT NULL DEFAULT 0,
    result       TEXT NOT NULL,
    rating_delta INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_gp_user ON game_players(user_id);
CREATE INDEX IF NOT EXISTS idx_gp_game ON game_players(game_id);
-- shashka: bot bilan tashlab ketilgan o'yinlar (bal ayrilgan, `games` ga yozilmaydi)
CREATE TABLE IF NOT EXISTS shashka_left (
    user_id INTEGER NOT NULL,
    bot     TEXT NOT NULL,
    at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shashka_left ON shashka_left(user_id);
-- shashkadan boshqa o'yinlar: bal o'zgarishlari tarixi (app/bal.py)
CREATE TABLE IF NOT EXISTS bal_log (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    game    TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    at      INTEGER NOT NULL,
    vs_bot  INTEGER NOT NULL,
    level   TEXT NOT NULL,
    name    TEXT NOT NULL,
    result  TEXT NOT NULL,
    d       INTEGER NOT NULL,
    left    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_bal_log ON bal_log(user_id, game, id);
CREATE TABLE IF NOT EXISTS room_state (
    code       TEXT PRIMARY KEY,
    data       BLOB NOT NULL,
    updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS activity (
    user_id INTEGER NOT NULL,
    day     TEXT NOT NULL,
    PRIMARY KEY (user_id, day)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_activity_day ON activity(day);
CREATE TABLE IF NOT EXISTS wallet (
    user_id     INTEGER PRIMARY KEY,
    coins       INTEGER NOT NULL DEFAULT 0,
    streak      INTEGER NOT NULL DEFAULT 0,
    best_streak INTEGER NOT NULL DEFAULT 0,
    last_claim  TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS quest_claims (
    user_id INTEGER NOT NULL,
    day     TEXT NOT NULL,
    quest   TEXT NOT NULL,
    reward  INTEGER NOT NULL,
    PRIMARY KEY (user_id, day, quest)
) WITHOUT ROWID;
-- Minora (yakka o'yin): har kimning eng baland minorasi
CREATE TABLE IF NOT EXISTS minora (
    user_id INTEGER PRIMARY KEY,
    best    INTEGER NOT NULL DEFAULT 0,
    score   INTEGER NOT NULL DEFAULT 0,
    games   INTEGER NOT NULL DEFAULT 0,
    best_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_minora_best ON minora(best DESC, score DESC);
-- Quvlashmachoq (bot bilan, 2 raund): o'ynalgan va yutilgan o'yinlar
CREATE TABLE IF NOT EXISTS qochdi (
    user_id INTEGER PRIMARY KEY,
    games   INTEGER NOT NULL DEFAULT 0,
    wins    INTEGER NOT NULL DEFAULT 0
);
-- Shashka jumboqlari (app/jumboq.py): admin qo'shganlari va kim qaysi birini ochgan / yechgan
CREATE TABLE IF NOT EXISTS jumboqs (
    n    INTEGER PRIMARY KEY,
    data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS jumboq_users (
    user_id INTEGER NOT NULL,
    n       INTEGER NOT NULL,
    solved  INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, n)
) WITHOUT ROWID;
-- kunlik bonus va vazifalar (app/daily.py)
CREATE TABLE IF NOT EXISTS feedback (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    kind       TEXT NOT NULL,
    text       TEXT NOT NULL,
    created_at INTEGER NOT NULL
);
"""

# O'zbekiston vaqti (UTC+5): "Bugun" reytingi shu bo'yicha hisoblanadi
TZ = timezone(timedelta(hours=5))


def _connect():
    return aiosqlite.connect(config.DB_PATH)


async def init():
    from . import daily
    async with _connect() as db:
        await db.execute("PRAGMA journal_mode=WAL")  # yozish va o'qish bir-biriga xalal bermasin
        await db.executescript(SCHEMA)
        cur = await db.execute("PRAGMA table_info(users)")
        cols = {r[1] for r in await cur.fetchall()}
        if "source" not in cols:  # foydalanuvchi qayerdan kelgani (reklama havolasi)
            await db.execute("ALTER TABLE users ADD COLUMN source TEXT NOT NULL DEFAULT ''")
        if "chess_color" not in cols:  # shaxmatda oxirgi o'ynagan rangi: ketma-ket ikki marta bir xil bo'lmasin
            await db.execute("ALTER TABLE users ADD COLUMN chess_color TEXT NOT NULL DEFAULT ''")
        if "inviter" not in cols:  # kimning taklifi bilan kelgan (app/daily.py)
            await db.execute("ALTER TABLE users ADD COLUMN inviter INTEGER")
        if "chat_ban" not in cols:  # shu vaqtgacha o'yinda yozolmaydi (app/chat.py)
            await db.execute("ALTER TABLE users ADD COLUMN chat_ban INTEGER NOT NULL DEFAULT 0")
        await db.execute("CREATE INDEX IF NOT EXISTS idx_users_inviter ON users(inviter) WHERE inviter IS NOT NULL")
        cur = await db.execute("PRAGMA table_info(games)")
        if "online" not in {r[1] for r in await cur.fetchall()}:  # online raqib bilan o'ynalgan
            await db.execute("ALTER TABLE games ADD COLUMN online INTEGER NOT NULL DEFAULT 0")
        await db.commit()
        await bal.init(db)
        await daily.init(db)


# ---------- davom etayotgan o'yinlar (server qayta yonganda tiklash uchun) ----------

async def save_rooms(rows: list[tuple[str, bytes]], deleted: list[str]):
    now = int(time.time())
    async with _connect() as db:
        if rows:
            await db.executemany(
                "INSERT INTO room_state (code, data, updated_at) VALUES (?, ?, ?) "
                "ON CONFLICT(code) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at",
                [(code, data, now) for code, data in rows])
        if deleted:
            await db.executemany("DELETE FROM room_state WHERE code = ?", [(c,) for c in deleted])
        await db.commit()


async def load_rooms() -> list[tuple[str, bytes]]:
    async with _connect() as db:
        cur = await db.execute("SELECT code, data FROM room_state")
        return list(await cur.fetchall())


def backup_to(path: str):
    """Bazaning to'liq nusxasi (ishlab turgan paytda ham xavfsiz). Thread ichida chaqiriladi."""
    import sqlite3
    src = sqlite3.connect(config.DB_PATH)
    dst = sqlite3.connect(path)
    try:
        src.backup(dst)
    finally:
        dst.close()
        src.close()


async def upsert_user(user_id: int, first_name: str = "", last_name: str = "",
                      username: str = "", photo_url: str = "", lang: str | None = None) -> dict:
    now = int(time.time())
    async with _connect() as db:
        await db.execute(
            """INSERT INTO users (id, first_name, last_name, username, photo_url, lang, rating, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 first_name = excluded.first_name,
                 last_name = excluded.last_name,
                 username = excluded.username,
                 photo_url = CASE WHEN excluded.photo_url != '' THEN excluded.photo_url ELSE users.photo_url END""",
            (user_id, first_name or "", last_name or "", username or "", photo_url or "",
             lang if lang in ("uz", "ru") else "uz", config.START_RATING, now),
        )
        await db.commit()
    return await get_user(user_id)


async def get_user(user_id: int) -> dict | None:
    async with _connect() as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        row = await cur.fetchone()
        return dict(row) if row else None


async def update_user(user_id: int, **fields):
    allowed = {k: v for k, v in fields.items() if k in ("lang", "notify", "rating")}
    if not allowed:
        return
    sets = ", ".join(f"{k} = ?" for k in allowed)
    async with _connect() as db:
        await db.execute(f"UPDATE users SET {sets} WHERE id = ?", (*allowed.values(), user_id))
        await db.commit()


async def all_user_ids() -> list[int]:
    async with _connect() as db:
        cur = await db.execute("SELECT id FROM users ORDER BY id")
        return [r[0] for r in await cur.fetchall()]


async def add_feedback(user_id: int, kind: str, text: str):
    async with _connect() as db:
        await db.execute(
            "INSERT INTO feedback (user_id, kind, text, created_at) VALUES (?, ?, ?, ?)",
            (user_id, kind, text, int(time.time())),
        )
        await db.commit()


async def save_game(game: str, room_code: str, vs_bot: bool, moves: int, players: list[dict],
                    level: str = "medium", ranks: list[int] | None = None, online: bool = False) -> dict[int, dict]:
    """players: [{user_id, name, is_bot, score, result, rating_delta}]. Qaytaradi: {user_id: {d, bal, place}} - o'yin bali."""
    changed = {}
    async with _connect() as db:
        cur = await db.execute(
            "INSERT INTO games (game, room_code, vs_bot, moves, finished_at, online) VALUES (?, ?, ?, ?, ?, ?)",
            (game, room_code, int(vs_bot), moves, int(time.time()), int(online)),
        )
        game_id = cur.lastrowid
        for i, p in enumerate(players):
            await db.execute(
                """INSERT INTO game_players (game_id, user_id, name, is_bot, score, result, rating_delta)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (game_id, p.get("user_id"), p["name"], int(p.get("is_bot", False)),
                 p.get("score", 0), p["result"], p.get("rating_delta", 0)),
            )
            uid = p.get("user_id")
            if not uid:
                continue
            if p.get("rating_delta"):
                await db.execute("UPDATE users SET rating = rating + ? WHERE id = ?", (p["rating_delta"], uid))
            if game not in bal.GAMES:
                continue
            if game == "shashka":
                d = bal.delta(vs_bot, moves, next((q["name"] for q in players if q.get("is_bot")), None), p["result"])
            else:
                d = bal.level_delta(game, vs_bot, moves, level, p["result"], ranks[i] if ranks else None)
            if d is None:
                continue
            changed[uid] = await bal.add(db, game, uid, d)
            if game != "shashka":
                await bal.log(db, game, uid, vs_bot, "online" if online else level, ", ".join(q["name"] for q in players if q is not p), p["result"], changed[uid])
        out = {uid: {"d": d, **await bal.mine(db, game, uid)} for uid, d in changed.items()}
        await db.commit()
        return out


async def bot_abandoned(game: str, user_id: int, moves: int, level: str, bot_name: str):
    """Bot bilan o'yinni tashlab ketdi: faqat o'yin bali ayriladi, o'yin natijasi yozilmaydi."""
    d = bal.delta(True, moves, bot_name, "loss") if game == "shashka" else bal.level_delta(game, True, moves, level, "loss")
    if d is None:
        return
    async with _connect() as db:
        d = await bal.add(db, game, user_id, d)
        if game == "shashka":
            await db.execute("INSERT INTO shashka_left (user_id, bot, at) VALUES (?, ?, ?)", (user_id, bot_name, int(time.time())))
        else:
            await bal.log(db, game, user_id, True, level, bot_name, "loss", d, left=True)
        await db.commit()


async def solo_bal(game: str, user_id: int, vs_bot: bool, level: str, name: str, result: str, left: bool = False) -> dict:
    """Minora va Quvlashmachoq: xonasiz o'yin natijasi."""
    async with _connect() as db:
        d = await bal.add(db, game, user_id, bal.level_delta(game, vs_bot, bal.MIN_PLIES, level, result))
        await bal.log(db, game, user_id, vs_bot, level, name, result, d, left)
        await db.commit()
        return {"d": d, **await bal.mine(db, game, user_id)}


async def bal_history(game: str, user_id: int) -> dict:
    async with _connect() as db:
        return await bal.history(db, game, user_id)


async def bal_all(user_id: int) -> dict[str, int]:
    async with _connect() as db:
        return await bal.every(db, user_id)


async def bal_top(game: str, user_id: int, limit: int) -> dict:
    async with _connect() as db:
        return await bal.top(db, game, user_id, limit)


async def user_stats(user_id: int) -> dict:
    async with _connect() as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute(
            """SELECT g.game, g.vs_bot, gp.result FROM game_players gp
               JOIN games g ON g.id = gp.game_id WHERE gp.user_id = ?""",
            (user_id,),
        )
        rows = await cur.fetchall()
        per_game: dict[tuple[str, int], dict] = {}
        for r in rows:
            key = (r["game"], r["vs_bot"])
            s = per_game.setdefault(key, {"game": r["game"], "vs_bot": bool(r["vs_bot"]), "played": 0, "won": 0, "lost": 0})
            s["played"] += 1
            s["won"] += r["result"] == "win"
            s["lost"] += r["result"] == "loss"
        people = [s for s in per_game.values() if not s["vs_bot"]]
        bots = [s for s in per_game.values() if s["vs_bot"]]
        played = sum(s["played"] for s in people)
        won = sum(s["won"] for s in people)
        lost = sum(s["lost"] for s in people)

        cur = await db.execute(
            """SELECT g.id, g.game, g.vs_bot, g.moves, g.finished_at FROM game_players gp
               JOIN games g ON g.id = gp.game_id WHERE gp.user_id = ?
               ORDER BY g.finished_at DESC LIMIT 20""",
            (user_id,),
        )
        recent = []
        for g in await cur.fetchall():
            pc = await db.execute(
                "SELECT user_id, name, is_bot, score, result FROM game_players WHERE game_id = ?", (g["id"],))
            players = [dict(p) for p in await pc.fetchall()]
            mine = next((p for p in players if p["user_id"] == user_id), None)
            recent.append({
                "game": g["game"], "vs_bot": bool(g["vs_bot"]), "moves": g["moves"],
                "finished_at": g["finished_at"], "result": mine["result"] if mine else "",
                "players": players,
            })
        return {"played": played, "won": won, "lost": lost, "people": people, "bots": bots, "recent": recent}


def _today_start() -> int:
    now = datetime.now(TZ)
    return int(now.replace(hour=0, minute=0, second=0, microsecond=0).timestamp())


def _week_start() -> int:
    now = datetime.now(TZ)
    start = now.replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=now.weekday())
    return int(start.timestamp())


async def leaderboard(period: str, limit: int = 50, game: str | None = None) -> list[dict]:
    """period: today | week | all. game berilsa — faqat shu o'yin bo'yicha (yutuqlar, foiz, ochko)."""
    async with _connect() as db:
        db.row_factory = aiosqlite.Row
        if game or period == "week":
            since = {"today": _today_start(), "week": _week_start()}.get(period, 0)
            args: list = [since]
            cond = ""
            if game:
                cond = " AND g.game = ?"
                args.append(game)
            args.append(limit)
            cur = await db.execute(
                f"""SELECT u.id, u.first_name, u.last_name, u.photo_url, SUM(gp.rating_delta) AS points,
                          SUM(gp.result = 'win') AS wins, SUM(gp.result = 'loss') AS losses
                   FROM game_players gp JOIN games g ON g.id = gp.game_id
                   JOIN users u ON u.id = gp.user_id
                   WHERE g.finished_at >= ? AND g.vs_bot = 0{cond}
                   GROUP BY u.id HAVING points > 0 OR wins > 0
                   ORDER BY points DESC, wins DESC, losses ASC LIMIT ?""",
                args,
            )
            return [dict(r) for r in await cur.fetchall()]
        if period == "today":
            cur = await db.execute(
                """SELECT u.id, u.first_name, u.last_name, u.photo_url, SUM(gp.rating_delta) AS points
                   FROM game_players gp JOIN games g ON g.id = gp.game_id
                   JOIN users u ON u.id = gp.user_id
                   WHERE g.finished_at >= ? AND g.vs_bot = 0
                   GROUP BY u.id HAVING points > 0 ORDER BY points DESC LIMIT ?""",
                (_today_start(), limit),
            )
        else:
            cur = await db.execute(
                """SELECT u.id, u.first_name, u.last_name, u.photo_url, u.rating AS points
                   FROM users u WHERE EXISTS (
                     SELECT 1 FROM game_players gp JOIN games g ON g.id = gp.game_id
                     WHERE gp.user_id = u.id AND g.vs_bot = 0)
                   ORDER BY u.rating DESC LIMIT ?""",
                (limit,),
            )
        return [dict(r) for r in await cur.fetchall()]


async def play_level(user_id: int, game: str) -> str:
    """O'yinchi o'rniga o'ynaydigan bot darajasi: reytingi va shu o'yindagi 1 ga 1 natijalari bo'yicha."""
    async with _connect() as db:
        cur = await db.execute("SELECT rating FROM users WHERE id = ?", (user_id,))
        row = await cur.fetchone()
        cur = await db.execute(
            """SELECT COUNT(*), SUM(gp.result = 'win') FROM game_players gp JOIN games g ON g.id = gp.game_id
               WHERE gp.user_id = ? AND g.game = ? AND g.vs_bot = 0
                 AND (SELECT COUNT(*) FROM game_players x WHERE x.game_id = g.id) = 2""",
            (user_id, game),
        )
        n, won = await cur.fetchone()
    rating = row[0] if row and row[0] is not None else 1000
    share = (won or 0) / n if n and n >= 10 else 0.5
    if rating >= 1100 or share >= 0.65:
        return "hard"
    if rating <= 900 or share <= 0.3:
        return "easy"
    return "medium"


async def has_played(user_id: int) -> bool:
    async with _connect() as db:
        cur = await db.execute("SELECT 1 FROM game_players WHERE user_id = ? LIMIT 1", (user_id,))
        return await cur.fetchone() is not None


async def user_record(user_id: int) -> dict:
    """Odamlar bilan o'yinlar: yutuq / durang / mag'lubiyat."""
    async with _connect() as db:
        cur = await db.execute(
            """SELECT gp.result, COUNT(*) FROM game_players gp JOIN games g ON g.id = gp.game_id
               WHERE gp.user_id = ? AND g.vs_bot = 0 GROUP BY gp.result""",
            (user_id,),
        )
        counts = {r: n for r, n in await cur.fetchall()}
    return {"win": counts.get("win", 0), "draw": counts.get("draw", 0), "loss": counts.get("loss", 0)}


async def qochdi_save(user_id: int, won: bool) -> dict:
    async with _connect() as db:
        await db.execute("INSERT OR IGNORE INTO qochdi (user_id) VALUES (?)", (user_id,))
        await db.execute("UPDATE qochdi SET games = games + 1, wins = wins + ? WHERE user_id = ?", (int(won), user_id))
        await db.commit()
        cur = await db.execute("SELECT games, wins FROM qochdi WHERE user_id = ?", (user_id,))
        games, wins = await cur.fetchone()
        return {"games": games, "wins": wins}


async def jumboq_added() -> list[dict]:
    async with _connect() as db:
        cur = await db.execute("SELECT data FROM jumboqs ORDER BY n")
        return [json.loads(r[0]) for r in await cur.fetchall()]


async def jumboq_add(p: dict):
    async with _connect() as db:
        await db.execute("INSERT INTO jumboqs (n, data) VALUES (?, ?)", (p["n"], json.dumps({**p, "at": time.time()})))
        await db.commit()


async def jumboq_delete(n: int) -> bool:
    async with _connect() as db:
        cur = await db.execute("DELETE FROM jumboqs WHERE n = ?", (n,))
        await db.execute("DELETE FROM jumboq_users WHERE n = ?", (n,)) if cur.rowcount else None
        await db.commit()
        return cur.rowcount > 0


async def jumboq_mark(user_id: int, n: int, solved: bool, points: int = 1):
    """Ochgani yoki yechgani. Yechilgani qayta ochilganda o'chib ketmaydi, shashka bali faqat birinchi yechganda qo'shiladi."""
    async with _connect() as db:
        await db.execute("INSERT OR IGNORE INTO jumboq_users (user_id, n, solved) VALUES (?, ?, 0)", (user_id, n))
        if solved:
            cur = await db.execute("UPDATE jumboq_users SET solved = 1 WHERE user_id = ? AND n = ? AND solved = 0", (user_id, n))
            if cur.rowcount == 1:
                await bal.add(db, "shashka", user_id, points)
        await db.commit()


async def jumboq_solved(user_id: int) -> list[int]:
    async with _connect() as db:
        cur = await db.execute("SELECT n FROM jumboq_users WHERE user_id = ? AND solved = 1 ORDER BY n", (user_id,))
        return [r[0] for r in await cur.fetchall()]


async def minora_save(user_id: int, floors: int, score: int):
    """Tugagan o'yin: rekord faqat oshadi (qavat, teng bo'lsa ball bo'yicha)."""
    async with _connect() as db:
        await db.execute("INSERT OR IGNORE INTO minora (user_id) VALUES (?)", (user_id,))
        await db.execute("UPDATE minora SET games = games + 1 WHERE user_id = ?", (user_id,))
        await db.execute(
            """UPDATE minora SET best = ?, score = ?, best_at = ?
               WHERE user_id = ? AND (best < ? OR (best = ? AND score < ?))""",
            (floors, score, int(time.time()), user_id, floors, floors, score))
        await db.commit()


async def minora_top(user_id: int, limit: int = 5) -> dict:
    async with _connect() as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute("SELECT best, score, best_at FROM minora WHERE user_id = ?", (user_id,))
        my = await cur.fetchone()
        place = None
        if my and my["best"]:
            cur = await db.execute(
                """SELECT COUNT(*) FROM minora WHERE best > ? OR (best = ? AND (score > ?
                   OR (score = ? AND (best_at < ? OR (best_at = ? AND user_id < ?)))))""",
                (my["best"], my["best"], my["score"], my["score"], my["best_at"], my["best_at"], user_id))
            place = (await cur.fetchone())[0] + 1
        cur = await db.execute(
            """SELECT u.id, u.first_name, u.last_name, m.best FROM minora m JOIN users u ON u.id = m.user_id
               WHERE m.best > 0 ORDER BY m.best DESC, m.score DESC, m.best_at, m.user_id LIMIT ?""", (limit,))
        rows = [{"name": " ".join(x for x in (r["first_name"], r["last_name"]) if x) or "O'yinchi",
                 "best": r["best"], "me": r["id"] == user_id} for r in await cur.fetchall()]
        return {"best": my["best"] if my else 0, "place": place, "rows": rows}


async def admin_stats() -> dict:
    """Admin paneli uchun umumiy raqamlar."""
    today = _today_start()
    week = today - 6 * 86400
    async with _connect() as db:
        async def one(sql, *args):
            cur = await db.execute(sql, args)
            return (await cur.fetchone())[0] or 0
        stats = {
            "users": await one("SELECT COUNT(*) FROM users"),
            "users_today": await one("SELECT COUNT(*) FROM users WHERE created_at >= ?", today),
            "users_week": await one("SELECT COUNT(*) FROM users WHERE created_at >= ?", week),
            "games": await one("SELECT COUNT(*) FROM games"),
            "games_today": await one("SELECT COUNT(*) FROM games WHERE finished_at >= ?", today),
            "active_today": await one(
                """SELECT COUNT(DISTINCT gp.user_id) FROM game_players gp JOIN games g ON g.id = gp.game_id
                   WHERE g.finished_at >= ? AND gp.user_id IS NOT NULL""", today),
            "feedback": await one("SELECT COUNT(*) FROM feedback"),
            "qochdi": (await one("SELECT SUM(games) FROM qochdi"), await one("SELECT COUNT(*) FROM qochdi")),
            "minora": (await one("SELECT SUM(games) FROM minora"), await one("SELECT COUNT(*) FROM minora")),
            "jumboq": (await one("SELECT COUNT(DISTINCT user_id) FROM jumboq_users"),
                       await one("SELECT COUNT(DISTINCT user_id) FROM jumboq_users WHERE solved = 1"),
                       await one("SELECT SUM(solved) FROM jumboq_users")),
        }
        cur = await db.execute(
            "SELECT game, COUNT(*) FROM games WHERE finished_at >= ? GROUP BY game ORDER BY 2 DESC", (week,))
        stats["by_game_week"] = [(g, n) for g, n in await cur.fetchall()]
        return stats


async def recent_feedback(limit: int = 10) -> list[dict]:
    async with _connect() as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute(
            """SELECT f.user_id, f.kind, f.text, f.created_at, u.first_name, u.last_name, u.username
               FROM feedback f LEFT JOIN users u ON u.id = f.user_id
               ORDER BY f.id DESC LIMIT ?""", (limit,))
        return [dict(r) for r in await cur.fetchall()]


# ---------- analitika: faollik, qaytish (retention), manbalar ----------

def clean_source(arg: str) -> str | None:
    """/start yoki startapp parametri -> manba nomi. src_kanal1 -> 'kanal1', room_XXX -> 'invite'."""
    import re
    arg = (arg or "").strip()
    if arg.startswith(("room_", "duel_", "ref_")):
        return "invite"
    if arg.startswith("src_"):
        src = re.sub(r"[^a-z0-9_-]", "", arg[4:].lower())[:32]
        return src or None
    return None


def day_str(ts: float | None = None) -> str:
    """O'zbekiston vaqti bo'yicha sana: 'YYYY-MM-DD'."""
    return datetime.fromtimestamp(ts if ts is not None else time.time(), TZ).strftime("%Y-%m-%d")


def _shift(day: str, n: int) -> str:
    return (datetime.strptime(day, "%Y-%m-%d") + timedelta(days=n)).strftime("%Y-%m-%d")


async def mark_active(user_id: int, day: str | None = None):
    async with _connect() as db:
        await db.execute("INSERT OR IGNORE INTO activity (user_id, day) VALUES (?, ?)", (user_id, day or day_str()))
        await db.commit()


async def chess_color(user_id: int) -> str:
    """Shaxmatda oxirgi rangi: "w", "b" yoki "" (hali o'ynamagan)."""
    async with _connect() as db:
        row = await (await db.execute("SELECT chess_color FROM users WHERE id = ?", (user_id,))).fetchone()
        return row[0] if row else ""


async def set_chess_color(user_id: int, color: str):
    async with _connect() as db:
        await db.execute("UPDATE users SET chess_color = ? WHERE id = ?", (color, user_id))
        await db.commit()


async def set_source(user_id: int, source: str):
    """Manba faqat bir marta, yangi foydalanuvchiga yoziladi."""
    async with _connect() as db:
        await db.execute("UPDATE users SET source = ? WHERE id = ? AND source = ''", (source, user_id))
        await db.commit()


async def chat_banned(user_id: int) -> bool:
    async with _connect() as db:
        row = await (await db.execute("SELECT chat_ban FROM users WHERE id = ?", (user_id,))).fetchone()
    return bool(row and row[0] > time.time())


async def set_chat_ban(user_id: int, days: int):
    async with _connect() as db:
        await db.execute("UPDATE users SET chat_ban = ? WHERE id = ?", (int(time.time() + days * 86400) if days else 0, user_id))
        await db.commit()


async def set_inviter(user_id: int, inviter: int | None):
    """Faqat yangi odamga, bir marta."""
    if not inviter or inviter == user_id:
        return
    async with _connect() as db:
        await db.execute("UPDATE users SET inviter = ? WHERE id = ? AND inviter IS NULL", (inviter, user_id))
        await db.commit()


async def analytics(today: str | None = None) -> dict:
    """DAU/WAU/MAU, D1/D7 qaytish va manbalar.

    Kogorta: o'sha kuni ro'yxatdan o'tib, o'sha kuni ilovani ochganlar.
    D1: ulardan ertasi kuni yana ochganlar; D7: 7-kuni ochganlar.
    Faqat tugagan kunlar hisoblanadi (bugun hali tugamagan).
    """
    today = today or day_str()
    async with _connect() as db:
        async def one(sql, *args):
            cur = await db.execute(sql, args)
            return (await cur.fetchone())[0] or 0

        out = {
            "dau": await one("SELECT COUNT(*) FROM activity WHERE day = ?", today),
            "dau_yesterday": await one("SELECT COUNT(*) FROM activity WHERE day = ?", _shift(today, -1)),
            "wau": await one("SELECT COUNT(DISTINCT user_id) FROM activity WHERE day > ?", _shift(today, -7)),
            "mau": await one("SELECT COUNT(DISTINCT user_id) FROM activity WHERE day > ?", _shift(today, -30)),
        }
        cur = await db.execute("SELECT day, COUNT(*) FROM activity WHERE day > ? GROUP BY day ORDER BY day",
                               (_shift(today, -7),))
        out["daily"] = list(await cur.fetchall())

        async def retention(k: int, window: int):
            # kogorta kunlari: X + k < bugun, oxirgi `window` kun ichida
            first, last = _shift(today, -(k + window)), _shift(today, -(k + 1))
            cur = await db.execute(
                """SELECT COUNT(*), COALESCE(SUM(EXISTS(
                       SELECT 1 FROM activity b WHERE b.user_id = c.user_id AND b.day = c.next)), 0)
                   FROM (SELECT u.id AS user_id, a.day AS day,
                                date(a.day, '+' || ? || ' day') AS next
                         FROM users u JOIN activity a ON a.user_id = u.id
                         WHERE a.day BETWEEN ? AND ?
                           AND a.day = date(u.created_at + 5 * 3600, 'unixepoch')) c""",
                (k, first, last))
            n, back = await cur.fetchone()
            return n or 0, back or 0

        out["d1"] = await retention(1, 7)
        out["d7"] = await retention(7, 14)
        since = int((datetime.strptime(_shift(today, -29), "%Y-%m-%d").replace(tzinfo=TZ)).timestamp())
        cur = await db.execute(
            """SELECT CASE WHEN source = '' THEN '-' ELSE source END, COUNT(*) FROM users
               WHERE created_at >= ? GROUP BY 1 ORDER BY 2 DESC LIMIT 12""", (since,))
        out["sources"] = list(await cur.fetchall())
        out["new_30"] = sum(n for _, n in out["sources"])
        return out

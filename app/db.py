"""SQLite ma'lumotlar bazasi: foydalanuvchilar, o'yinlar, izohlar."""
from __future__ import annotations

import time
from datetime import datetime, timezone, timedelta

import aiosqlite

from . import config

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
    finished_at INTEGER NOT NULL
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
CREATE TABLE IF NOT EXISTS room_state (
    code       TEXT PRIMARY KEY,
    data       BLOB NOT NULL,
    updated_at INTEGER NOT NULL
);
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
    async with _connect() as db:
        await db.execute("PRAGMA journal_mode=WAL")  # yozish va o'qish bir-biriga xalal bermasin
        await db.executescript(SCHEMA)
        await db.commit()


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


async def save_game(game: str, room_code: str, vs_bot: bool, moves: int, players: list[dict]) -> int:
    """players: [{user_id, name, is_bot, score, result, rating_delta}]"""
    async with _connect() as db:
        cur = await db.execute(
            "INSERT INTO games (game, room_code, vs_bot, moves, finished_at) VALUES (?, ?, ?, ?, ?)",
            (game, room_code, int(vs_bot), moves, int(time.time())),
        )
        game_id = cur.lastrowid
        for p in players:
            await db.execute(
                """INSERT INTO game_players (game_id, user_id, name, is_bot, score, result, rating_delta)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (game_id, p.get("user_id"), p["name"], int(p.get("is_bot", False)),
                 p.get("score", 0), p["result"], p.get("rating_delta", 0)),
            )
            if p.get("rating_delta") and p.get("user_id"):
                await db.execute("UPDATE users SET rating = rating + ? WHERE id = ?",
                                 (p["rating_delta"], p["user_id"]))
        await db.commit()
        return game_id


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

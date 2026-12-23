"""Kunlik bonus, 🔥 seriya va kunlik vazifalar. Mukofot - DAVRA tangalari (🪙).

Tamoyillar:
- Seriya uzilsa faqat seriya hisobi 1 dan boshlanadi, yig'ilgan tangalar saqlanadi.
- Vazifa progressi alohida yozilmaydi: bugun tugagan o'yinlardan hisoblanadi
  (games/game_players jadvallari), shuning uchun hech qaysi o'yin moduliga tegilmaydi.
- Juda qisqa o'yinlar (MIN_MOVES dan kam yurish) hisoblanmaydi - tez taslim bo'lib "yig'ish" bo'lmasin.
- Hamma narsa O'zbekiston vaqti bo'yicha kun.
"""
from __future__ import annotations

import hashlib

from . import db

# seriya kuniga qarab kunlik bonus (7-kundan keyin 7-kunniki takrorlanadi)
STREAK_REWARDS = [10, 15, 20, 25, 30, 40, 50]
MIN_MOVES = 3
GAMES = ("durak", "bura", "k108", "domino", "pool", "chess", "shashka", "sea", "narda")

def reward_for(streak_day: int) -> int:
    return STREAK_REWARDS[min(streak_day, len(STREAK_REWARDS)) - 1]


def quests_for(user_id: int, day: str) -> list[dict]:
    """Har kuni har kimga 3 ta vazifa: o'ynash, yutish va bitta o'zgaruvchan. Kun va foydalanuvchiga bog'liq, barqaror."""
    h = int(hashlib.sha256(f"{user_id}:{day}".encode()).hexdigest(), 16)
    play = [{"id": "play2", "kind": "play", "goal": 2, "reward": 20},
            {"id": "play3", "kind": "play", "goal": 3, "reward": 30}][h % 2]
    win = {"id": "win1", "kind": "win", "goal": 1, "reward": 25}
    g = GAMES[(h >> 8) % len(GAMES)]
    extra = [{"id": "human1", "kind": "human", "goal": 1, "reward": 30},
             {"id": f"game_{g}", "kind": "game", "game": g, "goal": 1, "reward": 20}][(h >> 4) % 2]
    return [play, win, extra]


async def _today_games(c, user_id: int) -> list[tuple[str, int, str]]:
    cur = await c.execute(
        """SELECT g.game, g.vs_bot, gp.result FROM game_players gp JOIN games g ON g.id = gp.game_id
           WHERE gp.user_id = ? AND g.finished_at >= ? AND g.moves >= ?""",
        (user_id, db._today_start(), MIN_MOVES))
    return list(await cur.fetchall())


def _progress(q: dict, games: list[tuple[str, int, str]]) -> int:
    if q["kind"] == "play":
        n = len(games)
    elif q["kind"] == "win":
        n = sum(1 for _, _, r in games if r == "win")
    elif q["kind"] == "human":
        n = sum(1 for _, bot, _ in games if not bot)
    else:
        n = sum(1 for g, _, _ in games if g == q["game"])
    return min(n, q["goal"])


async def _wallet(c, user_id: int) -> dict:
    await c.execute("INSERT OR IGNORE INTO wallet (user_id) VALUES (?)", (user_id,))
    cur = await c.execute("SELECT coins, streak, best_streak, last_claim FROM wallet WHERE user_id = ?", (user_id,))
    coins, streak, best, last = await cur.fetchone()
    return {"coins": coins, "streak": streak, "best_streak": best, "last_claim": last}


async def state(user_id: int, today: str | None = None) -> dict:
    today = today or db.day_str()
    yesterday = db._shift(today, -1)
    async with db._connect() as c:
        w = await _wallet(c, user_id)
        await c.commit()
        games = await _today_games(c, user_id)
        cur = await c.execute("SELECT quest FROM quest_claims WHERE user_id = ? AND day = ?", (user_id, today))
        claimed = {r[0] for r in await cur.fetchall()}
    claimed_today = w["last_claim"] == today
    alive = w["last_claim"] in (today, yesterday)  # seriya hali uzilmagan
    streak = w["streak"] if alive else 0
    next_day = streak if claimed_today else streak + 1  # bugun olinadigan (yoki olingan) kun raqami
    quests = []
    for q in quests_for(user_id, today):
        p = _progress(q, games)
        quests.append({**q, "progress": p, "done": p >= q["goal"], "claimed": q["id"] in claimed})
    return {
        "coins": w["coins"], "streak": streak, "best_streak": w["best_streak"],
        "claimed_today": claimed_today, "today_day": next_day, "today_reward": reward_for(max(1, next_day)),
        "rewards": STREAK_REWARDS, "quests": quests,
    }


class DailyError(Exception):
    pass


async def claim_bonus(user_id: int, today: str | None = None) -> dict:
    today = today or db.day_str()
    yesterday = db._shift(today, -1)
    async with db._connect() as c:
        w = await _wallet(c, user_id)
        if w["last_claim"] == today:
            raise DailyError("Bugungi bonus olingan")
        streak = w["streak"] + 1 if w["last_claim"] == yesterday else 1
        amount = reward_for(streak)
        # last_claim sharti: bir vaqtda ikki so'rov kelsa ham bonus bir marta beriladi
        cur = await c.execute(
            """UPDATE wallet SET coins = coins + ?, streak = ?, best_streak = MAX(best_streak, ?), last_claim = ?
               WHERE user_id = ? AND last_claim = ?""",
            (amount, streak, streak, today, user_id, w["last_claim"]))
        await c.commit()
        if cur.rowcount != 1:
            raise DailyError("Bugungi bonus olingan")
    return {"amount": amount, "streak": streak}


async def claim_quest(user_id: int, quest_id: str, today: str | None = None) -> dict:
    today = today or db.day_str()
    q = next((q for q in quests_for(user_id, today) if q["id"] == quest_id), None)
    if not q:
        raise DailyError("Bunday vazifa yo'q")
    async with db._connect() as c:
        if _progress(q, await _today_games(c, user_id)) < q["goal"]:
            raise DailyError("Vazifa hali bajarilmagan")
        await _wallet(c, user_id)
        cur = await c.execute("INSERT OR IGNORE INTO quest_claims (user_id, day, quest, reward) VALUES (?, ?, ?, ?)",
                              (user_id, today, quest_id, q["reward"]))
        if cur.rowcount != 1:
            raise DailyError("Mukofot olingan")
        await c.execute("UPDATE wallet SET coins = coins + ? WHERE user_id = ?", (q["reward"], user_id))
        await c.commit()
    return {"amount": q["reward"]}


async def coins(user_id: int) -> int:
    async with db._connect() as c:
        cur = await c.execute("SELECT coins FROM wallet WHERE user_id = ?", (user_id,))
        row = await cur.fetchone()
        return row[0] if row else 0

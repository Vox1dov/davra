"""Tangachalar: kunlik bonus, 🔥 seriya, vazifalar, omad g'ildiragi va boshqa mukofotlar. Umumiy reyting shular bo'yicha.

Tamoyillar (foydalanuvchi qarorlari):
- Hamma START tangachadan boshlaydi; bazada (wallet.coins) faqat yig'ilgani turadi. Tangacha kamaymaydi, sotilmaydi, tikilmaydi.
- Seriya uzilsa faqat seriya hisobi 1 dan boshlanadi, yig'ilgan tangachalar saqlanadi.
- Vazifa progressi alohida yozilmaydi: bugun tugagan o'yinlardan hisoblanadi, hech qaysi o'yin moduliga tegilmaydi.
- Berilgan har bir mukofot quest_claims da bitta qator (kalit takrorlanmaydi), shuning uchun ikki marta berilmaydi:
  vazifa nomi, spin1/spin2, on1..on5 (online yutuq), jq<raqam> (jumboq), ref<id> (taklif qilingan do'st).
- Juda qisqa o'yinlar (MIN_MOVES dan kam yurish) hisoblanmaydi - tez taslim bo'lib "yig'ish" bo'lmasin.
- Hamma narsa O'zbekiston vaqti bo'yicha kun.
"""
from __future__ import annotations

import hashlib
import secrets
import time

from . import db

START = 100
# seriya kuniga qarab kunlik bonus (7-kundan keyin 7-kunniki takrorlanadi)
STREAK_REWARDS = [10, 15, 20, 25, 30, 40, 50]
MIN_MOVES = 3
GAMES = ("durak", "bura", "k108", "domino", "pool", "chess", "shashka", "sea", "narda", "minora", "qochdi")
SOLO = ("minora", "qochdi")  # natijasi games da emas, bal_log da
# omad g'ildiragi: bo'laklar soat yo'nalishida (webapp/app.js shu tartibda chizadi) va ehtimol og'irliklari, jami 100
WHEEL = [5, 30, 10, 50, 15, 25, 20, 100]
ODDS = [18, 9, 20, 5, 18, 12, 16, 2]
ONLINE_WIN, ONLINE_MAX = 10, 5  # online raqibni yutish: kuniga ko'pi bilan 5 marta
PUZZLE = 5
FRIEND = 50  # taklif bilan kelgan yangi odam birinchi o'yinini tugatganda


async def init(c):
    """Ustunlar va (bir marta) tangachali reytingning boshlanishi: hamma teng, eski hisob wallet_old da saqlanadi."""
    cols = {r[1] for r in await (await c.execute("PRAGMA table_info(wallet)")).fetchall()}
    for name, kind in (("at", "INTEGER NOT NULL DEFAULT 0"), ("ref", "TEXT NOT NULL DEFAULT ''")):
        if name not in cols:
            await c.execute(f"ALTER TABLE wallet ADD COLUMN {name} {kind}")
    await c.execute("CREATE INDEX IF NOT EXISTS idx_wallet_top ON wallet(coins DESC, at, user_id)")
    await c.commit()
    if (await (await c.execute("PRAGMA user_version")).fetchone())[0] >= 2:
        return
    await c.execute("BEGIN IMMEDIATE")
    await c.execute("CREATE TABLE IF NOT EXISTS wallet_old AS SELECT * FROM wallet")
    await c.execute("UPDATE wallet SET coins = 0")
    # shu kungacha yechilgan jumboqlar uchun mukofot berilmaydi
    await c.execute("""INSERT OR IGNORE INTO quest_claims (user_id, day, quest, reward)
                       SELECT user_id, '', 'jq' || n, 0 FROM jumboq_users WHERE solved = 1""")
    await c.execute("PRAGMA user_version = 2")
    await c.commit()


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
           WHERE gp.user_id = ? AND g.finished_at >= ? AND g.moves >= ?
           UNION ALL SELECT game, vs_bot, result FROM bal_log
           WHERE user_id = ? AND game IN ('minora', 'qochdi') AND at >= ? AND left = 0""",
        (user_id, db._today_start(), MIN_MOVES, user_id, db._today_start()))
    return list(await cur.fetchall())


async def _pay(c, user_id: int, day: str, key: str, reward: int) -> bool:
    """Mukofot: kalit shu kuni birinchi marta yozilsa, tangacha qo'shiladi. commit chaqiruvchida."""
    cur = await c.execute("INSERT OR IGNORE INTO quest_claims (user_id, day, quest, reward) VALUES (?, ?, ?, ?)", (user_id, day, key, reward))
    if cur.rowcount != 1:
        return False
    await c.execute("UPDATE wallet SET coins = coins + ?, at = ? WHERE user_id = ?", (reward, int(time.time()), user_id))
    return True


async def _collect(c, user_id: int) -> int:
    """O'zi beriladigan mukofotlar (online yutuq, jumboq, do'st): hali berilmaganlari qo'shiladi."""
    due = []
    cur = await c.execute(
        """SELECT strftime('%Y-%m-%d', at + 18000, 'unixepoch') day, COUNT(*) FROM (
             SELECT g.finished_at at FROM games g JOIN game_players gp ON gp.game_id = g.id
               WHERE gp.user_id = ?1 AND g.online = 1 AND gp.result = 'win' AND g.moves >= ?2 AND g.finished_at >= ?3
             UNION ALL SELECT at FROM bal_log
               WHERE user_id = ?1 AND game IN ('minora', 'qochdi') AND level = 'online' AND result = 'win' AND at >= ?3)
           GROUP BY day""", (user_id, MIN_MOVES, db._today_start() - 6 * 86400))
    for day, n in await cur.fetchall():
        due += [(day, f"on{i}", ONLINE_WIN) for i in range(1, min(n, ONLINE_MAX) + 1)]
    cur = await c.execute("SELECT n FROM jumboq_users WHERE user_id = ? AND solved = 1", (user_id,))
    due += [("", f"jq{n}", PUZZLE) for n, in await cur.fetchall()]
    cur = await c.execute(
        """SELECT u.id FROM users u WHERE u.inviter = ?1 AND (
             EXISTS (SELECT 1 FROM game_players gp JOIN games g ON g.id = gp.game_id WHERE gp.user_id = u.id AND g.moves >= ?2)
             OR EXISTS (SELECT 1 FROM bal_log b WHERE b.user_id = u.id AND b.game IN ('minora', 'qochdi') AND b.left = 0))""", (user_id, MIN_MOVES))
    due += [("", f"ref{u}", FRIEND) for u, in await cur.fetchall()]
    cur = await c.execute("SELECT day, quest FROM quest_claims WHERE user_id = ?", (user_id,))
    paid = {tuple(r) for r in await cur.fetchall()}
    return sum([r for day, key, r in due if (day, key) not in paid and await _pay(c, user_id, day, key, r)])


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
    await c.execute("INSERT OR IGNORE INTO wallet (user_id, ref) VALUES (?, ?)", (user_id, secrets.token_hex(5)))
    await c.execute("UPDATE wallet SET ref = ? WHERE user_id = ? AND ref = ''", (secrets.token_hex(5), user_id))
    cur = await c.execute("SELECT coins, streak, best_streak, last_claim, ref FROM wallet WHERE user_id = ?", (user_id,))
    coins, streak, best, last, ref = await cur.fetchone()
    return {"ref": ref, "coins": coins, "streak": streak, "best_streak": best, "last_claim": last}


async def state(user_id: int, today: str | None = None) -> dict:
    today = today or db.day_str()
    yesterday = db._shift(today, -1)
    async with db._connect() as c:
        w = await _wallet(c, user_id)
        got = await _collect(c, user_id)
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
    used = sum(k in claimed for k in ("spin1", "spin2"))
    return {
        "coins": START + w["coins"] + got, "got": got, "ref": w["ref"],
        "spins": max(0, 1 + all(q["done"] for q in quests) - used), "wheel": WHEEL,
        "extra": {"online": ONLINE_WIN, "online_n": sum(f"on{i}" in claimed for i in range(1, ONLINE_MAX + 1)),
                  "online_max": ONLINE_MAX, "puzzle": PUZZLE, "friend": FRIEND},
        "streak": streak, "best_streak": w["best_streak"],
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
            """UPDATE wallet SET coins = coins + ?, streak = ?, best_streak = MAX(best_streak, ?), last_claim = ?, at = ?
               WHERE user_id = ? AND last_claim = ?""",
            (amount, streak, streak, today, int(time.time()), user_id, w["last_claim"]))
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
        if not await _pay(c, user_id, today, quest_id, q["reward"]):
            raise DailyError("Mukofot olingan")
        await c.commit()
    return {"amount": q["reward"]}


async def spin(user_id: int, today: str | None = None) -> dict:
    """Omad g'ildiragi: kuniga 1 marta bepul, 3 ta vazifa bajarilsa yana 1 marta. Natijani server tanlaydi."""
    today = today or db.day_str()
    async with db._connect() as c:
        await _wallet(c, user_id)
        cur = await c.execute("SELECT quest FROM quest_claims WHERE user_id = ? AND day = ? AND quest IN ('spin1', 'spin2')", (user_id, today))
        used = {r[0] for r in await cur.fetchall()}
        games = await _today_games(c, user_id)
        allowed = 1 + all(_progress(q, games) >= q["goal"] for q in quests_for(user_id, today))
        i = secrets.SystemRandom().choices(range(len(WHEEL)), ODDS)[0]
        if len(used) >= allowed or not await _pay(c, user_id, today, f"spin{len(used) + 1}", WHEEL[i]):
            raise DailyError("Bugungi aylantirish tugadi")
        await c.commit()
    return {"i": i, "amount": WHEEL[i]}


async def coins(user_id: int) -> int:
    async with db._connect() as c:
        cur = await c.execute("SELECT coins FROM wallet WHERE user_id = ?", (user_id,))
        row = await cur.fetchone()
        return START + (row[0] if row else 0)


async def top(user_id: int, limit: int = 100) -> dict:
    """Umumiy reyting: kimning tangachasi ko'p bo'lsa. Hali tangacha yig'magan (hammada bir xil START) ro'yxatga chiqmaydi."""
    async with db._connect() as c:
        cur = await c.execute(
            """SELECT w.user_id, w.coins, u.first_name, u.last_name, u.username, u.photo_url
               FROM wallet w JOIN users u ON u.id = w.user_id WHERE w.coins > 0 ORDER BY w.coins DESC, w.at, w.user_id LIMIT ?""", (limit,))
        rows = [{"name": " ".join(x for x in (f, l) if x).strip() or un, "photo_url": ph, "bal": START + n, "me": uid == user_id}
                for uid, n, f, l, un, ph in await cur.fetchall()]
        me = await (await c.execute("SELECT coins, at FROM wallet WHERE user_id = ?", (user_id,))).fetchone()
        place = None
        if me and me[0] > 0:
            cur = await c.execute("""SELECT COUNT(*) FROM wallet w JOIN users u ON u.id = w.user_id
                                     WHERE (-w.coins, w.at, w.user_id) < (?, ?, ?)""", (-me[0], me[1], user_id))
            place = (await cur.fetchone())[0] + 1
    return {"rows": rows, "me": {"bal": START + (me[0] if me else 0), "place": place}}


async def by_ref(key: str) -> int | None:
    async with db._connect() as c:
        row = await (await c.execute("SELECT user_id FROM wallet WHERE ref = ? AND ref != ''", (key,))).fetchone()
        return row[0] if row else None

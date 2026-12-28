"""Profildagi umumiy hisob: bot, do'st va online raqib bilan, xonali va xonasiz o'yinlar birga."""
import asyncio
import sqlite3

from app import config, db


def test_stats_count_everything(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))

    async def go():
        await db.init()
        await db.upsert_user(1, "Ali")
        await db.upsert_user(2, "Vali")
        assert await db.user_stats(1) == {"played": 0, "won": 0, "lost": 0}
        c = sqlite3.connect(config.DB_PATH)
        for i, (game, bot, online, res) in enumerate([("shashka", 1, 0, "win"), ("chess", 0, 0, "loss"), ("durak", 0, 1, "win"), ("narda", 1, 0, "draw")], 1):
            c.execute("INSERT INTO games (id, game, room_code, vs_bot, moves, finished_at, online) VALUES (?, ?, 'X', ?, 20, 1, ?)", (i, game, bot, online))
            c.execute("INSERT INTO game_players (game_id, user_id, name, result) VALUES (?, 1, 'Ali', ?)", (i, res))
            c.execute("INSERT INTO game_players (game_id, user_id, name, result) VALUES (?, 2, 'Vali', 'loss')", (i,))
        c.execute("INSERT INTO minora (user_id, games) VALUES (1, 3)")  # jurnalgacha 3 ta o'ynagan
        c.commit()
        c.close()
        await db.minora_save(1, 5, 50)
        await db.solo_bal("minora", 1, True, "easy", "Bobo", "loss")
        await db.qochdi_save(1, True)
        await db.solo_bal("qochdi", 1, False, "online", "Vali", "win")
        assert await db.user_stats(1) == {"played": 9, "won": 3, "lost": 2}
        assert await db.user_stats(2) == {"played": 4, "won": 0, "lost": 4}
    asyncio.run(go())

"""Kunlik bonus, seriya va vazifalar."""
import asyncio
import os
import tempfile

import pytest

from app import config, daily, db


@pytest.fixture
def tmpdb(monkeypatch):
    with tempfile.TemporaryDirectory() as d:
        monkeypatch.setattr(config, "DB_PATH", os.path.join(d, "t.db"))
        asyncio.run(db.init())
        yield


def test_streak_and_rewards(tmpdb):
    async def go():
        uid = 1
        s = await daily.state(uid, "2026-12-01")
        assert s["streak"] == 0 and s["today_day"] == 1 and s["today_reward"] == 10 and not s["claimed_today"]
        assert (await daily.claim_bonus(uid, "2026-12-01")) == {"amount": 10, "streak": 1}
        with pytest.raises(daily.DailyError):
            await daily.claim_bonus(uid, "2026-12-01")  # bir kunda bir marta
        await daily.claim_bonus(uid, "2026-12-02")
        r = await daily.claim_bonus(uid, "2026-12-03")
        assert r == {"amount": 20, "streak": 3}
        s = await daily.state(uid, "2026-12-04")
        assert s["streak"] == 3 and s["today_day"] == 4 and s["today_reward"] == 25
        # bir kun o'tkazib yuborildi: seriya 1 dan, tangalar saqlanadi
        s = await daily.state(uid, "2026-12-05")
        assert s["streak"] == 0 and s["coins"] == 45 and s["best_streak"] == 3
        r = await daily.claim_bonus(uid, "2026-12-05")
        assert r == {"amount": 10, "streak": 1}
        assert (await daily.state(uid, "2026-12-05"))["coins"] == 55
        # 7-kundan keyin mukofot 50 da qoladi
        for i in range(6, 16):
            r = await daily.claim_bonus(uid, f"2026-12-{i:02d}")
        assert r == {"amount": 50, "streak": 11}
    asyncio.run(go())


def test_concurrent_claim_once(tmpdb):
    async def go():
        res = await asyncio.gather(*[daily.claim_bonus(7, "2026-12-01") for _ in range(5)], return_exceptions=True)
        assert sum(1 for r in res if isinstance(r, dict)) == 1
        assert (await daily.state(7, "2026-12-01"))["coins"] == 10
    asyncio.run(go())


def test_quests_progress_and_claim(tmpdb):
    async def go():
        uid = 42
        today = db.day_str()
        qs = daily.quests_for(uid, today)
        assert len(qs) == 3 and qs[1]["id"] == "win1"
        assert qs == daily.quests_for(uid, today)  # barqaror
        win = next(q for q in qs if q["id"] == "win1")
        with pytest.raises(daily.DailyError):
            await daily.claim_quest(uid, "win1")
        # juda qisqa o'yin hisoblanmaydi
        await db.save_game("durak", "AAA", True, 1, [{"user_id": uid, "name": "A", "result": "win"}])
        assert next(q for q in (await daily.state(uid))["quests"] if q["id"] == "win1")["progress"] == 0
        await db.save_game("durak", "BBB", True, 10, [{"user_id": uid, "name": "A", "result": "win"}])
        await db.save_game("chess", "CCC", False, 20, [{"user_id": uid, "name": "A", "result": "loss"}])
        s = await daily.state(uid)
        w = next(q for q in s["quests"] if q["id"] == "win1")
        assert w["done"] and not w["claimed"]
        assert (await daily.claim_quest(uid, "win1"))["amount"] == win["reward"]
        with pytest.raises(daily.DailyError):
            await daily.claim_quest(uid, "win1")
        with pytest.raises(daily.DailyError):
            await daily.claim_quest(uid, "hack")
        s = await daily.state(uid)
        assert s["coins"] == win["reward"] and next(q for q in s["quests"] if q["id"] == "win1")["claimed"]
        play = s["quests"][0]
        assert play["progress"] == 2
    asyncio.run(go())


def test_quest_variety():
    ids = {q["id"] for u in range(200) for q in daily.quests_for(u, "2026-12-01")}
    assert {"play2", "play3", "win1", "human1"} <= ids and any(i.startswith("game_") for i in ids)

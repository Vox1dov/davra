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
        assert s["streak"] == 0 and s["coins"] == 145 and s["best_streak"] == 3
        r = await daily.claim_bonus(uid, "2026-12-05")
        assert r == {"amount": 10, "streak": 1}
        assert (await daily.state(uid, "2026-12-05"))["coins"] == 155
        # 7-kundan keyin mukofot 50 da qoladi
        for i in range(6, 16):
            r = await daily.claim_bonus(uid, f"2026-12-{i:02d}")
        assert r == {"amount": 50, "streak": 11}
    asyncio.run(go())


def test_concurrent_claim_once(tmpdb):
    async def go():
        res = await asyncio.gather(*[daily.claim_bonus(7, "2026-12-01") for _ in range(5)], return_exceptions=True)
        assert sum(1 for r in res if isinstance(r, dict)) == 1
        assert (await daily.state(7, "2026-12-01"))["coins"] == 110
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
        assert s["coins"] == 100 + win["reward"] and next(q for q in s["quests"] if q["id"] == "win1")["claimed"]
        play = s["quests"][0]
        assert play["progress"] == 2
    asyncio.run(go())


def test_quest_variety():
    ids = {q["id"] for u in range(200) for q in daily.quests_for(u, "2026-12-01")}
    assert {"play2", "play3", "win1", "human1"} <= ids and any(i.startswith("game_") for i in ids)


def test_wheel_once_and_again_after_quests(tmpdb):
    async def go():
        assert sum(daily.ODDS) == 100 and len(daily.ODDS) == len(daily.WHEEL)
        await db.upsert_user(5, "A")
        assert (await daily.state(5))["spins"] == 1
        res = await asyncio.gather(*[daily.spin(5) for _ in range(4)], return_exceptions=True)
        won = [r for r in res if isinstance(r, dict)]
        assert len(won) == 1 and daily.WHEEL[won[0]["i"]] == won[0]["amount"]
        s = await daily.state(5)
        assert s["spins"] == 0 and s["coins"] == 100 + won[0]["amount"]
        for g in daily.GAMES:  # hamma vazifa bajarildi
            if g in daily.SOLO:
                await db.solo_bal(g, 5, False, "medium", "B", "win")
            else:
                await db.save_game(g, "R", False, 9, [{"user_id": 5, "name": "A", "result": "win"}])
        assert (await daily.state(5))["spins"] == 1
        await daily.spin(5)
        with pytest.raises(daily.DailyError):
            await daily.spin(5)
        assert (await daily.state(5))["spins"] == 0
    asyncio.run(go())


def test_auto_rewards_once(tmpdb):
    async def go():
        for u in (1, 2, 3):
            await db.upsert_user(u, f"U{u}")
        key = (await daily.state(1))["ref"]
        assert await daily.by_ref(key) == 1 and await daily.by_ref("") is None
        await db.set_inviter(2, 1)
        await db.set_inviter(2, 3)  # birinchisi qoladi
        await db.set_inviter(1, 1)  # o'zini o'zi emas
        assert (await daily.state(1))["got"] == 0  # do'st hali o'ynamagan
        await db.solo_bal("minora", 2, True, "easy", "Bobo", "loss")
        assert (await daily.state(1))["got"] == 50 and (await daily.state(1))["got"] == 0 and (await daily.state(3))["got"] == 0
        for i in range(7):  # online yutuq: kuniga 5 marta
            await db.save_game("chess", f"O{i}", False, 9, [{"user_id": 1, "name": "A", "result": "win"}, {"user_id": 3, "name": "B", "result": "loss"}], online=True)
        await db.save_game("chess", "S", False, 1, [{"user_id": 3, "name": "B", "result": "win"}], online=True)  # juda qisqa
        s = await daily.state(1)
        assert s["got"] == 50 and s["extra"]["online_n"] == 5 and s["coins"] == 200
        assert (await daily.state(3))["got"] == 0
        async with db._connect() as c:
            await c.execute("INSERT INTO jumboq_users (user_id, n, solved) VALUES (3, 1, 1), (3, 2, 0)")
            await c.commit()
        assert (await daily.state(3))["got"] == 5 and (await daily.state(3))["got"] == 0
    asyncio.run(go())


def test_top_by_coins(tmpdb):
    async def go():
        for u in (1, 2, 3):
            await db.upsert_user(u, f"U{u}")
            await daily.state(u)
        assert await daily.top(1) == {"rows": [], "me": {"bal": 100, "place": None}}
        await daily.claim_bonus(2, "2026-12-01")
        await daily.claim_bonus(3, "2026-12-01")
        await daily.claim_bonus(3, "2026-12-02")
        r = await daily.top(2)
        assert [(x["name"], x["bal"], x["me"]) for x in r["rows"]] == [("U3", 125, False), ("U2", 110, True)]
        assert r["me"] == {"bal": 110, "place": 2}
    asyncio.run(go())


def test_everybody_starts_equal(tmpdb):
    async def go():
        async with db._connect() as c:  # yangilanishdan oldingi baza
            await c.execute("INSERT INTO wallet (user_id, coins) VALUES (1, 75)")
            await c.execute("INSERT INTO jumboq_users (user_id, n, solved) VALUES (1, 3, 1)")
            await c.execute("DROP TABLE wallet_old")
            await c.execute("PRAGMA user_version = 1")
            await c.commit()
        await db.init()
        s = await daily.state(1)
        assert s["coins"] == 100 and s["got"] == 0
        async with db._connect() as c:
            assert await (await c.execute("SELECT coins FROM wallet_old WHERE user_id = 1")).fetchone() == (75,)
        await daily.claim_bonus(1)
        await db.init()  # keyingi yonishda qayta nollanmaydi
        assert (await daily.state(1))["coins"] == 110
    asyncio.run(go())


def test_invite_link_gives_inviter(tmpdb, monkeypatch):
    from app import api

    async def go():
        monkeypatch.setattr(api, "_seen", {})
        await db.upsert_user(1, "Egasi")
        key = (await daily.state(1))["ref"]
        for uid, start in ((11, f"ref_{key}"), (12, "ref_yoq"), (1, f"ref_{key}")):
            monkeypatch.setattr(api, "validate_init_data", lambda _, u=uid, s=start: {"id": u, "first_name": "Y", "_start": s})
            await api.current_user("x")
        assert (await db.get_user(11))["inviter"] == 1 and (await db.get_user(11))["source"] == "invite"
        assert (await db.get_user(12))["inviter"] is None and (await db.get_user(1))["inviter"] is None
    asyncio.run(go())

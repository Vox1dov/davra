"""Online raqiblar: ro'yxat, chaqiruv, o'yin, bal va tarix."""
import asyncio

import pytest

from app import api, bal, config, db, duel, online
from app.rooms import RoomError, RoomManager

A, B, C = ({"id": i, "first_name": n} for i, n in ((1, "Ali"), (2, "Vali"), (3, "Guli")))


@pytest.fixture
def go(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_PATH", str(tmp_path / "t.db"))
    monkeypatch.setattr(online, "duels", duel.Duels())

    def run(test):
        async def main():
            await db.init()
            for u in (A, B, C):
                await db.upsert_user(u["id"], u["first_name"], "", "", "")
            m = RoomManager()
            await test(online.Online(m), m)
        asyncio.run(main())
    return run


async def pair(o, game, a=A, b=B):
    """a chaqiradi, b qabul qiladi; ikkalasining go javobi."""
    await o.poll(b, [game])
    row = next(r for r in (await o.poll(a, [game]))["rows"] if r["name"] == b["first_name"])
    await o.invite(a["id"], row["key"], game)
    inv = (await o.poll(b, [game]))["invite"]
    assert inv["name"] == a["first_name"] and inv["game"] == game
    gb = (await o.answer(b["id"], inv["id"], True))["go"]
    ga = (await o.poll(a, [game]))["go"]
    o.all[a["id"]].go_at -= online.GO_KEEP
    assert (await o.poll(a, [game]))["go"] is None
    return ga, gb


def test_rows_only_common_games(go):
    async def t(o, m):
        assert (await o.poll(A, ["shashka", "chess", "yoq"]))["rows"] == []
        await o.poll(C, ["narda"])
        r = await o.poll(B, ["chess", "narda", "pool"])
        assert [(x["name"], [g["g"] for g in x["games"]]) for x in r["rows"]] == [("Ali", ["chess"]), ("Guli", ["narda"])]
        assert "id" not in r["rows"][0] and r["rows"][0]["games"][0]["bal"] == 100
        with pytest.raises(RoomError):
            await o.poll(A, ["yoq"])
        o.stop(1)
        assert (await o.poll(B, ["chess"]))["count"] == 0
    go(t)


def test_gone_after_silence(go, monkeypatch):
    async def t(o, m):
        await o.poll(A, ["chess"])
        o.all[1].seen -= online.GONE - 5
        assert (await o.poll(B, ["chess"]))["count"] == 1  # qisqa uzilish
        o.all[1].seen -= 6
        assert (await o.poll(B, ["chess"]))["count"] == 0
    go(t)


@pytest.mark.parametrize("game", bal.GAMES)
def test_every_game_starts(go, game):
    async def t(o, m):
        ga, gb = await pair(o, game)
        if game in online.SOLO:
            assert ga == gb and len(online.duels.get(ga["duel"]).players) == 2 and online.duels.get(ga["duel"]).stranger
        else:
            assert ga["room"]["code"] == gb["room"]["code"] and ga["room"]["status"] == "playing" and ga["room"]["stranger"]
            assert ga["room"]["state"] and {p["name"] for p in ga["room"]["players"]} == {"Ali", "Vali"}
        # ikkalasi ham band: uchinchi odam ko'rmaydi
        assert (await o.poll(C, [game]))["count"] == 0
        assert (await o.poll(A, [game]))["busy"]
    go(t)


@pytest.mark.parametrize("game", ["shashka", "bura", "narda"])
def test_points_and_history(go, game):
    async def t(o, m):
        ga, _ = await pair(o, game)
        await m.resign(ga["room"]["code"], 1)
        room = m.get(ga["room"]["code"])
        o.all[1].go_at += online.GO_KEEP
        assert (await o.poll(A, [game]))["go"] is None  # tugagan o'yin qayta ochilmaydi
        assert {p["user_id"]: p["bal"]["d"] for p in room.result["players"]} == {1: -7, 2: 7}
        h = await db.bal_history(game, 2)
        assert h["groups"]["online"] == {"win": 1, "loss": 0, "draw": 0, "bal": 7} and h["groups"]["friend"]["win"] == 0
        assert h["last"][0]["online"] and h["last"][0]["name"] == "Ali" and not h["last"][0]["bot"]
        r = await o.poll(C, [game])  # o'yin tugadi: yana ro'yxatda
        assert r["count"] == 2
        if not room.flex:  # revansh ham online hisoblanadi
            for u in (1, 2):
                await m.rematch(room.code, u, "offer")
            assert m.get(room.next_code).stranger
    go(t)


def test_solo_points(go):
    async def t(o, m):
        ga, _ = await pair(o, "minora")
        d = online.duels.get(ga["duel"])
        d.state, d.win = "end", 1
        await api._duel_end(d)
        h = await db.bal_history("minora", 1)
        assert h["groups"]["online"]["bal"] == 7 and h["last"][0]["online"] and h["last"][0]["name"] == "Vali"
    go(t)


def test_refuse_expire_and_cross(go):
    async def t(o, m):
        await o.poll(B, ["chess"])
        await o.poll(C, ["chess"])
        rows = {r["name"]: r["key"] for r in (await o.poll(A, ["chess"]))["rows"]}
        await o.invite(1, rows["Vali"], "chess")
        assert (await o.poll(A, ["chess"]))["sent"]["key"] == rows["Vali"]
        with pytest.raises(RoomError):
            await o.invite(3, rows["Vali"], "chess")  # uni boshqa odam chaqiryapti
        inv = (await o.poll(B, ["chess"]))["invite"]
        with pytest.raises(RoomError):
            await o.answer(3, inv["id"], True)  # birovning taklifi
        await o.answer(2, inv["id"], False)
        assert (await o.poll(A, ["chess"]))["news"] == {"status": "no", "name": "Vali"}
        with pytest.raises(RoomError):
            await o.invite(1, rows["Vali"], "chess")  # rad etganni darrov qayta bezovta qilmaydi
        await o.invite(1, rows["Guli"], "chess")
        next(iter(o.invites.values())).at -= online.INVITE + 1
        assert (await o.poll(C, ["chess"]))["invite"] is None
        assert (await o.poll(A, ["chess"]))["news"]["status"] == "silent"
        # ikkalasi bir-birini chaqirsa, darrov boshlanadi
        await o.invite(1, rows["Guli"], "chess")
        me = next(r["key"] for r in (await o.poll(C, ["chess"]))["rows"] if r["name"] == "Ali")
        assert (await o.invite(3, me, "chess"))["go"]["room"]["status"] == "playing"
    go(t)


def test_no_game_with_someone_who_left(go):
    async def t(o, m):
        await o.poll(B, ["chess"])
        key = (await o.poll(A, ["chess"]))["rows"][0]["key"]
        await o.invite(1, key, "chess")
        o.all[1].seen -= online.FRESH + 1
        inv = (await o.poll(B, ["chess"]))["invite"]
        with pytest.raises(RoomError):
            await o.answer(2, inv["id"], True)
        assert not m.rooms
    go(t)


def test_bot_game_closed_without_points(go):
    async def t(o, m):
        bot = await m.create(B, "chess", True, "hard")
        away = await m.create(B, "narda", True, "hard")
        bot.sockets[2] = {object()}
        await pair(o, "shashka")
        assert bot.code not in m.rooms and away.code in m.rooms
        assert (await db.bal_history("chess", 2))["last"] == []
    go(t)


def test_old_games_table_gets_column(go):
    async def t(o, m):
        async with db._connect() as c:
            await c.execute("ALTER TABLE games DROP COLUMN online")
            await c.commit()
        await db.init()
        await db.save_game("chess", "R", False, 9, [{"user_id": 1, "name": "Ali", "result": "win"}], online=True)
        assert (await db.bal_history("chess", 1))["groups"]["online"]["win"] == 1
    go(t)

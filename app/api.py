"""Mini App uchun REST API va WebSocket."""
from __future__ import annotations

import asyncio
import logging
import time
from collections import defaultdict, deque
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field
from starlette.websockets import WebSocketDisconnected

from . import bot as botmod
from . import bal, daily, db, jumboq
from .auth import validate_init_data
from .duel import DuelError, duels
from .matchmaking import Matchmaker
from .online import Online
from .rooms import FRIENDS, RoomError, manager

matcher = Matchmaker(manager)
online = Online(manager)

router = APIRouter(prefix="/api")
log = logging.getLogger("davra.api")

# foydalanuvchi ma'lumotini har so'rovda bazaga yozmaslik uchun (10 daqiqa)
_seen: dict[int, tuple[float, tuple]] = {}
_active: dict[int, str] = {}  # foydalanuvchi -> bugungi faollik yozilgan sana
# oddiy tezlik cheklovi: kalit -> oxirgi so'rovlar vaqti
_hits: dict[str, deque] = defaultdict(deque)


def rate_ok(key: str, limit: int, per: float) -> bool:
    now = time.monotonic()
    q = _hits[key]
    while q and now - q[0] > per:
        q.popleft()
    if len(q) >= limit:
        return False
    q.append(now)
    if len(_hits) > 20000:  # xotira o'smasin
        for k in [k for k, v in _hits.items() if not v or now - v[-1] > 120][:10000]:
            _hits.pop(k, None)
    return True


async def current_user(x_init_data: str = Header(default="")) -> dict:
    user = validate_init_data(x_init_data)
    if not user:
        raise HTTPException(401, "Telegram orqali oching")
    if not rate_ok(f"u{user['id']}", 120, 60):
        raise HTTPException(429, "Juda ko'p so'rov. Biroz kuting")
    manager.here(user["id"])  # ilovada: xonalar avtomatik yopilmaydi
    today = db.day_str()
    if _active.get(user["id"]) != today:  # kunlik faollik (DAU/retention) - kuniga bir marta yoziladi
        _active[user["id"]] = today
        await db.mark_active(user["id"], today)
    sig = (user.get("first_name", ""), user.get("last_name", ""), user.get("username", ""), user.get("photo_url", ""))
    cached = _seen.get(user["id"])
    if cached and cached[1] == sig and time.monotonic() - cached[0] < 600:
        matcher.touch(user["id"])
        return user
    existing = await db.get_user(user["id"])
    lang = existing["lang"] if existing else ("ru" if str(user.get("language_code", "")).startswith("ru") else "uz")
    await db.upsert_user(user["id"], user.get("first_name", ""), user.get("last_name", ""),
                         user.get("username", ""), user.get("photo_url", ""), lang=lang)
    if not existing:
        src = db.clean_source(user.get("_start", ""))
        if src:
            await db.set_source(user["id"], src)
            await db.set_inviter(user["id"], await botmod.inviter_of(user["_start"]))
    _seen[user["id"]] = (time.monotonic(), sig)
    matcher.touch(user["id"])
    return user



def room_error(e: RoomError):
    raise HTTPException(400, str(e))


class SettingsIn(BaseModel):
    lang: str | None = None
    notify: bool | None = None


class RoomIn(BaseModel):
    game: str = "shashka"
    vs_bot: bool = False
    level: str = "medium"
    visibility: str = "private"
    fmt: str = "1v1"
    rules: dict | None = None
    rid: str = Field(default="", max_length=40)  # takror so'rov belgisi: javob yo'lda yo'qolsa, ikkinchi xona ochilmaydi


_made: dict[tuple[int, str], tuple[float, asyncio.Task]] = {}


@router.get("/me")
async def me(user: dict = Depends(current_user)):
    row = await db.get_user(user["id"])
    return {
        "user": row,
        "record": await db.user_record(user["id"]),
        "coins": await daily.coins(user["id"]),
        "bot_username": botmod.BOT_USERNAME,
        "fresh": not await db.has_played(user["id"]),  # birorta o'yinni tugatmagan: bosh sahifada "birinchi o'yin" taklifi
    }


@router.post("/me/settings")
async def save_settings(body: SettingsIn, user: dict = Depends(current_user)):
    fields = {}
    if body.lang in ("uz", "ru"):
        fields["lang"] = body.lang
    if body.notify is not None:
        fields["notify"] = int(body.notify)
    await db.update_user(user["id"], **fields)
    return await db.get_user(user["id"])


@router.get("/stats")
async def stats(user: dict = Depends(current_user)):
    return await db.user_stats(user["id"])


def _bal_game(game: str) -> str:
    if game not in bal.GAMES:
        raise HTTPException(404, "Bunday o'yin yo'q")
    return game


@router.get("/bal/{game}/top")
async def bal_top(game: str, full: bool = False, user: dict = Depends(current_user)):
    return await db.bal_top(_bal_game(game), user["id"], 100 if full else 5)


@router.get("/bal/{game}/history")
async def bal_history(game: str, user: dict = Depends(current_user)):
    """Faqat o'zining tarixi: boshqalarniki ko'rsatilmaydi (foydalanuvchi qarori)."""
    return await db.bal_history(_bal_game(game), user["id"])


# ---------- Quvlashmachoq (bot bilan) ----------
class QochdiIn(BaseModel):
    level: int = Field(ge=0, le=2)
    wins: int = Field(ge=0, le=2)  # yutilgan raundlar
    left: bool = False  # o'yinni tashlab chiqdi: yutqazgan hisoblanadi


@router.post("/qochdi/finish")
async def qochdi_finish(body: QochdiIn, user: dict = Depends(current_user)):
    out = await db.qochdi_save(user["id"], body.wins == 2 and not body.left)
    if rate_ok(f"qd{user['id']}", 8, 60):  # soxta natijaga qarshi: ikki raund bundan tez tugamaydi
        res = "loss" if body.left else ("loss", "draw", "win")[body.wins]
        out["bal"] = await db.solo_bal("qochdi", user["id"], True, bal.LEVELS[body.level], "Bot", res, body.left)
    return out


# ---------- Shashka jumboqlari ----------
class JumboqIn(BaseModel):
    n: int = Field(ge=1, le=9999)
    solved: bool = False


async def _jumboqs() -> list[dict]:
    """Eng yangisi (raqami kattasi) birinchi."""
    return sorted(jumboq.base() + await db.jumboq_added(), key=lambda p: -p["n"])


@router.get("/jumboq")
async def jumboq_list(user: dict = Depends(current_user)):
    ps = await _jumboqs()
    return {"list": ps, "fresh": jumboq.fresh(ps, time.time()), "solved": await db.jumboq_solved(user["id"])}


@router.post("/jumboq/mark")
async def jumboq_mark(body: JumboqIn, user: dict = Depends(current_user)):
    p = next((p for p in await _jumboqs() if p["n"] == body.n), None)
    if not p:
        raise HTTPException(404, "Bunday jumboq yo'q")
    await db.jumboq_mark(user["id"], body.n, body.solved, p.get("bal", 1))
    return {"solved": await db.jumboq_solved(user["id"])}


# ---------- Do'st bilan jonli bahs (app/duel.py) ----------
class DuelIn(BaseModel):
    game: str = "minora"
    lv: int = Field(default=1, ge=0, le=2)


@router.post("/duel")
async def duel_create(body: DuelIn, user: dict = Depends(current_user)):
    if not rate_ok(f"duel{user['id']}", 12, 60):
        raise HTTPException(429, "Juda tez. Biroz kuting")
    try:
        return {"code": duels.create(user, body.game, body.lv).code}
    except DuelError as e:
        raise HTTPException(400, str(e))


@router.get("/duel/{code}")
async def duel_info(code: str, user: dict = Depends(current_user)):
    """Havola qaysi o'yinga olib borishi va o'yin hali tirikmi."""
    try:
        d = duels.get(code)
    except DuelError as e:
        raise HTTPException(404, str(e))
    return {"code": d.code, "game": d.game, "state": d.state, "mine": d.player(user["id"]) is not None}


async def _duel_end(d):
    if d.game == "qochdi":
        for p in d.players:
            await db.qochdi_save(p.uid, d.win == p.uid)
    for p in d.players if d.game == "minora" else ():
        r = p.result()
        if r["n"]:
            await db.minora_save(p.uid, r["n"], r["ball"])
    # o'yin bali: natija oynasida ko'rinishi uchun holat yana yuboriladi
    d.bal = {p.uid: await db.solo_bal(d.game, p.uid, False, "online" if d.stranger else bal.LEVELS[d.lv], d.other(p).name,
                                      "win" if d.win == p.uid else "loss" if d.win else "draw", p.left) for p in d.players}
    for uid, b in d.bal.items():  # o'rinlar ikkalasining bali yozilgach aniq bo'ladi
        b.update((await db.bal_top(d.game, uid, 0))["me"])
    await duels.sync(d)


duels.on_end = _duel_end


# ---------- Minora (yakka o'yin) ----------
_minora: dict[int, float] = {}  # o'yinchi -> o'yin boshlangan vaqt (soxta natijaga qarshi)
MINORA_FLOOR_SEC = 0.45  # qavat tushishining o'zi shuncha vaqt oladi, bundan tez qurib bo'lmaydi


MINORA_BOBO = (6, 9, 12)  # Bobo minorasining eng pasti (webapp/minora.js): bundan past qurib yutib bo'lmaydi


class MinoraIn(BaseModel):
    floors: int = Field(ge=0, le=2000)
    score: int = Field(ge=0, le=10_000_000)
    people: int = Field(default=0, ge=0, le=100_000)
    lv: int = Field(default=1, ge=0, le=2)
    res: Literal["win", "loss", "draw"] | None = None  # Bobo bilan bahs natijasi
    left: bool = False


@router.post("/minora/start")
async def minora_start(user: dict = Depends(current_user)):
    now = time.monotonic()
    for k in [k for k, v in _minora.items() if now - v > 7200]:
        del _minora[k]
    _minora[user["id"]] = now
    return await db.minora_top(user["id"])


@router.post("/minora/finish")
async def minora_finish(body: MinoraIn, user: dict = Depends(current_user)):
    began = _minora.pop(user["id"], None)
    changed = None
    if began is not None and time.monotonic() - began >= body.floors * MINORA_FLOOR_SEC:
        await db.minora_save(user["id"], body.floors, body.score)
        if body.res and (body.res == "loss" or body.floors >= MINORA_BOBO[body.lv]):
            changed = await db.solo_bal("minora", user["id"], True, bal.LEVELS[body.lv], "Bobo", body.res, body.left)
    top = await db.minora_top(user["id"])
    return {**top, "bal": changed} if changed else top


@router.get("/daily")
async def daily_state(user: dict = Depends(current_user)):
    return await daily.state(user["id"])


@router.post("/daily/claim")
async def daily_claim(user: dict = Depends(current_user)):
    try:
        res = await daily.claim_bonus(user["id"])
    except daily.DailyError as e:
        raise HTTPException(400, str(e))
    return {**res, "state": await daily.state(user["id"])}


@router.post("/daily/spin")
async def daily_spin(user: dict = Depends(current_user)):
    try:
        res = await daily.spin(user["id"])
    except daily.DailyError as e:
        raise HTTPException(400, str(e))
    return {**res, "state": await daily.state(user["id"])}


@router.get("/coins/top")
async def coins_top(user: dict = Depends(current_user)):
    return await daily.top(user["id"])


@router.post("/daily/quest/{quest_id}")
async def daily_quest(quest_id: str, user: dict = Depends(current_user)):
    try:
        res = await daily.claim_quest(user["id"], quest_id[:32])
    except daily.DailyError as e:
        raise HTTPException(400, str(e))
    return {**res, "state": await daily.state(user["id"])}


@router.post("/rooms")
async def create_room(body: RoomIn, user: dict = Depends(current_user)):
    key, now = (user["id"], body.rid), time.monotonic()
    for k in [k for k, v in _made.items() if now - v[0] > 120]:
        del _made[k]
    old = _made.get(key) if body.rid else None
    if not old and not rate_ok(f"create{user['id']}", 12, 60):
        raise HTTPException(429, "Juda ko'p xona yaratildi. Bir daqiqa kuting")
    try:
        # ko'pi bilan 4 kishi: eski ilovadan kelgan 5-6 kishilik so'rov ham do'stlar xonasi bo'ladi
        fmt = FRIENDS if body.fmt in ("222", "5p", "6p") else body.fmt
        task = old[1] if old else asyncio.ensure_future(
            manager.create(user, body.game, body.vs_bot, body.level, body.visibility, fmt, body.rules))
        if body.rid:
            _made[key] = (now, task)
        room = await asyncio.shield(task)
    except RoomError as e:
        room_error(e)
    return room.to_json(user["id"])


class QuickIn(BaseModel):
    game: str = "durak"
    time: str | None = None


@router.get("/lobby")
async def lobby(user: dict = Depends(current_user)):
    return matcher.lobby()


@router.post("/quick")
async def quick_search(body: QuickIn, user: dict = Depends(current_user)):
    if not rate_ok(f"quick{user['id']}", 20, 60):
        raise HTTPException(429, "Juda tez. Biroz kuting")
    try:
        return await matcher.search(user, body.game, {"time": body.time})
    except RoomError as e:
        room_error(e)


@router.get("/quick")
async def quick_poll(user: dict = Depends(current_user)):
    return await matcher.poll(user["id"])


@router.delete("/quick")
async def quick_cancel(user: dict = Depends(current_user)):
    return await matcher.cancel(user["id"])


# ---------- Online raqiblar (app/online.py) ----------
class OnlineIn(BaseModel):
    games: list[str] = Field(max_length=20)


class InviteIn(BaseModel):
    key: str = Field(max_length=32)
    game: str = Field(max_length=16)


class AnswerIn(BaseModel):
    id: str = Field(max_length=32)
    ok: bool


@router.post("/online")
async def online_poll(body: OnlineIn, user: dict = Depends(current_user)):
    try:
        return await online.poll(user, body.games)
    except RoomError as e:
        room_error(e)


@router.delete("/online")
async def online_stop(user: dict = Depends(current_user)):
    online.stop(user["id"])
    return {"ok": True}


@router.post("/online/invite")
async def online_invite(body: InviteIn, user: dict = Depends(current_user)):
    if not rate_ok(f"inv{user['id']}", 12, 60):
        raise HTTPException(429, "Juda tez. Biroz kuting")
    try:
        return await online.invite(user["id"], body.key, body.game)
    except RoomError as e:
        room_error(e)


@router.post("/online/answer")
async def online_answer(body: AnswerIn, user: dict = Depends(current_user)):
    try:
        return await online.answer(user["id"], body.id, body.ok)
    except RoomError as e:
        room_error(e)


@router.post("/here")
async def here(user: dict = Depends(current_user)):
    """Ilova ochiq ekanini bildiruvchi signal (har 30 soniyada)."""
    return {"ok": True}


@router.get("/rooms/open")
async def open_rooms(user: dict = Depends(current_user)):
    return [r.summary(user["id"]) for r in manager.open_rooms()]


@router.get("/rooms/mine")
async def my_rooms(user: dict = Depends(current_user)):
    return [r.summary(user["id"]) for r in manager.user_rooms(user["id"])]


@router.post("/rooms/{code}/join")
async def join_room(code: str, user: dict = Depends(current_user)):
    try:
        room = await manager.join(code, user)
    except RoomError as e:
        room_error(e)
    return room.to_json(user["id"])


@router.delete("/rooms/{code}")
async def hide_room(code: str, leave: int = 0, user: dict = Depends(current_user)):
    try:
        if leave:
            await manager.leave(code, user["id"])
        else:
            manager.hide(code, user["id"])
    except RoomError as e:
        room_error(e)
    return {"ok": True}


ws_router = APIRouter()
HELLO_TIMEOUT = 10  # soniya: ulanib, o'zini tanitmagan socket osilib qolmasin


@ws_router.websocket("/ws/duel/{code}")
async def duel_socket(ws: WebSocket, code: str):
    await ws.accept()
    try:
        hello = await asyncio.wait_for(ws.receive_json(), HELLO_TIMEOUT)
        user = validate_init_data(str(hello.get("init_data", "")))
    except Exception:
        user, hello = None, {}
    d = p = None
    try:
        if not user:
            await ws.close(code=4401)
            return
        try:
            d, p = duels.enter(code, user)
        except DuelError as e:
            await ws.send_json({"type": "error", "message": str(e)})
            await ws.close(code=4404)
            return
        await duels.connect(d, p, ws, str(hello.get("look", "")), hello.get("shown") is not False)
        while True:
            try:
                msg = await ws.receive_json()
            except ValueError:
                await ws.close(code=1003)
                break
            if isinstance(msg, dict) and rate_ok(f"dw{user['id']}", 90, 5):
                manager.here(user["id"])
                await duels.message(d, p, msg)
    except (WebSocketDisconnect, WebSocketDisconnected, RuntimeError):  # mijoz ketgan yoki ulanish boshqa oynaga o'tgan
        pass
    except Exception:
        log.exception("Duel WebSocket xatosi (%s)", code)
    finally:
        if p:
            await duels.drop(d, p, ws)


@ws_router.websocket("/ws/{code}")
async def room_socket(ws: WebSocket, code: str):
    await ws.accept()
    # initData birinchi xabarda keladi (URL'da qolib ketmasligi uchun)
    try:
        hello = await asyncio.wait_for(ws.receive_json(), HELLO_TIMEOUT)
    except Exception:  # vaqt o'tdi, buzilgan JSON yoki uzilish
        try:
            await ws.close(code=4400)
        except Exception:
            pass
        return
    if not isinstance(hello, dict):
        await ws.close(code=4400)
        return
    user = validate_init_data(str(hello.get("init_data", "")))
    if not user:
        await ws.send_json({"type": "error", "message": "auth"})
        await ws.close(code=4401)
        return
    try:
        room = manager.get(code)
    except RoomError as e:
        await ws.send_json({"type": "error", "message": str(e)})
        await ws.close(code=4404)
        return
    uid = user["id"]
    if room.flex and not room.player(uid) and not room.watcher(uid):
        try:  # kutish paytida uzilib qolgan bo'lsa, yana xonaga kiradi (joy bo'lsa)
            await manager.join(code, user)
        except RoomError:
            pass
    if not room.player(uid) and not room.watcher(uid):  # faqat xona a'zolari ulana oladi
        await ws.send_json({"type": "error", "message": "Siz bu xonada emassiz"})
        await ws.close(code=4403)
        return
    matcher.touch(uid)
    await manager.connect(room, uid, ws)
    try:
        while True:
            try:
                msg = await ws.receive_json()
            except ValueError:  # buzilgan JSON: faqat shu ulanish yopiladi, log to'lmaydi
                await ws.close(code=1003)
                break
            if not isinstance(msg, dict):
                continue
            kind = msg.get("type")
            if kind == "aim":  # nishon harakati: alohida cheklov, umumiy limitga kirmaydi
                manager.touch(room)
                if rate_ok(f"aim{uid}", 16, 4):
                    await manager.pool_aim(room, uid, msg)
                continue
            if not rate_ok(f"ws{uid}", 40, 5):
                await ws.send_json({"type": "error", "message": "Juda tez. Biroz kuting"})
                continue
            if kind not in ("ping", "react"):
                manager.touch(room)  # bot xonasi faolligi
            try:
                if kind == "move":
                    await manager.move(room.code, uid, msg.get("path") or [])
                elif kind == "card":
                    await manager.card_action(room.code, uid, msg.get("kind", ""), msg.get("cards") or [],
                                              msg.get("suit"), msg.get("target"))
                elif kind == "chess":
                    await manager.chess_move(room.code, uid, str(msg.get("move", "")))
                elif kind == "draw":
                    await manager.chess_draw(room.code, uid, str(msg.get("action", "")))
                elif kind == "resign":
                    await manager.resign(room.code, uid)
                elif kind == "start":
                    await manager.start(room.code, uid)
                elif kind == "back":
                    await manager.take_back(room, uid)
                elif kind == "kick":
                    target = msg.get("user_id")
                    await manager.kick_bot(room.code, uid, target if isinstance(target, int) else 0)
                elif kind == "settings":
                    await manager.shashka_settings(room.code, uid, msg.get("rules") or {})
                elif kind == "rematch":
                    await manager.rematch(room.code, uid, str(msg.get("action", "")))
                elif kind == "pool":
                    await manager.pool_action(room.code, uid, msg.get("shot") or {})
                elif kind == "sea":
                    act = str(msg.get("act", ""))
                    await manager.sea_action(room.code, uid, act, msg.get("ships" if act == "place" else "cell"))
                elif kind == "narda":
                    await manager.narda_action(room.code, uid, str(msg.get("act", "")), msg.get("step"), msg.get("mc"))
                elif kind == "react":
                    if rate_ok(f"react{uid}", 3, 4):
                        await manager.react(room, uid, str(msg.get("emoji", "")))
                elif kind == "ping":
                    await ws.send_json({"type": "pong"})
            except RoomError as e:
                await ws.send_json({"type": "error", "message": str(e)})
                await ws.send_json({"type": "room", "room": room.to_json(uid)})
    except (WebSocketDisconnect, WebSocketDisconnected):  # mijoz ketgan: oddiy holat, xato emas
        pass
    except Exception:
        log.exception("WebSocket xatosi (xona %s, foydalanuvchi %s)", code, uid)
    finally:
        await manager.disconnect(room, uid, ws)

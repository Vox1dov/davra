"""O'yin xonalari: yaratish, qo'shilish, yurishlar va real vaqtli yangilanishlar."""
from __future__ import annotations

import asyncio
import os
import math
import copy
import logging
import pickle
import random
import secrets
import string
import time
from dataclasses import dataclass, field
from typing import Awaitable, Callable

from fastapi import WebSocket

from . import bura, checkers, chess, db, domino, durak, k108, pool

CARD_GAMES = {"bura": bura, "k108": k108, "durak": durak, "domino": domino, "pool": pool}

log = logging.getLogger("davra.rooms")

CODE_ALPHABET = "".join(ch for ch in string.ascii_uppercase + string.digits if ch not in "O0I1")
BOT_NAMES = ["Botir", "Malika", "Bekzod", "Iroda", "Sardor", "Nodira", "Jasur", "Dilnoza", "Otabek", "Shahlo"]
LEVELS = ("easy", "medium", "hard")
ELO_K = 32
REACTIONS = ("👍", "😂", "😮", "😡", "🔥", "👏", "🤝", "😢")

# Navbat uchun vaqt (soniya). Vaqt tugasa harakat avtomatik qilinadi,
# ketma-ket AFK_LIMIT marta tugasa o'yinchi mag'lub bo'ladi. Bot bilan o'yinda taymer yo'q.
# Xonani avtomatik yopish (natija yozilmaydi). O'yinchi ilovada bo'lsa (boshqa o'yinda yoki
# harakatsiz bo'lsa ham) xona saqlanadi. Ilovadan butunlay chiqib ketilsa:
#   bot bilan xona - BOT_AWAY soniyadan keyin, do'st bilan xona - FRIEND_AWAY soniyadan keyin
#   (do'st bilan xonada ikkala o'yinchi ham ilovada bo'lmasa).
BOT_AWAY = int(os.getenv("BOT_AWAY", "600"))
FRIEND_AWAY = int(os.getenv("FRIEND_AWAY", "1200"))
HERE_TTL = 90        # ilova har 30 soniyada "shu yerdaman" yuboradi; 90 soniya jim bo'lsa - chiqib ketgan
FINISHED_KEEP = 60   # tugagan xona natija ekrani yopilgach shuncha soniyada o'chadi
# shashka: o'yin paytida o'yindan chiqib, shuncha soniyada qaytmagan o'yinchi yutqazadi
LEAVE_LIMIT = int(os.getenv("LEAVE_LIMIT", "60"))
# do'st bilan shashka xonasi o'yindan keyin saqlanadi: ikkala o'yinchi xonadan tashqarida shuncha soniya bo'lsa o'chadi.
# Shu vaqt ichida ikkalasi xonaga qaytib kirsa, ranglar almashib yangi o'yin o'zi boshlanadi.
REJOIN_KEEP = int(os.getenv("REJOIN_KEEP", "600"))
STEP_OUT = 10  # xonadan shuncha soniyadan ko'p tashqarida bo'lsa "chiqib ketgan" (qisqa uzilish hisobga olinmaydi)

TURN_LIMIT = {"shashka": 120, "chess": 180, "bura": 45, "k108": 40, "durak": 40, "domino": 40, "pool": 45}
AFK_LIMIT = {"shashka": 2, "chess": 2, "bura": 2, "k108": 2, "durak": 2, "domino": 2, "pool": 2}

# main.py tomonidan o'rnatiladi: (user_id, room_code, game) -> navbat xabari
Notifier = Callable[[int, str, str], Awaitable[None]]
Announcer = Callable[["Room"], Awaitable[None]]


@dataclass
class Player:
    user_id: int | None
    name: str
    color: str
    photo_url: str = ""
    is_bot: bool = False
    seat: int = -1  # karta o'yinlarida o'rindiq raqami

    def to_json(self) -> dict:
        return {"user_id": self.user_id, "name": self.name, "color": self.color,
                "photo_url": self.photo_url, "is_bot": self.is_bot, "seat": self.seat}


@dataclass
class Room:
    code: str
    game_type: str
    owner_id: int
    owner_name: str
    vs_bot: bool
    level: str
    visibility: str  # 'private' | 'open'
    fmt: str = "1v1"
    rules: dict = field(default_factory=dict)
    created_at: float = field(default_factory=time.time)
    players: list[Player] = field(default_factory=list)
    game: checkers.Game | chess.Game | bura.Game | k108.Game | None = None
    clock_task: asyncio.Task | None = None
    status: str = "waiting"  # waiting | playing | finished
    finished_at: float | None = None
    result: dict | None = None
    hidden_for: set[int] = field(default_factory=set)
    sockets: dict[int, set[WebSocket]] = field(default_factory=dict)
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    updated_at: float = field(default_factory=time.time)
    turn_key: tuple | None = None
    turn_deadline: float | None = None  # time.time() bo'yicha
    afk: dict = field(default_factory=dict)  # user_id -> ketma-ket vaqt tugashlari
    tournament: str | None = None  # turnir uchrashuvi bo'lsa — turnir ID si
    rematch: list = field(default_factory=list)  # revanch so'ragan user_id lar
    rematch_declined: int | None = None
    next_code: str | None = None  # revanch xonasi
    act_at: float = field(default_factory=time.time)  # o'yinchining oxirgi harakati (bot xonasini yopish uchun)
    away_since: float | None = None
    left_at: dict = field(default_factory=dict)  # o'yinchi -> o'yindan chiqqan vaqt (saqlanmaydi)
    stepped_out: set = field(default_factory=set)  # o'yin tugagach xonadan chiqib ketganlar (saqlanmaydi)  # bot xonasida o'yinchi ulanmagan paytdan beri

    # saqlashda WebSocket, qulf va fon vazifalari tushib qoladi
    _TRANSIENT = ("sockets", "lock", "clock_task", "left_at", "stepped_out")

    def __getstate__(self):
        state = {k: v for k, v in self.__dict__.items() if k not in self._TRANSIENT}
        state["_saved_mono"] = time.monotonic()
        return state

    def __setstate__(self, state):
        saved_mono = state.pop("_saved_mono", None)
        self.__dict__.update(state)
        self.__dict__.setdefault("rematch", [])  # eski saqlangan xonalar
        self.__dict__.setdefault("rematch_declined", None)
        self.__dict__.setdefault("next_code", None)
        self.__dict__.setdefault("act_at", time.time())
        self.__dict__.setdefault("away_since", None)
        self.sockets = {}
        self.lock = asyncio.Lock()
        self.clock_task = None
        self.left_at = {}
        self.stepped_out = set()
        self.updated_at = state.get("updated_at", time.time())
        # shaxmat soati monotonic vaqtda: server o'chiq turgan vaqt hisobga olinmaydi
        g = self.game
        if saved_mono is not None and g is not None and getattr(g, "turn_started", None) is not None:
            g.turn_started += time.monotonic() - saved_mono

    def rejoinable(self) -> bool:
        """Tugagan do'st xonasi: o'yinchilar qaytib kelib, yangi o'yin boshlashi mumkin."""
        return (self.game_type == "shashka" and self.status == "finished" and not self.vs_bot
                and not self.tournament and not self.next_code
                and sum(1 for p in self.players if not p.is_bot) == 2)

    def player(self, user_id: int) -> Player | None:
        return next((p for p in self.players if p.user_id == user_id), None)

    def player_by_color(self, color: str) -> Player | None:
        return next((p for p in self.players if p.color == color), None)

    def capacity(self) -> int:
        if self.game_type == "bura":
            return bura.FORMATS[self.fmt][0]
        if self.game_type == "k108":
            return k108.FORMATS[self.fmt]
        if self.game_type == "durak":
            return durak.FORMATS[self.fmt]
        if self.game_type == "domino":
            return domino.FORMATS[self.fmt]
        return 2  # pool, shaxmat, shashka

    def turn_player(self) -> Player | None:
        if not self.game or self.status != "playing":
            return None
        if self.game_type in CARD_GAMES:
            return next((p for p in self.players if p.seat == self.game.turn), None)
        return self.player_by_color(self.game.turn)

    def summary(self, for_user: int | None = None) -> dict:
        me = self.player(for_user) if for_user else None
        tp = self.turn_player()
        return {
            "code": self.code,
            "game": self.game_type,
            "vs_bot": self.vs_bot,
            "level": self.level,
            "visibility": self.visibility,
            "status": self.status,
            "owner_name": self.owner_name,
            "players_count": len(self.players),
            "capacity": self.capacity(),
            "fmt": self.fmt,
            "time": self.rules.get("time") if self.game_type == "chess" else None,
            "your_turn": bool(me and tp and tp is me),
            "rejoin": self.rejoinable(),
        }

    def to_json(self, for_user: int | None = None) -> dict:
        me = self.player(for_user) if for_user else None
        data = self.summary(for_user)
        data.update({
            "players": [p.to_json() for p in self.players],
            "you": me.color if me else None,
            "seat": me.seat if me else None,
            "state": self._state_json(me),
            "result": self.result,
            "rules": self.rules,
            "is_owner": bool(me and me.user_id == self.owner_id),
            "online": [uid for uid, socks in self.sockets.items() if socks],
            "turn_deadline": int(self.turn_deadline * 1000) if self.turn_deadline else None,
            "turn_limit": self.turn_limit(),
            # shashka: o'yindan chiqqan o'yinchi shuncha soniyada qaytmasa yutqazadi
            "leave_limit": LEAVE_LIMIT if (self.game_type == "shashka" and self.status == "playing"
                                           and getattr(self.game, "clock", None)) else None,
            "server_now": int(time.time() * 1000),
            "rematch": list(self.rematch),
            "rematch_declined": self.rematch_declined,
            "next_code": self.next_code,
            "tournament": self.tournament,
        })
        return data


    def turn_limit(self) -> int | None:
        if self.vs_bot or self.status != "playing" or not self.game:
            return None
        if self.game_type in ("chess", "shashka") and getattr(self.game, "clock", None) is not None:
            return None  # soat bor
        return TURN_LIMIT.get(self.game_type)

    def _state_json(self, me: Player | None) -> dict | None:
        if not self.game:
            return None
        if self.game_type in CARD_GAMES:
            return self.game.to_json(me.seat if me else None)
        return self.game.to_json()


class RoomError(Exception):
    pass


# Og'ir hisob-kitoblar (bilyard fizikasi, bilyard boti) bir vaqtda ko'pi bilan 2 ta:
# 1 vCPU serverda ko'p oqim bir-biriga xalaqit bermasin, qolganlari navbatda kutadi.
HEAVY = asyncio.Semaphore(2)
MAX_SOCKETS = 3  # bitta foydalanuvchining bitta xonaga ulanishlari


class RoomManager:
    def __init__(self):
        self.rooms: dict[str, Room] = {}
        self.notifier: Notifier | None = None
        self.announcer: Announcer | None = None
        self._dirty: set[str] = set()
        self._deleted: set[str] = set()
        # o'yin tugaganda chaqiriladi (masalan, turnir keyingi bosqichga o'tkazadi)
        self.finish_hooks: list[Callable[["Room"], Awaitable[None]]] = []
        self.seen: dict[int, float] = {}  # foydalanuvchi -> ilovada oxirgi marta ko'rilgan vaqt

    # ---------- yaratish va qo'shilish ----------

    def _new_code(self) -> str:
        while True:
            code = "".join(secrets.choice(CODE_ALPHABET) for _ in range(6))
            if code not in self.rooms:
                return code

    async def create(self, user: dict, game_type: str = "shashka", vs_bot: bool = False,
                     level: str = "medium", visibility: str = "private",
                     fmt: str = "1v1", rules: dict | None = None) -> Room:
        if game_type not in ("shashka", "chess", "bura", "k108", "durak", "domino", "pool"):
            raise RoomError("Bu o'yin hali tayyor emas")
        mod = CARD_GAMES.get(game_type)
        if not mod or fmt not in mod.FORMATS or vs_bot:
            fmt = "1v1"
        if mod:
            rules = mod.clean_rules(rules)
        elif game_type == "chess":
            rules = chess.clean_rules(rules)
        else:
            rules = checkers.clean_rules(rules)
        if level not in LEVELS:
            level = "medium"
        if visibility not in ("private", "open") or vs_bot:
            visibility = "private"
        name = _display_name(user)
        room = Room(code=self._new_code(), game_type=game_type, owner_id=user["id"], owner_name=name,
                    vs_bot=vs_bot, level=level, visibility=visibility, fmt=fmt, rules=rules)
        if mod:
            room.players.append(Player(user["id"], name, "0", user.get("photo_url", ""), seat=0))
            if vs_bot:
                room.players.append(Player(None, random.choice(BOT_NAMES), "1", is_bot=True, seat=1))
                self._start(room)
        elif vs_bot:
            # shashkada foydalanuvchi oq bilan boshlaydi, shaxmatda rangni o'zi tanlaydi
            color = "w"
            if game_type == "chess":
                color = rules["color"] if rules["color"] in ("w", "b") else random.choice("wb")
            room.players.append(Player(user["id"], name, color, user.get("photo_url", "")))
            room.players.append(Player(None, random.choice(BOT_NAMES), "b" if color == "w" else "w", is_bot=True))
            self._start(room)
        else:
            color = random.choice("wb")
            if game_type == "chess" and rules["color"] in ("w", "b"):
                color = rules["color"]
            room.players.append(Player(user["id"], name, color, user.get("photo_url", "")))
        self.rooms[room.code] = room
        self.mark(room)
        if room.visibility == "open" and self.announcer:
            asyncio.create_task(self._safe(self.announcer(room)))
        return room

    async def join(self, code: str, user: dict) -> Room:
        room = self.get(code)
        async with room.lock:
            if room.player(user["id"]):
                room.hidden_for.discard(user["id"])
                return room
            if room.status != "waiting" or len(room.players) >= room.capacity():
                raise RoomError("Xona to'lgan yoki o'yin boshlangan")
            if room.game_type in CARD_GAMES:
                seat = next(i for i in range(room.capacity()) if all(p.seat != i for p in room.players))
                room.players.append(Player(user["id"], _display_name(user), str(seat),
                                           user.get("photo_url", ""), seat=seat))
                if len(room.players) == room.capacity():
                    self._start(room)
            else:
                taken = {p.color for p in room.players}
                color = "b" if "w" in taken else "w"
                room.players.append(Player(user["id"], _display_name(user), color, user.get("photo_url", "")))
                self._start(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        return room

    def _start(self, room: Room):
        if room.game_type in CARD_GAMES:
            room.players.sort(key=lambda p: p.seat)
            room.game = CARD_GAMES[room.game_type].Game(room.fmt, room.rules)
        elif room.game_type == "chess":
            room.game = chess.Game(room.rules)
        else:
            room.game = checkers.Game()
            secs = checkers.TIME_CONTROLS.get(str(room.rules.get("time")))
            if secs:
                room.game.start_clock(secs)
        room.status = "playing"
        if self._bot_to_move(room):
            asyncio.create_task(self._safe(self._bot_turn(room)))
        if room.game_type == "chess" and room.game.clock is not None:
            room.clock_task = asyncio.create_task(self._safe(self._clock_watch(room)))

    def get(self, code: str) -> Room:
        room = self.rooms.get((code or "").strip().upper())
        if not room:
            raise RoomError("Xona topilmadi")
        return room

    def open_rooms(self) -> list[Room]:
        return sorted(
            (r for r in self.rooms.values() if r.visibility == "open" and r.status == "waiting"),
            key=lambda r: r.created_at, reverse=True,
        )

    def user_rooms(self, user_id: int) -> list[Room]:
        rooms = [r for r in self.rooms.values()
                 if r.player(user_id) and user_id not in r.hidden_for and (r.status != "finished" or r.rejoinable())]
        order = {"playing": 0, "waiting": 1, "finished": 2}
        return sorted(rooms, key=lambda r: (order[r.status], -r.created_at))

    def hide(self, code: str, user_id: int):
        room = self.get(code)
        if room.status == "waiting" and room.owner_id == user_id and len(room.players) == 1:
            self.forget(room.code)
            return
        if room.status == "waiting" and room.owner_id != user_id and room.player(user_id):
            room.players = [p for p in room.players if p.user_id != user_id]  # kutayotgan xonadan chiqish
            asyncio.create_task(self._safe(self.broadcast(room)))
            return
        if room.status != "finished":
            raise RoomError("Avval o'yinni tugating")
        room.hidden_for.add(user_id)
        self.mark(room)

    async def leave(self, code: str, user_id: int):
        """Xonani ro'yxatdan yopish: o'yin davom etayotgan bo'lsa, avval taslim bo'linadi."""
        room = self.get(code)
        if not room.player(user_id):
            raise RoomError("Siz bu xonada emassiz")
        if room.status == "playing":
            try:
                await self.resign(code, user_id)
            except RoomError:
                pass  # masalan, 108 da allaqachon chiqib ketgan
            room.hidden_for.add(user_id)
            self.mark(room)
            return
        self.hide(code, user_id)

    # ---------- o'yin harakatlari ----------

    async def card_action(self, code: str, user_id: int, kind: str, cards: list, choose: str | None = None,
                          target: int | None = None) -> None:
        room = self.get(code)
        async with room.lock:
            me = room.player(user_id)
            if me:
                room.afk.pop(user_id, None)
            if not me or room.status != "playing" or room.game_type not in CARD_GAMES or room.game_type == "pool":
                raise RoomError("Hozir yurish mumkin emas")
            try:
                if room.game_type == "bura":
                    room.game.action(me.seat, str(kind), [str(c) for c in cards][:5])
                elif room.game_type == "durak":
                    tgt = int(target) if isinstance(target, (int, float, str)) and str(target).lstrip("-").isdigit() else None
                    room.game.action(me.seat, str(kind), [str(c) for c in cards][:6], tgt)
                elif room.game_type == "domino":
                    end = target if target in (0, 1) else None
                    room.game.action(me.seat, str(kind), str(cards[0]) if cards else None, end)
                else:
                    card = str(cards[0]) if cards else None
                    room.game.action(me.seat, str(kind), card, str(choose) if choose else None)
            except ValueError as e:
                raise RoomError(str(e))
            await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        if self._bot_to_move(room):
            asyncio.create_task(self._safe(self._bot_turn(room)))

    async def pool_action(self, code: str, user_id: int, shot: dict) -> None:
        """Bilyard zarbasi: fizika fon oqimida hisoblanadi, qulf takroriy zarbalarni to'sadi."""
        room = self.get(code)
        if not isinstance(shot, dict):
            raise RoomError("Noto'g'ri zarba")
        async with room.lock:
            me = room.player(user_id)
            if me:
                room.afk.pop(user_id, None)
            if not me or room.status != "playing" or room.game_type != "pool":
                raise RoomError("Hozir zarba berib bo'lmaydi")
            try:
                async with HEAVY:
                    await asyncio.to_thread(room.game.action, me.seat, "shot", shot)
            except ValueError as e:
                raise RoomError(str(e))
            await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        if self._bot_to_move(room):
            asyncio.create_task(self._safe(self._bot_turn(room)))

    async def _send_aim(self, room: Room, msg: dict, exclude: int | None = None):
        for uid, socks in list(room.sockets.items()):
            if uid == exclude:
                continue
            for ws in list(socks):
                try:
                    await ws.send_json(msg)
                except Exception:
                    pass

    async def _pool_bot_aim(self, room: Room, seat: int, move):
        """Bot zarbadan oldin odamdek nishon oladi: kiyni buradi, so'ng kuchni tortadi (faqat ko'rinish)."""
        try:
            kind, params = move
            ax, ay, power = float(params["ax"]), float(params["ay"]), float(params["power"])
        except (TypeError, ValueError, KeyError):
            return
        cue = params.get("cue")
        target = math.atan2(ay, ax)
        start = target + random.choice((-1, 1)) * random.uniform(0.35, 0.8)
        base = {"type": "aim", "seat": seat}
        if isinstance(cue, (list, tuple)) and len(cue) >= 2:
            base["cue"] = [round(float(cue[0]), 4), round(float(cue[1]), 4)]
        steps = 9
        for i in range(steps + 1):  # burilish (~0.9 s), oxirida sekinlashadi
            k = i / steps
            a = start + (target - start) * (1 - (1 - k) ** 3)
            await self._send_aim(room, {**base, "ax": round(math.cos(a), 4), "ay": round(math.sin(a), 4), "power": 0})
            await asyncio.sleep(0.1)
        for i in range(1, 6):  # kuchni tortish (~0.5 s)
            await self._send_aim(room, {**base, "ax": round(ax, 4), "ay": round(ay, 4), "power": round(power * i / 5, 3)})
            await asyncio.sleep(0.1)

    async def pool_aim(self, room: Room, user_id: int, data: dict):
        """Raqib nishonni real vaqtda ko'rsin (saqlanmaydi)."""
        me = room.player(user_id)
        if not me or room.game_type != "pool" or room.status != "playing" or room.game.turn != me.seat:
            return
        try:
            msg = {"type": "aim", "seat": me.seat, "ax": round(float(data.get("ax", 0)), 4),
                   "ay": round(float(data.get("ay", 0)), 4), "power": round(min(max(float(data.get("power", 0)), 0), 1), 3)}
            cs = pool.clean_cue(data.get("cs"))
            if cs:
                msg["cs"] = cs
            cue = data.get("cue")
            if isinstance(cue, list) and len(cue) >= 2:
                msg["cue"] = [round(float(cue[0]), 4), round(float(cue[1]), 4)]
        except (TypeError, ValueError):
            return
        for uid, socks in list(room.sockets.items()):
            if uid == user_id:
                continue
            for ws in list(socks):
                try:
                    await ws.send_json(msg)
                except Exception:
                    socks.discard(ws)

    def _bot_to_move(self, room: Room) -> bool:
        tp = room.turn_player()
        return bool(tp and tp.is_bot)

    async def move(self, code: str, user_id: int, path: list) -> None:
        room = self.get(code)
        async with room.lock:
            me = room.player(user_id)
            if me:
                room.afk.pop(user_id, None)
            if not me or room.status != "playing" or not room.game or room.game_type != "shashka":
                raise RoomError("Hozir yurish mumkin emas")
            if room.game.turn != me.color:
                raise RoomError("Navbat sizda emas")
            try:
                if not isinstance(path, list) or not 2 <= len(path) <= 13:
                    raise ValueError
                pts = []
                for p in path:
                    if not isinstance(p, (list, tuple)) or len(p) != 2 or not all(type(v) is int and 0 <= v < 8 for v in p):
                        raise ValueError
                    pts.append(tuple(p))
                move = room.game.find_move(pts)
            except (TypeError, ValueError):
                move = None
            if not move:
                raise RoomError("Bunday yurish yo'q")
            room.game.play(move)
            await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        if room.vs_bot and room.status == "playing":
            asyncio.create_task(self._safe(self._bot_turn(room)))

    async def chess_move(self, code: str, user_id: int, move: str) -> None:
        room = self.get(code)
        async with room.lock:
            me = room.player(user_id)
            if me:
                room.afk.pop(user_id, None)
            if not me or room.status != "playing" or room.game_type != "chess":
                raise RoomError("Hozir yurish mumkin emas")
            if room.game.check_timeout():
                await self._after_move(room)
            elif room.game.turn != me.color:
                raise RoomError("Navbat sizda emas")
            else:
                try:
                    room.game.play(str(move))
                except ValueError as e:
                    raise RoomError(str(e))
                await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        if self._bot_to_move(room):
            asyncio.create_task(self._safe(self._bot_turn(room)))

    async def chess_draw(self, code: str, user_id: int, action: str) -> None:
        room = self.get(code)
        bot_answer = False
        async with room.lock:
            me = room.player(user_id)
            if not me or room.status != "playing" or room.game_type not in ("chess", "shashka"):
                raise RoomError("Hozir mumkin emas")
            try:
                if action == "offer":
                    if room.game_type == "shashka":
                        room.game.offer_draw(me.color, None if room.vs_bot else checkers.DRAW_OFFERS)
                    else:
                        room.game.offer_draw(me.color)
                    bot_answer = room.vs_bot and room.game.winner is None
                elif action in ("accept", "decline"):
                    room.game.answer_draw(me.color, action == "accept")
                else:
                    raise RoomError("Noma'lum amal")
            except ValueError as e:
                raise RoomError(str(e))
            await self._after_move(room)
        await self.broadcast(room)
        if bot_answer:
            asyncio.create_task(self._safe(self._bot_draw_answer(room)))

    async def rematch(self, code: str, user_id: int, action: str) -> None:
        """Revanch: ikkala o'yinchi rozi bo'lsa, ranglar almashib yangi xona ochiladi."""
        room = self.get(code)
        new_room = None
        async with room.lock:
            me = room.player(user_id)
            if (not me or room.status != "finished" or room.vs_bot or room.tournament
                    or room.game_type not in ("shashka", "chess")):
                raise RoomError("Revanch mumkin emas")
            if room.next_code:
                return
            if action == "decline":
                room.rematch = []
                room.rematch_declined = user_id
            elif action == "offer":
                if room.rematch_declined and room.rematch_declined != user_id:
                    raise RoomError("Raqib revanchni rad etdi")
                room.rematch_declined = None
                if user_id not in room.rematch:
                    room.rematch.append(user_id)
                humans = [p for p in room.players if not p.is_bot]
                if len(humans) == 2 and all(p.user_id in room.rematch for p in humans):
                    new_room = self._next_game(room)
            else:
                raise RoomError("Noma'lum amal")
            self.mark(room)
        await self.broadcast(room)

    async def _bot_draw_answer(self, room: Room):
        await asyncio.sleep(1.0)
        async with room.lock:
            game = room.game
            bot = next((p for p in room.players if p.is_bot), None)
            if room.status != "playing" or not bot or game.draw_offer != ("w" if bot.color == "b" else "b"):
                return
            if room.game_type == "shashka":
                accept = checkers.bot_accepts_draw(game.board, bot.color, game.move_count)
            else:
                pos, hist = copy.deepcopy(game.pos), game.history_keys()
        if room.game_type != "shashka":
            accept = await asyncio.to_thread(chess.bot_accepts_draw, pos, hist, bot.color == "w")
        async with room.lock:
            if room.status != "playing" or not room.game.draw_offer or room.game.draw_offer == bot.color:
                return
            room.game.answer_draw(bot.color, accept)
            await self._after_move(room)
        await self.broadcast(room)

    async def _clock_watch(self, room: Room):
        """Shaxmat soati: vaqti tugagan o'yinchini aniqlaydi (hech kim yurmasa ham)."""
        while room.status == "playing" and room.game_type == "chess":
            game = room.game
            rem = game.remaining(game.turn) if game.clock_running() else None
            await asyncio.sleep(1.0 if rem is None else min(max(rem / 1000 + 0.05, 0.05), 5.0))
            flagged = False
            async with room.lock:
                if room.status != "playing":
                    return
                if room.game.check_timeout():
                    await self._after_move(room)
                    flagged = True
            if flagged:
                await self.broadcast(room)
                return

    def _next_game(self, room: Room) -> Room:
        """Shu ikki o'yinchi uchun yangi partiya: ranglar almashadi, sozlamalar saqlanadi."""
        new_room = Room(code=self._new_code(), game_type=room.game_type, owner_id=room.owner_id,
                        owner_name=room.owner_name, vs_bot=False, level=room.level,
                        visibility="private", fmt=room.fmt, rules=dict(room.rules))
        for p in room.players:  # ranglar almashadi
            new_room.players.append(Player(p.user_id, p.name, "b" if p.color == "w" else "w", p.photo_url))
        self._start(new_room)
        self.rooms[new_room.code] = new_room
        room.next_code = new_room.code
        room.hidden_for.update(p.user_id for p in room.players if not p.is_bot)  # eski xona ro'yxatda qolmasin
        self.mark(new_room)
        return new_room

    async def _rejoin_watch(self, room: Room, now: float):
        """Tugagan do'st xonasi: kim xonadan chiqib ketganini belgilaydi; ikkalasi xonada bo'lsa-yu,
        kamida bittasi chiqib qaytgan bo'lsa — yangi o'yin o'zi boshlanadi (natija ekranida turganlarga tegmaydi)."""
        humans = [p for p in room.players if not p.is_bot]
        for p in humans:
            if room.sockets.get(p.user_id):
                room.left_at.pop(p.user_id, None)
            else:
                room.left_at.setdefault(p.user_id, now)
                if now - room.left_at[p.user_id] >= STEP_OUT:
                    room.stepped_out.add(p.user_id)
        if room.rematch or not room.stepped_out or not all(room.sockets.get(p.user_id) for p in humans):
            return
        async with room.lock:
            if not room.rejoinable():
                return
            new_room = self._next_game(room)
            self.mark(room)
        log.info("Shashka %s: o'yinchilar qaytdi, yangi o'yin %s", room.code, new_room.code)
        await self.broadcast(room)
        await self.broadcast(new_room)

    async def resign(self, code: str, user_id: int) -> None:
        room = self.get(code)
        async with room.lock:
            me = room.player(user_id)
            if not me or room.status != "playing" or not room.game:
                raise RoomError("Hozir taslim bo'lib bo'lmaydi")
            if room.game_type == "k108" and not room.game.alive[me.seat]:
                raise RoomError("Siz allaqachon o'yindan chiqqansiz")
            room.game.resign(me.seat if room.game_type in CARD_GAMES else me.color)
            await self._after_move(room, resigned=me.color)
        await self.broadcast(room)
        if room.game_type in CARD_GAMES and self._bot_to_move(room):
            asyncio.create_task(self._safe(self._bot_turn(room)))

    async def _bot_turn(self, room: Room):
        if room.game_type in CARD_GAMES:
            return await self._card_bot_turn(room)
        if room.game_type == "chess":
            return await self._chess_bot_turn(room)
        # bot "o'ylayotgandek" ko'rinsin; o'yinchi yurishining animatsiyasi tugashini ham kutamiz
        lm = getattr(room.game, "last_move", None) if room.game else None
        await asyncio.sleep(0.7 + 0.23 * max(0, len(lm.path) - 2) if lm else 0.7)
        async with room.lock:
            if room.status != "playing" or not room.game:
                return
            bot = next(p for p in room.players if p.is_bot)
            if room.game.turn != bot.color:
                return
            board, level = room.game.board, room.level
        move = await asyncio.to_thread(checkers.best_move, board, bot.color, level)
        async with room.lock:
            if room.status != "playing" or room.game.turn != bot.color or not move:
                return
            room.game.play(move)
            await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)

    async def _chess_bot_turn(self, room: Room):
        await asyncio.sleep(0.4)
        async with room.lock:
            if room.status != "playing":
                return
            bot = next(p for p in room.players if p.is_bot)
            game = room.game
            if game.turn != bot.color:
                return
            pos, hist, ucis = copy.deepcopy(game.pos), game.history_keys(), list(game.ucis)
            left, before = game.remaining(bot.color), game.move_count
        move = await asyncio.to_thread(chess.best_move, pos, hist, ucis, room.level, left)
        async with room.lock:
            if room.status != "playing" or room.game.move_count != before or not move:
                return
            try:
                room.game.play(move)
            except ValueError:
                if room.game.winner is None:
                    log.exception("Bot noto'g'ri yurdi")
            await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)

    async def _card_bot_turn(self, room: Room):
        while True:
            delay = 1.1
            if room.game_type == "bura" and room.game and not room.game.table and getattr(room.game, "trick_no", 0):
                delay = 2.6  # urish va kartalarni olib ketish animatsiyasi ko'rinib bo'lsin
                g = room.game
                if getattr(g, "new_trump", None) and len(g.hands[g.turn]) == g.hand_size:
                    delay = 4.2  # yangi kozer ochilishi ham ko'rinsin
            if room.game_type == "pool" and room.game:
                # zarba animatsiyasi tugashini kutamiz, keyin bot "nishonga oladi"
                delay = max(1.0, room.game.anim_until - time.time() + 1.2)
            await asyncio.sleep(delay)
            async with room.lock:
                tp = room.turn_player()
                if not tp or not tp.is_bot:
                    return
                snapshot = copy.deepcopy(room.game)
                seat, before = tp.seat, room.game.move_count
            mod = CARD_GAMES[room.game_type]
            if room.game_type == "pool":
                async with HEAVY:
                    move = await asyncio.to_thread(mod.bot_action, snapshot, seat, room.level)
                await self._pool_bot_aim(room, seat, move)
            else:
                move = await asyncio.to_thread(mod.bot_action, snapshot, seat, room.level)
            async with room.lock:
                if room.status != "playing" or room.game.move_count != before or room.game.turn != seat:
                    return
                try:
                    room.game.action(seat, *move)
                except ValueError:
                    log.exception("Bot noto'g'ri yurdi")
                    return
                await self._after_move(room)
            await self.broadcast(room)
            await self._maybe_notify(room)

    async def _after_move(self, room: Room, resigned: str | None = None, timeout: bool = False):
        game = room.game
        if game.winner is None:
            return
        await self._finish(room, resigned)
        if room.result is not None:
            room.result["timeout"] = timeout
        for hook in self.finish_hooks:
            asyncio.create_task(self._safe(hook(room)))

    async def _finish(self, room: Room, resigned: str | None):
        game = room.game
        if room.game_type == "bura":
            return await self._after_bura(room, resigned)
        if room.game_type == "k108":
            return await self._after_k108(room, resigned)
        if room.game_type == "durak":
            return await self._after_durak(room, resigned)
        if room.game_type == "domino":
            return await self._after_domino(room, resigned)
        if room.game_type == "pool":
            return await self._after_pool(room, resigned)
        room.status = "finished"
        room.finished_at = time.time()
        players_out = []
        deltas = await self._rating_deltas(room) if not room.vs_bot else {}
        for p in room.players:
            if game.winner == "draw":
                res = "draw"
            else:
                res = "win" if p.color == game.winner else "loss"
            players_out.append({
                "user_id": p.user_id, "name": p.name, "is_bot": p.is_bot,
                "score": game.captured_by(p.color), "result": res,
                "rating_delta": deltas.get(p.user_id, 0),
            })
        room.result = {"winner": game.winner, "resigned": resigned, "players": players_out,
                       "reason": getattr(game, "reason", None)}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:  # bazadagi xato o'yinni buzmasin
            log.exception("O'yin natijasini saqlab bo'lmadi")

    async def _after_bura(self, room: Room, resigned: str | None):
        game: bura.Game = room.game
        room.status = "finished"
        room.finished_at = time.time()
        winner_side = None
        if game.n_sides == 2 and len(game.losers) == 1:
            winner_side = 1 - game.losers[0]
        deltas = {}
        if not room.vs_bot and room.fmt == "1v1" and winner_side is not None:
            deltas = await self._elo([p for p in room.players], 1.0 if winner_side == 0 else 0.0)
        players_out = []
        for p in room.players:
            side = game.teams[p.seat]
            players_out.append({
                "user_id": p.user_id, "name": p.name, "is_bot": p.is_bot,
                "score": game.penalties[side],
                "result": "win" if game.side_won(side) else "loss",
                "rating_delta": deltas.get(p.user_id, 0),
            })
        room.result = {"winner": "done", "losers": game.losers, "resigned": resigned, "players": players_out}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:
            log.exception("O'yin natijasini saqlab bo'lmadi")

    async def _after_k108(self, room: Room, resigned: str | None):
        game: k108.Game = room.game
        room.status = "finished"
        room.finished_at = time.time()
        deltas = {}
        if not room.vs_bot and room.fmt == "1v1" and len(game.winners) == 1:
            deltas = await self._elo(list(room.players), 1.0 if game.winners[0] == 0 else 0.0)
        players_out = [{
            "user_id": p.user_id, "name": p.name, "is_bot": p.is_bot,
            "score": game.scores[p.seat],
            "result": "win" if game.side_won(p.seat) else "loss",
            "rating_delta": deltas.get(p.user_id, 0),
        } for p in room.players]
        room.result = {"winner": "done", "winners": game.winners, "resigned": resigned, "players": players_out}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:
            log.exception("O'yin natijasini saqlab bo'lmadi")

    async def _after_durak(self, room: Room, resigned: str | None):
        game: durak.Game = room.game
        room.status = "finished"
        room.finished_at = time.time()
        deltas = {}
        if not room.vs_bot and room.fmt == "1v1" and game.durak is not None:
            deltas = await self._elo(list(room.players), 0.0 if game.durak == 0 else 1.0)
        players_out = []
        for p in room.players:
            if game.durak is None:
                res = "draw"
            else:
                res = "loss" if p.seat == game.durak else "win"
            place = game.out.index(p.seat) + 1 if p.seat in game.out else None
            players_out.append({
                "user_id": p.user_id, "name": p.name, "is_bot": p.is_bot,
                "score": place or 0, "result": res,
                "rating_delta": deltas.get(p.user_id, 0),
            })
        room.result = {"winner": "done", "durak": game.durak, "out": list(game.out),
                       "resigned": resigned, "players": players_out}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:
            log.exception("O'yin natijasini saqlab bo'lmadi")

    async def _after_domino(self, room: Room, resigned: str | None):
        game: domino.Game = room.game
        room.status = "finished"
        room.finished_at = time.time()
        win = game.match_winner
        deltas = {}
        if not room.vs_bot and room.fmt == "1v1" and win is not None:
            deltas = await self._elo(list(room.players), 1.0 if win == 0 else 0.0)
        players_out = []
        for p in room.players:
            side = game.teams[p.seat]
            res = "draw" if win is None else ("win" if side == win else "loss")
            players_out.append({"user_id": p.user_id, "name": p.name, "is_bot": p.is_bot,
                                "score": game.scores[side], "result": res,
                                "rating_delta": deltas.get(p.user_id, 0)})
        room.result = {"winner": "done", "side": win, "scores": list(game.scores),
                       "resigned": resigned, "players": players_out}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:
            log.exception("O'yin natijasini saqlab bo'lmadi")

    async def _after_pool(self, room: Room, resigned: str | None):
        game: pool.Game = room.game
        room.status = "finished"
        room.finished_at = time.time()
        win = game.win_seat
        deltas = {}
        if not room.vs_bot and win is not None:
            deltas = await self._elo(list(room.players), 1.0 if win == 0 else 0.0)
        players_out = []
        for p in room.players:
            g = game.groups[p.seat]
            potted = 7 - len(game.remaining(p.seat)) if g else 0
            players_out.append({"user_id": p.user_id, "name": p.name, "is_bot": p.is_bot,
                                "score": potted, "result": "win" if p.seat == win else "loss",
                                "rating_delta": deltas.get(p.user_id, 0)})
        room.result = {"winner": "done", "seat": win, "reason": game.reason, "resigned": resigned,
                       "players": players_out}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:
            log.exception("O'yin natijasini saqlab bo'lmadi")

    async def _elo(self, pair: list[Player], score_a: float) -> dict[int, int]:
        a, b = pair
        ua, ub = await db.get_user(a.user_id), await db.get_user(b.user_id)
        ra = ua["rating"] if ua else 1000
        rb = ub["rating"] if ub else 1000
        expected_a = 1 / (1 + 10 ** ((rb - ra) / 400))
        delta = round(ELO_K * (score_a - expected_a))
        return {a.user_id: delta, b.user_id: -delta}

    async def _rating_deltas(self, room: Room) -> dict[int, int]:
        """Elo: kuchliroq raqibni yutsangiz ko'proq ball olasiz."""
        if len(room.players) != 2 or room.game.winner is None:
            return {}
        a, b = room.players
        ua, ub = await db.get_user(a.user_id), await db.get_user(b.user_id)
        ra = ua["rating"] if ua else 1000
        rb = ub["rating"] if ub else 1000
        expected_a = 1 / (1 + 10 ** ((rb - ra) / 400))
        if room.game.winner == "draw":
            if room.game_type == "shashka":
                return {}  # shashkada durang reytingni o'zgartirmaydi
            score_a = 0.5
        else:
            score_a = 1.0 if room.game.winner == a.color else 0.0
        delta = round(ELO_K * (score_a - expected_a))
        return {a.user_id: delta, b.user_id: -delta}

    # ---------- WebSocket ----------

    async def react(self, room: Room, user_id: int, emoji: str):
        """Tayyor emoji reaksiyasi: saqlanmaydi, faqat xonadagilarga yuboriladi."""
        me = room.player(user_id)
        if not me or emoji not in REACTIONS:
            return
        msg = {"type": "react", "user_id": user_id, "seat": me.seat, "color": me.color, "emoji": emoji}
        for socks in list(room.sockets.values()):
            for ws in list(socks):
                try:
                    await ws.send_json(msg)
                except Exception:
                    socks.discard(ws)

    async def connect(self, room: Room, user_id: int, ws: WebSocket):
        socks = room.sockets.setdefault(user_id, set())
        try:
            ws._davra_t = time.monotonic()
        except Exception:
            pass
        while len(socks) >= MAX_SOCKETS:  # eng eski ulanishni yopamiz
            old = min(socks, key=lambda w: getattr(w, "_davra_t", 0))
            socks.discard(old)
            try:
                await old.close(code=4409)
            except Exception:
                pass
        socks.add(ws)
        await self.broadcast(room)

    async def disconnect(self, room: Room, user_id: int, ws: WebSocket):
        socks = room.sockets.get(user_id)
        if socks:
            socks.discard(ws)
        await self.broadcast(room)

    def mark(self, room: Room):
        room.updated_at = time.time()
        self._dirty.add(room.code)
        self._arm(room)

    def _arm(self, room: Room):
        """Navbat almashganda taymerni qayta boshlaydi."""
        limit = room.turn_limit()
        tp = room.turn_player()
        if not limit or not tp or tp.is_bot:
            room.turn_key = None
            room.turn_deadline = None
            return
        key = (room.game.move_count, tp.user_id)
        if key != room.turn_key:
            room.turn_key = key
            # bilyardda sharlar harakati tugagandan keyin vaqt hisoblanadi
            extra = max(0.0, getattr(room.game, "anim_until", 0) - time.time()) if room.game_type == "pool" else 0
            room.turn_deadline = time.time() + limit + extra

    async def tick(self):
        """Har soniyada: vaqti tugagan navbatlarni topadi, tashlab ketilgan xonalarni yopadi."""
        now = time.time()
        for room in list(self.rooms.values()):
            if room.status == "playing" and room.turn_deadline and now >= room.turn_deadline:
                room.turn_deadline = None
                asyncio.create_task(self._safe(self._turn_timeout(room)))
            if room.game_type == "shashka" and room.status == "playing" and getattr(room.game, "clock", None):
                self._shashka_watch(room, now)
            if room.tournament:
                continue  # turnir uchrashuvlarini turnir o'zi boshqaradi
            if room.status == "finished":
                # natija bazaga yozilgan: hech kim xonada bo'lmasa xona o'chadi
                if room.rejoinable():
                    await self._rejoin_watch(room, now)
                    if room.code not in self.rooms:
                        continue
                keep = REJOIN_KEEP if room.rejoinable() else FINISHED_KEEP
                if any(room.sockets.values()):
                    room.away_since = None
                elif room.away_since is None:
                    room.away_since = now
                elif now - room.away_since >= keep:
                    self.forget(room.code)
                continue
            if room.status not in ("playing", "waiting"):
                continue
            humans = [p.user_id for p in room.players if not p.is_bot]
            if any(self.present(room, uid, now) for uid in humans):
                room.away_since = None
            elif room.away_since is None:
                room.away_since = now
            elif now - room.away_since >= (BOT_AWAY if room.vs_bot else FRIEND_AWAY):
                await self.close_room(room, "away")

    def _shashka_watch(self, room: Room, now: float):
        """Shashka soati tugadimi, o'yinchi o'yindan chiqib 1 daqiqada qaytmadimi."""
        g = room.game
        if g.clock_running() and g.remaining(g.turn) <= 0:
            asyncio.create_task(self._safe(self._shashka_end(room, None)))
            return
        gone = []
        for p in room.players:
            if p.is_bot:
                continue
            if room.sockets.get(p.user_id):
                room.left_at.pop(p.user_id, None)
            else:
                room.left_at.setdefault(p.user_id, now)
                if now - room.left_at[p.user_id] >= LEAVE_LIMIT:
                    gone.append(p)
        if gone:
            leaver = min(gone, key=lambda p: room.left_at[p.user_id])
            opp = next((p for p in room.players if p is not leaver), None)
            # raqib xonada kutib turgan bo'lsa — u yutadi; u ham chiqib ketgan bo'lsa — durang
            both = bool(opp and not opp.is_bot and not room.sockets.get(opp.user_id))
            asyncio.create_task(self._safe(self._shashka_end(room, leaver, draw=both)))

    async def _shashka_end(self, room: Room, leaver: Player | None, draw: bool = False):
        async with room.lock:
            if room.status != "playing":
                return
            g = room.game
            if leaver is None:
                if not g.check_timeout():
                    return
                await self._after_move(room, timeout=True)
            elif room.sockets.get(leaver.user_id):
                return  # oxirgi soniyada qaytdi
            elif draw:
                g.abandon()
                await self._after_move(room)
                log.info("Shashka %s: ikkala o'yinchi ham chiqib ketdi — durang", room.code)
            else:
                g.resign(leaver.color)
                await self._after_move(room, resigned=leaver.color)
                if room.result is not None:
                    room.result["left"] = True
                log.info("Shashka %s: o'yinchi %s chiqib ketdi", room.code, leaver.user_id)
            self.mark(room)
        await self.broadcast(room)

    async def shashka_settings(self, code: str, user_id: int, rules: dict) -> None:
        """Xona egasi keyingi o'yin uchun sozlamalarni o'zgartiradi (o'yin tugagach):
        shashka — vaqt, doska, toshlar; bilyard — stol."""
        room = self.get(code)
        async with room.lock:
            if room.game_type not in ("shashka", "pool") or room.owner_id != user_id:
                raise RoomError("Sozlamalarni faqat xona egasi o'zgartiradi")
            if room.status == "playing":
                raise RoomError("O'yin paytida sozlamalarni o'zgartirib bo'lmaydi")
            if room.next_code or room.rematch:
                raise RoomError("Revansh so'ralgan: sozlamalar o'zgarmaydi")
            mod = checkers if room.game_type == "shashka" else pool
            room.rules = mod.clean_rules({**room.rules, **(rules or {})})
            self.mark(room)
        await self.broadcast(room)

    def here(self, user_id: int):
        """Foydalanuvchi ilovada (API so'rovi yoki har 30 soniyalik signal)."""
        self.seen[user_id] = time.time()

    def present(self, room: Room, user_id: int, now: float | None = None) -> bool:
        if room.sockets.get(user_id):
            return True
        return (now or time.time()) - self.seen.get(user_id, 0) < HERE_TTL

    def touch(self, room: Room):
        """O'yinchi biror harakat qildi (yurish, karta, zarba...)."""
        room.act_at = time.time()

    async def close_room(self, room: Room, reason: str):
        """Tashlab ketilgan xonani yopish: o'yin natijasi yozilmaydi, xona o'chiriladi."""
        room.status = "closed"  # bot vazifalari to'xtaydi (ular status == "playing" ni tekshiradi)
        if room.clock_task:
            room.clock_task.cancel()
        for socks in list(room.sockets.values()):
            for ws in list(socks):
                try:
                    await ws.send_json({"type": "closed", "reason": reason})
                    await ws.close(code=4404)
                except Exception:
                    pass
        self.forget(room.code)
        log.info("Xona %s yopildi (%s)", room.code, reason)

    async def _turn_timeout(self, room: Room):
        async with room.lock:
            tp = room.turn_player()
            if room.status != "playing" or not tp or tp.is_bot or room.turn_key != (room.game.move_count, tp.user_id):
                return
            uid = tp.user_id
            room.afk[uid] = room.afk.get(uid, 0) + 1
            log.info("Navbat vaqti tugadi: xona %s, o'yinchi %s (%d)", room.code, uid, room.afk[uid])
            if room.afk[uid] >= AFK_LIMIT.get(room.game_type, 2):
                room.game.resign(tp.seat if room.game_type in CARD_GAMES else tp.color)
                await self._after_move(room, resigned=tp.color, timeout=True)
            else:
                await asyncio.to_thread(self._auto_action, room, tp)
                await self._after_move(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        if room.status == "playing" and self._bot_to_move(room):
            asyncio.create_task(self._safe(self._bot_turn(room)))

    def _auto_action(self, room: Room, tp: Player):
        """O'yinchi o'rniga eng oddiy harakat (vaqt tugaganda)."""
        g = room.game
        gt = room.game_type
        if gt == "pool":
            g.action(tp.seat, "timeout")  # vaqt tugadi: foul, raqibga erkin shar
        elif gt == "domino":
            g.action(tp.seat, *domino.bot_action(g, tp.seat, "medium" if g.legal(tp.seat) else "easy"))
        elif gt == "durak":
            ph = g.phase()
            if ph == "defend":
                g.action(tp.seat, "take")
            elif ph == "throw":
                g.action(tp.seat, "pass")
            else:
                low = min(g.hands[tp.seat], key=lambda c: durak._cost(c, g.trump))
                g.action(tp.seat, "attack", [low])
        elif gt in CARD_GAMES:
            g.action(tp.seat, *CARD_GAMES[gt].bot_action(copy.deepcopy(g), tp.seat, "easy"))
        elif gt == "chess":
            mv = chess.best_move(copy.deepcopy(g.pos), g.history_keys(), list(g.ucis), "easy", None)
            if mv:
                g.play(mv)
        else:
            mv = checkers.best_move(g.board, tp.color, "easy")
            if mv:
                g.play(mv)

    def forget(self, code: str):
        self.rooms.pop(code, None)
        self._dirty.discard(code)
        self._deleted.add(code)

    async def flush(self):
        """O'zgargan xonalarni bazaga yozadi (har soniyada va server to'xtayotganda)."""
        if not self._dirty and not self._deleted:
            return
        dirty, self._dirty = self._dirty, set()
        deleted, self._deleted = list(self._deleted), set()
        rows = []
        for code in dirty:
            room = self.rooms.get(code)
            if not room:
                continue
            try:
                rows.append((code, pickle.dumps(room, protocol=pickle.HIGHEST_PROTOCOL)))
            except Exception:
                log.exception("Xonani saqlab bo'lmadi: %s", code)
        try:
            await db.save_rooms(rows, deleted)
        except Exception:
            log.exception("Xonalarni bazaga yozib bo'lmadi")
            self._dirty |= dirty
            self._deleted |= set(deleted)

    async def restore(self):
        """Server qayta yonganda davom etayotgan o'yinlarni tiklaydi."""
        restored = 0
        for code, data in await db.load_rooms():
            try:
                room = pickle.loads(data)
            except Exception:
                log.exception("Xonani tiklab bo'lmadi: %s", code)
                self._deleted.add(code)
                continue
            self.rooms[room.code] = room
            restored += 1
        self.cleanup()
        for room in list(self.rooms.values()):
            if room.status != "playing" or not room.game:
                continue
            if room.game_type == "chess" and room.game.clock is not None:
                room.clock_task = asyncio.create_task(self._safe(self._clock_watch(room)))
            if self._bot_to_move(room):
                asyncio.create_task(self._safe(self._bot_turn(room)))
        if restored:
            log.info("%d ta xona tiklandi", restored)

    async def broadcast(self, room: Room):
        self.mark(room)
        for uid, socks in list(room.sockets.items()):
            payload = {"type": "room", "room": room.to_json(uid)}
            for ws in list(socks):
                try:
                    await ws.send_json(payload)
                except Exception:
                    socks.discard(ws)

    async def _maybe_notify(self, room: Room):
        """Navbat kelgan o'yinchi ilovada bo'lmasa, bot xabar yuboradi."""
        if room.status != "playing" or not room.game or not self.notifier:
            return
        p = room.turn_player()
        key = p.user_id if p and not p.is_bot else None
        if getattr(room, "notified", None) != key:
            room.notified = None  # navbat boshqaga o'tdi
        if not key or room.sockets.get(key) or room.notified == key:
            return  # shu navbat uchun xabar allaqachon yuborilgan
        room.notified = key
        asyncio.create_task(self._safe(self.notifier(p.user_id, room.code, room.game_type)))

    async def _safe(self, coro):
        try:
            await coro
        except Exception:
            log.exception("Fon vazifasida xato")

    # ---------- tozalash ----------

    def cleanup(self):
        now = time.time()
        for code, room in list(self.rooms.items()):
            idle = now - max(room.updated_at, room.created_at)
            online = any(room.sockets.values())
            if room.status == "finished" and now - (room.finished_at or now) > 6 * 3600:
                self.forget(code)
            elif room.status == "waiting" and idle > (24 * 3600 if room.visibility == "private" else 3 * 3600) and not online:
                self.forget(code)
            elif room.status == "playing" and idle > 3 * 24 * 3600 and not online:
                # 3 kundan beri hech kim yurmagan o'yin
                self.forget(code)


def _display_name(user: dict) -> str:
    name = " ".join(x for x in (user.get("first_name"), user.get("last_name")) if x).strip()
    return name or user.get("username") or "O'yinchi"


manager = RoomManager()

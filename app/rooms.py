"""O'yin xonalari: yaratish, qo'shilish, yurishlar va real vaqtli yangilanishlar."""
from __future__ import annotations

import asyncio
import logging
import random
import secrets
import string
import time
from dataclasses import dataclass, field
from typing import Awaitable, Callable

from fastapi import WebSocket

from . import checkers, db

log = logging.getLogger("davra.rooms")

CODE_ALPHABET = "".join(ch for ch in string.ascii_uppercase + string.digits if ch not in "O0I1")
BOT_NAMES = ["Botir", "Malika", "Bekzod", "Iroda", "Sardor", "Nodira", "Jasur", "Dilnoza", "Otabek", "Shahlo"]
LEVELS = ("easy", "medium", "hard")
ELO_K = 32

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

    def to_json(self) -> dict:
        return {"user_id": self.user_id, "name": self.name, "color": self.color,
                "photo_url": self.photo_url, "is_bot": self.is_bot}


@dataclass
class Room:
    code: str
    game_type: str
    owner_id: int
    owner_name: str
    vs_bot: bool
    level: str
    visibility: str  # 'private' | 'open'
    created_at: float = field(default_factory=time.time)
    players: list[Player] = field(default_factory=list)
    game: checkers.Game | None = None
    status: str = "waiting"  # waiting | playing | finished
    finished_at: float | None = None
    result: dict | None = None
    hidden_for: set[int] = field(default_factory=set)
    sockets: dict[int, set[WebSocket]] = field(default_factory=dict)
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)

    def player(self, user_id: int) -> Player | None:
        return next((p for p in self.players if p.user_id == user_id), None)

    def player_by_color(self, color: str) -> Player | None:
        return next((p for p in self.players if p.color == color), None)

    def capacity(self) -> int:
        return 2

    def summary(self, for_user: int | None = None) -> dict:
        me = self.player(for_user) if for_user else None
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
            "your_turn": bool(me and self.game and self.status == "playing" and self.game.turn == me.color),
        }

    def to_json(self, for_user: int | None = None) -> dict:
        me = self.player(for_user) if for_user else None
        data = self.summary(for_user)
        data.update({
            "players": [p.to_json() for p in self.players],
            "you": me.color if me else None,
            "state": self.game.to_json() if self.game else None,
            "result": self.result,
            "online": [uid for uid, socks in self.sockets.items() if socks],
        })
        return data


class RoomError(Exception):
    pass


class RoomManager:
    def __init__(self):
        self.rooms: dict[str, Room] = {}
        self.notifier: Notifier | None = None
        self.announcer: Announcer | None = None

    # ---------- yaratish va qo'shilish ----------

    def _new_code(self) -> str:
        while True:
            code = "".join(secrets.choice(CODE_ALPHABET) for _ in range(6))
            if code not in self.rooms:
                return code

    async def create(self, user: dict, game_type: str = "shashka", vs_bot: bool = False,
                     level: str = "medium", visibility: str = "private") -> Room:
        if game_type != "shashka":
            raise RoomError("Bu o'yin hali tayyor emas")
        if level not in LEVELS:
            level = "medium"
        if visibility not in ("private", "open") or vs_bot:
            visibility = "private"
        name = _display_name(user)
        room = Room(code=self._new_code(), game_type=game_type, owner_id=user["id"], owner_name=name,
                    vs_bot=vs_bot, level=level, visibility=visibility)
        if vs_bot:
            # bot bilan o'yinda foydalanuvchi oq donalar bilan boshlaydi
            room.players.append(Player(user["id"], name, "w", user.get("photo_url", "")))
            room.players.append(Player(None, random.choice(BOT_NAMES), "b", is_bot=True))
            self._start(room)
        else:
            room.players.append(Player(user["id"], name, random.choice("wb"), user.get("photo_url", "")))
        self.rooms[room.code] = room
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
            taken = {p.color for p in room.players}
            color = "b" if "w" in taken else "w"
            room.players.append(Player(user["id"], _display_name(user), color, user.get("photo_url", "")))
            self._start(room)
        await self.broadcast(room)
        await self._maybe_notify(room)
        return room

    def _start(self, room: Room):
        room.game = checkers.Game()
        room.status = "playing"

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
        rooms = [r for r in self.rooms.values() if r.player(user_id) and user_id not in r.hidden_for]
        order = {"playing": 0, "waiting": 1, "finished": 2}
        return sorted(rooms, key=lambda r: (order[r.status], -r.created_at))

    def hide(self, code: str, user_id: int):
        room = self.get(code)
        if room.status == "waiting" and room.owner_id == user_id and len(room.players) == 1:
            del self.rooms[room.code]
            return
        if room.status != "finished":
            raise RoomError("Avval o'yinni tugating")
        room.hidden_for.add(user_id)

    # ---------- o'yin harakatlari ----------

    async def move(self, code: str, user_id: int, path: list) -> None:
        room = self.get(code)
        async with room.lock:
            me = room.player(user_id)
            if not me or room.status != "playing" or not room.game:
                raise RoomError("Hozir yurish mumkin emas")
            if room.game.turn != me.color:
                raise RoomError("Navbat sizda emas")
            try:
                move = room.game.find_move([tuple(p) for p in path])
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

    async def resign(self, code: str, user_id: int) -> None:
        room = self.get(code)
        async with room.lock:
            me = room.player(user_id)
            if not me or room.status != "playing" or not room.game:
                raise RoomError("Hozir taslim bo'lib bo'lmaydi")
            room.game.resign(me.color)
            await self._after_move(room, resigned=me.color)
        await self.broadcast(room)

    async def _bot_turn(self, room: Room):
        await asyncio.sleep(0.7)  # bot "o'ylayotgandek" ko'rinsin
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

    async def _after_move(self, room: Room, resigned: str | None = None):
        game = room.game
        if game.winner is None:
            return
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
        room.result = {"winner": game.winner, "resigned": resigned, "players": players_out}
        try:
            await db.save_game(room.game_type, room.code, room.vs_bot, game.move_count, players_out)
        except Exception:  # bazadagi xato o'yinni buzmasin
            log.exception("O'yin natijasini saqlab bo'lmadi")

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
            score_a = 0.5
        else:
            score_a = 1.0 if room.game.winner == a.color else 0.0
        delta = round(ELO_K * (score_a - expected_a))
        return {a.user_id: delta, b.user_id: -delta}

    # ---------- WebSocket ----------

    async def connect(self, room: Room, user_id: int, ws: WebSocket):
        room.sockets.setdefault(user_id, set()).add(ws)
        await self.broadcast(room)

    async def disconnect(self, room: Room, user_id: int, ws: WebSocket):
        socks = room.sockets.get(user_id)
        if socks:
            socks.discard(ws)
        await self.broadcast(room)

    async def broadcast(self, room: Room):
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
        p = room.player_by_color(room.game.turn)
        if not p or p.is_bot or room.sockets.get(p.user_id):
            return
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
            if room.status == "finished" and now - (room.finished_at or now) > 6 * 3600:
                del self.rooms[code]
            elif room.status == "waiting" and now - room.created_at > 24 * 3600:
                del self.rooms[code]


def _display_name(user: dict) -> str:
    name = " ".join(x for x in (user.get("first_name"), user.get("last_name")) if x).strip()
    return name or user.get("username") or "O'yinchi"


manager = RoomManager()

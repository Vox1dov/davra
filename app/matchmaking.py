"""Tezkor o'yin: raqib qidirish navbati va onlayn statistika."""
from __future__ import annotations

import asyncio
import logging
import time
from collections import deque
from dataclasses import dataclass, field

from . import chess
from .rooms import RoomError, RoomManager

log = logging.getLogger("davra.match")

QUICK_GAMES = ("durak", "domino", "pool", "chess", "shashka", "bura", "k108", "narda")
POLL_TIMEOUT = 10.0  # shuncha soniya so'ramagan o'yinchi navbatdan chiqariladi
ONLINE_WINDOW = 90.0


@dataclass
class Entry:
    user: dict
    key: tuple
    since: float = field(default_factory=time.time)
    last_poll: float = field(default_factory=time.monotonic)


class Matchmaker:
    def __init__(self, manager: RoomManager):
        self.manager = manager
        self.queue: dict[tuple, list[Entry]] = {}
        self.by_user: dict[int, Entry] = {}
        self.matched: dict[int, tuple[str, float]] = {}  # user_id -> (xona kodi, vaqt)
        self.waits: dict[str, deque] = {}  # o'yin -> oxirgi kutish vaqtlari (soniya)
        self.active: dict[int, float] = {}  # user_id -> oxirgi faollik
        self.lock = asyncio.Lock()

    # ---------- onlayn ----------

    def touch(self, user_id: int):
        self.active[user_id] = time.monotonic()

    def online(self) -> int:
        now = time.monotonic()
        for uid in [u for u, t in self.active.items() if now - t > ONLINE_WINDOW]:
            self.active.pop(uid, None)
        users = set(self.active)
        for room in self.manager.rooms.values():
            for uid, socks in room.sockets.items():
                if socks:
                    users.add(uid)
        return len(users)

    def lobby(self) -> dict:
        playing: dict[str, int] = {}
        for room in self.manager.rooms.values():
            if room.status == "playing":
                humans = sum(1 for p in room.players if not p.is_bot)
                playing[room.game_type] = playing.get(room.game_type, 0) + humans
        searching: dict[str, int] = {}
        for key, entries in self.queue.items():
            if entries:
                searching[key[0]] = searching.get(key[0], 0) + len(entries)
        avg = {}
        for game, q in self.waits.items():
            if len(q) >= 3:
                avg[game] = round(sorted(q)[len(q) // 2])
        return {"online": self.online(), "playing": playing, "searching": searching, "avg_wait": avg}

    # ---------- navbat ----------

    @staticmethod
    def make_key(game: str, opts: dict | None) -> tuple:
        if game not in QUICK_GAMES:
            raise RoomError("Bu o'yin uchun tezkor o'yin yo'q")
        opts = opts or {}
        if game == "chess":
            tc = str(opts.get("time", "10+0"))
            if tc not in chess.TIME_CONTROLS:
                tc = "10+0"
            return (game, tc)
        return (game,)

    def _remove(self, user_id: int):
        e = self.by_user.pop(user_id, None)
        if e and e in self.queue.get(e.key, []):
            self.queue[e.key].remove(e)

    def _expire(self):
        now = time.monotonic()
        for uid, e in list(self.by_user.items()):
            if now - e.last_poll > POLL_TIMEOUT:
                self._remove(uid)
        for uid, (_, at) in list(self.matched.items()):
            if time.time() - at > 120:
                self.matched.pop(uid, None)

    async def search(self, user: dict, game: str, opts: dict | None = None) -> dict:
        key = self.make_key(game, opts)
        uid = user["id"]
        async with self.lock:
            self._expire()
            self.matched.pop(uid, None)
            self._remove(uid)
            waiting = [e for e in self.queue.get(key, []) if e.user["id"] != uid]
            if not waiting:
                e = Entry(user, key)
                self.queue.setdefault(key, []).append(e)
                self.by_user[uid] = e
                return {"status": "searching", "since": int(e.since * 1000)}
            other = waiting[0]
            self._remove(other.user["id"])
        room = await self._start(other, user, key)
        if room is None:
            return await self.search(user, game, opts)
        wait = time.time() - other.since
        self.waits.setdefault(game, deque(maxlen=30)).append(wait)
        self.matched[other.user["id"]] = (room.code, time.time())
        return {"status": "matched", "room": room.to_json(uid)}

    async def _start(self, first: Entry, second: Entry | dict, key: tuple):
        game = key[0]
        rules = None
        if game == "chess":
            rules = {"time": key[1], "color": "random"}
        user2 = second if isinstance(second, dict) else second.user
        try:
            room = await self.manager.create(first.user, game, False, "medium", "private", "1v1", rules)
            room.quick = True
            await self.manager.join(room.code, user2)
            return room
        except RoomError:
            log.exception("Tezkor o'yin xonasini yaratib bo'lmadi")
            return None

    async def poll(self, user_id: int) -> dict:
        async with self.lock:
            m = self.matched.pop(user_id, None)
            if m:
                try:
                    room = self.manager.get(m[0])
                    return {"status": "matched", "room": room.to_json(user_id)}
                except RoomError:
                    return {"status": "none"}
            e = self.by_user.get(user_id)
            if not e:
                return {"status": "none"}
            e.last_poll = time.monotonic()
            return {"status": "searching", "since": int(e.since * 1000)}

    async def cancel(self, user_id: int) -> dict:
        """Qidiruvni to'xtatadi. Raqib shu orada topilgan bo'lsa, o'sha xonani qaytaradi."""
        async with self.lock:
            self._remove(user_id)
            m = self.matched.pop(user_id, None)
        if m:
            try:
                return {"status": "matched", "room": self.manager.get(m[0]).to_json(user_id)}
            except RoomError:
                pass
        return {"status": "none"}

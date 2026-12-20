"""Turnirlar uchun texnik asos: olimpiya tizimi (yutqazgan chiqadi).

Hozircha interfeysga chiqarilmagan. Bu modul:
- o'yinchilarni reyting bo'yicha to'rga joylaydi (kuchlilar oxirgi bosqichgacha uchrashmaydi),
  o'yinchilar soni 2 ning darajasi bo'lmasa, eng kuchlilar keyingi bosqichga to'g'ridan-to'g'ri o'tadi;
- har bir uchrashuv uchun oddiy DAVRA xonasini yaratadi (istalgan 1v1 o'yin: pool, shaxmat, ...);
- xona tugagach g'olibni keyingi bosqichga o'tkazadi va final g'olibini aniqlaydi.
Turnir holati xonalar kabi bazaga saqlanishi mumkin (pickle).
"""
from __future__ import annotations

import logging
import secrets
import time
from dataclasses import dataclass, field

log = logging.getLogger("davra.tournament")


def seed_order(size: int) -> list[int]:
    """Standart joylashuv: size=8 -> [0,7,3,4,1,6,2,5] (1-o'rin 8-o'rin bilan, ...)."""
    order = [0]
    while len(order) < size:
        n = len(order) * 2
        order = [x for s in order for x in (s, n - 1 - s)]
    return order


@dataclass
class Match:
    id: str
    round: int
    a: dict | None = None      # {"id", "name", "photo_url"}
    b: dict | None = None
    winner: int | None = None  # user_id
    room: str | None = None

    def ready(self) -> bool:
        return self.a is not None and self.b is not None and self.winner is None


@dataclass
class Tournament:
    id: str
    game: str
    rules: dict
    players: list[dict]
    rounds: list[list[Match]] = field(default_factory=list)
    status: str = "waiting"    # waiting | playing | finished
    champion: int | None = None
    created_at: float = field(default_factory=time.time)

    def build(self):
        if len(self.players) < 2:
            raise ValueError("Kamida 2 o'yinchi kerak")
        seeded = sorted(self.players, key=lambda p: -p.get("rating", 1000))
        size = 1
        while size < len(seeded):
            size *= 2
        slots = [seeded[i] if i < len(seeded) else None for i in seed_order(size)]
        self.rounds = []
        first = []
        for k in range(size // 2):
            first.append(Match(f"r0m{k}", 0, slots[2 * k], slots[2 * k + 1]))
        self.rounds.append(first)
        r, n = 1, size // 4
        while n >= 1:
            self.rounds.append([Match(f"r{r}m{k}", r) for k in range(n)])
            r, n = r + 1, n // 2
        self.status = "playing"
        # bo'sh juftlik: raqibsiz o'yinchi avtomatik o'tadi
        for m in first:
            if (m.a is None) != (m.b is None):
                self._win(m, (m.a or m.b)["id"])

    def match(self, match_id: str) -> Match:
        for rnd in self.rounds:
            for m in rnd:
                if m.id == match_id:
                    return m
        raise ValueError("Uchrashuv topilmadi")

    def report(self, match_id: str, winner_id: int) -> list[Match]:
        """Natijani yozadi va boshlanishga tayyor bo'lgan yangi uchrashuvlarni qaytaradi."""
        m = self.match(match_id)
        if m.winner is not None:
            return []
        if winner_id not in {p["id"] for p in (m.a, m.b) if p}:
            raise ValueError("G'olib bu uchrashuvda o'ynamagan")
        return self._win(m, winner_id)

    def _win(self, m: Match, winner_id: int) -> list[Match]:
        m.winner = winner_id
        player = m.a if m.a and m.a["id"] == winner_id else m.b
        if m.round == len(self.rounds) - 1:
            self.status = "finished"
            self.champion = winner_id
            return []
        k = int(m.id.split("m")[1])
        nxt = self.rounds[m.round + 1][k // 2]
        if k % 2 == 0:
            nxt.a = player
        else:
            nxt.b = player
        return [nxt] if nxt.ready() else []

    def pending(self) -> list[Match]:
        return [m for rnd in self.rounds for m in rnd if m.ready()]

    def to_json(self) -> dict:
        return {"id": self.id, "game": self.game, "status": self.status, "champion": self.champion,
                "rounds": [[{"id": m.id, "a": m.a, "b": m.b, "winner": m.winner, "room": m.room} for m in rnd]
                           for rnd in self.rounds]}


class TournamentManager:
    """Xonalar menejeri bilan bog'laydi: uchrashuv xonalarini yaratadi va natijani kutadi."""

    def __init__(self, rooms):
        self.rooms = rooms
        self.tournaments: dict[str, Tournament] = {}
        self.by_room: dict[str, tuple[str, str]] = {}
        rooms.finish_hooks.append(self.on_room_finished)

    async def create(self, game: str, players: list[dict], rules: dict | None = None) -> Tournament:
        t = Tournament(secrets.token_hex(4), game, rules or {}, players)
        t.build()
        self.tournaments[t.id] = t
        for m in t.pending():
            await self._start_match(t, m)
        return t

    async def _start_match(self, t: Tournament, m: Match):
        a, b = m.a, m.b
        room = await self.rooms.create({"id": a["id"], "first_name": a.get("name", "")}, t.game,
                                       visibility="private", rules=t.rules)
        room.tournament = t.id
        await self.rooms.join(room.code, {"id": b["id"], "first_name": b.get("name", "")})
        m.room = room.code
        self.by_room[room.code] = (t.id, m.id)

    async def on_room_finished(self, room):
        key = self.by_room.pop(room.code, None)
        if not key:
            return
        t = self.tournaments.get(key[0])
        if not t:
            return
        winner = next((p["user_id"] for p in (room.result or {}).get("players", []) if p["result"] == "win"), None)
        if winner is None:
            # durang: reytingi yuqori (to'rda oldinroq) o'yinchi o'tadi
            m = t.match(key[1])
            winner = m.a["id"]
        for m in t.report(key[1], winner):
            await self._start_match(t, m)

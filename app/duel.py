"""Do'st bilan jonli bahs (yakka o'yinlar uchun): hozircha Minora.

Har o'yinchi o'z telefonida quradi, harakatlari (qavat qo'yildi / tushib ketdi) tartib raqami bilan serverga keladi va
raqibga uzatiladi. Ball va g'olibni server hisoblaydi. Holat faqat xotirada: server qayta yonsa, bahs yo'qoladi.
Qoida: o'yindan chiqib, LEAVE soniyada qaytmagan yutqazadi; ikkalasi ham ekranda bo'lmasa, sanoq boshlanmaydi.
"""
from __future__ import annotations

import asyncio
import logging
import secrets
import time
from dataclasses import dataclass, field

log = logging.getLogger("davra.duel")

GAMES = {"minora"}
LIVES = [3, 2, 1]  # Minora: Oson, O'rta, Qiyin (webapp/minora.js dagi LIVES bilan bir xil)
FLOOR_SEC = 0.45  # qavat tushishining o'zi shuncha vaqt oladi
COUNT = 3.6  # 3, 2, 1
LEAVE = 60  # chiqib ketgan shu ichida qaytmasa, yutqazadi
SLOW = 60  # raqib tugatgach, shuncha vaqt hech narsa qo'ymasa, o'yini yakunlanadi
SILENT = 25  # soniya: shuncha jim qolgan ulanish uzilgan hisoblanadi (mijoz har 8 soniyada ping yuboradi)
KEEP_WAIT, KEEP_END = 1800, 900
ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


class DuelError(Exception):
    pass


def even(d: float) -> float:
    """Qavat qanchalik tekis qo'yilgani: 1 - aniq, 0 - deyarli yarmi chetda."""
    d = abs(d)
    return 1.0 if d < 8 else max(0.0, 1 - (d - 8) / 50)


@dataclass
class Player:
    uid: int
    name: str
    photo: str
    look: str = "kran"
    ws: object = None
    shown: bool = True  # ilova ekranda ochiq
    seen: float = 0
    away: float | None = None  # shu vaqtdan beri o'yinda emas
    lives: int = 0
    log: list = field(default_factory=list)  # [["f", x, d, v] | ["m"]]
    acted: float = 0
    done: bool = False
    left: bool = False
    again: bool = False

    @property
    def on(self) -> bool:
        return self.ws is not None and self.shown

    def result(self) -> dict:
        e = [even(m[2]) for m in self.log if m[0] == "f"]
        return {"n": len(e), "even": round(100 * sum(e) / len(e)) if e else 0, "ball": round(10 * len(e) + 5 * sum(e))}


class Duel:
    def __init__(self, code: str, game: str, lv: int, owner: Player):
        self.code, self.game, self.lv = code, game, lv
        self.owner = owner.uid
        self.players: list[Player] = [owner]
        self.state = "wait"  # wait -> count -> play -> end
        self.go = 0.0
        self.round = 0
        self.win: int | None = None  # g'olib; 0 - durang
        self.touched = time.monotonic()

    def player(self, uid: int) -> Player | None:
        return next((p for p in self.players if p.uid == uid), None)

    def other(self, p: Player) -> Player | None:
        return next((q for q in self.players if q is not p), None)

    def view(self, p: Player, now: float) -> dict:
        def side(q: Player) -> dict:
            return {"name": q.name, "photo": q.photo, "look": q.look, "on": q.on, "lives": q.lives, "log": q.log,
                    "done": q.done, "left": q.left, "again": q.again, **q.result()}
        o = self.other(p)
        return {"type": "duel", "code": self.code, "game": self.game, "lv": self.lv, "state": self.state, "round": self.round,
                "go": round(max(0.0, self.go - now), 2), "you": side(p), "opp": side(o) if o else None,
                "res": None if self.win is None else 0 if self.win == 0 else 1 if self.win == p.uid else -1}


class Duels:
    def __init__(self):
        self.all: dict[str, Duel] = {}
        self.on_end = None  # async (duel) - rekordni bazaga yozish
        self.on_join = None  # async (uid, game, code, name) - ilovada yo'q egasiga xabar

    # ---- xona ----
    def create(self, user: dict, game: str, lv: int) -> Duel:
        if game not in GAMES or lv not in (0, 1, 2):
            raise DuelError("Bunday o'yin yo'q")
        for d in [d for d in self.all.values() if d.owner == user["id"] and len(d.players) == 1]:
            del self.all[d.code]  # hech kim kirmagan eski taklif
        code = next(c for c in iter(lambda: "".join(secrets.choice(ABC) for _ in range(6)), "") if c not in self.all)
        self.all[code] = d = Duel(code, game, lv, self._player(user))
        return d

    @staticmethod
    def _player(user: dict) -> Player:
        return Player(user["id"], str(user.get("first_name") or user.get("username") or "?")[:24], user.get("photo_url") or "")

    def get(self, code: str) -> Duel:
        d = self.all.get(code.upper())
        if not d:
            raise DuelError("Bu o'yin tugagan yoki topilmadi")
        return d

    def enter(self, code: str, user: dict) -> tuple[Duel, Player]:
        d = self.get(code)
        p = d.player(user["id"])
        if not p:
            if len(d.players) > 1:
                raise DuelError("Bu o'yinda joy yo'q")
            p = self._player(user)
            d.players.append(p)
            o = d.other(p)
            if not o.on and self.on_join:
                self._later(self.on_join(o.uid, d.game, d.code, p.name))
        return d, p

    # ---- ulanish ----
    async def connect(self, d: Duel, p: Player, ws, look: str = "", shown: bool = True):
        old, p.ws = p.ws, ws
        if look.isalnum() and len(look) < 12:
            p.look = look
        p.shown, p.seen = shown, time.monotonic()
        if old is not None and old is not ws:
            await self._close(old)
        self._presence(d, p)
        await self.sync(d)

    async def drop(self, d: Duel, p: Player, ws):
        if p.ws is ws:
            p.ws = None
            self._presence(d, p)
            await self.sync(d)

    def _presence(self, d: Duel, p: Player):
        now = d.touched = time.monotonic()
        p.away = None if p.on else (p.away or now)
        if not p.on:
            p.again = False
        self._advance(d, now)

    def _advance(self, d: Duel, now: float) -> bool:
        """Holatni vaqt bo'yicha siljitadi; o'zgarsa True."""
        was = d.state
        if d.state == "count" and not all(p.on for p in d.players):
            d.state = "wait"  # sanoq paytida chiqib ketdi: qaytgach boshidan sanaymiz
        if d.state == "count" and now >= d.go:
            d.state = "play"
        if d.state == "wait" and len(d.players) == 2 and all(p.on for p in d.players):
            self._begin(d, now)
        if d.state == "play":
            for p in d.players:
                o = d.other(p)
                if not p.done and p.away and now - p.away >= LEAVE:
                    p.done = p.left = True
                elif not p.done and o.done and now - max(p.acted, o.acted, d.go) >= SLOW:
                    p.done = True
            if any(p.left for p in d.players) or all(p.done for p in d.players):
                self._finish(d, now)
        return d.state != was

    def _begin(self, d: Duel, now: float):
        d.state, d.go, d.win = "count", now + COUNT, None
        d.round += 1
        for p in d.players:
            p.lives, p.log, p.done, p.left, p.again, p.acted = LIVES[d.lv], [], False, False, False, 0

    def _finish(self, d: Duel, now: float):
        d.state, d.touched = "end", now
        a, b = d.players
        if a.left != b.left:
            d.win = b.uid if a.left else a.uid
        else:
            x, y = (a.result(), b.result())
            x, y = (x["ball"], x["n"]), (y["ball"], y["n"])
            d.win = 0 if x == y else a.uid if x > y else b.uid
        if self.on_end:
            self._later(self.on_end(d))

    # ---- xabarlar ----
    async def message(self, d: Duel, p: Player, msg: dict):
        now = time.monotonic()
        p.seen = d.touched = now
        kind = msg.get("type")
        if kind == "ping":
            await self._send(p, {"type": "pong"})
        elif kind == "shown":
            p.shown = bool(msg.get("on"))
            self._presence(d, p)
            await self.sync(d)
        elif kind == "ev":
            if self._advance(d, now):
                await self.sync(d)
            await self._event(d, p, msg, now)
        elif kind == "again" and d.state == "end":
            p.again = True
            if len(d.players) == 2 and all(q.again and q.on for q in d.players):
                self._begin(d, now)
            await self.sync(d)

    async def _event(self, d: Duel, p: Player, msg: dict, now: float):
        i, e = msg.get("i"), msg.get("e")
        if d.state != "play" or msg.get("round") != d.round or p.done or i != len(p.log) or not isinstance(e, list) or not e:
            return  # takror yoki kechikkan xabar: mijoz qayta ulanganda o'zi moslashadi
        if e[0] == "m":
            p.lives -= 1
            p.log.append(["m"])
        elif e[0] == "f" and len(e) == 4:
            try:
                x, dx, v = float(e[1]), float(e[2]), int(e[3])
            except (TypeError, ValueError, OverflowError):
                return
            n = sum(m[0] == "f" for m in p.log)
            if not (abs(x) < 1e5 and abs(dx) <= 60 and 0 <= v <= 6) or (n + 1) * FLOOR_SEC > now - d.go + 1 or len(p.log) > 2000:
                return
            p.log.append(["f", round(x, 1), round(dx, 1), v])
            if v == 6 and abs(dx) < 8 and n % 12 == 11:  # choyxona: yo'qotilgan imkon qaytadi
                p.lives = min(LIVES[d.lv], p.lives + 1)
        else:
            return
        p.acted = now
        if p.lives <= 0:
            p.done = True
        o = d.other(p)
        await self._send(o, {"type": "ev", "round": d.round, "i": len(p.log) - 1, "e": p.log[-1], "lives": p.lives})
        if p.done:
            self._advance(d, now)
            await self.sync(d)

    async def sync(self, d: Duel):
        now = time.monotonic()
        for p in list(d.players):
            await self._send(p, d.view(p, now))

    async def tick(self):
        now = time.monotonic()
        for d in list(self.all.values()):
            for p in d.players:
                if p.ws is not None and now - p.seen > SILENT:
                    ws, p.ws = p.ws, None
                    self._later(self._close(ws))
                    p.away = p.away or now
            if self._advance(d, now):
                await self.sync(d)
            if d.state in ("wait", "end") and now - d.touched > (KEEP_WAIT if d.state == "wait" else KEEP_END):
                self.all.pop(d.code, None)
                for p in d.players:
                    if p.ws is not None:
                        self._later(self._close(p.ws, 4404))

    # ---- yordamchi ----
    @staticmethod
    async def _send(p: Player | None, data: dict):
        if p is None or p.ws is None:
            return
        try:
            await asyncio.wait_for(p.ws.send_json(data), 5)
        except Exception:  # uzilgan ulanish: o'qish tomoni o'zi drop() chaqiradi
            pass

    @staticmethod
    async def _close(ws, code: int = 4409):
        try:
            await asyncio.wait_for(ws.close(code=code), 5)
        except Exception:
            pass

    @staticmethod
    def _later(coro):
        async def run():
            try:
                await coro
            except Exception:
                log.exception("Duel fon ishi")
        t = asyncio.ensure_future(run())
        _tasks.add(t)
        t.add_done_callback(_tasks.discard)


_tasks: set = set()
duels = Duels()

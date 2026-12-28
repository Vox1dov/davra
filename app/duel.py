"""Do'st bilan jonli bahs (yakka o'yinlar uchun): Minora (Duel) va Quvlashmachoq (Chase).

Minora: har o'yinchi o'z telefonida quradi, harakatlari (qavat qo'yildi / tushib ketdi) tartib raqami bilan serverga keladi va
raqibga uzatiladi. Ball va g'olibni server hisoblaydi. Holat faqat xotirada: server qayta yonsa, bahs yo'qoladi.
Qoida: o'yindan chiqib, LEAVE soniyada qaytmagan yutqazadi; ikkalasi ham ekranda bo'lmasa, sanoq boshlanmaydi.
"""
from __future__ import annotations

import asyncio
import logging
import secrets
import time
from dataclasses import dataclass, field

from .chat import Chat

log = logging.getLogger("davra.duel")

LIVES = [3, 2, 1]  # Minora: Oson, O'rta, Qiyin (webapp/minora.js dagi LIVES bilan bir xil)
FLOOR_SEC = 0.45  # qavat tushishining o'zi shuncha vaqt oladi
COUNT = 3.6  # 3, 2, 1
LEAVE = 60  # chiqib ketgan shu ichida qaytmasa, yutqazadi
SLOW = 60  # raqib tugatgach, shuncha vaqt hech narsa qo'ymasa, o'yini yakunlanadi
BREAK = 7.0  # Quvlashmachoq: raundlar orasi (yiqilish sahnasi va natija ko'rinib turadi)
SPEED = [11.5, 13.5, 16]  # Quvlashmachoq tezligi (webapp/qochdi.js dagi CF.sp bilan bir xil)
SILENT = 25  # soniya: shuncha jim qolgan ulanish uzilgan hisoblanadi (mijoz har 8 soniyada ping yuboradi)
KEEP_WAIT, KEEP_END = 1800, 900
ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


class DuelError(Exception):
    pass


def even(d: float) -> float:
    """Qavat qanchalik tekis qo'yilgani: 1 - aniq, 0 - deyarli yarmi chetda."""
    d = abs(d)
    return 1.0 if d < 8 else max(0.0, 1 - (d - 8) / 50)


def meters(lv: int, t: float) -> float:
    """Quvlashmachoqda t soniyada bosilgan yo'l (webapp/qochdi.js dagi way() bilan bir xil)."""
    a = t * t / 90 if t < 45 else 22.5 + t - 45
    u = max(0.0, t - 45)
    b = u * u / 240 if u < 120 else 60 + u - 120
    return SPEED[lv] * (t + 0.28 * a + 0.3 * b)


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
        self.stranger = False  # online raqib bilan (app/online.py)
        self.bal: dict[int, dict] = {}  # o'yin bali o'zgarishi (natija bazaga yozilgach to'ladi)
        self.chat = Chat()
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
                "bal": self.bal.get(p.uid),
                "res": None if self.win is None else 0 if self.win == 0 else 1 if self.win == p.uid else -1}


    # --- Minora qoidalari ---
    def advance(self, now: float):
        if self.state == "count" and not self.all_on():
            self.state = "wait"  # sanoq paytida chiqib ketdi: qaytgach boshidan sanaymiz
        if self.state == "count" and now >= self.go:
            self.state = "play"
        if self.state == "wait" and self.all_on():
            self.begin(now)
        if self.state == "play":
            for p in self.players:
                o = self.other(p)
                if not p.done and p.away and now - p.away >= LEAVE:
                    p.done = p.left = True
                elif not p.done and o.done and now - max(p.acted, o.acted, self.go) >= SLOW:
                    p.done = True
            if any(p.left for p in self.players) or all(p.done for p in self.players):
                self.finish(now)

    def all_on(self) -> bool:
        return len(self.players) == 2 and all(p.on for p in self.players)

    def begin(self, now: float):
        self.state, self.go, self.win, self.bal = "count", now + COUNT, None, {}
        self.round += 1
        for p in self.players:
            p.lives, p.log, p.done, p.left, p.again, p.acted = LIVES[self.lv], [], False, False, False, 0

    def finish(self, now: float):
        self.state, self.touched = "end", now
        a, b = self.players
        x, y = self.total(a), self.total(b)
        self.win = (b.uid if a.left else a.uid) if a.left != b.left else 0 if x == y else a.uid if x > y else b.uid

    def total(self, p: Player) -> tuple:
        r = p.result()
        return r["ball"], r["n"]


class Chase(Duel):
    """Quvlashmachoq: 2 raund, biri qochadi, biri quvlaydi. Yo'l ikkala telefonda bitta urug'dan (seed) chiziladi.

    Orani (gap) qochayotgan odamning telefoni hisoblaydi, to'siqqa urilganini har kim o'zi xabar qiladi: birinchi kelgan
    xabar raundni tugatadi. Kimdir chiqsa, o'yin to'xtab turadi va qaytgach shu joydan (T, G) davom etadi.
    """
    START_GAP = 0.6

    def __init__(self, *a):
        super().__init__(*a)
        self.leg = 0  # 0 - hali boshlanmagan, 1-2 - raund
        self.turn = 0  # har sanoqda oshadi: eski xabarlar aralashmasin
        self.seed, self.T, self.T0, self.G = 0, 0.0, 0.0, self.START_GAP
        self.score: dict[int, int] = {}
        self.dist: dict[int, float] = {}
        self.last: dict | None = None
        self.over = False  # raund tugadi, tanaffus

    def runner(self) -> Player:
        a, b = self.players
        return a if (self.leg + self.round) % 2 == 0 else b  # 1-o'yin 1-raundda taklif qilgan odam qochadi

    def view(self, p: Player, now: float) -> dict:
        v = super().view(p, now)
        o = self.other(p)
        v |= {"leg": self.leg, "turn": self.turn, "seed": self.seed, "T": round(self.T, 3), "G": round(self.G, 4)}
        if o and self.leg:
            r = self.runner()
            v |= {"role": "run" if r is p else "chase", "sc": [self.score.get(q.uid, 0) for q in (p, o)],
                  "m": [round(self.dist.get(q.uid, 0)) for q in (p, o)],
                  "last": self.last and {**self.last, "win": self.last["win"] == p.uid, "role": "run" if self.last["run"] == p.uid else "chase"}}
        return v

    def advance(self, now: float):
        if self.leg and self.state != "end":
            for p in self.players:
                if p.away and now - p.away >= LEAVE:
                    p.left = True
            if any(p.left for p in self.players):
                return self.finish(now)
        if self.state == "break" and now >= self.go:
            self.state = "wait"
        if self.state in ("count", "play") and not self.all_on():
            self.state = "wait"
        if self.state == "count" and now >= self.go:
            self.state = "play"
        if self.state == "wait" and self.all_on():
            if self.leg:
                self.count(now)
            else:
                self.begin(now)

    def begin(self, now: float):
        super().begin(now)
        self.score, self.dist, self.last = {}, {}, None
        self.leg, self.over = 0, True
        self.count(now)

    def count(self, now: float):
        if self.over:
            self.leg, self.over = self.leg + 1, False
            self.T, self.G, self.seed = 0.0, self.START_GAP, secrets.randbelow(2**31)
            for p in self.players:
                p.again = False
        self.state, self.go, self.T0 = "count", now + COUNT, self.T
        self.turn += 1

    def end_leg(self, k: str, ob: str, now: float):
        """k: nev - Nevara urildi, catch - tutildi, bob - Bobo urildi."""
        r = self.runner()
        w = r if k == "bob" else self.other(r)
        self.score[w.uid] = self.score.get(w.uid, 0) + 1
        self.dist[r.uid] = meters(self.lv, self.T)
        self.last = {"k": k, "ob": ob, "win": w.uid, "run": r.uid}
        self.over = True
        if self.leg >= 2:
            self.finish(now)
        else:
            self.state, self.go = "break", now + BREAK

    def total(self, p: Player) -> tuple:
        return self.score.get(p.uid, 0), round(self.dist.get(p.uid, 0))


GAMES = {"minora": Duel, "qochdi": Chase}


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
        self.all[code] = d = GAMES[game](code, game, lv, self._player(user))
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
            if not o.on and self.on_join and not d.stranger:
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
        await self._chat(d, p)

    async def _chat(self, d: Duel, p: Player, msg: dict | None = None):
        send = lambda uid, data: self._send(d.player(uid), data)
        if msg is None:
            await d.chat.hello(p.uid, send)
        else:
            await d.chat.handle(p.uid, {q.uid: (q.name, i) for i, q in enumerate(d.players)}, send, msg, d.game)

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
        d.advance(now)
        if d.state != was:
            self._ended(d)
        return d.state != was

    def _ended(self, d: Duel):
        if d.state == "end" and self.on_end:
            self._later(self.on_end(d))

    # ---- xabarlar ----
    async def message(self, d: Duel, p: Player, msg: dict):
        now = time.monotonic()
        p.seen = d.touched = now
        kind = msg.get("type")
        if kind == "ping":
            await self._send(p, {"type": "pong"})
        elif kind == "chat":
            await self._chat(d, p, msg)
        elif kind == "shown":
            p.shown = bool(msg.get("on"))
            self._presence(d, p)
            await self.sync(d)
        elif kind == "ev":
            if self._advance(d, now):
                await self.sync(d)
            await self._event(d, p, msg, now)
        elif kind in ("q", "fin") and d.game == "qochdi":
            if self._advance(d, now):
                await self.sync(d)
            await self._chase(d, p, msg, now)
        elif kind == "again" and d.state == "end":
            p.again = True
            if d.all_on() and all(q.again for q in d.players):
                d.begin(now)
            await self.sync(d)
        elif kind == "again" and d.state == "break":  # raund orasi: ikkalasi "Davom etish"ni bossa, kutmasdan boshlanadi
            p.again = True
            if d.all_on() and all(q.again for q in d.players):
                d.go = now
                self._advance(d, now)
            await self.sync(d)

    async def _event(self, d: Duel, p: Player, msg: dict, now: float):
        i, e = msg.get("i"), msg.get("e")
        if d.game != "minora" or d.state != "play" or msg.get("round") != d.round or p.done or i != len(p.log) or not isinstance(e, list) or not e:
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

    async def _chase(self, d: Chase, p: Player, msg: dict, now: float):
        if d.state != "play" or msg.get("turn") != d.turn:
            return
        num = lambda k, lo, hi: float(v) if type(v := msg.get(k)) in (int, float) and lo <= v <= hi else None
        run = d.runner() is p
        t, g = num("T", 0, 7200), num("G", 0, 1)
        if run and t is not None:
            d.T = max(d.T, min(t, d.T0 + now - d.go + 1))
        if run and g is not None:
            d.G = g
        if msg["type"] == "fin":
            k, ob = msg.get("k"), str(msg.get("ob") or "")[:8]
            if k in (("nev", "catch") if run else ("bob",)):
                d.end_leg(k, ob if ob.isalpha() else "", now)
                self._ended(d)
                await self.sync(d)
            return
        out = {"type": "q", "turn": d.turn}
        e, push = msg.get("e"), num("P", -1000, 1000)
        if isinstance(e, list) and len(e) == 3 and e[0] in ("l", "s", "u", "d", "p") and all(isinstance(x, (int, float, str)) for x in e) and len(str(e)) < 80:
            out["e"] = e
        if run and g is not None:
            out["G"] = g
        if not run and push is not None:
            out["P"] = push
        if len(out) > 2:
            await self._send(d.other(p), out)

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
    async def _send(self, p: Player | None, data: dict):
        if p is None or p.ws is None:
            return
        ws = p.ws
        try:
            await asyncio.wait_for(ws.send_json(data), 5)
        except TimeoutError:  # interneti qotgan: ulanishni uzamiz, telefon o'zi qayta ulanib, holatni to'liq oladi
            self._later(self._close(ws, 1011))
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

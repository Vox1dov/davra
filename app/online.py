"""Online raqiblar: o'yinlarni belgilab turgan odamlar ro'yxati, chaqiruv va o'yinni boshlash.

Foydalanuvchi qarorlari:
- ro'yxatda faqat hozir ilovada turgan haqiqiy odamlar (bot hech qachon qo'shilmaydi), Telegramga xabar yuborilmaydi;
- boshqa odam bilan o'ynayotganga taklif kelmaydi, u ro'yxatda ham ko'rinmaydi; o'yini tugagach qidiruv davom etadi;
- bot bilan o'ynayotgan taklifni qabul qilsa, bot o'yini balsiz yopiladi.

Mijoz har bir necha soniyada poll() qiladi: shu bilan "ilovadaman" deydi va yangiliklarni oladi. Holat xotirada.
"""
from __future__ import annotations

import logging
import secrets
import time
from dataclasses import dataclass, field

from . import bal, db
from .duel import duels
from .rooms import FLEX_FMT, FRIENDS, RoomError, RoomManager, _display_name

log = logging.getLogger("davra.online")

GONE = 30.0  # shuncha soniya so'ramagan odam ilovadan chiqqan hisoblanadi
INVITE = 20.0  # taklif shuncha soniya turadi
GO_KEEP = 15.0  # boshlangan o'yin shuncha soniya qayta aytiladi (javob yo'qolgan bo'lsa); ilova bir marta ochadi
FRESH = 10.0  # taklif yuborgan odam shuncha soniya jim bo'lsa, u bilan o'yin boshlanmaydi
AGAIN = 60.0  # "Yo'q" degan odamni shuncha soniya qayta chaqirib bo'lmaydi
BAL_FRESH = 30.0
LEFT_GAME = 120.0  # odam bilan o'yindan chiqqan, lekin o'yin hali tirik: shuncha vaqt band
ROWS = 30
SOLO = ("minora", "qochdi")


@dataclass
class Seeker:
    user: dict
    games: tuple[str, ...]
    key: str = field(default_factory=lambda: secrets.token_hex(6))  # boshqalarga user_id o'rniga shu ko'rinadi
    since: float = field(default_factory=time.monotonic)
    seen: float = field(default_factory=time.monotonic)
    bals: dict[str, int] = field(default_factory=dict)
    bal_at: float = 0.0
    news: dict | None = None  # yuborgan taklifining natijasi: {status, name}
    go: dict | None = None  # boshlangan o'yin
    go_at: float = 0.0

    @property
    def uid(self) -> int:
        return self.user["id"]


@dataclass
class Invite:
    frm: Seeker
    to: Seeker
    game: str
    id: str = field(default_factory=lambda: secrets.token_hex(6))
    at: float = field(default_factory=time.monotonic)


class Online:
    def __init__(self, manager: RoomManager):
        self.manager = manager
        self.all: dict[int, Seeker] = {}
        self.invites: dict[str, Invite] = {}
        self.refused: dict[tuple[int, int], float] = {}  # (chaqirgan, rad etgan) -> vaqt

    # ---------- holat ----------

    def busy(self, uid: int) -> bool:
        """Boshqa odam bilan o'ynayaptimi."""
        now = time.time()
        for r in self.manager.rooms.values():
            if (r.status == "playing" and not r.vs_bot and r.player(uid) and uid not in r.subs
                    and (r.sockets.get(uid) or now - r.act_at < LEFT_GAME)):
                return True
        return any(len(d.players) == 2 and d.state != "end" and d.player(uid) for d in duels.all.values())

    def _expire(self):
        now = time.monotonic()
        for uid in [u for u, s in self.all.items() if now - s.seen > GONE]:
            del self.all[uid]
        for k, v in list(self.invites.items()):
            if self.all.get(v.to.uid) is not v.to or self.all.get(v.frm.uid) is not v.frm or now - v.at > INVITE:
                self._drop(k, "silent")
        self.refused = {k: t for k, t in self.refused.items() if now - t < AGAIN}

    def _drop(self, key: str, status: str):
        v = self.invites.pop(key, None)
        if v:
            v.frm.news = {"status": status, "name": _display_name(v.to.user)}

    def _me(self, uid: int) -> Seeker:
        self._expire()
        s = self.all.get(uid)
        if not s:
            raise RoomError("Qidiruv to'xtagan. Qayta boshlang")
        return s

    # ---------- so'rovlar ----------

    async def poll(self, user: dict, games: list[str]) -> dict:
        self._expire()
        games = tuple(g for g in bal.GAMES if g in games)
        if not games:
            raise RoomError("Kamida bitta o'yin belgilang")
        me = self.all.get(user["id"])
        if not me:
            me = self.all[user["id"]] = Seeker(user, games)
        me.user, me.games, me.seen = user, games, time.monotonic()
        if time.monotonic() - me.bal_at > BAL_FRESH:
            me.bal_at = time.monotonic()
            me.bals = await db.bal_all(me.uid)
        busy = self.busy(me.uid)
        for k, v in list(self.invites.items()):
            if v.to is me and (busy or v.game not in games):
                self._drop(k, "silent")
        inv = next((v for v in self.invites.values() if v.to is me), None)
        sent = next((v for v in self.invites.values() if v.frm is me), None)
        news, me.news = me.news, None
        go = me.go if time.monotonic() - me.go_at < GO_KEEP else None
        rows = [] if busy else [self._row(s, games) for s in sorted(self.all.values(), key=lambda s: s.since)
                                if s is not me and set(s.games) & set(games) and not self.busy(s.uid)]
        now = time.monotonic()
        return {
            "rows": rows[:ROWS], "count": len(rows), "busy": busy,
            "invite": inv and {"id": inv.id, "name": _display_name(inv.frm.user), "photo_url": inv.frm.user.get("photo_url") or "",
                               "game": inv.game, "bal": inv.frm.bals.get(inv.game, bal.START),
                               "left": round(INVITE - (now - inv.at), 1), "ttl": INVITE},
            "sent": sent and {"key": sent.to.key, "game": sent.game},
            "news": news,
            "go": go and self._go_json(go, me.uid),
        }

    @staticmethod
    def _row(s: Seeker, games: tuple[str, ...]) -> dict:
        return {"key": s.key, "name": _display_name(s.user), "photo_url": s.user.get("photo_url") or "",
                "games": [{"g": g, "bal": s.bals.get(g, bal.START)} for g in games if g in s.games]}

    def stop(self, uid: int):
        s = self.all.pop(uid, None)
        if s:
            self._expire()

    async def invite(self, uid: int, key: str, game: str) -> dict:
        me = self._me(uid)
        to = next((s for s in self.all.values() if s.key == key), None)
        if self.busy(uid):
            raise RoomError("Avval boshlangan o'yinni tugating")
        if not to or to is me or self.busy(to.uid):
            raise RoomError("Raqib hozir band yoki chiqib ketdi")
        if game not in me.games or game not in to.games:
            raise RoomError("Raqib bu o'yinni tanlamagan")
        back = next((v for v in self.invites.values() if v.frm is to and v.to is me), None)
        if back and back.game == game:  # ikkalasi bir vaqtda chaqirdi: darrov boshlanadi
            return await self.answer(uid, back.id, True)
        if (uid, to.uid) in self.refused:
            raise RoomError("Bu raqib hozir o'ynamoqchi emas")
        for k, v in list(self.invites.items()):
            if v.frm is me:
                self.invites.pop(k)
        if any(v.to is to for v in self.invites.values()):
            raise RoomError("Raqibni hozir boshqa odam chaqiryapti")
        v = Invite(me, to, game)
        self.invites[v.id] = v
        me.news = None
        return {"sent": {"key": to.key, "game": game}, "go": None}

    async def answer(self, uid: int, invite_id: str, ok: bool) -> dict:
        me = self._me(uid)
        v = self.invites.get(invite_id)
        if not v or v.to is not me:
            if ok:
                raise RoomError("Taklif eskirdi")
            return {"go": None}
        if not ok:
            self.refused[v.frm.uid, uid] = time.monotonic()
            self._drop(v.id, "no")
            return {"go": None}
        del self.invites[v.id]
        if self.busy(uid) or self.busy(v.frm.uid) or time.monotonic() - v.frm.seen > FRESH:
            raise RoomError("Raqib hozir band yoki chiqib ketdi")
        for k, w in list(self.invites.items()):  # ikkalasining boshqa takliflari bekor
            if any(s is me or s is v.frm for s in (w.frm, w.to)):
                self._drop(k, "silent")
        go = await self._start(v.frm.user, me.user, v.game)
        for s in (me, v.frm):
            s.go, s.go_at, s.news = go, time.monotonic(), None
        return {"go": self._go_json(go, uid)}

    # ---------- o'yin ----------

    async def _start(self, a: dict, b: dict, game: str) -> dict:
        for u in (a, b):
            await self.manager.drop_bot_rooms(u["id"])
        if game in SOLO:
            d = duels.create(a, game, 1)
            d.stranger = True
            duels.enter(d.code, b)
            log.info("Online: %s bahsi %s", game, d.code)
            return {"game": game, "duel": d.code}
        room = await self.manager.create(a, game, False, "medium", "private", FRIENDS if game in FLEX_FMT else "1v1")
        room.stranger = True
        await self.manager.join(room.code, b)
        if room.flex:
            await self.manager.start(room.code, a["id"])
        log.info("Online: %s xonasi %s", game, room.code)
        return {"game": game, "room": room.code}

    def _go_json(self, go: dict, uid: int) -> dict | None:
        """Tugagan o'yin qayta aytilmaydi: ilova uni ikkinchi marta ochib yuborardi."""
        if "duel" in go:
            d = duels.all.get(go["duel"])
            return go if d and d.state != "end" else None
        room = self.manager.rooms.get(go["room"])
        return {"game": go["game"], "room": room.to_json(uid)} if room and room.status == "playing" else None

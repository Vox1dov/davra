"""O'yin ichidagi yozishuv: tozalash (so'kinish, havola, raqam), tarqatish, shikoyat.

Xabarlar bazaga yozilmaydi: faqat xotirada, o'yin xonasi bilan birga yo'qoladi. Shikoyat bosilsa, oxirgilari adminga boradi.
"""
from __future__ import annotations

import logging
import re
import time
import unicodedata
from collections import deque

from . import db

log = logging.getLogger(__name__)

MAX_LEN = 120
KEEP = 30  # qayta ulangan o'yinchiga ko'rsatiladigan oxirgi xabarlar
RATE, RATE_SEC = 6, 10  # 10 soniyada 6 tadan ko'p emas

on_report = None  # async (kim: dict, kimdan: dict, o'yin, matnlar) - adminga xabar (app/bot.py)

LINK = re.compile(r"https?:|www\.|\bt\.me\b|\b[\w-]{2,}\.(?:com|ru|uz|net|org|me|io|info|xyz|site|online|app|link|рф)\b|@\w{3,}", re.I)
PHONE = re.compile(r"(?:\d[\s().+_-]*){7,}")
WORD = re.compile(r"[^\W_]+(?:'[^\W_]+)*")
SPACED = re.compile(r"(?<![^\W_])[^\W\d_](?:[\s.*_-]+[^\W\d_]){2,}(?![^\W_])")  # "s u k a"
LEET = str.maketrans("013457$", "oieasts")
# butun so'z mos kelishi kerak: "ko'tar", "sikl", "Nigora" kabi oddiy so'zlar tushmasin
BAD = re.compile(
    r"am(?:ing|ingni|ingga|cha|chang)|qo'?toq.*|qutoq.*|ko't(?:i|ing|ingni|ingga|ini|inga|vachcha)?|jalab.*|jalap.*"
    r"|sik(?:t[iy]r|am|ay|ish|ib|il|dim|ding|di|aman|ey).*|dalba[yn].*|haromi.*|xaromi.*|fohisha.*|o?n[ae]ngni|enangni|onangni|onengni"
    r"|s[uy]ka|suk[ai]|suchk[ai]|blya|blyat.*|blyad.*|[xh]uy(?:ov.*|nya.*|ni|la.*|lo.*|)|na[xh]uy|po[xh]uy|pid[oa]r.*|pidr.*|p[ie]zd.*"
    r"|g[ao]ndon.*|muda[ck].*|shlyu[xh].*|dolbo?[ey]b.*|y?eban.*|y?ebat.*|y?eblan.*|yoban.*|zaeb.*"
    r"|fuck.*|motherfuck.*|shit|bitch.*|cunt|dick|ashole|niger|niga"
    r"|бля|бляд.*|блят.*|хуй.*|ху[еёи].*|нахуй|похуй|.*пизд.*|(?:за|вы|у|по|на|разъ|съ|отъ)?[её]б[аеёлнуи].*|сука|суки|суку|сучк.*"
    r"|пид[оа]р.*|пидр.*|муда[кч].*|г[ао]ндон.*|шлюх.*|д[оа]лб[оа][её]б.*|жалаб.*|жалап.*|қўтоқ.*|кутак.*|котак.*|сик(?:т[иы]р|ам|ай|иш).*"
    r"|(?:она|эна)нг(?:ни|ди)")


class Blocked(Exception):
    """Xabar yuborilmaydi; matni - sabab kodi (ilovada `ch_e_<kod>`)."""


def _bad(word: str) -> bool:
    w = word.lower()
    if not w.isdigit():
        w = w.translate(LEET)
    return bool(BAD.fullmatch(w) or BAD.fullmatch(re.sub(r"(.)\1+", r"\1", w)))


def clean(text: str) -> str:
    """Yuboriladigan matn. Havola va raqam bo'lsa Blocked, so'kinish yulduzchaga aylanadi."""
    text = unicodedata.normalize("NFC", text[:1000])
    text = "".join(" " if c in "\n\r\t" else c for c in text
                   if c in "\n\r\t\u200d\ufe0f" or unicodedata.category(c) not in ("Cc", "Cf", "Cs", "Co", "Cn", "Mn", "Me"))
    text = re.sub("[ʻʼ‘’`´]", "'", text)
    text = re.sub(r"\s+", " ", text).strip()[:MAX_LEN]
    if not text.strip("\u200d\ufe0f "):
        raise Blocked("empty")
    if LINK.search(text) or PHONE.search(text):
        raise Blocked("link")
    hide = lambda m: "***" if _bad(m.group()) else m.group()
    text = SPACED.sub(lambda m: "***" if _bad(re.sub(r"[\W_]+", "", m.group())) else m.group(), text)
    return WORD.sub(hide, text)


class Chat:
    """Bitta o'yin xonasining yozishuvi. `people` - xonadagi odamlar {uid: (ism, o'rin)}, `send(uid, xabar)`."""

    def __init__(self):
        self.log: deque[dict] = deque(maxlen=KEEP)
        self.off: set[int] = set()  # xabar olishni o'chirganlar
        self.times: dict[int, deque] = {}
        self.reported: set[tuple[int, int]] = set()
        self.n = 0

    @staticmethod
    def _view(m: dict, uid: int) -> dict:
        return {"i": m["i"], "name": m["name"], "seat": m["seat"], "me": m["uid"] == uid, "text": m["text"]}

    async def hello(self, uid: int, send):
        """Ulanganda: oldingi xabarlar (qayta ulangan yoki kech kirgan o'yinchi uchun)."""
        if self.log and uid not in self.off:
            await send(uid, {"type": "chat", "all": [self._view(m, uid) for m in self.log]})

    async def handle(self, uid: int, people: dict, send, msg: dict, game: str = ""):
        if uid not in people or len(people) < 2:
            return
        if "off" in msg:
            (self.off.add if msg["off"] else self.off.discard)(uid)
        elif "report" in msg:
            await self._report(uid, people, msg["report"], game)
        elif isinstance(msg.get("text"), str):
            try:
                await self._say(uid, people, send, msg["text"])
            except Blocked as e:
                await send(uid, {"type": "chat", "err": str(e)})

    async def _say(self, uid: int, people: dict, send, text: str):
        text = clean(text)
        now, q = time.monotonic(), self.times.setdefault(uid, deque(maxlen=RATE))
        if len(q) == RATE and now - q[0] < RATE_SEC:
            raise Blocked("fast")
        if await db.chat_banned(uid):
            raise Blocked("ban")
        to = [u for u in people if u == uid or u not in self.off]
        if len(to) < 2:
            raise Blocked("off")
        q.append(now)
        self.n += 1
        name, seat = people[uid]
        m = {"i": self.n, "uid": uid, "name": name, "seat": seat, "text": text}
        self.log.append(m)
        for u in to:
            await send(u, {"type": "chat", "m": self._view(m, u)})

    async def _report(self, uid: int, people: dict, i, game: str):
        """`i` - shikoyat qilinayotgan odamning istalgan xabari raqami (foydalanuvchi ID si ilovaga berilmaydi)."""
        m = next((m for m in self.log if m["i"] == i and m["uid"] != uid), None)
        if not m or (uid, m["uid"]) in self.reported:
            return
        self.reported.add((uid, m["uid"]))
        if on_report:
            try:
                await on_report((uid, people[uid][0]), (m["uid"], m["name"]), game,
                                [(x["name"], x["text"]) for x in list(self.log)[-12:]])
            except Exception:
                log.exception("Shikoyat adminga yetib bormadi")

"""Shashka jumboqlari: Instagram videosidagi holatlar. Yechimni ilovaning o'z qoidalari hisoblaydi.

Oqlar yuradi va `k` yurishda yutadi. Har bir jumboqda yagona yechim bor: qoralarning javobi majburiy bitta,
oqlarning har yurishida esa bittagina yutuqli yurish. Shunday bo'lmasa, `build` ValueError beradi.
"""
import re
from datetime import datetime, timezone

from .checkers import apply_move, legal_moves

STYLES = ("wood", "green", "blue", "ruby", "rish", "marble")  # webapp/board/<nom>_d.jpg, _l.jpg
PIECES = ("p1", "p2", "p3", "std", "uz", "wood")  # webapp/checkers/<nom>_w.webp, _b.webp, _kw.webp

# Instagramdagi raqami: (doska, donalar, necha yurishda, holat 8-qatordan 1-qatorga)
BASE = {
    1: ("wood", "p1", 2, "......../......../.b.b.b../......../.b...b.w/......../.w...w../w...w..."),
    2: ("green", "p1", 2, "......../......../...b.b../w......./...b.w.b/......../.w...w../......w."),
    3: ("blue", "p1", 2, "......../......b./.b....../......b./...w.b../w.....b./.......w/w...w..."),
    4: ("ruby", "std", 2, "......../..b.b.b./......../......w./...w..../b.w.w.w./......../........"),
    5: ("rish", "p1", 2, "......../..b.b.b./......../..b...../.b...w.w/....w.../......../....w..."),
    6: ("marble", "p2", 2, "......../....b.b./......../..b...b./.....b../......b./.w.w...w/w......."),
    7: ("ruby", "p1", 4, "......../..b.b.../......../b...b.../...b.b.w/w......./.w.w.w../w......."),
    8: ("blue", "p1", 3, "......../..b.b.b./......../......b./......../b.w...w./.....w.w/......w."),
}

# Shashka bali: 1-55% qiyin - 1, 56-80% - 2, 81-100% - 3 (yozilmagani 1)
BAL = {7: 3, 8: 2}

# "Yangi" belgisi uchun yuklangan vaqti (Toshkentda 28-dekabr 00:00); admin qo'shganlarining vaqti bazada
ADDED = dict.fromkeys((7, 8), datetime(2026, 12, 27, 19, tzinfo=timezone.utc).timestamp())
DAY = 86400


def _sq(p) -> str:
    return "abcdefgh"[p[1]] + str(8 - p[0])


def _board(rows: str):
    return [list(r) for r in rows.split("/")]


def _rows(board) -> str:
    return "/".join("".join(r) for r in board)


def _wins(rows: str, k: int, memo: dict) -> list:
    """Oqlar k yurish ichida majburan yutadigan yurishlar."""
    if (rows, k) in memo:
        return memo[rows, k]
    out = []
    for m in legal_moves(_board(rows), "w"):
        after = apply_move(_board(rows), m)
        replies = legal_moves(after, "b")
        if not replies or (k > 1 and all(_wins(_rows(apply_move(after, q)), k - 1, memo) for q in replies)):
            out.append(m)
    memo[rows, k] = out
    return out


def build(n: int, style: str, pieces: str, k: int, rows: str, bal: int = 1) -> dict:
    """Jumboqni tekshiradi va ilovaga kerakli ma'lumotni tayyorlaydi (yechim va har yurishdagi mumkin yurishlar)."""
    if style not in STYLES or pieces not in PIECES:
        raise ValueError("doska yoki dona nomi noto'g'ri")
    if not (1 <= n <= 9999 and 1 <= k <= 5):
        raise ValueError("raqam yoki yurishlar soni noto'g'ri")
    if bal not in (1, 2, 3):
        raise ValueError("bal 1, 2 yoki 3 bo'lishi kerak")
    if not re.fullmatch(r"(?:[.wb]{8}/){7}[.wb]{8}", rows):
        raise ValueError("doskadagi holat noto'g'ri yozilgan")
    b = _board(rows)
    if any(b[y][x] != "." and (x + y) % 2 == 0 for y in range(8) for x in range(8)) or "w" in rows[:8] or "b" in rows[-8:]:
        raise ValueError("dona turolmaydigan katakda")
    if max(rows.count("w"), rows.count("b")) > 12:
        raise ValueError("dona juda ko'p")
    memo: dict = {}
    if k > 1 and _wins(rows, k - 1, memo):
        raise ValueError(f"{k} yurishdan ham tezroq yutsa bo'ladi")
    now, line, moves = rows, [], []
    for left in range(k, 0, -1):
        wins = _wins(now, left, memo)
        if len(wins) != 1:
            raise ValueError("yechimi yo'q" if not wins else "bittadan ko'p yechimi bor")
        m, legal = wins[0], legal_moves(_board(now), "w")
        line.append([_sq(p) for p in m.path])
        moves.append(sorted({_sq(q.path[0]) + _sq(q.path[1]) for q in legal}))
        after = apply_move(_board(now), m)
        replies = legal_moves(after, "b")
        if not replies:
            break
        if len(replies) != 1:
            raise ValueError("qoralarning javobi bitta emas")
        line.append([_sq(p) for p in replies[0].path])
        now = _rows(apply_move(after, replies[0]))
    return {"n": n, "style": style, "pieces": pieces, "k": k, "rows": rows, "line": line, "moves": moves, "bal": bal}


def parse(text: str) -> tuple:
    """Admin yuboradigan qator: JUMBOQ 9 green p1 2 ......../..b.b.b./... 3 (oxirgisi - bal, yozilmasa 1)"""
    p = text.split()
    if len(p) not in (6, 7) or p[0].upper() != "JUMBOQ" or not p[1].isdigit() or not p[4].isdigit() or not p[-1].isdigit() and len(p) == 7:
        raise ValueError("qator to'liq emas")
    return int(p[1]), p[2].lower(), p[3].lower(), int(p[4]), p[5].lower(), int(p[6]) if len(p) == 7 else 1


_base: list[dict] = []


def base() -> list[dict]:
    if not _base:
        _base.extend({**build(n, *v, BAL.get(n, 1)), "at": ADDED.get(n, 0)} for n, v in BASE.items())
    return _base


def fresh(ps: list[dict], now: float) -> list[int]:
    """"Yangi" belgisi: oxirgi yuklangan kundagi (Toshkent vaqti) hamma jumboqlar, har biri bir sutka turadi."""
    day = lambda p: int(p.get("at", 0) + 5 * 3600) // DAY
    last = max(map(day, ps), default=0)
    return [p["n"] for p in ps if day(p) == last and now - p.get("at", 0) < DAY]

"""Uzun narda (длинные нарды): qoidalar, zar, navbat, soat va botlar.

Har o'yinchining o'z yo'li bor: 0 - "bosh" (15 ta toshning hammasi shu yerdan boshlaydi), 18..23 - "uy".
Ikki yo'l bir-biriga nisbatan 12 xona siljigan: mening p xonam raqib uchun (p + 12) % 24.

Qoidalar (faqat uzun narda, qisqa narda (backgammon) qoidalari aralashmaydi):
- urish yo'q: raqib toshi turgan xonaga (bittagina bo'lsa ham) yurib bo'lmaydi;
- bir navbatda boshdan bitta tosh olinadi; o'yinchining birinchi navbatida 6-6, 4-4, 3-3 tushsa ikkita mumkin;
- juft (dubl) tushsa zar to'rt marta o'ynaladi;
- ikkala zarni o'ynash mumkin bo'lsa, shart; faqat bittasi mumkin bo'lsa, kattasi o'ynaladi;
- ketma-ket 6 xonani to'sish mumkin, faqat to'siqning oldida raqibning kamida bitta toshi bo'lsa;
- hamma 15 tosh uyga kirgach chiqariladi; zar kattaroq bo'lsa, eng orqadagi tosh chiqadi;
- birinchi bo'lib hammasini chiqargan yutadi (durang yo'q). Raqib birorta ham chiqarmagan bo'lsa "mars"
  deb yoziladi, reytingga ta'sir qilmaydi.

Zarni faqat server tashlaydi, har bir yurishni server tekshiradi.
"""
from __future__ import annotations

import random
import time

FORMATS = {"1v1": 2}
TIME_CONTROLS = {"5": 300, "10": 600, "30": 1800}
DEFAULT_RULES = {"time": "10"}
N = 15
STUCK = 200  # ketma-ket shuncha navbat hech kim yura olmasa - durang (nazariy holat)
HIST = 8  # mijoz animatsiyasi uchun oxirgi navbatlar

_rng = random.SystemRandom()


def clean_rules(rules: dict | None) -> dict:
    t = str((rules or {}).get("time", DEFAULT_RULES["time"]))
    return {"time": t if t in TIME_CONTROLS else DEFAULT_RULES["time"]}


def roll() -> tuple[int, int]:
    return _rng.randint(1, 6), _rng.randint(1, 6)


# ---------------- yurishlar (sof funksiyalar) ----------------

def _wall_ok(me: list[int], opp: list[int], opp_off: int) -> bool:
    """6 talik to'siq faqat uning oldida raqib toshi bo'lsa mumkin."""
    run = 0
    for i in range(24):
        run = run + 1 if me[i] else 0
        if run >= 6:
            lo, hi = i - 5 + 12, i + 12  # raqib yo'lida
            if lo < 24 <= hi:
                continue  # raqib yo'lining oxiri va boshiga bo'linadi: uning yo'lida 6 talik to'siq emas
            if not opp_off and not any(opp[hi % 24 + 1:]):
                return False
    return True


def _steps(me: list[int], opp: list[int], opp_off: int, die: int, head_ok: bool) -> list[tuple[int, int]]:
    """Bitta zar bilan mumkin bo'lgan (qayerdan, qayerga) yurishlar; 24 - taxtadan chiqarish."""
    home = not any(me[:18])
    out = []
    for p in range(24):
        if not me[p] or (p == 0 and not head_ok):
            continue
        t = p + die
        if t < 24:
            if opp[(t + 12) % 24]:
                continue
            me[p] -= 1
            me[t] += 1
            ok = _wall_ok(me, opp, opp_off)
            me[t] -= 1
            me[p] += 1
            if ok:
                out.append((p, t))
        elif home and (t == 24 or not any(me[18:p])):
            out.append((p, 24))
    return out


def _moved(me: list[int], frm: int, to: int) -> tuple[list[int], int]:
    m = list(me)
    m[frm] -= 1
    if to < 24:
        m[to] += 1
        return m, 0
    return m, 1


def _without(dice: tuple, d: int) -> tuple:
    i = dice.index(d)
    return dice[:i] + dice[i + 1:]


class Solver:
    """Navbatda eng ko'pi bilan nechta zar o'ynalishini va to'liq navbatlarni topadi."""

    def __init__(self, opp: list[int], opp_off: int, head_limit: int):
        self.opp, self.opp_off, self.head_limit = opp, opp_off, head_limit
        self.memo: dict = {}

    def steps(self, me, die, head):
        return _steps(me, self.opp, self.opp_off, die, head < self.head_limit)

    def most(self, me: list[int], off: int, dice: tuple, head: int) -> int:
        if not dice or off >= N:
            return 0
        key = (tuple(me), dice, head)
        if key in self.memo:
            return self.memo[key]
        best = 0
        for d in set(dice):
            rest = _without(dice, d)
            for frm, to in self.steps(me, d, head):
                m, o = _moved(me, frm, to)
                best = max(best, 1 + self.most(m, off + o, rest, head + (frm == 0)))
                if best == len(dice) or off + o >= N:
                    self.memo[key] = best
                    return best
        self.memo[key] = best
        return best

    def turns(self, me: list[int], off: int, dice: tuple, head: int, need: int, only: int | None) -> dict:
        """Har xil yakuniy holat -> unga olib boradigan yurishlar."""
        res: dict = {}
        seen = set()

        def go(m, o, ds, h, path):
            if len(path) == need or o >= N:
                res.setdefault((tuple(m), o), path)
                return
            st = (tuple(m), ds, h)
            if st in seen:
                return
            seen.add(st)
            for d in set(ds):
                if only is not None and not path and d != only:
                    continue
                rest = _without(ds, d)
                for frm, to in self.steps(m, d, h):
                    m2, x = _moved(m, frm, to)
                    h2 = h + (frm == 0)
                    if o + x < N and len(path) + 1 + self.most(m2, o + x, rest, h2) < need:
                        continue
                    go(m2, o + x, rest, h2, path + ((frm, to, d),))

        go(list(me), off, dice, head, ())
        return res


def head_limit(dice: tuple, first: bool) -> int:
    return 2 if first and len(dice) == 4 and dice[0] in (3, 4, 6) else 1


def pips(me: list[int]) -> int:
    return sum(n * (24 - p) for p, n in enumerate(me))


class Game:
    def __init__(self, fmt: str = "1v1", rules: dict | None = None):
        self.rules = clean_rules(rules)
        self.pos = [[N] + [0] * 23, [N] + [0] * 23]
        self.off = [0, 0]
        self.turns_played = [0, 0]
        self.turn_no = 0
        self.hist: list[dict] = []  # tugagan navbatlar: {n, seat, dice, steps}
        self.move_count = 0
        self.winner: str | None = None  # "done" | "draw"
        self.win_seat: int | None = None
        self.reason: str | None = None  # off | resign | timeout | abandon | stuck
        self.mars = False
        self.clock: dict | None = None
        self.total_ms = 0.0
        self.turn_started: float | None = None
        a = b = 0
        while a == b:  # kim boshlashi: kattaroq zar
            a, b = roll()
        self.opening = [a, b]
        self.turn = 0 if a > b else 1
        self._begin()

    def __getstate__(self):
        d = dict(self.__dict__)
        d["_solver"] = None  # hisob-kitob keshi saqlanmaydi
        return d

    # ---------- soat ----------

    def start_clock(self, seconds: int):
        self.total_ms = seconds * 1000.0
        self.clock = {0: self.total_ms, 1: self.total_ms}
        self.turn_started = time.monotonic()

    def clock_running(self) -> bool:
        return bool(self.clock) and self.winner is None and self.turn_started is not None

    def remaining(self, seat: int) -> float | None:
        if not self.clock:
            return None
        rem = self.clock[seat]
        if self.clock_running() and seat == self.turn:
            rem -= (time.monotonic() - self.turn_started) * 1000
        return max(0.0, rem)

    def _freeze(self):
        if self.clock and self.turn_started is not None:
            self.clock[self.turn] = self.remaining(self.turn)
            self.turn_started = None

    def check_timeout(self) -> bool:
        if self.clock_running() and self.remaining(self.turn) <= 0:
            loser = self.turn
            self._freeze()
            self._end(1 - loser, "timeout")
            return True
        return False

    # ---------- navbat ----------

    @property
    def solver(self) -> Solver:
        if self._solver is None:
            foe = 1 - self.turn
            self._solver = Solver(self.pos[foe], self.off[foe], self.limit)
        return self._solver

    def _begin(self, dice: tuple | None = None):
        """Zar tashlanadi. Yurish bo'lmasa navbat o'zi raqibga o'tadi."""
        for _ in range(STUCK):
            s = self.turn
            a, b = dice or roll()
            dice = None
            self.dice = (a,) * 4 if a == b else (max(a, b), min(a, b))
            self.left = self.dice
            self.limit = head_limit(self.dice, self.turns_played[s] == 0)
            self.head = 0
            self.steps: list[tuple] = []
            self.start = (list(self.pos[s]), self.off[s])
            self._solver = None
            self.need = self.solver.most(self.pos[s], self.off[s], self.dice, 0)
            self.only = None
            if self.need == 1 and len(self.dice) == 2 and self.solver.steps(self.pos[s], self.dice[0], 0):
                self.only = self.dice[0]
            if self.need:
                return
            self._next()
        self._end(None, "stuck")  # ikkala tomon ham qulflangan: server cheksiz aylanib qolmasin

    def _next(self):
        s = self.turn
        self.hist = (self.hist + [{"n": self.turn_no, "seat": s, "dice": list(self.dice[:2]),
                                   "steps": [list(x) for x in self.steps]}])[-HIST:]
        self.turns_played[s] += 1
        self.turn_no += 1
        self.turn = 1 - s

    def legal(self) -> list[tuple]:
        if self.winner is not None or len(self.steps) >= self.need:
            return []
        me, off, used = self.pos[self.turn], self.off[self.turn], len(self.steps)
        out = []
        for d in dict.fromkeys(self.left):
            if self.only is not None and d != self.only:
                continue
            rest = _without(self.left, d)
            for frm, to in self.solver.steps(me, d, self.head):
                m, x = _moved(me, frm, to)
                if off + x < N and used + 1 + self.solver.most(m, off + x, rest, self.head + (frm == 0)) < self.need:
                    continue
                if not any(s[0] == frm and s[1] == to for s in out):
                    out.append((frm, to, d))
        return out

    def _check(self, seat: int):
        if self.winner is not None:
            raise ValueError("O'yin tugagan")
        if seat != self.turn:
            raise ValueError("Navbat sizda emas")

    def step(self, seat: int, frm, to):
        self._check(seat)
        mv = next((s for s in self.legal() if s[0] == frm and s[1] == to), None) if type(frm) is int and type(to) is int else None
        if not mv:
            raise ValueError("Bunday yurish mumkin emas")
        self.pos[seat], x = _moved(self.pos[seat], frm, to)
        self.off[seat] += x
        self.left = _without(self.left, mv[2])
        self.head += frm == 0
        self.steps.append(mv)
        self.move_count += 1
        if self.off[seat] >= N:
            self.mars = self.off[1 - seat] == 0
            self._end(seat, "off")

    def undo(self, seat: int):
        """Navbat topshirilmaguncha shu navbatdagi oxirgi yurish qaytariladi."""
        self._check(seat)
        if not self.steps:
            raise ValueError("Qaytaradigan yurish yo'q")
        steps = self.steps[:-1]
        self.pos[seat], self.off[seat] = list(self.start[0]), self.start[1]
        self.left, self.head, self.steps = self.dice, 0, []
        for frm, to, d in steps:
            self.pos[seat], x = _moved(self.pos[seat], frm, to)
            self.off[seat] += x
            self.left = _without(self.left, d)
            self.head += frm == 0
            self.steps.append((frm, to, d))
        self.move_count += 1

    def done(self, seat: int):
        """Navbatni topshirish: hamma majburiy yurishlar qilingan bo'lishi kerak."""
        self._check(seat)
        if len(self.steps) < self.need:
            raise ValueError("Hali yurishingiz kerak")
        self._freeze()
        self.move_count += 1
        self._next()
        self._begin()
        if self.clock:
            self.turn_started = time.monotonic()

    def action(self, seat: int, kind: str, data=None):
        if self.check_timeout():
            return
        if kind == "step":
            if not isinstance(data, (list, tuple)) or len(data) != 2:
                raise ValueError("Bunday yurish mumkin emas")
            self.step(seat, *data)
        elif kind == "undo":
            self.undo(seat)
        elif kind == "done":
            self.done(seat)
        elif kind == "turn":  # bot: butun navbat birdan (mijozdan qabul qilinmaydi)
            for frm, to, _ in data or ():
                self.step(seat, frm, to)
            if self.winner is None:
                self.done(seat)
        else:
            raise ValueError("Noma'lum amal")

    # ---------- tugash ----------

    def _end(self, seat: int | None, reason: str):
        self._freeze()
        self.win_seat = seat
        self.winner = "draw" if seat is None else "done"
        self.reason = reason

    def resign(self, seat):
        if self.winner is None:
            self._end(1 - int(seat), "resign")

    def abandon(self):
        """Ikkala o'yinchi ham chiqib ketdi: durang."""
        if self.winner is None:
            self._end(None, "abandon")

    # ---------- mijozga ----------

    def to_json(self, seat: int | None = None) -> dict:
        mine = seat == self.turn and self.winner is None
        return {
            "pos": self.pos, "off": self.off, "pips": [pips(m) for m in self.pos],
            "turn": self.turn, "turn_no": self.turn_no, "move_count": self.move_count,
            "opening": self.opening, "dice": list(self.dice), "left": list(self.left),
            "steps": [list(s) for s in self.steps], "legal": [list(s) for s in self.legal()] if mine else [],
            "ready": mine and len(self.steps) >= self.need, "hist": self.hist,
            "winner": self.winner, "win_seat": self.win_seat, "reason": self.reason, "mars": self.mars,
            "clock": None if self.clock is None else {
                "0": round(self.remaining(0)), "1": round(self.remaining(1)),
                "running": str(self.turn) if self.clock_running() else None, "total": round(self.total_ms),
            },
        }


# ---------------- Kompyuter raqib ----------------
# Tashqi xizmatlarsiz: hamma mumkin bo'lgan navbatlar topiladi va hosil bo'lgan holat baholanadi.

# Oson: ko'pincha tasodifiy. O'rta: hosil bo'lgan holatga qarab eng yaxshisi. Qiyin: eng yaxshi 5 ta variantga
# raqibning 21 xil zardagi eng kuchli javobi ham hisoblanadi (o'lchov: O'rtani 185 o'yindan 140 tasida yutgan).

LOOK = 5
THINK = 1.2  # soniya: server kichik, bundan uzoq o'ylamaydi
ROLLS = [(a, b) for a in range(1, 7) for b in range(1, a + 1)]


def evaluate(me, off: int, opp, opp_off: int) -> float:
    """Navbatini tugatgan o'yinchi (me) uchun holat bahosi: katta - yaxshi."""
    back = next((j for j in range(24) if opp[j]), 24)  # raqibning eng orqadagi toshi
    block = run = best = stack = 0
    for i in range(1, 24):
        n = me[i]
        if n > 3:
            stack += n - 3
        j = (i + 12) % 24
        if n and j > back:  # raqib yo'lini to'sib turgan xona
            block += 1.6 if j >= 12 else 1.0
            run += 1
            best = max(best, run)
        else:
            run = 0
    return (pips(opp) - pips(me) + 6 * (off - opp_off) - 0.6 * max(0, me[0] - 1) - 0.9 * stack
            + 1.6 * block + 0.6 * best * best)


def _reply(me: list[int], off: int, opp: list[int], opp_off: int, first: bool) -> float:
    """Raqibning o'rtacha eng yaxshi javobi (36 xil zar bo'yicha)."""
    total = 0.0
    for a, b in ROLLS:
        dice = (a,) * 4 if a == b else (a, b)
        s = Solver(me, off, head_limit(dice, first))
        need = s.most(opp, opp_off, dice, 0)
        if need:
            only = a if need == 1 and a != b and s.steps(opp, a, 0) else None
            v = max(evaluate(m, o, me, off) + (50 if o >= N else 0) for m, o in s.turns(opp, opp_off, dice, 0, need, only))
        else:
            v = evaluate(opp, opp_off, me, off)
        total += v * (1 if a == b else 2)
    return total / 36


def _contact(me, opp) -> bool:
    """Toshlar hali bir-birining yo'lida to'sqinlik qila oladimi."""
    a = next((i for i in range(24) if me[i]), 24)
    b = next((i for i in range(24) if opp[i]), 24)
    return any(me[i] and (i + 12) % 24 > b for i in range(24)) or any(opp[i] and (i + 12) % 24 > a for i in range(24))


def bot_delay(game: Game) -> float:
    """Bot yurishidan oldingi kutish: ekranda zar, oldingi yurishlar va o'tkazib yuborilgan navbatlar ko'rinsin."""
    t = 1.7
    for h in reversed(game.hist):
        if h["seat"] != game.turn and h["steps"]:
            break
        t += 0.45 * len(h["steps"]) + 1.5
    return min(t, 9.0)


def bot_action(game: Game, seat: int, level: str = "medium") -> tuple:
    foe = 1 - seat
    opp, opp_off = game.pos[foe], game.off[foe]
    if len(game.steps) >= game.need:
        return "turn", []
    res = game.solver.turns(game.pos[seat], game.off[seat], game.left, game.head, game.need - len(game.steps),
                            game.only if not game.steps else None)
    items = list(res.items())
    if len(items) == 1:
        return "turn", items[0][1]
    if level == "easy" and _rng.random() < 0.6:
        return "turn", _rng.choice(items)[1]
    items.sort(key=lambda kv: -evaluate(kv[0][0], kv[0][1], opp, opp_off))
    if level != "hard" or items[0][0][1] >= N or not _contact(game.pos[seat], opp):
        return "turn", items[0][1]
    until = time.monotonic() + THINK
    best, low = items[0][1], None
    for (m, o), path in items[:LOOK]:
        v = _reply(list(m), o, opp, opp_off, game.turns_played[foe] == 0)
        if low is None or v < low:
            best, low = path, v
        if time.monotonic() > until:
            break
    return "turn", best

"""Uzun narda (длинные нарды): qoidalar va kompyuter raqib.

Har bir o'yinchining o'z yo'li bor: 0 - "bosh" (hamma 15 dona shu yerdan boshlaydi), 23 - oxirgi katak,
18..23 - "uy". Yo'l koordinatasi p ning taxtadagi joyi: (p + OFFSET[rang]) % 24. Raqiblar bir-biriga
nisbatan 12 katak siljigan, shuning uchun mening p katagimda raqibning (p + 12) % 24 katagi turadi.

Qoidalar:
  * urish yo'q: raqib donasi turgan katakka (bitta bo'lsa ham) yurib bo'lmaydi;
  * bir navbatda boshdan faqat bitta dona olinadi; birinchi navbatda 6-6, 4-4 yoki 3-3 tushsa - ikkita;
  * qo'sh (dubl) tushsa zar to'rt marta o'ynaladi;
  * iloji boricha ikkala zarni ham o'ynash shart; faqat bittasini o'ynash mumkin bo'lsa - kattasini;
  * ketma-ket 6 katakdan "devor" qurish mumkin emas, agar raqibning birorta donasi uning oldida bo'lmasa;
  * hamma 15 dona uyga kirgandan keyin chiqarish mumkin; zar kattaroq bo'lsa, eng uzoqdagi donani chiqaradi;
  * birinchi bo'lib hamma donani chiqargan yutadi; raqib birorta ham chiqarmagan bo'lsa - "mars" (2 ochko).
"""
from __future__ import annotations

import random
import time

OFFSET = {"w": 0, "b": 12}
OTHER = {"w": "b", "b": "w"}
N = 15


def other(c: str) -> str:
    return OTHER[c]


# ---------------- harakat generatsiyasi (sof funksiyalar) ----------------

def _prime_ok(me: list[int], opp: list[int], opp_off: int) -> bool:
    """6 talik devor faqat raqibning birorta donasi undan o'tib ketgan bo'lsa ruxsat."""
    run = 0
    for i in range(24):
        run = run + 1 if me[i] else 0
        if run >= 6:
            start = i - 5
            lo, hi = start + 12, i + 12  # raqib koordinatalarida
            if hi >= 24 and lo < 24:
                continue  # raqibning boshi/uyi orqali o'tadigan devor - cheklamaymiz
            lo %= 24
            hi %= 24
            if opp_off > 0 or any(opp[j] for j in range(hi + 1, 24)):
                continue
            return False
    return True


def _steps(me: list[int], opp: list[int], off: int, opp_off: int, die: int, head_ok: bool):
    """Bitta zar uchun mumkin bo'lgan (dan, ga) yurishlar."""
    home = sum(me[:18]) == 0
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
            ok = _prime_ok(me, opp, opp_off)
            me[t] -= 1
            me[p] += 1
            if ok:
                out.append((p, t))
        elif home:
            if t == 24 or not any(me[18:p]):
                out.append((p, 24))
    return out


def _apply(me: list[int], frm: int, to: int) -> int:
    """Donani suradi; chiqarilgan bo'lsa 1 qaytaradi."""
    me[frm] -= 1
    if to >= 24:
        return 1
    me[to] += 1
    return 0


class TurnSolver:
    """Bitta navbat ichidagi maksimal yurishlar sonini hisoblaydi (memo bilan)."""

    def __init__(self, opp: list[int], opp_off: int, head_limit: int):
        self.opp = opp
        self.opp_off = opp_off
        self.head_limit = head_limit
        self.memo: dict = {}

    def max_steps(self, me: list[int], off: int, dice: tuple, head_used: int) -> int:
        if not dice or off >= N:
            return 0
        key = (tuple(me), off, dice, head_used)
        if key in self.memo:
            return self.memo[key]
        best = 0
        for d in set(dice):
            rest = list(dice)
            rest.remove(d)
            rest = tuple(rest)
            for frm, to in _steps(me, self.opp, off, self.opp_off, d, head_used < self.head_limit):
                m2 = list(me)
                o2 = off + _apply(m2, frm, to)
                v = 1 + self.max_steps(m2, o2, rest, head_used + (frm == 0))
                if v > best:
                    best = v
                    if best == len(dice):
                        break
            if best == len(dice):
                break
        self.memo[key] = best
        return best

    def finals(self, me: list[int], off: int, dice: tuple, head_used: int, need: int, only_die: int | None):
        """Hamma to'liq navbatlar: {(holat): yurishlar ro'yxati}."""
        res: dict = {}
        seen = set()

        def go(m, o, ds, hu, path):
            if len(path) == need or o >= N:
                key = (tuple(m), o)
                if key not in res:
                    res[key] = list(path)
                return
            st = (tuple(m), o, ds, hu)
            if st in seen:
                return
            seen.add(st)
            for d in set(ds):
                if only_die is not None and not path and d != only_die:
                    continue
                rest = list(ds)
                rest.remove(d)
                rest = tuple(rest)
                for frm, to in _steps(m, self.opp, o, self.opp_off, d, hu < self.head_limit):
                    m2 = list(m)
                    o2 = o + _apply(m2, frm, to)
                    if 1 + len(path) + self.max_steps(m2, o2, rest, hu + (frm == 0)) < need:
                        continue
                    go(m2, o2, rest, hu + (frm == 0), path + [(frm, to, d)])

        go(list(me), off, dice, head_used, [])
        return res


def _head_limit(dice: tuple, first: bool) -> int:
    if first and len(dice) == 4 and dice[0] in (3, 4, 6):
        return 2
    return 1


def pips(me: list[int]) -> int:
    return sum(n * (24 - p) for p, n in enumerate(me))


class Game:
    def __init__(self, rng: random.Random | None = None):
        self.rng = rng or random.Random()
        self.pos = {"w": [0] * 24, "b": [0] * 24}
        self.pos["w"][0] = N
        self.pos["b"][0] = N
        self.off = {"w": 0, "b": 0}
        self.turns_played = {"w": 0, "b": 0}
        self.winner: str | None = None
        self.reason: str | None = None
        self.mars = False
        self.move_count = 0
        self.last_turn: dict | None = None
        self.skips: list[dict] = []
        while True:
            a, b = self.rng.randint(1, 6), self.rng.randint(1, 6)
            if a != b:
                break
        self.opening = {"w": a, "b": b}
        self.turn = "w" if a > b else "b"
        self._start_turn()

    # ---------- navbat ----------

    def _roll(self) -> tuple:
        a, b = self.rng.randint(1, 6), self.rng.randint(1, 6)
        return (a,) * 4 if a == b else (a, b)

    def _start_turn(self, dice: tuple | None = None):
        self.skips = []
        for _ in range(60):
            c = self.turn
            self.dice = dice or self._roll()
            dice = None
            self.dice_left = tuple(sorted(self.dice))
            self.head_limit = _head_limit(self.dice, self.turns_played[c] == 0)
            self.head_used = 0
            self.steps: list[tuple] = []
            self._snap = (list(self.pos[c]), self.off[c])
            self.solver = TurnSolver(self.pos[other(c)], self.off[other(c)], self.head_limit)
            self.need = self.solver.max_steps(self.pos[c], self.off[c], self.dice_left, 0)
            self.only_die = None
            if self.need == 1 and len(self.dice) == 2:
                big = max(self.dice)
                if _steps(list(self.pos[c]), self.pos[other(c)], self.off[c], self.off[other(c)], big, True):
                    self.only_die = big
            if self.need > 0:
                return
            # yurish yo'q - navbat o'tadi
            self.skips.append({"color": c, "dice": list(self.dice)})
            self.turns_played[c] += 1
            self.turn = other(c)

    def legal_steps(self) -> list[tuple]:
        if self.winner:
            return []
        c = self.turn
        me, off = self.pos[c], self.off[c]
        used = len(self.steps)
        out = []
        for d in sorted(set(self.dice_left), reverse=True):
            if used == 0 and self.only_die is not None and d != self.only_die:
                continue
            rest = list(self.dice_left)
            rest.remove(d)
            rest = tuple(rest)
            for frm, to in _steps(me, self.pos[other(c)], off, self.off[other(c)], d, self.head_used < self.head_limit):
                m2 = list(me)
                o2 = off + _apply(m2, frm, to)
                if o2 >= N or 1 + self.solver.max_steps(m2, o2, rest, self.head_used + (frm == 0)) == self.need - used:
                    if not any(s[0] == frm and s[1] == to for s in out):
                        out.append((frm, to, d))
        return out

    def step(self, color: str, frm: int, to: int):
        if self.winner:
            raise ValueError("O'yin tugagan")
        if color != self.turn:
            raise ValueError("Navbat sizda emas")
        to = min(int(to), 24)
        mv = next((s for s in self.legal_steps() if s[0] == frm and s[1] == to), None)
        if not mv:
            raise ValueError("Bunday yurish mumkin emas")
        c = self.turn
        self.off[c] += _apply(self.pos[c], frm, to)
        dl = list(self.dice_left)
        dl.remove(mv[2])
        self.dice_left = tuple(dl)
        self.head_used += frm == 0
        self.steps.append(mv)
        self.move_count += 1
        if self.off[c] >= N:
            self.winner = c
            self.mars = self.off[other(c)] == 0
            self.reason = "mars" if self.mars else "oyna"
            self.last_turn = {"color": c, "dice": list(self.dice), "steps": [list(s) for s in self.steps]}
            return
        if len(self.steps) >= self.need:
            self._end_turn()

    def _end_turn(self):
        c = self.turn
        self.last_turn = {"color": c, "dice": list(self.dice), "steps": [list(s) for s in self.steps]}
        self.turns_played[c] += 1
        self.turn = other(c)
        self._start_turn()

    def undo(self, color: str):
        if self.winner or color != self.turn or not self.steps:
            raise ValueError("Qaytarib bo'lmaydi")
        me, off = self._snap
        self.pos[color] = list(me)
        self.off[color] = off
        self.dice_left = tuple(sorted(self.dice))
        self.head_used = 0
        self.steps = []
        self.move_count += 1

    def resign(self, color: str):
        if self.winner:
            return
        self.winner = other(color)
        self.reason = "resign"
        self.move_count += 1

    def captured_by(self, color: str) -> int:
        return self.off[color]

    def points(self) -> int:
        return 2 if self.mars else 1

    def to_json(self) -> dict:
        return {
            "kind": "narda",
            "pos": {c: list(v) for c, v in self.pos.items()},
            "off": dict(self.off),
            "pips": {c: pips(v) for c, v in self.pos.items()},
            "turn": self.turn if not self.winner else None,
            "dice": list(self.dice),
            "dice_left": list(self.dice_left),
            "steps": [list(s) for s in self.steps],
            "legal": [list(s) for s in self.legal_steps()],
            "need": self.need,
            "last_turn": self.last_turn,
            "skips": self.skips,
            "opening": self.opening,
            "first": self.turns_played["w"] + self.turns_played["b"] == 0,
            "winner": self.winner,
            "reason": self.reason,
            "mars": self.mars,
            "move_count": self.move_count,
        }


# ---------------- Kompyuter raqib ----------------

def evaluate(me: list[int], off: int, opp: list[int], opp_off: int, level: str = "medium") -> float:
    """Pozitsiya bahosi (katta = yaxshi) - navbatni tugatgan o'yinchi nuqtai nazaridan."""
    my_pip, opp_pip = pips(me), pips(opp)
    score = (opp_pip - my_pip) * 1.0 + (off - opp_off) * 6
    opp_back = min((j for j in range(24) if opp[j]), default=24)  # raqibning eng orqadagi donasi
    contact = False
    run = 0
    best_run = 0
    block = 0.0
    for i in range(24):
        if me[i] and i > 0:
            j = (i + 12) % 24  # raqib koordinatasi
            ahead = j > opp_back and j < 24
            if ahead:
                contact = True
                # raqib yo'lida turgan katak: uy oldidagi kataklar qimmatroq
                block += 1.0 + (0.6 if 12 <= j <= 23 else 0) + (0.5 if 18 <= j <= 23 else 0)
                run += 1
                best_run = max(best_run, run)
                continue
        run = 0
    if contact:
        score += block * (2.2 if level == "hard" else 1.6) + best_run * best_run * (0.9 if level == "hard" else 0.6)
    # boshda ko'p qolsa yomon, bitta katakda uyum yomon
    score -= max(0, me[0] - 1) * 0.6
    for i in range(1, 24):
        if me[i] > 3:
            score -= (me[i] - 3) * (0.9 if i < 18 else 0.4)
    if level == "hard":
        # o'zimizning birinchi chorakdan tez chiqish (raqib devoridan qochish)
        score -= sum(me[i] for i in range(6, 12)) * 0.15
        # raqib devori oldida qolib ketgan donalar
        opp_run = 0
        for j in range(24):
            if opp[j]:
                opp_run += 1
            else:
                opp_run = 0
            if opp_run >= 4:
                i = (j + 12) % 24
                score -= sum(me[k] for k in range(max(0, i - 8), i - 2)) * 0.5
    return score


def _finals(game: Game, color: str) -> dict:
    s = game.solver
    me = game.pos[color]
    used = len(game.steps)
    res = s.finals(me, game.off[color], game.dice_left, game.head_used, game.need - used,
                   game.only_die if used == 0 else None)
    return res


def best_turn(game: Game, color: str, level: str = "medium") -> list[tuple]:
    """Navbatning qolgan qismi uchun yurishlar ketma-ketligi."""
    finals = _finals(game, color)
    if not finals:
        return []
    opp, opp_off = game.pos[other(color)], game.off[other(color)]
    items = list(finals.items())
    rnd = game.rng
    if level == "easy":
        if rnd.random() < 0.35:
            items.sort(key=lambda kv: -evaluate(list(kv[0][0]), kv[0][1], opp, opp_off))
            return items[0][1]
        return rnd.choice(items)[1]
    scored = sorted(items, key=lambda kv: -evaluate(list(kv[0][0]), kv[0][1], opp, opp_off))
    if level != "hard" or len(scored) == 1:
        return scored[0][1]
    # qiyin: raqibning 21 xil zariga eng yaxshi javobini o'rtacha hisoblaymiz
    deadline = time.monotonic() + 1.5
    best, best_v = scored[0][1], float("-inf")
    rolls = [(a, b) for a in range(1, 7) for b in range(a, 7)]
    first_opp = game.turns_played[other(color)] == 0
    for (state, path) in scored[:5]:
        me2, off2 = list(state[0]), state[1]
        if off2 >= N:
            return path
        total = wsum = 0.0
        for a, b in rolls:
            w = 1 if a == b else 2
            dice = (a,) * 4 if a == b else (a, b)
            sol = TurnSolver(me2, off2, _head_limit(dice, first_opp))
            need = sol.max_steps(list(opp), opp_off, tuple(sorted(dice)), 0)
            if need == 0:
                v = evaluate(me2, off2, opp, opp_off)
            else:
                only = None
                if need == 1 and a != b and _steps(list(opp), me2, opp_off, off2, max(a, b), True):
                    only = max(a, b)
                fin = sol.finals(list(opp), opp_off, tuple(sorted(dice)), 0, need, only)
                v = min(evaluate(me2, off2, list(s[0]), s[1]) - (12 if s[1] >= N else 0) for s in fin)
            total += v * w
            wsum += w
            if time.monotonic() > deadline:
                break
        v = total / wsum
        if v > best_v:
            best, best_v = path, v
        if time.monotonic() > deadline:
            break
    return best

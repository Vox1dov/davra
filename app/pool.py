"""Bilyard (Rus bilyardi - Amerikanka va 8 Ball): qoidalar, navbat, foullar, g'olib va botlar.

Fizika app/pool_physics.py da. O'yinchi faqat zarba parametrlarini yuboradi
(yo'nalish, kuch, aylanish, kerak bo'lsa oq shar joyi va 8-shar uchun cho'ntak);
server zarbani hisoblaydi, qoidalarni qo'llaydi va natijani hamma o'yinchiga yuboradi.
"""
from __future__ import annotations

import math
import random
import time

from . import pool_physics as P

FORMATS = {"1v1": 2}
SOLIDS = frozenset(range(1, 8))
STRIPES = frozenset(range(9, 16))
GROUPS = {"solid": SOLIDS, "stripe": STRIPES}
RUS_WIN = 8        # Rus bilyardi (Amerikanka): 8 ta shar tushirgan yutadi
ANIM_SLACK = 1.0   # klient animatsiyasi tugashidan oldin kelgan zarba rad etiladi (soniya)


TABLES = ("green", "blue", "bordo", "black", "grey", "uz")   # stol ko'rinishi (xona egasi tanlaydi)
CUES = ("classic", "blackgold", "silver", "maple", "carbon", "uz")  # kiy ko'rinishi (har o'yinchi o'zi)


def clean_rules(rules: dict | None) -> dict:
    rules = rules or {}
    # kind: "rus" - Rus bilyardi (Amerikanka), "eight" - 8 Ball. Yangi xonalar uchun standart - Rus bilyardi.
    kind = rules.get("kind", "rus")
    kind = kind if kind in ("rus", "eight") else "rus"
    out = {"kind": kind, "call8": kind == "eight" and rules.get("call8", True) is not False}
    if rules.get("table") in TABLES:
        out["table"] = rules["table"]
    return out


def clean_cue(v) -> str | None:
    return v if v in CUES else None


def group_of(ball: int) -> str | None:
    if ball in SOLIDS:
        return "solid"
    if ball in STRIPES:
        return "stripe"
    return None


def _num(v, lo, hi) -> float:
    try:
        x = float(v)
    except (TypeError, ValueError):
        raise ValueError("Noto'g'ri zarba")
    if not math.isfinite(x):
        raise ValueError("Noto'g'ri zarba")
    return min(max(x, lo), hi)


class Game:
    # eski saqlangan o'yinlar (kind yo'q) 8 Ball bo'lib qoladi
    scores: list | None = None
    potted_by: list | None = None

    @property
    def rus(self) -> bool:
        return self.rules.get("kind") == "rus"

    @property
    def table(self):
        return P.TABLE_RUS if self.rus else P.TABLE_8

    def __init__(self, fmt: str = "1v1", rules: dict | None = None, seed: int | None = None):
        self.n = 2
        self.rules = clean_rules(rules)
        self.rng = random.Random(seed)
        self.groups: list[str | None] = [None, None]
        self.turn = self.rng.randrange(2)
        self.breaker = self.turn
        self.winner = None          # interfeys uchun: g'olib o'rindiq yoki None
        self.win_seat: int | None = None
        self.reason: str | None = None
        self.resigned: int | None = None
        self.move_count = 0
        self.shot_no = 0
        self.fouls = [0, 0]
        self.scores = [0, 0]                  # Rus bilyardi: tushirilgan sharlar soni
        self.potted_by: list[list[int]] = [[], []]
        self.started = int(time.time() * 1000)
        self.anim_until = 0.0
        self.last: dict | None = None
        self.message: dict | None = None
        self._rerack()

    def _rerack(self):
        self.balls = P.rack_rus(self.rng) if self.rus else P.rack(self.rng)
        self.is_break = True
        self.ball_in_hand = True
        self.kitchen = True

    # ---------- yordamchilar ----------
    def target_group(self, seat: int) -> set[int]:
        """Shu o'yinchi birinchi tegishi kerak bo'lgan sharlar."""
        if self.rus:
            return {b for b in self.balls if b != 0}
        g = self.groups[seat]
        if g is None:
            return {b for b in self.balls if b not in (0, 8)}
        left = {b for b in self.balls if b in GROUPS[g]}
        return left or {8}

    def on_eight(self, seat: int) -> bool:
        if self.rus:
            return False
        return self.groups[seat] is not None and self.target_group(seat) == {8}

    def remaining(self, seat: int) -> list[int]:
        g = self.groups[seat]
        return sorted(b for b in self.balls if g and b in GROUPS[g])

    # ---------- harakatlar ----------
    def action(self, seat: int, kind: str, params: dict | None = None):
        if self.winner is not None:
            raise ValueError("O'yin tugagan")
        if kind == "timeout":
            if seat != self.turn:
                raise ValueError("Navbat sizda emas")
            return self._timeout()
        if kind != "shot":
            raise ValueError("Noma'lum amal")
        if seat != self.turn:
            raise ValueError("Navbat sizda emas")
        params = params or {}
        if "no" in params and params["no"] is not None and int(_num(params["no"], -1, 1e9)) != self.shot_no:
            raise ValueError("Bu zarba allaqachon qabul qilingan")
        if time.time() < self.anim_until - ANIM_SLACK:
            raise ValueError("Sharlar hali harakatda")
        ax = _num(params.get("ax"), -1, 1)
        ay = _num(params.get("ay"), -1, 1)
        if ax * ax + ay * ay < 1e-6:
            raise ValueError("Yo'nalish noto'g'ri")
        power = _num(params.get("power"), 0, 1)
        if power < 0.02:
            raise ValueError("Zarba juda kuchsiz")
        spin = _num(params.get("spin", 0), -1, 1)
        balls = dict(self.balls)
        if self.ball_in_hand and params.get("cue") is not None:
            try:
                cx, cy = (_num(v, -1, 5) for v in params["cue"][:2])
            except (TypeError, IndexError):
                raise ValueError("Oq shar joyi noto'g'ri")
            if not P.place_ok(balls, cx, cy, self.kitchen, self.table):
                raise ValueError("Oq sharni bu yerga qo'yib bo'lmaydi")
            balls[0] = (cx, cy)
        elif 0 not in balls:
            raise ValueError("Oq sharni stolga qo'ying")
        pocket = params.get("pocket")
        pocket = int(pocket) if isinstance(pocket, (int, float)) and 0 <= int(pocket) < 6 else None
        sim = P.simulate(balls, (ax, ay), power, spin, self.table)
        self._resolve(seat, balls, sim, pocket, power)
        self.last["aim"] = [round(ax, 4), round(ay, 4)]  # raqib ekranida kiy zarbasini ko'rsatish uchun
        cs = clean_cue(params.get("cs"))
        if cs:
            self.last["cs"] = cs  # zarba bergan o'yinchining kiyi (faqat ko'rinish)

    def _timeout(self):
        seat = self.turn
        self.fouls[seat] += 1
        self.last = {"id": self.shot_no, "seat": seat, "timeout": True, "frames": [], "events": [], "ids": [],
                     "dur": 0, "foul": "timeout", "potted": []}
        self._pass_turn(foul=True)
        self.message = {"seat": seat, "foul": "timeout"}
        self.shot_no += 1
        self.move_count += 1

    def _pass_turn(self, foul: bool):
        self.turn = 1 - self.turn
        if foul:
            self.ball_in_hand = True
            self.kitchen = False
            if 0 not in self.balls:
                self.balls[0] = self._free_spot()
        else:
            self.ball_in_hand = False
            self.kitchen = False

    def _free_spot(self) -> tuple[float, float]:
        x, y = P.HEAD
        for k in range(200):
            if P.place_ok(self.balls, x, y, False, self.table):
                return (x, y)
            x = P.HEAD[0] - 0.06 * (k % 5) + 0.03
            y = P.W / 2 + (k // 5 - 4) * 0.06
        return P.HEAD

    def _resolve(self, seat: int, start: dict, sim: P.Sim, pocket: int | None, power: float):
        potted = [b for b, _ in sim.potted]
        pocket_of = {b: k for b, k in sim.potted}
        cue_in = 0 in potted
        was_break = self.is_break
        mine_before = self.target_group(seat)
        was_on_eight = self.on_eight(seat)
        first = sim.first_hit
        foul = None
        if cue_in:
            foul = "scratch"
        elif first is None:
            foul = "no_hit"
        elif self.rus:
            # Rus bilyardi: istalgan sharga urish mumkin; shar tushmasa, birortasi bortga tegishi kerak
            if not was_break and not [b for b in potted if b != 0] and not sim.rail_after_hit:
                foul = "no_rail"
        elif not was_break and first not in mine_before:
            foul = "wrong_first"
        elif not was_break and not [b for b in potted if b != 0] and not sim.rail_after_hit:
            foul = "no_rail"

        # yangi holat
        end = sim.positions()
        self.balls = end
        self.is_break = False
        self.kitchen = False
        result = None
        assigned = None
        cont = False

        if self.rus:
            # Amerikanka: istalgan shar istalgan cho'ntakka; 8 ta shar tushirgan yutadi.
            # Foul bilan tushgan sharlar ham hisoblanadi, lekin navbat raqibga o'tadi (oq shar qo'lda).
            obj = [b for b in potted if b != 0]
            self.scores[seat] += len(obj)
            self.potted_by[seat].extend(obj)
            if self.scores[seat] >= RUS_WIN:
                result = "win"
                self.reason = "rus8"
            elif not foul:
                cont = bool(obj)
        elif 8 in potted:
            if was_break:
                result = "rerack"
            else:
                called_ok = (not self.rules["call8"]) or pocket is None or pocket_of[8] == pocket
                if was_on_eight and not foul and called_ok:
                    result = "win"
                else:
                    result = "lose"
                    self.reason = ("eight_foul" if foul else "eight_early" if not was_on_eight
                                   else "eight_pocket")
        if result is None and not self.rus:
            obj = [b for b in potted if b not in (0, 8)]
            if not foul:
                if self.groups[seat] is None and not was_break and obj:
                    g = group_of(obj[0])
                    self.groups[seat] = g
                    self.groups[1 - seat] = "stripe" if g == "solid" else "solid"
                    assigned = g
                if self.groups[seat] is None:
                    cont = bool(obj)  # ochiq stol (break yoki guruh hali yo'q)
                else:
                    cont = any(b in GROUPS[self.groups[seat]] for b in obj)

        frames_ids = sim.ids
        dur = max(0.3, sim.t)
        self.last = {"id": self.shot_no, "seat": seat, "ids": frames_ids, "frames": sim.frames,
                     "events": sim.events, "dur": int(dur * 1000), "foul": foul, "potted": potted,
                     "start": {str(k): [round(v[0], 4), round(v[1], 4)] for k, v in start.items()},
                     "power": round(power, 2), "break": was_break, "assigned": assigned,
                     "first": first, "result": result}
        self.anim_until = time.time() + dur
        self.shot_no += 1
        self.move_count += 1
        if foul:
            self.fouls[seat] += 1

        if result == "win":
            self._end(seat, "rus8" if self.rus else "eight")
        elif result == "lose":
            self._end(1 - seat, self.reason)
        elif result == "rerack":
            # break paytida 8 tushdi: qayta teriladi; oq shar ham tushgan bo'lsa raqib sindiradi
            self._rerack()
            if cue_in:
                self.turn = 1 - seat
            self.breaker = self.turn
            self.message = {"seat": seat, "rerack": True}
            return
        elif foul:
            self._pass_turn(foul=True)
        elif not cont:
            self._pass_turn(foul=False)
        else:
            self.ball_in_hand = False
        self.message = {"seat": seat, "foul": foul, "potted": [b for b in potted if b != 0],
                        "assigned": assigned, "cont": cont and not foul}

    def _end(self, seat: int, reason: str | None):
        self.win_seat = seat
        self.winner = seat
        self.reason = reason

    def resign(self, seat: int):
        if self.winner is not None:
            return
        self.resigned = seat
        self._end(1 - seat, "resign")

    def side_won(self, seat: int) -> bool:
        return self.win_seat == seat

    # ---------- klientga ----------
    def to_json(self, seat: int | None = None) -> dict:
        return {
            "n": 2,
            "balls": {str(k): [round(v[0], 4), round(v[1], 4)] for k, v in self.balls.items()},
            "groups": self.groups,
            "turn": self.turn,
            "ball_in_hand": self.ball_in_hand,
            "kitchen": self.kitchen,
            "is_break": self.is_break,
            "on_eight": [self.on_eight(0), self.on_eight(1)],
            "targets": sorted(self.target_group(self.turn)),
            "scores": self.scores or [0, 0],
            "potted_by": self.potted_by or [[], []],
            "shot_no": self.shot_no,
            "move_count": self.move_count,
            "fouls": self.fouls,
            "last": self.last,
            "message": self.message,
            "anim_left": max(0, int((self.anim_until - time.time()) * 1000)),
            "winner": self.win_seat,
            "reason": self.reason,
            "resigned": self.resigned,
            "started": self.started,
            "rules": self.rules,
            "table": {"L": P.L, "W": P.W, "R": self.table.R, "pockets": self.table.POCKET_AIM, "head_x": P.HEAD_X,
                      "corner": self.table.CORNER_CUT, "side": self.table.SIDE_HALF},
        }


# ====================== BOT ======================

BOT_NOISE = {"easy": 5.5, "medium": 2.1, "hard": 0.18}   # burchak xatosi (gradus, sigma)
BOT_POWER_NOISE = {"easy": 0.2, "medium": 0.1, "hard": 0.02}
BOT_SIMS = {"easy": 0, "medium": 4, "hard": 14}
BOT_TIME = {"easy": 0.0, "medium": 0.6, "hard": 1.4}


def _clear_path(balls, ax, ay, bx, by, skip, radius=P.D):  # radius: shar diametri (stolga qarab)
    """(ax,ay)->(bx,by) chizig'ida (skip dan tashqari) shar bormi."""
    dx, dy = bx - ax, by - ay
    ln2 = dx * dx + dy * dy
    if ln2 < 1e-12:
        return True
    for i, (x, y) in balls.items():
        if i in skip:
            continue
        u = ((x - ax) * dx + (y - ay) * dy) / ln2
        if u < 0 or u > 1:
            continue
        px, py = ax + dx * u, ay + dy * u
        if (x - px) ** 2 + (y - py) ** 2 < (radius - 0.0005) ** 2:
            return False
    return True


def _power_for(dist_cue: float, dist_obj: float, cut_cos: float) -> float:
    """Ob'ekt shar cho'ntakka yetishi uchun taxminiy kuch (0..1)."""
    need_obj = math.sqrt(2 * (P.ROLL_DECEL + 0.5) * (dist_obj + 0.15)) + 0.15
    v_cue = need_obj / max(cut_cos, 0.25) / (1 + P.E_BALL) * 2
    v_cue = math.sqrt(v_cue * v_cue + 2 * (P.ROLL_DECEL + 0.6) * dist_cue)
    p = ((v_cue - 0.25) / (P.MAX_SPEED - 0.25))
    p = max(p, 0.02) ** (1 / 1.35)
    return min(max(p, 0.12), 0.95)


def _candidates(balls, targets, cue, table=None):
    table = table or P.TABLE_8
    out = []
    cx, cy = cue
    for b in targets:
        if b not in balls:
            continue
        bx, by = balls[b]
        for k, (px, py) in enumerate(table.POCKET_AIM):
            ux, uy = px - bx, py - by
            d_obj = math.hypot(ux, uy)
            if d_obj < 1e-6:
                continue
            ux, uy = ux / d_obj, uy / d_obj
            # o'rta cho'ntakka juda o'tkir burchakda kirmaydi
            if k in (1, 4) and abs(uy) < 0.45:
                continue
            gx, gy = bx - ux * table.D, by - uy * table.D
            ax, ay = gx - cx, gy - cy
            d_cue = math.hypot(ax, ay)
            if d_cue < 1e-6:
                continue
            cut_cos = (ax * ux + ay * uy) / d_cue
            if cut_cos < 0.2:
                continue
            if not _clear_path(balls, cx, cy, gx, gy, {0, b}, table.D):
                continue
            if not _clear_path(balls, bx, by, px, py, {0, b}, table.D):
                continue
            diff = (1 - cut_cos) * 3 + d_obj * 0.6 + d_cue * 0.25 + (0.3 if k in (1, 4) else 0)
            out.append({"ball": b, "pocket": k, "ax": ax / d_cue, "ay": ay / d_cue,
                        "power": _power_for(d_cue, d_obj, cut_cos), "diff": diff})
    out.sort(key=lambda c: c["diff"])
    return out


def _cue_spot(game: Game, balls, cand_targets) -> tuple[float, float]:
    """Erkin shar: eng oson zarba uchun oq sharni qo'yish joyi."""
    best, best_d = None, 1e9
    for b in cand_targets:
        if b not in balls:
            continue
        bx, by = balls[b]
        for k, (px, py) in enumerate(game.table.POCKET_AIM):
            ux, uy = px - bx, py - by
            d = math.hypot(ux, uy)
            ux, uy = ux / d, uy / d
            for back in (0.22, 0.32, 0.45, 0.16):
                x, y = bx - ux * (game.table.D + back), by - uy * (game.table.D + back)
                if not P.place_ok(balls, x, y, game.kitchen, game.table):
                    continue
                if not _clear_path(balls, x, y, bx - ux * game.table.D, by - uy * game.table.D, {0, b}, game.table.D):
                    continue
                if not _clear_path(balls, bx, by, px, py, {0, b}, game.table.D):
                    continue
                score = d + back * 0.3 + (0.3 if k in (1, 4) else 0)
                if score < best_d:
                    best, best_d = (x, y), score
                break
    if best:
        return best
    return game._free_spot()


def _evaluate(game: Game, seat: int, params: dict) -> float:
    """Zarbani sinab ko'radi: natija qanchalik yaxshi (katta — yaxshi)."""
    g = Game.__new__(Game)
    g.__dict__.update({k: (dict(v) if isinstance(v, dict) else list(v) if isinstance(v, list) else v)
                       for k, v in game.__dict__.items()})
    g.anim_until = 0
    try:
        g.action(seat, "shot", dict(params, no=None))
    except ValueError:
        return -100
    if g.winner is not None:
        return 100 if g.win_seat == seat else -100
    score = 0.0
    m = g.message or {}
    if m.get("foul"):
        return -30
    mine = g.groups[seat]
    if g.turn == seat:
        score += 20
        # keyingi zarba imkoniyati
        cue = g.balls.get(0)
        if cue:
            nxt = _candidates(g.balls, g.target_group(seat), cue, g.table)
            score += 6 if nxt else -4
            if nxt:
                score -= nxt[0]["diff"]
    else:
        score -= 5
        cue = g.balls.get(0)
        if cue:
            opp = _candidates(g.balls, g.target_group(1 - seat), cue, g.table)
            score -= 8 if opp else -6
    if game.rus:
        score += 4 * (g.scores[seat] - game.scores[seat])
    elif mine:
        score += 2 * (len(game.remaining(seat)) - len(g.remaining(seat)))
        score -= 1.5 * (len(game.remaining(1 - seat)) - len(g.remaining(1 - seat)))
    return score


def bot_action(game: Game, seat: int, level: str = "medium") -> tuple:
    level = level if level in BOT_NOISE else "medium"
    rng = random.Random()
    balls = dict(game.balls)
    targets = game.target_group(seat)
    params: dict = {"spin": 0.0}
    if game.ball_in_hand:
        if game.is_break:
            cue = (P.HEAD[0] - 0.05, P.W / 2 + rng.uniform(-0.15, 0.15))
            if not P.place_ok(balls, *cue, True, game.table):
                cue = P.HEAD
        else:
            cue = _cue_spot(game, balls, targets)
        balls[0] = cue
        params["cue"] = [cue[0], cue[1]]
    cue = balls[0]

    if game.is_break:
        apex = P.FOOT
        ax, ay = apex[0] - cue[0], apex[1] - cue[1] + rng.uniform(-0.004, 0.004)
        ln = math.hypot(ax, ay)
        params.update(ax=ax / ln, ay=ay / ln, power=0.92 + rng.uniform(0, 0.08))
        return ("shot", params)

    cands = _candidates(balls, targets, cue, game.table)
    noise = BOT_NOISE[level]
    sims, budget = BOT_SIMS[level], BOT_TIME[level]
    chosen = None
    if cands:
        if sims and budget:
            t0 = time.monotonic()
            gsim = Game.__new__(Game)
            gsim.__dict__.update(game.__dict__)
            gsim.balls = balls
            gsim.ball_in_hand = False
            best_s = -1e9
            for c in cands[:sims]:
                if time.monotonic() - t0 > budget:
                    break
                for spin in ((0.0, -0.6, 0.6) if level == "hard" else (0.0,)):
                    p = {"ax": c["ax"], "ay": c["ay"], "power": c["power"], "spin": spin,
                         "pocket": c["pocket"]}
                    s = _evaluate(gsim, seat, p) - c["diff"] * 0.5
                    if s > best_s:
                        best_s, chosen = s, p
        else:
            c = cands[0] if level != "easy" else rng.choice(cands[:3])
            chosen = {"ax": c["ax"], "ay": c["ay"], "power": c["power"], "spin": 0.0, "pocket": c["pocket"]}
    if chosen is None:
        # himoya zarbasi: o'z sharlaridan biriga to'g'ri urish
        reach = [b for b in targets if b in balls and _clear_path(balls, cue[0], cue[1], *balls[b], {0, b}, game.table.D)]
        pool = reach or [b for b in targets if b in balls] or [b for b in balls if b != 0]
        b = min(pool, key=lambda i: math.dist(balls[i], cue))
        ax, ay = balls[b][0] - cue[0], balls[b][1] - cue[1]
        ln = math.hypot(ax, ay) or 1
        chosen = {"ax": ax / ln, "ay": ay / ln, "power": min(0.75, 0.25 + ln * 0.25), "spin": 0.0, "pocket": None}
        if 8 in targets and not game.rus:
            # 8-shar uchun eng yaqin cho'ntakni e'lon qilamiz
            bx, by = balls.get(8, cue)
            chosen["pocket"] = min(range(6), key=lambda k: math.dist(game.table.POCKET_AIM[k], (bx, by)))
    # inson kabi xato
    ang = math.atan2(chosen["ay"], chosen["ax"]) + math.radians(rng.gauss(0, noise))
    chosen["ax"], chosen["ay"] = math.cos(ang), math.sin(ang)
    chosen["power"] = min(1.0, max(0.05, chosen["power"] * (1 + rng.gauss(0, BOT_POWER_NOISE[level]))))
    params.update(chosen)
    return ("shot", params)

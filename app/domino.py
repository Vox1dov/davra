"""Domino (Double-Six): 28 tosh, 1 ga 1 va 2 ga 2, 3 kishi (har kim o'zi), bozordan olish yoki "blok" varianti, botlar.

Tosh "a-b" ko'rinishida yoziladi (a <= b). Zanjir chapdan o'ngga [chap, o'ng] juftliklar ro'yxati:
chap uch = chain[0][0], o'ng uch = chain[-1][1].
"""
from __future__ import annotations

import random
import time

FORMATS = {"1v1": 2, "3p": 3, "2v2": 4}
TARGETS = (0, 51, 101)  # 0 = bitta raund
HARD_TIME = 0.9  # qiyin bot o'ylash vaqti (soniya)

ALL_TILES = [(a, b) for a in range(7) for b in range(a, 7)]


def key(t: tuple[int, int]) -> str:
    a, b = sorted(t)
    return f"{a}-{b}"


def parse(s: str) -> tuple[int, int]:
    try:
        a, b = (int(x) for x in str(s).split("-"))
    except (TypeError, ValueError):
        raise ValueError("Noto'g'ri tosh")
    if not (0 <= a <= 6 and 0 <= b <= 6):
        raise ValueError("Noto'g'ri tosh")
    return (min(a, b), max(a, b))


def pips(t: tuple[int, int]) -> int:
    return t[0] + t[1]


def clean_rules(rules: dict | None) -> dict:
    r = rules or {}
    variant = r.get("variant")
    target = r.get("target")
    try:
        target = int(target)
    except (TypeError, ValueError):
        target = 0
    return {
        # draw: yurish bo'lmasa bozordan oladi; block: navbatni o'tkazadi
        "variant": variant if variant in ("draw", "block") else "draw",
        "target": target if target in TARGETS else 0,
    }


class Game:
    def __init__(self, fmt: str = "1v1", rules: dict | None = None, seed: int | None = None):
        if fmt not in FORMATS:
            raise ValueError("Noto'g'ri format")
        self.fmt = fmt
        self.rules = clean_rules(rules)
        self._set_fmt(fmt)
        self.rng = random.Random(seed)
        self.round_no = 0
        self.move_count = 0
        self.winner: str | None = None  # "done" o'yin tugaganda
        self.match_winner: int | None = None  # tomon; None = durang
        self.resigned: int | None = None
        self.last: dict = {}
        self.last_round: dict | None = None
        self.started_at = time.time()
        self.round_started_at = time.time()
        self._new_round(leader=None)

    def _set_fmt(self, fmt: str):
        self.fmt = fmt
        self.n = FORMATS[fmt]
        if self.n == 4:
            self.rules["variant"] = "block"  # 4 kishida hamma tosh tarqatiladi, bozor bo'lmaydi
        self.teams = [i % 2 for i in range(self.n)] if self.n == 4 else list(range(self.n))
        self.n_sides = max(self.teams) + 1
        self.scores = [0] * self.n_sides  # tomonlar bo'yicha ochko

    def expand(self, fmt: str):
        """Raund orasida yangi o'yinchilar qo'shildi: hisob noldan, toshlar qayta tarqatiladi."""
        self._set_fmt(fmt)
        if self.last_round:
            self.last_round = {**self.last_round, "reset": True}
        self.round_no -= 1
        self._new_round(leader=None)

    # ---------- raund ----------

    def _new_round(self, leader: int | None):
        self.round_no += 1
        tiles = ALL_TILES[:]
        self.rng.shuffle(tiles)
        self.hands: list[list[tuple[int, int]]] = [sorted(tiles[i * 7:(i + 1) * 7]) for i in range(self.n)]
        self.boneyard: list[tuple[int, int]] = tiles[self.n * 7:]
        self.chain: list[tuple[int, int]] = []
        self.placed: list[dict] = []  # zanjirdagi har bir tosh: kim qo'ygan (animatsiya uchun)
        self.anchor = 0  # birinchi qo'yilgan toshning zanjirdagi o'rni (taxta shu toshdan tarqaladi)
        self.passes = 0  # ketma-ket o'tkazishlar
        self.opening: str | None = None  # birinchi yurishda majburiy tosh
        self.missing: list[set[int]] = [set() for _ in range(self.n)]  # o'yinchida yo'q raqamlar (bot uchun)
        self.round_started_at = time.time()
        if leader is None:
            # eng katta dubl kimda bo'lsa, o'sha boshlaydi va aynan shu toshni qo'yadi
            best = None
            for seat, hand in enumerate(self.hands):
                for t in hand:
                    rank = (1, t[0]) if t[0] == t[1] else (0, pips(t), t[1])
                    if best is None or rank > best[0]:
                        best = (rank, seat, t)
            _, leader, tile = best
            self.opening = key(tile)
        self.turn = leader
        self._skip_stuck()

    # ---------- holat ----------

    def ends(self) -> tuple[int, int] | None:
        if not self.chain:
            return None
        return self.chain[0][0], self.chain[-1][1]

    def legal(self, seat: int) -> list[tuple[str, int]]:
        """(tosh, uch): uch 0 = chap, 1 = o'ng. Bo'sh zanjirda uch 1."""
        hand = self.hands[seat]
        if not self.chain:
            if self.opening:
                return [(self.opening, 1)] if parse(self.opening) in hand else []
            return [(key(t), 1) for t in hand]
        left, right = self.ends()
        out = []
        for t in hand:
            if left in t:
                out.append((key(t), 0))
            if right in t and not (left == right and left in t):  # ikki uch bir xil: bitta variant yetadi
                out.append((key(t), 1))
        return out

    def can_draw(self, seat: int) -> bool:
        return self.rules["variant"] == "draw" and bool(self.boneyard) and not self.legal(seat)

    def phase(self) -> str:
        if self.winner:
            return "over"
        if self.legal(self.turn):
            return "play"
        return "draw" if self.can_draw(self.turn) else "pass"

    # ---------- harakatlar ----------

    def action(self, seat: int, kind: str, tile: str | None = None, end: int | None = None):
        if self.winner:
            raise ValueError("O'yin tugagan")
        if seat != self.turn:
            raise ValueError("Hozir sizning navbatingiz emas")
        if kind == "play":
            self._play(seat, tile, end)
        elif kind == "draw":
            if not self.can_draw(seat):
                raise ValueError("Bozordan olib bo'lmaydi")
            t = self.boneyard.pop()
            self.hands[seat].append(t)
            self.hands[seat].sort()
            self._note_missing(seat)
            self.last = {"type": "draw", "seat": seat, "left": len(self.boneyard)}
            self.move_count += 1
            if not self.legal(seat) and not self.can_draw(seat):
                self._pass(seat)
        elif kind == "pass":
            if self.legal(seat) or self.can_draw(seat):
                raise ValueError("Yurishingiz bor")
            self._pass(seat)
        else:
            raise ValueError("Noma'lum harakat")

    def _note_missing(self, seat: int):
        e = self.ends()
        if e and not any(e[0] in t or e[1] in t for t in self.hands[seat]):
            self.missing[seat].update(e)

    def _play(self, seat: int, tile: str | None, end):
        t = parse(tile)
        if t not in self.hands[seat]:
            raise ValueError("Bu tosh sizda yo'q")
        opts = [e for k, e in self.legal(seat) if k == key(t)]
        if not opts:
            raise ValueError("Bu toshni qo'yib bo'lmaydi")
        try:
            end = int(end) if end is not None else None
        except (TypeError, ValueError):
            end = None
        if end not in opts:
            same_ends = bool(self.chain) and self.chain[0][0] == self.chain[-1][1]
            if end is not None and self.chain and not same_ends:
                raise ValueError("Bu uchga qo'yib bo'lmaydi")
            end = opts[0]  # uch ko'rsatilmagan yoki ikki uch bir xil
        self.hands[seat].remove(t)
        a, b = t
        if not self.chain:
            self.chain.append((a, b))
            self.placed.append({"seat": seat})
        elif end == 0:
            left = self.chain[0][0]
            self.chain.insert(0, (a, b) if b == left else (b, a))
            self.anchor += 1
            self.placed.insert(0, {"seat": seat})
        else:
            right = self.chain[-1][1]
            self.chain.append((a, b) if a == right else (b, a))
            self.placed.append({"seat": seat})
        self.opening = None
        self.passes = 0
        self.move_count += 1
        self.last = {"type": "play", "seat": seat, "tile": key(t), "end": 0 if end == 0 else 1}
        if not self.hands[seat]:
            return self._end_round(domino_seat=seat)
        self._next()

    def _pass(self, seat: int):
        self._note_missing(seat)
        self.passes += 1
        self.move_count += 1
        self.last = {"type": "pass", "seat": seat}
        if self.passes >= self.n:
            return self._end_round(domino_seat=None)  # "baliq": hech kim yura olmaydi
        self._next()

    def _next(self):
        self.turn = (self.turn + 1) % self.n
        self._skip_stuck()

    def _skip_stuck(self):
        """Blok variantida yurishi yo'q o'yinchi avtomatik o'tkazadi."""
        guard = 0
        while not self.winner and self.chain and not self.legal(self.turn) and not self.can_draw(self.turn):
            guard += 1
            if guard > self.n + 1:
                break
            seat = self.turn
            self._note_missing(seat)
            self.passes += 1
            self.last = {"type": "pass", "seat": seat, "auto": True}
            if self.passes >= self.n:
                return self._end_round(domino_seat=None)
            self.turn = (self.turn + 1) % self.n

    # ---------- raund yakuni va hisob ----------

    def side_pips(self, side: int) -> int:
        return sum(pips(t) for s in range(self.n) if self.teams[s] == side for t in self.hands[s])

    def _end_round(self, domino_seat: int | None):
        hands_left = {s: [key(t) for t in self.hands[s]] for s in range(self.n)}
        totals = [self.side_pips(i) for i in range(self.n_sides)]
        if domino_seat is not None:
            win_side = self.teams[domino_seat]
            reason = "domino"
        elif totals.count(min(totals)) == 1:
            win_side = totals.index(min(totals))  # baliq: kam ochkoli tomon yutadi
            reason = "blocked"
        else:
            win_side = None
            reason = "blocked"
        points = sum(totals) - totals[win_side] if win_side is not None else 0  # raqiblar qo'lida qolgan ochko
        if win_side is not None:
            self.scores[win_side] += points
        self.last_round = {"no": self.round_no, "winner": win_side, "seat": domino_seat, "reason": reason,
                           "points": points, "pips": totals, "hands": hands_left, "scores": list(self.scores)}
        self.last = {"type": "round", "seat": domino_seat, "winner": win_side}
        self.move_count += 1
        target = self.rules["target"]
        if not target:
            self.match_winner = win_side
            self.winner = "done"
            return
        best = max(self.scores)
        if best >= target and self.scores.count(best) == 1:
            self.match_winner = self.scores.index(best)
            self.winner = "done"
            return
        # keyingi raundni oldingi raund g'olibi (yoki navbatdagi o'yinchi) boshlaydi, istalgan tosh bilan
        leader = domino_seat if domino_seat is not None else (self.turn + 1) % self.n
        self._new_round(leader=leader)

    def resign(self, seat: int):
        if self.winner:
            return
        self.resigned = seat
        rest = [i for i in range(self.n_sides) if i != self.teams[seat]]
        top = [i for i in rest if self.scores[i] == max(self.scores[j] for j in rest)]
        self.match_winner = top[0] if len(top) == 1 else None
        self.winner = "done"
        self.move_count += 1

    def side_won(self, side: int) -> bool:
        return self.match_winner == side

    # ---------- JSON ----------

    def to_json(self, seat: int | None = None) -> dict:
        mine = seat is not None and 0 <= seat < self.n
        my_turn = mine and seat == self.turn and not self.winner
        return {
            "n": self.n,
            "teams": self.teams,
            "rules": self.rules,
            "chain": [[a, b] for a, b in self.chain],
            "placed": [p["seat"] for p in self.placed],
            "anchor": getattr(self, "anchor", 0),
            "ends": list(self.ends()) if self.chain else None,
            "hand": [key(t) for t in self.hands[seat]] if mine else [],
            "hand_counts": [len(h) for h in self.hands],
            "boneyard": len(self.boneyard),
            "turn": self.turn,
            "phase": self.phase(),
            "legal": [[k, e] for k, e in self.legal(seat)] if my_turn else [],
            "can_draw": bool(my_turn and self.can_draw(seat)),
            "opening": self.opening,
            "scores": self.scores,
            "target": self.rules["target"],
            "round": self.round_no,
            "last": self.last,
            "last_round": self.last_round,
            "move_count": self.move_count,
            "match_winner": self.match_winner,
            "resigned": self.resigned,
            "round_started": int(self.round_started_at * 1000),
            "started": int(self.started_at * 1000),
            # o'yin tugagach hamma toshlar ochiladi
            "hands_left": {s: [key(t) for t in self.hands[s]] for s in range(self.n)} if self.winner else None,
        }


# ================= botlar =================

def _hand_suits(hand) -> dict[int, int]:
    cnt = {v: 0 for v in range(7)}
    for a, b in hand:
        cnt[a] += 1
        if b != a:
            cnt[b] += 1
    return cnt


def _score_move(g: Game, seat: int, tile: str, end: int, level: str) -> float:
    """Evristik baho: og'ir toshlardan qutulish, dubllar, qo'lda ko'p bo'lgan raqamni uchda qoldirish,
    raqibda yo'q raqamni ochish, sherikka yordam."""
    t = parse(tile)
    hand = [x for x in g.hands[seat] if x != t]
    s = pips(t) * 1.0
    if t[0] == t[1]:
        s += 6
    if not g.chain:
        new_ends = (t[0], t[1])
    else:
        left, right = g.ends()
        if end == 0:
            other = t[1] if t[0] == left else t[0]
            new_ends = (other, right)
        else:
            other = t[1] if t[0] == right else t[0]
            new_ends = (left, other)
    if level == "easy":
        return s
    suits = _hand_suits(hand)
    # keyingi yurishlarim uchun uchlarda o'zimda bor raqamlar bo'lsin
    s += 3.0 * sum(min(suits[v], 3) for v in set(new_ends))
    nxt = (seat + 1) % g.n
    opp_missing = g.missing[nxt]
    partner = (seat + 2) % g.n if g.n == 4 else None
    for v in set(new_ends):
        if v in opp_missing:
            s += 5  # keyingi raqibda bu raqam yo'q: uni to'sib qo'yamiz
        if partner is not None and v in g.missing[partner]:
            s -= 3
    # raqamning hammasi (7 ta) chiqib bo'lgan bo'lsa, uch "o'lik" bo'ladi
    seen = _hand_suits([tuple(x) for x in g.chain] + [t])
    for v in set(new_ends):
        if seen[v] + suits[v] >= 7 and suits[v] == 0:
            s += 2
    return s


def _policy(g: Game, seat: int, level: str, rng: random.Random):
    legal = g.legal(seat)
    if not legal:
        return ("draw",) if g.can_draw(seat) else ("pass",)
    if level == "easy" and rng.random() < 0.35:
        k, e = rng.choice(legal)
        return ("play", k, e)
    best = max(legal, key=lambda m: (_score_move(g, seat, m[0], m[1], level), rng.random()))
    return ("play", best[0], best[1])


def _sample_world(g: Game, seat: int, rng: random.Random) -> Game:
    """Raqiblar qo'lini ma'lum ma'lumotga mos tasodifiy taqsimlash (determinizatsiya)."""
    w = Game.__new__(Game)
    w.__dict__ = {k: v for k, v in g.__dict__.items()}
    w.hands = [list(h) for h in g.hands]
    w.boneyard = list(g.boneyard)
    w.chain = list(g.chain)
    w.placed = list(g.placed)
    w.missing = [set(m) for m in g.missing]
    w.scores = list(g.scores)
    w.rng = random.Random(rng.random())
    w.last = dict(g.last)
    w.rules = dict(g.rules)
    w.rules["target"] = 0  # simulyatsiya faqat shu raund uchun
    hidden = [t for s in range(g.n) if s != seat for t in g.hands[s]] + list(g.boneyard)
    for _ in range(20):
        rng.shuffle(hidden)
        pool = list(hidden)
        ok = True
        new_hands = {}
        for s in range(g.n):
            if s == seat:
                continue
            need = len(g.hands[s])
            fit = [t for t in pool if not (set(t) & g.missing[s])]
            if len(fit) < need:
                ok = False
                break
            take = fit[:need]
            for t in take:
                pool.remove(t)
            new_hands[s] = take
        if ok:
            for s, h in new_hands.items():
                w.hands[s] = sorted(h)
            w.boneyard = pool
            return w
    # cheklovlarni bajarib bo'lmadi: oddiy aralashtirish
    pool = list(hidden)
    rng.shuffle(pool)
    for s in range(g.n):
        if s != seat:
            w.hands[s] = sorted(pool[:len(g.hands[s])])
            pool = pool[len(g.hands[s]):]
    w.boneyard = pool
    return w


def _rollout_value(w: Game, side: int, rng: random.Random) -> float:
    steps = 0
    while not w.winner and steps < 200:
        steps += 1
        mv = _policy(w, w.turn, "medium", rng)
        try:
            w.action(w.turn, *mv)
        except ValueError:
            break
    lr = w.last_round
    if not lr:
        return 0.0
    if lr["winner"] is None:
        return 0.0
    v = 1.0 + lr["points"] / 60
    return v if lr["winner"] == side else -v


def bot_action(g: Game, seat: int, level: str = "medium") -> tuple:
    rng = random.Random()
    legal = g.legal(seat)
    if not legal:
        return ("draw",) if g.can_draw(seat) else ("pass",)
    if len(legal) == 1 or level != "hard":
        return _policy(g, seat, level, rng)
    # qiyin: har bir yurish uchun ko'plab tasodifiy "dunyo"larda o'yinni oxirigacha o'ynab ko'radi
    side = g.teams[seat]
    totals = {m: 0.0 for m in legal}
    counts = {m: 0 for m in legal}
    deadline = time.time() + HARD_TIME
    i = 0
    while time.time() < deadline and i < 1600:
        m = legal[i % len(legal)]
        i += 1
        w = _sample_world(g, seat, rng)
        try:
            w.action(seat, "play", m[0], m[1])
        except ValueError:
            continue
        val = _rollout_value(w, side, rng) if not w.winner else (
            (1.0 + w.last_round["points"] / 60) * (1 if w.last_round["winner"] == side else -1)
            if w.last_round and w.last_round["winner"] is not None else 0.0)
        totals[m] += val + 0.02 * _score_move(g, seat, m[0], m[1], "medium") / 10
        counts[m] += 1
    best = max(legal, key=lambda m: totals[m] / counts[m] if counts[m] else -99)
    return ("play", best[0], best[1])

"""Durak (podkidnoy va perevodnoy): qoidalar va kompyuter raqib.

Kartalar "6S", "TH", "AD" ko'rinishida: birinchi belgi qiymat (T = 10), ikkinchisi mast.
36 karta (6 dan Tuzgacha). Kolodaning tagidagi ochiq karta kozirni belgilaydi va eng oxirida olinadi.

Qoidalar:
  * har kimga 6 tadan karta; eng kichik kozirli o'yinchi birinchi hujum qiladi;
  * hujumchi istalgan kartani tashlaydi, keyin u va boshqa o'yinchilar (himoyachidan tashqari)
    stolda bor qiymatdagi kartalarni qo'shib tashlaydi;
  * bitta qo'lda 6 tadan va himoyachining qo'lidagi kartalar sonidan ko'p tashlab bo'lmaydi;
  * himoyachi har kartani shu mastning kattarog'i yoki kozir bilan yopadi, yopa olmasa - ko'taradi;
    ko'tarishga qaror qilgandan keyin ham hujumchilar unga qo'shib tashlashi mumkin;
  * hamma yopilib, hech kim qo'shmasa - "Bito": kartalar chiqib ketadi, himoyachi keyin hujum qiladi;
    ko'targan o'yinchi esa navbatini o'tkazib yuboradi;
  * perevod (sozlama): himoyachi hali hech narsani yopmagan bo'lsa, xuddi shu qiymatdagi karta qo'yib
    hujumni keyingi o'yinchiga o'tkazadi;
  * qo'lida 6 tadan kam karta qolganlar kolodadan oladi: avval hujumchi, oxirida himoyachi;
  * kolodada karta qolmaganda kartasini tugatgan o'yinchi qutuladi; oxirgi qolgan - durak.
"""
from __future__ import annotations

import copy
import random
import time
from dataclasses import dataclass, field

SUITS = "SHDC"
RANKS = "6789TJQKA"
FORMATS = {"1v1": 2, "3p": 3, "4p": 4, "5p": 5, "6p": 6}
DEFAULT_RULES = {"perevod": False}
HAND = 6


def clean_rules(raw: dict | None) -> dict:
    raw = raw or {}
    return {"perevod": bool(raw.get("perevod", False))}


def rank(card: str) -> int:
    return RANKS.index(card[0])


def suit(card: str) -> str:
    return card[1]


def beats(attack: str, defend: str, trump: str) -> bool:
    if suit(defend) == suit(attack):
        return rank(defend) > rank(attack)
    return suit(defend) == trump and suit(attack) != trump


def new_deck() -> list[str]:
    return [r + s for s in SUITS for r in RANKS]


@dataclass
class Game:
    fmt: str = "1v1"
    rules: dict = field(default_factory=lambda: dict(DEFAULT_RULES))
    rng: random.Random = field(default_factory=random.Random)

    def __post_init__(self):
        self.n = FORMATS.get(self.fmt, 2)
        self.rules = clean_rules(self.rules)
        deck = new_deck()
        self.rng.shuffle(deck)
        self.deck = deck  # deck[0] - ochiq kozir karta (oxirida olinadi), karta oxiridan olinadi
        self.trump_card = deck[0]
        self.trump = suit(deck[0])
        self.hands: list[list[str]] = [[] for _ in range(self.n)]
        for _ in range(HAND):
            for s in range(self.n):
                self.hands[s].append(self.deck.pop())
        for s in range(self.n):
            self._sort(s)
        self.known: list[set[str]] = [set() for _ in range(self.n)]  # ko'tarilgan (hammaga ma'lum) kartalar
        self.discard: list[str] = []
        self.out: list[int] = []  # qutulganlar tartibi
        self.table: list[list[str | None]] = []  # [hujum, himoya|None]
        self.taking = False
        self.passed: set[int] = set()
        self.def_start = HAND
        self.winner: str | None = None  # "done"
        self.durak: int | None = None
        self.resigned: int | None = None
        self.move_count = 0
        self.last: dict = {"type": "deal", "seat": None, "n": 0}
        self.bouts = 0
        # birinchi hujum: eng kichik kozir kimda
        best = None
        for s in range(self.n):
            for c in self.hands[s]:
                if suit(c) == self.trump and (best is None or rank(c) < rank(best[1])):
                    best = (s, c)
        self.first_trump = best
        self.attacker = best[0] if best else self.rng.randrange(self.n)
        self.defender = self._next_active(self.attacker)
        self.turn = self.attacker

    # ---------- yordamchilar ----------

    def _sort(self, s: int):
        t = self.trump
        self.hands[s].sort(key=lambda c: (suit(c) == t, SUITS.index(suit(c)), rank(c)))

    def active(self, s: int) -> bool:
        return s not in self.out

    def _next_active(self, s: int) -> int:
        for k in range(1, self.n + 1):
            x = (s + k) % self.n
            if self.active(x):
                return x
        return s

    def throwers(self) -> list[int]:
        """Qo'shib tashlash navbati: avval asosiy hujumchi, keyin soat yo'nalishida qolganlar."""
        order = [self.attacker]
        x = self.attacker
        for _ in range(self.n - 1):
            x = (x + 1) % self.n
            if x != self.defender and self.active(x) and x not in order:
                order.append(x)
        return order

    def table_ranks(self) -> set[str]:
        return {c[0] for pair in self.table for c in pair if c}

    def undefended(self) -> list[int]:
        return [i for i, (_, d) in enumerate(self.table) if d is None]

    def slots(self) -> int:
        return max(0, min(HAND, self.def_start) - len(self.table))

    def can_throw(self, s: int) -> list[str]:
        """s o'yinchi hozir tashlashi mumkin bo'lgan kartalar."""
        if not self.table:
            return list(self.hands[s]) if s == self.attacker else []
        if self.slots() <= 0:
            return []
        ranks = self.table_ranks()
        return [c for c in self.hands[s] if c[0] in ranks]

    def can_transfer(self, s: int) -> list[str]:
        if not self.rules["perevod"] or s != self.defender or self.taking or not self.table:
            return []
        if any(d for _, d in self.table):
            return []
        r = self.table[0][0][0]
        if any(a[0] != r for a, _ in self.table):
            return []
        nxt = self._next_active(self.defender)
        if nxt == self.defender:
            return []
        if len(self.table) + 1 > min(HAND, len(self.hands[nxt])):
            return []
        return [c for c in self.hands[s] if c[0] == r]

    def phase(self) -> str:
        if self.winner:
            return "over"
        if not self.table:
            return "lead"
        if not self.taking and self.undefended():
            return "defend"
        return "throw"

    # ---------- harakatlar ----------

    def action(self, seat: int, kind: str, cards: list[str] | None = None, target: int | None = None):
        if self.winner:
            raise ValueError("O'yin tugagan")
        if seat != self.turn:
            raise ValueError("Navbat sizda emas")
        cards = [str(c) for c in (cards or [])]
        hand = self.hands[seat]
        if any(cards.count(c) > 1 or c not in hand for c in cards):
            raise ValueError("Bu karta sizda yo'q")
        ph = self.phase()
        if kind == "attack":
            if ph not in ("lead", "throw") or seat == self.defender or not cards:
                raise ValueError("Hozir tashlab bo'lmaydi")
            if ph == "lead":
                if len({c[0] for c in cards}) != 1:
                    raise ValueError("Birinchi yurishda faqat bir xil qiymatli kartalar")
                if len(cards) > min(HAND, self.def_start, len(self.hands[self.defender])):
                    raise ValueError("Juda ko'p karta")
            else:
                ranks = self.table_ranks()
                if any(c[0] not in ranks for c in cards):
                    raise ValueError("Faqat stolda bor qiymatdagi kartani tashlash mumkin")
                if len(cards) > self.slots():
                    raise ValueError("Bundan ko'p tashlab bo'lmaydi")
            if ph == "lead":
                self.def_start = len(self.hands[self.defender])
            for c in cards:
                hand.remove(c)
                self.known[seat].discard(c)
                self.table.append([c, None])
            self.passed = set()
            self.last = {"type": "attack", "seat": seat, "cards": cards}
        elif kind == "beat":
            if ph != "defend" or seat != self.defender or len(cards) != 1:
                raise ValueError("Hozir yopib bo'lmaydi")
            und = self.undefended()
            if target is None:
                target = next((i for i in und if beats(self.table[i][0], cards[0], self.trump)), None)
            if target not in und:
                raise ValueError("Bu karta allaqachon yopilgan")
            if not beats(self.table[target][0], cards[0], self.trump):
                raise ValueError("Bu karta bilan yopib bo'lmaydi")
            hand.remove(cards[0])
            self.known[seat].discard(cards[0])
            self.table[target][1] = cards[0]
            self.last = {"type": "beat", "seat": seat, "cards": cards, "target": target}
        elif kind == "transfer":
            ok = self.can_transfer(seat)
            if ph != "defend" or not cards or any(c not in ok for c in cards):
                raise ValueError("O'tkazib bo'lmaydi")
            nxt = self._next_active(self.defender)
            if len(self.table) + len(cards) > min(HAND, len(self.hands[nxt])):
                raise ValueError("Keyingi o'yinchida karta yetarli emas")
            for c in cards:
                hand.remove(c)
                self.known[seat].discard(c)
                self.table.append([c, None])
            self.attacker, self.defender = self.defender, nxt
            self.def_start = len(self.hands[nxt])
            self.passed = set()
            self.last = {"type": "transfer", "seat": seat, "cards": cards}
        elif kind == "take":
            if ph != "defend" or seat != self.defender:
                raise ValueError("Hozir ko'tarib bo'lmaydi")
            self.taking = True
            self.passed = set()
            self.last = {"type": "taking", "seat": seat}
        elif kind == "pass":
            if ph != "throw" or seat == self.defender:
                raise ValueError("Hozir mumkin emas")
            self.passed.add(seat)
            self.last = {"type": "pass", "seat": seat}
        else:
            raise ValueError("Noma'lum harakat")
        self.move_count += 1
        self.last["n"] = self.move_count
        self._advance()

    def _advance(self):
        """Keyingi harakat kimga tegishli ekanini aniqlaydi, kerak bo'lsa qo'lni yakunlaydi."""
        if self.winner:
            self.turn = -1
            return
        ph = self.phase()
        if ph == "lead":
            self.turn = self.attacker
            return
        if ph == "defend":
            self.turn = self.defender
            return
        for s in self.throwers():
            if s in self.passed:
                continue
            if self.can_throw(s):
                self.turn = s
                return
            self.passed.add(s)  # tashlaydigan kartasi yo'q - avtomatik o'tadi
        self._end_bout()

    def _end_bout(self):
        cards = [c for pair in self.table for c in pair if c]
        order = self.throwers()
        took = self.taking
        if took:
            self.hands[self.defender].extend(cards)
            self.known[self.defender].update(cards)
            self._sort(self.defender)
        else:
            self.discard.extend(cards)
        self.last = {"type": "take" if took else "bito", "seat": self.defender, "cards": cards, "n": self.move_count}
        self.table = []
        self.taking = False
        self.passed = set()
        self.bouts += 1
        # kolodadan olish: hujumchilar navbat bilan, himoyachi oxirida
        for s in order + [self.defender]:
            while len(self.hands[s]) < HAND and self.deck:
                self.hands[s].append(self.deck.pop())
            self._sort(s)
        # kartasi tugaganlar qutuladi
        if not self.deck:
            for s in order + [self.defender]:
                if self.active(s) and not self.hands[s]:
                    self.out.append(s)
        alive = [s for s in range(self.n) if self.active(s)]
        if len(alive) <= 1:
            self.durak = alive[0] if alive else None
            self.winner = "done"
            self.turn = -1
            return
        prev_def = self.defender
        if took:
            nxt = self._next_active(prev_def)
        else:
            nxt = prev_def if self.active(prev_def) else self._next_active(prev_def)
        self.attacker = nxt
        self.defender = self._next_active(nxt)
        self.def_start = len(self.hands[self.defender])
        self.turn = self.attacker

    def resign(self, seat: int):
        """Taslim bo'lgan o'yinchi durak bo'ladi va o'yin tugaydi."""
        if self.winner:
            return
        self.resigned = seat
        self.durak = seat
        self.winner = "done"
        self.turn = -1
        self.move_count += 1

    def side_won(self, seat: int) -> bool:
        return self.winner == "done" and self.durak is not None and seat != self.durak

    # ---------- ko'rinish ----------

    def to_json(self, seat: int | None) -> dict:
        over = self.winner is not None
        data = {
            "kind": "durak",
            "fmt": self.fmt,
            "rules": self.rules,
            "n": self.n,
            "phase": self.phase(),
            "turn": self.turn,
            "attacker": self.attacker,
            "defender": self.defender,
            "trump": self.trump,
            "trump_card": self.trump_card,
            "deck_left": len(self.deck),
            "discard": len(self.discard),
            "hand": list(self.hands[seat]) if seat is not None else [],
            "hand_counts": [len(h) for h in self.hands],
            "table": [list(p) for p in self.table],
            "taking": self.taking,
            "out": list(self.out),
            "passed": sorted(self.passed),
            "slots": self.slots(),
            "last": self.last,
            "move_count": self.move_count,
            "winner": self.winner,
            "durak": self.durak,
            "resigned": self.resigned,
            "bouts": self.bouts,
            "first_trump": list(self.first_trump) if self.first_trump and self.bouts == 0 else None,
        }
        if over:
            data["hands_left"] = {s: list(h) for s, h in enumerate(self.hands) if h}
        if seat is not None and seat == self.turn and not over:
            data["can_throw"] = self.can_throw(seat)
            data["can_transfer"] = self.can_transfer(seat)
        return data


# ---------------- Kompyuter raqib ----------------

def _cost(card: str, trump: str) -> int:
    return rank(card) + (10 if suit(card) == trump else 0)


def _defense_plan(game: Game, seat: int) -> list[tuple[int, str]] | None:
    """Har yopilmagan kartaga eng arzon yopuvchi karta (ochko'zlik bilan, kattasidan boshlab)."""
    hand = list(game.hands[seat])
    t = game.trump
    plan = []
    for i in sorted(game.undefended(), key=lambda i: -_cost(game.table[i][0], t)):
        opts = sorted((c for c in hand if beats(game.table[i][0], c, t)), key=lambda c: _cost(c, t))
        if not opts:
            return None
        plan.append((i, opts[0]))
        hand.remove(opts[0])
    return plan


def _candidates(game: Game, seat: int) -> list[tuple]:
    ph = game.phase()
    hand = game.hands[seat]
    t = game.trump
    if ph == "lead":
        out = []
        seen = set()
        pool = [c for c in hand if suit(c) != t] or hand
        if len(game.deck) == 0:
            pool = hand  # oxirida istalgan karta bilan hujum qilish mumkin
        for c in sorted(pool, key=lambda c: _cost(c, t)):
            if c[0] in seen:
                continue
            if len(seen) >= 4:
                break
            seen.add(c[0])
            same = [x for x in hand if x[0] == c[0] and suit(x) != t] or [c]
            out.append(("attack", [c], None))
            lim = min(HAND, game.def_start, len(game.hands[game.defender]))
            if len(same) > 1 and lim > 1:
                out.append(("attack", same[:lim], None))
        return out
    if ph == "defend":
        out = [("take", [], None)]
        plan = _defense_plan(game, seat)
        if plan:
            i, c = plan[0]
            out.append(("beat", [c], i))
            # boshqa variant: kozir ishlatmasdan yopish mumkin bo'lsa
        for c in game.can_transfer(seat)[:2]:
            out.append(("transfer", [c], None))
        return out
    out = [("pass", [], None)]
    for c in sorted(game.can_throw(seat), key=lambda c: _cost(c, t))[:3]:
        out.append(("attack", [c], None))
    return out


def _medium(game: Game, seat: int) -> tuple:
    ph = game.phase()
    t = game.trump
    hand = game.hands[seat]
    deck = len(game.deck)
    if ph == "lead":
        non_trump = [c for c in hand if suit(c) != t] or hand
        low = min(non_trump, key=lambda c: _cost(c, t))
        same = [c for c in non_trump if c[0] == low[0]]
        lim = min(HAND, game.def_start, len(game.hands[game.defender]))
        return ("attack", same[:max(1, lim)], None)
    if ph == "defend":
        tr = game.can_transfer(seat)
        tr_cheap = [c for c in tr if suit(c) != t or deck == 0]
        if tr_cheap:
            return ("transfer", [min(tr_cheap, key=lambda c: _cost(c, t))], None)
        plan = _defense_plan(game, seat)
        if not plan:
            return ("take", [], None)
        trumps = [c for _, c in plan if suit(c) == t]
        big = [c for c in trumps if rank(c) >= RANKS.index("Q")]
        if deck > 8 and (len(trumps) >= 2 or big) and len(game.table) <= 2:
            return ("take", [], None)
        i, c = plan[0]
        return ("beat", [c], i)
    # qo'shib tashlash
    opts = game.can_throw(seat)
    if not opts:
        return ("pass", [], None)
    if game.taking:
        junk = [c for c in opts if suit(c) != t]
        if junk:
            return ("attack", sorted(junk, key=lambda c: _cost(c, t))[:game.slots()], None)
        return ("pass", [], None)
    cheap = [c for c in opts if suit(c) != t and (deck == 0 or rank(c) <= RANKS.index("Q"))]
    if not cheap and deck == 0:
        cheap = opts
    if cheap:
        return ("attack", [min(cheap, key=lambda c: _cost(c, t))], None)
    return ("pass", [], None)


def _easy(game: Game, seat: int) -> tuple:
    rnd = game.rng
    ph = game.phase()
    hand = game.hands[seat]
    if ph == "lead":
        return ("attack", [rnd.choice(hand)], None)
    if ph == "defend":
        plan = _defense_plan(game, seat)
        if not plan or rnd.random() < 0.15:
            return ("take", [], None)
        und = game.undefended()
        i = und[0]
        opts = [c for c in hand if beats(game.table[i][0], c, game.trump)]
        if opts and rnd.random() < 0.5:
            return ("beat", [rnd.choice(opts)], i)
        i, c = plan[0]
        return ("beat", [c], i)
    opts = game.can_throw(seat)
    if opts and rnd.random() < 0.5:
        return ("attack", [rnd.choice(opts)], None)
    return ("pass", [], None)


def _determinize(game: Game, seat: int, rnd: random.Random) -> Game:
    """Raqiblar qo'lini bilmaymiz: ma'lum bo'lmagan kartalarni tasodifiy taqsimlaymiz."""
    g = copy.deepcopy(game)
    g.rng = random.Random(rnd.random())
    unknown = list(g.deck[1:])
    need = {}
    for s in range(g.n):
        if s == seat:
            continue
        hidden = [c for c in g.hands[s] if c not in g.known[s]]
        unknown += hidden
        need[s] = len(hidden)
    rnd.shuffle(unknown)
    i = 0
    for s, k in need.items():
        g.hands[s] = [c for c in g.hands[s] if c in g.known[s]] + unknown[i:i + k]
        i += k
        g._sort(s)
    if g.deck:
        g.deck = [g.deck[0]] + unknown[i:]
    return g


def _rollout(g: Game, seat: int) -> float:
    steps = 0
    while not g.winner and steps < 600:
        s = g.turn
        g.action(s, *_medium(g, s))
        steps += 1
    if g.durak is None:
        return 0.6 if g.winner else 0.5
    if g.durak == seat:
        return 0.0
    # ertaroq qutulish biroz yaxshiroq
    return 1.0 + (0.1 / (1 + g.out.index(seat)) if seat in g.out else 0)


def _hard(game: Game, seat: int, budget: int = 240, time_limit: float = 1.2) -> tuple:
    cands = _candidates(game, seat)
    if len(cands) == 1:
        return cands[0]
    rnd = random.Random(game.rng.random())
    totals = [0.0] * len(cands)
    bad = [False] * len(cands)
    deadline = time.monotonic() + time_limit
    rounds = max(8, budget // len(cands))
    done = 0
    # har bir "dunyo"da hamma variantni sinaymiz - taqqoslash adolatli bo'lsin
    for _ in range(rounds):
        w = _determinize(game, seat, rnd)
        for i, cand in enumerate(cands):
            if bad[i]:
                continue
            g = copy.deepcopy(w)
            g.rng = random.Random(rnd.random())
            try:
                g.action(seat, *cand)
            except ValueError:
                bad[i] = True
                continue
            totals[i] += _rollout(g, seat)
        done += 1
        if done >= 8 and time.monotonic() > deadline:
            break
    best = max((i for i in range(len(cands)) if not bad[i]), key=lambda i: totals[i], default=None)
    return cands[best] if best is not None else _medium(game, seat)


def bot_action(game: Game, seat: int, level: str = "medium") -> tuple:
    if level == "hard":
        return _hard(game, seat)
    if level == "easy":
        return _easy(game, seat)
    return _medium(game, seat)

"""108: kartalardan birinchi bo'lib qutulish o'yini.

Asosiy qoidalar:
  * 36 karta. Har kimga 4 (yoki 5) tadan. Bitta karta ochib qo'yiladi.
  * Navbatdagi o'yinchi ochiq kartaga masti yoki qiymati mos karta tashlaydi.
    Dama istalgan kartaga tushadi va tashlagan o'yinchi mast tanlaydi.
  * Mos karta bo'lmasa, zaxiradan bitta karta olinadi; mos kelsa tashlash mumkin,
    aks holda navbat o'tadi.
  * Maxsus kartalar (xona egasi sozlaydi):
      6  - keyingisi 1 yoki 2 ta karta oladi va navbatini o'tkazadi
           (yoki tashlagan o'yinchi 6 ni o'zi yopishi kerak);
           "6 ga 6" yoqilsa, keyingisi o'z 6 si bilan jarimani keyingiga o'tkazadi (1, 2, 3...).
      7  - keyingisi 1 yoki 2 ta karta oladi va navbatini o'tkazadi; o'z 7 si bilan qaytarishi mumkin.
      8  - keyingi o'yinchi (yoki tashlaganning o'zi) 8 ni yopishi kerak.
      Tuz - keyingi o'yinchi navbatini o'tkazadi.
      10 - (ixtiyoriy) yo'nalishni aylantiradi.
      ♠ Qirol - (ixtiyoriy) keyingisi 4 ta oladi.
  * Kimdir kartalarini tugatsa, raund tugaydi; qolganlarning qo'lidagi kartalar ochkoga qo'shiladi:
    6-9 o'z qiymati, 10 = 10, Valet 2, Dama 3, Qirol 4, Tuz 11.
  * Aynan 108 to'plagan nolga tushadi. 108 dan oshgan yutqazadi.
"""
from __future__ import annotations

import copy
import random
from dataclasses import dataclass, field

SUITS = "SHDC"
RANKS = ["6", "7", "8", "9", "T", "J", "Q", "K", "A"]
VALUES = {"6": 6, "7": 7, "8": 8, "9": 9, "T": 10, "J": 2, "Q": 3, "K": 4, "A": 11}
TARGET = 108

FORMATS = {"1v1": 2, "3p": 3, "4p": 4, "5p": 5, "6p": 6}

DEFAULT_RULES = {
    "hand": 4,              # qo'ldagi kartalar: 4 yoki 5
    "six": "1",             # 6: "1" (1 ta oladi) | "2" (2 ta oladi) | "cover" (o'zi yopadi)
    "seven": "2",           # 7: "1" | "2"
    "eight": "self",        # 8 ni kim yopadi: "next" | "self" (standart: tashlaganning o'zi, yopish ixtiyoriy)
    "king_spades": False,   # ♠ Qirol: keyingisi 4 ta oladi
    "exact_win": False,     # aynan 108 to'plagan yutadi (aks holda nolga tushadi)
    "last_seven": False,    # oxirgi 7 bilan chiqish raundni tugatadi (7 bilan qaytarib bo'lmaydi)
    "six_return": True,     # 6 ga 6 bilan qaytarish (ixtiyoriy)
    "till_one": False,      # bitta o'yinchi qolguncha o'ynash
    "only_high": False,     # faqat 10, V, D, K, T sanaladi
    "eight_until": False,   # 8 ni yopguncha karta olinadi
    "ten_reverse": False,   # 10 yo'nalishni aylantiradi
    "nine_zero": False,     # 9 ochko bermaydi
    "zero_107": False,      # 107 ham nolga tushadi
    "eliminate": False,     # 108 dan oshgan chiqadi, qolganlar davom etadi
}


def clean_rules(raw: dict | None) -> dict:
    rules = dict(DEFAULT_RULES)
    raw = raw or {}
    for k, v in DEFAULT_RULES.items():
        if isinstance(v, bool) and k in raw:
            rules[k] = bool(raw[k])
    if str(raw.get("hand")) in ("4", "5"):
        rules["hand"] = int(raw["hand"])
    if str(raw.get("six")) in ("1", "2", "cover"):
        rules["six"] = str(raw["six"])
    if str(raw.get("seven")) in ("1", "2"):
        rules["seven"] = str(raw["seven"])
    if raw.get("eight") in ("next", "self"):
        rules["eight"] = raw["eight"]
    return rules


def rank(c: str) -> str:
    return c[0]


def suit(c: str) -> str:
    return c[1]


def new_deck() -> list[str]:
    return [r + s for s in SUITS for r in RANKS]


@dataclass
class Pending:
    kind: str   # "6" | "7" | "K"
    count: int  # olinadigan kartalar soni


@dataclass
class Game:
    fmt: str = "1v1"
    rules: dict = field(default_factory=lambda: dict(DEFAULT_RULES))
    rng: random.Random = field(default_factory=random.Random)

    def __post_init__(self):
        self.n = FORMATS[self.fmt]
        self.scores = [0] * self.n
        self.alive = [True] * self.n          # o'yinda qolganlar (108 dan oshmaganlar)
        self.winner: str | None = None
        self.winners: list[int] = []
        self.round_no = 0
        self.move_count = 0
        self.last_round: dict | None = None
        self.history: list[dict] = []
        self.last_event: dict | None = None
        self.dealer = self.rng.randrange(self.n)
        self._start_round()

    # ---------- raund ----------

    def _start_round(self):
        self.round_no += 1
        self.deck = new_deck()
        self.rng.shuffle(self.deck)
        self.hands: list[list[str]] = [[] for _ in range(self.n)]
        self.in_round = [self.alive[s] for s in range(self.n)]
        for _ in range(self.rules["hand"]):
            for s in range(self.n):
                if self.in_round[s]:
                    self.hands[s].append(self.deck.pop())
        top = self.deck.pop()
        self.pile = [top]
        self.suit = suit(top)
        self.direction = 1
        self.pending: Pending | None = None
        self.cover: int | None = None       # shu o'yinchi ochiq kartani yopishi shart
        self.drawn: str | None = None       # shu navbatda olingan karta (tashlash mumkin)
        self.finished: list[int] = []       # shu raundda kartasini tugatganlar
        self.finisher_pending: int | None = None
        self.idle = 0
        self.dealer = self._next_alive(self.dealer)
        self.turn = self._next_alive(self.dealer)
        for h in self.hands:
            self._sort(h)

    def expand(self, fmt: str):
        """Raund orasida yangi o'yinchilar qo'shildi: hisob noldan, kartalar qayta tarqatiladi."""
        self.fmt = fmt
        self.n = FORMATS[fmt]
        self.scores = [0] * self.n
        self.alive = [True] * self.n
        if self.last_round:
            self.last_round = {**self.last_round, "reset": True}
        self.round_no -= 1
        self._start_round()

    def _sort(self, hand: list[str]):
        hand.sort(key=lambda c: (SUITS.index(suit(c)), RANKS.index(rank(c))))

    def _next_alive(self, seat: int, step: int = 1) -> int:
        s = seat
        for _ in range(self.n * 2):
            s = (s + step) % self.n
            if self.alive[s]:
                return s
        return seat

    def _next_in_round(self, seat: int) -> int:
        s = seat
        for _ in range(self.n * 2):
            s = (s + self.direction) % self.n
            if self.in_round[s] and s not in self.finished:
                return s
        return seat

    def active_count(self) -> int:
        return sum(1 for s in range(self.n) if self.in_round[s] and s not in self.finished)

    @property
    def top(self) -> str:
        return self.pile[-1]

    def _draw(self, seat: int, k: int) -> list[str]:
        got = []
        for _ in range(k):
            if not self.deck:
                if len(self.pile) <= 1:
                    break
                rest = self.pile[:-1]
                self.pile = self.pile[-1:]
                self.rng.shuffle(rest)
                self.deck = rest
            got.append(self.deck.pop())
        self.hands[seat].extend(got)
        self._sort(self.hands[seat])
        return got

    # ---------- qoidalar ----------

    def matches(self, card: str) -> bool:
        if rank(card) == "Q":
            return True
        return suit(card) == self.suit or rank(card) == rank(self.top)

    def can_return(self, card: str) -> bool:
        p = self.pending
        if not p:
            return False
        if p.kind == "6":
            return self.rules["six_return"] and rank(card) == "6"
        if p.kind == "7":
            return rank(card) == "7" and not (self.rules["last_seven"] and self.finisher_pending is not None)
        return False

    def playable(self, seat: int) -> list[str]:
        if seat != self.turn or self.winner:
            return []
        hand = self.hands[seat]
        if self.pending:
            return [c for c in hand if self.can_return(c)]
        # karta olingach ham (ixtiyoriy yoki majburiy) qo'ldagi har qanday mos karta tashlanishi mumkin
        return [c for c in hand if self.matches(c)]

    def phase(self) -> str:
        if self.winner:
            return "over"
        if self.pending:
            return "penalty"
        if self.cover is not None:
            return "cover"
        return "play"

    # ---------- harakatlar ----------

    def action(self, seat: int, kind: str, card: str | None = None, choose: str | None = None):
        if self.winner:
            raise ValueError("O'yin tugagan")
        if seat != self.turn:
            raise ValueError("Navbat sizda emas")
        if kind == "play":
            if card not in self.playable(seat):
                raise ValueError("Bu kartani tashlab bo'lmaydi")
            if rank(card) == "Q" and not self.pending:
                if not choose or choose not in SUITS:
                    raise ValueError("Mast tanlang")
            self._play(seat, card, choose)
        elif kind == "take":
            if not self.pending:
                raise ValueError("Olinadigan jarima yo'q")
            p = self.pending
            got = self._draw(seat, p.count)
            self.pending = None
            self.last_event = {"type": "take", "seat": seat, "n": len(got)}
            self.move_count += 1
            if self.finisher_pending is not None:
                self._finish(self.finisher_pending)
                return
            self.turn = self._next_in_round(seat)
        elif kind == "draw":
            if self.pending:
                raise ValueError("Avval jarimani oling yoki qaytaring")
            if self.drawn:
                raise ValueError("Karta olindi: tashlang yoki o'tkazing")
            # mos karta bo'lsa ham karta olish mumkin (o'yinchi ixtiyori); 8 ni yopish ham majburiy emas
            self.move_count += 1
            if self.cover is not None and self.rules["eight_until"] and rank(self.top) == "8":
                # mos karta chiqquncha olinadi
                while True:
                    got = self._draw(seat, 1)
                    if not got or self.matches(got[0]):
                        break
                self.drawn = got[0] if got else None
            else:
                got = self._draw(seat, 1)
                self.drawn = got[0] if got else None
            self.last_event = {"type": "draw", "seat": seat}
            if not self.playable(seat):
                self._pass(seat)
        elif kind == "pass":
            if not self.drawn:
                raise ValueError("Avval karta oling")
            self._pass(seat)
        else:
            raise ValueError("Noma'lum yurish")

    def _pass(self, seat: int):
        # koloda va stol tugab, hech kim yura olmasa: raund tugaydi (hamma ochko oladi)
        self.idle = self.idle + 1 if not self.drawn and not self.deck and len(self.pile) <= 1 else 0
        self.drawn = None
        if self.idle >= self.active_count() * 2:
            self.idle = 0
            self._end_round(seat)
            return
        self.cover = None if self.cover == seat else self.cover
        self.turn = self._next_in_round(seat)

    def _play(self, seat: int, card: str, choose: str | None):
        self.hands[seat].remove(card)
        self.pile.append(card)
        self.move_count += 1
        self.drawn = None
        self.suit = choose if (rank(card) == "Q" and choose and not self.pending) else suit(card)
        self.last_event = {"type": "play", "seat": seat, "card": card, "suit": self.suit}
        if self.cover == seat:
            self.cover = None
        r = rank(card)
        finished = not self.hands[seat]

        if self.pending:  # jarimani qaytarish: keyingisiga o'tadi va o'sadi
            add = 1 if r == "6" else int(self.rules["seven"])
            self.pending = Pending(self.pending.kind, self.pending.count + add)
            if finished:
                self.finished.append(seat)
                if self.finisher_pending is None:
                    self.finisher_pending = seat
            nxt = self._next_in_round(seat)
            if nxt == seat or self.active_count() == 0:
                self._finish(self.finisher_pending if self.finisher_pending is not None else seat)
                return
            self.turn = nxt
            return

        stay = False  # shu o'yinchi yana yuradi
        skip = False  # keyingi o'yinchi navbatini o'tkazadi
        if r == "6":
            if self.rules["six"] == "cover":
                stay = True
                self.cover = seat
            else:
                self.pending = Pending("6", int(self.rules["six"]))
        elif r == "7":
            self.pending = Pending("7", int(self.rules["seven"]))
        elif r == "K" and suit(card) == "S" and self.rules["king_spades"]:
            self.pending = Pending("K", 4)
        elif r == "8":
            if self.rules["eight"] == "self":
                stay = True
                self.cover = seat
            else:
                self.cover = self._next_in_round(seat)
        elif r == "A":
            skip = True
        elif r == "T" and self.rules["ten_reverse"]:
            if self.active_count() <= 2:
                skip = True
            else:
                self.direction *= -1

        if finished and not stay:
            if self.pending:
                # jarima keyingi o'yinchiga qoladi; u hal bo'lgach raund tugaydi
                self.finished.append(seat)
                self.finisher_pending = seat
                nxt = self._next_in_round(seat)
                if nxt == seat:
                    self._finish(seat)
                    return
                self.turn = nxt
                return
            self._finish(seat)
            return
        if finished and stay:
            # oxirgi karta 6 yoki 8 bo'lsa, uni yopish kerak: karta olinadi
            self.cover = seat
            self.turn = seat
            return
        if stay:
            self.turn = seat
            return
        nxt = self._next_in_round(seat)
        if skip:
            nxt = self._next_in_round(nxt)
        self.turn = nxt

    def _finish(self, seat: int):
        """seat kartalarini tugatdi."""
        self.finisher_pending = None
        if seat not in self.finished:
            self.finished.append(seat)
        # jarimani qaytarib, kartasi tugaganlar ham chiqadi
        for s in range(self.n):
            if self.in_round[s] and not self.hands[s] and s not in self.finished:
                self.finished.append(s)
        if self.rules["till_one"] and self.active_count() > 1:
            self.pending = None
            self.cover = None
            self.turn = self._next_in_round(seat)
            return
        self._end_round(seat)

    def card_points(self, card: str) -> int:
        r = rank(card)
        if r == "9" and self.rules["nine_zero"]:
            return 0
        if self.rules["only_high"] and r in "6789":
            return 0
        return VALUES[r]

    def _end_round(self, first_out: int):
        added = [0] * self.n
        scored = [s for s in range(self.n) if self.in_round[s] and s not in self.finished]
        for s in scored:
            added[s] = sum(self.card_points(c) for c in self.hands[s])
        events = {}
        exact_winner = None
        for s in range(self.n):
            if not self.alive[s]:
                continue
            self.scores[s] += added[s]
            sc = self.scores[s]
            if added[s] and (sc == TARGET or (sc == TARGET - 1 and self.rules["zero_107"])):
                if self.rules["exact_win"] and sc == TARGET:
                    exact_winner = s
                    events[s] = "exact"
                else:
                    self.scores[s] = 0
                    events[s] = "zero"
            elif sc > TARGET:
                events[s] = "out"
        self.last_round = {"round": self.round_no, "first_out": first_out, "added": added,
                           "scores": list(self.scores), "events": events,
                           "hands": {s: list(self.hands[s]) for s in scored}}
        self.history.append(self.last_round)
        self.pending = None
        self.cover = None
        if exact_winner is not None:
            return self._game_over([exact_winner])
        over = [s for s in range(self.n) if self.alive[s] and self.scores[s] > TARGET]
        if over:
            if self.rules["eliminate"]:
                for s in over:
                    self.alive[s] = False
                left = [s for s in range(self.n) if self.alive[s]]
                if len(left) <= 1:
                    return self._game_over(left)
            else:
                left = [s for s in range(self.n) if self.alive[s] and s not in over]
                best = min(self.scores[s] for s in left) if left else None
                return self._game_over([s for s in left if self.scores[s] == best])
        self._start_round()

    def _game_over(self, winners: list[int]):
        self.winners = winners
        self.winner = "done"
        self.turn = -1

    def resign(self, seat: int):
        if self.winner:
            return
        self.alive[seat] = False
        left = [s for s in range(self.n) if self.alive[s]]
        if len(left) <= 1:
            self._game_over(left)
            return
        # ko'p kishilik o'yinda taslim bo'lgan chiqib ketadi, o'yin davom etadi
        self.in_round[seat] = False
        if self.turn == seat:
            self.pending = None
            self.drawn = None
            self.cover = None
            self.turn = self._next_in_round(seat)
        if self.active_count() <= 1:
            self._end_round(self.turn)

    def side_won(self, seat: int) -> bool:
        return self.winner == "done" and seat in self.winners

    # ---------- ko'rinish ----------

    def to_json(self, seat: int | None) -> dict:
        me_turn = seat is not None and seat == self.turn and not self.winner
        data = {
            "kind": "k108",
            "fmt": self.fmt,
            "rules": self.rules,
            "phase": self.phase(),
            "turn": self.turn,
            "direction": self.direction,
            "round": self.round_no,
            "top": self.top,
            "suit": self.suit,
            "deck_left": len(self.deck),
            "pile_count": len(self.pile),
            "hand": list(self.hands[seat]) if seat is not None else [],
            "hand_counts": [len(h) for h in self.hands],
            "scores": self.scores,
            "alive": self.alive,
            "in_round": [self.in_round[s] and s not in self.finished for s in range(self.n)],
            "pending": {"kind": self.pending.kind, "count": self.pending.count} if self.pending else None,
            "cover": self.cover,
            "last_event": self.last_event,
            "last_round": self.last_round,
            "winners": self.winners,
            "move_count": self.move_count,
            "winner": self.winner,
        }
        if me_turn:
            data["playable"] = self.playable(seat)
            data["drawn"] = self.drawn
            data["can_draw"] = not self.pending and not self.drawn and True
        return data


# ---------------- Kompyuter raqib ----------------

def _best_suit(hand: list[str], exclude: str | None = None) -> str:
    counts = {s: 0 for s in SUITS}
    for c in hand:
        if c != exclude and rank(c) != "Q":
            counts[suit(c)] += 1 + VALUES[rank(c)] / 20
    return max(SUITS, key=lambda s: counts[s])


def _candidates(game: Game, seat: int) -> list[tuple[str, str | None, str | None]]:
    out = []
    for c in game.playable(seat):
        if rank(c) == "Q" and not game.pending:
            out += [("play", c, su) for su in SUITS]
        else:
            out.append(("play", c, None))
    if game.pending:
        out.append(("take", None, None))
    elif not out:
        out.append(("pass", None, None) if game.drawn else ("draw", None, None))
    return out


def _determinize(game: Game, seat: int, rnd: random.Random) -> Game:
    g = copy.deepcopy(game)
    g.rng = random.Random(rnd.random())
    unknown = list(g.deck)
    for s in range(g.n):
        if s != seat:
            unknown += g.hands[s]
    rnd.shuffle(unknown)
    i = 0
    for s in range(g.n):
        if s != seat:
            k = len(g.hands[s])
            g.hands[s] = unknown[i:i + k]
            i += k
    g.deck = unknown[i:]
    return g


def _rollout(g: Game, seat: int) -> float:
    rnd_no = g.round_no
    steps = 0
    while not g.winner and g.round_no == rnd_no and steps < 600:
        s = g.turn
        k, c, ch = bot_action(g, s, "medium")
        g.action(s, k, c, ch)
        steps += 1
    lr = g.last_round if g.last_round and g.last_round["round"] == rnd_no else None
    if not lr:
        return -sum(g.card_points(c) for c in g.hands[seat]) * 1.0
    others = [lr["added"][s] for s in range(g.n) if s != seat and g.alive[s]] or [0]
    return -lr["added"][seat] * 1.5 + sum(others) / len(others)


def _hard_action(game: Game, seat: int, budget: int = 160):
    cands = _candidates(game, seat)
    if len(cands) == 1:
        return cands[0]
    rnd = random.Random(game.rng.random())
    sims = max(6, budget // len(cands))
    worlds = [_determinize(game, seat, rnd) for _ in range(sims)]
    best, best_v = cands[0], float("-inf")
    for cand in cands:
        total = 0.0
        for w in worlds:
            g = copy.deepcopy(w)
            g.action(seat, *cand)
            total += _rollout(g, seat)
        if total > best_v:
            best, best_v = cand, total
    return best


def bot_action(game: Game, seat: int, level: str = "medium") -> tuple[str, str | None, str | None]:
    if level == "hard":
        return _hard_action(game, seat)
    rnd = game.rng
    hand = game.hands[seat]
    playable = game.playable(seat)
    if game.pending:
        if playable:
            return "play", playable[0], None
        return "take", None, None
    if not playable:
        if game.drawn:
            return "pass", None, None
        return "draw", None, None
    if level == "easy":
        c = rnd.choice(playable)
        return "play", c, (_best_suit(hand, c) if rank(c) == "Q" else None)

    nxt = game._next_in_round(seat)
    opp_cards = len(game.hands[nxt])

    def score(c: str) -> float:
        r = rank(c)
        s = game.card_points(c) * 1.0               # qimmat kartadan qutulish
        if r == "Q":
            s -= 14 if len(hand) > 2 else -5        # damani oxiriga saqlash
        if r in "67" or (r == "K" and suit(c) == "S" and game.rules["king_spades"]):
            s += 6 + (6 if opp_cards <= 2 else 0)   # raqibga jarima
        if r == "A":
            s += 4
        if r == "8" and game.rules["eight"] == "next":
            s += 3
        # keyin ham yurish qolishi uchun: shu mastdagi boshqa kartalar soni
        same = sum(1 for x in hand if x != c and (suit(x) == suit(c) or rank(x) == r))
        s += same * 0.8
        return s

    c = max(playable, key=score)
    return "play", c, (_best_suit(hand, c) if rank(c) == "Q" else None)

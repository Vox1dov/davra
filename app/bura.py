"""Bura ("4 karta"): ball yig'ish karta o'yini.

Asosiy qoidalar:
  * 36 karta (6 dan tuzgacha). Kuch tartibi: 6 7 8 9 V D K 10 T.
  * Ochkolar: tuz 11, o'n 10, qirol 4, dama 3, valet 2, qolganlari 0 (jami 120).
  * Har kimga 4 tadan (sozlamada 5 tadan) karta. Kolodaning oxirgi kartasi ochiladi:
    uning masti kozer bo'ladi va u eng oxirida olinadi.
  * Yuruvchi bir xil mastli 1..N kartani tashlaydi (N = eng kam kartali o'yinchining kartalari soni).
  * Keyingi o'yinchilar navbat bilan shuncha karta qo'yadi: hamma kartani urib
    (har biri bir xil mastdagi kattaroq karta yoki kozer bilan) yoki yopiq pastlab.
    Keyingi o'yinchi oxirgi urgan kartalarni urishi kerak.
  * Oxirgi urgan o'yinchi stoldagi barcha kartalarni oladi va keyingi yurishni boshlaydi.
  * Kolodadan qo'llar to'ldiriladi (avval olgan o'yinchi). Koloda hammaga teng
    yetmasa, ortib qolgan 1-5 karta oxirgi olgan o'yinchiga qo'shiladi (4 va 6 kishilik o'yinda).
  * Kartalar tugagach, tomonlarning ochkolari sanaladi va jarimalar yoziladi.
  * Kimdir yutqazish chegarasiga (12) yetsa, o'yin tugaydi.

Navbatsiz yurish (sozlamalarga qarab):
  * "Pishgan qo'l": qo'lda 4 ta (5 kartali variantda 5 ta) kozer;
    only_trumps o'chirilsa, istalgan bir xil mastli karta.
  * "Moskva": 3 ta tuz, biri kozer tuzi.
  * "4 konca": 4 karta, hammasi tuz yoki o'n.
"""
from __future__ import annotations

import copy
import random
from dataclasses import dataclass, field

SUITS = "SHDC"  # pika, chervi, bubni, chillik
RANKS = ["6", "7", "8", "9", "J", "Q", "K", "T", "A"]  # kuch tartibi bo'yicha
POINTS = {"A": 11, "T": 10, "K": 4, "Q": 3, "J": 2}
TOTAL_POINTS = 120

FORMATS = {
    # format: (o'yinchilar soni, jamoa raqamlari o'rindiq bo'yicha)
    "1v1": (2, [0, 1]),
    "3p": (3, [0, 1, 2]),
    "2v2": (4, [0, 1, 0, 1]),
    "222": (6, [0, 1, 2, 0, 1, 2]),
}

DEFAULT_RULES = {
    "five_cards": False,        # qo'lda 5 ta karta
    "must_beat": False,         # urish mumkin bo'lsa, pastlab bo'lmaydi
    "can_decline": True,        # pishgan qo'ldan voz kechish mumkin
    "only_trumps": True,        # navbatsiz faqat 4 ta kozer bilan (standart)
    "last_trump": True,         # dasta tugaganda oxirgi olingan yopiq kartaning turi yangi kozer bo'ladi
    "moskva": False,            # Moskva navbatsiz yuradi
    "moskva_all": False,        # Moskvada qo'ldagi hamma karta tashlanadi (aks holda 3 ta tuz)
    "konca": False,             # 4 konca navbatsiz yuradi
    "limit": 12,                # yutqazish chegarasi
    "low": 30,                  # shundan kam ball: +4 (ikki tomonli o'yinda)
    "over": "most",             # bir nechta tomon chegaradan oshsa: most | all
    "next": "taker",            # keyingi raundni kim boshlaydi: taker | rotate | random
}


def card_suit(card: str) -> str:
    return card[1]


def card_rank(card: str) -> str:
    return card[0]


def strength(card: str) -> int:
    return RANKS.index(card[0])


def points(card: str) -> int:
    return POINTS.get(card[0], 0)


def new_deck() -> list[str]:
    return [r + s for s in SUITS for r in RANKS]


def clean_rules(raw: dict | None) -> dict:
    rules = dict(DEFAULT_RULES)
    raw = raw or {}
    for key in ("five_cards", "must_beat", "can_decline", "only_trumps", "last_trump", "moskva", "moskva_all", "konca"):
        if key in raw:
            rules[key] = bool(raw[key])
    try:
        rules["limit"] = max(1, min(99, int(raw.get("limit", rules["limit"]))))
    except (TypeError, ValueError):
        pass
    if raw.get("low") in (30, 40, 50, "30", "40", "50"):
        rules["low"] = int(raw["low"])
    if raw.get("over") in ("most", "all"):
        rules["over"] = raw["over"]
    if raw.get("next") in ("taker", "rotate", "random"):
        rules["next"] = raw["next"]
    if rules["five_cards"]:
        rules["moskva"] = rules["konca"] = False
    return rules


def beats(attack: str, defend: str, trump: str) -> bool:
    """defend karta attack kartani uradimi."""
    if card_suit(defend) == card_suit(attack):
        return strength(defend) > strength(attack)
    return card_suit(defend) == trump and card_suit(attack) != trump


def can_beat_all(attack: list[str], defend: list[str], trump: str) -> bool:
    """Har bir hujum kartasini alohida himoya kartasi urishi mumkinmi (moslik topish)."""
    if len(attack) != len(defend):
        return False
    used = [False] * len(defend)

    def match(i: int) -> bool:
        if i == len(attack):
            return True
        for j, d in enumerate(defend):
            if not used[j] and beats(attack[i], d, trump):
                used[j] = True
                if match(i + 1):
                    return True
                used[j] = False
        return False

    # eng kuchli hujum kartalaridan boshlab tekshirish tezroq topadi
    attack = sorted(attack, key=lambda c: (card_suit(c) == trump, strength(c)), reverse=True)
    return match(0)


def _combos(hand: list[str], k: int) -> list[list[str]]:
    out: list[list[str]] = []

    def rec(start: int, cur: list[str]):
        if len(cur) == k:
            out.append(list(cur))
            return
        for i in range(start, len(hand)):
            cur.append(hand[i])
            rec(i + 1, cur)
            cur.pop()

    rec(0, [])
    return out


def beating_sets(hand: list[str], attack: list[str], trump: str) -> list[list[str]]:
    return [c for c in _combos(hand, len(attack)) if can_beat_all(attack, c, trump)]


@dataclass
class Play:
    seat: int
    cards: list[str]
    beat: bool  # True: urdi (yoki yurish), False: yopiq pastladi

    def to_json(self, viewer: int | None, reveal: bool) -> dict:
        hidden = not self.beat and not reveal and viewer != self.seat
        return {"seat": self.seat, "beat": self.beat, "cards": ["XX"] * len(self.cards) if hidden else list(self.cards)}


@dataclass
class Game:
    fmt: str = "1v1"
    rules: dict = field(default_factory=lambda: dict(DEFAULT_RULES))
    rng: random.Random = field(default_factory=random.Random)

    def __post_init__(self):
        self.n, self.teams = FORMATS[self.fmt]
        self.n_sides = max(self.teams) + 1
        self.hand_size = 5 if self.rules["five_cards"] else 4
        self.penalties = [0] * self.n_sides
        self.round_no = 0
        self.winner: str | None = None       # 'done' bo'lsa natija self.losers ichida
        self.losers: list[int] = []          # yutqazgan tomonlar
        self.history: list[dict] = []        # raundlar natijasi
        self.move_count = 0
        self.last_trick: dict | None = None
        self.trick_no = 0                    # tugagan qo'llar soni (animatsiya uchun, raundlar bo'ylab o'sadi)
        self.done_trick: dict | None = None  # oxirgi tugagan qo'l: raund almashsa ham saqlanadi
        self.last_round: dict | None = None
        self.leader = self.rng.randrange(self.n)
        self._start_round()

    # ---------- raund ----------

    def _start_round(self):
        self.round_no += 1
        deck = new_deck()
        self.rng.shuffle(deck)
        self.deck = deck
        self.trump_card = deck[0]  # oxirida olinadigan ochiq karta
        self.trump = card_suit(self.trump_card)
        self.new_trump: str | None = None    # dasta tugaganda kozerni o'zgartirgan karta
        self.hands: list[list[str]] = [[] for _ in range(self.n)]
        self.taken: list[list[str]] = [[] for _ in range(self.n)]
        for _ in range(self.hand_size):
            for s in range(self.n):
                self.hands[s].append(self.deck.pop())
        for h in self.hands:
            self._sort(h)
        self.table: list[Play] = []
        self.turn = self.leader
        self.declined: set[int] = set()
        self.last_trick = None
        self.special_seat: int | None = None
        self.round_first = self.leader
        self._check_special()

    def expand(self, fmt: str):
        """Raund orasida yangi o'yinchilar qo'shildi: jarima noldan, kartalar qayta tarqatiladi."""
        self.fmt = fmt
        self.n, self.teams = FORMATS[fmt]
        self.n_sides = max(self.teams) + 1
        self.penalties = [0] * self.n_sides
        if self.last_round:
            self.last_round = {**self.last_round, "reset": True}
        self.round_no -= 1
        self._start_round()

    def _sort(self, hand: list[str]):
        hand.sort(key=lambda c: (c[1] == self.trump, SUITS.index(c[1]), strength(c)))

    # ---------- navbatsiz yurish ----------

    def special_cards(self, seat: int) -> list[str] | None:
        """Shu o'yinchining navbatsiz yurish kartalari (bo'lmasa None)."""
        hand = self.hands[seat]
        r = self.rules
        if len(hand) == self.hand_size and len({card_suit(c) for c in hand}) == 1:
            if not r["only_trumps"] or card_suit(hand[0]) == self.trump:
                return list(hand)
        if r["moskva"] and not r["five_cards"]:
            aces = [c for c in hand if card_rank(c) == "A"]
            if len(aces) >= 3 and ("A" + self.trump) in aces:
                if r["moskva_all"]:
                    return list(hand)
                trump_ace = "A" + self.trump
                others = [c for c in aces if c != trump_ace][:2]
                return [trump_ace] + others
        if r["konca"] and not r["five_cards"] and len(hand) == 4 and all(card_rank(c) in "AT" for c in hand):
            return list(hand)
        return None

    def _check_special(self):
        """Yangi yurish boshida: navbatsiz yurishga haqli o'yinchi bormi."""
        self.special_seat = None
        if self.table:
            return
        for i in range(self.n):
            seat = (self.leader + i) % self.n
            if seat in self.declined:
                continue
            sp = self.special_cards(seat)
            if sp and len(sp) <= self.max_lead():
                if seat == self.leader and self.rules["can_decline"]:
                    return  # navbat baribir unda, maxsus yurish variant sifatida ko'rinadi
                self.special_seat = seat
                self.turn = seat
                return

    # ---------- harakatlar ----------

    def max_lead(self) -> int:
        return min(len(h) for h in self.hands)

    def lead_options(self, seat: int) -> list[list[str]]:
        """Yuruvchi uchun ruxsat etilgan barcha yurishlar."""
        hand = self.hands[seat]
        out = []
        k_max = self.max_lead()
        for k in range(1, k_max + 1):
            for combo in _combos(hand, k):
                if len({card_suit(c) for c in combo}) == 1:
                    out.append(combo)
        sp = self.special_cards(seat)
        if sp and len(sp) <= k_max and not any(sorted(sp) == sorted(o) for o in out):
            out.append(sp)
        return out

    def phase(self) -> str:
        if self.winner:
            return "over"
        if self.special_seat is not None:
            return "offer"
        return "lead" if not self.table else "respond"

    def target(self) -> list[str]:
        """Hozir urilishi kerak bo'lgan kartalar (oxirgi urgan yoki yurish)."""
        for p in reversed(self.table):
            if p.beat:
                return p.cards
        return []

    def action(self, seat: int, kind: str, cards: list[str] | None = None):
        if self.winner:
            raise ValueError("O'yin tugagan")
        if seat != self.turn:
            raise ValueError("Navbat sizda emas")
        cards = list(cards or [])
        phase = self.phase()
        hand = self.hands[seat]
        if phase == "offer":
            if kind == "special":
                self.special_seat = None
                self.leader = seat
                self._lead(seat, self.special_cards(seat) or [])
            elif kind == "skip" and self.rules["can_decline"]:
                self.declined.add(seat)
                self.special_seat = None
                self.turn = self.leader
                self._check_special()
            else:
                raise ValueError("Navbatsiz yurasizmi yoki yo'qmi, tanlang")
            return
        if not cards or len(set(cards)) != len(cards) or any(c not in hand for c in cards):
            raise ValueError("Bunday kartalar qo'lingizda yo'q")
        if phase == "lead":
            if kind != "lead" or not any(sorted(cards) == sorted(o) for o in self.lead_options(seat)):
                raise ValueError("Bir xil mastli kartalarni tanlang")
            self._lead(seat, cards)
            return
        # respond
        target = self.target()
        if len(cards) != len(self.table[0].cards):
            raise ValueError(f"{len(self.table[0].cards)} ta karta tanlang")
        if kind == "beat":
            if not can_beat_all(target, cards, self.trump):
                raise ValueError("Bu kartalar ura olmaydi")
            self._put(seat, cards, True)
        elif kind == "down":
            if self.rules["must_beat"] and beating_sets(hand, target, self.trump):
                raise ValueError("Urish majburiy")
            self._put(seat, cards, False)
        else:
            raise ValueError("Noma'lum yurish")

    def _lead(self, seat: int, cards: list[str]):
        self.declined = set()
        self.leader = seat
        self._put(seat, cards, True)

    def _put(self, seat: int, cards: list[str], beat: bool):
        for c in cards:
            self.hands[seat].remove(c)
        self.table.append(Play(seat, list(cards), beat))
        self.move_count += 1
        if len(self.table) < self.n:
            self.turn = (seat + 1) % self.n
            return
        self._finish_trick()

    def _finish_trick(self):
        winner = next(p.seat for p in reversed(self.table) if p.beat)
        cards = [c for p in self.table for c in p.cards]
        self.taken[winner].extend(cards)
        self.last_trick = {
            "winner": winner,
            "plays": self.table,
            "points": sum(points(c) for c in cards),
        }
        self.trick_no = getattr(self, "trick_no", 0) + 1
        self.done_trick = {"winner": winner, "plays": self.table}
        self.table = []
        self.leader = winner
        self.turn = winner
        # qo'llarni to'ldirish: avval olgan o'yinchi. Qo'llar doim teng bo'lishi uchun
        # koloda hammaga yetmasa, teng bo'linadi, ortgan kartalar olgan o'yinchiga qo'shiladi.
        had, last = len(self.deck), None
        need = self.hand_size - len(self.hands[winner])
        per = min(need, len(self.deck) // self.n)
        for i in range(self.n):
            s = (winner + i) % self.n
            for _ in range(per):
                card = self.deck.pop()
                self.hands[s].append(card)
                if card != self.trump_card:
                    last = card
            self._sort(self.hands[s])
        if per < need and self.deck:
            self.last_trick["extra"] = list(self.deck)
            self.taken[winner].extend(self.deck)
            self.deck = []
        if had and not self.deck and last and self.rules.get("last_trump"):  # .get: eski xonalarda bu qoida yo'q
            self._change_trump(last)
        if all(not h for h in self.hands):
            self._finish_round(winner)
        else:
            self._check_special()

    def _change_trump(self, card: str):
        """Dasta tugadi: oxirgi olingan yopiq kartaning turi raund oxirigacha kozer bo'ladi."""
        self.new_trump = card
        if card_suit(card) == self.trump:
            return
        self.trump = card_suit(card)
        self.declined.clear()  # kozer boshqa: navbatsiz yurish huquqi qaytadan ko'riladi
        for h in self.hands:
            self._sort(h)

    def _side_points(self) -> list[int]:
        pts = [0] * self.n_sides
        for seat in range(self.n):
            pts[self.teams[seat]] += sum(points(c) for c in self.taken[seat])
        return pts

    def _side_took(self) -> list[bool]:
        took = [False] * self.n_sides
        for seat in range(self.n):
            if self.taken[seat]:
                took[self.teams[seat]] = True
        return took

    def round_penalties(self, pts: list[int], took: list[bool]) -> list[int]:
        out = []
        for side in range(self.n_sides):
            p = pts[side]
            if not took[side]:
                out.append(6)
            elif self.n_sides == 2:
                out.append(4 if p < self.rules["low"] else 2 if p < TOTAL_POINTS // 2 else 0)
            else:
                # uch tomonli o'yin: 31 ochkodan kam olgan tomon +2
                out.append(2 if p < 31 else 0)
        return out

    def _finish_round(self, last_taker: int):
        pts = self._side_points()
        took = self._side_took()
        pen = self.round_penalties(pts, took)
        for i, v in enumerate(pen):
            self.penalties[i] += v
        self.last_round = {"round": self.round_no, "points": pts, "penalties": pen, "trump": self.trump_card}
        self.history.append(self.last_round)
        over = [i for i, v in enumerate(self.penalties) if v >= self.rules["limit"]]
        if over:
            if self.rules["over"] == "most":
                top = max(self.penalties[i] for i in over)
                self.losers = [i for i in over if self.penalties[i] == top]
            else:
                self.losers = over
            self.winner = "done"
            self.turn = -1
            return
        nxt = self.rules["next"]
        if nxt == "taker":
            self.leader = last_taker
        elif nxt == "rotate":
            self.leader = self.round_first + 1
        else:
            self.leader = self.rng.randrange(self.n)
        self.leader %= self.n
        self._start_round()

    def resign(self, seat: int):
        if self.winner:
            return
        self.losers = [self.teams[seat]]
        self.winner = "done"
        self.turn = -1

    def side_won(self, side: int) -> bool:
        return self.winner == "done" and side not in self.losers

    # ---------- ko'rinish ----------

    def to_json(self, seat: int | None) -> dict:
        over = self.winner is not None
        me_turn = seat is not None and seat == self.turn and not over
        data = {
            "kind": "bura",
            "fmt": self.fmt,
            "teams": self.teams,
            "rules": self.rules,
            "phase": self.phase(),
            "turn": self.turn,
            "leader": self.leader,
            "round": self.round_no,
            "trump": self.trump,
            "trump_card": self.trump_card,
            "new_trump": getattr(self, "new_trump", None),
            "deck_left": len(self.deck),
            "hand": list(self.hands[seat]) if seat is not None else [],
            "hand_counts": [len(h) for h in self.hands],
            "taken_counts": [len(t) for t in self.taken],
            "my_points": sum(points(c) for c in self.taken[seat]) if seat is not None else None,
            "table": [p.to_json(seat, False) for p in self.table],
            "target": self.target(),
            "penalties": self.penalties,
            "last_round": self.last_round,
            "last_trick": None,
            "losers": self.losers,
            "move_count": self.move_count,
            "winner": self.winner,
        }
        done = getattr(self, "done_trick", None)
        data["trick"] = {
            "no": getattr(self, "trick_no", 0),
            "winner": done["winner"] if done else None,
            "plays": [p.to_json(seat, False) for p in done["plays"]] if done else [],
        }
        if self.last_trick:
            lt = self.last_trick
            data["last_trick"] = {"winner": lt["winner"], "points": lt["points"],
                                  "plays": [p.to_json(seat, False) for p in lt["plays"]]}
        if me_turn:
            ph = self.phase()
            if ph == "lead":
                data["max_lead"] = self.max_lead()
                sp = self.special_cards(seat)
                data["special"] = sp if sp and len(sp) <= self.max_lead() else None
            elif ph == "respond":
                data["need"] = len(self.table[0].cards)
                data["can_beat"] = bool(beating_sets(self.hands[seat], self.target(), self.trump))
            elif ph == "offer":
                data["special"] = self.special_cards(seat)
        return data


# ---------------- Kompyuter raqib ----------------

def _cost(card: str, trump: str) -> float:
    """Kartaning "qadri": ochko + kozer bonusi + kuch."""
    return points(card) * 1.0 + (6 if card_suit(card) == trump else 0) + strength(card) * 0.3


def _candidates(game: Game, seat: int) -> list[tuple[str, list[str]]]:
    phase = game.phase()
    hand = game.hands[seat]
    if phase == "offer":
        return [("special", [])] + ([("skip", [])] if game.rules["can_decline"] else [])
    if phase == "lead":
        return [("lead", c) for c in game.lead_options(seat)]
    need = len(game.table[0].cards)
    target = game.target()
    out = [("beat", c) for c in beating_sets(hand, target, game.trump)]
    if not (game.rules["must_beat"] and out):
        # pastlash: faqat eng arzon bir nechta variant
        downs = sorted(_combos(hand, need), key=lambda c: sum(_cost(x, game.trump) for x in c))[:3]
        out += [("down", c) for c in downs]
    return out


def _determinize(game: Game, seat: int, rnd: random.Random) -> Game:
    """Raqiblar kartalarini bilmaymiz: ko'rinmaydigan kartalarni tasodifiy qayta taqsimlaymiz."""
    g = copy.deepcopy(game)
    g.rng = random.Random(rnd.random())
    unknown = list(g.deck[1:]) if g.deck else []  # deck[0] ochiq kozer karta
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
    if g.deck:
        g.deck = [g.deck[0]] + unknown[i:]
    return g


def _rollout_value(game: Game, side: int, round_no: int) -> float:
    """Raund oxirigacha o'rta botlar bilan o'ynab, tomonning ochkosini qaytaradi."""
    steps = 0
    while not game.winner and game.round_no == round_no and steps < 400:
        s = game.turn
        k, c = bot_action(game, s, "medium")
        game.action(s, k, c)
        steps += 1
    if game.round_no != round_no or game.winner:
        rnd = game.history[-1] if game.history else None
        if rnd:
            return rnd["points"][side] - rnd["penalties"][side] * 8
    return float(sum(points(c) for st in range(game.n) if game.teams[st] == side for c in game.taken[st]))


def _hard_action(game: Game, seat: int, budget: int = 120) -> tuple[str, list[str]]:
    cands = _candidates(game, seat)
    if len(cands) == 1:
        return cands[0]
    rnd = random.Random(game.rng.random())
    side = game.teams[seat]
    sims = max(4, budget // len(cands))
    best, best_val = cands[0], float("-inf")
    worlds = [_determinize(game, seat, rnd) for _ in range(sims)]
    for kind, cards in cands:
        total = 0.0
        for w in worlds:
            g = copy.deepcopy(w)
            g.action(seat, kind, cards)
            total += _rollout_value(g, side, game.round_no)
        if total > best_val:
            best, best_val = (kind, cards), total
    return best


def bot_action(game: Game, seat: int, level: str = "medium") -> tuple[str, list[str]]:
    if level == "hard":
        return _hard_action(game, seat)
    rnd = game.rng
    phase = game.phase()
    hand = game.hands[seat]
    trump = game.trump
    if phase == "offer":
        return "special", []
    if phase == "lead":
        options = game.lead_options(seat)
        sp = game.special_cards(seat)
        if sp and any(sorted(sp) == sorted(o) for o in options) and level != "easy":
            return "lead", sp
        if level == "easy":
            return "lead", rnd.choice(options)

        def lead_score(combo):
            # ko'p kartani bir mastda tashlash yaxshi, lekin qimmat kartalarni xavf ostiga qo'ymaslik
            val = sum(points(c) for c in combo)
            trumps = sum(card_suit(c) == trump for c in combo)
            strong = sum(strength(c) for c in combo) / len(combo)
            score = len(combo) * 2.5 - val * 0.35 - trumps * 4 + strong * 0.2
            return score

        return "lead", max(options, key=lead_score)

    # respond
    target = game.target()
    need = len(game.table[0].cards)
    sets = beating_sets(hand, target, trump)
    table_pts = sum(points(c) for p in game.table for c in p.cards)
    my_team = game.teams[seat]
    current_winner = next(p.seat for p in reversed(game.table) if p.beat)
    partner_winning = game.teams[current_winner] == my_team
    must = game.rules["must_beat"]

    def cheapest_down():
        return sorted(hand, key=lambda c: _cost(c, trump))[:need]

    if sets and not (partner_winning and not must):
        best = min(sets, key=lambda s: sum(_cost(c, trump) for c in s))
        spend = sum(_cost(c, trump) for c in best)
        gain = table_pts + sum(points(c) for c in best)
        if level == "easy":
            if rnd.random() < 0.6 or must:
                return "beat", best
        elif must or gain >= spend * 0.6 or gain >= 10:
            return "beat", best
        if must:
            return "beat", best
    if must and sets:
        return "beat", min(sets, key=lambda s: sum(_cost(c, trump) for c in s))
    if partner_winning and len(game.table) == game.n - 1:
        # sherik oladi va bizdan keyin hech kim yo'q: ochkoli kartalarni unga beramiz
        return "down", sorted(hand, key=lambda c: (card_suit(c) == trump, -points(c)))[:need]
    return "down", cheapest_down()

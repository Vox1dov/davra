"""Dengiz jangi (tezkor 8x8): qoidalar, kemalarni joylash, navbat, soat va botlar.

Qoidalar (foydalanuvchi tanlagan):
- maydon 8x8, 7 ta kema: 4, 3, 2, 2, 1, 1, 1 katakli; kemalar bir-biriga tegmaydi (burchagi bilan ham);
- tegdirgan o'yinchi yana otadi, xato ketsa navbat raqibga o'tadi;
- kema cho'ksa, atrofidagi kataklar o'zi belgilanadi (u yerda kema bo'lishi mumkin emas);
- do'st bilan: har o'yinchiga umumiy vaqt (5/10/30 daqiqa), vaqti tugagan yutqazadi; bot bilan vaqtsiz.

Raqibning kemalari mijozga hech qachon yuborilmaydi (faqat cho'kkani va o'yin tugagach hammasi).
Bot ham faqat otilgan kataklar natijasini ko'radi.
"""
from __future__ import annotations

import random
import time

N = 8
FLEET = (4, 3, 2, 2, 1, 1, 1)
CELLS = sum(FLEET)
FORMATS = {"1v1": 2}
TIME_CONTROLS = {"5": 300, "10": 600, "30": 1800}
DEFAULT_RULES = {"time": "10"}
PLACE_LIMIT = 90  # do'st bilan: kemalarni joylashga shuncha soniya, keyin server o'zi joylaydi

EMPTY, MISS, HIT, SUNK, AUTO = ".", "o", "x", "#", "~"


def clean_rules(rules: dict | None) -> dict:
    t = str((rules or {}).get("time", DEFAULT_RULES["time"]))
    return {"time": t if t in TIME_CONTROLS else DEFAULT_RULES["time"]}


def _around(cell: int):
    r, c = divmod(cell, N)
    for y in range(max(0, r - 1), min(N, r + 2)):
        for x in range(max(0, c - 1), min(N, c + 2)):
            if (y, x) != (r, c):
                yield y * N + x


def _sides(cell: int):
    r, c = divmod(cell, N)
    if r:
        yield cell - N
    if r < N - 1:
        yield cell + N
    if c:
        yield cell - 1
    if c < N - 1:
        yield cell + 1


AROUND = [tuple(_around(i)) for i in range(N * N)]
SIDES = [tuple(_sides(i)) for i in range(N * N)]


def _lines(size: int) -> list[tuple[int, ...]]:
    """Shu uzunlikdagi kema turishi mumkin bo'lgan hamma joylar."""
    out = []
    for r in range(N):
        for c in range(N):
            if c + size <= N:
                out.append(tuple(r * N + c + i for i in range(size)))
            if size > 1 and r + size <= N:
                out.append(tuple((r + i) * N + c for i in range(size)))
    return out


LINES = {n: _lines(n) for n in set(FLEET)}


def random_fleet() -> list[list[int]]:
    while True:
        busy: set[int] = set()
        fleet = []
        for size in FLEET:
            free = [ln for ln in LINES[size] if busy.isdisjoint(ln)]
            if not free:
                break
            ship = random.choice(free)
            fleet.append(list(ship))
            for c in ship:
                busy.add(c)
                busy.update(AROUND[c])
        else:
            return fleet


def check_fleet(ships) -> list[list[int]]:
    """Mijozdan kelgan joylashuvni tekshiradi (xato bo'lsa ValueError)."""
    bad = ValueError("Kemalar noto'g'ri joylashgan")
    if not isinstance(ships, list) or len(ships) != len(FLEET):
        raise bad
    fleet = []
    for s in ships:
        if not isinstance(s, list) or not 1 <= len(s) <= max(FLEET) or not all(type(c) is int for c in s):
            raise bad
        s = sorted(s)
        if tuple(s) not in LINES.get(len(s), ()):
            raise bad
        fleet.append(s)
    if sorted(map(len, fleet), reverse=True) != list(FLEET):
        raise bad
    busy: set[int] = set()
    for s in fleet:
        if not busy.isdisjoint(s):
            raise bad
        for c in s:
            busy.add(c)
            busy.update(AROUND[c])
    return sorted(fleet, key=len, reverse=True)


class Game:
    def __init__(self, fmt: str = "1v1", rules: dict | None = None):
        self.rules = clean_rules(rules)
        self.fleets: list[list[list[int]] | None] = [None, None]
        self.grid = [[EMPTY] * (N * N) for _ in range(2)]  # grid[s] - s o'rindiqdagi o'yinchining dengizi
        self.phase = "place"  # place | play | done
        self.turn: int | None = None  # joylash paytida navbat yo'q
        self.move_count = 0
        self.shots = [0, 0]
        self.hits = [0, 0]
        self.last: dict | None = None
        self.winner: str | None = None  # "done" | "draw"
        self.win_seat: int | None = None
        self.reason: str | None = None  # fleet | resign | timeout | abandon
        self.clock: dict | None = None
        self.total_ms = 0.0
        self.turn_started: float | None = None
        self.place_until: float | None = None  # time.time() bo'yicha

    # ---------- soat ----------

    def start_clock(self, seconds: int):
        self.total_ms = seconds * 1000.0
        self.clock = {0: self.total_ms, 1: self.total_ms}
        self.place_until = time.time() + PLACE_LIMIT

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

    # ---------- joylash ----------

    def place(self, seat: int, ships=None):
        """ships berilmasa tasodifiy joylanadi."""
        if self.phase != "place":
            raise ValueError("Kemalar allaqachon joylangan")
        if self.fleets[seat] is not None:
            raise ValueError("Kemalar allaqachon joylangan")
        self.fleets[seat] = random_fleet() if ships is None else check_fleet(ships)
        if all(self.fleets):
            self.phase = "play"
            self.turn = random.randrange(2)
            self.place_until = None
            if self.clock:
                self.turn_started = time.monotonic()

    def place_due(self) -> bool:
        return self.phase == "place" and self.place_until is not None and time.time() >= self.place_until

    def auto_place(self):
        for s in (0, 1):
            if self.phase == "place" and self.fleets[s] is None:
                self.place(s)

    # ---------- o'q uzish ----------

    def sunk(self, seat: int) -> list[list[int]]:
        """Shu o'yinchining cho'kkan kemalari."""
        g = self.grid[seat]
        return [s for s in self.fleets[seat] or [] if g[s[0]] == SUNK]

    def shoot(self, seat: int, cell):
        if self.phase != "play" or self.winner is not None:
            raise ValueError("Hozir otib bo'lmaydi")
        if seat != self.turn:
            raise ValueError("Navbat sizda emas")
        if type(cell) is not int or not 0 <= cell < N * N:
            raise ValueError("Bunday katak yo'q")
        if self.check_timeout():
            return
        foe = 1 - seat
        g = self.grid[foe]
        if g[cell] != EMPTY:
            raise ValueError("Bu katakka otib bo'lingan")
        self.move_count += 1
        self.shots[seat] += 1
        ship = next((s for s in self.fleets[foe] if cell in s), None)
        res = "miss"
        if ship is None:
            g[cell] = MISS
        else:
            res = "hit"
            g[cell] = HIT
            self.hits[seat] += 1
            if all(g[c] == HIT for c in ship):
                res = "sunk"
                for c in ship:
                    g[c] = SUNK
                    for a in AROUND[c]:
                        if g[a] == EMPTY:
                            g[a] = AUTO
        self.last = {"seat": seat, "cell": cell, "res": res, "ship": list(ship) if res == "sunk" else None}
        if res == "miss":
            self._freeze()
            self.turn = foe
            if self.clock:
                self.turn_started = time.monotonic()
        elif len(self.sunk(foe)) == len(FLEET):
            self._freeze()
            self._end(seat, "fleet")

    def action(self, seat: int, kind: str, data=None):
        if kind == "shoot":
            self.shoot(seat, data)
        elif kind == "place":
            self.place(seat, data if isinstance(data, list) else [])
        else:
            raise ValueError("Noma'lum amal")

    # ---------- tugash ----------

    def _end(self, seat: int | None, reason: str):
        self._freeze()
        self.phase = "done"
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
        done = self.winner is not None
        ships = [self.fleets[s] if done or s == seat else None for s in (0, 1)]
        return {
            "phase": self.phase, "turn": self.turn, "move_count": self.move_count,
            "ready": [f is not None for f in self.fleets],
            "grid": ["".join(g) for g in self.grid],
            "ships": ships,
            "sunk": [self.sunk(s) for s in (0, 1)],
            "fleet": list(FLEET),
            "shots": list(self.shots), "hits": list(self.hits),
            "last": self.last,
            "winner": self.winner, "win_seat": self.win_seat, "reason": self.reason,
            "place_left": max(0, round((self.place_until - time.time()) * 1000)) if self.place_until else None,
            "clock": None if self.clock is None else {
                "0": round(self.remaining(0)), "1": round(self.remaining(1)),
                "running": str(self.turn) if self.clock_running() else None, "total": round(self.total_ms),
            },
        }


# ---------------- Kompyuter raqib ----------------

def _left(game: Game, foe: int) -> list[int]:
    """Raqibning hali suzayotgan kemalari uzunligi (cho'kkanlari hammaga ko'rinadi)."""
    left = list(FLEET)
    for s in game.sunk(foe):
        left.remove(len(s))
    return left


def _targets(g: list[str]) -> list[int]:
    """Yaralangan kemani davom ettirish mumkin bo'lgan kataklar."""
    hit = [i for i in range(N * N) if g[i] == HIT]
    if not hit:
        return []
    if len(hit) == 1:
        return [c for c in SIDES[hit[0]] if g[c] == EMPTY]
    step = hit[1] - hit[0]  # yo'nalish ma'lum: faqat ikki uchi
    return [c for c, near in ((hit[0] - step, hit[0]), (hit[-1] + step, hit[-1]))
            if 0 <= c < N * N and c in SIDES[near] and g[c] == EMPTY]


def _heat(g: list[str], sizes: list[int]) -> list[int]:
    """Har katakda kema bo'lishi mumkin bo'lgan holatlar soni."""
    heat = [0] * (N * N)
    hit = {i for i in range(N * N) if g[i] == HIT}
    for n in sizes:
        for ln in LINES[n]:
            if hit:
                if not hit.issubset(ln) or any(g[c] not in (EMPTY, HIT) for c in ln):
                    continue
            elif any(g[c] != EMPTY for c in ln):
                continue
            for c in ln:
                heat[c] += 1
    return [h if g[i] == EMPTY else 0 for i, h in enumerate(heat)]


def bot_action(game: Game, seat: int, level: str = "medium") -> tuple:
    foe = 1 - seat
    g = game.grid[foe]
    free = [i for i in range(N * N) if g[i] == EMPTY]
    near = _targets(g)
    if level == "easy":  # yaralangan kemani ko'pincha davom ettiradi, qolganida tavakkal
        return "shoot", random.choice(near if near and random.random() < 0.6 else free)
    if level == "medium":
        return "shoot", random.choice(near or free)
    heat = _heat(g, _left(game, foe))
    top = max(heat)
    if top <= 0:
        return "shoot", random.choice(near or free)
    return "shoot", random.choice([i for i, h in enumerate(heat) if h >= top * 0.94])

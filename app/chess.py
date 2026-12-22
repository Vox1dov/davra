"""Shaxmat: to'liq FIDE qoidalari, shaxmat soati va kompyuter raqib.

Taxta 64 ta belgidan iborat ro'yxat: 0 = a8, 7 = h8, 56 = a1, 63 = h1.
  Katta harf - oq shakl, kichik harf - qora shakl, '.' - bo'sh katak.
  P/p piyoda, N/n ot, B/b fil, R/r ruh (ladya), Q/q farzin, K/k shoh.

Yurishlar UCI ko'rinishida: "e2e4", "e7e8q" (piyoda farzinga aylanadi).

Qoidalar: rokirovka, o'tib urish, piyodani almashtirish, shoh va mot, pat,
uch marta takrorlanish, 50 yurish qoidasi, kuch yetarli emasligi,
kelishilgan durang, taslim bo'lish va vaqt tugashi.
"""
from __future__ import annotations

import random
import time

FILES = "abcdefgh"
START = "rnbqkbnr" "pppppppp" + "." * 32 + "PPPPPPPP" "RNBQKBNR"

TIME_CONTROLS = {
    "none": None,
    "1+0": (60, 0),
    "3+2": (180, 2),
    "5+0": (300, 0),
    "10+0": (600, 0),
    "15+10": (900, 10),
    "30+0": (1800, 0),
}
TIMES = ("5+0", "10+0", "30+0")  # do'st bilan tanlanadigani; bot bilan vaqtsiz
DEFAULT_RULES = {"time": "10+0", "color": "random"}


def clean_rules(rules: dict | None) -> dict:
    out = dict(DEFAULT_RULES)
    rules = rules or {}
    if rules.get("time") in TIME_CONTROLS:
        out["time"] = rules["time"]
    if rules.get("color") in ("w", "b", "random"):
        out["color"] = rules["color"]
    return out


def sq_name(s: int) -> str:
    return FILES[s % 8] + str(8 - s // 8)


def parse_sq(name: str) -> int:
    if len(name) != 2 or name[0] not in FILES or name[1] not in "12345678":
        raise ValueError("Noto'g'ri katak")
    return (8 - int(name[1])) * 8 + FILES.index(name[0])


# ---------------- oldindan hisoblangan jadvallar ----------------

def _on(r: int, c: int) -> bool:
    return 0 <= r < 8 and 0 <= c < 8


def _jumps(offsets) -> list[list[int]]:
    table = []
    for s in range(64):
        r, c = divmod(s, 8)
        table.append([(r + dr) * 8 + c + dc for dr, dc in offsets if _on(r + dr, c + dc)])
    return table


def _rays(dirs) -> list[list[list[int]]]:
    table = []
    for s in range(64):
        r, c = divmod(s, 8)
        rays = []
        for dr, dc in dirs:
            ray, rr, cc = [], r + dr, c + dc
            while _on(rr, cc):
                ray.append(rr * 8 + cc)
                rr, cc = rr + dr, cc + dc
            if ray:
                rays.append(ray)
        table.append(rays)
    return table


KNIGHT = _jumps([(-2, -1), (-2, 1), (-1, -2), (-1, 2), (1, -2), (1, 2), (2, -1), (2, 1)])
KING = _jumps([(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)])
ROOK_RAYS = _rays([(-1, 0), (1, 0), (0, -1), (0, 1)])
BISHOP_RAYS = _rays([(-1, -1), (-1, 1), (1, -1), (1, 1)])
QUEEN_RAYS = [ROOK_RAYS[s] + BISHOP_RAYS[s] for s in range(64)]
# oq piyoda (r, c) dan (r-1, c±1) ni uradi; qora piyoda (r+1, c±1) ni
W_PAWN_ATT = _jumps([(-1, -1), (-1, 1)])
B_PAWN_ATT = _jumps([(1, -1), (1, 1)])
# sq ni uradigan piyoda qayerda turadi
W_PAWN_FROM = B_PAWN_ATT
B_PAWN_FROM = W_PAWN_ATT

CASTLE_LOSS = {60: "KQ", 63: "K", 56: "Q", 4: "kq", 7: "k", 0: "q"}


def attacked(b: list[str], s: int, by_white: bool) -> bool:
    """s katagini by_white tomoni uryaptimi."""
    if by_white:
        P, N, B, R, Q, K = "PNBRQK"
        pawns = W_PAWN_FROM[s]
    else:
        P, N, B, R, Q, K = "pnbrqk"
        pawns = B_PAWN_FROM[s]
    for t in KNIGHT[s]:
        if b[t] == N:
            return True
    for t in pawns:
        if b[t] == P:
            return True
    for t in KING[s]:
        if b[t] == K:
            return True
    for ray in ROOK_RAYS[s]:
        for t in ray:
            p = b[t]
            if p != ".":
                if p == R or p == Q:
                    return True
                break
    for ray in BISHOP_RAYS[s]:
        for t in ray:
            p = b[t]
            if p != ".":
                if p == B or p == Q:
                    return True
                break
    return False


# ---------------- pozitsiya ----------------

class Pos:
    __slots__ = ("board", "white", "castle", "ep", "half")

    def __init__(self, board: list[str], white: bool = True, castle: str = "KQkq", ep: int = -1, half: int = 0):
        self.board = board
        self.white = white
        self.castle = castle
        self.ep = ep
        self.half = half

    @classmethod
    def start(cls) -> "Pos":
        return cls(list(START))

    @classmethod
    def from_fen(cls, fen: str) -> "Pos":
        parts = fen.split()
        rows = parts[0].split("/")
        board = []
        for row in rows:
            for ch in row:
                board.extend("." * int(ch) if ch.isdigit() else ch)
        castle = parts[2] if len(parts) > 2 and parts[2] != "-" else ""
        ep = parse_sq(parts[3]) if len(parts) > 3 and parts[3] != "-" else -1
        half = int(parts[4]) if len(parts) > 4 else 0
        return cls(board, parts[1] == "w", castle, ep, half)

    def key(self) -> str:
        return "".join(self.board) + ("w" if self.white else "b") + self.castle + str(self.ep)

    def king_sq(self, white: bool) -> int:
        return self.board.index("K" if white else "k")

    def in_check(self) -> bool:
        return attacked(self.board, self.king_sq(self.white), not self.white)

    # --- yurishlar ---

    def pseudo_moves(self, captures_only: bool = False) -> list[tuple[int, int, str]]:
        b, white = self.board, self.white
        out = []
        add = out.append
        for s in range(64):
            p = b[s]
            if p == "." or p.isupper() != white:
                continue
            u = p.upper()
            if u == "P":
                if white:
                    fwd, start_row, last_row, atts = s - 8, 6, 0, W_PAWN_ATT[s]
                else:
                    fwd, start_row, last_row, atts = s + 8, 1, 7, B_PAWN_ATT[s]
                if b[fwd] == "." and (not captures_only or fwd // 8 == last_row):
                    if fwd // 8 == last_row:
                        for pr in "qrbn":
                            add((s, fwd, pr))
                    else:
                        add((s, fwd, ""))
                        dbl = fwd - 8 if white else fwd + 8
                        if s // 8 == start_row and b[dbl] == ".":
                            add((s, dbl, ""))
                for t in atts:
                    q = b[t]
                    if (q != "." and q.isupper() != white) or t == self.ep:
                        if t // 8 == last_row:
                            for pr in "qrbn":
                                add((s, t, pr))
                        else:
                            add((s, t, ""))
            elif u == "N" or u == "K":
                for t in (KNIGHT[s] if u == "N" else KING[s]):
                    q = b[t]
                    if q == ".":
                        if not captures_only:
                            add((s, t, ""))
                    elif q.isupper() != white:
                        add((s, t, ""))
                if u == "K" and not captures_only and self.castle:
                    self._castles(s, out)
            else:
                rays = ROOK_RAYS[s] if u == "R" else BISHOP_RAYS[s] if u == "B" else QUEEN_RAYS[s]
                for ray in rays:
                    for t in ray:
                        q = b[t]
                        if q == ".":
                            if not captures_only:
                                add((s, t, ""))
                        else:
                            if q.isupper() != white:
                                add((s, t, ""))
                            break
        return out

    def _castles(self, s: int, out: list):
        b, cr = self.board, self.castle
        if self.white:
            if s != 60:
                return
            enemy = False
            if "K" in cr and b[61] == "." and b[62] == "." and b[63] == "R" and not attacked(b, 60, enemy) \
                    and not attacked(b, 61, enemy) and not attacked(b, 62, enemy):
                out.append((60, 62, ""))
            if "Q" in cr and b[59] == "." and b[58] == "." and b[57] == "." and b[56] == "R" \
                    and not attacked(b, 60, enemy) and not attacked(b, 59, enemy) and not attacked(b, 58, enemy):
                out.append((60, 58, ""))
        else:
            if s != 4:
                return
            enemy = True
            if "k" in cr and b[5] == "." and b[6] == "." and b[7] == "r" and not attacked(b, 4, enemy) \
                    and not attacked(b, 5, enemy) and not attacked(b, 6, enemy):
                out.append((4, 6, ""))
            if "q" in cr and b[3] == "." and b[2] == "." and b[1] == "." and b[0] == "r" \
                    and not attacked(b, 4, enemy) and not attacked(b, 3, enemy) and not attacked(b, 2, enemy):
                out.append((4, 2, ""))

    def make(self, m: tuple[int, int, str]) -> "Pos":
        fr, to, pr = m
        b = self.board[:]
        white = self.white
        p = b[fr]
        cap = b[to]
        b[to] = p
        b[fr] = "."
        ep = -1
        half = self.half + 1
        u = p.upper()
        if u == "P":
            half = 0
            if to == self.ep:
                b[to + 8 if white else to - 8] = "."
            elif to - fr == 16 or fr - to == 16:
                mid = (fr + to) // 2
                enemy_p = "p" if white else "P"
                c = to % 8
                if (c > 0 and b[to - 1] == enemy_p) or (c < 7 and b[to + 1] == enemy_p):
                    ep = mid
            if pr:
                b[to] = pr.upper() if white else pr
        elif u == "K":
            if to - fr == 2:
                b[fr + 1], b[fr + 3] = b[fr + 3], "."
            elif fr - to == 2:
                b[fr - 1], b[fr - 4] = b[fr - 4], "."
        if cap != ".":
            half = 0
        castle = self.castle
        if castle:
            for sq in (fr, to):
                lost = CASTLE_LOSS.get(sq)
                if lost:
                    for ch in lost:
                        castle = castle.replace(ch, "")
        return Pos(b, not white, castle, ep, half)

    def is_legal_after(self, child: "Pos") -> bool:
        """child = self.make(m): yurgan tomonning shohi urilmayaptimi."""
        return not attacked(child.board, child.king_sq(self.white), child.white)

    def legal_moves(self) -> list[tuple[int, int, str]]:
        out = []
        for m in self.pseudo_moves():
            if self.is_legal_after(self.make(m)):
                out.append(m)
        return out

    def insufficient(self) -> bool:
        """Ikkala tomonda ham mot qo'yishga kuch yetmaydi."""
        minors = []
        for s, p in enumerate(self.board):
            if p in ".Kk":
                continue
            if p in "PpRrQq":
                return False
            minors.append((p, s))
        if len(minors) <= 1:
            return True
        if all(p in "Bb" for p, _ in minors):
            colors = {(s // 8 + s % 8) % 2 for _, s in minors}
            return len(colors) == 1
        return False

    def side_can_mate(self, white: bool) -> bool:
        """Vaqt tugaganda: raqib umuman mot qo'ya oladimi (faqat shoh yoki shoh+bitta yengil shakl bo'lsa - yo'q)."""
        pieces = [p for p in self.board if p != "." and p.isupper() == white and p.upper() != "K"]
        if not pieces:
            return False
        if len(pieces) == 1 and pieces[0].upper() in "NB":
            return False
        return True


def uci(m: tuple[int, int, str]) -> str:
    return sq_name(m[0]) + sq_name(m[1]) + m[2]


def parse_uci(s: str) -> tuple[int, int, str]:
    s = (s or "").strip().lower()
    if len(s) not in (4, 5):
        raise ValueError("Noto'g'ri yurish")
    pr = s[4:] if len(s) == 5 else ""
    if pr and pr not in "qrbn":
        raise ValueError("Noto'g'ri yurish")
    return parse_sq(s[:2]), parse_sq(s[2:4]), pr


def san(pos: Pos, m: tuple[int, int, str], legal: list | None = None) -> str:
    """Standart algebraik yozuv: e4, Nf3, exd5, O-O, e8=Q+, Qh7#."""
    fr, to, pr = m
    b = pos.board
    p = b[fr]
    u = p.upper()
    legal = legal if legal is not None else pos.legal_moves()
    if u == "K" and abs(to - fr) == 2:
        s = "O-O" if to > fr else "O-O-O"
    else:
        cap = b[to] != "." or (u == "P" and to == pos.ep)
        if u == "P":
            s = (FILES[fr % 8] + "x" if cap else "") + sq_name(to)
            if pr:
                s += "=" + pr.upper()
        else:
            others = [o for o in legal if o[1] == to and o[0] != fr and b[o[0]] == p]
            dis = ""
            if others:
                if not any(o[0] % 8 == fr % 8 for o in others):
                    dis = FILES[fr % 8]
                elif not any(o[0] // 8 == fr // 8 for o in others):
                    dis = str(8 - fr // 8)
                else:
                    dis = sq_name(fr)
            s = u + dis + ("x" if cap else "") + sq_name(to)
    child = pos.make(m)
    if child.in_check():
        s += "#" if not child.legal_moves() else "+"
    return s


# ---------------- o'yin ----------------

VALUES = {"P": 1, "N": 3, "B": 3, "R": 5, "Q": 9, "K": 0}


class Game:
    def __init__(self, rules: dict | None = None):
        self.rules = clean_rules(rules)
        self.pos = Pos.start()
        self.sans: list[str] = []
        self.ucis: list[str] = []
        self.boards: list[str] = [START]
        self.rep: dict[str, int] = {}
        self._remember()
        self.captured: dict[str, list[str]] = {"w": [], "b": []}  # shu rang urgan shakllar
        self.winner: str | None = None  # 'w' | 'b' | 'draw'
        self.reason: str | None = None
        self.draw_offer: str | None = None
        self.offer_ply = {"w": -10, "b": -10}
        self.draw_note: dict | None = None
        tc = TIME_CONTROLS[self.rules["time"]]
        self.clock = {"w": tc[0] * 1000.0, "b": tc[0] * 1000.0} if tc else None
        self.inc = tc[1] * 1000.0 if tc else 0.0
        self.turn_started: float | None = None
        self._legal_cache: list | None = None

    # --- yordamchilar ---

    def _remember(self):
        k = self.pos.key()
        self.rep[k] = self.rep.get(k, 0) + 1

    @property
    def turn(self) -> str:
        return "w" if self.pos.white else "b"

    @property
    def move_count(self) -> int:
        return len(self.ucis)

    def legal(self) -> list[tuple[int, int, str]]:
        if self._legal_cache is None:
            self._legal_cache = self.pos.legal_moves()
        return self._legal_cache

    def history_keys(self) -> set[str]:
        return set(self.rep)

    def remaining(self, color: str, now: float | None = None) -> float | None:
        if not self.clock:
            return None
        rem = self.clock[color]
        if self.winner is None and self.turn_started is not None and color == self.turn:
            rem -= ((now or time.monotonic()) - self.turn_started) * 1000
        return max(0.0, rem)

    def clock_running(self) -> bool:
        return bool(self.clock) and self.winner is None and self.turn_started is not None

    # --- harakatlar ---

    def check_timeout(self, now: float | None = None) -> bool:
        """Navbatdagi o'yinchining vaqti tugagan bo'lsa, o'yinni yakunlaydi."""
        if self.winner is not None or not self.clock_running():
            return False
        now = now or time.monotonic()
        if self.remaining(self.turn, now) > 0:
            return False
        loser = self.turn
        self.clock[loser] = 0.0
        self.turn_started = None
        other = "b" if loser == "w" else "w"
        if self.pos.side_can_mate(other == "w"):
            self._finish(other, "timeout")
        else:
            self._finish("draw", "timeout_draw")
        return True

    def play(self, move: str, now: float | None = None) -> str:
        if self.winner is not None:
            raise ValueError("O'yin tugagan")
        now = now or time.monotonic()
        if self.check_timeout(now):
            raise ValueError("Vaqt tugadi")
        m = parse_uci(move)
        legal = self.legal()
        if m not in legal:
            # piyoda oxirgi qatorga yetganda shakl ko'rsatilmasa - farzin
            if not m[2] and (m[0], m[1], "q") in legal:
                m = (m[0], m[1], "q")
            else:
                raise ValueError("Bunday yurish mumkin emas")
        color = self.turn
        if self.clock is not None:
            if self.turn_started is not None:
                self.clock[color] -= (now - self.turn_started) * 1000
                self.clock[color] += self.inc
        notation = san(self.pos, m, legal)
        b = self.pos.board
        target = b[m[1]]
        if target == "." and b[m[0]].upper() == "P" and m[1] == self.pos.ep:
            target = "p" if color == "w" else "P"
        if target != ".":
            self.captured[color].append(target)
        self.pos = self.pos.make(m)
        self._legal_cache = None
        self.sans.append(notation)
        self.ucis.append(uci(m))
        self.boards.append("".join(self.pos.board))
        self._remember()
        if self.draw_offer:  # taklif javobsiz qoldi - yurish bilan bekor bo'ladi
            self.draw_offer = None
        if self.clock is not None and self.move_count >= 2:
            self.turn_started = now  # soat ikkala tomon birinchi yurishidan keyin yuradi
        self._check_end()
        return notation

    def _check_end(self):
        pos = self.pos
        if not self.legal():
            if pos.in_check():
                self._finish("b" if pos.white else "w", "mate")
            else:
                self._finish("draw", "stalemate")
        elif pos.insufficient():
            self._finish("draw", "material")
        elif self.rep.get(pos.key(), 0) >= 3:
            self._finish("draw", "repetition")
        elif pos.half >= 100:
            self._finish("draw", "fifty")

    def _finish(self, winner: str, reason: str):
        if self.clock is not None and self.turn_started is not None:
            now = time.monotonic()
            self.clock[self.turn] = max(0.0, self.clock[self.turn] - (now - self.turn_started) * 1000)
        self.turn_started = None
        self.winner = winner
        self.reason = reason
        self.draw_offer = None

    def resign(self, color: str):
        if self.winner is None:
            self._finish("b" if color == "w" else "w", "resign")

    def abandon(self):
        """Ikkala o'yinchi ham o'yindan chiqib ketdi — durang."""
        if self.winner is None:
            self._finish("draw", "abandon")

    def offer_draw(self, color: str):
        if self.winner is not None:
            raise ValueError("O'yin tugagan")
        if self.draw_offer == color:
            raise ValueError("Taklif allaqachon yuborilgan")
        if self.draw_offer and self.draw_offer != color:
            self._finish("draw", "agreement")  # ikkalasi ham taklif qildi
            return
        if self.offer_ply[color] >= self.move_count - 1:
            raise ValueError("Durangni har yurishda taklif qilib bo'lmaydi")
        self.offer_ply[color] = self.move_count
        self.draw_offer = color

    def answer_draw(self, color: str, accept: bool):
        if self.winner is not None or not self.draw_offer or self.draw_offer == color:
            raise ValueError("Durang taklifi yo'q")
        if accept:
            self._finish("draw", "agreement")
        else:
            self.draw_note = {"declined_by": color, "ply": self.move_count, "n": (self.draw_note or {}).get("n", 0) + 1}
            self.draw_offer = None

    def captured_by(self, color: str) -> int:
        return sum(VALUES[p.upper()] for p in self.captured[color])

    def to_json(self, now: float | None = None) -> dict:
        now = now or time.monotonic()
        pos = self.pos
        check_sq = pos.king_sq(pos.white) if pos.in_check() else None
        material = self.captured_by("w") - self.captured_by("b")
        clock = None
        if self.clock is not None:
            clock = {
                "w": round(self.remaining("w", now)),
                "b": round(self.remaining("b", now)),
                "running": self.turn if self.clock_running() else None,
                "inc": round(self.inc),
            }
        return {
            "board": "".join(pos.board),
            "turn": self.turn,
            "moves": [uci(m) for m in self.legal()] if self.winner is None else [],
            "check": sq_name(check_sq) if check_sq is not None else None,
            "sans": self.sans,
            "ucis": self.ucis,
            "boards": self.boards,
            "captured": self.captured,
            "material": material,
            "winner": self.winner,
            "reason": self.reason,
            "draw_offer": self.draw_offer,
            "draw_note": self.draw_note,
            "clock": clock,
            "time": self.rules["time"],
            "move_count": self.move_count,
        }


# ---------------- kompyuter raqib ----------------

PIECE_VAL = {"P": 100, "N": 320, "B": 330, "R": 500, "Q": 900, "K": 0}

_PST = {
    "P": [
        0, 0, 0, 0, 0, 0, 0, 0,
        50, 50, 50, 50, 50, 50, 50, 50,
        10, 10, 20, 30, 30, 20, 10, 10,
        5, 5, 10, 25, 25, 10, 5, 5,
        0, 0, 0, 20, 20, 0, 0, 0,
        5, -5, -10, 0, 0, -10, -5, 5,
        5, 10, 10, -20, -20, 10, 10, 5,
        0, 0, 0, 0, 0, 0, 0, 0],
    "N": [
        -50, -40, -30, -30, -30, -30, -40, -50,
        -40, -20, 0, 0, 0, 0, -20, -40,
        -30, 0, 10, 15, 15, 10, 0, -30,
        -30, 5, 15, 20, 20, 15, 5, -30,
        -30, 0, 15, 20, 20, 15, 0, -30,
        -30, 5, 10, 15, 15, 10, 5, -30,
        -40, -20, 0, 5, 5, 0, -20, -40,
        -50, -40, -30, -30, -30, -30, -40, -50],
    "B": [
        -20, -10, -10, -10, -10, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 5, 10, 10, 5, 0, -10,
        -10, 5, 5, 10, 10, 5, 5, -10,
        -10, 0, 10, 10, 10, 10, 0, -10,
        -10, 10, 10, 10, 10, 10, 10, -10,
        -10, 5, 0, 0, 0, 0, 5, -10,
        -20, -10, -10, -10, -10, -10, -10, -20],
    "R": [
        0, 0, 0, 0, 0, 0, 0, 0,
        5, 10, 10, 10, 10, 10, 10, 5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        0, 0, 0, 5, 5, 0, 0, 0],
    "Q": [
        -20, -10, -10, -5, -5, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 5, 5, 5, 5, 0, -10,
        -5, 0, 5, 5, 5, 5, 0, -5,
        0, 0, 5, 5, 5, 5, 0, -5,
        -10, 5, 5, 5, 5, 5, 0, -10,
        -10, 0, 5, 0, 0, 0, 0, -10,
        -20, -10, -10, -5, -5, -10, -10, -20],
}
_K_MID = [
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20,
    -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20,
    20, 30, 10, 0, 0, 10, 30, 20]
_K_END = [
    -50, -40, -30, -20, -20, -30, -40, -50,
    -30, -20, -10, 0, 0, -10, -20, -30,
    -30, -10, 20, 30, 30, 20, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 20, 30, 30, 20, -10, -30,
    -30, -30, 0, 0, 0, 0, -30, -30,
    -50, -30, -30, -30, -30, -30, -30, -50]

# PST[belgi][katak] - oq nuqtai nazaridan baho (qora shakllar manfiy)
PST: dict[str, list[int]] = {".": [0] * 64}
for _u, _t in _PST.items():
    PST[_u] = [PIECE_VAL[_u] + _t[s] for s in range(64)]
    PST[_u.lower()] = [-(PIECE_VAL[_u] + _t[s ^ 56]) for s in range(64)]
PST["K"] = [0] * 64
PST["k"] = [0] * 64
PHASE = {"N": 1, "n": 1, "B": 1, "b": 1, "R": 2, "r": 2, "Q": 4, "q": 4}
CENTER_DIST = [max(3 - min(s // 8, 7 - s // 8), 3 - min(s % 8, 7 - s % 8)) for s in range(64)]

MATE = 100000
INF = 10 ** 9


def evaluate(pos: Pos) -> int:
    """Navbatdagi tomon nuqtai nazaridan baho (santipiyodalarda)."""
    b = pos.board
    score = 0
    phase = 0
    wb = bb = 0
    wmat = bmat = 0
    wpawns = bpawns = 0
    for s in range(64):
        p = b[s]
        if p == ".":
            continue
        score += PST[p][s]
        ph = PHASE.get(p)
        if ph:
            phase += ph
            if p.isupper():
                wmat += ph
            else:
                bmat += ph
        if p == "B":
            wb += 1
        elif p == "b":
            bb += 1
        elif p == "P":
            wpawns += 1
        elif p == "p":
            bpawns += 1
    if wb >= 2:
        score += 30
    if bb >= 2:
        score -= 30
    if phase > 24:
        phase = 24
    wk, bk = b.index("K"), b.index("k")
    score += (_K_MID[wk] * phase + _K_END[wk] * (24 - phase)) // 24
    score -= (_K_MID[bk ^ 56] * phase + _K_END[bk ^ 56] * (24 - phase)) // 24
    # endshpil: ustun tomon raqib shohini burchakka siqadi
    if phase <= 8:
        dist = abs(wk // 8 - bk // 8) + abs(wk % 8 - bk % 8)
        if score > 200 and bpawns == 0:
            score += 10 * CENTER_DIST[bk] + 4 * (14 - dist)
        elif score < -200 and wpawns == 0:
            score -= 10 * CENTER_DIST[wk] + 4 * (14 - dist)
    return score if pos.white else -score


class _Timeout(Exception):
    pass


class Searcher:
    def __init__(self, history: set[str], deadline: float, max_nodes: int = 10 ** 9):
        self.history = history
        self.deadline = deadline
        self.max_nodes = max_nodes
        self.nodes = 0
        self.tt: dict[str, tuple] = {}
        self.killers: dict[int, list] = {}
        self.hist: dict[tuple, int] = {}
        self.path: list[str] = []
        self._t0 = time.monotonic()

    def _tick(self):
        self.nodes += 1
        if self.nodes & 511 == 0 and (time.monotonic() > self.deadline or self.nodes > self.max_nodes):
            raise _Timeout

    def _order(self, pos: Pos, moves: list, best, ply: int) -> list:
        b = pos.board
        killers = self.killers.get(ply, ())
        hist = self.hist

        def score(m):
            if m == best:
                return 10 ** 7
            victim = b[m[1]]
            if victim != ".":
                return 10 ** 6 + PIECE_VAL[victim.upper()] * 10 - PIECE_VAL[b[m[0]].upper()] // 10
            if m[2]:
                return 9 * 10 ** 5 + PIECE_VAL[m[2].upper()]
            if m in killers:
                return 8 * 10 ** 5
            return hist.get(m, 0)

        return sorted(moves, key=score, reverse=True)

    def quiesce(self, pos: Pos, alpha: int, beta: int, ply: int) -> int:
        self._tick()
        stand = evaluate(pos)
        if stand >= beta:
            return stand
        if stand > alpha:
            alpha = stand
        b = pos.board
        moves = pos.pseudo_moves(captures_only=True)
        moves.sort(key=lambda m: (PIECE_VAL.get(b[m[1]].upper(), 100) if b[m[1]] != "." else 100) * 10
                   - PIECE_VAL[b[m[0]].upper()] // 10, reverse=True)
        for m in moves:
            victim = b[m[1]]
            gain = PIECE_VAL[victim.upper()] if victim != "." else 100
            if m[2]:
                gain += PIECE_VAL[m[2].upper()] - 100
            if stand + gain + 200 < alpha:
                continue
            child = pos.make(m)
            if not pos.is_legal_after(child):
                continue
            score = -self.quiesce(child, -beta, -alpha, ply + 1)
            if score >= beta:
                return score
            if score > alpha:
                alpha = score
        return alpha

    def search(self, pos: Pos, depth: int, alpha: int, beta: int, ply: int) -> int:
        self._tick()
        key = pos.key()
        if ply > 0 and (key in self.history or key in self.path or pos.half >= 100):
            return 0
        in_check = pos.in_check()
        if in_check:
            depth += 1
        if depth <= 0:
            return self.quiesce(pos, alpha, beta, ply)
        entry = self.tt.get(key)
        best_move = None
        if entry:
            e_depth, e_score, e_flag, best_move = entry
            if e_depth >= depth and ply > 0:
                if e_score > MATE - 1000:
                    e_score -= ply
                elif e_score < -MATE + 1000:
                    e_score += ply
                if e_flag == 0 or (e_flag == 1 and e_score >= beta) or (e_flag == -1 and e_score <= alpha):
                    return e_score
        alpha0 = alpha
        best_score = -INF
        best = None
        legal = 0
        self.path.append(key)
        try:
            for m in self._order(pos, pos.pseudo_moves(), best_move, ply):
                child = pos.make(m)
                if not pos.is_legal_after(child):
                    continue
                legal += 1
                if legal == 1:
                    score = -self.search(child, depth - 1, -beta, -alpha, ply + 1)
                else:
                    score = -self.search(child, depth - 1, -alpha - 1, -alpha, ply + 1)
                    if alpha < score < beta:
                        score = -self.search(child, depth - 1, -beta, -alpha, ply + 1)
                if score > best_score:
                    best_score, best = score, m
                if score > alpha:
                    alpha = score
                if alpha >= beta:
                    if pos.board[m[1]] == "." and not m[2]:
                        k = self.killers.setdefault(ply, [])
                        if m not in k:
                            k.insert(0, m)
                            del k[2:]
                        self.hist[m] = self.hist.get(m, 0) + depth * depth
                    break
        finally:
            self.path.pop()
        if legal == 0:
            return -MATE + ply if in_check else 0
        stored = best_score
        if stored > MATE - 1000:
            stored += ply
        elif stored < -MATE + 1000:
            stored -= ply
        flag = 0 if alpha0 < best_score < beta else (1 if best_score >= beta else -1)
        if len(self.tt) > 150_000:  # kichik serverda xotira tejaladi
            self.tt.clear()
        self.tt[key] = (depth, stored, flag, best)
        return best_score

    def root(self, pos: Pos, max_depth: int, noise: int = 0) -> tuple[tuple | None, int]:
        moves = pos.legal_moves()
        if not moves:
            return None, 0
        if len(moves) == 1:
            return moves[0], 0
        best, best_score = moves[0], -INF
        order = self._order(pos, moves, None, 0)
        rnd = {m: random.randint(-noise, noise) for m in moves} if noise else {}
        for depth in range(1, max_depth + 1):
            cur_best, cur_score = None, -INF
            alpha = -INF
            scored = []
            try:
                for m in order:
                    child = pos.make(m)
                    self.path.append(pos.key())
                    try:
                        if rnd:  # shovqin bilan har bir yurish aniq baholanishi kerak (to'liq oyna)
                            score = -self.search(child, depth - 1, -INF, INF, 1) + rnd[m]
                        else:
                            score = -self.search(child, depth - 1, -INF, -alpha, 1)
                    finally:
                        self.path.pop()
                    scored.append((score, m))
                    if score > cur_score:
                        cur_best, cur_score = m, score
                    if score > alpha:
                        alpha = score
            except _Timeout:
                # tugallanmagan chuqurlikda yaxshiroq yurish topilgan bo'lsa, uni olamiz
                if cur_best is not None and cur_score > best_score:
                    best, best_score = cur_best, cur_score
                break
            best, best_score = cur_best, cur_score
            scored.sort(key=lambda x: x[0], reverse=True)
            order = [m for _, m in scored]
            if abs(best_score) > MATE - 1000:
                break
            if time.monotonic() > self.deadline - (self.deadline - self._t0) * 0.55:
                break
        return best, best_score


# kichik debyut kitobi: bot har safar bir xil o'ynamasligi uchun
BOOK = {
    "": [("e2e4", 5), ("d2d4", 4), ("c2c4", 1), ("g1f3", 1)],
    "e2e4": [("e7e5", 4), ("c7c5", 3), ("e7e6", 2), ("c7c6", 2)],
    "e2e4 e7e5": [("g1f3", 5), ("b1c3", 1)],
    "e2e4 e7e5 g1f3": [("b8c6", 5), ("g8f6", 1)],
    "e2e4 e7e5 g1f3 b8c6": [("f1b5", 2), ("f1c4", 2), ("d2d4", 1)],
    "e2e4 e7e5 g1f3 b8c6 f1c4": [("f8c5", 2), ("g8f6", 2)],
    "e2e4 e7e5 g1f3 b8c6 f1b5": [("a7a6", 3), ("g8f6", 2)],
    "e2e4 e7e5 b1c3": [("g8f6", 1), ("b8c6", 1)],
    "e2e4 c7c5": [("g1f3", 3), ("b1c3", 1)],
    "e2e4 c7c5 g1f3": [("d7d6", 2), ("b8c6", 2), ("e7e6", 1)],
    "e2e4 e7e6": [("d2d4", 1)],
    "e2e4 e7e6 d2d4": [("d7d5", 1)],
    "e2e4 c7c6": [("d2d4", 1)],
    "e2e4 c7c6 d2d4": [("d7d5", 1)],
    "d2d4": [("d7d5", 3), ("g8f6", 3)],
    "d2d4 d7d5": [("c2c4", 3), ("g1f3", 1)],
    "d2d4 d7d5 c2c4": [("e7e6", 2), ("c7c6", 2)],
    "d2d4 g8f6": [("c2c4", 3), ("g1f3", 1)],
    "d2d4 g8f6 c2c4": [("e7e6", 2), ("g7g6", 2)],
    "c2c4": [("e7e5", 1), ("g8f6", 1), ("c7c5", 1)],
    "g1f3": [("d7d5", 1), ("g8f6", 1)],
}

LEVEL_CFG = {
    # (vaqt sekundda, maksimal chuqurlik, shovqin, tasodifiy yurish ehtimoli)
    "easy": (0.25, 1, 120, 0.25),
    "medium": (0.8, 3, 15, 0.0),
    "hard": (2.2, 12, 0, 0.0),
}


def _book_move(pos: Pos, ucis: list[str]) -> tuple | None:
    if len(ucis) > 6:
        return None
    options = BOOK.get(" ".join(ucis))
    if not options:
        return None
    legal = pos.legal_moves()
    options = [(parse_uci(u), w) for u, w in options]
    options = [(m, w) for m, w in options if m in legal]
    if not options:
        return None
    return random.choices([m for m, _ in options], weights=[w for _, w in options])[0]


def best_move(pos: Pos, history: set[str], ucis: list[str], level: str = "medium",
              time_left_ms: float | None = None) -> str | None:
    """Bot uchun eng yaxshi yurish (UCI)."""
    think, depth, noise, random_p = LEVEL_CFG.get(level, LEVEL_CFG["medium"])
    legal = pos.legal_moves()
    if not legal:
        return None
    if level != "easy":
        bm = _book_move(pos, ucis)
        if bm:
            return uci(bm)
    if random_p and random.random() < random_p:
        return uci(random.choice(legal))
    if time_left_ms is not None:
        think = min(think, max(0.05, time_left_ms / 1000 / 30))
    s = Searcher(history, time.monotonic() + think)
    m, _ = s.root(pos, depth, noise)
    return uci(m or random.choice(legal))


def bot_accepts_draw(pos: Pos, history: set[str], bot_white: bool) -> bool:
    """Bot durangni qabul qiladimi: faqat o'zi yomonroq ahvolda bo'lsa."""
    if pos.insufficient():
        return True
    s = Searcher(history, time.monotonic() + 0.3)
    try:
        score = s.search(pos, 2, -INF, INF, 1)
    except _Timeout:
        score = evaluate(pos)
    if pos.white != bot_white:
        score = -score
    return score < -150

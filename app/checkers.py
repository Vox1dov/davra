"""Rus shashkasi: qoidalar va kompyuter raqib.

Taxta 8x8, faqat qora kataklar ishlatiladi ((r + c) % 2 == 1).
Oq donalar pastda (5-7 qatorlar) va yuqoriga yuradi.
  'w' - oq dona,  'W' - oq damka
  'b' - qora dona, 'B' - qora damka
  '.' - bo'sh katak

Qoidalar:
  * dona oldinga bir katak yuradi, urishni esa oldinga ham, orqaga ham qiladi;
  * urish majburiy, bir yurishda ketma-ket bir nechta urish mumkin;
  * urilgan dona yurish tugagach olinadi, bitta donani ikki marta urib bo'lmaydi;
  * oxirgi qatorga yetgan dona damka bo'ladi (urish davomida ham)
    va urishni damka sifatida davom ettiradi;
  * damka istalgan masofaga yuradi va uzoqdan uradi;
  * yurish qolmagan o'yinchi yutqazadi.
"""
from __future__ import annotations

import random
import time
from dataclasses import dataclass, field

Square = tuple[int, int]
DIRS = ((-1, -1), (-1, 1), (1, -1), (1, 1))
# Damkalar bilan shuncha yarim yurish urishsiz o'tsa, durang
DRAW_PLIES = 30
# vaqt nazorati: har o'yinchiga umumiy vaqt (daqiqa -> soniya)
TIME_CONTROLS = {"5": 300, "10": 600, "15": 900, "20": 1200, "30": 1800, "60": 3600}
TIMES = ("5", "10", "30")  # tanlanadigani; qolgani eski xonalar soati uchun saqlanadi
DEFAULT_TIME = "10"
BOARDS = ("marble", "wood", "rishton", "green", "blue", "ruby")
PIECES = ("std", "p1", "p2", "p3", "uz", "wood")


def clean_rules(rules: dict | None) -> dict:
    """Xona sozlamalari: vaqt, doska va toshlar (xona egasi tanlaydi, ikkala o'yinchiga bir xil)."""
    rules = rules or {}
    t = str(rules.get("time", DEFAULT_TIME))
    out = {"time": t if t in TIMES else DEFAULT_TIME}
    if rules.get("board") in BOARDS:
        out["board"] = rules["board"]
    if rules.get("pcs") in PIECES:
        out["pcs"] = rules["pcs"]
    return out
LONE2_PLIES = 10  # 2 damka 1 yolg'iz damkaga qarshi: 5 yurishda (10 yarim yurish) urish bo'lmasa - durang
REPEAT_LIMIT = 5  # bir xil holat 5 marta takrorlansa - durang
DRAW_OFFERS = 3  # do'st bilan o'yinda har bir o'yinchiga durang takliflari soni
DRAW_MIN_PLY = 10  # durangni har bir o'yinchi 5 yurish qilgandan keyin taklif qilish mumkin


def initial_board() -> list[list[str]]:
    board = [["." for _ in range(8)] for _ in range(8)]
    for r in range(8):
        for c in range(8):
            if (r + c) % 2 == 1:
                if r < 3:
                    board[r][c] = "b"
                elif r > 4:
                    board[r][c] = "w"
    return board


def color_of(piece: str) -> str | None:
    if piece in ("w", "W"):
        return "w"
    if piece in ("b", "B"):
        return "b"
    return None


def other(color: str) -> str:
    return "b" if color == "w" else "w"


def _inside(r: int, c: int) -> bool:
    return 0 <= r < 8 and 0 <= c < 8


@dataclass
class Move:
    path: list[Square]
    captured: list[Square] = field(default_factory=list)

    def to_json(self) -> dict:
        return {"path": [list(p) for p in self.path], "captured": [list(p) for p in self.captured]}


def _promotes(piece: str, r: int) -> bool:
    return (piece == "w" and r == 0) or (piece == "b" and r == 7)


def _capture_sequences(board, start: Square, piece: str) -> list[Move]:
    """Berilgan donadan boshlanadigan barcha to'liq urish ketma-ketliklari."""
    color = color_of(piece)
    results: list[Move] = []

    def steps(pos: Square, pc: str, captured: list[Square]) -> list[tuple[Square, Square, str]]:
        """Bitta urish: (urilgan dona, tushish katagi, yangi dona turi)."""
        r, c = pos
        found = []
        for dr, dc in DIRS:
            if pc.isupper():
                # damka: diagonal bo'ylab birinchi donagacha boradi
                rr, cc = r + dr, c + dc
                while _inside(rr, cc) and (board[rr][cc] == "." or (rr, cc) == start):
                    rr += dr
                    cc += dc
                if not _inside(rr, cc):
                    continue
                target = (rr, cc)
                if color_of(board[rr][cc]) != other(color) or target in captured:
                    continue
                lr, lc = rr + dr, cc + dc
                while _inside(lr, lc) and (board[lr][lc] == "." or (lr, lc) == start):
                    found.append((target, (lr, lc), pc))
                    lr += dr
                    lc += dc
            else:
                rr, cc = r + dr, c + dc
                lr, lc = r + 2 * dr, c + 2 * dc
                if not _inside(lr, lc):
                    continue
                if color_of(board[rr][cc]) != other(color) or (rr, cc) in captured:
                    continue
                if board[lr][lc] != "." and (lr, lc) != start:
                    continue
                new_pc = pc.upper() if _promotes(pc, lr) else pc
                found.append(((rr, cc), (lr, lc), new_pc))
        return found

    def dfs(pos: Square, pc: str, path: list[Square], captured: list[Square]):
        options = steps(pos, pc, captured)
        if not options:
            if captured:
                results.append(Move(list(path), list(captured)))
            return
        # Damka uchun: agar biror tushish katagidan urish davom etsa,
        # faqat o'sha kataklarga tushish mumkin (rus shashkasi qoidasi).
        grouped: dict[Square, list[tuple[Square, str]]] = {}
        for target, land, new_pc in options:
            grouped.setdefault(target, []).append((land, new_pc))
        for target, lands in grouped.items():
            new_captured = captured + [target]
            if pc.isupper() and len(lands) > 1:
                cont = [(l, p) for l, p in lands if steps(l, p, new_captured)]
                if cont:
                    lands = cont
            for land, new_pc in lands:
                dfs(land, new_pc, path + [land], new_captured)

    dfs(start, piece, [start], [])
    return results


def _simple_moves(board, start: Square, piece: str) -> list[Move]:
    r, c = start
    moves = []
    if piece.isupper():
        for dr, dc in DIRS:
            rr, cc = r + dr, c + dc
            while _inside(rr, cc) and board[rr][cc] == ".":
                moves.append(Move([start, (rr, cc)]))
                rr += dr
                cc += dc
    else:
        forward = -1 if piece == "w" else 1
        for dc in (-1, 1):
            rr, cc = r + forward, c + dc
            if _inside(rr, cc) and board[rr][cc] == ".":
                moves.append(Move([start, (rr, cc)]))
    return moves


def legal_moves(board, color: str) -> list[Move]:
    captures: list[Move] = []
    simple: list[Move] = []
    for r in range(8):
        for c in range(8):
            piece = board[r][c]
            if color_of(piece) != color:
                continue
            captures.extend(_capture_sequences(board, (r, c), piece))
            if not captures:
                simple.extend(_simple_moves(board, (r, c), piece))
    return captures if captures else simple


def apply_move(board, move: Move) -> list[list[str]]:
    new = [row[:] for row in board]
    (sr, sc), (er, ec) = move.path[0], move.path[-1]
    piece = new[sr][sc]
    new[sr][sc] = "."
    for r, c in move.captured:
        new[r][c] = "."
    # yo'l davomida oxirgi qatorga tegsa, damka bo'ladi
    for r, _ in move.path[1:]:
        if _promotes(piece, r):
            piece = piece.upper()
    new[er][ec] = piece
    return new


def count_pieces(board, color: str) -> int:
    return sum(1 for row in board for p in row if color_of(p) == color)


def lone_king_case(board) -> bool:
    """Bir tomonda faqat 1 ta damka, boshqasida kamida 3 ta damka (15 yurishda yuta olmasa - durang)."""
    for c in ("w", "b"):
        mine = [p for row in board for p in row if color_of(p) == c]
        theirs = [p for row in board for p in row if color_of(p) == other(c)]
        if len(mine) == 1 and mine[0].isupper() and sum(1 for p in theirs if p.isupper()) >= 3:
            return True
    return False


def lone_limit(board) -> int:
    """Yolg'iz damka holati uchun durang chegarasi (yarim yurishlarda); 0 - bunday holat yo'q.
    3+ damka vs 1 damka - 30, 2 damka vs 1 damka - 10."""
    for c in ("w", "b"):
        mine = [p for row in board for p in row if color_of(p) == c]
        theirs = [p for row in board for p in row if color_of(p) == other(c)]
        if len(mine) == 1 and mine[0].isupper():
            kings = sum(1 for p in theirs if p.isupper())
            if kings >= 3:
                return DRAW_PLIES
            if kings == 2 and len(theirs) == 2:
                return LONE2_PLIES
    return 0


def kings_one_each(board) -> bool:
    """Ikkala tomonda ham faqat bittadan damka qolgan."""
    pcs = [p for row in board for p in row if p != "."]
    return len(pcs) == 2 and all(p.isupper() for p in pcs) and color_of(pcs[0]) != color_of(pcs[1])


class Game:
    """Bitta shashka partiyasi holati."""

    # durang taklifi (sinf darajasidagi qiymatlar: eski saqlangan o'yinlar ham ishlasin)
    draw_offer: str | None = None
    draw_note: dict | None = None
    offer_ply: dict | None = None
    reason: str | None = None
    offers: dict | None = None  # rang -> nechta durang taklif qilgan
    lone_plies: int = 0         # 3+ damka 1 yolg'iz damkaga qarshi holatdagi yarim yurishlar
    reps: dict | None = None    # holat -> necha marta uchragan (takrorlanish uchun)
    clock: dict | None = None   # rang -> qolgan vaqt (ms); None - vaqtsiz
    total_ms: float = 0.0
    turn_started: float | None = None  # navbat boshlangan vaqt (monotonic; server o'chiq turgan vaqt hisoblanmaydi)

    def __init__(self):
        self.board = initial_board()
        self.turn = "w"
        self.winner: str | None = None  # 'w', 'b', 'draw'
        self.quiet_king_plies = 0
        self.last_move: Move | None = None
        self.move_count = 0

    def moves(self) -> list[Move]:
        return legal_moves(self.board, self.turn) if self.winner is None else []

    def find_move(self, path: list[Square]) -> Move | None:
        path = [tuple(p) for p in path]
        for m in self.moves():
            if m.path == path:
                return m
        return None

    # --- soat ---

    def start_clock(self, seconds: int):
        self.clock = {"w": seconds * 1000.0, "b": seconds * 1000.0}
        self.total_ms = seconds * 1000.0
        self.turn_started = None  # soat ikkala tomon birinchi yurishidan keyin yuradi

    def clock_running(self) -> bool:
        return bool(self.clock) and self.winner is None and self.turn_started is not None

    def remaining(self, color: str, now: float | None = None) -> float | None:
        if not self.clock:
            return None
        rem = self.clock[color]
        if self.clock_running() and color == self.turn:
            rem -= ((now or time.monotonic()) - self.turn_started) * 1000
        return max(0.0, rem)

    def _freeze(self, now: float | None = None):
        """O'yin tugaganda soatni to'xtatadi."""
        if self.clock and self.turn_started is not None:
            self.clock[self.turn] = self.remaining(self.turn, now)
        self.turn_started = None

    def check_timeout(self, now: float | None = None) -> bool:
        """Navbatdagi o'yinchining vaqti tugagan bo'lsa, u yutqazadi."""
        if not self.clock_running() or self.remaining(self.turn, now) > 0:
            return False
        self.clock[self.turn] = 0.0
        self.turn_started = None
        self.winner, self.reason = other(self.turn), "timeout"
        self.draw_offer = None
        return True

    def play(self, move: Move):
        if self.winner is not None:
            raise ValueError("O'yin tugagan")
        now = time.monotonic()
        if self.check_timeout(now):
            raise ValueError("Vaqt tugadi")
        if self.clock_running():
            self.clock[self.turn] = self.remaining(self.turn, now)
        sr, sc = move.path[0]
        was_king = self.board[sr][sc].isupper()
        self.board = apply_move(self.board, move)
        self.last_move = move
        self.move_count += 1
        if move.captured or not was_king:
            self.quiet_king_plies = 0
        else:
            self.quiet_king_plies += 1
        self.turn = other(self.turn)
        self.draw_offer = None  # javobsiz taklif yurish bilan bekor bo'ladi
        lim = lone_limit(self.board)
        self.lone_plies = 0 if not lim or move.captured else (self.lone_plies or 0) + 1
        key = "".join("".join(r) for r in self.board) + self.turn
        if move.captured or not was_king:
            self.reps = {key: 1}  # urish yoki oddiy tosh yurishidan keyin eski holatlar qaytmaydi
        else:
            self.reps = {**(self.reps or {}), key: (self.reps or {}).get(key, 0) + 1}
        nxt = legal_moves(self.board, self.turn)
        if not nxt:
            self.winner = other(self.turn)
        elif kings_one_each(self.board) and not any(m.captured for m in nxt):
            self.winner, self.reason = "draw", "kings1"
        elif self.quiet_king_plies >= DRAW_PLIES:
            self.winner, self.reason = "draw", "quiet"
        elif lim and self.lone_plies >= lim:
            self.winner, self.reason = "draw", "lone"
        elif self.reps[key] >= REPEAT_LIMIT:
            self.winner, self.reason = "draw", "repeat"
        if self.clock is not None:
            self.turn_started = now if self.winner is None and self.move_count >= 2 else None

    def draw_left(self) -> int | None:
        """Avtomatik durangga qolgan yarim yurishlar (hisob ko'rinadigan bo'lsa), aks holda None."""
        if self.winner is not None:
            return None
        lim = lone_limit(self.board)
        opts = []
        if self.quiet_king_plies >= 6:
            opts.append(DRAW_PLIES - self.quiet_king_plies)
        if lim and (lim == LONE2_PLIES or (self.lone_plies or 0) >= 6):
            opts.append(lim - (self.lone_plies or 0))
        return max(1, min(opts)) if opts else None

    def abandon(self):
        """Ikkala o'yinchi ham o'yindan chiqib ketdi — durang."""
        if self.winner is None:
            self._freeze()
            self.winner, self.reason = "draw", "abandon"
            self.draw_offer = None

    def resign(self, color: str):
        if self.winner is None:
            self._freeze()
            self.winner = other(color)

    def offer_draw(self, color: str, limit: int | None = None):
        if self.winner is not None:
            raise ValueError("O'yin tugagan")
        if self.draw_offer == color:
            raise ValueError("Taklif allaqachon yuborilgan")
        if self.draw_offer and self.draw_offer != color:
            self._freeze()
            self.winner, self.reason = "draw", "agreement"  # ikkalasi ham taklif qildi
            return
        ply = self.offer_ply or {}
        if color in ply and ply[color] >= self.move_count - 1:
            raise ValueError("Durangni har yurishda taklif qilib bo'lmaydi")
        if self.move_count < DRAW_MIN_PLY:
            raise ValueError("Durangni har bir o'yinchi 5 yurish qilgandan keyin taklif qilish mumkin")
        used = (self.offers or {}).get(color, 0)
        if limit is not None and used >= limit:
            raise ValueError(f"Bir o'yinda ko'pi bilan {limit} marta durang taklif qilish mumkin")
        self.offer_ply = {**ply, color: self.move_count}
        self.offers = {**(self.offers or {}), color: used + 1}
        self.draw_offer = color

    def answer_draw(self, color: str, accept: bool):
        if self.winner is not None or not self.draw_offer or self.draw_offer == color:
            raise ValueError("Durang taklifi yo'q")
        if accept:
            self._freeze()
            self.winner, self.reason = "draw", "agreement"
        else:
            self.draw_note = {"declined_by": color, "ply": self.move_count, "n": (self.draw_note or {}).get("n", 0) + 1}
        self.draw_offer = None

    def captured_by(self, color: str) -> int:
        """Shu rang urgan raqib donalari soni."""
        return 12 - count_pieces(self.board, other(color))

    def to_json(self) -> dict:
        return {
            "board": ["".join(row) for row in self.board],
            "turn": self.turn,
            "winner": self.winner,
            "last_move": self.last_move.to_json() if self.last_move else None,
            "ply": self.move_count,  # mijoz bir yurishni ikki marta ovozlamasin (qayta ulanish, takror xabar)
            "moves": [m.to_json() for m in self.moves()],
            "captured": {"w": self.captured_by("w"), "b": self.captured_by("b")},
            "draw_offer": self.draw_offer,
            "draw_note": self.draw_note,
            "offers": self.offers or {},
            "quiet": max(self.quiet_king_plies, self.lone_plies or 0),
            "draw_left": self.draw_left(),
            "draw_plies": DRAW_PLIES,
            "draw_min_ply": DRAW_MIN_PLY,
            "clock": None if self.clock is None else {
                "w": round(self.remaining("w")), "b": round(self.remaining("b")),
                "running": self.turn if self.clock_running() else None, "total": round(self.total_ms or 0),
            },
        }


# ---------------- Kompyuter raqib ----------------

def bot_accepts_draw(board, color: str, move_count: int = 0) -> bool:
    """Bot durangni qabul qiladimi (osonroq rozi bo'ladi).

    - faqat damkalar qolgan va bot katta ustun bo'lmasa — ha;
    - bot aniq ustun bo'lmasa (yarim toshdan kam ustunlik) yoki yutqazayotgan bo'lsa — ha.
    """
    score = evaluate(board, color)
    only_kings = all(c in ".WB" for row in board for c in row)
    if only_kings and score < 150:
        return True
    return score < 60

def evaluate(board, color: str) -> float:
    score = 0.0
    for r in range(8):
        for c in range(8):
            p = board[r][c]
            if p == ".":
                continue
            if p.isupper():
                val = 300
            else:
                advance = (7 - r) if p == "w" else r
                val = 100 + advance * 3
                if 2 <= c <= 5 and 2 <= r <= 5:
                    val += 4  # markazni egallash
            score += val if color_of(p) == color else -val
    return score


def _minimax(board, color: str, to_move: str, depth: int, alpha: float, beta: float) -> float:
    moves = legal_moves(board, to_move)
    if not moves:
        return -100000 - depth if to_move == color else 100000 + depth
    if depth == 0:
        return evaluate(board, color)
    if to_move == color:
        best = float("-inf")
        for m in moves:
            best = max(best, _minimax(apply_move(board, m), color, other(to_move), depth - 1, alpha, beta))
            alpha = max(alpha, best)
            if alpha >= beta:
                break
        return best
    best = float("inf")
    for m in moves:
        best = min(best, _minimax(apply_move(board, m), color, other(to_move), depth - 1, alpha, beta))
        beta = min(beta, best)
        if alpha >= beta:
            break
    return best


LEVEL_DEPTH = {"easy": 1, "medium": 3, "hard": 5}


def best_move(board, color: str, level: str = "medium") -> Move | None:
    moves = legal_moves(board, color)
    if not moves:
        return None
    if level == "easy" and random.random() < 0.4:
        return random.choice(moves)
    depth = LEVEL_DEPTH.get(level, 3)
    scored = []
    for m in moves:
        val = _minimax(apply_move(board, m), color, other(color), depth - 1, float("-inf"), float("inf"))
        scored.append((val, m))
    top = max(v for v, _ in scored)
    candidates = [m for v, m in scored if v >= top - 1e-9]
    return random.choice(candidates)

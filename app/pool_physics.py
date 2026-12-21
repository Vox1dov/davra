"""Bilyard fizikasi (8 Ball Pool).

Hammasi serverda hisoblanadi: o'yinchi faqat yo'nalish va kuchni yuboradi, server zarbani
oxirigacha hisoblab, sharlar harakatining yozuvini (kadrlar + hodisalar) ikkala o'yinchiga yuboradi.
Shu sababli natija hamma qurilmada bir xil bo'ladi.

Birliklar: metr, soniya. Stol: o'yin maydoni L x W, (0,0) chap-yuqori burchak.
To'qnashuvlar uzluksiz (aniq vaqt bo'yicha) topiladi, shuning uchun sharlar bir-birining
yoki bortning ichiga kirib ketmaydi.
"""
from __future__ import annotations

import math

L = 2.24
W = 1.12
R = 0.0286          # shar radiusi
D = 2 * R
DT = 1 / 120        # fizika qadami
FRAME = 1 / 30      # yozuv kadrlari oralig'i
MAX_SPEED = 5.2     # eng kuchli zarba, m/s
ROLL_DECEL = 0.18   # doimiy sekinlashish (m/s^2); sharlar uzoqroq dumalaydi
DRAG = 0.07         # tezlikka proporsional sekinlashish (1/s)
STOP_V = 0.006
E_BALL = 0.94       # shar-shar qaytish koeffitsienti
E_RAIL = 0.78       # bort (jonliroq qaytish)
RAIL_TAN = 0.96     # bort bo'ylab sirpanishdagi yo'qotish
MAX_TIME = 22.0

HEAD_X = L / 4      # "uy" chizig'i (break uchun oq shar shu chiziqdan chapda)
FOOT = (L * 3 / 4, W / 2)
HEAD = (L / 4, W / 2)

class Table:
    """Stol geometriyasi: cho'ntaklar va bort chiziqlari. 8 Ball va Rus bilyardida cho'ntak kengligi har xil."""

    def __init__(self, corner_cut, side_half, corner_r, side_r, aim_in=0.012, ball_r=None):
        self.R = ball_r or R            # shar radiusi (Rus bilyardida kattaroq)
        self.D = 2 * self.R
        self.CORNER_CUT = corner_cut
        self.SIDE_HALF = side_half
        self.POCKETS = [
            (-0.022, -0.022, corner_r), (L / 2, -0.034, side_r), (L + 0.022, -0.022, corner_r),
            (-0.022, W + 0.022, corner_r), (L / 2, W + 0.034, side_r), (L + 0.022, W + 0.022, corner_r),
        ]
        # klientga chizish uchun cho'ntak "og'zi" markazlari (e'lon qilish va bot uchun)
        self.POCKET_AIM = [(aim_in, aim_in), (L / 2, -0.004), (L - aim_in, aim_in),
                           (aim_in, W - aim_in), (L / 2, W + 0.004), (L - aim_in, W - aim_in)]
        self.RAILS, self.RAIL_POINTS = _build_rails(corner_cut, side_half)


def _build_rails(c, s):
    """Bort chiziqlari (shar markazi ulardan R masofada to'xtaydi) va jag' uchlari."""
    jaw_c, jaw_s = 0.05, 0.05
    segs = []
    # yuqori va pastki bortlar (har biri ikki bo'lak: burchak va o'rta cho'ntak oralig'ida)
    for y, out in ((0.0, -1), (W, 1)):
        for x1, x2 in ((c, L / 2 - s), (L / 2 + s, L - c)):
            segs.append((x1, y, x2, y))
        # burchak jag'lari
        segs.append((c, y, c - jaw_c * 0.55, y + out * jaw_c))
        segs.append((L - c, y, L - c + jaw_c * 0.55, y + out * jaw_c))
        # o'rta cho'ntak jag'lari
        segs.append((L / 2 - s, y, L / 2 - s + 0.014, y + out * jaw_s))
        segs.append((L / 2 + s, y, L / 2 + s - 0.014, y + out * jaw_s))
    for x, out in ((0.0, -1), (L, 1)):
        segs.append((x, c, x, W - c))
        segs.append((x, c, x + out * jaw_c, c - jaw_c * 0.55))
        segs.append((x, W - c, x + out * jaw_c, W - c + jaw_c * 0.55))
    pts = set()
    for x1, y1, x2, y2 in segs:
        pts.add((x1, y1))
        pts.add((x2, y2))
    return segs, sorted(pts)


TABLE_8 = Table(0.088, 0.066, 0.068, 0.056)      # 8 Ball: keng cho'ntaklar
TABLE_RUS = Table(0.080, 0.058, 0.062, 0.050, ball_r=0.0330)    # Rus bilyardi: tor cho'ntaklar, kattaroq sharlar
# eski nomlar (8 Ball stoli)
CORNER_CUT, SIDE_HALF = TABLE_8.CORNER_CUT, TABLE_8.SIDE_HALF
POCKETS, POCKET_AIM = TABLE_8.POCKETS, TABLE_8.POCKET_AIM
RAILS, RAIL_POINTS = TABLE_8.RAILS, TABLE_8.RAIL_POINTS


def in_pocket(x: float, y: float, table: "Table" = TABLE_8) -> int | None:
    for i, (px, py, pr) in enumerate(table.POCKETS):
        dx, dy = x - px, y - py
        if dx * dx + dy * dy < pr * pr:
            return i
    return None


def on_table(x: float, y: float, table: "Table" = None) -> bool:
    r = (table or TABLE_8).R
    return r - 1e-9 <= x <= L - r + 1e-9 and r - 1e-9 <= y <= W - r + 1e-9


def _ball_ball_time(p, q, limit, D=D):
    """Ikki shar markazi orasidagi masofa D ga teng bo'ladigan eng yaqin vaqt (yaqinlashayotgan bo'lsa)."""
    dx, dy = q[0] - p[0], q[1] - p[1]
    dvx, dvy = q[2] - p[2], q[3] - p[3]
    b = dx * dvx + dy * dvy
    if b >= 0:
        return None  # uzoqlashmoqda
    a = dvx * dvx + dvy * dvy
    if a < 1e-14:
        return None
    c = dx * dx + dy * dy - D * D
    if c <= 0:
        return 0.0  # tegib turibdi va yaqinlashmoqda
    disc = b * b - a * c
    if disc < 0:
        return None
    t = (-b - math.sqrt(disc)) / a
    return t if 0 <= t <= limit else None


def _point_time(b, px, py, rad, limit):
    """Shar markazining (px,py) nuqtaga rad masofaga kelish vaqti."""
    dx, dy = b[0] - px, b[1] - py
    vx, vy = b[2], b[3]
    bb = dx * vx + dy * vy
    if bb >= 0:
        return None
    a = vx * vx + vy * vy
    if a < 1e-14:
        return None
    c = dx * dx + dy * dy - rad * rad
    if c <= 0:
        return 0.0
    disc = bb * bb - a * c
    if disc < 0:
        return None
    t = (-bb - math.sqrt(disc)) / a
    return t if 0 <= t <= limit else None


def _seg_time(b, seg, limit, R=R):
    """Shar markazining bort chizig'iga R masofaga kelish vaqti (faqat kesma ichida)."""
    x1, y1, x2, y2 = seg
    ex, ey = x2 - x1, y2 - y1
    ln = math.sqrt(ex * ex + ey * ey)
    nx, ny = -ey / ln, ex / ln
    d = (b[0] - x1) * nx + (b[1] - y1) * ny
    vn = b[2] * nx + b[3] * ny
    if d < 0:
        nx, ny, d, vn = -nx, -ny, -d, -vn
    if vn >= 0:
        return None
    t = (d - R) / -vn
    if t < 0:
        t = 0.0
    if t > limit:
        return None
    cx, cy = b[0] + b[2] * t, b[1] + b[3] * t
    u = ((cx - x1) * ex + (cy - y1) * ey) / (ln * ln)
    if u < 0 or u > 1:
        return None
    return t


class Sim:
    """Bitta zarbaning simulyatsiyasi. balls: {id: [x, y, vx, vy]} — 0 oq shar."""

    def __init__(self, balls: dict[int, tuple[float, float]], table: "Table" = TABLE_8):
        self.table = table
        self.b = {i: [x, y, 0.0, 0.0] for i, (x, y) in balls.items()}
        self.t = 0.0
        self.first_hit: int | None = None
        self.rail_after_hit = False
        self.rails_hit: set[int] = set()   # bortga tekkan sharlar
        self.potted: list[tuple[int, int]] = []  # (shar, cho'ntak)
        self.events: list[list] = []       # [t_ms, tur, ...]
        self.frames: list[list[int]] = []
        self.ids = sorted(self.b)
        self.max_events = 4000
        self.spin = 0.0            # -1 (pastdan: orqaga qaytadi) .. 1 (yuqoridan: oldinga ketadi)
        self.cue_start = (self.b[0][0], self.b[0][1]) if 0 in self.b else (0.0, 0.0)

    # ---- natija ----
    def positions(self) -> dict[int, tuple[float, float]]:
        return {i: (v[0], v[1]) for i, v in self.b.items()}

    def _frame(self):
        row = []
        for i in self.ids:
            v = self.b.get(i)
            if v is None:
                row.extend((-1, -1))
            else:
                row.extend((int(round(v[0] * 1000)), int(round(v[1] * 1000))))
        self.frames.append(row)

    def _event(self, kind, *args):
        if len(self.events) < self.max_events:
            self.events.append([int(self.t * 1000), kind, *args])

    # ---- asosiy sikl ----
    def shoot(self, vx: float, vy: float, spin: float = 0.0) -> "Sim":
        self.spin = min(max(spin, -1.0), 1.0)
        self.b[0][2], self.b[0][3] = vx, vy
        self._event("h", round(math.hypot(vx, vy) / MAX_SPEED, 2))
        self._frame()
        next_frame = FRAME
        while self.t < MAX_TIME:
            moving = [i for i, v in self.b.items() if v[2] or v[3]]
            if not moving:
                break
            self._step(moving, DT)
            self.t += DT
            self._friction(DT)
            self._separate()
            while self.t + 1e-9 >= next_frame:
                self._frame()
                next_frame += FRAME
        self._frame()
        return self

    def _step(self, moving, dt):
        left = dt
        guard = 0
        while left > 1e-12 and guard < 64:
            guard += 1
            best_t, best = left, None
            mov = set(moving)
            items = list(self.b.items())
            for i in moving:
                p = self.b.get(i)
                if p is None or not (p[2] or p[3]):
                    continue
                for j, q in items:
                    if j == i or (j in mov and j < i):
                        continue
                    t = _ball_ball_time(p, q, best_t, self.table.D)
                    if t is not None and t < best_t:
                        best_t, best = t, ("b", i, j)
                for k, seg in enumerate(self.table.RAILS):
                    t = _seg_time(p, seg, best_t, self.table.R)
                    if t is not None and t < best_t:
                        best_t, best = t, ("s", i, k)
                for k, (px, py) in enumerate(self.table.RAIL_POINTS):
                    t = _point_time(p, px, py, self.table.R, best_t)
                    if t is not None and t < best_t:
                        best_t, best = t, ("p", i, k)
            for v in self.b.values():
                v[0] += v[2] * best_t
                v[1] += v[3] * best_t
            left -= best_t
            self._check_pockets()
            if best is None:
                break
            kind, i, k = best
            if i not in self.b or (kind == "b" and k not in self.b):
                continue
            if kind == "b":
                self._collide(i, k)
            elif kind == "s":
                x1, y1, x2, y2 = self.table.RAILS[k]
                self._bounce(i, -(y2 - y1), x2 - x1)
            else:
                px, py = self.table.RAIL_POINTS[k]
                p = self.b[i]
                self._bounce(i, p[0] - px, p[1] - py)
            moving = [m for m, v in self.b.items() if v[2] or v[3]]

    def _collide(self, i, j):
        p, q = self.b[i], self.b[j]
        nx, ny = q[0] - p[0], q[1] - p[1]
        dist = math.sqrt(nx * nx + ny * ny) or 1e-9
        nx, ny = nx / dist, ny / dist
        rel = (p[2] - q[2]) * nx + (p[3] - q[3]) * ny
        if rel <= 0:
            return
        imp = rel * (1 + E_BALL) / 2
        p[2] -= imp * nx
        p[3] -= imp * ny
        q[2] += imp * nx
        q[3] += imp * ny
        if self.first_hit is None and (i == 0 or j == 0):
            self.first_hit = j if i == 0 else i
            self._apply_spin(i == 0, nx, ny, rel)
        self._event("b", round(min(1.0, rel / 3.0), 2))

    def _apply_spin(self, cue_first: bool, nx, ny, rel):
        """Birinchi to'qnashuvda oq sharning aylanishi: tabiiy dumalash biroz oldinga olib ketadi,
        pastdan urilgan shar orqaga qaytadi (masofa oshgani sari aylanish kamayadi)."""
        cue = self.b[0]
        if not cue_first:
            nx, ny = -nx, -ny
        dist = math.hypot(cue[0] - self.cue_start[0], cue[1] - self.cue_start[1])
        s = self.spin
        if s < 0:
            k = 0.22 + s * 0.85 * max(0.0, 1 - dist / 1.6)
        else:
            k = 0.22 + s * 0.5
        k = max(k, -0.75)
        cue[2] += nx * rel * k
        cue[3] += ny * rel * k

    def _bounce(self, i, nx, ny):
        p = self.b[i]
        ln = math.sqrt(nx * nx + ny * ny) or 1e-9
        nx, ny = nx / ln, ny / ln
        vn = p[2] * nx + p[3] * ny
        if vn == 0:
            return
        # normal tashqariga emas, stol ichiga qarasin
        if vn > 0:
            nx, ny, vn = -nx, -ny, -vn
        tx, ty = -ny, nx
        vt = p[2] * tx + p[3] * ty
        vn2 = -vn * E_RAIL
        vt2 = vt * RAIL_TAN
        p[2] = nx * vn2 + tx * vt2
        p[3] = ny * vn2 + ty * vt2
        self.rails_hit.add(i)
        if self.first_hit is not None:
            self.rail_after_hit = True
        self._event("c", round(min(1.0, -vn / 3.0), 2))

    def _check_pockets(self):
        for i in list(self.b):
            v = self.b[i]
            k = in_pocket(v[0], v[1], self.table)
            if k is None and not (-0.1 < v[0] < L + 0.1 and -0.1 < v[1] < W + 0.1):
                # xavfsizlik: stoldan chiqib ketgan shar eng yaqin cho'ntakka tushadi
                k = min(range(6), key=lambda n: (self.table.POCKETS[n][0] - v[0]) ** 2 + (self.table.POCKETS[n][1] - v[1]) ** 2)
            if k is not None:
                del self.b[i]
                self.potted.append((i, k))
                self._event("p", i, k)

    def _friction(self, dt):
        for v in self.b.values():
            sp = math.sqrt(v[2] * v[2] + v[3] * v[3])
            if sp == 0:
                continue
            ns = sp - (ROLL_DECEL + DRAG * sp) * dt
            if ns <= STOP_V:
                v[2] = v[3] = 0.0
            else:
                f = ns / sp
                v[2] *= f
                v[3] *= f

    def _separate(self):
        """Sonlarning yaxlitlanishi tufayli hosil bo'lgan juda kichik ustma-ust tushishni tuzatadi."""
        items = list(self.b.values())
        n = len(items)
        D = self.table.D
        for a in range(n):
            p = items[a]
            for c in range(a + 1, n):
                q = items[c]
                dx, dy = q[0] - p[0], q[1] - p[1]
                d2 = dx * dx + dy * dy
                if d2 < D * D - 1e-10:
                    d = math.sqrt(d2) or 1e-9
                    push = (D - d) / 2 + 1e-7
                    ux, uy = dx / d, dy / d
                    p[0] -= ux * push
                    p[1] -= uy * push
                    q[0] += ux * push
                    q[1] += uy * push
        for p in items:
            p[0] = min(max(p[0], -0.2), L + 0.2)
            p[1] = min(max(p[1], -0.2), W + 0.2)


def simulate(balls: dict[int, tuple[float, float]], angle_vec: tuple[float, float], power: float,
             spin: float = 0.0, table: "Table" = TABLE_8) -> Sim:
    """angle_vec — yo'nalish (normallashtiriladi), power 0..1, spin -1..1."""
    dx, dy = angle_vec
    ln = math.sqrt(dx * dx + dy * dy)
    if ln < 1e-9:
        raise ValueError("Yo'nalish noto'g'ri")
    power = min(max(power, 0.0), 1.0)
    speed = 0.25 + (MAX_SPEED - 0.25) * power ** 1.35
    return Sim(balls, table).shoot(dx / ln * speed, dy / ln * speed, spin)


def rack(rng) -> dict[int, tuple[float, float]]:
    """Uchburchak: uchi oyoq nuqtasida, 8 o'rtada, orqa burchaklarda bitta solid va bitta striped."""
    gap = 0.0004
    step = D + gap
    spots = []
    for row in range(5):
        for j in range(row + 1):
            x = FOOT[0] + row * step * math.sqrt(3) / 2
            y = FOOT[1] + (j - row / 2) * step
            spots.append((x, y))
    solids, stripes = [1, 2, 3, 4, 5, 6, 7], [9, 10, 11, 12, 13, 14, 15]
    rng.shuffle(solids)
    rng.shuffle(stripes)
    order = [None] * 15
    order[4] = 8            # 3-qator o'rtasi
    corners = [10, 14]
    s_first = rng.random() < 0.5
    order[corners[0]] = solids.pop() if s_first else stripes.pop()
    order[corners[1]] = stripes.pop() if s_first else solids.pop()
    order[0] = solids.pop() if rng.random() < 0.5 else stripes.pop()  # uchi
    rest = solids + stripes
    rng.shuffle(rest)
    for k in range(15):
        if order[k] is None:
            order[k] = rest.pop()
    balls = {0: HEAD}
    for k, n in enumerate(order):
        x, y = spots[k]
        # juda kichik tasodifiy siljish: zanjirli bir vaqtdagi to'qnashuvlar bo'lmasin
        balls[n] = (x + rng.uniform(-gap / 4, gap / 4), y + rng.uniform(-gap / 4, gap / 4))
    return balls


def rack_rus(rng) -> dict[int, tuple[float, float]]:
    """Rus bilyardi: 15 ta shar uchburchakda (tartibi tasodifiy), uchi oyoq nuqtasida; oq shar - "uy"da."""
    gap = 0.0004
    step = TABLE_RUS.D + gap
    spots = []
    for row in range(5):
        for j in range(row + 1):
            spots.append((FOOT[0] + row * step * math.sqrt(3) / 2, FOOT[1] + (j - row / 2) * step))
    order = list(range(1, 16))
    rng.shuffle(order)
    balls = {0: HEAD}
    for (x, y), n in zip(spots, order):
        balls[n] = (x + rng.uniform(-gap / 4, gap / 4), y + rng.uniform(-gap / 4, gap / 4))
    return balls


def place_ok(balls: dict[int, tuple[float, float]], x: float, y: float, kitchen: bool,
             table: "Table" = TABLE_8) -> bool:
    D, R = table.D, table.R
    if not on_table(x, y, table) or in_pocket(x, y, table) is not None:
        return False
    if kitchen and x > HEAD_X:
        return False
    for i, (bx, by) in balls.items():
        if i == 0:
            continue
        if (bx - x) ** 2 + (by - y) ** 2 < (D + 0.0005) ** 2:
            return False
    # cho'ntak jag'iga juda yaqin bo'lmasin
    for px, py in table.RAIL_POINTS:
        if (px - x) ** 2 + (py - y) ** 2 < R * R:
            return False
    return True

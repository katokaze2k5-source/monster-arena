"""Creature art drawn in code (codeart2d PixelSpec, no image model).

Each creature is a function drawing anatomical parts (ellipses, polygons, tapered limbs) in a
64-unit space; they are rasterised on a 96x96 grid (SC = 1.5). Every shape is its own part, and
the shade pass lights each part as a volume: distance to the part's edge gives a surface normal,
light comes from the top left, parts on top cast a soft shadow on the parts below, fur gets a
short stroke texture. Materials map to per-creature ramps (coat, belly, markings). Glowing
element parts are a separate layer with two flicker frames.

Output: one PixelSpec per creature (layers body + glow, frames body / g0 / g1).
Run render.sh in this folder to rebuild assets/creatures/.

usage: python build_specs.py <out_dir> [creature ids...]
"""
import json, math, sys, os, colorsys
from collections import deque

SC = 1.5
N = 96
# materials: B coat, F far limb, L belly/light fur, K dark markings, T bone/horn/claw, D dark line,
#            W wood, S stone/scaly skin; G glow of type 1, H glow of type 2, E eye, P pupil
BODY = set('BFLKTDWS')

class Canvas:
    def __init__(s, f):
        s.f = f
        s.g = [[None] * N for _ in range(N)]
        s.part = [[0] * N for _ in range(N)]
        s.pid = 0

    def fill(s, bbox, inside, m):
        s.pid += 1
        x0, y0, x1, y1 = bbox
        for Y in range(max(2, int(y0 * SC) - 1), min(N - 2, int(y1 * SC) + 2)):
            for X in range(max(2, int(x0 * SC) - 1), min(N - 2, int(x1 * SC) + 2)):
                if inside((X + 0.5) / SC, (Y + 0.5) / SC):
                    s.g[Y][X] = m; s.part[Y][X] = s.pid

    def ell(s, cx, cy, rx, ry, m, clip=None):
        s.fill((cx - rx, cy - ry, cx + rx, cy + ry),
               lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and (clip is None or clip(x, y)), m)

    def dot(s, x, y, m, r=0.55):
        s.ell(x, y, r, r, m)

    def poly(s, pts, m):
        def inside(x, y):
            c = False
            for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0):
                    c = not c
            return c
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        s.fill((min(xs), min(ys), max(xs), max(ys)), inside, m)

    def path(s, pts, r, m):
        """tapered limb / tail / neck through pts, radius per point"""
        rs = r if isinstance(r, list) else [r] * len(pts)
        segs = list(zip(pts, pts[1:], rs, rs[1:]))
        def inside(x, y):
            for (ax, ay), (bx, by), ra, rb in segs:
                L2 = (bx - ax) ** 2 + (by - ay) ** 2 or 1e-9
                t = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2))
                if math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= ra + (rb - ra) * t:
                    return True
            return False
        xs, ys, R = [p[0] for p in pts], [p[1] for p in pts], max(rs)
        s.fill((min(xs) - R, min(ys) - R, max(xs) + R, max(ys) + R), inside, m)

    def cap(s, x0, y0, x1, y1, r, m):
        s.path([(x0, y0), (x1, y1)], r, m)

    def flame(s, x, y, h, w, m, lean=0.0, i=0):
        """upward tongue from base (x, y): width w, height h; flickers with the frame"""
        j = 1 if (s.f + i) % 2 else -1
        h = h + (1 if (s.f + i) % 2 else 0)
        def inside(px, py):
            t = y - py
            if t < 0 or t > h: return False
            k = t / h
            return abs(px - (x + lean * k ** 1.4 + j * 0.8 * math.sin(k * math.pi))) <= w / 2 * (1 - k) ** 0.75 + 0.2
        s.fill((x - w - abs(lean) - 2, y - h - 1, x + w + abs(lean) + 2, y + 1), inside, m)

    def bolt(s, pts, m, i=0, r=0.45):
        j = 1 if (s.f + i) % 2 else -1
        s.path([(x + (j if 0 < k < len(pts) - 1 else 0), y) for k, (x, y) in enumerate(pts)], r, m)

    def eye(s, x, y, r=1.0):
        s.ell(x, y, r * 1.1, r * 0.9, 'E'); s.dot(x - 0.15, y, 'P', r * 0.45)

    # --- limbs (animals face left) ---
    def front_leg(s, x, top, r, m='B', ground=58.5, mark=None):
        s.path([(x, top), (x - 0.4, top + (ground - top) * 0.55), (x - 0.8, ground - 1)], [r * 1.35, r, r * 0.85], m)
        s.ell(x - 1.6, ground - 0.6, r * 1.25, r * 0.6, m)
        if mark: s.path([(x - 0.5, top + (ground - top) * 0.6), (x - 0.8, ground - 1)], [r * 0.95, r * 0.85], mark)

    def hind_leg(s, x, top, r, m='B', ground=58.5, mark=None):
        hock = (x + 2.6, top + (ground - top) * 0.58)
        s.path([(x, top), hock, (x + 1.2, ground - 1)], [r * 1.9, r * 0.95, r * 0.85], m)
        s.ell(x - 0.2, ground - 0.6, r * 1.25, r * 0.6, m)
        if mark: s.path([hock, (x + 1.2, ground - 1)], [r * 0.9, r * 0.85], mark)


RAMPS = {  # dark -> bright, then white core
    'fire':     ['#a8280c', '#ff6a24', '#ffb547', '#fff2b8'],
    'grass':    ['#2b6e25', '#58b83a', '#a4ea62', '#eaffcc'],
    'water':    ['#1b5aa4', '#3a9dff', '#8ed6ff', '#e8fbff'],
    'electric': ['#a07c00', '#ffd23f', '#fff17c', '#fffbe2'],
    'rock':     ['#8c4f22', '#e8943e', '#ffd08c', '#fff4dc'],
    'wind':     ['#5a49b6', '#9d8cf0', '#c9bcff', '#f3efff'],
}
# coat (main fur/skin), belly/light patch, dark markings: colours of the real animal
COATS = {
    'ember': ('#b8582c', '#f2dcc0', '#2a1a14'), 'thorn': ('#7d5b3e', '#c9a27a', '#3a2a1e'),
    'tide': ('#a9c4cc', '#eef6f4', '#23313c'), 'volt': ('#b3955a', '#e6d3a4', '#3a2c1e'),
    'stone': ('#7c6f5c', '#a89a84', '#4a4034'), 'zephyr': ('#3a5cb4', '#f1e7da', '#1a2448'),
    'blazevine': ('#5a9c3a', '#d6e48a', '#2f5a1e'), 'steamkoi': ('#e4ddd4', '#ffffff', '#2a2a30'),
    'plasmafang': ('#d9772c', '#f6eee2', '#22160e'), 'magmashell': ('#c2502e', '#f0a07a', '#5a1e10'),
    'cinderhawk': ('#8c5a34', '#ecdcc0', '#3e2614'), 'mossnaga': ('#6f7c38', '#e4dc9a', '#2c3214'),
    'thornspark': ('#8e6a48', '#dcc29e', '#3c2a1c'), 'mosstitan': ('#6c6c82', '#a4a6b8', '#2a2a34'),
    'stormfin': ('#62809a', '#f2f2ee', '#2a3a48'), 'skyboulder': ('#a8865c', '#efe2c8', '#4a3624'),
}
FIXED = {'x': '#07040c', 'Z': '#a99eb4', 'z': '#ece4f2', 'y': '#4a4650', 's': '#6c6672', 'S': '#949098',
         'Y': '#3e2a18', 'o': '#5a3c24', 'O': '#80593a'}
# light level 0..4 -> palette char, per material
TONES = {'B': 'fdmlh', 'F': 'ffddm', 'L': 'NNnuu', 'K': 'ggjjJ', 'T': 'ZZzzz', 'S': 'yyssS', 'W': 'YoooO'}


def ramp(hexc, k):
    """same hue, lightness scaled by k (k<1 darker, k>1 lighter)"""
    r, g, b = (int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, sat = colorsys.rgb_to_hls(r, g, b)
    l = min(0.95, l * k) if k <= 1 else l + (1 - l) * (k - 1)
    return '#' + ''.join('%02x' % round(v * 255) for v in colorsys.hls_to_rgb(h, l, min(1, sat * (1.05 if k < 1 else 0.9))))


def mix(a, b, t):
    pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02x' % round(pa[i] * (1 - t) + pb[i] * t) for i in range(3))


def hsh(x, y):
    return ((x * 73856093) ^ (y * 19349663) ^ (x * y * 83492791)) % 1009 / 1009


def shade(c):
    """material + part grids -> (body rows, glow rows) of palette chars"""
    g, part = c.g, c.part
    get = lambda x, y: g[y][x] if 0 <= x < N and 0 <= y < N else None
    pid = lambda x, y: part[y][x] if 0 <= x < N and 0 <= y < N else 0
    isbody = lambda x, y: get(x, y) in BODY
    N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
    # distance to the edge of each part; an edge is empty space or a part drawn beneath this one
    dist = [[0] * N for _ in range(N)]
    q = deque()
    for y in range(N):
        for x in range(N):
            if isbody(x, y):
                p = part[y][x]
                if any(not isbody(x + dx, y + dy) or pid(x + dx, y + dy) < p for dx, dy in N4):
                    dist[y][x] = 1; q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in N4:
            X, Y = x + dx, y + dy
            if isbody(X, Y) and dist[Y][X] == 0 and part[Y][X] == part[y][x]:
                dist[Y][X] = dist[y][x] + 1; q.append((X, Y))
    ext = {}  # part extents for the top-to-bottom gradient
    for y in range(N):
        for x in range(N):
            if isbody(x, y):
                e = ext.setdefault(part[y][x], [y, y]); e[0] = min(e[0], y); e[1] = max(e[1], y)

    def dval(X, Y, x, y):
        if not isbody(X, Y): return 0
        if part[Y][X] == part[y][x]: return dist[Y][X]
        return dist[y][x] if part[Y][X] > part[y][x] else 0

    glow_near = lambda x, y, r: any(get(x + dx, y + dy) in ('G', 'E') for dx in range(-r, r + 1) for dy in range(-r, r + 1))
    body = [['.'] * N for _ in range(N)]
    glow = [['.'] * N for _ in range(N)]
    for y in range(N):
        for x in range(N):
            m = g[y][x]
            if m is None:
                continue
            if m in BODY:
                if m == 'D':
                    body[y][x] = 'x'; continue
                d = dist[y][x]
                gx = dval(x + 1, y, x, y) - dval(x - 1, y, x, y)
                gy = dval(x, y + 1, x, y) - dval(x, y - 1, x, y)
                n = math.hypot(gx, gy) or 1
                lit = (-gx / n) * -0.55 + (-gy / n) * -0.83          # outward normal . light (top left)
                v = 0.52 + 0.46 * lit / (1 + (d - 1) * 0.55)
                y0, y1 = ext[part[y][x]]
                v += 0.13 * ((y0 + y1) / 2 - y) / max(2, (y1 - y0) / 2)  # tops lit, undersides in shade
                if m in 'BLKF':
                    v += 0.09 * (hsh(x // 2, y) - 0.5)                    # short fur strokes
                p = part[y][x]
                if any(pid(x + dx, y + dy) > p and isbody(x + dx, y + dy) for dx, dy in ((-1, -1), (0, -1), (-1, 0), (-2, -1), (-1, -2))):
                    v -= 0.2                                               # shadow of the part on top
                lvl = 0 if v < 0.2 else 1 if v < 0.38 else 2 if v < 0.62 else 3 if v < 0.8 else 4
                ch = TONES[m][lvl]
                if m == 'B' and lvl <= 2 and glow_near(x, y, 2): ch = 't'
                body[y][x] = ch
            else:
                if m == 'E': glow[y][x] = 'w'; continue
                if m == 'P': glow[y][x] = 'x'; continue
                lo, mid, hi, core = ('a', 'b', 'c', 'w') if m == 'G' else ('p', 'q', 'r', 'v')
                same = lambda xx, yy: get(xx, yy) == m
                n4 = sum(same(x + dx, y + dy) for dx, dy in N4)
                n8 = n4 + sum(same(x + dx, y + dy) for dx, dy in ((1, 1), (-1, 1), (1, -1), (-1, -1)))
                deep = n8 == 8 and all(same(x + dx, y + dy) for dx, dy in ((3, 0), (-3, 0), (0, 3), (0, -3), (2, 2), (-2, 2), (2, -2), (-2, -2)))
                up, dn = get(x, y - 1), get(x, y + 1)
                if deep: ch = core
                elif n8 == 8: ch = hi
                elif dn in BODY and up == m: ch = lo
                elif n4 <= 1: ch = hi
                else: ch = mid
                glow[y][x] = ch
    return [''.join(r) for r in body], [''.join(r) for r in glow]


def spec(cid, draw, types):
    t1 = RAMPS[types[0]]
    t2 = RAMPS[types[1] if len(types) > 1 else types[0]]
    coat, belly, mark = COATS[cid]
    pal = dict(FIXED)
    pal.update({'f': ramp(coat, 0.5), 'd': ramp(coat, 0.72), 'm': coat, 'l': ramp(coat, 1.16), 'h': ramp(coat, 1.34),
                'N': ramp(belly, 0.8), 'n': belly, 'u': ramp(belly, 1.25),
                'g': ramp(mark, 0.75), 'j': mark, 'J': ramp(mark, 1.25),
                'k': ramp(coat, 0.22), 't': mix(coat, t1[1], 0.35)})
    pal.update(dict(zip('abcw', t1)))
    pal.update(dict(zip('pqrv', t2)))
    frames = []
    for f in (0, 1):
        c = Canvas(f); draw(c); frames.append(shade(c))
    return {
        'schema': 'codeart2d.pixelspec.v1', 'name': cid, 'canvas': [N, N],
        'palette': pal, 'outline': {'mode': 'solid', 'color': 'k'},
        'poses': {'g0': frames[0][1], 'g1': frames[1][1]},
        'layers': [{'name': 'body', 'z': 0, 'origin': [0, 0], 'rows': frames[0][0]},
                   {'name': 'glow', 'z': 1, 'origin': [0, 0], 'rows': 'g0'}],
        'frames': [{'name': 'body', 'layers': {'glow': {'hidden': True}}},
                   {'name': 'g0', 'layers': {'glow': {'rows': 'g0'}}},
                   {'name': 'g1', 'layers': {'glow': {'rows': 'g1'}}}],
    }

# ---------------------------------------------------------------- creatures (64-unit space, face left, ground y=58.5)

def ember(c):  # red fox: slender legs with black socks, white throat, bushy tail, burning mane
    c.hind_leg(44.5, 44, 1.5, 'F', mark='K'); c.front_leg(26, 43, 1.3, 'F', mark='K')
    c.path([(47, 40), (53, 37), (57, 31), (58.5, 26)], [2.6, 3.6, 3.4, 2.2], 'B')
    c.ell(45, 42, 6, 6.5, 'B')
    c.ell(34, 40.5, 12.5, 6.2, 'B'); c.ell(33, 45, 9, 2.2, 'L')
    c.hind_leg(47.5, 44, 1.6, 'B', mark='K'); c.front_leg(23, 43, 1.4, 'B', mark='K')
    c.path([(26, 40), (22, 34.5), (19.5, 31)], [5.2, 4.4, 3.8], 'B')
    c.ell(20.5, 37.5, 3, 3.6, 'L')
    c.poly([(19, 27), (22.5, 18.5), (24.5, 28)], 'K'); c.poly([(20.5, 27), (22.5, 21), (23.5, 27.5)], 'F')
    c.ell(16, 30.5, 5.6, 4.4, 'B')
    c.poly([(5, 33.2), (12, 28.6), (15.5, 33), (11, 35.2), (6, 34.6)], 'B')
    c.poly([(6, 34.4), (12, 33.6), (15, 35.6), (9, 36)], 'L')
    c.dot(5.3, 33.3, 'K', 0.8)
    c.poly([(13.5, 27.5), (16.5, 17.5), (20.5, 27.5)], 'B'); c.poly([(15.5, 26.5), (16.6, 20.5), (18.8, 26.5)], 'K')
    c.eye(13.4, 30.2, 0.9)
    for i, (x, y, h) in enumerate([(19, 28, 9), (22.5, 30, 11), (26.5, 32, 11), (30.5, 33.5, 9), (34.5, 34, 7), (38.5, 34.5, 5)]):
        c.flame(x, y, h, 4.6, 'G', lean=5, i=i)
    c.flame(58, 25.5, 8, 5.5, 'G', lean=2, i=3); c.flame(59.5, 28, 5, 3.5, 'G', lean=1, i=1)


def thorn(c):  # wild boar: wedge head, shoulder hump, bristle crest, thin legs, hooves, tusks
    c.front_leg(26, 47, 1.5, 'F', mark='K'); c.hind_leg(43, 46, 1.6, 'F', mark='K')
    c.ell(46, 42, 9, 9, 'B')
    c.ell(33, 40, 14, 11, 'B')
    c.ell(37, 48.5, 11, 2.6, 'L')
    c.front_leg(22, 47, 1.7, 'B', mark='K'); c.hind_leg(47, 46, 1.8, 'B', mark='K')
    c.path([(55, 38), (57, 42), (56.5, 45)], [0.8, 0.7, 0.9], 'K')
    c.poly([(5, 43), (10, 36.5), (21, 30.5), (27, 36), (25, 47), (13, 49), (6, 47)], 'B')
    c.ell(5.4, 45, 1.8, 2.6, 'L'); c.dot(4.9, 44.2, 'D', 0.45); c.dot(4.9, 46, 'D', 0.45)
    c.path([(10.5, 47), (8.5, 44.5), (9, 41.5)], [0.9, 0.8, 0.5], 'T')
    c.poly([(19, 32.5), (21.5, 25.5), (24.5, 32)], 'K')
    c.path([(20, 31), (28, 29), (38, 29), (48, 32)], [1.6, 2, 1.8, 1.2], 'K')
    c.eye(16.5, 38, 0.85)
    for i, x in enumerate(range(22, 52, 5)):
        yb = 31.5 - 3.5 * math.sin((x - 18) / 34 * math.pi)
        j = (c.f + i) % 2
        c.poly([(x - 2, yb + 2.5), (x + 3.5 + j, yb - 8), (x + 2.5, yb + 2.5)], 'G')
    for x, y in [(29.5, 29.5), (41.5, 30.5)]:
        c.ell(x, y, 2.4, 1.2, 'H')


def tide(c):  # banded sea krait: coils with black bands, flat paddle tail, small head
    c.ell(42, 45, 14, 4.8, 'B')
    for x in (33, 39, 45, 51):
        c.ell(x, 45, 1.3, 4.2, 'K', clip=lambda X, Y: ((X - 42) / 14) ** 2 + ((Y - 45) / 4.8) ** 2 <= 1)
    c.ell(38, 52, 17, 6.2, 'B'); c.ell(38, 55.5, 14, 2, 'L')
    for x in (25, 31, 37, 43, 49):
        c.ell(x, 52, 1.5, 5.6, 'K', clip=lambda X, Y: ((X - 38) / 17) ** 2 + ((Y - 52) / 6.2) ** 2 <= 1)
    for x in (28, 34, 40, 46):
        c.ell(x, 52, 0.7, 4.8, 'G')
    c.path([(22, 51), (18, 44), (17, 37), (19.5, 30)], [3.8, 3.6, 3.3, 3], 'B')
    for y in (46, 40, 34):
        c.path([(14.5, y), (21.5, y - 1)], 0.9, 'K')
    c.ell(16, 26, 6, 3.4, 'B'); c.poly([(6.5, 27.5), (12, 24), (12.5, 28.5)], 'B')
    c.path([(8, 27.6), (15, 27.8)], 0.5, 'L')
    c.eye(13.5, 25, 0.8)
    c.path([(54, 50), (57.5, 43), (58, 37)], [2.4, 2, 1.4], 'B')
    c.poly([(56, 38), (61, 30), (61.5, 41), (58, 43)], 'G')
    for i, (x, y) in enumerate([(22, 22), (26, 18), (8, 18), (31, 39)]):
        if (c.f + i) % 2: c.ell(x, y, 1.1, 1.5, 'G')
        else: c.ell(x, y - 1, 0.9, 1.1, 'G')


def volt(c):  # spotted hyena: long forelegs, sloping back, round ears, dark muzzle, spots
    c.front_leg(25.5, 41, 1.4, 'F'); c.hind_leg(43.5, 44, 1.4, 'F')
    c.path([(50, 41), (54, 45), (55.5, 49)], [1.2, 1, 1.4], 'K')
    c.ell(46, 43, 5.5, 5.5, 'B')
    c.poly([(20, 31), (31, 28.5), (51, 38.5), (50, 47), (24, 46)], 'B')
    c.ell(28, 37, 9, 9.5, 'B')
    c.ell(32, 45.5, 9, 2.2, 'L')
    c.front_leg(22, 41, 1.6, 'B'); c.hind_leg(47, 44, 1.5, 'B')
    for x, y, r in [(33, 35, 1), (38.5, 38, 1.1), (29, 41, 1), (43.5, 41.5, 1), (36, 42, 0.9), (25, 34, 0.9), (46, 45, 0.8), (21.5, 47, 0.7), (48.5, 51, 0.6)]:
        c.ell(x, y, r, r * 0.9, 'K')
    c.ell(14, 33, 6, 5.3, 'B')
    c.poly([(4, 36.5), (10.5, 30.5), (13, 38.5), (6, 39.5)], 'K')
    c.ell(16, 25.8, 2.5, 3.2, 'B'); c.ell(16, 26.3, 1.3, 1.9, 'K')
    c.ell(19.5, 27, 2.1, 2.8, 'F')
    c.path([(19, 29), (27, 28.5), (36, 31)], [1.4, 1.6, 1], 'K')
    c.eye(12, 32.4, 0.85)
    for i, x in enumerate(range(19, 43, 4)):
        yb = 29.5 + (x - 18) / 4
        c.bolt([(x, yb), (x + 2, yb - 4), (x, yb - 6), (x + 3, yb - 10)], 'G', i)
    c.bolt([(55.5, 49), (58.5, 46.5), (56.5, 44), (59.5, 41)], 'G', 1)


def stone(c):  # Galapagos tortoise: domed carapace of separate scutes, column legs, long neck
    for x in (31, 51):
        c.path([(x, 46), (x, 57)], [2.6, 2.8], 'F'); c.ell(x, 58, 3.2, 1.2, 'F')
    c.path([(22, 48), (15.5, 42), (11.5, 38)], [2.8, 2.5, 2.3], 'S')
    c.ell(8.2, 37.6, 4.3, 3.3, 'S'); c.poly([(3.8, 38), (6.5, 36.5), (6.5, 40.5)], 'S')
    c.path([(4.4, 39.8), (9, 40.4)], 0.35, 'D')
    c.eye(8, 36.9, 0.8)
    c.ell(38, 46, 20, 16, 'B', clip=lambda x, y: y <= 49.5)
    for x0, x1 in [(22, 27), (27, 33), (33, 39), (39, 45), (45, 51), (51, 56)]:
        c.poly([(x0, 46.5), (x1, 46.5), (x1 + 0.8, 50), (x0 - 0.8, 50)], 'B')
    for x, y in [(25.5, 40.5), (33.5, 38.5), (42, 38.5), (50, 40.5)]:
        c.ell(x, y, 4.4, 4.4, 'B', clip=lambda X, Y: Y <= 46.4)
    for x, y in [(30, 33), (38, 31.5), (46, 33)]:
        c.ell(x, y, 3.7, 3.2, 'B')
    for x in (25, 45):
        c.path([(x, 47), (x, 57)], [3.1, 3.3], 'S'); c.ell(x - 0.5, 58, 3.8, 1.2, 'S')
        for y in (50, 53, 56):
            c.dot(x - 1, y, 'D', 0.35); c.dot(x + 1.2, y + 1.3, 'D', 0.35)
    for i, (x, y, h) in enumerate([(31.5, 30.5, 8), (38.5, 28.8, 11), (45, 30.5, 7), (51, 35, 5)]):
        j = (c.f + i) % 2
        c.poly([(x - 2, y + 2), (x - 1 + j, y - h), (x + 2, y + 2)], 'G')


def zephyr(c):  # barn swallow in flight: scythe wings, long tail streamers, white belly
    c.poly([(33, 33), (41, 24), (50, 18), (56, 16.5), (47, 25), (39, 35)], 'F')
    c.poly([(39, 35.5), (61, 32), (44, 37.5)], 'B'); c.poly([(39, 37.5), (59.5, 46.5), (43, 38.8)], 'F')
    c.ell(30, 36, 10, 4.2, 'B'); c.ell(29, 38.6, 7.5, 1.8, 'L')
    c.ell(20.5, 34, 5, 4.4, 'B'); c.ell(18.5, 37, 3, 1.8, 'G')
    c.poly([(12.5, 34.4), (16, 33), (16.4, 35.6)], 'K')
    c.eye(18.8, 33, 0.8)
    c.poly([(25, 34), (32, 25), (42, 15), (51, 9.5), (57, 8), (47, 18), (37, 33)], 'B')
    for k in range(4):
        x = 43 + k * 3.2; c.path([(x - 5, 22 - k * 2.6 + 6), (x, 22 - k * 2.6)], 0.3, 'D')
    for i in range(3):
        y = 46 + i * 4 + c.f
        c.path([(14 + i * 6, y), (28 + i * 6, y - 2), (40 + i * 6, y + 1)], 0.5, 'G')
    c.path([(48, 24 + c.f), (55, 22), (59, 26 - c.f)], 0.5, 'G')


def blazevine(c):  # veiled chameleon: casque, turret eye, curled tail, grasping feet on a branch
    c.path([(3, 55), (30, 53), (60, 55)], [2.1, 1.9, 2.1], 'W')
    for i, (x, y) in enumerate([(12, 51), (48, 51), (57, 58)]):
        c.ell(x, y - (c.f + i) % 2, 2.6, 1.3, 'H')
    c.path([(25, 44), (22, 49), (22, 52.5)], [1.5, 1.3, 1.2], 'F'); c.path([(44, 44), (47, 49), (46, 52.5)], [1.5, 1.3, 1.2], 'F')
    c.path([(47, 43), (54, 45), (57, 50), (54, 53), (51.5, 50.5), (53.5, 49)], [3, 2.4, 1.8, 1.4, 1.1, 0.9], 'B')
    c.ell(34, 40, 13, 7.6, 'B'); c.ell(33, 45, 9, 2.2, 'L')
    c.path([(29, 44), (30, 49), (28.5, 52.5)], [1.9, 1.6, 1.4], 'B'); c.path([(40, 44), (38, 49), (39, 52.5)], [1.9, 1.6, 1.4], 'B')
    for x in (28.5, 39): c.ell(x, 52.6, 1.8, 0.9, 'B')
    c.poly([(9.5, 42), (13.5, 35), (19, 30.5), (26, 29.5), (26.5, 46), (14, 47)], 'B')
    c.path([(10.5, 43.8), (17, 44.5), (22, 43.5)], 0.35, 'D')
    c.ell(18, 38, 2.9, 2.9, 'L'); c.eye(18, 38, 1)
    for i, x in enumerate(range(16, 27, 3)):
        c.flame(x, 33 - (x - 16) / 3, 5 + (x - 16) / 3, 3.2, 'G', lean=2, i=i)
    for x in (28, 34, 40):
        c.path([(x, 35.5), (x + 2, 44)], 0.7, 'G')
    for x, y in [(31, 40), (37, 41.5), (43, 40)]:
        c.dot(x, y, 'K', 0.7)


def steamkoi(c):  # kohaku koi: barbels, scales, fan tail, red patches burning, steam rising
    c.poly([(45, 38), (60, 26), (57, 38), (60, 50)], 'F')
    c.poly([(26, 31), (33, 23.5), (41, 31)], 'F')
    c.ell(30, 38, 17.5, 7.6, 'B'); c.ell(28, 42, 12, 2.6, 'L')
    for i in range(6):
        for j in range(3):
            x, y = 22 + i * 4 + (j % 2) * 2, 35 + j * 2.6
            c.path([(x - 1, y), (x, y + 1), (x + 1, y)], 0.25, 'D')
    c.poly([(24, 43.5), (19, 51), (29.5, 45)], 'F')
    c.path([(14, 41.5), (10, 45)], 0.4, 'B'); c.path([(13, 40), (9.5, 42)], 0.35, 'B')
    c.eye(18, 36, 0.9); c.dot(12.5, 39, 'D', 0.5)
    for x, y, rx, ry in [(28, 34, 5, 3), (40, 37, 4, 3.4), (20, 33, 2.4, 2)]:
        c.ell(x, y, rx, ry, 'G')
    for i, x in enumerate((22, 31, 40)):
        s = 1 if (c.f + i) % 2 else -1
        c.path([(x, 26), (x + 2 * s, 21), (x, 16), (x - 2 * s, 11)], 0.6, 'H')


def plasmafang(c):  # tiger: big head, white cheeks, black stripes, glowing bolts in some stripes
    c.hind_leg(43.5, 45, 2, 'F'); c.front_leg(25.5, 44, 2, 'F')
    c.path([(50, 40), (56, 36.5), (58.5, 30)], [2.2, 1.9, 1.7], 'B')
    for y in (37, 33.5): c.path([(54, y + 1.5), (58, y)], 0.5, 'K')
    c.ell(46, 42.5, 7, 7.6, 'B')
    c.ell(34, 40, 15.5, 8.6, 'B'); c.ell(33, 47, 11, 2.2, 'L')
    c.hind_leg(47.5, 45, 2.2, 'B'); c.front_leg(21.5, 44, 2.3, 'B')
    for i, x in enumerate(range(26, 52, 5)):
        c.path([(x + 2, 31.8), (x + 4, 37), (x + 1.5, 42)], [0.9, 0.7, 0.3], 'K')
        if i % 2 == 0: c.bolt([(x, 32), (x + 2, 37), (x - 1, 41), (x + 1, 46)], 'H', i)
    c.ell(15.5, 34, 7.6, 6.8, 'B')
    c.ell(11, 38, 4.4, 3, 'L'); c.ell(19.5, 38.5, 3.2, 2.6, 'L')
    c.poly([(5, 36.5), (11, 33), (13, 39), (7, 40)], 'B'); c.dot(5.4, 36.6, 'K', 0.8)
    c.path([(8, 40.5), (8, 43.5)], [0.6, 0.3], 'T')
    for y in (29.5, 32): c.path([(17, y), (21, y + 1)], 0.45, 'K')
    c.ell(14, 27.5, 2.4, 2.4, 'B'); c.ell(14, 27.8, 1.2, 1.2, 'K'); c.ell(20, 28.5, 2.2, 2.2, 'F')
    c.eye(13.6, 32.8, 0.9)
    c.flame(58.5, 29.5, 7, 5, 'G', lean=1, i=0); c.bolt([(60.5, 26), (58.5, 22), (60.5, 19)], 'H', 1)


def magmashell(c):  # hermit crab: jointed walking legs, big claw, eye stalks, volcano shell
    for x in (26, 31, 36):
        c.path([(x, 50), (x - 3, 54), (x - 4, 58)], [1, 0.8, 0.6], 'F')
    c.poly([(29.5, 55), (38, 21.5), (48, 21.5), (59.5, 55)], 'S')
    c.poly([(37, 26), (39, 20.5), (47, 20.5), (49, 26)], 'S')
    for pts in [[(40, 22), (38, 32), (40, 40), (37, 50)], [(46, 22), (49, 31), (47, 40), (51, 52)]]:
        c.path(pts, [1.5, 1.3, 1.1, 0.9], 'G')
    c.ell(43, 21, 4, 1.4, 'G'); c.flame(43, 20, 6, 5, 'G', i=0)
    c.ell(22, 49, 9, 5.4, 'B'); c.ell(21, 52, 6.5, 1.8, 'L')
    for x in (16, 21):
        c.path([(x, 52), (x - 2.5, 54.5)], 1.1, 'B'); c.path([(x - 2.5, 54.5), (x - 3, 58.3)], [1, 0.5], 'B')
    c.path([(17, 47), (12, 47)], 1.8, 'B')
    c.ell(9.5, 46, 6, 4, 'B'); c.ell(8.5, 47.5, 4, 1.6, 'L')
    c.poly([(3.5, 44), (8, 40), (10, 43)], 'B'); c.poly([(3.5, 48), (9, 50), (6, 46)], 'B')
    for x, y in [(6, 45.5), (7.5, 47.5)]: c.dot(x, y, 'K', 0.5)
    c.path([(19, 44), (17, 37)], 0.6, 'B'); c.path([(23, 44), (22, 37)], 0.5, 'F')
    c.eye(17, 36.3, 0.8); c.eye(22, 36.3, 0.7)
    c.path([(27, 46), (30, 49)], 0.5, 'G')


def cinderhawk(c):  # red-tailed hawk perched: hooked beak, barred breast, folded wing, talons
    c.path([(4, 54), (34, 52), (60, 54)], 2, 'W')
    c.poly([(30, 44), (44, 57.5), (38, 59), (28, 48)], 'B')
    c.ell(29, 35, 9, 13, 'B'); c.ell(26, 38.5, 5.4, 9, 'L')
    for y in (33, 36.5, 40, 43.5):
        for x in (23.5, 26.5, 29):
            c.path([(x - 1, y), (x + 1, y + 0.6)], 0.35, 'K')
    c.poly([(30, 25.5), (44, 31.5), (43, 49.5), (33, 46)], 'F')
    for k in range(4):
        c.path([(33 + k * 2.4, 34 + k * 2), (42, 39 + k * 2.5)], 0.3, 'D')
    c.ell(25, 21, 6.2, 5.8, 'B')
    c.poly([(16.5, 19.5), (20, 18), (20.6, 23.5), (18, 22.4), (16, 23.4)], 'T')
    c.path([(19, 23.5), (26, 23)], 0.3, 'D')
    c.path([(23.5, 18.5), (19.5, 19.2)], 0.5, 'K')
    c.eye(22, 20.5, 0.9)
    for x in (25, 31):
        c.path([(x, 47), (x, 51)], 0.9, 'T'); c.path([(x - 1.5, 51.3), (x + 1.2, 51.3)], 0.5, 'K')
    for i, (x, y, h) in enumerate([(40, 57, 8), (43, 57, 6), (43, 48.5, 7)]):
        c.flame(x, y, h, 4, 'G', lean=3, i=i)
    c.path([(46, 18 + c.f), (52, 14), (58, 18 - c.f), (54, 24)], 0.5, 'H')


def mossnaga(c):  # king cobra: raised body, broad hood lined like a leaf, coils, belly scales
    c.ell(46, 50, 12, 3.5, 'B'); c.ell(42, 55, 17, 4.5, 'B'); c.ell(41, 57.5, 13, 1.4, 'L')
    c.path([(36, 53), (32, 46), (29, 36), (28, 26)], [3.8, 3.6, 3.4, 3.2], 'B')
    for y in (49, 45, 41, 37): c.path([(31.5 - (49 - y) * 0.1, y), (34.5 - (49 - y) * 0.25, y)], 0.35, 'D')
    c.ell(28, 27, 9, 12, 'G'); c.ell(28, 28, 6.4, 10.2, 'B'); c.ell(28, 30, 3.2, 7, 'L')
    c.path([(28, 18), (28, 36)], 0.3, 'D')
    for y in (22, 27, 32):
        c.path([(21, y), (26, y + 2)], 0.3, 'D'); c.path([(35, y), (30, y + 2)], 0.3, 'D')
    c.ell(24, 15, 5.8, 3.8, 'B'); c.poly([(15, 17), (20, 13), (20, 18.5)], 'B')
    c.path([(16, 17.6), (22, 18)], 0.3, 'D')
    c.eye(21.8, 14.3, 0.8)
    c.path([(14, 18), (12, 20)], 0.35, 'H')
    for i, (x, y) in enumerate([(13, 30), (43, 22), (50, 38), (12, 42)]):
        c.ell(x, y + (c.f + i) % 2 * 2, 1.1, 1.6, 'H')


def thornspark(c):  # hedgehog: pointed snout, round ears, mossy quills with electric tips
    c.ell(36, 47, 16, 11.5, 'K', clip=lambda x, y: y <= 54)                                 # quill coat
    for i, a in enumerate(range(165, 366, 12)):
        r = math.radians(a)
        x0, y0 = 36 + math.cos(r) * 13, 48 + math.sin(r) * 9.5
        x1, y1 = 36 + math.cos(r) * 20, 48 + math.sin(r) * 15
        if y1 < 53:
            c.path([(x0, y0), (x1, y1)], [0.8, 0.3], 'G')
            if (c.f + i) % 2: c.dot(x1, y1, 'H', 0.6)
    for i, a in enumerate(range(175, 360, 16)):
        r = math.radians(a)
        c.path([(36 + math.cos(r) * 6, 48 + math.sin(r) * 4), (36 + math.cos(r) * 14, 48 + math.sin(r) * 10)], [0.6, 0.25], 'G' if i % 2 else 'L')
    c.ell(36, 50, 13, 7, 'B', clip=lambda x, y: y <= 56)
    for x in (20, 26, 42, 48): c.path([(x, 54.5), (x - 0.5, 58)], [1.3, 1.1], 'B'); c.ell(x - 1, 58.2, 1.5, 0.6, 'K')
    c.ell(18, 51, 7.2, 5.8, 'L'); c.poly([(6.5, 53), (14, 48), (16, 56)], 'L')
    c.dot(6.8, 53, 'K', 0.8)
    c.ell(20.5, 46, 1.6, 1.6, 'L'); c.dot(20.5, 46.2, 'K', 0.6)
    c.eye(14.8, 50, 0.8)
    c.bolt([(30, 33), (34, 30), (38, 33), (42, 30)], 'H', 0)


def mosstitan(c):  # silverback gorilla on its knuckles: dark face, brow ridge, silver saddle
    c.path([(48, 44), (49.5, 57)], [3.2, 3], 'F'); c.ell(50, 58, 4, 1.3, 'K')
    c.path([(30, 36), (28, 50), (28, 56)], [3.3, 2.9, 2.6], 'F'); c.ell(28, 57.3, 3.4, 1.6, 'K')
    c.poly([(16, 26), (34, 20), (52, 34), (54, 46), (40, 50), (22, 42)], 'B')
    c.ell(44, 40, 9, 8, 'B')
    c.ell(36, 30, 9, 5, 'L', clip=lambda x, y: y <= 33)
    c.path([(19, 30), (17, 42), (14, 55)], [4.4, 3.6, 3.2], 'B'); c.ell(14, 57, 4.4, 2, 'K')
    c.path([(44, 44), (44, 57)], [3.8, 3.4], 'B'); c.ell(42.5, 58, 4.4, 1.3, 'K')
    c.ell(13, 24, 6.6, 6.6, 'B')
    c.ell(10, 26.5, 4.8, 4.2, 'K')
    c.path([(6.5, 21.5), (16, 21)], 1.2, 'K')
    c.dot(7, 27, 'D', 0.6); c.dot(9, 27.4, 'D', 0.6); c.path([(6, 29.5), (11, 29.8)], 0.3, 'D')
    c.eye(10, 23.6, 0.8)
    for x0, y0, x1, y1 in [(22, 22, 28, 18), (30, 20, 34, 18), (18, 30, 22, 33)]:
        c.poly([(x0, y0), (x1, y1 - 2), (x1 + 2, y1 + 3), (x0 + 1, y0 + 4)], 'H')
    for i, (x, y) in enumerate([(36, 21), (42, 25), (48, 30), (52, 36)]):
        c.ell(x, y, 3, 1.6, 'G'); c.flame(x, y - 1, 3, 2, 'G', lean=1, i=i)


def stormfin(c):  # great white: conical snout, countershading, gill slits, crescent tail
    c.poly([(48, 37), (60, 23.5), (56, 37.5), (60.5, 50)], 'F')
    c.poly([(4.5, 38), (12, 32.5), (30, 30), (48, 35), (49, 40), (30, 45.5), (13, 44.5)], 'B')
    c.poly([(7, 40), (30, 42.5), (47, 39.5), (30, 45.5), (13, 44.5)], 'L')
    c.poly([(26, 31), (32, 17.5), (38.5, 32)], 'B')
    c.poly([(22, 42), (15.5, 52.5), (30, 44.5)], 'F')
    for x in (18, 20, 22): c.path([(x, 35.5), (x - 1, 41)], 0.3, 'D')
    c.eye(11, 36.2, 0.8)
    c.path([(5.5, 41), (12, 42)], 0.4, 'D'); c.path([(6.5, 41.6), (11, 42.3)], 0.25, 'T')
    c.bolt([(24, 38), (30, 36), (34, 39), (40, 36), (46, 38)], 'H', 0)
    c.ell(33, 20, 1.2, 1.2, 'G')
    for i, (x, y) in enumerate([(54, 22), (58, 46), (40, 52)]):
        c.ell(x, y + (c.f + i) % 2, 1.1, 1.3, 'G')


def skyboulder(c):  # alpine ibex: ridged backswept horns, beard, white belly, on a floating rock
    c.poly([(12, 49), (54, 49), (48, 56), (36, 60), (22, 57)], 'S')
    for i, (x, y) in enumerate([(24, 53), (38, 55), (46, 52)]):
        c.poly([(x - 1, y + 1), (x, y - 2 - (c.f + i) % 2), (x + 2, y + 1)], 'G')
    c.front_leg(25, 40, 1.3, 'F', ground=49); c.hind_leg(39, 40, 1.3, 'F', ground=49)
    c.ell(32, 37, 12.5, 7.2, 'B'); c.ell(31, 41.5, 8, 1.9, 'L')
    c.front_leg(22, 40, 1.5, 'B', ground=49, mark='K'); c.hind_leg(42, 40, 1.5, 'B', ground=49, mark='K')
    c.path([(43.5, 32.5), (46, 35)], 0.9, 'K')
    c.path([(23, 35), (19, 28)], [4.3, 3.8], 'B')
    c.ell(15, 26, 4.8, 3.8, 'B'); c.poly([(7, 28.5), (12, 24), (14, 30)], 'B')
    c.path([(10.5, 30), (11.5, 35)], [0.9, 0.4], 'K')
    c.dot(7.5, 28.6, 'K', 0.6)
    c.eye(13.8, 25.2, 0.8)
    c.path([(17, 23), (20, 14), (27, 10), (32, 14)], [1.8, 1.6, 1.3, 0.9], 'S')
    for x, y in [(18.5, 19), (20.5, 14.8), (23.5, 11.6), (27.5, 10.5)]:
        c.path([(x - 1.1, y - 0.3), (x + 1.1, y + 0.3)], 0.25, 'D')
    c.poly([(16.5, 22.5), (18.5, 20), (19.5, 23)], 'B')
    s = 1 if c.f else -1
    c.path([(40, 22 + s), (48, 18), (56, 22 - s), (52, 28)], 0.5, 'H')
    c.path([(4, 40 - s), (8, 36), (12, 40 + s)], 0.5, 'H')


CREATURES = {
    'ember': (ember, ['fire']), 'thorn': (thorn, ['grass']), 'tide': (tide, ['water']),
    'volt': (volt, ['electric']), 'stone': (stone, ['rock']), 'zephyr': (zephyr, ['wind']),
    'blazevine': (blazevine, ['fire', 'grass']), 'steamkoi': (steamkoi, ['fire', 'water']),
    'plasmafang': (plasmafang, ['fire', 'electric']), 'magmashell': (magmashell, ['fire', 'rock']),
    'cinderhawk': (cinderhawk, ['fire', 'wind']), 'mossnaga': (mossnaga, ['grass', 'water']),
    'thornspark': (thornspark, ['grass', 'electric']), 'mosstitan': (mosstitan, ['grass', 'rock']),
    'stormfin': (stormfin, ['water', 'electric']), 'skyboulder': (skyboulder, ['rock', 'wind']),
}

if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    only = sys.argv[2:] or list(CREATURES)
    for cid in only:
        fn, types = CREATURES[cid]
        with open(os.path.join(out, cid + '.pixelspec.json'), 'w', encoding='utf8') as fh:
            json.dump(spec(cid, fn, types), fh, indent=1)
    print(len(only), 'specs')

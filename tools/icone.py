# Icône du jeu, dessinée au pixel : la lanterne d'Aldric, la Tour dans le verre, un Écho devant, fond de nuit.
# python tools/icone.py : écrit public/icones/ (web), appli/icons/ (Windows) et captures/icone-planche.png
# 16, 20 et 24 pixels sont dessinés à la main case par case ; 32, 40, 48 et 64 ont chacun leur tracé ; au-dessus, le 64 est agrandi sans flou.
import os, struct, io, math
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
NUIT = [H(c) for c in ('#071118', '#0a1922', '#0e242e', '#13323c', '#1b444d', '#275a60')]
C = dict(n='#050d11', f='#0e242e', g='#1b444d', h='#2c6a6c', o='#f6ecd0', l='#cbb27a', b='#7a5f38', d='#3d2f20', w='#e9fff8', c='#9df3e0', t='#5fd3bf', u='#339a8e', k='#0c1f28', y='#ffe9a8')
C = {k: H(v) for k, v in C.items()}; BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

P16 = """
.ffffffffffffff.
fffffffllfffffff
ffffffl..lffffff
ffffffl..lffffff
fffffolllllfffff
ffffoollllbbffff
ffffbdddddddffff
fffgbtccccubgfff
ffghbccnncubhgff
ffghbcwnnwcbhgff
ffghbcnyyncbnfnf
fffgbcnnnncbnnnf
ffffbcnnnncbcncf
fffooolllllbnnnf
fffbbbbbbbbbnnnf
.ffffffffffffff."""
P24 = """
.ffffffffffffffffffffff.
ffffffffffffffffffffffff
ffffffffffflllffffffffff
fffffffffflfffbfffffffff
fffffffffflfffbfffffffff
ffffffffffollllfffffffff
ffffffffooolllllbfffffff
fffffffoollllllllbffffff
ffffffolllllllllbbbfffff
ffffffddddddddddddfffyff
fffffgbttccccccttbgfffff
fyffghbtcccnncccubhgffff
ffffghbtccnnnnccubhgffff
fffghhbccwnyynwccbhhgfff
fffghhbccwnnnnwccbhhgfff
fffghhbccwnnnnwccbhhgfff
ffffghbcccnyynccnbhngfff
ffffghbtccnnnnccnnnnffff
fffffgbttnnnnnntnnnnffff
fffffoollllllllncnncffff
ffffoolllllllllnnnnnnfff
ffffbbbbbbbbbbbnnnnnnfff
ffffffffffffffffffffffff
.ffffffffffffffffffffff."""
def ascii_(t):
    L = t.strip('\n').split('\n'); n = len(L); im = Image.new('RGBA', (n, n))
    for y, l in enumerate(L):
        assert len(l) == n, (n, y, len(l))
        for x, c in enumerate(l):
            coin = (x in (0, n - 1)) and (y in (0, n - 1))
            if not coin: im.putpixel((x, y), C['f'] if c == '.' else C[c])
    bord(im, n, 1); return im
def bord(im, n, r): # liseré : l'icône se détache sur un bureau noir comme sur un bureau blanc
    for i in range(r, n - r):
        for x, y, c in ((i, 0, '#3b7573'), (0, i, '#1f5157'), (n - 1, i, '#1f5157'), (i, n - 1, '#0a1922')): im.putpixel((x, y), H(c))

def trace(n):
    """tracé sur n cases ; u = n / 64"""
    u = n / 64; im = Image.new('RGBA', (n, n)); px = im.load(); S = lambda v: int(round(v * u)); cx = S(31) ; imp = lambda a, b: (a + b) // 2
    ray = max(2, S(9)); d16 = lambda x, y: BAY[(y & 3) * 4 + (x & 3)] / 16 - .47
    dans = lambda x, y: all(not ((x < ray and y < ray and (ray - x - .5) ** 2 + (ray - y - .5) ** 2 > ray * ray)) for x, y in ((x, y), (n - 1 - x, y), (x, n - 1 - y), (n - 1 - x, n - 1 - y)))
    gx, gy = cx - .5, S(36)
    for y in range(n): # ciel : dégradé tramé, halo de la lanterne en paliers
        for x in range(n):
            if not dans(x, y): continue
            halo = max(0, 1 - math.hypot((x - gx) * .95, y - gy) / (33 * u)); v = .4 + y / n * 1.1 + halo * 4.4 + d16(x, y) * (.9 if n > 40 else .5)
            px[x, y] = NUIT[max(0, min(5, int(v)))]
    def r(x0, y0, x1, y1, c): # bornes comprises, en cases de 64
        for y in range(S(y0), max(S(y0) + 1, S(y1))):
            for x in range(S(x0), max(S(x0) + 1, S(x1))):
                if 0 <= x < n and 0 <= y < n and dans(x, y): px[x, y] = c if isinstance(c, tuple) else C[c]
    pt = lambda x, y, c: r(x, y, x + 1, y + 1, c)
    # lucioles
    for x, y, c in ((9, 14, 'c'), (53, 20, 'y'), (12, 41, 'y'), (49, 9, 'c'), (55, 37, 'c'))[:5 if n > 40 else 3]:
        if n > 50: r(x - 1, y, x + 2, y + 1, 'u'); r(x, y - 1, x + 1, y + 2, 'u')
        pt(x, y, c)
    # anse
    e = max(1, S(2)); a0, a1, b0, b1 = S(23), S(39), S(5), S(17)
    for y in range(b0, b1):
        for x in range(a0, a1):
            q = math.hypot((x + .5 - (a0 + a1) / 2) / ((a1 - a0) / 2), (y + .5 - b0 - (a1 - a0) / 2) / ((a1 - a0) / 2)) if y < b0 + (a1 - a0) / 2 else abs(x + .5 - (a0 + a1) / 2) / ((a1 - a0) / 2)
            if q <= 1 and q > 1 - e / ((a1 - a0) / 2) * 1.02: px[x, y] = C['o'] if x < (a0 + a1) / 2 and y < b0 + S(6) else C['l'] if x < (a0 + a1) / 2 else C['b']
    # toit : cinq paliers, lumière à gauche, dessous sombre
    for i, (w, y0, y1) in enumerate(((5, 12, 14), (8, 14, 16), (12, 16, 18), (15, 18, 20), (17, 20, 22))):
        r(31 - w, y0, 31 + w, y1, 'l'); r(31 - w, y0, 31 - w + 3, y1, 'o'); r(31 + w - 4, y0, 31 + w, y1, 'b')
    r(15, 22, 47, 24, 'd')
    # verre
    X0, X1, Y0, Y1 = S(17), S(45), S(24), S(50)
    for y in range(Y0, Y1):
        for x in range(X0, X1):
            q = math.hypot((x + .5 - cx) / (15 * u), (y - S(37)) / (17 * u)); v = q * 3.6 + d16(x, y) * (.8 if n > 40 else .35); px[x, y] = C['wctu'[max(0, min(3, int(v)))]]
    r(15, 24, 17, 50, 'l'); r(45, 24, 47, 50, 'b'); r(14 + 3, 24, 18, 50, 'u') if n > 50 else None
    # la Tour : fût évasé, couronne crénelée, flèche, fenêtres allumées
    r(30, 25, 32, 28, 'k'); r(29, 27, 33, 29, 'k'); r(28, 29, 34, 31, 'k'); r(26, 31, 36, 34, 'k'); r(27, 34, 35, 42, 'k'); r(26, 42, 36, 46, 'k'); r(24, 46, 38, 50, 'k')
    if n > 40: r(26, 30, 27, 31, 'k'); r(35, 30, 36, 31, 'k'); r(21, 48, 41, 50, 'k'); r(33, 34, 35, 46, 'n')
    r(30, 35, 32, 38, 'y'); r(30, 43, 32, 46, 'y') if n > 30 else None
    if n > 50: r(28, 39, 29, 41, 'y'); r(19, 26, 20, 34, 'w'); r(20, 25, 21, 27, 'w')
    # brume au pied de la Tour
    if n > 40: r(17, 45, 23, 46, 'c'); r(18, 47, 26, 48, 'c'); r(36, 44, 43, 45, 'c'); r(17, 49, 22, 50, 'w')
    # socle
    r(14, 50, 48, 52, 'o'); r(38, 50, 48, 52, 'l'); r(12, 52, 50, 55, 'l'); r(12, 52, 15, 55, 'o'); r(44, 52, 50, 55, 'b'); r(12, 55, 50, 57, 'd')
    # l'Écho : petite bête assise, oreilles pointues, yeux de luciole
    E = """
....##.......##.
....###.....###.
....####...####.
....###########.
...#############
...#############
...##@@####@@##.
...##@@####@@##.
...#############
....###########.
.....#########..
##...##########.
###.############
.###############
..##############
..##############
...#############"""
    G = [l for l in E.strip('\n').split('\n')]; ex, ey = 40, 41; gw, gh = len(G[0]), len(G); w, h = S(gw), S(gh); ox, oy = S(ex), S(ey)
    plein = lambda i, j: 0 <= i < w and 0 <= j < h and G[min(gh - 1, int((j + .5) / u))][min(gw - 1, int((i + .5) / u))] != '.'
    for j in range(-1, h):
        for i in range(-1, w + 1):
            x, y = ox + i, oy + j
            if not (0 <= x < n and 0 <= y < n and dans(x, y)): continue
            if plein(i, j): px[x, y] = C['n']
            elif n > 30 and (plein(i + 1, j) or plein(i, j + 1)): px[x, y] = C['t'] if i < w * .6 else C['u'] # contre-jour de la lanterne
    for a in (5, 11): # yeux
        for j in range(max(1, S(2 if n > 34 else 1.4))):
            for i in range(max(1, S(2 if n > 34 else 1.4))): px[ox + S(a) + i, oy + S(6) + j] = C['w'] if n > 50 and i == 0 and j == 0 else C['c']
    for i in range(n): # liseré
        for x, y, c in ((i, 0, '#4b8a86'), (0, i, '#275a60'), (n - 1, i, '#275a60'), (i, n - 1, '#13323c')):
            if dans(x, y): px[x, y] = H(c)
    for y in range(n):
        for x in range(n):
            if dans(x, y) and any(not (0 <= x + a < n and 0 <= y + b < n and dans(x + a, y + b)) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[x, y] = H('#4b8a86') if y < n * .3 else H('#275a60') if y < n * .8 else H('#1b444d')
    return im

T = {16: ascii_(P16), 24: ascii_(P24), **{n: trace(n) for n in (32, 40, 48, 64)}}
T[20] = Image.new('RGBA', (20, 20)); t = T[16]; T[20].paste(C['f'], (0, 0, 20, 20)); T[20].paste(t.crop((1, 1, 15, 15)), (3, 3)); [T[20].putpixel(p, (0, 0, 0, 0)) for p in ((0, 0), (19, 0), (0, 19), (19, 19))]; bord(T[20], 20, 1)
for n in (128, 256, 512, 1024): T[n] = T[64].resize((n, n), Image.NEAREST)
def ico(p, tailles): # PNG dans l'ICO à partir de 256, sinon BMP 32 bits : lu partout, même par les vieux outils
    D = []
    for n in tailles:
        im = T[n]
        if n >= 256: b = io.BytesIO(); im.save(b, 'PNG', optimize=True); D.append((n, b.getvalue())); continue
        raw = b''.join(bytes((c[2], c[1], c[0], c[3])) for y in range(n - 1, -1, -1) for c in (im.getpixel((x, y)) for x in range(n))); lig = ((n + 31) // 32) * 4
        mask = b''.join(int(''.join('1' if im.getpixel((x, y))[3] == 0 else '0' for x in range(n)).ljust(lig * 8, '0'), 2).to_bytes(lig, 'big') for y in range(n - 1, -1, -1))
        D.append((n, struct.pack('<IiiHHIIiiII', 40, n, n * 2, 1, 32, 0, len(raw) + len(mask), 0, 0, 0, 0) + raw + mask))
    off = 6 + 16 * len(D); t = struct.pack('<HHH', 0, 1, len(D)); corps = b''
    for n, b in D: t += struct.pack('<BBBBHHII', n % 256, n % 256, 0, 0, 1, 32, len(b), off + len(corps)); corps += b
    open(p, 'wb').write(t + corps)
W, A = os.path.join(R, 'public', 'icones'), os.path.join(R, 'appli', 'icons'); [os.makedirs(d, exist_ok=True) for d in (W, A, os.path.join(R, 'captures'))]
for n in (16, 32, 48, 64, 128, 192, 256, 512, 1024):
    if n not in T: T[n] = T[64].resize((n, n), Image.NEAREST)
    T[n].save(os.path.join(W, f'icone-{n}.png'), optimize=True)
m = Image.new('RGBA', (512, 512), H('#0a1922')); m.paste(T[64].crop((4, 2, 60, 62)).resize((392, 420), Image.NEAREST), (60, 46)); m.save(os.path.join(W, 'icone-masque-512.png'), optimize=True) # Android et ChromeOS découpent les bords
ico(os.path.join(R, 'public', 'favicon.ico'), (16, 32, 48)); ico(os.path.join(A, 'icon.ico'), (16, 20, 24, 32, 40, 48, 64, 128, 256))
for n, f in ((32, '32x32.png'), (128, '128x128.png'), (256, '128x128@2x.png'), (512, 'icon.png')): T[n].save(os.path.join(A, f), optimize=True)
pl = Image.new('RGBA', (1180, 620)); x0 = 0
for k, fond in enumerate(('#f3f3f3', '#1c1c1c')):
    pl.paste(H(fond), (0, k * 310, 1180, k * 310 + 310)); x = 12
    for n in (256, 64, 48, 40, 32, 24, 20, 16): pl.alpha_composite(T[n], (x, k * 310 + 20)); x += n + 14
    x = 290
    for n in (48, 32, 24, 16): z = T[n].resize((n * (192 // n),) * 2, Image.NEAREST); pl.alpha_composite(z, (x, k * 310 + 100)); x += 204
pl.save(os.path.join(R, 'captures', 'icone-planche.png'))

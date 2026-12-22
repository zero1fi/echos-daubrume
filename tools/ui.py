"""Interface « carnet du père » : fabrique les cadres (public/img/ui) et complète la police.
Lancer depuis la racine : python tools/ui.py"""
from PIL import Image
import random, os
OUT = 'public/img/ui'; os.makedirs(OUT, exist_ok=True); K = 2  # un pixel dessiné = 2 pixels écran
hx = lambda h, a=255: tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (a,)
SH = hx('#05090b', 150)

def save(im, n): im.resize((im.width * K, im.height * K), 0).save(f'{OUT}/{n}.png', optimize=True)

def frame(n, outer, light, dark, base, line, bevel=2, lv=4, sh=2, down=False):
    """niveaux depuis le bord : encre, arête, matière, filet intérieur ; coins coupés en escalier"""
    N = 16; im = Image.new('RGBA', (N, N + sh)); p = im.load()
    for y in range(N):
        for x in range(N):
            cx, cy = min(x, N-1-x), min(y, N-1-y); l = min(cx, cy, cx + cy - bevel)
            if l < 0: continue
            hi = (y < N/2 and cy <= cx) or (x < N/2 and cx < cy)
            c = outer if l == 0 else (light if hi else dark) if l == 1 else (line if l == 3 and lv == 4 else base)
            p[x, y] = c if isinstance(c, tuple) else hx(c)
    if not down:
        for y in range(N + sh):
            for x in range(N):
                if p[x, y][3] == 0 and y >= sh and y - sh < N and min(min(x, N-1-x), min(y-sh, N-1-y+sh), min(x, N-1-x) + min(y-sh, N-1-y+sh) - bevel) >= 0: p[x, y] = SH
    save(im, n)

def tile(n, base, f, S=32):
    im = Image.new('RGBA', (S, S), hx(base)); f(im.load(), S, random.Random(n)); save(im, n)

INK = '#14100c'
frame('papier', INK, '#fff6de', '#b79f74', '#efe4c8', '#cdb88c')
frame('parchemin', INK, '#f2dfb0', '#94733f', '#e0cb9a', '#b08e58')
frame('bois', INK, '#a9764e', '#4a2f1e', '#5f3f2a', '#3b2618')
frame('pierre', '#0a1216', '#93a3a8', '#3a494f', '#43535a', '#2b393f')
frame('nuit', '#060d10', '#5c7077', '#2a3c44', hx('#10222a', 236), '#27424b')
frame('cristal', '#060d10', '#c9fff4', '#3f9d93', hx('#12323a', 240), '#7fe7d2', bevel=3)
def btn(n, outer, light, dark, base):
    frame('b-' + n, outer, light, dark, base, base, lv=3); frame('b-' + n + '-bas', outer, dark, light, base, base, lv=3, down=True)
btn('nuit', '#060d10', '#5f767e', '#2f454d', '#1d343d')
btn('nuit-on', '#060d10', '#7fe7d2', '#7fe7d2', '#274a52')
btn('papier', INK, '#fffaf0', '#b39a6c', '#e3d3ab')
btn('papier-on', INK, '#2f8f80', '#2f8f80', '#f9f1dc')
btn('luciole', '#06201c', '#dcfff7', '#3fa596', '#7fe7d2')
btn('alerte', '#1c0805', '#e58a6a', '#6e2417', '#8f3324')
btn('mort', '#0a1216', '#34454c', '#26363d', '#1b2b32')
btn('pierre', '#0a1216', '#93a3a8', '#3a494f', '#2b393f')  # la base sombre fait le second filet autour de la dalle
btn('pierre-on', '#060d10', '#7fe7d2', '#7fe7d2', '#1c4a4c')

def paper(dots, n):
    def f(p, S, R):
        for _ in range(n):
            x, y, c = R.randrange(S), R.randrange(S), hx(R.choice(dots))
            for i in range(R.choice((1, 1, 2, 3))): p[(x + i) % S, y] = c
    return f
tile('t-papier', '#efe4c8', paper(['#e8dbbb', '#f5ecd5', '#e4d6b3'], 46))
tile('t-parchemin', '#e0cb9a', paper(['#d8c08b', '#e8d6aa', '#d2b981'], 60))
def wood(p, S, R):
    for y in range(S):
        for x in range(S):
            if y % 16 == 0: p[x, y] = hx('#3b2618')
            elif y % 16 == 1: p[x, y] = hx('#6f4b33')
    for b in range(0, S, 16):
        for _ in range(22):
            x, y, w = R.randrange(S), b + R.randrange(3, 15), R.randrange(8, 34)
            for i in range(w): p[(x + i) % S, y] = hx(R.choice(('#573925', '#573925', '#66442e')))
        if b % 32 == 0:
            j = R.randrange(S)
            for y in range(b + 2, b + 16): p[j, y] = hx('#4a3020')
tile('t-bois', '#5f3f2a', wood, 128)
def stone(p, S, R):
    for y in range(S):
        for x in range(S):
            r, o = y // 16, 16 if (y // 16) % 2 else 0
            if y % 16 == 0 or (x + o) % 32 == 0: p[x, y] = hx('#303f46')
            elif y % 16 == 1: p[x, y] = hx('#4e6067')
    for _ in range(60):
        x, y = R.randrange(S), R.randrange(S)
        if y % 16 > 1: p[x, y] = hx(R.choice(('#3c4b52', '#4a5b62')))
tile('t-pierre', '#43535a', stone)
def dalle(grains):  # une seule pierre, sans joint : le texte reste net dessus
    def f(p, S, R):
        for _ in range(70):
            x, y, c = R.randrange(S), R.randrange(S), hx(R.choice(grains))
            for i in range(R.choice((1, 1, 2, 3))): p[(x + i) % S, y] = c
    return f
tile('t-dalle', '#43535a', dalle(['#3e4d54', '#48595f', '#3c4b52']), 64)
tile('t-dalle-on', '#33605f', dalle(['#2e5958', '#396867', '#2c5554']), 64)
def mist(p, S, R):  # longues traînées de brume, très discrètes
    for _ in range(16):
        x, y, w = R.randrange(S), R.randrange(S), R.randrange(16, 60)
        for i in range(w):
            for k in range(2):
                if k == 0 or 4 < i < w - 8: p[(x + i + k * 2) % S, (y + k) % S] = hx('#142932')
tile('t-brume', '#10222a', mist, 128)

# ---------- police : avances sur la grille de 128, vraie espace, chiffres tabulaires, caractères manquants
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
P = 'public/fonts/pkmn-rbygsc-fr.ttf'; f = TTFont(P); c = f.getBestCmap(); h = f['hmtx']
for g, (a, l) in list(h.metrics.items()): h[g] = (round(a / 128) * 128, l)
for s in (0x20, 0xa0):
    if s in c: h[c[s]] = (512, 0)
for d in '0123456789': h[c[ord(d)]] = (1024, h[c[ord(d)]][1])
G = {'°': ['.##.', '#..#', '.##.', '....', '....', '....', '....'], '—': ['.......'] * 3 + ['#######'] + ['.......'] * 3,
     '"': ['#.#', '#.#'] + ['...'] * 5, '#': ['.......', '.#.#...', '#####..', '.#.#...', '#####..', '.#.#...', '.......'],
     '@': ['.#####.', '#.....#', '#.###.#', '#.#.#.#', '#.####.', '#......', '.#####.'],
     'Œ': ['.######', '##.#...', '##.#...', '##.####', '##.#...', '##.#...', '.######'],
     'æ': ['.......', '.......', '##.##..', '..#..#.', '.#####.', '#.#....', '.##.##.'],
     'ö': ['.#..#..', '.......', '.####..', '##..##.', '##..##.', '##..##.', '.####..']}
for ch, rows in G.items():
    if ord(ch) in c: continue
    pen = TTGlyphPen(None)
    for y, r in enumerate(rows):
        for x, k in enumerate(r):
            if k == '#':
                X, Y = x * 128, (6 - y) * 128
                for i, q in enumerate([(X, Y), (X, Y + 128), (X + 128, Y + 128), (X + 128, Y)]): (pen.moveTo if i == 0 else pen.lineTo)(q)
                pen.closePath()
    n = 'uni%04X' % ord(ch); f.setGlyphOrder(f.getGlyphOrder() + [n]) if n not in f.getGlyphOrder() else None
    f['glyf'][n] = pen.glyph(); h[n] = ((len(rows[0]) + 1) * 128, 0)
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(ch)] = n
f.save(P)

# ---------- chiffres fins, dessinés pour le jeu : ceux de la police sont deux fois plus gras que ses lettres.
# Police à part (Echos Chiffres), utilisée par l'entrée du jeu à travers --f. Voir public/systeme.css
from fontTools.fontBuilder import FontBuilder
D = {'0': ['.####.', '#....#', '#....#', '#....#', '#....#', '#....#', '.####.'], '1': ['..##..', '.#.#..', '...#..', '...#..', '...#..', '...#..', '.#####'],
     '2': ['.####.', '#....#', '.....#', '..###.', '.#....', '#.....', '######'], '3': ['.####.', '#....#', '.....#', '..###.', '.....#', '#....#', '.####.'],
     '4': ['...##.', '..#.#.', '.#..#.', '#...#.', '######', '....#.', '....#.'], '5': ['######', '#.....', '#####.', '.....#', '.....#', '#....#', '.####.'],
     '6': ['.####.', '#.....', '#.....', '#####.', '#....#', '#....#', '.####.'], '7': ['######', '.....#', '....#.', '...#..', '..#...', '..#...', '..#...'],
     '8': ['.####.', '#....#', '#....#', '.####.', '#....#', '#....#', '.####.'], '9': ['.####.', '#....#', '#....#', '.#####', '.....#', '.....#', '.####.']}
def trace(rows):
    pen = TTGlyphPen(None)
    for y, r in enumerate(rows):
        for x, k in enumerate(r):
            if k == '#':
                X, Y = x * 128, (6 - y) * 128
                for i, q in enumerate([(X, Y), (X, Y + 128), (X + 128, Y + 128), (X + 128, Y)]): (pen.moveTo if i == 0 else pen.lineTo)(q)
                pen.closePath()
    return pen.glyph()
b = FontBuilder(f['head'].unitsPerEm, isTTF=True); noms = {d: 'n' + d for d in D}; ordre = ['.notdef', *noms.values()]
b.setupGlyphOrder(ordre); b.setupCharacterMap({ord(d): n for d, n in noms.items()}); b.setupGlyf({'.notdef': trace([]), **{noms[d]: trace(r) for d, r in D.items()}})
b.setupHorizontalMetrics({n: (896, 0) for n in ordre}); b.setupHorizontalHeader(ascent=f['hhea'].ascent, descent=f['hhea'].descent)
b.setupNameTable({'familyName': 'Echos Chiffres', 'styleName': 'Regular'}); b.setupOS2(sTypoAscender=f['hhea'].ascent, sTypoDescender=f['hhea'].descent, usWinAscent=max(0, f['hhea'].ascent), usWinDescent=abs(f['hhea'].descent)); b.setupPost()
b.font['head'].created = b.font['head'].modified = 0; b.font.recalcTimestamp = False
b.save('public/fonts/echos-chiffres.ttf'); print('ok')

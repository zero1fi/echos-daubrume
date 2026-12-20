# Échos dont Tuxemon n'a jamais dessiné le dos : la planche contenait un « ? » à la place.
# Le dos est fabriqué ici à partir de la face : silhouette retournée vers l'ennemi, visage et ventre repeints.
# Lancer : python tools/dos.py (Pillow). Se relance sans risque, tout repart de la face.
from PIL import Image
import os
MON = os.path.join(os.path.dirname(__file__), '..', 'public', 'img', 'mon')
# zones à repeindre, en pixels de la face : (forme, x0, y0, x1, y1, rectangle où prendre la couleur du corps)
ZONES = {
    'bearloch': [('rond', 7, 12, 31, 27, (12, 12, 26, 18)), ('rond', 15, 37, 39, 61, (12, 12, 26, 18))],
    'chrome_robo': [('rond', 22, 2, 34, 17, (26, 1, 33, 7))],
    'dark_robo': [('rond', 38, 4, 54, 17, (38, 2, 48, 9)), ('rond', 34, 14, 54, 24, (38, 2, 48, 9))],
    'foxko': [('rond', 23, 13, 43, 28, (26, 14, 40, 18)), ('creme', 10, 24, 50, 60, (10, 35, 24, 50))],
    'rocktot': [('rond', 14, 14, 42, 47, (4, 42, 18, 56))],
    'xeon': [('rond', 20, 6, 38, 24, (31, 8, 40, 20))],
    'xeon_2': [('rond', 18, 6, 38, 25, (31, 8, 40, 20))],
}
SERIE = ['bearloch', 'chrome_robo', 'dark_robo', 'foxko', 'rocktot', 'xeon', 'xeon_2', 'mk01_proto', 'mk01_alpha', 'mk01_beta', 'mk01_gamma', 'mk01_delta', 'mk01_omega']
lum = lambda p: p[0] * .3 + p[1] * .59 + p[2] * .11


def tons(im, r):
    """clair, moyen, sombre : la couleur la plus fréquente du corps dans ce rectangle, puis ses nuances"""
    n = {}
    for y in range(r[1], r[3]):
        for x in range(r[0], r[2]):
            p = im.getpixel((x, y))
            if p[3] > 200 and 38 < lum(p) < 225: n[p[:3]] = n.get(p[:3], 0) + 1
    b = max(n, key=n.get) if n else (50, 50, 54)
    return [tuple(min(255, round(c * k)) for c in b) + (255,) for k in (1.13, 1, .78)]


def fabrique(nom):
    ch = os.path.join(MON, nom + '.png'); im = Image.open(ch).convert('RGBA'); face = im.crop((0, 0, 64, 64)); f = face.copy()
    plein = lambda x, y: 0 <= x < 64 and 0 <= y < 64 and face.getpixel((x, y))[3] > 20
    for z in ZONES.get(nom[2:] if nom.startswith('v_') else nom, []):
        a, b, c = tons(face, z[5]); cx, cy, rx, ry = (z[1] + z[3]) / 2, (z[2] + z[4]) / 2, (z[3] - z[1]) / 2, (z[4] - z[2]) / 2
        for y in range(z[2], z[4]):
            for x in range(z[1], z[3]):
                if not plein(x, y) or not all(plein(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): continue  # le trait du bord reste
                if z[0] == 'rond' and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1: continue
                p = face.getpixel((x, y))
                if z[0] == 'creme':
                    if lum(p) < lum(b) * 1.25 or max(p[:3]) - min(p[:3]) < 25: continue
                    f.putpixel((x, y), b); continue
                k = (x - cx) / rx * -.7 + (y - cy) / ry * .6  # retourné ensuite : la lumière reste en haut à gauche
                f.putpixel((x, y), a if k < -.62 else b if k < .42 else c)
    if 'mk01' in nom:  # profil : l'œil passe de l'autre côté de la tête
        for y in range(0, 30):
            for x in range(0, 30):
                p = face.getpixel((x, y))
                if p[3] > 200 and max(p[:3]) - min(p[:3]) > 120 and sum(plein(x + i, y + j) and max(face.getpixel((x + i, y + j))[:3]) - min(face.getpixel((x + i, y + j))[:3]) <= 120 for i in (-2, 0, 2) for j in (-2, 0, 2)) >= 6:
                    v = [face.getpixel((x + i, y + j)) for i in range(-3, 4) for j in range(-3, 4) if plein(x + i, y + j)]
                    v = [q for q in v if max(q[:3]) - min(q[:3]) < 60 and q[3] > 200]
                    if v: f.putpixel((x, y), sorted(v, key=lum)[len(v) // 2])
    f = f.transpose(Image.FLIP_LEFT_RIGHT)
    o = f  # même taille que la face : pas de pixel écrasé
    im.paste(Image.new('RGBA', (64, 64)), (64, 0)); im.paste(o, (64, 0))
    # les deux petites images du bas étaient des « ? » aussi
    bb = face.getbbox(); p = face.crop(bb); p.thumbnail((24, 24), Image.BOX); im.paste(Image.new('RGBA', (64, 24)), (0, 64)); im.paste(p, (0, 64)); im.paste(p, (24, 64))
    im.save(ch, optimize=True)


if __name__ == '__main__':
    for n in SERIE:
        for v in (n, 'v_' + n):
            if os.path.exists(os.path.join(MON, v + '.png')): fabrique(v)

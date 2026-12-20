# Curseurs du jeu, dessinés au pixel (16x16, agrandis deux fois, aucune ressource extérieure). Lancer : python tools/curseurs.py
from PIL import Image
PAL = {'k': '#14100c', 'p': '#f6ecd2', 'P': '#c9b98f', 'c': '#7fe7d2', 'C': '#2f8f80', 'w': '#ffffff', 'g': '#a9764e', 'i': '#66543a'}
DES = {
 # flèche de papier, une luciole au bout de la tige
 'fleche': ['kk..............', 'kpk.............', 'kppk............', 'kpppk...........', 'kppppk..........', 'kpppppk.........', 'kppppppk........', 'kpppppppk.......', 'kppppppppk......', 'kpppppkkkkk.....', 'kppkpPk.........', 'kpk.kpPk........', 'kk..kpPkcc......', '.....kkcwwc.....', '.......cwwc.....', '........cc......'],
 # gant d'Éclaireur, revers luciole
 'main': ['.....kk.........', '....kppk........', '....kppk........', '....kppk........', '....kppkkk......', '....kppkppkkk...', '.kk.kppkppkppk..', 'kppkkppkppkppkk.', 'kpppkppppppppPk.', '.kpppppppppppPk.', '..kppppppppppPk.', '..kppppppppppPk.', '...kpppppppPPk..', '...kkkkkkkkkkk..', '...kcccccccCCk..', '...kkkkkkkkkkk..'],
 # la flèche avec une bulle : parler, lire, entrer
 'voir': ['kk..............', 'kpk.............', 'kppk............', 'kpppk...........', 'kppppk..........', 'kpppppk.........', 'kppppppk........', 'kppppkkkkkkkkk..', 'kppkkkcccccccCk.', 'kpk..kcwwwwwcCk.', 'kk...kcccccccCk.', '.....kcwwwcccCk.', '.....kcccccccCk.', '.....kkkcckkkk..', '.......kck......', '........k.......'],
 'loupe': ['....kkkkk.......', '..kkpppppkk.....', '.kppcccccppk....', '.kpcwwccccpk....', 'kpcwwcccccCpk...', 'kpcwccccccCpk...', 'kpcccccccCCpk...', 'kpccccccCCCpk...', '.kpcccCCCCpk....', '.kppCCCCCppk....', '..kkpppppkkgk...', '....kkkkk.kggk..', '...........kggk.', '............kggk', '.............kgk', '..............k.'],
 'tient': ['................', '................', '................', '................', '....kkkkkkk.....', '...kppkppkppkk..', '.kkkppkppkppkpk.', 'kppkppppppppppk.', 'kpppppppppppPPk.', '.kppppppppppPPk.', '..kpppppppppPPk.', '..kpppppppppPk..', '...kpppppppPPk..', '...kkkkkkkkkkk..', '...kcccccccCCk..', '...kkkkkkkkkkk..'],
 'prend': ['......kk........', '...kkkppkkk.....', '..kppkppkppkk...', '..kppkppkppkpk..', '..kppkppkppkppk.', '..kppkppkppkppk.', '.kkppkppkppkppk.', 'kppkppppppppppk.', 'kpppppppppppPPk.', '.kppppppppppPPk.', '..kpppppppppPPk.', '..kpppppppppPk..', '...kpppppppPPk..', '...kkkkkkkkkkk..', '...kcccccccCCk..', '...kkkkkkkkkkk..'],
 'texte': ['................', '....kkk.kkk.....', '....kpkkkpk.....', '....kkkpkkk.....', '......kpk.......', '......kpk.......', '......kpk.......', '......kck.......', '......kck.......', '......kpk.......', '......kpk.......', '......kpk.......', '....kkkpkkk.....', '....kpkkkpk.....', '....kkk.kkk.....', '................'],
}
tous = []
for nom, l in DES.items():
    assert len(l) == 16 and all(len(r) == 16 for r in l), (nom, [len(r) for r in l])
    im = Image.new('RGBA', (16, 16))
    for y, r in enumerate(l):
        for x, c in enumerate(r):
            if c != '.': im.putpixel((x, y), tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    im = im.resize((32, 32), Image.NEAREST); im.save(f'public/img/ui/c-{nom}.png', optimize=True); tous.append(im)
W = Image.new('RGB', (len(tous) * 150, 300))
for j, f in enumerate(('#2f6b52', '#efe4c8')):
    W.paste(f, (0, j * 150, W.width, j * 150 + 150))
    for i, im in enumerate(tous): b = im.resize((128, 128), Image.NEAREST); W.paste(b, (i * 150 + 11, j * 150 + 11), b)
W.save('captures/curseurs.png')

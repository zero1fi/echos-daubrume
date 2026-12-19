# Icônes d'objets dessinées pour le jeu (24x24, aucune ressource extérieure). Lancer : python tools/objets.py
from PIL import Image
PAL = {'k': '#14100c', 'p': '#efe4c8', 'P': '#c5b184', 'i': '#5a4a3a', 'c': '#7fe7d2', 'C': '#3fa596', 'g': '#a9764e', 'G': '#6b4630', 'o': '#e6c25a', 'O': '#a8843f', 'w': '#fffaf0'}
DES = {
 'page': ['................', '..kkkkkkkkkk....', '..kpppppppPkk...', '..kpppppppPwPk..', '..kpiiiippPPPk..', '..kppppppppppk..', '..kpiiiiiiippk..', '..kppppppppppk..', '..kpiiiiippppk..', '..kppppppppppk..', '..kpiiiippccpk..', '..kpppppppcCpk..', '..kppppppppppk..', '..kPPPPPPPPPPk..', '..kkkkkkkkkkkk..', '................'],
 'bottes': ['................', '..kkkkk.kkkkk...', '..kgggk.kgggk...', '..kGGGk.kGGGk...', '..kgggk.kgggk...', '..kgggk.kgggk...', '..kgggk.kgggk...', '..kggggkkggggk..', '..kgggggkgggggk.', '..kggggggkgggggk', '..kGGGGGGkGGGGGk', '..kkkkkkkkkkkkkk', '.cc.cCc.cc.cCc..', 'cCc..ccCc..cc.c.', '..cc....cc......', '................'],
 'cloche': ['................', '......kkkk......', '......k..k......', '.....kkkkkk.....', '....kowwoook....', '....kowoooOk....', '...koowooooOk...', '...koowooooOk...', '...koooooooOk...', '...koooooooOk...', '..kkccccccccCk..', '..kooooooooOOk..', '.kkkkkkkkkkkkkk.', '......kGGk......', '......kkkk......', '................'],
}
for nom, l in DES.items():
    im = Image.new('RGBA', (24, 24))
    for y, r in enumerate(l):
        for x, c in enumerate(r):
            if c != '.': im.putpixel((x + 4, y + 4), tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    im.save(f'public/img/items/{nom}.png')

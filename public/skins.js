// Échos d'Aubrume : qui porte quoi. Un nom = une tenue, la même partout, et jamais un sprite d'homme pour une femme (ni l'inverse).
// Deux silhouettes de plus, recolorées en code à partir des planches existantes : « aieule » (cheveux gris) et « sage » (longs cheveux d'argent, robe violette).
SKINVAR.push([20, .7, 1.12], [-25, 1.2, 1], [120, .8, .85], [165, 1.2, 1.1], [225, .9, .8], [-115, .6, 1.15], [90, .5, 1.15], [-75, .8, .82], [195, 1.3, 1.12], [65, .45, .82], [135, 1.25, .82], [240, .5, 1.2]);
for (let i = 0; i < 16; i++) SKINVAR.push([(i * 137 + 11) % 360, [1, .65, 1.3, .85][i % 4], [.78, 1.1, .95, 1.2][(i >> 1) % 4]]);
const SKBASE = {
  sage: ['florist', (h, s, l) => h >= 38 && h < 68 ? [262, .16, Math.min(.94, l * .8 + .3)] : h >= 68 && h < 175 ? [268, .34, l * .82] : null],
  aieule: ['heroine', (h, s, l) => (h >= 38 && h < 68) || (h < 36 && s > .5 && l < .42) || (h < 19 && s > .5 && l < .66) ? [250, .05, Math.min(.9, l * .85 + .14)] : h > 175 && h < 215 ? [322, .3, l * .85] : null],
};
function skTeinte(im, f) {
  const c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data, vu = new Map(); // chaque couleur n'est calculée qu'une fois : une planche en compte une vingtaine
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue; const cl = p[i] << 16 | p[i + 1] << 8 | p[i + 2], dj = vu.get(cl); if (dj !== undefined) { if (dj) { p[i] = dj[0]; p[i + 1] = dj[1]; p[i + 2] = dj[2]; } continue; } vu.set(cl, null); const r = p[i] / 255, v = p[i + 1] / 255, b = p[i + 2] / 255, M = Math.max(r, v, b), m = Math.min(r, v, b), l = (M + m) / 2, e = M - m; if (!e || l < .08) continue;
    const s = l > .5 ? e / (2 - M - m) : e / (M + m), h = ((M === r ? (v - b) / e + 6 : M === v ? (b - r) / e + 2 : (r - v) / e + 4) * 60) % 360, n = f(h, s, l); if (!n) continue;
    const a = n[1] * Math.min(n[2], 1 - n[2]), k = q => { const t = (q + n[0] / 30) % 12; return (n[2] - a * Math.max(-1, Math.min(t - 3, 9 - t, 1))) * 255; }; p[i] = k(0); p[i + 1] = k(8); p[i + 2] = k(4); vu.set(cl, [p[i], p[i + 1], p[i + 2]]);
  }
  x.putImageData(d, 0, 0); return c;
}
function skBases() { let ok = 1; for (const [id, [src, f]] of Object.entries(SKBASE)) for (const k of ['walk/', 'face/']) if (!IMG[k + id]) { const im = IMG[k + src]; if (im?.width) IMG[k + id] = skTeinte(im, f); else ok = 0; } return ok; }
{ const t = setInterval(() => { if (skBases()) clearInterval(t); }, 60); }
const _qSkinS = qSkin; qSkin = s => { if (s && SKBASE[s.split('~')[0]]) skBases(); return _qSkinS(s); };

// silhouette voulue, quand celle d'origine ne collait pas au nom
const SKVEUT = {
  'Ysolde': 'sage', 'Veilleuse Ida': 'heroine_brown', 'Vieille Odette': 'aieule', 'Habituée Margot': 'aieule', 'Mamie Colette': 'aieule', 'Mamie Dacosta': 'aieule', 'Mamie Rose': 'aieule', 'Mamie Augustine': 'aieule', 'Honorine': 'aieule',
  'Vieille Marguerite': 'aieule', 'Vieille Greta': 'aieule', 'Ancienne Bruyère': 'aieule', 'Ancienne Mousseline': 'aieule', 'Vieille Gigolette': 'aieule', 'Madame Sélène': 'sage', 'Cartographe Eugénie': 'heroine_brown', 'Astronome Ingrid': 'sage', 'Apothicaire Signe': 'sage',
  'Musicienne Clématite': 'florist', 'Musicienne Orso': 'heroine_black', 'Danseuse Elsa': 'heroine', 'Grimpeuse Yva': 'heroine_brown', 'Mécano Rosalie': 'heroine_red', 'Factrice Odile': 'heroine_brown', 'Artificière Céleste': 'heroine_black',
  'Silène, la discrète': 'heroine_black', 'Jeune femme': 'heroine_brown', 'Crieuse Barbe': 'heroine_red', 'Botaniste Paul': 'postboy', 'Grimpeuse Anouk': 'heroine_red', 'Vieux Marius': 'monk', 'Cartographe Inès': 'heroine_black', 'Petit Tom': 'childactor',
};
const SKNOM = {}, SKPRIS = new Set();
function skNom(nom, sk) {
  if (!nom || !sk || sk === 'tilio') return sk; if (SKNOM[nom]) return SKNOM[nom];
  const v = SKVEUT[nom], d = sk.split('~')[0], b = v || d; let s = v && v !== d ? v : sk; if (SKPRIS.has(s) && /^heroine/.test(b) && !sk.includes('~')) s = ['heroine_brown', 'heroine_red', 'heroine_black', 'heroine'].find(k => !SKPRIS.has(k)) || s; // une vraie couleur de cheveux d'abord
  for (let i = 0; SKPRIS.has(s) && i < SKINVAR.length; i++) s = b + '~' + i;
  SKPRIS.add(s); return SKNOM[nom] = s;
}
const skListe = l => { for (const n of l || []) if (n.name && !/^Enfant|^Toi$/.test(n.name)) { const s = skNom(n.name, n.sk || n.skin); if (n.sk) n.sk = s; else { SKINMAP[n.name] = s; if (!s.includes('~')) n.skin = s; } FACES[n.name] = s; } };
// toujours dans le même ordre : chaque joueur voit la même personne habillée pareil
for (const k of Object.keys(NPCS)) if (k !== 'donjon') skListe(NPCS[k]);
for (const a of ARCS) if (a.who && a.skin) a.skin = skNom(a.who, a.skin); // les gens des quêtes gardent leur allure
for (const k of Object.keys(VINT)) skListe(NPCS[k]);
for (const q of VSERV) for (const w of [q.qui, q.vers]) if (w) w[1] = skNom(w[0], w[1]);
for (const v of Object.keys(GENS)) for (const s of GENS[v].split('\n')) { const [n, k] = s.split('|'); skNom(n, k); }

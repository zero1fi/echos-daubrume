// Échos d'Aubrume : moteur d'ambiance. Sol travaillé, lumière, brume, pluie, reflets, profondeur.
// Tout est calculé par le moteur, aucun sprite remplacé. Chaque monde se règle ici, dans BIOMES.

// ---------- réglages par monde
// amb : lumière ambiante (multiplie l'image), wash : voile de température, fog : couleur et densité, mat : matière du sol,
// fond : ce qu'on voit au-delà des arbres (null = forêt), sun : ombres portées [décalage x, longueur, force], wet : flaques, sheen : sol brillant,
// wx : particules [type, quantité], rays : rayons, clouds : ombres de nuages, vig : bords de l'écran, deco : petits objets, dens : leur quantité,
// lamp : lumières posées au bord des murs [couleur, chance, rayon], snd : plus joué (pas de son au hasard dans la tour), deep : couleur du fond des bois
const BIOMES = {
  1: { amb: [.9, .95, .82], wash: ['255,214,120', .07], fog: ['190,230,190', .16], mat: 'herbe', fond: null, sun: [.55, .42, .3], wet: .04, sheen: 0, wx: [['flies', 1], ['pollen', 1]], rays: ['255,240,170', .2], clouds: .16, vig: ['6,26,20', .55], deco: ['champi', 'fleur', 'caillou', 'racine', 'touffe'], dens: .2, fg: 'feuilles', snd: ['feuilles'], deep: '4,22,20' },
  2: { amb: [.6, .76, .78], wash: ['70,130,130', .08], fog: ['170,205,200', .6], mat: 'vase', fond: null, sun: [.2, .3, .2], wet: .34, sheen: 0, wx: [['bubble', .5], ['wisp', .25]], rays: null, clouds: 0, vig: ['4,18,24', .7], deco: ['roseau', 'roseau', 'racine', 'champi', 'os'], dens: .24, fg: 'feuilles', snd: ['bulles'], deep: '4,18,24' },
  3: { amb: [.74, .78, .98], wash: ['70,90,190', .06], fog: ['120,140,220', .16], mat: 'pierre', fond: 'gouffre', sun: [0, .3, .25], wet: .07, sheen: .1, wx: [['mote', .8], ['spark', .3]], rays: null, clouds: 0, vig: ['2,2,14', .8], deco: ['cristal', 'cristal', 'caillou', 'os', 'ruine'], dens: .16, fg: 'stal', lamp: ['110,200,255', .1, 2.4], snd: ['cristal', 'cailloux'], deep: '3,4,16' },
  4: { amb: [1, .96, .9], wash: ['255,200,120', .08], fog: ['255,244,224', .22], mat: 'dalle', fond: 'ciel', sun: [.8, .5, .32], wet: 0, sheen: 0, wx: [['leaf', .5], ['windline', .6]], rays: ['255,226,160', .16], clouds: .3, vig: ['60,36,50', .4], deco: ['ruine', 'caillou', 'touffe', 'fleur', 'plume'], dens: .13, fg: 'corde', snd: ['vent'], deep: '40,50,90' },
  5: { amb: [.66, .5, .84], wash: ['150,40,190', .1], fog: ['120,60,170', .42], mat: 'chair', fond: 'abime', sun: [0, .35, .3], wet: .05, sheen: .08, wx: [['corrupt', 1], ['wisp', .3]], rays: null, clouds: 0, vig: ['26,0,34', .85], deco: ['veine', 'veine', 'os', 'cristalv', 'ruine'], dens: .17, fg: 'veines', lamp: ['200,70,255', .07, 2.2], snd: ['murmure'], deep: '16,2,26' },
  6: { amb: [.74, .7, .98], wash: ['120,120,230', .08], fog: ['150,150,230', .2], mat: 'miroir', fond: 'renverse', sun: [-.4, .5, .22], wet: 0, sheen: .42, wx: [['up', 1], ['upstone', .5]], rays: ['180,170,255', .12], clouds: 0, vig: ['10,6,40', .65], deco: ['ruine', 'plume', 'caillou', 'livre'], dens: .1, fg: 'corde', lamp: ['160,140,255', .05, 2.2], snd: ['cristal'], deep: '10,8,36' },
  7: { amb: [.66, .78, .92], wash: ['60,120,180', .08], fog: ['170,200,225', .34], mat: 'sable', fond: 'mer', sun: [.2, .3, .18], wet: .36, sheen: .16, wx: [['rain', .8]], rays: null, clouds: .1, vig: ['4,20,40', .65], deco: ['coquille', 'etoile', 'caillou', 'planche', 'roseau'], dens: .15, fg: 'corde', snd: ['vague'], deep: '4,22,44' },
  8: { amb: [.86, .72, .68], wash: ['220,90,50', .07], fog: ['150,100,90', .24], mat: 'brise', fond: 'lave', sun: [.4, .4, .3], wet: 0, sheen: 0, wx: [['ash', .5]], rays: null, clouds: 0, vig: ['30,6,6', .75], deco: ['caillou', 'ruine', 'cristal', 'os'], dens: .16, fg: 'stal', lamp: ['255,130,60', .05, 2.4], snd: ['braise', 'cailloux'], deep: '24,8,8' },
  9: { amb: [.5, .5, .74], wash: ['50,50,120', .06], fog: ['120,130,180', .26], mat: 'pave', fond: 'toits', sun: [.2, .35, .25], wet: .3, sheen: .22, wx: [['rain', .9]], rays: null, clouds: 0, vig: ['6,6,26', .75], deco: ['ruine', 'planche', 'livre', 'touffe', 'caillou'], dens: .12, fg: 'toit', lamp: ['255,176,90', .1, 3], snd: ['cloche'], deep: '6,8,28' },
  10: { amb: [1, .93, .9], wash: ['255,180,150', .1], fog: ['255,214,200', .24], mat: 'aube', fond: 'aube', sun: [1, .55, .28], wet: .05, sheen: 0, wx: [['petal', .9], ['flies', .6]], rays: ['255,214,170', .24], clouds: .12, vig: ['70,30,60', .35], deco: ['fleur', 'fleur', 'fleur', 'touffe', 'champi'], dens: .34, fg: 'feuilles', snd: ['feuilles'], deep: '60,40,70' },
};
// lieux hors de la tour : fin d'après-midi au village, plein jour sur la route, crépuscule au pied de la tour, nuit en ville
const PLACES = {
  bourg: { ...BIOMES[1], amb: [1, .95, .84], wash: ['255,190,100', .08], wx: [['pollen', .8], ['leaf', .15]], clouds: .2, vig: ['30,20,30', .35], dens: .07, fog: ['255,230,180', .06], rays: ['255,220,150', .14] },
  route: { ...BIOMES[1], amb: [1, 1, .94], wx: [['pollen', 1], ['leaf', .3]], clouds: .24, vig: ['10,30,20', .35], dens: .1, rays: ['255,250,200', .12] },
  tour: { ...BIOMES[1], amb: [.66, .64, .88], wash: ['120,90,200', .08], fog: ['170,160,220', .34], wx: [['flies', .7]], rays: null, clouds: .1, vig: ['10,8,40', .6], dens: .12, sun: [.2, .4, .25] },
  halte: { ...BIOMES[1], amb: [.82, .78, .86], wash: ['255,180,110', .08], wx: [['flies', .7]], rays: null, dens: .12 },
  nuit: { ...BIOMES[9], amb: [1, 1, 1], wash: null, mat: 'pave', fond: null, fog: ['110,110,190', .16], wx: [['flies', .3]], lamp: null, dens: .05, vig: ['4,4,24', .5], deep: '6,8,28' },
};
// météo propre à l'étage : se mélange à celle du monde
const FLOORFX = {
  fireflies: { wx: [['flies', 1]] }, leaves: { wx: [['leaf', 1]] }, autumn: { wx: [['autumn', 1.2]], amb: [1.04, .92, .8] }, fog: { fog: .3 }, mist: { fog: .34, wx: [['wisp', .3]] },
  snow: { wx: [['snow', 1]], snow: 1, calm: 1, sheen: .06 }, ash: { wx: [['ash', 1]], fog: .06 }, embers: { wx: [['ember', 1]], amb: [1.05, .82, .74] }, storm: { wx: [['rain', 1.25]], storm: 1, wet: .3, sheen: .14, amb: [.78, .8, .95] },
  blood: { wx: [['rainred', .7]], wet: .2, amb: [1, .62, .62] }, redmoon: { moon: 'lune', amb: [.88, .4, .46], wx: [['ash', .4]], wet: .34, sheen: .2 }, eclipse: { moon: 'eclipse', amb: [.6, .56, .7], wx: [['mote', .5]], wet: .3, sheen: .18 }, wisps: { wx: [['wisp', 1]] }, stars: { wx: [['star', 1]] },
  rain: { wx: [['rain', 1]], wet: .28, sheen: .12 }, bubbles: { wx: [['bubble', 1]] }, petals: { wx: [['petal', 1]] }, seasons: { wx: [['petal', .4], ['autumn', .4], ['snow', .3]] }, dust: { wx: [['mote', 1.2]] }, sparks: { wx: [['spark', 1]] },
  leavesUp: { wx: [['leafup', 1]] }, rocks: { wx: [['upstone', 1.4]] }, turquoise: { wx: [['turq', 1]] }, fireflies2: { wx: [['turq', 1]] }, lanterns: { wx: [['lantern', 1]] }, bluefire: { wx: [['bluefire', 1]] }, onefly: { wx: [['onefly', 1]] },
};

// ---------- petits objets dessinés en pixels (un caractère = un pixel)
const DPAL = { k: '#241c2c', w: '#f4ead8', r: '#d8504a', R: '#8c2a38', y: '#f4cf62', g: '#4f9a5c', G: '#2c6244', b: '#7a5436', B: '#4e3424', s: '#9a94a4', S: '#625c70', c: '#a8ecff', C: '#4fa4e0', v: '#d48cff', V: '#8038b8', p: '#f6b4c8', o: '#e89a4a', t: '#d8c49c' };
const DSPR = {
  champi: ['..rrr..', '.rwrrr.', 'rrrrwrr', '..www..', '..wt...', '..wt...'], fleur: ['.p...w.', 'pyp.wyw', '.p...w.', '.g...g.', '.gg.gg.'], caillou: ['..sss..', '.sssSS.', 'ssSSSSk', '.kkkkk.'],
  racine: ['b.......b', '.bb...bB.', '..bbbbB..', '.bB..bb..', 'bB.....bb'], touffe: ['.g..g..', '.g.gg.g', 'gg.gGgg', '.GgGGG.'], roseau: ['.b...b.', '.b...b.', '.b.g.b.', '.g.g.g.', '.g.gGg.', '.gGgGg.'],
  os: ['w.....w', 'wwwwwww', 'w.....t'], ruine: ['.sssss.', 'ssSsSSs', '.sSsSk.', '.sS.Sk.', 'ssSSSkk', '.kkkkk.'], cristal: ['...c...', '..cCc..', '.ccC.c.', '.cCCcC.', 'ccCCcCC', '.CCCCC.'], cristalv: ['...v...', '..vVv..', '.vvV.v.', '.vVVvV.', 'vvVVvVV', '.VVVVV.'],
  veine: ['v......V', '.vV..vV.', '..vvvV..', '.Vv..vv.', 'V......v'], plume: ['....ww', '..wws.', '.wws..', 'wws...', 'b.....'], livre: ['.RRRRR', 'RrrrrR', 'wwwwwR', 'RRRRR.'], coquille: ['..pp..', '.pwpw.', 'pwpwpp', '.pppp.'], etoile: ['..o..', 'ooooo', '.ooo.', '.o.o.'],
  planche: ['bbbbbbbb', 'BbbBbbbB', '.BBBBBB.'],
  // traces du père : lanterne cassée, bout d'écharpe, marque gravée
  pere1: ['..kk..', '.k..k.', '.kyyk.', '.kywk.', '.kyyk.', '.kkkk.'], pere2: ['CC....CC', '.CCCCCC.', '..CcC...', '.CC.CC..'], pere3: ['SSSSSSS', 'S..w..S', 'S.w.w.S', 'S.www.S', 'S.w.w.S', 'SSSSSSS'],
};
const DLIGHT = { cristal: ['110,200,255', 1.5], cristalv: ['200,90,255', 1.5], veine: ['190,60,255', 1], champi: null, pere1: ['255,180,90', 1.3] };
function dspr(x, k, X, Y) { DSPR[k].forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { x.fillStyle = DPAL[c]; x.fillRect(X + i, Y + j, 1, 1); } })); }

// ---------- bruit répétable, calculé une fois
const NZ = 256, NM = NZ - 1;
const noiseMap = (cell, seed) => { const n = NZ / cell, R = rng(seed), v = Float32Array.from({ length: n * n }, () => R()), o = new Float32Array(NZ * NZ), s = t => t * t * (3 - 2 * t);
  for (let y = 0; y < NZ; y++) for (let x = 0; x < NZ; x++) { const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0, a = s(X - i), b = s(Y - j), q = (p, r) => v[(r % n) * n + p % n]; o[y * NZ + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; } return o; };
const N32 = noiseMap(32, 7), N16 = noiseMap(16, 21), N8 = noiseMap(8, 33), N4 = noiseMap(4, 55);
const nAt = (N, x, y) => N[(y & NM) * NZ + (x & NM)];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);

// ---------- matières du sol : renvoie [r, v, b, mélange, lueur] pour un pixel du monde
const MATS = {
  herbe: (X, Y, n, d, o) => { const k = n + d * .16; o[3] = 0; o[5] = k < .36 ? .84 : k > .66 ? 1.12 : 1; },
  aube: (X, Y, n, d, o) => { const k = n + d * .16; o[0] = 214; o[1] = 206; o[2] = 140; o[3] = k > .62 ? .28 : .1; o[5] = k < .34 ? .9 : 1.1; },
  vase: (X, Y, n, d, o) => { const k = n + d * .2, f = nAt(N4, X, Y); o[0] = 62; o[1] = 66; o[2] = 52; o[3] = k < .5 ? .72 : .3; o[5] = k < .36 ? .72 : f > .78 ? 1.22 : 1; },
  pierre: (X, Y, n, d, o) => { const cy = Math.floor((Y + nAt(N16, X, Y) * 7) / 11), cx = Math.floor((X + cy * 7 + nAt(N16, X + 90, Y) * 8) / 14), up = Math.floor((Y - 1 + nAt(N16, X, Y - 1) * 7) / 11), lf = Math.floor((X - 1 + cy * 7 + nAt(N16, X + 89, Y) * 8) / 14), h = (hsh(cx, cy) % 9) / 9; o[0] = 78; o[1] = 88; o[2] = 122; o[3] = .8; o[5] = up !== cy || lf !== cx ? .58 : .86 + h * .26 + d * .05; },
  dalle: (X, Y, n, d, o) => { const r = Math.floor(Y / 9), c = Math.floor((X + (r & 1) * 9) / 18), ly = Y - r * 9, lx = X + (r & 1) * 9 - c * 18, h = (hsh(c, r + 40) % 8) / 8; o[0] = 206; o[1] = 192; o[2] = 168; if (n + h * .22 < .42) { o[3] = .12; o[5] = .95; return; } o[3] = .78; o[5] = ly === 0 || lx === 0 ? .66 : ly === 1 || lx === 1 ? 1.1 : .9 + h * .16; },
  chair: (X, Y, n, d, o) => { const a = Math.abs(nAt(N32, X, Y) - .5 + (nAt(N8, X, Y) - .5) * .18), b = Math.abs(nAt(N16, X + 70, Y + 30) - .5); o[0] = 58; o[1] = 32; o[2] = 76; o[3] = .74; o[5] = .86 + n * .3 + d * .08; if (a < .016) { o[0] = 214; o[1] = 92; o[2] = 250; o[3] = .9; o[5] = 1; o[4] = 1; } else if (a < .04 || b < .012) o[5] *= .64; },
  miroir: (X, Y, n, d, o) => { const c = Math.floor(X / 24), r = Math.floor(Y / 24), lx = X - c * 24, ly = Y - r * 24; o[0] = 92; o[1] = 92; o[2] = 142; o[3] = .82; o[5] = !lx || !ly ? .6 : lx === 1 || ly === 1 ? 1.3 : ((c + r) & 1 ? .84 : 1.02) + ((lx + ly + c * 5) % 24 < 3 ? .1 : 0); },
  sable: (X, Y, n, d, o) => { const w = Math.sin((Y + nAt(N32, X, Y) * 26) * .9); o[0] = 168; o[1] = 158; o[2] = 136; o[3] = .74; o[5] = .9 + (w > .55 ? .12 : w < -.7 ? -.12 : 0) + (n < .4 ? -.14 : 0) + d * .05; },
  brise: (X, Y, n, d, o) => { const a = Math.abs(nAt(N32, X, Y) - .5 + (nAt(N8, X, Y) - .5) * .3), b = Math.abs(nAt(N16, X + 40, Y + 9) - .5 + (nAt(N4, X, Y) - .5) * .1); o[0] = 84; o[1] = 70; o[2] = 70; o[3] = .7; o[5] = .88 + n * .26 + d * .07; if (a < .022) { [o[0], o[1], o[2]] = MATS.glow; o[3] = .92; o[5] = 1; o[4] = 1; } else if (a < .05 || b < .016) o[5] *= .6; },
  pave: (X, Y, n, d, o) => { const r = Math.floor(Y / 7), c = Math.floor((X + (r & 1) * 4) / 9), ly = Y - r * 7, lx = X + (r & 1) * 4 - c * 9, h = (hsh(c, r + 7) % 9) / 9, co = (ly < 2 || ly > 5) && (lx < 2 || lx > 7); o[0] = 96; o[1] = 96; o[2] = 124; o[3] = .84; o[5] = ly === 0 || lx === 0 || co ? .55 : ly === 1 ? 1.2 : .84 + h * .28; },
  glow: [255, 130, 50],
};

// ---------- sol d'une carte : matière, bords de chemin, flaques, ombres portées, coins sombres, objets
const isOpen = c => c !== 'T' && c !== 'H' && c !== undefined;
function paintGround(m, c, B, first) {
  const wf = m.gc?.c?.[1] === c ? 1 : 0; // image de l'eau en cours : les rides bougent de l'une à l'autre
  const x = c.getContext('2d', { willReadFrequently: true }), W = c.width, off = GM * 16, id = x.getImageData(0, 0, W, c.height), p = id.data, src = new Uint8ClampedArray(p), at = (a, b) => m.rows[b]?.[a], o = [0, 0, 0, 0, 0, 1], mat = MATS[B.mat];
  const wet = first ? (m.wetC = mkCanvas(W, c.height)) : null, wi = wet && wet.getContext('2d').createImageData(W, c.height), emi = first && ['chair', 'brise'].includes(B.mat) ? (m.emiC = mkCanvas(W, c.height)) : null, ei = emi && emi.getContext('2d').createImageData(W, c.height);
  // teinte moyenne du sol d'origine : chaque étage garde sa couleur à lui
  let av = [0, 0, 0], nb = 0; for (let y = 0; y < m.h && nb < 600; y++) for (let X = 0; X < m.w && nb < 600; X++) if (at(X, y) === '.') for (let k = 0; k < 4; k++) { const i = (((y + GM) * 16 + k * 4) * W + (X + GM) * 16 + k * 3) * 4; av[0] += src[i]; av[1] += src[i + 1]; av[2] += src[i + 2]; nb++; }
  av = nb ? av.map(v => v / nb) : [90, 140, 100]; const lum = (av[0] + av[1] + av[2]) / 3 || 1, hue = B.teinte || av.map(v => .62 + .38 * v / lum);
  for (let ty = -1; ty <= m.h; ty++) for (let tx = -1; tx <= m.w; tx++) {
    const ch = at(tx, ty); if (ch === undefined) continue;
    const bx = (tx + GM) * 16, by = (ty + GM) * 16;
    if (ch === '~' && m.eauP) { solMare(m, tx, ty, p, W, bx, by, av, wi, wf); continue; } // sols.js
    if (ch === '~') { // la berge occupe 14 pixels sur les cases du bord : seul le bleu reflète
      if ((B.mat !== 'herbe' && B.mat !== 'aube') || m.pave) { mareDraw(); continue; }
      const q = (a, b) => at(tx + a, ty + b) === '~' ? 0 : 14, l = q(-1, 0), r = 16 - q(1, 0), u = q(0, -1), d = 16 - q(0, 1); if (wi) for (let j = u; j < d; j++) for (let i = l; i < r; i++) wi.data[((by + j) * W + bx + i) * 4 + 3] = 190; continue; }
    // hors des prairies, la tuile de rive (sable sur herbe verte) faisait un carré vert : l'eau est peinte au pixel, dans la matière du lieu
    function mareDraw() {
      const w = (a, b) => { const c = at(tx + a, ty + b); return c === '~' || c === undefined; }, G = [w(-1, 0), w(1, 0), w(0, -1), w(0, 1), w(-1, -1), w(1, -1), w(-1, 1), w(1, 1)], T = B.eau || [44, 92, 150];
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
        const X = tx * 16 + i, Y = ty * 16 + j, q = ((by + j) * W + bx + i) * 4, r = 15 - i, v = 15 - j, d = BAY[(Y & 3) * 4 + (X & 3)], n = nAt(N32, X, Y) * .62 + nAt(N8, X, Y) * .38; let e = 99;
        if (!G[0]) e = Math.min(e, i); if (!G[1]) e = Math.min(e, r); if (!G[2]) e = Math.min(e, j); if (!G[3]) e = Math.min(e, v);
        const coin = (a, b, x, y) => { if (!a && !b && x < 9 && y < 9) e = Math.min(e, 9 - Math.hypot(9 - x, 9 - y)); }; coin(G[0], G[2], i, j); coin(G[1], G[2], r, j); coin(G[0], G[3], i, v); coin(G[1], G[3], r, v);
        for (const [k, x2, y2] of [[4, i, j], [5, r, j], [6, i, v], [7, r, v]]) if (!G[k] && G[k & 1] && G[k < 6 ? 2 : 3]) e = Math.min(e, Math.hypot(x2, y2) + 1);
        const f = e - 1 - nAt(N8, X + 31, Y + 77) * 3; let c;
        if (f < 0 && m.pave) { const s = (f > -1.6 ? .62 : f > -3 ? .86 : .96 + (n - .5) * .3); c = av.map(v => v * s); } // village : l'herbe descend jusqu'à l'eau
        else if (f < 0) { o[3] = o[4] = 0; o[5] = 1; mat(X, Y, n, d, o); const z = o[4] ? [1, 1, 1] : hue, k = Math.max(o[3], .75), s = o[5] * (f > -1.5 ? .7 : .9); c = [0, 1, 2].map(h => (av[h] * (1 - k) + o[h] * z[h] * k) * s); if (wi) wi.data[q + 3] = B.sheen * 255; }
        else {
          const on = Math.sin((Y + nAt(N16, X, Y) * 9 + wf * 2) * .85 + Math.sin(X * .16 + wf) * 1.4) + d * .5, p0 = f < 1 ? .5 : Math.min(1.12, .74 + f * .035);
          c = T.map(h => h * p0 + (f >= 1 && f < 2.4 ? 46 : 0) + (on > 1.05 && f > 2 ? 26 : 0)); if (wi) wi.data[q + 3] = f < 1 ? 120 : 215;
        }
        p[q] = c[0]; p[q + 1] = c[1]; p[q + 2] = c[2]; p[q + 3] = 255;
      }
    }
    const path = ch === '=', U = at(tx, ty - 1), D = at(tx, ty + 1), L = at(tx - 1, ty), R = at(tx + 1, ty), sf = q => q !== undefined && q !== '=' && isOpen(q) && q !== '~', wall = !isOpen(ch);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const X = tx * 16 + i, Y = ty * 16 + j, q = ((by + j) * W + bx + i) * 4, d = BAY[(Y & 3) * 4 + (X & 3)], n = nAt(N32, X, Y) * .62 + nAt(N8, X, Y) * .38;
      let r = src[q], g2 = src[q + 1], b = src[q + 2], way = path;
      if (path) { // bord de chemin irrégulier : l'herbe voisine mord dessus
        const e = 1 + nAt(N8, X, Y) * 9 + nAt(N4, X, Y) * 3; let s = 0;
        if (sf(L) && i < e) s = -16 * 4; else if (sf(R) && 15 - i < e) s = 16 * 4; else if (sf(U) && j < e) s = -16 * W * 4; else if (sf(D) && 15 - j < e) s = 16 * W * 4;
        if (s) { way = false; const at2 = ((by + j) * W + bx + i) * 4 + s; r = src[at2]; g2 = src[at2 + 1]; b = src[at2 + 2]; }
      }
      else if (wall) { // la terre du chemin déborde sous les arbres : pas de trait droit au ras des troncs
        const v = L === '=' || R === '=', a1 = v ? U : L, a2 = v ? D : R, t = v ? j : i, pl = c => isOpen(c) && c !== '=' ? 1 : 0, e = (4 + nAt(N8, X, Y) * 9) * Math.min(1, pl(a1) ? t / 9 : 1, pl(a2) ? (15 - t) / 9 : 1); let s = 0; if (L === '=' && i < e) s = -16 * 4; else if (R === '=' && 15 - i < e) s = 16 * 4; else if (U === '=' && j < e) s = -16 * W * 4; else if (D === '=' && 15 - j < e) s = 16 * W * 4;
        if (s) { way = true; r = src[q + s]; g2 = src[q + s + 1]; b = src[q + s + 2]; }
      }
      o[3] = o[4] = 0; o[5] = 1; mat(X, Y, n, d, o);
      let k = o[3], s = o[5];
      if (way) { // chemin usé : plus clair au milieu, quelques graviers
        s = .95 + (n + d * .2 > .6 ? .06 : n + d * .2 < .36 ? -.09 : 0) + (nAt(N4, X + 9, Y + 5) > .86 ? -.16 : 0); k = k > .3 ? .5 : 0; if (o[4]) k = .9; if (B.mat === 'dalle' || B.mat === 'pave' || B.mat === 'pierre' || B.mat === 'miroir') { k = .6; s = o[5] * 1.16; }
        if (m.pave?.has(tx + ',' + ty)) { // pavés de la place : rangs décalés, deux anneaux clairs autour du centre
          const l = Math.floor(Y / 8), u = X + (l & 1) * 5, v = Y & 7, w = u % 10, h = hsh(Math.floor(u / 10), l) % 11, D = Math.hypot((X - m.paveC[0]) / 1.12, Y - m.paveC[1]), an = (D > 62 && D < 68) || (D > 80 && D < 83);
          const q2 = v === 0 || w === 0 ? .66 : v === 1 || w === 1 ? 1.12 : 1 + (h - 5) * .012; r = (an ? 206 : 158 + h) * q2; g2 = (an ? 194 : 150 + h) * q2; b = (an ? 160 : 142) * q2; k = 0; s = .97 + (n - .5) * .16;
        }
      }
      const f = o[4] ? [1, 1, 1] : hue;
      r = (r * (1 - k) + o[0] * f[0] * k) * s; g2 = (g2 * (1 - k) + o[1] * f[1] * k) * s; b = (b * (1 - k) + o[2] * f[2] * k) * s;
      if (B.snow && !wall) { const w2 = n + d * .25; if (w2 > .42 || (!isOpen(U) && j < 4 + nAt(N8, X, Y) * 6) || (!isOpen(L) && i < 5 * nAt(N8, X, Y))) { const e = w2 > .6 ? .72 : .5; r += (232 - r) * e; g2 += (242 - g2) * e; b += (255 - b) * e; } }
      // flaques
      if (B.wet && !wall && ch !== ',' && ch !== 'F') {
        const h = nAt(N32, X + 130, Y + 60) * .7 + nAt(N16, X, Y + 120) * .3, lim = 1 - .28 - B.wet * .62 + .12, e = (U !== undefined && !isOpen(U) && j < 3) || (!isOpen(L) && i < 2) || (!isOpen(R) && i > 13);
        if (h > lim && !e) { r = r * .42 + 14; g2 = g2 * .46 + 22; b = b * .52 + 40; if (wi) wi.data[q + 3] = 225; } else if (h > lim - .035) { r *= .74; g2 *= .76; b *= .82; if (h > lim - .008) { r += 34; g2 += 40; b += 46; } if (wi) wi.data[q + 3] = B.sheen * 255; } else if (wi) wi.data[q + 3] = B.sheen * 255;
      } else if (wi && !wall) wi.data[q + 3] = B.sheen * 255;
      // ombre au pied des murs : elle continue sous les arbres et s'éteint en arrondi dans les angles, sans carré ni marche entre les cases
      { let a; if (!wall) { const F = (v, q) => Math.max(0, 1 - v / q), W4 = [!isOpen(U), !isOpen(L), !isOpen(R), !isOpen(D)], ri = 15 - i, rj = 15 - j; a = 1;
          if (W4[0]) a *= 1 - .42 * F(j, 10); if (W4[1]) a *= 1 - .26 * F(i, 6); if (W4[2]) a *= 1 - .26 * F(ri, 6); if (W4[3]) a *= 1 - .16 * F(rj, 5);
          if (!W4[0] && !W4[1] && !isOpen(at(tx - 1, ty - 1))) a *= 1 - .34 * F(Math.hypot(i, j), 8); if (!W4[0] && !W4[2] && !isOpen(at(tx + 1, ty - 1))) a *= 1 - .34 * F(Math.hypot(ri, j), 8);
          if (!W4[3] && !W4[1] && !isOpen(at(tx - 1, ty + 1))) a *= 1 - .2 * F(Math.hypot(i, rj), 6); if (!W4[3] && !W4[2] && !isOpen(at(tx + 1, ty + 1))) a *= 1 - .2 * F(Math.hypot(ri, rj), 6);
        } else { a = .46; if (isOpen(D) && D !== undefined) a = Math.max(a, .58 - (15 - j) * .012); if (isOpen(U) && U !== undefined) a = Math.max(a, .84 - j * .028); if (isOpen(L) && L !== undefined) a = Math.max(a, .74 - i * .02); if (isOpen(R) && R !== undefined) a = Math.max(a, .74 - (15 - i) * .02); }
        r *= a; g2 *= a; b *= a; }
      p[q] = r; p[q + 1] = g2; p[q + 2] = b;
      if (ei && o[4] && !wall) { const z = q; ei.data[z] = o[0]; ei.data[z + 1] = o[1]; ei.data[z + 2] = o[2]; ei.data[z + 3] = 255; }
    }
  }
  x.putImageData(id, 0, 0); if (wi) wet.getContext('2d').putImageData(wi, 0, 0); if (ei) emi.getContext('2d').putImageData(ei, 0, 0);
  // herbes hautes et panneaux remis par-dessus la matière
  if (B.mat !== 'herbe') for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) { const ch = at(tx, ty), X = (tx + GM) * 16, Y = (ty + GM) * 16; if (ch === ',') x.drawImage(tallFor(), X, Y); else if (ch === 'S') blit(x, 'signs', 32, 0, 16, 16, X, Y, 1); else if (ch === 'F') { dspr(x, 'fleur', X + 1, Y + 2); dspr(x, 'fleur', X + 8, Y + 9); } }
  // ombres portées des arbres et des maisons
  const sh = mkCanvas(W, c.height), sx = sh.getContext('2d'), [kx, kl] = B.sun; sx.imageSmoothingEnabled = false;
  const cast = (s, X, Y) => { sx.save(); sx.setTransform(1, 0, -kx, -kl, X, Y); blit(sx, s[0], s[1], s[2], s[3], s[4], 0, -s[4], 1); sx.restore(); };
  if (!m.gone) for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) if (!isOpen(at(tx, ty)) && (isOpen(at(tx, ty + 1)) || isOpen(at(tx + (kx < 0 ? -1 : 1), ty)))) cast(OBJ[(curTheme()?.trees || TREES)[hsh(tx, ty) % (curTheme()?.trees || TREES).length]], off + tx * 16 - 8, off + ty * 16 + 14);
  for (const b of m.objs) if (!b.deco && OBJ[b.k]) { const s = OBJ[b.k]; cast(s, off + b.x * 16 + (b.w * 16 - s[3]) / 2, off + (b.y + b.h) * 16 - 3); }
  sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#0a0820'; sx.fillRect(0, 0, W, c.height); x.globalAlpha = B.sun[2]; x.drawImage(sh, 0, 0); x.globalAlpha = 1;
  // petits objets : surtout au pied des murs, jamais sur un chemin, une porte, un coffre ou le portail
  if (first) m.deco = placeDeco(m, B, at);
  for (const [k, X, Y] of m.deco) { x.fillStyle = 'rgba(8,6,24,.3)'; const w = DSPR[k][0].length, h = DSPR[k].length; x.fillRect(off + X + 1, off + Y + h - 1, w, 2); dspr(x, k, off + X, off + Y); }
  if (m.void) carveVoid(m, x, at);
}
const TALLF = {};
function tallFor() { const f = curTheme()?.filter || 'none'; if (TALLF[f]) return TALLF[f]; const c = mkCanvas(16, 16), x = c.getContext('2d'); x.filter = f; x.drawImage(TALL, 0, 0); return TALLF[f] = c; }
function placeDeco(m, B, at) {
  const out = [], no = new Set(), ban = (x, y, r = 1) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) no.add((x + i) + ',' + (y + j)); }, here = DG && save.map === 'donjon' && m === MAPS.donjon;
  m.lamps = []; if (here) { ban(...DG.stairs); ban(...DG.start); for (const c of DG.chests) ban(c.x, c.y, 0); for (const f of DG.fakes || []) ban(f[0], f[1]); }
  for (const d of Object.keys(m.doors)) ban(...d.split(',').map(Number)); for (const s of Object.keys(m.signs || {})) ban(...s.split(',').map(Number), 0); for (const n of NPCS[save.map] || []) ban(n.x, n.y, 0);
  let dad = here && DG.fl % 10 ? 1 : 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const ch = at(x, y), h = hsh(x * 3 + 11, y * 5 + 7) % 997 / 997, h2 = hsh(x * 7 + 3, y * 11 + 1) % 991, edge = !isOpen(at(x, y - 1)) || !isOpen(at(x - 1, y)) || !isOpen(at(x + 1, y));
    if (isOpen(ch) && ch !== '~' && B.lamp && !isOpen(at(x, y - 1)) && !no.has(x + ',' + y) && h2 / 991 < B.lamp[1] * 2) m.lamps.push({ x: x * 16 + 8, y: y * 16 + 3, r: B.lamp[2], c: B.lamp[0], k: B.mat === 'pave' ? 'lanterne' : 'lueur', s: h2 });
    if (ch !== '.' || no.has(x + ',' + y) || m.block.has(x + ',' + y)) continue;
    if (dad && edge && h < .3 && h2 % 7 === 0) { dad = 0; out.push(['pere' + (1 + DG.fl % 3), x * 16 + 4, y * 16 + 5]); if (DG.fl % 3 === 0) m.lamps.push({ x: x * 16 + 7, y: y * 16 + 8, r: 1.2, c: '255,180,90', s: h2 }); continue; }
    if (h < B.dens * (edge ? 1.7 : .55)) { const k = B.deco[h2 % B.deco.length], w = DSPR[k][0].length, X = x * 16 + h2 % Math.max(1, 15 - w), Y = y * 16 + 1 + (h2 >> 3) % Math.max(1, 14 - DSPR[k].length); out.push([k, X, Y]); if (DLIGHT[k]) m.lamps.push({ x: X + w / 2, y: Y + 3, r: DLIGHT[k][1], c: DLIGHT[k][0], s: h2 }); }
  }
  for (const b of m.objs) if (b.k.startsWith('cabin') && b.door) m.lamps.push({ x: (b.x + b.door[0]) * 16 + 8, y: (b.y + b.door[1]) * 16 - 2, r: 2.4, c: '255,186,96', s: b.x * 31, k: 'porte' });
  for (const b of m.objs) if (b.k === 'vo_fer' || b.k === 'vb_lanterne') m.lamps.push({ x: b.x * 16 + b.w * 8, y: b.y * 16 + (b.k === 'vo_fer' ? 11 : 18), r: b.k === 'vo_fer' ? 2.6 : 3.6, c: b.k === 'vo_fer' ? '255,186,96' : '120,240,190', s: b.x * 17 + b.y, k: 'reverbere' });
  return out;
}
// distance au sol praticable : sert au vide autour des îles et à l'ombre des bois profonds
function depthMap(m) {
  const w = m.w + GM * 2, h = m.h + GM * 2, d = new Uint8Array(w * h).fill(99), q = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (isOpen(m.rows[y][x])) { const i = (y + GM) * w + x + GM; d[i] = 0; q.push(i); }
  for (let a = 0; a < q.length; a++) { const i = q[a], x = i % w, y = i / w | 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const X = x + k, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const n = Y * w + X; if (d[n] === 99) { d[n] = d[i] + 1; q.push(n); } } }
  return { d, w, h };
}
const isVoid = (m, x, y) => { const D = m.dep; return !D || x < -GM || y < -GM || x >= m.w + GM || y >= m.h + GM || D.d[(y + GM) * D.w + x + GM] > 1; };
function carveVoid(m, x) {
  for (let y = -GM; y < m.h + GM; y++) for (let X = -GM; X < m.w + GM; X++) if (isVoid(m, X, y)) x.clearRect((X + GM) * 16, (y + GM) * 16, 16, 16);
  // coin extérieur d'une île : arrondi, il dépassait en carré derrière l'arbre
  const op = (a, b) => isOpen(m.rows[b]?.[a]), coins = new Set();
  for (let y = -1; y <= m.h; y++) for (let X = -1; X <= m.w; X++) { if (isVoid(m, X, y) || op(X, y) || op(X - 1, y) || op(X + 1, y) || op(X, y - 1) || op(X, y + 1)) continue;
    const D = [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([a, b]) => op(X + a, y + b)); if (!D.length) continue; coins.add(X + ',' + y);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (D.every(([a, b]) => Math.hypot(a < 0 ? i : 15 - i, b < 0 ? j : 15 - j) > 7 + nAt(N4, X * 16 + i, y * 16 + j) * 4)) x.clearRect((X + GM) * 16 + i, (y + GM) * 16 + j, 1, 1); }
  // falaise sous le bord des îles
  for (let y = -GM; y < m.h + GM - 1; y++) for (let X = -GM; X < m.w + GM; X++) if (!isVoid(m, X, y) && isVoid(m, X, y + 1) && !coins.has(X + ',' + y)) for (let i = 0; i < 16; i++) { const wx = X * 16 + i, n = nAt(N8, wx, y * 5), l = 12 + n * 17 | 0, px = (X + GM) * 16 + i, py = (y + GM + 1) * 16; for (let j = 0; j < l; j += 2) { const k = (nAt(N4, wx, j * 3 + y * 9) * 24 - j * 1.6 | 0); x.fillStyle = `rgba(${72 + k},${60 + k},${84 + k},${1 - Math.max(0, j - l * .6) / l})`; x.fillRect(px, py + j, 1, 2); } }
}

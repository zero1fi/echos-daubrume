// Échos d'Aubrume : les murs de la Tour. Chaque lieu a sa matière (cristaux, colonnes, rayonnages, façades…), dessinée ici au pixel.
// Une forme = 32 × 48 dans la planche `tiles/murs`, trois variantes par sorte. Ombres, reflets et cartes lisent `OBJ`, comme pour les arbres.
const MURK = ['cristal', 'glace', 'verre', 'roche', 'ocre', 'os', 'basalte', 'fer', 'colonne', 'livres', 'facade', 'epave', 'corail', 'mort'], MURV = 3;
const MURRIG = ['fer', 'colonne', 'livres', 'facade']; // posés droits sur leur case : ni décalage au bord, ni buisson, ni balancement
const MURP = { // contour, sombre, moyen, clair, éclat
  cristal: ['#101a3c', '#24508c', '#3f8cc8', '#7cc8ee', '#e4faff'], glace: ['#1c3050', '#4c7ca4', '#86b4d0', '#c0e0ee', '#ffffff'], verre: ['#2a2420', '#7a6a3c', '#b49c58', '#dccc8c', '#fff8d8'],
  roche: ['#1a1a26', '#3c3e50', '#5c6074', '#848a9c', '#b4bac8'], ocre: ['#2c1614', '#6c3426', '#a05a38', '#c88a54', '#ecc088'], os: ['#2a241e', '#6c6250', '#9c907a', '#c8bca0', '#efe6cc'], basalte: ['#0e0c14', '#26222e', '#3c3644', '#58505e', '#7e7484'],
  fer: ['#14141c', '#343844', '#525a68', '#7a8494', '#b0bac6'], colonne: ['#2a2434', '#686278', '#9a94a8', '#c8c4d0', '#f2eef2'], livres: ['#1c100c', '#4a2c1c', '#6e4428', '#94623a', '#c08a54'], facade: ['#140e14', '#4a2c2c', '#7c4c40', '#a06a54', '#d8b490'],
  epave: ['#161014', '#40302a', '#624a3a', '#8a6c50', '#b4946c'], corail: ['#2c1428', '#8c3458', '#c85c74', '#ec9490', '#ffd4c0'], mort: ['#120e14', '#2e2628', '#4a3e3c', '#6c5c54', '#948274'],
};
{
  const C = mkCanvas(32 * MURV, 48 * MURK.length), X = C.getContext('2d', { willReadFrequently: true });
  const peint = (k, v) => {
    const R = rng(MURK.indexOf(k) * 31 + v * 7 + 5), A = MURP[k], T = new Array(32 * 48).fill(null), px = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && x < 32 && y >= 0 && y < 48) T[y * 32 + x] = c; }, lu = (x, y) => x < 0 || y < 0 || x > 31 || y > 47 ? null : T[y * 32 + x];
    const N = Array.from({ length: 400 }, () => R()), br = (x, y) => N[((x * 7 + y * 13) % 400 + 400) % 400], doux = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j; return (br(i, j) * (1 - u) + br(i + 1, j) * u) * (1 - w) + (br(i, j + 1) * (1 - u) + br(i + 1, j + 1) * u) * w; };
    const ton = (t, x, y) => A[1 + clamp(Math.floor(t * 4 + ((x + y) & 1 ? .22 : -.22)), 0, 3)], boite = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const cerne = (c = A[0]) => { const b = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 32; x++) if (lu(x, y) && (!lu(x - 1, y) || !lu(x + 1, y) || !lu(x, y - 1) || !lu(x, y + 1))) b.push([x, y]); for (const [x, y] of b) px(x, y, c); };
    const eclat = (bx, w, h, pen, bas = 46) => { for (let j = 0; j < h; j++) { const q = j / h, l = w * (q > .62 ? 1 - (q - .62) / .38 : .82 + q * .29), m = bx + pen * j; for (let i = Math.floor(m - l); i <= m + l; i++) { const s = i - m; px(i, bas - j, Math.abs(s) < .7 && q < .9 ? A[4] : s < 0 ? (br(j >> 2, i) > .8 ? A[4] : A[3]) : s > l * .55 ? A[1] : A[2]); } for (const i of [Math.floor(m - l), Math.floor(m + l)]) px(i, bas - j, A[0]); } };
    if (k === 'cristal' || k === 'glace' || k === 'verre') {
      const g = k === 'glace', L = [[16, 5.6, 40 - v * 3, (v - 1) * .1], [8, 4.6, 29 + v * 2, -.12], [24, 4.4, 32 - v * 4, .13], [12, 4, 21, -.05], [21, 4, 18 + v * 2, .06], [4, 3, 13, -.1], [28, 3, 12, .1]]; for (const [x, w, h, p] of L) eclat(x + R() * 2 - 1, w + (g ? 1.4 : 0), h - (g ? 5 : 0), p);
      if (g) for (let x = 2; x < 30; x++) for (let j = 0; j < 4 + Math.sin(x * .7 + v) * 2; j++) px(x, 46 - j, j > 3 ? '#ffffff' : '#d8ecf8');
    } else if (['roche', 'ocre', 'os', 'basalte'].includes(k)) {
      const cols = k === 'basalte' ? [[4, 5, 26], [10, 6, 36 - v * 3], [16, 6, 42 - v * 2], [22, 6, 33 + v * 3], [28, 4, 23]] : [[9, 9, 30 + v * 3], [21, 10, 38 - v * 4], [15, 12, 24], [5, 5, 14], [27, 5, 16]];
      for (const [cx, w, h] of cols) for (let i = Math.floor(cx - w); i <= cx + w; i++) { const s = (i - cx) / w, t = k === 'basalte' ? h - Math.abs(s) * 2 : h * Math.sqrt(Math.max(0, 1 - s * s * .92)) - doux(i * .5, cx) * 3; for (let j = 0; j < t; j++) { const y = 46 - j, strate = k === 'ocre' ? Math.sin((y + doux(i * .2, y * .1) * 6) * .9) * .16 : 0, fac = k === 'basalte' ? (s < -.4 ? .72 : s < .4 ? .42 : .14) : .5 - s * .42 + (doux(i * .28, y * .22) - .5) * .7; px(i, y, ton(clamp(fac + strate + (t - j < 3 ? .34 : 0) - (j < 5 ? .2 : 0), 0, .99), i, y)); } px(i, 46 - Math.floor(t), A[0]); }
      if (k === 'basalte') for (let n = 0, x = 8 + v * 5, y = 44; n < 26; n++) { px(x, y, n % 5 ? '#d8642c' : '#ffc06a'); y -= 1; x += R() < .5 ? 0 : R() < .5 ? 1 : -1; if (y < 18) break; }
      if (k === 'os') for (let n = 0; n < 4; n++) for (let i = 0; i < 15; i++) { const y = 18 + n * 6 + Math.round(Math.sin(i / 14 * 3.14) * -4); px(8 + i, y, A[4]); px(8 + i, y + 1, A[1]); }
    } else if (k === 'fer') {
      boite(7, 3 + v * 2, 18, 44 - v * 2, A[2]); for (let y = 3 + v * 2; y < 47; y++) { px(8, y, A[4]); px(9, y, A[3]); px(23, y, A[1]); px(22, y, A[1]); } for (let y = 10; y < 46; y += 11) { boite(7, y, 18, 1, A[0]); boite(7, y + 1, 18, 1, A[3]); for (const x of [10, 20]) { px(x, y - 3, A[4]); px(x, y - 2, A[0]); } }
      if (v === 0) { boite(13, 3, 5, 44, A[1]); boite(14, 3, 2, 44, A[4]); } if (v === 1) for (let i = 0; i < 14; i++) { px(9 + i, 14 + i * 2, A[4]); px(9 + i, 15 + i * 2, A[1]); px(22 - i, 14 + i * 2, A[3]); px(22 - i, 15 + i * 2, A[1]); } if (v === 2) { boite(12, 24, 8, 8, A[0]); boite(13, 25, 6, 6, '#e08a3c'); boite(14, 26, 3, 2, '#ffe0a0'); } for (let n = 0; n < 16; n++) px(8 + R() * 15, 34 + R() * 12, '#7a4a34'); cerne();
    } else if (k === 'colonne') {
      const h = [42, 31, 42][v]; for (let i = 0; i < 12; i++) { const t = 46 - h + (v === 1 ? doux(i * .5, 3) * 9 | 0 : 6), s = i / 11; for (let y = t; y < 42; y++) px(10 + i, y, i % 3 === 2 ? A[1] : ton(clamp(.86 - s * .7 + (doux(i * .3, y * .16) - .5) * .3, 0, .99), 0, 0)); }
      boite(8, 41, 16, 3, A[3]); boite(7, 44, 18, 3, A[2]); if (v !== 1) { boite(8, 6, 16, 3, A[4]); boite(9, 9, 14, 2, A[2]); boite(7, 4, 18, 2, A[3]); } if (v === 2) for (let n = 0, x = 11, y = 6; y < 44; n++) { px(x, y, n % 3 ? '#4c7a4c' : '#7cae64'); px(x + 1, y, '#345a3e'); y++; x = clamp(x + (R() < .6 ? 1 : -1), 9, 20); } cerne();
    } else if (k === 'livres') {
      boite(7, 4, 18, 43, A[2]); boite(9, 6, 14, 39, A[0]); const co = ['#8c3a34', '#3c6470', '#5c7048', '#a07c3c', '#6a4870', '#b4a484', '#44506c', '#7c5238'];
      for (let e = 0; e < 4; e++) { const b = 15 + e * 10; boite(8, b, 16, 1, A[3]); boite(8, b + 1, 16, 1, A[1]); for (let x = 9; x < 23;) { const w = 1 + (R() * 2.4 | 0), h = 5 + (R() * 4 | 0), c = co[R() * 8 | 0]; if (R() < .12) { x += 2; continue; } for (let i = 0; i < w && x + i < 23; i++) for (let j = 0; j < h; j++) px(x + i, b - 1 - j, c); if (w > 1) px(x, b - h + 2, '#e8cc84'); x += w; if (w > 1 && x < 23) { for (let j = 0; j < h; j++) px(x - 1, b - 1 - j, A[0]); } } }
      boite(7, 4, 18, 2, A[3]); boite(7, 3, 18, 1, A[4]); if (v === 1) { boite(12, 0, 7, 3, '#b4a484'); boite(12, 1, 7, 1, '#8c3a34'); } if (v === 2) { boite(14, 0, 2, 3, '#f4e8c8'); px(14, 0, '#ffd070'); } cerne();
    } else if (k === 'facade') {
      for (let y = 11; y < 47; y++) for (let x = 7; x < 25; x++) { const r = y / 4 | 0, j = y % 4 === 0 || (x + (r & 1) * 3) % 6 === 0; px(x, y, j ? A[1] : br(r, (x + (r & 1) * 3) / 6 | 0) > .75 ? A[3] : A[2]); }
      for (let y = 2; y < 12; y++) boite(7, y, 18, 1, y % 3 ? ['#4a3a5c', '#5c4048', '#3a4c60'][v] : '#1e1828'); boite(6, 11, 20, 1, A[4]); const lit = v !== 1, f = (x, y) => { boite(x - 1, y - 1, 7, 9, A[0]); boite(x, y, 5, 7, lit ? '#e0a450' : '#2c3448'); boite(x + 2, y, 1, 7, A[0]); boite(x, y + 3, 5, 1, A[0]); if (lit) px(x, y, '#ffe4a4'); else px(x + 1, y + 1, '#6c7c98'); boite(x - 1, y + 8, 7, 1, A[4]); };
      if (v === 2) f(13, 17); else { f(9, 16); f(18, 16); } if (v === 1) { boite(12, 32, 8, 15, A[0]); boite(13, 33, 6, 14, '#5a3c30'); px(17, 40, '#e8cc84'); } else f(13, 32); if (v === 0) { boite(19, 0, 4, 5, A[2]); boite(18, 0, 6, 1, A[4]); } cerne();
    } else if (k === 'epave') {
      for (const [bx, h, pen, w] of [[4, 22, -.06, 5], [10, 35 - v * 4, .05, 6], [17, 28 + v * 5, -.04, 6], [24, 32 - v * 2, .08, 6], [28, 18, 0, 4]]) for (let j = 0; j < h; j++) { const x0 = Math.round(bx - w / 2 + pen * j), y = 46 - j; for (let i = 0; i < w; i++) { if (j > h - 4 && br(i, bx) > .5) continue; px(x0 + i, y, i === 0 || i === w - 1 ? A[0] : i === 1 ? A[4] : br(i, j >> 2) > .7 ? A[1] : i < 3 ? A[3] : A[2]); } if (j === 8 || j === h - 8) px(x0 + 2, y, '#c8ccd8'); }
      for (let x = 2; x < 30; x++) { const y = 28 + Math.round(Math.sin(x * .3 + v) * 2); px(x, y, '#d8c090'); px(x, y + 1, '#7a6040'); } for (let n = 0; n < 18; n++) px(3 + R() * 26, 38 + R() * 8, '#4c7a68');
    } else { // corail et arbre mort : des branches qui se divisent
      const mo = k === 'mort', A2 = v === 1 && !mo ? ['#2c1810', '#9c5428', '#d88c44', '#f4bc74', '#ffe8b8'] : v === 2 && !mo ? ['#102430', '#28687c', '#4ca4a8', '#8cd4c4', '#dcf8e4'] : A, br2 = (x, y, a, l, w) => {
        for (let i = 0; i < l; i++) { const W = Math.max(1, w * (1 - i / l * .35)); for (let q = -W / 2; q < W / 2; q++) px(x + q, y, q < -W / 6 ? A2[3] : q < W / 5 ? A2[2] : A2[1]); if (!mo && i % 3 === 0) px(x, y, A2[4]); x += Math.cos(a); y += Math.sin(a); a += (R() - .5) * (mo ? .3 : .16); }
        if (w > 1.3 && l > 3) { const n = mo ? 2 : 3; for (let i = 0; i < n; i++) br2(x, y, a + (i - (n - 1) / 2) * (mo ? .95 : .62) + (R() - .5) * .3, l * (.62 + R() * .2), w * .64); } };
      if (mo) { br2(16, 46, -1.57 + (v - 1) * .12, 15, 6.5); br2(15, 34, -2.6, 9, 3); br2(17, 31, -.5, 9, 3); } else { br2(16, 46, -1.57, 12, 6); br2(8, 46, -1.9, 10, 4.6); br2(24, 46, -1.2, 10, 4.6); } cerne(A2[0]); boite(mo ? 11 : 6, 45, mo ? 10 : 20, 2, A2[0]);
    }
    for (let i = 0; i < T.length; i++) if (T[i]) { X.fillStyle = T[i]; X.fillRect(v * 32 + i % 32, MURK.indexOf(k) * 48 + (i / 32 | 0), 1, 1); }
  };
  for (const [j, k] of MURK.entries()) for (let v = 0; v < MURV; v++) { peint(k, v); OBJ['mur_' + k + v] = ['murs', v * 32, j * 48, 32, 48, ...(MURRIG.includes(k) ? [1] : [])]; }
  IMG['tiles/murs'] = C;
}
// étage par étage : les lieux absents gardent leurs arbres
const mu = (...l) => l.flatMap(k => OBJ[k] ? [k] : Array.from({ length: MURV }, (_, v) => 'mur_' + k + v));
const MURL = {
  8: mu('mort'), 9: mu('mort', 'pineD'), 15: mu('mort', 'roche'), 16: mu('mort', 'pineD'), 19: mu('mort'), 20: mu('roche'), 21: mu('os', 'roche'), 22: mu('cristal', 'roche'), 23: mu('glace'), 24: mu('cristal'), 25: mu('fer'), 26: mu('fer'), 27: mu('verre'), 28: mu('roche'), 29: mu('colonne'), 30: mu('roche', 'colonne'),
  31: mu('roche', 'pine'), 32: mu('ocre'), 33: mu('ocre'), 37: mu('colonne'), 38: mu('corail', 'roche'), 39: mu('roche'), 40: mu('colonne'), 41: mu('mort', 'tree'), 42: mu('mort'), 44: mu('glace', 'basalte'), 45: mu('glace', 'pineD'), 46: mu('mort'), 47: mu('basalte'), 48: mu('mort', 'roche'), 49: mu('mort'), 50: mu('colonne'),
  51: mu('colonne'), 52: mu('colonne'), 54: mu('livres'), 55: mu('fer'), 56: mu('verre', 'cristal'), 57: mu('facade'), 58: mu('fer', 'colonne'), 59: mu('cristal', 'roche'), 60: mu('colonne'), 61: mu('roche', 'corail'), 62: mu('colonne', 'corail'), 63: mu('epave'), 64: mu('epave', 'roche'), 65: mu('corail'), 66: mu('epave'), 67: mu('corail', 'roche'), 69: mu('epave', 'os'), 70: mu('corail'),
  71: mu('basalte'), 72: mu('verre'), 73: mu('roche'), 74: mu('basalte'), 75: mu('roche', 'ocre'), 76: mu('mort'), 77: mu('basalte', 'mort'), 79: mu('roche'), 80: mu('basalte', 'roche'), 81: mu('facade'), 82: mu('facade', 'epave'), 83: mu('facade', 'livres'), 84: mu('facade'), 85: mu('colonne', 'facade'), 86: mu('livres'), 89: mu('facade', 'colonne'),
};
for (const [fl, l] of Object.entries(MURL)) if (THEMES[fl]) THEMES[fl].trees = l;

// ---------- sols et ambiances propres à quelques lieux que leur monde rendait méconnaissables
MATS.glace = (X, Y, n, d, o) => { const a = Math.abs(nAt(N32, X, Y) - .5 + (nAt(N8, X, Y) - .5) * .16), h = nAt(N16, X + 40, Y + 12); o[0] = 118; o[1] = 156; o[2] = 190; o[3] = .86; o[5] = a < .012 ? .56 : a < .028 ? 1.26 : h > .66 ? 1.16 : h < .3 ? .86 : 1; };
MATS.parquet = (X, Y, n, d, o) => { const r = Math.floor(Y / 6), c = Math.floor((X + r * 11) / 26), ly = Y - r * 6, lx = X + r * 11 - c * 26, h = (hsh(c, r + 9) % 8) / 8; o[0] = 128; o[1] = 88; o[2] = 62; o[3] = .84; o[5] = ly === 0 ? .56 : lx === 0 ? .66 : ly === 1 ? 1.12 : .84 + h * .26 + (nAt(N4, X >> 2, Y) - .5) * .1; };
MATS.fonte = (X, Y, n, d, o) => { const lx = ((X % 32) + 32) % 32, ly = ((Y % 32) + 32) % 32, r = nAt(N16, X, Y), riv = (lx === 3 || lx === 28) && (ly === 3 || ly === 28); o[0] = 96 + (r > .66 ? 34 : 0); o[1] = 94; o[2] = 104 - (r > .66 ? 26 : 0); o[3] = .88; o[5] = lx === 0 || ly === 0 ? .5 : lx === 1 || ly === 1 ? 1.18 : riv ? 1.4 : .82 + n * .3; };
Object.assign(SOLLIEU, { fonte: 'pierre', glace: 'glace', parquet: 'pont' });
const LIEUB = {
  25: { mat: 'fonte', deco: ['caillou', 'planche'] }, 26: { mat: 'fonte', lamp: ['255,140,60', .12, 2.8], amb: [.98, .78, .7], wash: ['255,120,50', .06], fog: ['190,120,90', .16], deep: '18,8,8', deco: ['caillou', 'os'] }, 55: { mat: 'fonte' }, 58: { mat: 'fonte' },
  33: { mat: 'sable', teinte: [1.3, .98, .62], amb: [1.04, .9, .72], wash: ['255,190,90', .1], deco: ['caillou', 'os', 'ruine'] },
  44: { mat: 'glace', fond: 'gouffre', amb: [.58, .7, .92], wash: ['90,130,190', .08], fog: ['150,180,215', .34], vig: ['4,10,28', .8], deep: '6,12,28', lamp: ['140,200,255', .05, 2.2], fg: 'stal', deco: ['caillou', 'cristal', 'os'], sans: ['corrupt', 'wisp'], sheen: .3 },
  45: { mat: 'glace', fond: 'gouffre', amb: [.72, .82, .98], wash: ['120,160,210', .06], fog: ['190,210,235', .44], vig: ['8,16,34', .7], deep: '10,18,36', lamp: null, fg: 'stal', deco: ['caillou', 'os'], sans: ['corrupt', 'wisp'], sheen: .2 },
  54: { mat: 'parquet', deco: ['livre', 'livre', 'livre', 'plume'], dens: .22, amb: [.86, .74, .8], wash: ['255,190,120', .07], lamp: ['255,196,110', .12, 2.8], sheen: .06 },
  72: { mat: 'sable', teinte: [1.22, 1.04, .74], fond: 'ciel', amb: [1, .93, .8], wash: ['255,214,140', .08], fog: ['255,226,170', .2], vig: ['50,30,14', .5], deep: '60,44,30', lamp: ['255,232,170', .04, 2.2], deco: ['cristal', 'caillou', 'os'], rays: ['255,236,180', .16], sans: ['ash'], sheen: .22 },
  85: { mat: 'parquet', sheen: .1 }, 86: { mat: 'parquet', deco: ['livre', 'livre', 'plume', 'planche'], dens: .2, lamp: ['255,196,110', .12, 2.8], sheen: .06 }, 87: { mat: 'herbe', sheen: 0 },
};
const _biomeMur = biomeNow; biomeNow = function () {
  const B = _biomeMur(), F = B && !B.lieu && DG && save.map === 'donjon' && LIEUB[DG.fl]; if (!B || B.lieu) return B; B.lieu = 1; if (!F) return B;
  const { sans, ...v } = F; Object.assign(B, { teinte: v.mat ? [1, 1, 1] : null }, v, { amb: [...(v.amb || B.amb)] }); if (sans) B.wx = B.wx.filter(a => !sans.includes(a[0])); return B;
};
// ---------- salles moins carrées : on bouche des coins. Un coin n'est bouché que si ses deux voisins restent reliés par la diagonale, et si rien n'est posé tout près
function mursCoins(f, fl, seed) {
  const G = f.rows.map(r => [...r]), W = G[0].length, H = G.length, pris = new Set(), note = (x, y) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) pris.add((x + a) + ',' + (y + b)); }, vus = new Set();
  const lis = (o, n) => { if (o == null || n > 5) return; if (typeof o === 'string') { const q = /^(\d+),(\d+)$/.exec(o); if (q) note(+q[1], +q[2]); return; } if (typeof o !== 'object' || vus.has(o)) return; vus.add(o); if (o instanceof Set || o instanceof Map) { for (const k of o.keys()) lis(k, n + 1); return; }
    if (Number.isFinite(o.x) && Number.isFinite(o.y)) for (let b = 0; b < (o.h || 1); b++) for (let a = 0; a < (o.w || 1); a++) note(o.x + a, o.y + b); if (Array.isArray(o) && o.length >= 2 && Number.isInteger(o[0]) && Number.isInteger(o[1])) note(o[0], o[1]); for (const k of Object.keys(o)) { lis(k, n + 1); lis(o[k], n + 1); } };
  for (const k of Object.keys(f)) if (k !== 'rows') lis(f[k], 0);
  if (save?.map === 'donjon' && save.dun?.fl === fl && !save.dun.co) note(save.x, save.y); // partie rouverte en plein étage : jamais un mur sous les pieds
  const lib = (x, y) => G[y]?.[x] === '.', plein = (x, y) => (G[y]?.[x] ?? 'T') === 'T';
  for (let t = 0; t < 2; t++) { const L = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (lib(x, y) && !pris.has(x + ',' + y)) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    if (!plein(x - a, y) || !plein(x, y - b) || !lib(x + a, y) || !lib(x, y + b) || !lib(x + a, y + b) || !lib(x + 2 * a, y) || !lib(x, y + 2 * b) || !lib(x + 2 * a, y + b) || !lib(x + a, y + 2 * b)) continue;
    if (hsh(x + seed % 997, y + fl * 7 + t) % 100 < (t ? 55 : 80)) L.push([x, y]); break; } for (const [x, y] of L) G[y][x] = 'T'; }
  f.rows = G.map(r => r.join('')); return f;
}
const _genMur = genFloor; genFloor = (fl, seed) => { const f = _genMur(fl, seed); return !f?.rows || fl % 10 === 0 ? f : mursCoins(f, fl, seed >>> 0); };

// Échos d'Aubrume : les cartes (portail, repos, gardien, boutique...). Une illustration par situation, peinte en code, au-dessus des boutons.
// L'étage en cours donne le ciel, le sol, les arbres, la météo et la pierre : aucun portail ne ressemble à un autre.
// Ajouter une carte : une ligne dans CARTES et, si besoin, une peinture dans PEINT (les deux dans cartes-scenes.js).

// ---------- outils de dessin
const CT = { H: 104 };
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), xh = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mxh = (a, b, k) => { const p = hx(a), q = hx(b); return xh(p.map((v, i) => v + (q[i] - v) * k)); };
const rc = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const tr = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
// dégradé tramé : des bandes de couleur fondues point par point, jamais un dégradé lisse
function ctTrame(c, x0, y0, w, h, cols) {
  const m = mkCanvas(w, h), q = m.getContext('2d'), d = q.createImageData(w, h), C = cols.map(hx), n = C.length - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = C[Math.max(0, Math.min(n, Math.round(y / h * n + tr(x, y) * .8)))], i = (y * w + x) * 4;
    d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255;
  }
  q.putImageData(d, 0, 0); c.drawImage(m, Math.round(x0), Math.round(y0));
}
// lueur en anneaux tramés, posée en lumière
const LUEUR = {};
function ctLueur(col, r, ry = r) {
  const k = col + r + '/' + ry; if (LUEUR[k]) return LUEUR[k];
  const m = mkCanvas(r * 2, ry * 2), q = m.getContext('2d'), d = q.createImageData(r * 2, ry * 2), C = hx(col);
  for (let y = 0; y < ry * 2; y++) for (let x = 0; x < r * 2; x++) {
    const e = 1 - Math.hypot((x - r + .5) / r, (y - ry + .5) / ry); if (e <= 0) continue;
    const i = (y * r * 2 + x) * 4; d.data[i] = C[0]; d.data[i + 1] = C[1]; d.data[i + 2] = C[2]; d.data[i + 3] = Math.max(0, Math.floor(e * e * 6 + tr(x, y) * .9 + .3)) / 6 * 150;
  }
  q.putImageData(d, 0, 0); return LUEUR[k] = m;
}
const ctBruit = (x, s) => nAt(N32, Math.round(x) + s * 37, s * 53) * .6 + nAt(N8, Math.round(x) + s * 11, s * 29) * .4;
function ctColline(c, W, y, amp, s, col, bas = 104) { c.fillStyle = col; for (let x = 0; x < W; x++) { const h = Math.round(y - ctBruit(x, s) * amp); c.fillRect(x, h, 1, bas - h); } }
function ctSapin(c, x, y, h, col, haut) {
  const w = h * .42;
  for (let i = 0; i < h; i++) { const e = Math.max(1, Math.round(w * i / h * (.62 + .38 * ((i % 6) / 5)))); rc(c, x - e / 2, y - h + i, e, 1, haut && i < h * .75 && i % 6 < 2 ? haut : col); }
  rc(c, x - 1, y - 2, 2, 4, col);
}
function ctRond(c, x, y, h, col, haut) {
  const r = h * .36; for (let j = -r; j <= r; j++) { const e = Math.sqrt(1 - (j / r) ** 2) * r * 1.1 + Math.sin(j * 2 + x); rc(c, x - e, y - h + r + j, e * 2, 1, haut && j < -r * .35 ? haut : col); }
  rc(c, x - 1, y - h + r, 3, h - r, col);
}
function ctEllipse(c, x, y, rx, ry, col) { c.fillStyle = col; for (let j = -ry; j <= ry; j++) { const e = Math.round(Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2)) * rx); if (e > 0) c.fillRect(Math.round(x - e), Math.round(y + j), e * 2, 1); } }
function ctCristal(c, x, y, h, cols, pen = 0) {
  const w = Math.max(3, h * .32);
  for (let i = 0; i < h; i++) {
    const k = i / h, e = k < .28 ? w * k / .28 : w * (1 - (k - .28) * .35), X = x + pen * (1 - k) * h * .5, Y = y - h + i;
    rc(c, X - e / 2, Y, e / 2 + 1, 1, cols[2]); rc(c, X, Y, e / 2, 1, cols[1]); rc(c, X - e / 2, Y, 1, 1, cols[3]); rc(c, X + e / 2 - 1, Y, 1, 1, cols[0]);
  }
}
// pierre taillée : blocs décalés, arête claire en haut à gauche, joints sombres
function ctPierre(c, x, y, w, h, st, s = 1, lw = 11, lh = 6) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const l = Math.floor(j / lh), u = i + (l & 1) * (lw >> 1), a = u % lw, b = j % lh, t = hsh(Math.floor(u / lw) + s * 7, l + s) % 10;
    rc(c, x + i, y + j, 1, 1, a === 0 || b === 0 ? st[0] : a === 1 || b === 1 ? (t > 3 ? st[3] : st[2]) : t < 3 || (t > 8 && (i + j) % 3 === 0) ? st[1] : st[2]);
  }
}
function ctCorde(c, x0, y0, x1, y1, f, col) {
  const n = Math.abs(x1 - x0) + 1, P = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * f];
  for (let i = 0; i <= n; i++) rc(c, ...P(i / n), 1, 1, col); return P;
}
const ctTeinte = (c, w, h, col, a) => { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
const ARB = {};
function ctArbre(k, f, snow) { // l'arbre de l'étage, avec sa teinte ; neige posée sur les branches quand il gèle
  const key = k + f + (snow ? 1 : 0), o = OBJ[k], im = IMG['tiles/nature']; if (ARB[key]) return ARB[key]; if (!im?.width) return mkCanvas(32, 48);
  const m = mkCanvas(32, 48), q = m.getContext('2d', { willReadFrequently: true }); q.filter = f || 'none'; q.drawImage(im, o[1], o[2], 32, 48, 0, 0, 32, 48); q.filter = 'none';
  if (snow) {
    const d = q.getImageData(0, 0, 32, 48), p = d.data, plein = p.slice();
    for (let y = 1; y < 40; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; if (plein[i + 3] > 200 && (plein[i - 125] < 60 || (nAt(N4, x * 3, y * 5) > .6 && x < 20))) { p[i] = 236; p[i + 1] = 245; p[i + 2] = 255; } }
    q.putImageData(d, 0, 0);
  }
  return ARB[key] = m;
}

// ---------- ce que l'étage donne : ciel, pierre, météo, objets
const CPIERRE = {
  1: ['#33403c', '#55665a', '#7c8f78', '#a9b998'], 2: ['#1f2e33', '#374c4c', '#546f66', '#80a08a'], 3: ['#232844', '#3b456e', '#5f70a4', '#9db2e0'], 4: ['#66564e', '#98846e', '#c8b492', '#eee0c0'], 5: ['#1e0f2a', '#3a1f4c', '#613878', '#9a64b8'],
  6: ['#302f54', '#525188', '#8281bc', '#bdbcea'], 7: ['#1f3a54', '#39617c', '#6593a6', '#a9cfd2'], 8: ['#261a1c', '#443032', '#6c4c49', '#a87c6e'], 9: ['#1c1f38', '#333858', '#545b86', '#8c94bc'], 10: ['#7a6074', '#ab8d9a', '#dcc2c2', '#fbeee2'],
};
const CCIEL = {
  1: ['#2b5560', '#4b8578', '#94bd8a', '#eae0a4'], 2: ['#10282e', '#22444a', '#436a68', '#8aac96'], 3: ['#070a1c', '#101737', '#1d2a5a', '#33488a'], 4: ['#4a6aa4', '#86a4cc', '#dcc6b4', '#ffe2a8'], 5: ['#12031e', '#2c0c42', '#571c72', '#9238a4'],
  6: ['#17143e', '#2e2a68', '#5d559e', '#a89cdc'], 7: ['#1b3450', '#33587a', '#6487a0', '#b0c6c8'], 8: ['#210c12', '#4a1a1c', '#8c3426', '#e07a3a'], 9: ['#0a0c24', '#171b42', '#2b315e', '#4d4f80'], 10: ['#8c6a9a', '#d08ea0', '#f8bc9c', '#ffeab8'],
  snow: ['#3a5584', '#6a8eb8', '#a8c8de', '#e8f2f4'], autumn: ['#5a3340', '#a85a3e', '#e2964c', '#f8d48c'], ash: ['#231f22', '#473c3c', '#7d6054', '#c88a5c'], wisps: ['#150f30', '#30205a', '#5a3c86', '#a07ebc'], redmoon: ['#14040c', '#3a0c1a', '#7c2230', '#c4503c'],
  blood: ['#180408', '#400a12', '#7e1a20', '#b83c30'], mist: ['#120a26', '#281a48', '#4c3878', '#8674b0'], embers: ['#1e080a', '#541610', '#a83a18', '#f49a3c'], storm: ['#0c1024', '#1e2644', '#3a4670', '#7c84a4'], eclipse: ['#040408', '#12121e', '#2c2a3e', '#6e6478'],
  stars: ['#080a22', '#151a42', '#2c3070', '#5e5aa0'], bluefire: ['#080c18', '#121e34', '#1e3c5c', '#3c7c94'], onefly: ['#c8ccd8', '#dde0e8', '#eef0f4', '#ffffff'], lanterns: ['#140e2e', '#2e1c4c', '#5c3458', '#b4684c'],
};
// ce qui borde le chemin à cet étage, quand les arbres ne suffisent pas
const CBORD = {
  'Cimetière des Échos': 'tombes', 'Bibliothèque des Noms': 'livres', "Archives d'Aubrume": 'livres', 'Phare Éteint': 'phare', 'Port des Disparus': 'mats', 'Épaves Chantantes': 'mats', 'Horloge Brisée': 'horloge', 'Salle des Portes': 'portes', 'Couloir des Reflets': 'miroirs',
  'Hôpital des Échos': 'lits', 'Théâtre des Derniers Jours': 'rideaux', 'Tourbière des Cloches': 'cloches', 'Tour des Veilleurs': 'cloches', 'École des Lanternes': 'guirlande', 'Vallée des Lanternes': 'guirlande', 'Marché des Ombres': 'etals',
  'Forêt de Cristal': 'cristaux', "Mines d'Opale": 'cristaux', 'Galeries de Verre': 'cristaux', 'Glacier Chantant': 'cristaux', 'Banquise Noire': 'cristaux', 'Désert de Verre': 'cristaux', 'Plaines de Foudre': 'foudre', 'Orage Éternel': 'foudre', 'Forêt Foudroyée': 'foudre',
  'Serres Pourpres': 'serre', 'Serres Vénéneuses': 'serre', 'Halles de Fer': 'fer', 'Forge Endormie': 'fer', "Porte d'Aldric": 'bois', "Maison d'Aldric": 'maison', 'Faubourgs Abandonnés': 'maison',
};
// une phrase par temps qu'il fait, sinon par monde
const CLIGNE = {
  snow: "Le givre craque sous tes pas. Autour de l'arche, la neige ne tient pas.", autumn: "Des feuilles mortes tournent devant l'arche. Aucune ne passe au travers.", ash: "La cendre recouvre tout, sauf les marches. Quelqu'un est passé.", wisps: "Les feux follets s'écartent de ta lanterne et reviennent derrière toi.",
  redmoon: 'La lune fait rougir la pierre. Le portail, lui, reste violet.', blood: "Il pleut rouge. L'eau qui coule de l'arche est claire.", embers: "Il fait trop chaud. De l'air frais sort du portail.", storm: "Tes cheveux se dressent. La foudre tombe toujours à côté.", eclipse: "Tu cherches ton ombre par terre et tu ne la trouves pas. Le portail est juste devant.",
  bluefire: 'Des flammes bleues brûlent sans rien chauffer.', lanterns: "Quelqu'un a allumé les lanternes. Elles mènent toutes ici.", onefly: "Une luciole est posée sur l'arche. Elle s'envole quand tu arrives et se repose un peu plus loin.",
  1: "Les lucioles tournent autour de l'arche. Elles n'entrent jamais.", 2: "L'eau monte jusqu'à la première marche. Ça sent la vase et le fer.", 3: 'Les cristaux vibrent tout bas, au même rythme que le portail.', 4: "Le vent pousse dans ton dos. Derrière toi, il n'y a plus de sol.", 5: 'Les murs sont chauds et un peu mous. Quand tu retires ta main, la marque reste.',
  6: "Les cailloux montent au lieu de tomber. L'arche tient droite, c'est déjà ça.", 7: 'La marée a laissé des coquillages sur les marches.', 8: 'Le sol est fendu. Le portail tient les deux bords ensemble.', 9: 'La pluie coule sur les pavés. Personne aux fenêtres.', 10: "Ça sent le pain et les fleurs coupées, comme la cuisine d'Ysolde le dimanche.",
};
const CGLOW = { feu: '#ff8a3c', glace: '#7cdcff', foudre: '#ffe260', eau: '#58b0ff', plante: '#9ae870', astral: '#c08cff' };
function ctLieu(fl) { // étage : tout ce qu'il faut pour le peindre, sans toucher au moteur de lumière du jeu
  const w = worldOf(fl).n, th = THEMES[fl] || THEMES[1], bi = BIOMES[w], snow = th.fx === 'snow', tint = (l, a) => th.tint ? l.map(v => mxh(v, th.tint[0], a)) : l;
  const ciel = tint(th.fx === 'mist' && w === 9 ? CCIEL.mist : CCIEL[th.fx] || CCIEL[w], Math.min(.4, (th.tint?.[1] || 0) * .8)), wx = [], add = k => { for (const a of FLOORFX[k]?.wx || []) wx.push([...a]); };
  add(th.fx); if (th.fx2 && !snow) add(th.fx2);
  if (th.fx !== 'onefly') for (const [n, q] of bi.wx) if (!wx.some(a => a[0] === n) && !(snow && n !== 'mote')) wx.push([n, q * .6]);
  return {
    fl, w, th, bi, snow, ciel, wx, mat: bi.mat, pier: tint(snow && w === 1 ? ['#3c4d66', '#667e9a', '#9ab4c8', '#dcecf4'] : CPIERRE[w], Math.min(.22, (th.tint?.[1] || 0) * .5)),
    fog: snow ? '#e2edf8' : xh(bi.fog[0].split(',').map(Number)), deep: snow ? '#22365a' : xh(bi.deep.split(',').map(Number)), arbres: (th.trees || TREES).filter(k => OBJ[k]), filtre: th.filter || 'none', glow: CGLOW[th.types?.[0]] || '#ff9a48',
    bord: CBORD[th.name] || { 3: 'rocs', 5: 'chair', 6: 'dalles', 7: 'rochers', 8: 'basalte', 9: 'maison' }[w] || 'arbres', ligne: CLIGNE[th.fx] || CLIGNE[w],
  };
}

// ---------- météo : [nombre, couleurs, vitesse x, vitesse y, taille, balancement, clignote, opacité]
const CMETEO = {
  flies: [18, ['#dcfff7', '#7fe7d2', '#f6e6a0'], .06, -.05, 1, 12, 1], turq: [14, ['#dcfff7', '#7fe7d2'], .04, -.12, 1, 10, 1], pollen: [16, ['#f8f0c0', '#e6dc9a'], .12, -.03, 1, 8, 0, .6], leaf: [9, ['#6fae5a', '#a8c45c'], .35, .22, 2, 14], autumn: [18, ['#e07a30', '#f0b040', '#b84a28'], .3, .26, 2, 14],
  snow: [60, ['#ffffff', '#dcecff'], -.12, .3, 1, 8], ash: [34, ['#c8bcb4', '#8c807c'], .14, .18, 1, 10, 0, .8], ember: [22, ['#ffd27a', '#ff8a3c'], .08, -.38, 1, 8, 1], bubble: [14, ['#c4f0f4', '#8cc8d0'], 0, -.18, 2, 5, 0, .6], wisp: [7, ['#b8f0ff', '#c8a8ff'], .1, -.06, 2, 18, 1],
  mote: [18, ['#b4c4f4', '#e8ecff'], .04, -.05, 1, 8, 1], spark: [14, ['#e8faff', '#8ee0ff'], 0, .04, 1, 3, 1], corrupt: [20, ['#e070ff', '#8a30b8'], .05, -.2, 1, 10, 1], up: [16, ['#d0c8ff', '#9a90e0'], 0, -.22, 1, 4, 1], upstone: [8, ['#8480b4', '#5c5890'], 0, -.14, 3, 3],
  petal: [14, ['#ffd0dc', '#f6a0bc'], .26, .2, 2, 14], star: [22, ['#ffffff', '#c4c0ff'], 0, 0, 1, 0, 1], leafup: [10, ['#6fae9a', '#4f8a7c'], .1, -.24, 2, 12], lantern: [5, ['#ffcf7a', '#ff9a48'], .06, -.08, 3, 8, 1], bluefire: [12, ['#a8f4ff', '#40a8e0'], .03, -.2, 1, 6, 1],
  onefly: [1, ['#ffffff'], .02, -.01, 2, 30, 1], confetti: [26, ['#ffd45a', '#7fe7d2', '#f07a9a', '#efe4c8'], .06, .24, 1, 10],
};
const modp = (v, m) => ((v % m) + m) % m;
function ctMeteo(c, W, H, t, wx, sol = 74) {
  for (const [k, q] of wx) {
    if (k.startsWith('rain')) {
      for (let i = 0; i < 70 * q; i++) { const a = (i * 7919 % 997) / 997, b = (i * 6151 % 991) / 991, y = (b * 160 + t * (2.6 + b)) % (H + 20) - 10; c.globalAlpha = .2 + a * .3; rc(c, modp(a * (W + 60) - y * .28, W + 20) - 10, y, 1, 4 + b * 4, k === 'rainred' ? '#e05048' : '#cfe4f0'); }
      for (let i = 0; i < 12 * q; i++) { const p = (t / 14 + i * .37) % 1, x = (i * 5381 % 983) / 983 * W, y = sol + (i * 3571 % 97) / 97 * (H - sol); c.globalAlpha = (1 - p) * .5; rc(c, x - 1 - p * 2, y, 1, 1, '#e8f4fa'); rc(c, x + 1 + p * 2, y, 1, 1, '#e8f4fa'); }
      c.globalAlpha = 1; continue;
    }
    const M = CMETEO[k]; if (!M) continue; const [n, cols, vx, vy, s, sw, cl, al = 1] = M, N = Math.max(1, Math.round(n * Math.min(1.4, q) * W / 296));
    for (let i = 0; i < N; i++) {
      const a = (i * 7919 + k.length * 313) % 997 / 997, b = (i * 6151 + k.length * 97) % 991 / 991, z = .6 + b * .8, x = modp(a * W + t * vx * z + Math.sin(t * .02 + i * 2.1) * sw, W), y = modp(b * H + t * vy * z + Math.cos(t * .016 + i) * sw * .35, H), L = cl ? Math.sin(t * .05 + i * 1.9) : 1; if (L < -.3) continue;
      const col = cols[i % cols.length]; if (cl && k !== 'star') { c.globalAlpha = .14 * al; rc(c, x - 2, y - 2, s + 4, s + 4, col); c.globalAlpha = .22 * al; rc(c, x - 1, y - 1, s + 2, s + 2, col); }
      c.globalAlpha = al * (cl ? Math.min(1, .45 + L * .7) : .95);
      if (k === 'lantern') { rc(c, x, y, 3, 4, col); rc(c, x + 1, y + 1, 1, 2, '#fff6d8'); } else if (s === 2 && !cl) { const f = Math.sin(t * .09 + i) > 0; rc(c, x, y, f ? 2 : 1, f ? 1 : 2, col); } else rc(c, x, y, s, s, col);
    }
  }
  c.globalAlpha = 1;
}
const NAPPE = {}; // nappes de brume qui glissent
function ctNappe(col, s) {
  const k = col + s; if (NAPPE[k]) return NAPPE[k]; const m = mkCanvas(200, 26), q = m.getContext('2d'), r = rng(s + 5);
  for (let i = 0; i < 9; i++) { const X = 40 + r() * 120, w = 18 + r() * 20, y = 12 + r() * 8; for (let j = -5; j <= 5; j++) { const e = w * Math.sqrt(1 - (j / 6) ** 2); rc(q, X - e, y + j, e * 2, 1, col); } }
  return NAPPE[k] = m;
}
const ctBrume = (S, y, a, col, n = 2, v = .12) => S.an.push((c, t) => { const w = Math.max(S.W + 200, 520); for (let i = 0; i < n; i++) { c.globalAlpha = a * (1 - i * .2); for (const d of [0, w / 3, w * 2 / 3]) c.drawImage(ctNappe(col, i), Math.round((t * v * (1 + i * .4) + d + i * 90) % w - 200), Math.round(y + i * 9)); } c.globalAlpha = 1; });

// ---------- sol en perspective, dans la matière exacte de l'étage
function ctMoyenne(L) { // couleur de l'herbe de l'étage, teinte comprise
  if (L.av) return L.av; const im = IMG['tiles/nature']; if (!im?.width) return [90, 140, 100];
  const m = mkCanvas(16, 16), q = m.getContext('2d', { willReadFrequently: true }); q.filter = L.filtre; q.drawImage(im, 16, 48, 16, 16, 0, 0, 16, 16);
  const p = q.getImageData(0, 0, 16, 16).data, a = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) a[k] += p[i + k] / 256; return L.av = a;
}
function ctSol(S, c, hz, L, o = {}) {
  const { W } = S, h = S.H - hz, m = mkCanvas(W, h), q = m.getContext('2d'), d = q.createImageData(W, h), p = d.data, av = ctMoyenne(L), lum = (av[0] + av[1] + av[2]) / 3 || 1, hue = av.map(v => .62 + .38 * v / lum), mat = MATS[L.mat], u = [0, 0, 0, 0, 0, 1], cx = o.cx ?? W / 2, T = L.th?.tint, Tc = T && hx(T[0]), E = hx(L.deep), C1 = hx(L.ciel[2]), C2 = hx(L.ciel[3]), F = hx(L.fog).map((v, j) => v * .7 + C2[j] * .3), g0 = MATS.glow;
  const eau = o.eau ?? (L.w === 2 ? .55 : L.w === 7 ? .42 : L.th?.ponds > .5 ? .4 : L.wx.some(x => x[0].startsWith('rain')) ? .2 : 0), che = o.chemin !== 0, P = L.snow ? [196, 212, 232] : L.mat === 'herbe' || L.mat === 'aube' ? [206, 178, 128] : L.mat === 'vase' ? [112, 100, 78] : hx(L.pier?.[2] || '#aa9c8c');
  if (L.glow) MATS.glow = hx(L.glow);
  for (let y = 0; y < h; y++) {
    const s = (h + 5) / (y + 5), Yw = Math.round(900 - 62 * s), far = Math.min(1, Math.max(0, (s - 1.6) / 7));
    for (let x = 0; x < W; x++) {
      const Xw = Math.round((x - cx) * s * .9) + 500, i = (y * W + x) * 4, b = tr(x, y), n = nAt(N32, Xw, Yw) * .62 + nAt(N8, Xw, Yw) * .38, dx = Math.abs(x - cx); u[3] = u[4] = 0; u[5] = 1; mat(Xw, Yw, n, b, u);
      const k = u[3], sh = 1 + (u[5] - 1) * (1 - far * .7), gl = u[4]; let col = [0, 1, 2].map(z => (av[z] * (1 - k) + u[z] * (gl ? 1 : hue[z]) * k) * sh), eteint = gl;
      if (che) { const e = dx - (6 + y * .95) - (nAt(N4, Xw, Yw) - .5) * 7 / Math.sqrt(s); if (e < 0) { const z = e > -1.5 ? .62 : .5 + (n > .58 ? .08 : 0); col = col.map((v, j) => v * (1 - z) * (e > -1.5 ? .8 : 1) + P[j] * z * (nAt(N4, Xw + 9, Yw + 3) > .8 ? .86 : 1)); } }
      if (L.snow && !(che && dx < 5 + y * .9) && n + b * .25 > .34) { const e = n + b * .25 > .5 ? .86 : .6; col = col.map((v, j) => v + ([226, 238, 252][j] - v) * e); }
      if (!L.snow && (L.mat === 'herbe' || L.mat === 'aube') && s < 3.2 && hsh(x >> 1, y >> 2) % 9 === 0 && (y & 3) < 2) col = col.map(v => v * ((y & 3) ? .78 : 1.2));
      if (eau && dx > 8 + y * .95) { const e = nAt(N32, Xw + 130, Yw + 60) * .7 + nAt(N16, Xw, Yw + 120) * .3 - (1 - .3 - eau * .5); if (e > 0) { const li = (y + (nAt(N8, Xw, Yw) * 3 | 0)) % 5 === 0; col = e < .02 ? col.map(v => v * .6) : [0, 1, 2].map(j => (li ? C2[j] : C1[j]) * (L.w === 2 ? .62 : .72) + (j === 2 ? 14 : 6)); eteint = 0; } }
      if (T) col = col.map((v, j) => v + (Tc[j] - v) * T[1] * .4);
      const f = Math.max(0, Math.min(.86, far * .9 + b * .12)), vg = 1 - Math.max(0, dx / W - .22) * .9 - Math.max(0, y / h - .72) * .9; if (!eteint) col = col.map((v, j) => (v + (F[j] - v) * f) * vg + E[j] * (1 - vg) * .6);
      p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = 255;
    }
  }
  MATS.glow = g0; q.putImageData(d, 0, 0); c.drawImage(m, 0, hz);
}

// ---------- lointain : ce qu'on voit derrière, selon le monde
function ctTourLoin(c, cx, base, w, col, cl, lit) {
  for (let y = base, f = 0; y > -8; f++, y -= 13) { const e = Math.max(5, w - f * 1.1); rc(c, cx - e, y - 13, e * 2, 13, col); rc(c, cx - e - 1, y - 13, e * 2 + 2, 1, cl); rc(c, cx - e, y - 13, 1, 13, cl); if (lit && f % 2) rc(c, cx - 5 + (f % 4) * 2, y - 9, 2, 4, lit); }
}
function ctFond(S, c, L, hz) {
  const { W, R } = S, A = L.ciel, B1 = mxh(A[2], L.deep, .25), B2 = mxh(A[2], L.deep, .55), fond = L.snow ? null : L.bi.fond, fx = L.th.fx; ctTrame(c, 0, 0, W, hz + 2, A);
  if (['stars', 'wisps', 'redmoon', 'eclipse', 'lanterns'].includes(fx) || [3, 5, 6, 9].includes(L.w)) for (let i = 0; i < W / 8; i++) rc(c, R() * W, R() * hz * .6, 1, 1, i % 4 ? mxh(A[1], '#ffffff', .35) : '#ffffff');
  if (fx === 'redmoon' || fx === 'eclipse') {
    const x = W * .76, y = 24; c.drawImage(ctLueur(fx === 'eclipse' ? '#ffd8a0' : '#ff5040', 34), x - 34, y - 34); ctEllipse(c, x, y, 15, 15, fx === 'eclipse' ? '#ffe9c4' : '#e0584a');
    if (fx === 'eclipse') ctEllipse(c, x + 1, y, 14, 14, '#0c0a14'); else { ctEllipse(c, x - 4, y - 3, 4, 3, '#c04238'); ctEllipse(c, x + 6, y + 5, 3, 2, '#c04238'); }
  }
  if (fond === 'gouffre' || L.w === 3) { // grotte : plafond, colonnes, cristaux allumés au fond
    ctColline(c, W, hz - 6, 26, 3, B1); for (let x = 0; x < W; x++) { const h = 5 + ctBruit(x, 9) * 20 + Math.max(0, Math.sin(x * .21 + 1) * Math.sin(x * .07)) * 20; rc(c, x, 0, 1, h, mxh(L.deep, A[2], .18)); rc(c, x, h - 1, 1, 1, mxh(A[3], A[1], .4)); }
    const G = L.w === 3 ? ['#1f5a9a', '#3c94d8', '#86d4ff', '#e4faff'] : [mxh(L.glow, '#000000', .6), mxh(L.glow, '#000000', .3), L.glow, '#ffffff'];
    for (let i = 0; i < 7; i++) { const x = R() * W, h = 10 + R() * 14; c.drawImage(ctLueur(G[2], 18), x - 18, hz - h / 2 - 22); ctCristal(c, x, hz, h, G, R() - .5); ctCristal(c, x + 5, hz, h * .6, G, .5); }
  } else if (fond === 'ciel') { // au-dessus des nuages
    for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const x = R() * W, y = hz - 16 + k * 8, r = 12 + R() * 18; ctEllipse(c, x, y, r, 5 + k, mxh(A[3], '#ffffff', .25 + k * .2)); ctEllipse(c, x, y + 4, r, 4, mxh(A[2], '#ffffff', .1 + k * .12)); }
    for (const [x, y, w] of [[W * .12, 30, 22], [W * .84, 22, 28], [W * .7, 44, 12]]) { for (let i = 0; i < w; i++) { const e = w * (1 - (i / w) ** .7); rc(c, x - e, y + i * .7, e * 2, 1, i < 3 ? '#8aa868' : mxh('#8c7480', A[1], .35 + i / w * .3)); } ctRond(c, x - w * .3, y, 11, '#6c9068', '#8cb080'); ctRond(c, x + w * .35, y, 8, '#6c9068', '#8cb080'); }
  } else if (fond === 'abime') { // le cœur de la Tour : parois de chair, veines allumées
    for (let k = 0; k < 4; k++) { const x0 = W * (k / 4 + .1), q = k % 2 ? 1 : -1; for (let y = 0; y < hz + 4; y++) { const x = x0 + Math.sin(y * .07 + k) * 12 * q, e = 5 + Math.abs(y - hz * .5) * .34; rc(c, x - e, y, e * 2, 1, B2); rc(c, x - e, y, 1, 1, '#9a44c0'); rc(c, x + Math.sin(y * .3) * 2, y, 1, 1, y % 7 < 5 ? '#d070ff' : '#7a2aa0'); } }
  } else if (fond === 'renverse') { // la Tour pend du ciel, la pointe en bas
    for (let i = 0; i < 6; i++) { const y = i * 9, e = 34 - i * 5, x = W * .2; rc(c, x - e, y, e * 2, 9, B2); rc(c, x - e - 1, y + 8, e * 2 + 2, 1, A[3]); rc(c, x - e, y, 1, 9, mxh(B2, A[3], .4)); for (let w = -e + 5; w < e - 4; w += 9) rc(c, x + w, y + 3, 2, 3, '#ffe2a0'); }
    for (let i = 0; i < 9; i++) { const x = W * .4 + R() * W * .6, y = 6 + R() * (hz - 22), w = 3 + R() * 9; rc(c, x, y, w, 3, A[3]); rc(c, x + 1, y + 3, w - 2, 2, B2); }
  } else if (fond === 'mer') ctMer(S, c, A, L.deep, hz);
  else if (fond === 'lave') { // volcans et rivières de feu
    ctColline(c, W, hz + 2, 24, 6, B1);
    for (const [x, h] of [[W * .2, 40], [W * .8, 30]]) { for (let i = 0; i < h; i++) { const e = 5 + i * .95 + nAt(N8, i * 3, x | 0) * 3, y = hz - h + i; rc(c, x - e, y, e * 2, 1, B2); rc(c, x - e, y, 2, 1, mxh(L.glow, B2, .55)); if (i < h * .8 && i % 11 < 9) rc(c, x + Math.sin(i * .35) * 4, y, 2, 1, L.glow); } c.drawImage(ctLueur(L.glow, 28), x - 28, hz - h - 28); }
  } else if (fond === 'toits') ctToits(S, c, A, L.deep, hz);
  else { // forêt, plaine, aube : crêtes, rangs d'arbres de plus en plus proches, brume entre les rangs
    if (fond === 'aube') { c.drawImage(ctLueur('#fff0c0', 46), W / 2 - 46, hz - 58); ctEllipse(c, W / 2, hz - 12, 13, 13, '#fff6d8'); }
    ctColline(c, W, hz - 4, 22, 5, mxh(A[2], A[1], .5)); if (L.snow) for (let x = 0; x < W; x++) if (ctBruit(x, 5) > .52) rc(c, x, hz - 4 - ctBruit(x, 5) * 22, 1, 3 + ctBruit(x, 7) * 4, '#f4f9ff');
    ctRangs(S, c, L, hz);
  }
}
function ctRangs(S, c, L, hz) {
  const { W, R } = S, A = L.ciel, f = L.snow || /pine/.test(L.arbres[0] || '') ? ctSapin : ctRond;
  for (let k = 0; k < 3; k++) { const col = mxh(A[3], mxh(L.deep, A[1], .3), .34 + k * .24); for (let x = -6; x < W + 8; x += 7 + R() * (6 + k * 3)) if (k < 2 || Math.abs(x - W / 2) > 34) f(c, x, hz + 2 + k, 15 + k * 7 + R() * 12, col, mxh(col, L.snow ? '#ffffff' : A[3], L.snow ? .6 : .16)); c.globalAlpha = .3; rc(c, 0, hz - 5 + k * 2, W, 3, L.fog); c.globalAlpha = 1; }
}
function ctMer(S, c, A, deep, hz) { // la mer et deux voiles au loin
  const { W, R } = S, B2 = mxh(A[2], deep, .55), y0 = hz - 16; rc(c, 0, y0, W, 20, mxh(A[1], deep, .3)); for (let i = 0; i < W / 2; i++) rc(c, R() * W, y0 + (R() ** 1.4) * 17, 2 + R() * 8, 1, R() < .4 ? A[3] : A[2]); rc(c, 0, y0, W, 1, A[3]); ctColline(c, W * .34, y0 + 1, 10, 4, B2, y0 + 1);
  for (let i = 0; i < 3; i++) { const x = W * (.66 + i * .1); rc(c, x, y0 - 12 + i * 3, 1, 12 - i * 3, B2); rc(c, x - 5, y0 - 1, 11, 3, B2); for (let k = 0; k < 7 - i; k++) rc(c, x + 1, y0 - 11 + i * 3 + k, k * .8, 1, mxh(A[3], B2, .4)); }
}
function ctToits(S, c, A, deep, hz, lum = '#ffcf80') {
  const { W, R } = S; for (let k = 0; k < 3; k++) for (let x = -10; x < W; x += 17 + R() * 12) {
    const h = 14 + R() * 18 + (2 - k) * 6, w = 18 + R() * 12, col = mxh(A[2], deep, .25 + k * .25), y = hz - h + 4; rc(c, x, y, w, h, col); for (let i = 0; i < w / 2 + 2; i++) rc(c, x - 2 + i, y - i * .8, w + 4 - i * 2, 1, mxh(col, A[3], .12)); if (R() < .6) rc(c, x + w * .3, y + 6, 2, 3, lum); if (R() < .4) rc(c, x + w * .65, y + 10, 2, 3, lum);
  }
}

// ---------- bords du chemin : arbres de l'étage, tombes, rayonnages, cristaux...
const CGEL = ['#1f5a9a', '#3c94d8', '#86d4ff', '#e4faff'];
const BORD = {
  arbres(S, c, L, hz, K, n = 3, d0 = K.ecart) {
    const l = []; K.cote((s, X) => { for (let i = 0; i < n * 2; i++) l.push([X(d0 + S.R() * 14 + (i % n) * 24), hz + 6 + (i < n ? 0 : 12) + S.R() * 5]); });
    for (const [x, y] of l.sort((a, b) => a[1] - b[1])) { const loin = y < hz + 14, q = mkCanvas(32, 48), z = q.getContext('2d'); z.drawImage(ctArbre(L.arbres[S.R() * L.arbres.length | 0] || 'tree', L.filtre, L.snow), 0, 0); ctTeinte(z, 32, 48, loin ? L.fog : L.deep, loin ? .34 : .14); ctEllipse(c, x, y, 13, 3, '#0005'); c.drawImage(q, Math.round(x - 16), Math.round(y - 46)); }
  },
  rocs(S, c, L, hz, K, n = 4, h0 = 24, h1 = 52) {
    const P = L.pier, R = S.R; K.cote((s, X) => { for (let i = n; i--;) { const x = X(K.ecart + i * 24 + R() * 8), y = hz + 8 + R() * 14, h = h0 + R() * (h1 - h0), w = 16 + R() * 10; for (let j = 0; j < h; j++) { const e = w * (.35 + j / h * .5) + nAt(N8, j * 3, x | 0) * 7, Y = y - h + j; rc(c, x - e / 2, Y, e, 1, P[nAt(N4, x | 0, j * 2) > .5 ? 1 : 2]); rc(c, x - e / 2, Y, 2 + nAt(N4, j, 3) * 3, 1, P[3]); rc(c, x + e / 2 - e * .3, Y, e * .3, 1, P[0]); } } });
    if (L.w === 3) K.cote((s, X) => { for (let i = 0; i < 3; i++) { const x = X(K.ecart - 12 + i * 26), y = hz + 14 + R() * 10; S.lum.push([x, y - 8, 20, K.G[2]]); ctCristal(c, x, y, 12 + R() * 14, K.G, R() - .5); ctCristal(c, x + 5, y, 8, K.G, .6); } });
  },
  guirlande(S, c, L, hz, K) { BORD.arbres(S, c, L, hz, K); ctGuirlande(S, c, K.cx - K.ecart - 34, 18, K.cx + K.ecart + 34, 18, 16, 27); },
  serre(S, c, L, hz, K) {
    const { W, R } = S; BORD.arbres(S, c, L, hz, K, 2, K.ecart + 14);
    K.cote((s, X) => { for (let i = 0; i < 5; i++) { const x = X(K.ecart - 14 + i * 22); rc(c, x, 0, 2, hz + 8, '#2a1c34'); rc(c, x + 1, 0, 1, hz + 8, '#6a5078'); } for (let y = 6; y < hz; y += 17) rc(c, s < 0 ? 0 : X(K.ecart - 14), y, W / 2 - K.ecart + 14, 1, '#4a3658'); for (let i = 0; i < 5; i++) { const x = X(K.ecart - 8 + R() * 60), y = hz + 12 + R() * 12; rc(c, x - 5, y - 6, 10, 7, '#8a4c34'); rc(c, x - 6, y - 7, 12, 2, '#b46a48'); for (let k = 0; k < 8; k++) rc(c, x - 6 + R() * 12, y - 9 - R() * 12, 3, 3, ['#c84a9a', '#e87ac0', '#4a8a5a', '#2c6a4a'][R() * 4 | 0]); } });
  },
  tombes(S, c, L, hz, K) {
    const P = L.pier, R = S.R; BORD.arbres(S, c, L, hz, K, 2, K.ecart + 22);
    K.cote((s, X) => { for (let i = 0; i < 5; i++) { const x = X(K.ecart - 18 + i * 19 + R() * 5), y = hz + 12 + (i % 2) * 13, h = 13 + R() * 7; ctTombe(c, x, y, h, P); if (i % 2) { rc(c, x - 1, y - 2, 2, 2, '#fff4c8'); S.lum.push([x, y - 3, 13, '#ffd08a']); } } });
  },
  livres(S, c, L, hz, K) { K.cote((s, X) => { for (let i = 2; i--;) ctRayon(S, c, X(K.ecart + i * 44 + (s < 0 ? 22 : 22)) - 22, 2, 44, hz + 18 - i * 8); }); },
  portes(S, c, L, hz, K) { K.cote((s, X) => { for (let i = 0; i < 3; i++) { const x = X(K.ecart - 6 + i * 34), y = hz + 14 + (i % 2) * 7; rc(c, x - 12, y - 42, 24, 43, '#2a1a12'); rc(c, x - 10, y - 40, 20, 41, ['#7c4a30', '#3f5c64', '#6a3848'][i]); rc(c, x - 7, y - 37, 14, 15, '#0003'); rc(c, x - 7, y - 18, 14, 15, '#0003'); rc(c, x - 10, y - 40, 1, 41, '#fff3'); rc(c, x + 6, y - 20, 2, 2, '#e6c25a'); } }); },
  miroirs(S, c, L, hz, K) { const P = L.pier; K.cote((s, X) => { for (let i = 0; i < 3; i++) { const x = X(K.ecart - 4 + i * 34), y = hz + 14 + (i % 2) * 7; rc(c, x - 12, y - 46, 24, 46, P[0]); rc(c, x - 11, y - 45, 22, 44, P[3]); ctTrame(c, x - 9, y - 43, 18, 40, ['#dcecff', '#9cbce0', '#5878a8']); for (let k = 0; k < 24; k++) rc(c, x - 7 + k * .5, y - 12 - k, 2, 1, '#ffffff'); } }); },
  lits(S, c, L, hz, K) { K.cote((s, X) => { for (let i = 0; i < 2; i++) { const x = X(K.ecart + 10 + i * 40); rc(c, x - 10, 4, 22, hz - 12, '#e8f0f4'); for (let k = 0; k < 5; k++) rc(c, x - 10 + k * 5, 4, 1, hz - 12, '#b8c8d4'); } for (let i = 0; i < 3; i++) { const x = X(K.ecart - 10 + i * 34), y = hz + 18 + (i % 2) * 10; rc(c, x - 12, y - 14, 24, 13, '#dfe8ee'); rc(c, x - 12, y - 14, 24, 2, '#ffffff'); rc(c, x - 10, y - 17, 9, 5, '#f8fbfd'); rc(c, x - 1, y - 12, 13, 10, '#9cb4c8'); rc(c, x - 13, y - 21, 2, 22, '#5c6c7c'); rc(c, x + 11, y - 15, 2, 16, '#5c6c7c'); } }); },
  rideaux(S, c, L, hz, K) { const W = S.W; for (let x = 0; x < W; x++) rc(c, x, 0, 1, 9 + Math.abs(Math.sin(x * .12)) * 6, x % 3 ? '#8a1e30' : '#b83040'); for (const s of [0, 1]) for (let x = 0; x < W / 2 - K.ecart + 16; x++) { const X = s ? W - 1 - x : x, k = Math.sin(x * .55), h = hz + 20 - x * .16; rc(c, X, 0, 1, h, k > .5 ? '#b83040' : k > -.3 ? '#8a1e30' : '#540f20'); rc(c, X, h - 3, 1, 2, '#e0b050'); } },
  cloches(S, c, L, hz, K) { BORD.arbres(S, c, L, hz, K, 2, K.ecart + 16); for (const s of [-1, 1]) ctCloche(c, K.cx + s * (K.ecart - 6), hz + 14); },
  cristaux(S, c, L, hz, K) { const R = S.R, G = K.G; if (L.w < 8 && L.w !== 3) BORD.arbres(S, c, L, hz, K, 2, K.ecart + 22); K.cote((s, X) => { for (let i = 0; i < 7; i++) { const x = X(K.ecart - 16 + i * 14), y = hz + 8 + (i * 7 % 17), h = 16 + R() * 26; if (i % 2 === 0) S.lum.push([x, y - h / 2, 22, G[2]]); ctCristal(c, x, y, h, G, (R() - .5) * .6); ctCristal(c, x + 6, y + 1, h * .5, G, .6); ctCristal(c, x - 6, y + 2, h * .4, G, -.6); } }); },
  foudre(S, c, L, hz, K) {
    const W = S.W; K.cote((s, X) => { for (let i = 0; i < 3; i++) { const x = X(K.ecart + i * 30), y = hz + 12 + (i % 2) * 8; for (let j = 0; j < 46; j++) { const e = 2 + j * .07, d = Math.sin(j * .2 + i) * 3; rc(c, x + d - e / 2, y - 46 + j, e, 1, '#14141f'); if (j % 13 === 5) for (let k = 0; k < 12; k++) rc(c, x + d + (j % 2 ? k : -k), y - 46 + j - k * .7, 1, 1, '#14141f'); } } });
    S.an.push((q, t) => { const p = t % 260; if (p > 16) return; const r = rng(Math.floor(t / 260) + 3); q.globalAlpha = p < 4 ? .28 : .1; rc(q, 0, 0, W, 60, '#fff6c0'); q.globalAlpha = 1 - p / 20; let x = W * (r() < .5 ? .1 + r() * .2 : .7 + r() * .2); for (let y = 0; y < 58; y++) { x += (r() - .5) * 5; rc(q, x, y, 2, 1, '#fff8d0'); } q.globalAlpha = 1; });
  },
  fer(S, c, L, hz, K) { const P = L.pier; K.cote((s, X) => { for (let i = 0; i < 3; i++) { const x = X(K.ecart + i * 30); rc(c, x - 5, 0, 10, hz + 14, P[1]); rc(c, x - 5, 0, 2, hz + 14, P[3]); rc(c, x + 3, 0, 2, hz + 14, P[0]); for (let y = 6; y < hz; y += 12) { rc(c, x - 7, y, 14, 3, P[2]); rc(c, x - 5, y + 1, 1, 1, P[0]); rc(c, x + 4, y + 1, 1, 1, P[0]); } } const x = X(K.ecart + 14); rc(c, x - 9, hz - 2, 18, 18, '#1c1418'); rc(c, x - 6, hz + 4, 12, 9, '#ff8a3c'); rc(c, x - 4, hz + 7, 8, 6, '#ffe29a'); S.lum.push([x, hz + 8, 24, '#ff8a3c']); }); },
  horloge(S, c, L, hz, K) {
    const W = S.W; BORD.rocs(S, c, L, hz, K, 3, 26, 44); const x = W * .16, y = 34; ctEllipse(c, x, y, 25, 25, '#3a2614'); ctEllipse(c, x, y, 23, 23, '#b08848'); ctEllipse(c, x, y, 20, 20, '#f0e2bc'); for (let i = 0; i < 12; i++) rc(c, x + Math.cos(i * .5236) * 17 - 1, y + Math.sin(i * .5236) * 17 - 1, 2, 2, '#3a2614'); for (let i = 0; i < 14; i++) rc(c, x + i * .7, y - i, 2, 1, '#3a2614'); for (let i = 0; i < 10; i++) rc(c, x - i, y + i * .3, 1, 2, '#3a2614'); for (let i = 0; i < 24; i++) rc(c, x - 12 + i + Math.sin(i) * 2, y - 20 + i * 1.6, 2, 1, '#6a4c28');
    for (const [X, r] of [[W * .82, 17], [W * .93, 11]]) { for (let a = 0; a < 12; a++) rc(c, X + Math.cos(a * .5236) * r - 2, 44 + Math.sin(a * .5236) * r - 2, 5, 5, '#8a6430'); ctEllipse(c, X, 44, r, r, '#b08848'); ctEllipse(c, X, 44, Math.round(r * .45), Math.round(r * .45), '#4a3018'); }
  },
  phare(S, c, L, hz, K) { BORD.rocs(S, c, L, hz, K, 3, 12, 24); const x = S.W * .18, y = hz + 8; for (let j = 0; j < 50; j++) { const e = 6 + j * .09; rc(c, x - e, y - 50 + j, e * 2, 1, (j / 9 | 0) % 2 ? '#8c4a48' : '#c8ccd0'); rc(c, x + e - 4, y - 50 + j, 4, 1, '#0004'); } rc(c, x - 9, y - 52, 18, 3, '#2a343c'); rc(c, x - 6, y - 61, 12, 9, '#1a242c'); rc(c, x - 8, y - 64, 16, 3, '#3c4a54'); },
  mats(S, c, L, hz, K) { BORD.rocs(S, c, L, hz, K, 2, 8, 16); K.cote((s, X) => { for (let i = 0; i < 2; i++) { const x = X(K.ecart + 8 + i * 38), y = hz + 12; rc(c, x - 1, 4 + i * 8, 3, y - 8 - i * 8, '#3c2c24'); rc(c, x - 14, 14 + i * 8, 28, 2, '#4c382c'); for (let j = 0; j < 22; j++) rc(c, x - 12 + nAt(N4, j, i) * 3, 16 + i * 8 + j, 20 - j * .6, 1, j % 5 ? '#b8ac94' : '#8c8270'); for (let j = 0; j < 12; j++) rc(c, x - 20 + j, y - 8 + j, 40 - j * 2, 1, j < 2 ? '#7c5c44' : '#4c382c'); } }); },
  etals(S, c, L, hz, K) { K.cote((s, X) => { for (let i = 0; i < 2; i++) ctEtal(S, c, X(K.ecart + 2 + i * 44), hz + 18 - i * 6, '#5c2c6c', '#2c1638', '#9ae870'); }); },
  maison(S, c, L, hz, K) { for (const s of [-1, 1]) ctMaison(S, c, s < 0 ? 'cabin1' : 'cabin3', K.cx + s * (K.ecart + 34), hz + 18, { filtre: L.filtre, deep: L.deep, a: L.w === 9 ? .36 : .2 }); },
  bois(S, c, L, hz, K) { BORD.maison(S, c, L, hz, K); for (const s of [-1, 1]) { const x = K.cx + s * (K.ecart - 20); rc(c, x - 3, 6, 6, hz + 8, '#5c3c24'); rc(c, x - 3, 6, 1, hz + 8, '#a87848'); for (let i = 0; i < 5; i++) rc(c, x - 1, 14 + i * 9, 3, 4, '#3c2414'); } },
  chair(S, c, L, hz, K) { const P = L.pier, R = S.R; K.cote((s, X) => { for (let i = 0; i < 4; i++) { const x0 = X(K.ecart - 8 + i * 22), y = hz + 12 + (i % 2) * 10, h = 34 + R() * 26; for (let j = 0; j < h; j++) { const k = 1 - j / h, e = 2 + (1 - k) * 8, x = x0 - s * k * k * 24, Y = y - h + j; rc(c, x - e / 2, Y, e, 1, P[1]); rc(c, x - e / 2, Y, 1, 1, P[3]); rc(c, x + e / 2 - 2, Y, 2, 1, P[0]); if (j % 5 < 3) rc(c, x, Y, 1, 1, '#c860f0'); } } S.lum.push([X(K.ecart + 20), hz, 26, '#b050e0']); }); },
  dalles(S, c, L, hz, K) { const P = L.pier, R = S.R; K.cote((s, X) => { for (let i = 0; i < 4; i++) { const x = X(K.ecart - 6 + i * 25), y = hz + 6 - (i % 3) * 17, w = 20 + R() * 10 | 0; ctPierre(c, x - w / 2, y, w, 8, P, i); for (let k = 0; k < w; k++) rc(c, x - w / 2 + k, y + 8, 1, 3 + nAt(N4, k, i) * 9, P[0]); if (i % 2) { rc(c, x - 4, y - 18, 8, 18, P[2]); rc(c, x - 4, y - 18, 2, 18, P[3]); rc(c, x - 6, y - 20, 12, 3, P[3]); } } }); },
  basalte(S, c, L, hz, K) { const P = L.pier, R = S.R; K.cote((s, X) => { for (let i = 0; i < 9; i++) { const x = X(K.ecart - 10 + i * 11), h = 18 + R() * 34, y = hz + 8 + (i * 5 % 14); rc(c, x - 5, y - h, 10, h, P[1]); rc(c, x - 5, y - h, 3, h, P[2]); rc(c, x + 3, y - h, 2, h, P[0]); rc(c, x - 5, y - h, 10, 2, P[3]); if (i % 4 === 1) { rc(c, x, y - h * .6, 1, h * .6, L.glow); S.lum.push([x, y - 8, 18, L.glow]); } } }); },
  rochers(S, c, L, hz, K) { BORD.rocs(S, c, L, hz, K, 4, 14, 34); K.cote((s, X) => { for (let i = 0; i < 5; i++) dspr(c, ['coquille', 'etoile', 'roseau'][i % 3], X(K.ecart - 14 + S.R() * 70) | 0, hz + 20 + S.R() * 14 | 0); }); },
};
function ctBords(S, c, L, hz, ecart = 62) {
  const cx = S.W / 2, G = L.w === 5 ? ['#4a1268', '#8a30b8', '#d070ff', '#fae0ff'] : L.th.name === 'Désert de Verre' ? ['#8a6a3c', '#c8a868', '#f4e4b0', '#ffffff'] : L.w === 6 ? ['#3a3a80', '#6a6ac0', '#b4b0f4', '#ffffff'] : CGEL, K = { cx, ecart, G, cote: fn => { for (const s of [-1, 1]) fn(s, d => cx + s * d); } };
  (BORD[L.bord] || BORD.arbres)(S, c, L, hz, K);
  if (L.bord === 'arbres' || L.mat === 'vase') K.cote((s, X) => { for (let i = 0; i < 9; i++) dspr(c, L.snow ? 'caillou' : L.bi.deco[i % L.bi.deco.length], X(24 + S.R() * 110) | 0, hz + 16 + S.R() * 24 | 0); });
}
// silhouettes tout devant, dans les coins : on regarde la scène depuis le décor
function ctAvant(S, L) {
  const { W, H, R } = S, m = mkCanvas(W, H), c = m.getContext('2d'), col = mxh(L.deep, '#000000', .35), cl = mxh(L.deep, L.ciel[2], .35), fg = L.snow ? 'neige' : L.bi?.fg || L.fg || 'feuilles', nb = '#f4f9ff';
  for (const s of [0, 1]) {
    const X = v => s ? W - v : v;
    if (fg === 'feuilles' || fg === 'neige') {
      for (let i = 0; i < 17; i++) { const x0 = i * 3.4 - 8 + R() * 3, h = 34 - i * 1.5 + R() * 8, p = (R() - .3) * 14; for (let j = 0; j < h; j++) { const k = j / h; rc(c, X(x0 + p * k * k) - 1, H - j, k < .6 ? 3 : k > .9 ? 1 : 2, 1, fg === 'neige' && k > .8 ? nb : k > .55 && i % 3 === 0 ? cl : col); } }
      for (let i = 0; i < 11; i++) { const x = i * 7 - 4, y = 2 + Math.max(0, 15 - i * 1.6) + R() * 5; rc(c, X(x) - 4, 0, 9, y, col); for (let j = 0; j < 10 - i * .5; j++) rc(c, X(x + j * .7) - 2, y + j, 5 - j * .35, 1, fg === 'neige' && j < 2 ? nb : col); }
    } else if (fg === 'stal') for (let x = 0; x < 58; x++) { const a = 1 - x / 58, b = a * 14 + Math.max(0, Math.sin(x * .36 + 1)) * 16 * a; rc(c, X(x), 0, 1, a * 20 + Math.max(0, Math.sin(x * .42)) * 22 * a, col); rc(c, X(x), H - b, 1, b, col); }
    else if (fg === 'corde') { ctCorde(c, X(-4), 4, X(86), -6, 16, col); for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) rc(c, X(10 + i * 17) - 3 + j * .4, 14 - i * 2 + j, 7 - j * .75, 1, i % 2 ? cl : col); for (let x = 0; x < 44; x++) rc(c, X(x), H - (44 - x) * .32 - nAt(N4, x, s) * 5, 1, 40, col); }
    else if (fg === 'veines') { for (let i = 0; i < 5; i++) for (let j = 0; j < 46 - i * 5; j++) { const x = i * 11 + Math.sin(j * .14 + i) * 5, e = Math.max(1, 6 - j * .12); rc(c, X(x) - e / 2, H - j, e, 1, col); rc(c, X(x * .8) - e / 2, j, e, 1, col); if (j % 6 < 2) rc(c, X(x), H - j, 1, 1, '#a040d0'); } }
    else { for (let x = 0; x < 62; x++) rc(c, X(x), 0, 1, 14 - x * .2 + (x % 7 < 4 ? 2 : 0), col); for (let i = 0; i < 7; i++) rc(c, X(4 + i * 8), 15 - i * 1.4, 1, 4, cl); for (let x = 0; x < 40; x++) rc(c, X(x), H - 13 + x * .3, 1, 40, col); }
  }
  S.an.push(q => q.drawImage(m, 0, 0));
}

// ---------- pièces de décor réutilisées
function ctGuirlande(S, c, x0, y0, x1, y1, f, vide = 0, col = '#ffb45a') { const P = ctCorde(c, x0, y0, x1, y1, f, '#1a1420'), n = Math.round(Math.abs(x1 - x0) / 18); for (let i = 1; i < n; i++) { const [x, y] = P(i / n); if (Math.abs(x - (x0 + x1) / 2) < vide) continue; rc(c, x - 2, y + 1, 5, 6, mxh(col, '#8a3c1c', .5)); rc(c, x - 1, y + 2, 3, 4, '#fff0b0'); S.lum.push([x, y + 4, 15, col]); } }
function ctTombe(c, x, y, h, P) { ctEllipse(c, x, y, 8, 2, '#0006'); for (let j = 0; j < h; j++) { const e = j < 3 ? 4 + j * 1.2 : 6; rc(c, x - e, y - h + j, e * 2, 1, P[2]); rc(c, x - e, y - h + j, 1, 1, P[3]); rc(c, x + e - 2, y - h + j, 2, 1, P[0]); } rc(c, x - 3, y - h + 6, 6, 1, P[0]); rc(c, x - 2, y - h + 9, 4, 1, P[0]); }
function ctRayon(S, c, x, y, w, h) { // rayonnage plein de livres
  const R = S.R; rc(c, x, y, w, h, '#2c1a12'); for (let yy = y + 4; yy < y + h - 8; yy += 14) { rc(c, x + 2, yy, w - 4, 12, '#180e0a'); for (let xx = x + 3; xx < x + w - 4;) { const e = 2 + R() * 3 | 0, hh = 8 + R() * 4; rc(c, xx, yy + 12 - hh, e, hh, ['#7c3030', '#2f5a58', '#8a6c3a', '#4a3c6a', '#a89878', '#3a4a30'][R() * 6 | 0]); rc(c, xx, yy + 14 - hh, e, 1, '#e6c88a'); xx += e + (R() < .15 ? 3 : 0); } rc(c, x, yy + 12, w, 2, '#6a442c'); } rc(c, x, y, 2, h, '#6a442c'); rc(c, x + w - 2, y, 2, h, '#3c2416'); rc(c, x - 1, y, w + 2, 2, '#8a5c3c');
}
function ctCloche(c, x, y) { rc(c, x - 13, y - 44, 3, 45, '#3c2a1c'); rc(c, x + 10, y - 44, 3, 45, '#3c2a1c'); rc(c, x - 16, y - 47, 32, 4, '#5c4028'); for (let j = 0; j < 17; j++) { const e = 4 + j * .42 + (j > 14 ? 2 : 0); rc(c, x - e, y - 40 + j, e * 2, 1, '#a8823c'); rc(c, x - e, y - 40 + j, 2, 1, '#f0d080'); rc(c, x + e - 3, y - 40 + j, 3, 1, '#6a4c20'); } rc(c, x - 1, y - 23, 3, 3, '#3c2a1c'); }
function ctEtal(S, c, x, y, a, b, lum, vend = 1) { rc(c, x - 18, y - 34, 2, 34, '#241420'); rc(c, x + 16, y - 34, 2, 34, '#241420'); rc(c, x - 16, y - 31, 32, 18, '#0006'); for (let k = 0; k < 40; k++) { const p = (k / 5 | 0) % 2; rc(c, x - 20 + k, y - 42, 1, 11 + (k % 5 > 0 && k % 5 < 4 ? 2 : 0), p ? a : b); rc(c, x - 20 + k, y - 42, 1, 2, mxh(p ? a : b, '#ffffff', .3)); } rc(c, x - 19, y - 14, 38, 14, '#4a3020'); for (let k = 0; k < 4; k++) rc(c, x - 19, y - 10 + k * 3, 38, 1, '#33200f'); rc(c, x - 20, y - 15, 40, 3, '#8a5c3c'); if (vend) for (let k = 0; k < 6; k++) rc(c, x - 16 + k * 6, y - 18, 3, 3, ['#9ae870', '#c08cff', '#ff8a9a', '#7fe7d2', '#f4cf62', '#e07a30'][k]); if (lum) { rc(c, x - 1, y - 30, 3, 5, '#fff6d8'); S.lum.push([x, y - 26, 22, lum]); } }
function ctMaison(S, c, k, x, y, o = {}) { const p = OBJ[k], im = p && IMG['tiles/' + p[0]]; if (!im?.width) return; const q = mkCanvas(p[3], p[4]), z = q.getContext('2d'); z.filter = o.filtre || 'none'; z.drawImage(im, p[1], p[2], p[3], p[4], 0, 0, p[3], p[4]); z.filter = 'none'; ctTeinte(z, p[3], p[4], o.deep || '#14202a', o.a ?? .2); ctEllipse(c, x, y, p[3] / 2 - 2, 3, '#0006'); c.drawImage(q, Math.round(x - p[3] / 2), Math.round(y - p[4])); if (o.lum) S.lum.push([x, y - 14, 26, o.lum]); }
function ctCoffre(c, x, y, o = {}) { // grand coffre, bois et fer ; y = le sol
  const B = o.cols || ['#2c1a10', '#6a4024', '#965c34', '#c4884c'], F = ['#2a2f36', '#5c6872', '#a4b4bc']; ctEllipse(c, x, y, 24, 3, '#0007'); rc(c, x - 22, y - 18, 44, 18, B[0]); for (let i = 0; i < 4; i++) { rc(c, x - 21, y - 17 + i * 4, 42, 3, B[i % 2 ? 1 : 2]); rc(c, x - 21, y - 17 + i * 4, 42, 1, B[i % 2 ? 2 : 3]); }
  if (o.ouvert) { rc(c, x - 21, y - 22, 42, 6, '#120a08'); for (let j = 0; j < 14; j++) rc(c, x - 22 + j * .25, y - 35 + j, 44 - j * .5, 1, j < 2 ? B[3] : B[j % 4 ? 1 : 0]); } else for (let j = 0; j < 13; j++) { const e = j < 4 ? 17 + j * 1.4 : 22; rc(c, x - e, y - 30 + j, e * 2, 1, j === 0 ? B[0] : j < 3 ? B[3] : j % 4 === 3 ? B[0] : B[2]); }
  for (const X of [-17, 12]) { rc(c, x + X, y - (o.ouvert ? 18 : 29), 5, o.ouvert ? 18 : 29, F[1]); rc(c, x + X, y - (o.ouvert ? 18 : 29), 1, o.ouvert ? 18 : 29, F[2]); rc(c, x + X + 1, y - 10, 2, 2, F[0]); } rc(c, x - 22, y - 2, 44, 2, F[0]);
  if (!o.ouvert) { rc(c, x - 22, y - 18, 44, 2, F[0]); rc(c, x - 5, y - 22, 10, 11, F[0]); rc(c, x - 4, y - 21, 8, 9, '#c9a45c'); rc(c, x - 4, y - 21, 8, 2, '#f0d898'); rc(c, x - 1, y - 18, 2, 4, '#2a1a10'); }
}
const ctFeu = (S, c, x, y, r = 46) => { ctEllipse(c, x, y, 13, 3, '#0007'); ctDeco(S, c, 'campfire', x - 8, y + 2); S.lum.push([x, y - 8, r, '#ff9a48'], [x, y - 8, r >> 1, '#ffd08a']); S.an.push((q, t) => { for (let i = 0; i < 8; i++) { const z = (t * .011 + i * .125) % 1; q.globalAlpha = 1 - z; rc(q, x + Math.sin(i * 2.3 + z * 5) * 8, y - 12 - z * 44, 1, 1, i % 2 ? '#ffd27a' : '#ff8a3c'); } q.globalAlpha = 1; }); };

// ---------- personnages, Échos, objets
const ctSkin = k => { try { k = k && qSkin(k); } catch {} return IMG['walk/' + k]?.width ? k : 'miner'; }, ctMoi = () => cosMoi();
const COMB = {}; function ctOmbre(sk, dir, col) { const k = sk + dir + col; if (COMB[k]) return COMB[k]; if (!IMG['walk/' + sk]?.width) return null; const m = mkCanvas(16, 32), q = m.getContext('2d'); drawChar(q, sk, dir, 1, 0, 0, 1); ctTeinte(q, 16, 32, col, 1); return COMB[k] = m; }
function ctPerso(S, k, x, y, dir = 'down', o = {}) { // y = les pieds
  S.an.push((c, t) => {
    const sk = typeof k === 'function' ? k() : ctSkin(k), b = !o.fixe && Math.sin(t * .05 + x) > .75 ? 1 : 0, X = Math.round(x - 8 + (o.dx ? o.dx(t) : 0)); c.globalAlpha = .4; ctEllipse(c, X + 8, y, 7, 2, '#000000'); c.globalAlpha = o.a ?? 1;
    if (o.ombre) { const m = ctOmbre(sk, dir, o.ombre); if (m) c.drawImage(m, X, y - 31 + b); } else drawChar(c, sk, dir, o.marche ? [0, 1, 2, 1][Math.floor(t / 12) % 4] : 1, X, y - 31 + b, 1); c.globalAlpha = 1;
  });
}
function ctEcho(S, id, x, y, o = {}) { // petit (24 px) ou grand (64 px) ; y = le sol
  if (!id || !SP[id]) return; S.an.push((c, t) => {
    const im = monSheet(id); if (!im?.width || im === BLANKMON) return; const p = o.petit, w = p ? 24 : 64, b = o.dort ? 0 : Math.round(Math.sin(t * .05 + x) * .8), X = Math.round(x - w / 2); c.globalAlpha = .38; ctEllipse(c, x, y, Math.round(w * .32), p ? 2 : 4, '#000000'); c.globalAlpha = o.a ?? 1; c.save(); if (o.flip) { c.translate(X * 2 + w, 0); c.scale(-1, 1); }
    if (p) c.drawImage(im, Math.floor(t / 22) % 2 && !o.dort ? 24 : 0, 64, 24, 24, X, y - 22 + b, 24, 24); else c.drawImage(im, o.dos ? 64 : 0, 0, 64, 64, X, y - 60 + b, 64, 64); c.restore(); c.globalAlpha = 1;
    if (o.dort) { const z = (t / 2 + x * 3) % 46; c.globalAlpha = 1 - z / 46; drawGrid(c, ['www', '..w', '.w.', 'www'], Math.round(x + 7 + z / 12), Math.round(y - 22 - z / 3), { w: '#dcfff7' }); c.globalAlpha = 1; }
  });
}
const ctObjet = (S, k, x, y, o = {}) => { const im = itemImg(ITEM_ICON[k] || k); S.an.push((c, t) => { if (!im.width) return; if (o.al) c.globalAlpha = o.al(t); c.drawImage(im, Math.round(x - 12 + (o.dx ? o.dx(t) : 0)), Math.round(y - 22 + (o.dy ? o.dy(t) : 0)), 24, 24); c.globalAlpha = 1; }); };
function ctDeco(S, c, n, x, y) { const p = DECO[n]; if (!p) return; if (p[4]) S.an.push((q, t) => q.drawImage(DECO_IMG, p[0] + (Math.floor(t / 9) % p[4]) * p[2], p[1], p[2], p[3], Math.round(x), Math.round(y - p[3]), p[2], p[3])); else c.drawImage(DECO_IMG, p[0], p[1], p[2], p[3], Math.round(x), Math.round(y - p[3]), p[2], p[3]); }
// la lanterne du jeu : fer, verre et une luciole dedans. La même partout, au sol, sur pied ou pendue.
function ctLanterne(S, c, x, y, o = {}) {
  const col = o.col || '#7fe7d2', cl = mxh(col, '#ffffff', .65); x = Math.round(x); y = Math.round(y);
  if (o.pied) { const s = o.s || 1, h = o.pied; rc(c, x - 1, y - h, 2, h, '#1c1410'); rc(c, x - 1, y - h, 1, h, '#6a4c34'); rc(c, x - 3, y - 1, 6, 2, '#1c1410'); rc(c, s > 0 ? x : x - 8, y - h, 9, 2, '#1c1410'); x += 7 * s; y += 15 - h; } else if (o.fil) rc(c, x, y - 12 - o.fil, 1, o.fil, '#1c1410');
  rc(c, x - 1, y - 12, 3, 1, '#1c1410'); rc(c, x - 3, y - 11, 7, 2, '#3c2c20'); rc(c, x - 4, y - 9, 9, 8, '#1c1410'); rc(c, x - 3, y - 9, 7, 7, o.eteinte ? '#26343a' : mxh(col, '#102028', .35)); rc(c, x - 4, y - 2, 9, 2, '#3c2c20'); rc(c, x - 4, y - 11, 1, 9, '#6a4c34');
  if (!o.eteinte) { S.an.push((q, t) => { const k = Math.round((Math.sin(t * .07 + x) * .5 + .5) * 2); rc(q, x - 1, y - 8 + k, 3, 3, col); rc(q, x, y - 7 + k, 1, 1, cl); }); S.lum.push([x, y - 6, o.r || 26, col]); }
}

// ---------- l'arche : pierre du monde, runes, et ce qui a poussé dessus
function ctArche(S, c, cx, by, L, o = {}) {
  const P = L.pier, R = S.R, eteint = o.eteint, cy = by - 40, ri = 16, ro = 25, rune = eteint ? P[0] : '#c9a8ff', nb = '#f4f9ff', ang = (x, y) => (Math.atan2(y, x) + Math.PI) / (Math.PI / 9);
  for (let i = 0; i < 3; i++) { const w = 64 + i * 13, x = cx - w / 2, y = by + i * 4; rc(c, x - 1, y + 3, w + 2, 2, '#0006'); rc(c, x, y, w, 4, P[1]); rc(c, x, y + 1, w, 1, P[2]); rc(c, x, y, w, 1, P[3]); for (let k = 0; k < w; k += 13) rc(c, x + k + (i % 2) * 6, y + 1, 1, 3, P[0]); if (L.snow) for (let k = 0; k < w; k++) if (Math.abs(k - w / 2) > 12 && nAt(N4, k, i * 9) > .34) rc(c, x + k, y - 1, 1, 2, nb); }
  for (let y = cy - ro - 1; y < by; y++) for (let x = cx - ro - 1; x <= cx + ro + 1; x++) {
    const dx = x - cx, dy = y - cy, d = dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx); if (d < ri || d > ro + .4) continue;
    const z = dy < 0 ? ang(dx, dy) : 20 + dy / 9, a = Math.floor(z) + (dy >= 0 && dx > 0 ? 10 : 0), af = z % 1, h = hsh(a, 5 + L.fl) % 10;
    c.fillStyle = d < ri + 1 ? (eteint ? P[0] : '#8a5fd8') : d > ro - .8 || af < .12 ? P[0] : af < .26 || (dx < 0 && d > ro - 2.4) ? P[3] : (dx > 0 && d > ro - 3) || hsh(x, y) % 13 === 0 || h < 3 ? P[1] : P[2]; c.fillRect(x, y, 1, 1);
  }
  for (const s of [-1, 1]) { const X = Math.round(cx + s * 20.5); rc(c, X - 7, by - 4, 14, 4, P[1]); rc(c, X - 7, by - 4, 14, 1, P[3]); rc(c, X - 6, cy - 1, 12, 3, P[3]); rc(c, X - 6, cy + 2, 12, 1, P[0]); for (let i = 0; i < 3; i++) { const y = by - 30 + i * 9; rc(c, X - 1, y, 3, 1, rune); rc(c, X + (i % 2 ? -1 : 1), y, 1, 4, rune); rc(c, X, y + 3, 2, 1, rune); } }
  rc(c, cx - 5, cy - ro - 4, 10, 11, P[0]); rc(c, cx - 4, cy - ro - 3, 8, 9, P[2]); rc(c, cx - 4, cy - ro - 3, 8, 1, P[3]); rc(c, cx - 2, cy - ro - 1, 4, 5, eteint ? P[0] : '#7fe7d2'); if (!eteint) rc(c, cx - 1, cy - ro, 1, 2, '#f0fffb');
  // ce que le lieu a laissé dessus
  if (L.snow) {
    for (let x = -23; x <= 23; x++) if (Math.abs(x) > 5) rc(c, cx + x, cy - Math.sqrt((ro + 1) ** 2 - x * x) - 1, 1, 2 + nAt(N4, x + 40, 7) * 4 * (1 - Math.abs(x) / 34), nb); rc(c, cx - 6, cy - ro - 6, 12, 3, nb);
    for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5, h = 3 + R() * 6; for (let j = 0; j < h; j++) rc(c, cx + x, cy - Math.sqrt(ri * ri - x * x) + j, j < h / 2 ? 2 : 1, 1, j % 2 ? '#d8f0ff' : '#a8d4f0'); }
  } else if (['herbe', 'vase', 'aube'].includes(L.mat)) {
    const M = xh(ctMoyenne(L)), V = L.mat === 'vase' ? ['#1f3a30', '#3c6448', '#6c8c50'] : [mxh(M, '#0c2018', .6), M, mxh(M, '#f4f0b0', .3)];
    for (let i = 0; i < 46; i++) { const a = Math.PI + R() * Math.PI * (R() < .5 ? .38 : 1), y0 = cy + Math.sin(a) * ro, x0 = cx + Math.cos(a) * ro; rc(c, x0 - 1, y0 - 1, 3, 2, V[R() * 3 | 0]); if (R() < .3) for (let j = 0; j < 5 + R() * 13; j++) rc(c, x0 + Math.sin(j * .7), y0 + j, 1, 1, V[j % 3 ? 1 : 0]); }
    if (L.mat === 'aube') for (let i = 0; i < 14; i++) { const a = Math.PI + R() * Math.PI, x = cx + Math.cos(a) * ro, y = cy + Math.sin(a) * ro; rc(c, x - 1, y - 1, 3, 3, '#f6b4c8'); rc(c, x, y, 1, 1, '#fff6d8'); }
  } else if (L.mat === 'chair') for (let i = 0; i < 5; i++) { let x = cx + (i % 2 ? 1 : -1) * (19 + R() * 5); for (let j = 0; j < 40; j++) { x += (R() - .5) * 2; rc(c, x, by - j, 2, 1, j % 4 ? '#8a30b8' : '#e490ff'); } }
  else if (L.mat === 'brise') for (let i = 0; i < 4; i++) { let x = cx + (i % 2 ? 1 : -1) * (18 + R() * 5), y = by - R() * 8; for (let j = 0; j < 18; j++) { x += (R() - .5) * 2.4; rc(c, x, y - j * 1.6, 1, 2, L.glow); } }
  else if (L.mat === 'sable') for (let i = 0; i < 16; i++) rc(c, cx + (i % 2 ? 1 : -1) * (17 + R() * 7), by - R() * 22, 2, 2, ['#f6b4c8', '#f0e4cc', '#e89a6a'][i % 3]);
  else if (L.mat === 'pierre') for (const [x, y, h, p] of [[-24, 0, 16, -.5], [25, 0, 12, .5], [-20, -56, 9, -.4], [21, -54, 11, .4]]) ctCristal(c, cx + x, by + y, h, CGEL, p);
  const dans = (x, y) => (y < 0 ? Math.hypot(x, y) : Math.abs(x)) < ri - .2;
  if (eteint) { for (let y = -ri; y < 40; y++) for (let x = -ri + 1; x < ri; x++) if (dans(x, y)) rc(c, cx + x, cy + y, 1, 1, nAt(N8, x + 40, y + 40) > .56 ? '#141c26' : '#0d131c'); for (let j = 0, x = -4; j < 44; j++) { x += (R() - .5) * 3; rc(c, cx + x, cy - 12 + j, 1, 1, '#2c3846'); } return; }
  const w = ri * 2, im = mkCanvas(w, 56), q = im.getContext('2d'), d = q.createImageData(w, 56), V = ['#1c0f3c', '#3c2478', '#6a44b8', '#9a6fe8', '#c9a8ff', '#f4ecff'].map(hx); let der = -9;
  S.an.push((g2, t) => {
    if (Math.abs(t - der) > 2) {
      der = t; for (let y = 0; y < 56; y++) for (let x = 0; x < w; x++) {
        const dx = x - ri + .5, i = (y * w + x) * 4; if (!dans(dx, y - ri)) { d.data[i + 3] = 0; continue; }
        const ey = (y - 28) / 1.7, r = Math.hypot(dx, ey), a = Math.atan2(ey, dx), p = V[Math.max(0, Math.min(5, Math.round(Math.sin(a * 2 + r * .42 - t * .05) * 1.2 + Math.sin(a * 3 - r * .2 + t * .03) * .6 + (1 - r / 18) * 2.6 + 1.1 + tr(x, y))))]; d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255;
      } q.putImageData(d, 0, 0);
    }
    g2.drawImage(im, cx - ri, cy - ri); g2.globalCompositeOperation = 'lighter'; const k = .75 + Math.sin(t * .04) * .15; g2.globalAlpha = k * .6; g2.drawImage(ctLueur('#8a5fe8', 58), cx - 58, cy - 50); g2.globalAlpha = k; g2.drawImage(ctLueur('#a070ff', 60, 15), cx - 60, by - 3); g2.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 16; i++) { const z = (t * .006 + i * .0625) % 1, e = i % 4 ? 1 : 2; g2.globalAlpha = Math.min(1, (1 - z) * 1.6); rc(g2, cx + Math.sin(i * 2.4 + z * 3) * (8 + z * 26), by - 4 - z * 66, e, e, i % 3 ? '#c9a8ff' : '#7fe7d2'); } g2.globalAlpha = 1;
  });
}

// ---------- montage : une scène = un fond fixe + ce qui bouge, dans la fente entre le titre et les boutons
const VIGN = {};
function ctVignette(W, H) {
  if (VIGN[W]) return VIGN[W]; const v = mkCanvas(W, H), q = v.getContext('2d'), d = q.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.max(0, Math.hypot((x - W / 2) / (W * .62), (y - H * .52) / (H * .78)) - .62), i = (y * W + x) * 4; d.data[i] = 8; d.data[i + 1] = 12; d.data[i + 2] = 20; d.data[i + 3] = Math.min(190, Math.max(0, Math.floor(e * 7 + tr(x, y))) * 43); }
  q.putImageData(d, 0, 0); return VIGN[W] = v;
}
function ctScene(kind, o = {}, W = 296) {
  const H = CT.H, fl = o.fl || DG?.fl || save?.dun?.fl || 1, S = { W, H, kind, o, fl, an: [], lum: [], foc: 58, R: rng(hsh(kind.length * 31 + fl * 7, 5 + fl)) }, b = mkCanvas(W, H), c = b.getContext('2d'); c.imageSmoothingEnabled = false;
  PEINT[kind](S, c); const v = ctVignette(W, H);
  S.joue = (g2, t, h = H) => {
    g2.save(); g2.translate(0, -Math.max(0, Math.min(H - h, Math.round(S.foc - h / 2)))); g2.drawImage(b, 0, 0); for (const f of S.an) f(g2, t);
    g2.globalCompositeOperation = 'lighter'; for (const [x, y, r, col] of S.lum) { g2.globalAlpha = .6 + Math.sin(t * .06 + x) * .1; g2.drawImage(ctLueur(col, r), Math.round(x - r), Math.round(y - r)); } g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over';
    if (S.dessus) S.dessus(g2, t); g2.drawImage(v, 0, 0); g2.restore();
  };
  return S;
}
function ctAnime(S, cv2) {
  const g2 = cv2.getContext('2d'); let der = 0; cv2.ctS = S; const joue = t => { g2.imageSmoothingEnabled = false; S.joue(g2, t, cv2.height); }; joue(300);
  const pas = now => { if (!cv2.isConnected || cv2.ctS !== S) return; if (now - der > 45 && cv2.offsetParent) { der = now; joue(now / 16.7); } requestAnimationFrame(pas); }; requestAnimationFrame(pas);
}
// une peinture qui échoue ne doit jamais bloquer un menu : on passe à la scène simple
function ctPeint(kind, o, W) { try { return ctScene(PEINT[kind] ? kind : 'rencontre', o, W); } catch (e) { console.warn('carte ' + kind + ' : ' + e.stack); return ctScene('simple', o, W); } }
function ctFente() { const p = $('#win .panel'); let f = p.querySelector('.carte'); if (!f) { f = document.createElement('div'); f.className = 'carte'; p.insertBefore(f, p.querySelector('.wbody')); } return f; }
function ctMonte(kind, o = {}, h = CT.H) {
  const f = ctFente(), W = $('#win').classList.contains('wide') ? 448 : 296, S = ctPeint(kind, o, W), ligne = typeof o.ligne === 'function' ? o.ligne(S) : o.ligne ?? S.ligne;
  f.innerHTML = `<canvas width="${W}" height="${h}" role="img" aria-label="${esc(ligne || 'Illustration')}"></canvas>${ligne ? `<p>${o.qui ? `<b>${esc(o.qui)} :</b> ` : ''}${esc(ligne)}</p>` : ''}`; window.CARTE = { kind, o }; const cv2 = f.querySelector('canvas'), b = $('#win .wbody');
  // la fenêtre tient toujours à l'écran : si les boutons débordent, c'est l'image qui se réduit
  const p = f.querySelector('p'), tient = () => b.scrollHeight <= b.clientHeight + 1; let ok = 0;
  for (const x of [104, 92, 80]) if (!ok && x <= h) { cv2.height = x; ok = tient(); }
  if (!ok && h > 56) { p?.remove(); for (const x of [104, 92, 80, 68, 56]) if (!ok) { cv2.height = x; ok = tient(); } } else if (!ok) cv2.height = h; ctAnime(S, cv2);
}

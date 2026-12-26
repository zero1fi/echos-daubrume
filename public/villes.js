// Échos d'Aubrume : les cinq grandes villes au niveau 0. Réglages, bâtiments, sol, rendu. Les plans sont dans villes-plans.js.
// Tout est dessiné par le moteur. Le sol est peint par morceaux de 16 cases, seulement autour du joueur :
// une ville énorme ne coûte pas plus cher à l'écran qu'un étage de la tour.

// ---------- réglages des villes
// mat : couleurs du sol, toits / murs : palettes des maisons [sombre, moyen, clair], arbres : teinte et espèces, b : ambiance (comme PLACES dans decor.js)
const VILLES = {
  valombre: { nom: 'Valombre', w: 128, h: 100, seed: 11, musique: 'village',
    mat: { herbe: [96, 138, 82], pave: [150, 136, 128], dalle: [196, 180, 152], planche: [142, 100, 66], terre: [160, 130, 92], sable: [200, 182, 140], eau: [44, 92, 116], brique: [156, 98, 78] },
    toits: [['#5a2430', '#94404a', '#c4665e'], ['#2c3a56', '#48608a', '#7290b4'], ['#4a3426', '#7c573a', '#a87c50'], ['#274a48', '#3f7670', '#68a394'], ['#4c2f52', '#7a4f7e', '#a67aa4']],
    murs: [['#b09a76', '#dcc9a0', '#f0e2c0'], ['#9a8a80', '#c8b8a8', '#e2d6c6'], ['#8a6444', '#b08658', '#caa274'], ['#a08c8c', '#d0bcb4', '#e8d8cc']], tex: ['colomb', 'platre', 'brique', 'colomb'], formes: ['pente', 'pignon', 'pente', 'pignon'], lampe: 'fer',
    arbres: ['none', ['tree', 'tree', 'treeY', 'pine']], b: { amb: [.9, .8, .8], wash: ['255,170,96', .09], fog: ['240,210,190', .08], wx: [['pollen', .5], ['leaf', .25], ['flies', .35]], rays: ['255,206,140', .12], clouds: .16, sun: [.7, .42, .28], wet: .05, sheen: .05, vig: ['40,20,40', .4], deep: '24,22,40', snd: ['cloche'], fg: 'feuilles' } },
  ondee: { nom: 'Port-Ondée', w: 124, h: 96, seed: 23, musique: 'village', tempo: .88,
    mat: { herbe: [78, 116, 104], pave: [112, 124, 142], dalle: [138, 150, 164], planche: [116, 94, 80], terre: [132, 120, 104], sable: [172, 166, 148], eau: [30, 72, 104], brique: [120, 100, 104] },
    toits: [['#1f3450', '#35577e', '#5d86ac'], ['#2c3f46', '#4a6670', '#7796a0'], ['#54303a', '#86505a', '#b27a7a']], murs: [['#8fa6b2', '#c6d6dc', '#e6f0f0'], ['#7a94a8', '#a8c2d0', '#cfe2e8'], ['#a08a80', '#cdbab0', '#e6dad0']], tex: ['planche', 'platre', 'planche'], formes: ['pignon', 'pente'], lampe: 'tempete',
    arbres: ['hue-rotate(28deg) saturate(.6) brightness(.82)', ['pine', 'tree', 'pineD']], b: { amb: [.68, .78, .9], wash: ['70,120,170', .07], fog: ['176,200,220', .24], wx: [['rain', .7]], rays: null, clouds: .12, sun: [.2, .3, .16], wet: .36, sheen: .24, vig: ['6,22,44', .55], deep: '8,24,40', snd: ['vague', 'vent'], fg: 'corde' } },
  sylve: { nom: 'Sylvelueur', w: 124, h: 100, seed: 37, musique: 'maison',
    mat: { herbe: [62, 112, 88], pave: [92, 110, 100], dalle: [112, 132, 116], planche: [126, 96, 66], terre: [112, 98, 72], sable: [140, 136, 104], eau: [26, 84, 92], brique: [100, 84, 70] },
    toits: [['#7a2838', '#b84450', '#e2797a'], ['#2c5a4c', '#448a70', '#76bc98'], ['#5a3a6a', '#8a5c9c', '#b98cc6'], ['#8a5a24', '#c08a3c', '#e4ba6a']], murs: [['#8c7a5c', '#c0ac84', '#dccca6'], ['#6a4a32', '#94694a', '#b68a64']], tex: ['platre', 'planche'], formes: ['champi', 'champi', 'pignon'], lampe: 'bocal',
    arbres: ['hue-rotate(14deg) saturate(.95) brightness(.8)', ['tree', 'pine', 'tree', 'pineD']], b: { amb: [.52, .7, .74], wash: ['60,140,120', .07], fog: ['130,200,180', .24], wx: [['flies', 1.3], ['turq', .9], ['wisp', .2]], rays: ['150,230,200', .12], clouds: 0, sun: [.3, .4, .2], wet: .08, sheen: 0, vig: ['2,20,22', .6], deep: '2,18,20', snd: ['feuilles', 'bulles'], fg: 'feuilles' } },
  azur: { nom: 'Pic-Azur', w: 124, h: 100, seed: 41, musique: 'maison', tempo: 1.1, neige: 1,
    mat: { herbe: [206, 219, 236], pave: [134, 146, 176], dalle: [164, 178, 206], planche: [128, 104, 92], terre: [176, 182, 200], sable: [200, 206, 220], eau: [86, 150, 190], brique: [120, 124, 152], falaise: [92, 100, 138], glace: [156, 206, 232] },
    toits: [['#2e3f6c', '#4c66a2', '#7f9acc'], ['#4a3a66', '#6f5a94', '#a08cc4'], ['#31566a', '#4f8298', '#86b4c6']], murs: [['#6c7290', '#98a0bc', '#bcc4da'], ['#70543e', '#987656', '#b89674']], tex: ['pierre', 'planche'], formes: ['pignon', 'pente', 'pignon'], lampe: 'cristal',
    arbres: ['hue-rotate(40deg) saturate(.4) brightness(1.15)', ['pine', 'pineD', 'pine']], b: { amb: [.82, .88, 1.02], wash: ['120,160,255', .05], fog: ['214,230,252', .2], wx: [['snow', .8], ['spark', .5]], rays: ['200,222,255', .12], clouds: .1, sun: [.6, .4, .2], wet: 0, sheen: .07, vig: ['24,40,80', .5], deep: '38,54,92', snd: ['vent', 'cristal'], fg: 'stal' } },
  feste: { nom: 'Festelune', w: 124, h: 100, seed: 53, musique: 'boutique', tempo: 1.08,
    mat: { herbe: [86, 112, 118], pave: [140, 112, 142], dalle: [190, 152, 166], planche: [152, 104, 80], terre: [170, 134, 120], sable: [214, 182, 160], eau: [60, 70, 136], brique: [168, 100, 116], mosa: [204, 146, 150] },
    toits: [['#7c2444', '#c24468', '#f08a94'], ['#285a7a', '#3f8fb0', '#7fcbd8'], ['#8a5a20', '#d09a3c', '#f4d07c'], ['#4a3a80', '#7560b8', '#a99ae0'], ['#2c6a56', '#46a080', '#86d4ac']], murs: [['#b48e8e', '#e8c8bc', '#fae6d8'], ['#8a78a0', '#bca8cc', '#dccce6'], ['#a89468', '#dcc894', '#f2e4bc']], tex: ['platre', 'colomb', 'platre'], formes: ['tente', 'pente', 'tente', 'dome'], lampe: 'papier',
    arbres: ['hue-rotate(-64deg) saturate(1.1)', ['treeY', 'tree', 'treeY']], b: { amb: [.66, .56, .82], wash: ['255,120,170', .06], fog: ['220,160,210', .13], wx: [['petal', .6], ['lantern', .8], ['flies', .3]], rays: null, clouds: 0, sun: [.2, .35, .22], wet: .06, sheen: .1, vig: ['36,8,50', .55], deep: '26,12,44', snd: ['cloche'], fg: 'corde' } },
};
const vId = k => 'v_' + k, cityOf = id => id?.startsWith('v_') && VILLES[id.slice(2)] ? id.slice(2) : null;
const V = { tout: 0, vis: null, vt: -1 }, CK = 16, CKP = 256, INK = '#1b1420';
const VM = ['herbe', 'pave', 'dalle', 'planche', 'terre', 'sable', 'eau', 'brique', 'falaise', 'glace', 'mosa', 'marche'], VMI = Object.fromEntries(VM.map((k, i) => [k, i]));
for (const [k, C] of Object.entries(VILLES)) PLACES[vId(k)] = { mat: 'herbe', fond: null, deco: [], dens: 0, lamp: null, ...C.b, snow: C.neige };

// ---------- petits dessins : un canvas enregistré comme une planche de tuiles
// objets dessinés en aplats : on leur donne le relief des tuiles du jeu (lumière en haut à gauche, ombre bleutée en bas à droite, grain fixe, contour d'encre)
const VPLAT = /^(vo_(banc|bancpierre|puitsv|filet|cristaux|source|stele|barriere|statue|parapet|scene|barv|barh|barque)|m_(bureau|porte|paillasson))$/;
function vRelief(x, w, h, k) {
  const d = x.getImageData(0, 0, w, h), p = d.data, o = new Uint8ClampedArray(p), A = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : p[(j * w + i) * 4 + 3], L = (i, j) => { const q = (j * w + i) * 4; return p[q] * .3 + p[q + 1] * .59 + p[q + 2] * .11; };
  const vide = (i, j) => A(i, j) < 60, encre = (i, j) => !vide(i, j) && L(i, j) < 46, bord = (i, j) => vide(i, j) || encre(i, j), sd = [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = (j * w + i) * 4; if (vide(i, j)) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !vide(i + a, j + b) && !encre(i + a, j + b) && A(i + a, j + b) > 200)) { o[q] = 20; o[q + 1] = 16; o[q + 2] = 24; o[q + 3] = 255; } continue; }
    if (encre(i, j) || p[q + 3] < 200) continue;
    let f = 0; if (bord(i, j - 1)) f += 2; else if (bord(i, j - 2)) f += 1; if (bord(i, j + 1)) f -= 2; if (bord(i - 1, j)) f += 1; if (bord(i + 1, j)) f -= 1;
    const n = Math.abs((i * 374761393 + j * 668265263 + sd) ^ (i * j * 1274126177)) % 17; if (!f) f = n === 0 ? -1 : n === 1 ? 1 : 0;
    const t = f > 0 ? Math.min(f, 3) * .09 : 0, s = f < 0 ? Math.min(-f, 3) * .12 : 0;
    o[q] = p[q] + (255 - p[q]) * t - p[q] * s; o[q + 1] = p[q + 1] + (246 - p[q + 1]) * t - p[q + 1] * s; o[q + 2] = p[q + 2] + (220 - p[q + 2]) * t - p[q + 2] * s * .55;
  }
  x.putImageData(new ImageData(o, w, h), 0, 0);
}
function vSprite(k, w, h, fn) { if (OBJ[k]) return k; const c = mkCanvas(w, h), x = c.getContext('2d'); fn((X, Y, W, H, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); }, x); if (VPLAT.test(k)) vRelief(x, w, h, k); IMG['tiles/' + k] = c; OBJ[k] = [k, 0, 0, w, h]; return k; }

// ---------- bâtiments : w, h en cases, mh = hauteur du mur en cases, d = case de la porte, dl = largeur de la porte
function batC(s) {
  const W = s.w * 16, H = s.h * 16, c = mkCanvas(W, H), x = c.getContext('2d'), R = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h)); }, r = rng(s.seed || 1);
  const [t0, t1, t2] = s.toit, [m0, m1, m2] = s.mur, b0 = '#4a3022', b1 = '#7a5234', mh = s.mh * 16, y0 = H - mh, round = s.forme === 'champi' || s.forme === 'tente', mx = round ? Math.round(W * .13) : 4, mw = W - mx * 2, rh = y0 + 5;
  const mur = (X, Y, w, h) => {
    R(X, Y, w, h, m1);
    if (s.tex === 'brique' || s.tex === 'pierre') for (let j = 0, k = 0; j < h; j += 5, k++) { R(X, Y + j, w, 1, m0); for (let i = (k & 1) * 5; i < w; i += 10) { R(X + i, Y + j, 1, 5, m0); if (r() < .3 && i + 7 < w) R(X + i + 2, Y + j + 2, 5, 2, m2); } }
    else if (s.tex === 'planche') for (let i = 0; i < w; i += 5) { R(X + i, Y, 1, h, m0); if (r() < .5) R(X + i + 2, Y + r() * (h - 5), 1, 5, m2); }
    else for (let i = 0; i < w * h / 70; i++) R(X + r() * (w - 2), Y + r() * (h - 1), 2, 1, r() < .5 ? m2 : m0);
    if (s.tex === 'colomb') { const n = Math.max(1, Math.round(w / 24)); for (let i = 0; i <= n; i++) R(X + Math.min(i * w / n, w - 3), Y, 3, h, b0); R(X, Y + h - 20, w, 2, b0); R(X, Y, w, 2, b0); }
  };
  R(mx, y0 - 8, mw, mh + 8, INK); mur(mx + 1, y0 - 8, mw - 2, mh + 7); R(mx + 1, H - 5, mw - 2, 4, '#6a6270'); for (let i = mx + 3; i < W - mx - 8; i += 9) R(i, H - 5, 6, 2, '#8d8694');
  R(W - mx - 5, y0, 4, mh - 5, '#00000022');
  const fen = (X, Y, w = 11, h = 10) => { R(X - 1, Y - 1, w + 2, h + 2, b0); R(X, Y, w, h, '#f7c873'); R(X, Y, w, 4, '#ffe6a6'); R(X + 5, Y, 1, h, b0); R(X, Y + 5, w, 1, b0); R(X - 2, Y + h + 1, w + 4, 2, b1); if (s.fleurs && r() < .7) for (let i = -1; i < w; i += 2) R(X + i, Y + h - 1 + (i & 1), 2, 2, ['#f2a0c8', '#f4cf62', '#e2797a', '#7ec08a'][r() * 4 | 0]); };
  const dl = s.dl || 1, dx = s.d * 16 + 1, dw = dl * 16 - 2;
  if (!s.aveugle) for (let e = 0; e * 22 + 22 < mh + 4; e++) for (let X = mx + 7; X + 11 < W - mx - 4; X += 19) { if (!e && X + 13 > dx - 3 && X < dx + dw + 4) continue; fen(X, H - 24 - e * 22); }
  // porte, et lumière à l'intérieur si on peut entrer
  R(dx - 1, H - 21, dw + 2, 21, INK); R(dx, H - 20, dw, 20, b0);
  if (s.ouvert) { R(dx + 2, H - 18, dw - 4, 18, '#f2b860'); R(dx + 2, H - 18, dw - 4, 5, '#ffdf9a'); R(dx + 3, H - 8, dw - 6, 8, '#c9823e'); } else { R(dx + 2, H - 18, dw - 4, 18, b1); for (let i = 4; i < dw - 2; i += 4) R(dx + i, H - 18, 1, 18, b0); R(dx + dw - 5, H - 9, 2, 2, '#f4cf62'); }
  R(dx - 2, H - 2, dw + 4, 2, '#a49cae');
  // toit
  if (s.forme === 'pente') {
    for (let k = 0, Y = 3; Y < rh; Y += 5, k++) { const q = Math.round((1 - Y / rh) * 9), X = q + 1, w = W - q * 2 - 2; R(q, Y - 1, W - q * 2, 6, INK); R(X, Y, w, 5, t1); R(X, Y, w, 1, t2); R(X, Y + 4, w, 1, t0); for (let i = k & 1 ? 4 : 0; i < w; i += 8) { R(X + i, Y + 1, 1, 3, t0); if (r() < .16 && i + 6 < w) R(X + i + 2, Y + 2, 4, 1, t2); } R(X, Y, 3, 5, t2); R(W - q - 5, Y, 4, 5, t0); }
    R(8, 0, W - 16, 5, INK); R(9, 1, W - 18, 3, t2); R(9, 3, W - 18, 1, t1); R(0, rh - 1, W, 4, INK); R(1, rh, W - 2, 2, b1); R(mx + 1, rh + 3, mw - 2, 3, '#00000044');
  } else if (s.forme === 'pignon') {
    const sl = Math.min(.8, (rh - 14) / W), len = Math.round(rh - W / 2 * sl);
    for (let X = 0; X < W; X++) {
      const d = Math.abs(X - W / 2 + .5), yt = Math.round(d * sl), yb = yt + len, L = X < W / 2, j = Math.round(d); R(X, yt, 1, len + 4, INK);
      for (let Y = yt + 1; Y < yb; Y++) { const k = Math.floor((Y - yt) / 6), e = (Y - yt) % 6, joint = (j + k * 4) % 9 === 0; R(X, Y, 1, 1, e === 5 || joint ? t0 : L ? (e ? t1 : t2) : e > 1 ? t0 : t1); if (!L && e > 1 && e < 5 && !joint && (X + Y) & 1) R(X, Y, 1, 1, t1); }
      R(X, yb, 1, 3, b1); R(X, yb + 2, 1, 1, b0); R(X, yt + 1, 1, 1, t2);
      if (X > mx && X < W - mx - 1 && yb + 3 < y0 - 8) { R(X, yb + 3, 1, y0 - 8 - yb - 3, m1); } if (X > mx && X < W - mx - 1) R(X, yb + 3, 1, 2, '#00000044');
    }
    const fy = len + 11; if (fy + 11 < H - 26 - (mh > 40 ? 22 : 0)) { R(W / 2 - 6, fy - 1, 12, 11, b0); R(W / 2 - 5, fy, 10, 9, '#f7c873'); R(W / 2 - 5, fy, 10, 3, '#ffe6a6'); R(W / 2 - 1, fy, 1, 9, b0); }
  } else if (s.forme === 'champi' || s.forme === 'dome') {
    const ch = s.forme === 'champi', cy = rh, a = W / 2 - 1, b = rh - 2;
    for (let Y = 1; Y <= cy + (ch ? 5 : 1); Y++) { const v = Y <= cy ? (cy - Y) / b : (Y - cy) * .1, q = Math.round(a * (Y <= cy ? Math.sqrt(Math.max(0, 1 - v * v)) : 1 - v * .5)); R(W / 2 - q - 1, Y, q * 2 + 2, 1, INK); R(W / 2 - q, Y, q * 2, 1, t1); R(W / 2 - q, Y, q * .5, 1, v > .25 ? t2 : t1); R(W / 2 + q * .45, Y, q * .55, 1, t0); if (!ch && Y % 7 === 0) R(W / 2 - q, Y, q * 2, 1, t0); }
    if (ch) { for (let i = 0; i < W / 9; i++) { const an = r() * 3.14, k = .25 + r() * .62, X = W / 2 + Math.cos(an) * a * k, Y = cy - Math.sin(an) * b * k, z = 2 + r() * 5 | 0; R(X - z, Y - z * .6, z * 2, z * 1.2, '#f4ead8'); R(X - z + 1, Y - z * .6 - 1, z * 2 - 2, z * 1.2 + 2, '#f4ead8'); } R(mx - 2, cy + 5, mw + 4, 3, '#00000055'); for (let i = 4; i < W - 4; i += 5) R(i, cy + 1, 1, 4, '#e6d0c0'); }
    else { R(W / 2 - 2, 0, 4, 5, '#f4cf62'); R(0, cy, W, 3, INK); R(1, cy + 1, W - 2, 1, t2); }
  } else if (s.forme === 'tente') {
    for (let Y = 4; Y < rh + 6; Y++) { const k = (Y - 4) / (rh + 2), q = Math.max(1, Math.round((W / 2 - 1) * (k < .72 ? k * k * 1.15 + k * .22 : .755 + (k - .72) * .87))); for (let X = -q; X <= q; X++) { const z = Math.floor((X / q + 1) * 4.99); R(W / 2 + X, Y, 1, 1, Math.abs(X) >= q ? INK : z & 1 ? (z > 6 ? '#cdb9ac' : '#f6ead6') : z > 6 ? t0 : z < 2 ? t2 : t1); } }
    for (let X = 1; X < W - 1; X++) { const h = 3 + Math.round(Math.abs(Math.sin(X / 5)) * 4); R(X, rh + 4, 1, h, (X / 10 | 0) & 1 ? '#f6ead6' : t1); R(X, rh + 4 + h, 1, 1, INK); }
    R(W / 2 - 1, 0, 1, 8, INK); R(W / 2 + 1, 0, 8, 4, t2); R(W / 2 + 1, 4, 5, 1, t1);
  } else { // toit-terrasse à verrière
    R(0, 0, W, rh + 3, INK); R(1, 1, W - 2, rh, t1); R(1, 1, W - 2, 3, t2); R(1, rh - 4, W - 2, 5, t0); R(5, 7, W - 10, rh - 15, INK);
    for (let i = 6; i < W - 16; i += 12) for (let j = 8; j < rh - 16; j += 10) { R(i, j, 11, 9, '#5aa6b8'); R(i, j, 11, 3, '#a8e4e6'); R(i + 1, j + 5, 4, 1, '#e8ffff'); }
  }
  if (s.chem) { const X = s.forme === 'pignon' ? W * .18 : W * .72, Y = s.forme === 'pignon' ? rh * .16 : 2; R(X, Y, 11, 17, INK); R(X + 1, Y + 1, 9, 15, '#8a7a7c'); R(X + 1, Y + 5, 9, 1, '#5e5258'); R(X + 1, Y + 10, 9, 1, '#5e5258'); R(X + 2, Y + 1, 7, 3, '#2a2028'); }
  if (s.neige) { const id = x.getImageData(0, 0, W, H), p = id.data; for (let X = 0; X < W; X++) { let Y = 0; while (Y < rh && !p[(Y * W + X) * 4 + 3]) Y++; if (Y >= rh) continue; const n = 5 + nAt(N8, X, s.seed * 9) * 9 | 0; for (let j = 1; j < n; j++) p.set(j > n - 3 ? [176, 198, 228, 255] : [240, 246, 255, 255], ((Y + j) * W + X) * 4); } x.putImageData(id, 0, 0); if (s.forme !== 'champi') for (let X = 2; X < W - 2; X += 3 + r() * 5) R(X, rh + 2, 1, 2 + r() * 5, '#dff2ff'); }
  if (s.store) { const Y = H - 29, n = mw - 2; for (let i = 0; i < n; i++) { const z = (i / 8 | 0) & 1; R(mx + 1 + i, Y, 1, 7, z ? '#f6ead6' : s.store); R(mx + 1 + i, Y + 7, 1, (i % 8 > 1 && i % 8 < 6) ? 2 : 1, z ? '#d8c8b4' : s.store); } R(mx, Y - 1, n + 2, 1, INK); R(mx + 1, Y + 9, n, 2, '#00000033'); }
  if (s.ens) { const X = s.d >= s.w / 2 ? dx - 22 : dx + dw + 6, Y = y0 + (s.store ? -8 : 3); R(X - 1, Y - 1, 18, 16, INK); R(X, Y, 16, 14, '#efe4c8'); R(X, Y + 12, 16, 2, '#c5b184'); (ICO[s.ens] || ICO.star).forEach((l, j) => [...l].forEach((k, i) => { if (k !== '.' && ICOL[k]) R(X + 2 + i, Y + 1 + j, 1, 1, ICOL[k]); })); }
  if (s.drap) for (const X of [mx + 5, W - mx - 13]) { R(X - 1, y0 - 2, 10, 20, INK); R(X, y0 - 2, 8, 19, s.drap); R(X, y0 - 2, 2, 19, '#ffffff44'); R(X + 2, y0 + 4, 4, 5, '#f6ead6'); R(X, y0 + 14, 2, 3, INK); R(X + 6, y0 + 14, 2, 3, INK); }
  if (s.cadran) { R(W / 2 - 9, 5, 18, 18, INK); R(W / 2 - 8, 6, 16, 16, '#efe4c8'); R(W / 2 - 1, 8, 1, 7, INK); R(W / 2, 14, 5, 1, INK); }
  s.plus?.(R, W, H, y0);
  return c;
}
function batK(s) { const k = 'b_' + s.cle; if (!OBJ[k]) { const c = batC(s); IMG['tiles/' + k] = c; OBJ[k] = [k, 0, 0, c.width, c.height]; } return k; }

// ---------- mobilier de rue : [largeur, hauteur, dessin]
// dessin pixel par pixel : une lettre = une couleur de la palette, K = encre, . = vide
const vPx = (R, rows, pal) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') R(x, y, 1, 1, r[x] === 'K' ? INK : pal[r[x]]); });
const VOBJ = {
  fer: [16, 44, R => vPx(R, ['.......KK.......', '......KlmK......', '....KKmmmmKK....', '...KmllllllmK...', '..KKKKKKKKKKKK..', '...KdKyyyyKdK...', '...KdKywwyKdK...', '...KdKywwyKdK...', '...KdKyyyyKdK...', '...KdKoyyoKdK...', '...KdKooooKdK...', '..KKKKKKKKKKKK..', '...KmmmmmmmmK...', '....KKKKKKKK....', '......KdlK......', '......KdlK......', '...KKK.KdlK.KKK.', '..KdK..KdlK..KdK', '...KK.KKdlKK.KK.', '.....KKKdlKKK...', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '.....KmmmmK.....', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '.....KmmmmK.....', '......KdlK......', '......KdlK......', '......KdlK......', '......KdlK......', '.....KmmmmK.....', '....KdllllmK....', '....KdmmmmmK....', '...KKKKKKKKKK...', '...KdllllllmK...', '...KKKKKKKKKK...'], { d: '#3a3646', m: '#5c5868', l: '#8a86a0', y: '#ffd98a', w: '#fff6d8', o: '#e8a24e' })],
  tempete: [16, 44, R => vPx(R, ['..KKK...........', '..KmK...........', '..KmKKKKKKKKK...', '..KmmmmmmmmmK...', '..KmKKKKKKKKK...', '..KmK......K....', '..KmK.....KKK...', '..KmK....KmmmK..', '..KmK...KKKKKKK.', '..KmK...KbwwbbK.', '..KmK...KbwcbbK.', '..KmK...KbccbbK.', '..KmK...KbbbbbK.', '..KmK...KdbbbdK.', '..KmK...KKKKKKK.', '..KmK....KmmmK..', '..KmK.....KKK...', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '.KmmmK..........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '.KmmmK..........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '..KlK...........', '.KmmmK..........', 'KdmmmmK.........', 'KKKKKKK.........'], { m: '#6f5a4c', l: '#8c7460', d: '#4a3a30', b: '#7fd0ec', c: '#c8f4ff', w: '#f0ffff' })],
  bocal: [16, 44, R => vPx(R, ['......KKKK......', '.....KhhhhK.....', '....KKKKKKKK....', '...KhhhhhhhhK...', '...KKKKKKKKKK...', '..KgGGGGGGGGgK..', '..KgGGyGGGGGgK..', '..KgGyyyGGGGgK..', '..KgGGyGGGyGgK..', '..KgGGGGGyyygK..', '..KgGwGGGGyGgK..', '..KgGGGGGGGGgK..', '...KggggggggK...', '....KKKKKKKK....', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '.....vKhdK......', '....vvKhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdKv.....', '......KhdKvv....', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '......KhdK......', '.....KhhddK.....', '....KhhhdddK....', '....KddddddK....', '....KKKKKKKK....'], { h: '#94694a', d: '#5e4230', g: '#2c6a5e', G: '#5fd8b4', y: '#f4ffd0', w: '#ffffff', v: '#448a70' })],
  cristal: [16, 44, R => vPx(R, ['.......KK.......', '......KcbK......', '......KcbK......', '.....KccbdK.....', '.....KcwbdK.....', '....KccbbbdK....', '....KcwbbbdK....', '...KccbbbbddK...', '...KcwbbbbddK...', '...KccbbbbddK...', '...KcbbbbbddK...', '....KcbbbddK....', '....KcbbbddK....', '.....KbbbdK.....', '.....KbbddK.....', '......KbdK......', '......KbdK......', '.....KKKKKK.....', '....KsSSSSsK....', '....KKKKKKKK....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KsddsK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KsddsK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '.....KSsssK.....', '....KSSssssK....', '...KSsssssssK...', '...KssssssssK...', '...KKKKKKKKKK...'], { b: '#58b4e8', c: '#b4ecff', d: '#2f6ea8', w: '#eef6ff', s: '#7a82a4', S: '#a4acc8' })],
  papier: [16, 44, R => vPx(R, ['.....KKKKKK.....', '......KooK......', '...KKKKKKKKKK...', '..KrrRRRRRRrrK..', '.KrRRRppRRRRrK..', '.KrrrrrrrrrrrK..', '.KrRRpPPpRRRrK..', '.KrRRpPPpRRRrK..', '.KrrrrrrrrrrrK..', '.KrRRRppRRRRrK..', '..KrRRRRRRRrK...', '...KKKKKKKKKK...', '......KooK......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '......KdK.......', '.....KddddK.....', '.....KddddK.....', '.....KKKKKK.....'], { o: '#d09a3c', r: '#c24458', R: '#f06a78', p: '#ffd6a0', P: '#fff0d8', d: '#6a4a32' })],
  banc: [32, 18, R => { R(1, 2, 30, 7, INK); R(2, 3, 28, 2, '#b07a48'); R(2, 6, 28, 2, '#96643a'); R(1, 10, 30, 5, INK); R(2, 10, 28, 3, '#c08a54'); R(3, 14, 3, 3, INK); R(26, 14, 3, 3, INK); }],
  bancpierre: [32, 18, R => { R(1, 7, 30, 8, INK); R(2, 8, 28, 4, '#b4b8cc'); R(2, 8, 28, 1, '#e8eefa'); R(4, 13, 5, 4, '#7a809c'); R(23, 13, 5, 4, '#7a809c'); }],
  bac: [16, 16, R => vPx(R, ['...p.......y....', '..pcp.....ycy...', '...p...y...y....', '.r.g..ycy.g..p..', 'rcrGg.gyg.Gg.pcp', '.rgGgGgGgGgGgGp.', '.gGgsgGgsgGgsGg.', 'KKKKKKKKKKKKKKKK', 'KWWWWWWWWWWWWWWK', 'KwwwwwwwwwwwwwwK', 'KddddddddddddddK', 'KwwwKwwwwwwKwwwK', 'KwwwKwwwwwwKwwwK', 'KddddddddddddddK', '.KKKKKKKKKKKKKK.', '..K..........K..'], { W: '#b07a50', w: '#8a5a3c', d: '#6b4630', s: '#4a3424', g: '#4f9a5c', G: '#76bc6e', p: '#f2a0c8', y: '#f4cf62', r: '#e2797a', c: '#fff6dc' })],
  puitsv: [32, 32, R => { R(2, 14, 28, 16, INK); R(3, 15, 26, 14, '#8d8694'); R(3, 20, 26, 1, '#5e5868'); R(3, 25, 26, 1, '#5e5868'); R(7, 15, 18, 4, '#1c3a4a'); R(4, 2, 3, 14, INK); R(25, 2, 3, 14, INK); R(1, 0, 30, 5, INK); R(2, 1, 28, 3, '#94404a'); R(15, 5, 2, 8, '#c9a45c'); }],
  caisses: [27, 24, R => vPx(R, ['....KKKKKKKKKKK............', '....KWWWWWWWWWK............', '....KWnwwwwwndK............', '....KWwdwwwwwdK............', '....KWwwddwwwdK............', '....KWddddddddK............', '....KWwwwwwdwdK............', '....KWnwwwwwndK............', 'KKKKKKKKKKKKKKK............', 'KWWWWWWWWWWWWKK............', 'KWnwwwwwwwwndK.............', 'KWwdwwwwwwwwKKKKKKKKKKKKKKK', 'KWwwdwwwwwwwKWWWWWWWWWWWWWK', 'KWddddddddddKWnwwwwwwwwwndK', 'KWwwwwdwwwwwKWwddwwwwwwwwdK', 'KWwwwwwdwwwwKWwwddwwwwwwwdK', 'KWwwwwwwdwwwKWddddddddddddK', 'KWddddddddddKWwwwwwdwwwwwdK', 'KWwwwwwwwwdwKWwwwwwwdwwwwdK', 'KWnwwwwwwwwnKWwwwwwwwddwwdK', 'KdddddddddddKWddddddddddddK', 'KKKKKKKKKKKKKWnwwwwwwwwwndK', '............KdddddddddddddK', '............KKKKKKKKKKKKKKK'], { w: '#b4824c', W: '#d4a468', d: '#7a5234', n: '#3e2a1c' })],
  filet: [32, 24, R => { R(1, 4, 30, 2, INK); R(2, 4, 2, 18, INK); R(28, 4, 2, 18, INK); for (let y = 6; y < 18; y += 3) for (let x = 4; x < 28; x += 3) { R(x, y, 1, 1, '#c8d6dc'); R(x + 1, y + 1, 1, 1, '#8fa6b2'); } R(9, 9, 6, 3, '#e8a08a'); R(18, 12, 6, 3, '#9fc8dc'); }],
  barque: [64, 30, R => { R(1, 10, 62, 8, INK); R(4, 12, 56, 16, INK); R(2, 11, 60, 4, '#b07a50'); R(6, 16, 52, 9, '#86503a'); R(6, 21, 52, 2, '#5f3628'); R(10, 12, 44, 3, '#4e3424'); R(30, 0, 3, 14, INK); R(16, 11, 4, 4, '#c08a54'); R(42, 11, 4, 4, '#c08a54'); }],
  voilier: [96, 66, R => { R(5, 46, 86, 18, INK); R(1, 43, 94, 9, INK); R(2, 44, 92, 4, '#c6d6dc'); R(7, 49, 82, 12, '#35577e'); R(7, 56, 82, 2, '#1f3450'); R(46, 0, 4, 46, INK); R(47, 1, 2, 44, '#8c6a4c'); for (let y = 4; y < 38; y++) { const w = (y - 2) * .95; R(50, y, w, 1, y % 9 ? '#efe4c8' : '#c5b184'); R(45 - w * .8, y + 3, w * .8, 1, y % 9 ? '#e2d4b4' : '#b7a274'); } R(50, 0, 10, 4, '#d8504a'); }],
  cristaux: [32, 32, R => { for (const [x, h, w] of [[2, 14, 6], [9, 26, 8], [18, 18, 7], [25, 10, 5]]) { R(x - 1, 31 - h, w + 2, h + 1, INK); R(x, 32 - h, w, h - 1, '#4f9fd8'); R(x, 32 - h, w * .4, h - 1, '#b4ecff'); R(x + w * .3, 29 - h, w * .4, 3, '#b4ecff'); } R(0, 30, 32, 2, '#dfeaf8'); }],
  source: [64, 48, R => { R(2, 4, 60, 40, INK); R(0, 10, 64, 28, INK); R(3, 5, 58, 38, '#8d96b4'); R(1, 11, 62, 26, '#8d96b4'); R(7, 10, 50, 28, '#3f9aa8'); R(5, 14, 54, 20, '#3f9aa8'); R(10, 14, 20, 2, '#a6f0ea'); R(34, 24, 16, 2, '#a6f0ea'); R(5, 5, 20, 3, '#eef6ff'); R(40, 5, 18, 3, '#eef6ff'); }],
  champg: [32, 42, R => { R(11, 18, 10, 24, INK); R(12, 18, 8, 23, '#e6d8bc'); R(12, 18, 3, 23, '#fff6dc'); R(3, 6, 26, 14, INK); R(7, 2, 18, 5, INK); R(4, 7, 24, 11, '#3fa596'); R(8, 3, 16, 5, '#7fe7d2'); R(8, 9, 5, 3, '#e8fff6'); R(19, 7, 4, 3, '#e8fff6'); R(15, 12, 4, 3, '#e8fff6'); }],
  stele: [16, 26, R => { R(1, 2, 14, 22, INK); R(3, 0, 10, 3, INK); R(2, 3, 12, 20, '#8d96a4'); R(4, 1, 8, 3, '#a8b2be'); R(2, 3, 2, 20, '#b8c2cc'); for (const y of [7, 10, 13]) R(5, y, 7, 1, '#4e5866'); R(6, 17, 4, 3, '#7fe7d2'); }],
  barriere: [48, 24, R => { R(0, 4, 48, 5, INK); R(1, 5, 46, 3, '#b07a48'); R(0, 13, 48, 5, INK); R(1, 14, 46, 3, '#96643a'); for (const x of [2, 21, 41]) { R(x, 0, 5, 24, INK); R(x + 1, 1, 3, 22, '#7a5234'); } R(12, 2, 24, 14, INK); R(13, 3, 22, 12, '#efe4c8'); R(16, 6, 16, 1, '#2a2018'); R(16, 9, 12, 1, '#2a2018'); R(21, 11, 6, 2, '#d8452f'); }],
  statue: [32, 48, R => { R(3, 34, 26, 13, INK); R(4, 35, 24, 11, '#9a94a4'); R(4, 35, 24, 2, '#c4bece'); R(8, 39, 16, 3, '#c9a45c'); R(10, 8, 12, 27, INK); R(11, 14, 10, 20, '#8a8e9c'); R(11, 14, 3, 20, '#b4b8c6'); R(11, 4, 10, 10, INK); R(12, 5, 8, 8, '#a4a8b6'); R(9, 14, 14, 3, '#c4503f'); R(21, 16, 3, 12, '#8f3324'); R(4, 18, 7, 3, INK); R(1, 18, 6, 8, INK); R(2, 19, 4, 6, '#7fe7d2'); }],
  parapet: [16, 12, R => { R(0, 2, 16, 10, INK); R(0, 3, 16, 5, '#a49cae'); R(0, 3, 16, 1, '#cfc8d8'); R(0, 8, 16, 3, '#6a6270'); R(7, 3, 1, 8, '#6a6270'); }],
  scene: [112, 64, R => { R(0, 22, 112, 42, INK); R(1, 23, 110, 24, '#b07a50'); for (let i = 1; i < 111; i += 8) R(i, 23, 1, 24, '#86503a'); R(1, 47, 110, 16, '#7c2444'); for (let i = 1; i < 111; i += 12) R(i, 47, 6, 16, '#c24468'); R(0, 0, 112, 10, INK); for (let i = 1; i < 111; i++) { const z = (i / 9 | 0) & 1, h = 9 + Math.abs(Math.sin(i / 4.5)) * 6; R(i, 1, 1, h, z ? '#f4d07c' : '#c24468'); } R(1, 8, 5, 16, '#c24468'); R(106, 8, 5, 16, '#c24468'); }],
};
for (const k in VOBJ) vSprite('vo_' + k, ...VOBJ[k]);
const VLAMPE = { fer: '255,186,96', tempete: '150,226,255', bocal: '120,240,190', cristal: '120,200,255', papier: '255,140,130' };

// ---------- l'atelier du plan : les outils dont se sert chaque ville
function vAtelier(id) {
  const C = VILLES[id], W = C.w, H = C.h, R = rng(C.seed * 7919), ch = Array.from({ length: H }, () => Array(W).fill('.')), mt = new Uint8Array(W * H), occ = new Uint8Array(W * H);
  const m = { city: id, C, name: C.nom, bg: 'night_valley', music: C.musique, w: W, h: H, block: new Set(), doors: {}, signs: {}, seats: [], all: [], arbres: [], lamps: [], poi: { porte: [], banc: [], etal: [], rue: [], travail: [], parc: [], cafe: [] }, gc: {}, ck: new Map(), sorties: [], mons: [], lieux: {}, secrets: [], anim: [] };
  const In = (x, y) => x >= 0 && y >= 0 && x < W && y < H, I = (x, y) => y * W + x;
  const t = { m, W, H, R, ch, mt, occ, C, In,
    set(x, y, c, k) { x = Math.round(x); y = Math.round(y); if (!In(x, y)) return; ch[y][x] = c; if (k) mt[I(x, y)] = VMI[k]; },
    rect(x, y, w, h, c, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t.set(x + i, y + j, c, k); },
    disque(cx, cy, rx, ry, c, k, si) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && In(x, y) && (!si || si.includes(ch[y][x]))) t.set(x, y, c, k); },
    trait(pts, w, k = 'pave') { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [e, f] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b) * 2)); for (let j = 0; j <= n; j++) { const X = Math.round(a + (e - a) * j / n - (w - 1) / 2), Y = Math.round(b + (f - b) * j / n - (w - 1) / 2); for (let q = 0; q < w; q++) for (let p = 0; p < w; p++) if (In(X + p, Y + q)) t.set(X + p, Y + q, '=', ch[Y + q][X + p] === '~' ? 'planche' : mt[I(X + p, Y + q)] === VMI.planche && ch[Y + q][X + p] === '=' ? '' : k); } } },
    courbe(fn, a, b, w, k) { const pts = []; for (let i = a; i <= b + .01; i += (b - a) / Math.ceil((b - a) / 2)) pts.push(fn(i)); t.trait(pts, w, k); },
    anneau(cx, cy, rx, ry, w, k) { const pts = []; for (let i = 0; i <= 72; i++) pts.push([cx + Math.cos(i / 36 * Math.PI) * rx, cy + Math.sin(i / 36 * Math.PI) * ry]); t.trait(pts, w, k); },
    cadre(n) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.min(x, y, W - 1 - x, H - 1 - y) < n + (R() < .3 ? 1 : 0)) t.set(x, y, 'T', 'herbe'); },
    libre(x, y, w, h, herbe = true) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!In(i, j) || occ[I(i, j)] || (herbe ? ch[j][i] !== '.' && ch[j][i] !== 'F' : !'.=F'.includes(ch[j][i]))) return false; return true; },
    pris(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (In(i, j)) occ[I(i, j)] = 1; },
    obj(k, x, y, o = {}) { const s = OBJ[k], b = { k, x, y, w: Math.ceil(s[3] / 16), h: Math.ceil(s[4] / 16), ...o }; m.all.push(b); if (!b.deco) { const n = o.sol ?? 1; for (let j = b.h - n; j < b.h; j++) for (let i = 0; i < b.w; i++) { m.block.add((x + i) + ',' + (y + j)); if (o.act) m.doors[(x + i) + ',' + (y + j)] = o.act; } } t.pris(x, y, b.w, b.h); return b; },
    // un bâtiment : seule la partie basse bloque, on peut passer derrière le toit
    bat(s, x, y, o = {}) {
      const k = batK(s), dl = s.dl || 1, b = { k, x, y, w: s.w, h: s.h, bat: 1, chem: s.chem && (s.forme === 'pignon' ? [.24, .12] : [.77, .02]), col: s.toit, pte: [s.d, dl], ...o, door: [s.d + (dl > 1 ? (dl - 1) / 2 | 0 : 0), s.h - 1] }; m.all.push(b);
      const sol = o.sol ? Math.min(s.h, o.sol) : s.h - 1; // seule la première rangée du toit laisse passer, derrière la maison
      for (let j = s.h - sol; j < s.h; j++) for (let i = 0; i < s.w; i++) m.block.add((x + i) + ',' + (y + j));
      for (let q = 0; q < dl; q++) m.doors[(x + s.d + q) + ',' + (y + s.h - 1)] = o.act || 'v_toc';
      m.lamps.push({ x: (x + s.d + dl / 2) * 16, y: (y + s.h) * 16 - 4, r: 2.3, c: '255,186,96', s: x * 31 + y, k: 'porte' }); t.pris(x, y, s.w, s.h); m.poi.porte.push([x + s.d, y + s.h, 'down']); if (o.label) m.lieux[o.label] = b; return b;
    },
    // place un bâtiment important sur la rue la plus proche au sud, en dégageant la place
    grand(s, x, bas, o) { for (let j = bas - s.h + 1; j <= bas; j++) for (let i = x - 1; i <= x + s.w; i++) if (In(i, j) && ch[j][i] !== '=') t.set(i, j, '.', 'herbe'); return t.bat({ ouvert: 1, seed: x, ...s, cle: id + '_' + s.cle }, x, bas - s.h + 1, o); },
    // rend quelques maisons visitables, réparties dans la ville
    ouvre(n) { const l = m.all.filter(b => b.bat && b.sp && !b.act); for (let i = 0; i < n && l.length; i++) { const b = l[Math.floor((i + .5) / n * l.length)], act = `vi_${id}${i}`; b.act = act; b.k = batK({ ...b.sp, cle: b.sp.cle + 'o', ouvert: 1 }); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const k = x + ',' + y; if (m.doors[k] === 'v_toc') m.doors[k] = act; } m.lieux['Maison ' + (i + 1)] = b; } },
    lampe(x, y) { if (!In(x, y) || occ[I(x, y)] || !'.=F'.includes(ch[y][x])) return; t.obj('vo_' + C.lampe, x, y - 2, { lampe: 1 }); m.lamps.push({ x: x * 16 + 8, y: y * 16 - 14, r: 3, c: VLAMPE[C.lampe], s: x * 7 + y * 13, k: 'reverbere' }); },
    banc(x, y) { if (!t.libre(x, y, 2, 1, false)) return; m.all.push({ k: C.neige ? 'vo_bancpierre' : 'vo_banc', x, y, w: 2, h: 1, deco: 1 }); t.pris(x, y, 2, 1); for (const i of [0, 1]) { m.seats.push([x + i, y, 'down']); m.poi.banc.push([x + i, y, 'down']); } },
    arbre(x, y) { if (!In(x, y) || occ[I(x, y)] || !'.F'.includes(ch[y][x])) return; m.arbres.push([x, y]); m.block.add(x + ',' + y); occ[I(x, y)] = 1; },
    panneau(x, y, txt) { t.set(x, y, 'S'); m.signs[x + ',' + y] = txt; t.pris(x, y, 1, 1); },
    etal(x, y, rouge, act, label) { t.obj(rouge ? 'd_stall_red' : 'd_stall_blue', x, y, { act, label }); m.poi.etal.push([x, y + 2, 'up'], [x + 1, y + 2, 'up']); m.poi.travail.push([x, y, 'down']); },
    maison(forme, i = R() * 99 | 0) {
      const f = forme || C.formes[i % C.formes.length], q = i % 12, rond = f === 'champi' || f === 'tente', w = rond ? 5 : 4 + q % 3, mh = q % 4 === 0 && !rond ? 3 : 2, h = mh + (f === 'pignon' ? 4 : 3), d = rond ? w >> 1 : 1 + q % (w - 2);
      return { cle: `${id}_${f}_${q}`, w, h, mh, d, forme: f, toit: C.toits[q % C.toits.length], mur: C.murs[(q >> 1) % C.murs.length], tex: C.tex[(q >> 1) % C.tex.length], chem: q % 3 === 0 && !rond && f !== 'dome', fleurs: q % 2, neige: C.neige, seed: q + 3 };
    },
    // borde les rues de maisons : chaque porte donne sur une rue
    bordure(x0 = 4, y0 = 8, x1 = W - 5, y1 = H - 4, p = .92) {
      let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (ch[y][x] !== '=' || ch[y - 1][x] === '=' || R() > p) continue; const s = t.maison(), Y = y - s.h; if (x + s.w > x1 + 1 || !t.libre(x - 1, Y, s.w + 2, s.h)) continue;
        let ok = true; for (let i = 0; ok && i < s.w; i++) if (ch[y][x + i] !== '=') ok = false; if (ok) { t.bat(s, x, Y, { sp: s }); n++; x += s.w + (R() < .4 ? 1 : 0); }
      } return n;
    },
    lampes(pas = 7) { for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if ('.F'.includes(ch[y][x]) && !occ[I(x, y)] && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => ch[y + b][x + a] === '=') && !m.lamps.some(l => l.k === 'reverbere' && Math.abs(l.x / 16 - x) + Math.abs(l.y / 16 + 1 - y) < pas) && !t.portePres(x, y)) t.lampe(x, y); },
    portePres(x, y) { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (m.doors[(x + i) + ',' + (y + j)]) return true; return false; },
    verdure(p = .12, fl = .08) { // arbres, buissons, bacs et fleurs dans ce qui reste : jamais devant une porte, jamais deux obstacles collés
      for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
        if (ch[y][x] !== '.' || occ[I(x, y)] || t.portePres(x, y)) continue; const v = R();
        if (v < fl) ch[y][x] = 'F';
        else if (v < fl + p) { if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => ch[y + b][x + a] !== 'T' && !m.block.has((x + a) + ',' + (y + b)))) { const q = R(); if (q < .55) t.arbre(x, y); else t.obj(q < .7 ? 'd_bush' : q < .82 ? 'd_bush_flowers' : q < .9 ? 'd_barrel' : q < .95 ? 'd_crate' : 'vo_bac', x, y); } }
        else if (v < fl + p + .04) ch[y][x] = ',';
      }
    },
    sortie(cases, dest, txt) { m.sorties.push({ cases, dest, txt }); for (const [x, y] of cases) t.pris(x, y, 1, 1); },
    secret(k, x, y, o = {}) { m.secrets.push({ k, x, y, ...o }); t.pris(x, y, 1, 1); },
    mon(sp, x, y) { m.mons.push({ sp, x, y, hx: x, hy: y, fx: x, fy: y, t: 1, face: 'left', nolabel: true, libre: 1 }); },
  };
  return t;
}

// la case atteignable la plus proche
function vPres(m, x, y) { for (let r = 0; r < 24; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && m.vu[Y * m.w + X] && !m.sorties.some(s => s.cases.some(c => c[0] === X && c[1] === Y))) return [X, Y]; } return [...m.entree]; }
// ---------- fabrication, une seule fois, à la première visite
function vBuild(id) {
  const t = vAtelier(id), { m, ch, W, H, C } = t; VPLANS[id](t);
  m.rows = ch.map(r => r.join('')); m.mt = t.mt;
  m.warp = (x, y) => m.sorties.find(s => s.cases.some(c => c[0] === x && c[1] === y))?.dest || null;
  // ce qui est atteignable à pied depuis l'entrée : les lieux, les secrets et les trajets des citoyens n'utilisent que ça
  const vu = m.vu = new Uint8Array(W * H), q = [m.entree[1] * W + m.entree[0]]; vu[q[0]] = 1;
  for (let a = 0; a < q.length; a++) { const x = q[a] % W, y = q[a] / W | 0; for (const [i, j] of Object.values(DIRS)) { const X = x + i, Y = y + j, k = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || vu[k] || !WALK.includes(m.rows[Y][X]) || m.block.has(X + ',' + Y)) continue; vu[k] = 1; q.push(k); } }
  m.nbCases = q.length; const ok = (x, y) => vu[y * W + x];
  for (const k in m.poi) if (k !== 'travail') m.poi[k] = m.poi[k].filter(p => ok(p[0], p[1]));
  for (const s of m.secrets) [s.x, s.y] = vPres(m, s.x, s.y); for (const o of m.mons) { [o.x, o.y] = vPres(m, o.x, o.y); o.hx = o.fx = o.x; o.hy = o.fy = o.y; }
  for (const o of m.mons) loadMon(o.sp);
  m.all.sort((a, b) => a.y + a.h - b.y - b.h); m.portes = m.all.filter(o => o.label && o.door);
  Object.defineProperty(m, 'objs', { get: () => V.tout ? m.portes : vVis(m), set() {} });
  m.ents = (l, T) => vEnts(m, l, T); m.wetAt = (x, y) => vWetAt(m, x, y); m.wetView = (cx, cy, w, h) => vWetView(m, cx, cy, w, h); m.hasW = true; m.dep = depthMap(m); m.void = false;
  return m;
}
for (const k of Object.keys(VILLES)) Object.defineProperty(MAPS, vId(k), { configurable: true, get() { const m = vBuild(k); Object.defineProperty(MAPS, vId(k), { value: m, configurable: true, writable: true }); citPeupler(m); return m; } });

// ---------- ce qui est à l'écran
const vCadre = () => { const x0 = cam.x / Z / 16 - 2, y0 = cam.y / Z / 16 - 2; return [x0, y0, x0 + cv.width / Z / 16 + 4, y0 + cv.height / Z / 16 + 6]; };
function vVis(m) { if (V.vt === tick && V.vm === m && V.vx === cam.x && V.vy === cam.y) return V.vis; const [x0, y0, x1, y1] = vCadre(); V.vt = tick; V.vm = m; V.vx = cam.x; V.vy = cam.y; return V.vis = m.all.filter(o => o.x < x1 && o.x + o.w > x0 && o.y < y1 && o.y + o.h > y0); }
const horsVue = n => { const X = (n.px ?? n.x * 16) * Z - cam.x, Y = (n.py ?? n.y * 16) * Z - cam.y, T = 16 * Z; return X < -T * 2 || Y < -T || X > cv.width + T || Y > cv.height + T * 3; };
function vEnts(m, l, T) {
  const [x0, y0, x1, y1] = vCadre(), px = P.x * 16, py = P.y * 16;
  for (const [x, y] of m.arbres) if (x > x0 && x < x1 && y > y0 && y < y1) l.push({ y: y * 16, fn: () => { const s = OBJ[TREES[hsh(x, y) % TREES.length]]; if (Math.abs(px - x * 16) < 20 && py < y * 16 && py > y * 16 - 40) g.globalAlpha = .45; ATMO.tree(s, (x * 16 - 8) * Z - cam.x, (y * 16 + 18 - s[4]) * Z - cam.y, x, y); g.globalAlpha = 1; } });
  for (const o of m.mons) if (o.x > x0 && o.x < x1 && o.y > y0 && o.y < y1) l.push({ y: mobPos(o)[1], mob: o });
  for (const a of m.anim) if (a.x + (a.w || 2) > x0 && a.x < x1 && a.y + 2 > y0 && a.y - (a.ht || 0) < y1) l.push({ y: a.y * 16, fn: T => a.fn(T, a) });
}

// ---------- sol : peint par morceaux de 256 pixels
const VDOUX = new Set([VMI.terre, VMI.sable, VMI.herbe]);
// peint en plusieurs fois quand il est préparé d'avance : sur un petit PC, un morceau entier coûtait plusieurs images d'un coup
function vCk(m, cx, cy) {
  const key = cx + ',' + cy, e0 = m.ck.get(key); if (e0) { e0.t = tick; return e0; }
  const it = V.job?.m === m && V.job.key === key ? V.job.it : vCkPeint(m, cx, cy, key); if (V.job?.it === it) V.job = null; let r; do r = it.next(); while (!r.done); return r.value;
}
function vCkAvance(m, l) { // l : morceaux voulus bientôt, le plus utile d'abord
  if (V.job && V.job.m !== m) V.job = null; if (!V.job) { const n = l.find(([a, b]) => !m.ck.has(a + ',' + b)); if (!n) return; const key = n[0] + ',' + n[1]; V.job = { m, key, it: vCkPeint(m, ...n, key) }; }
  const t = performance.now(), dur = GFX.fps > 30 ? 2 : 5; do if (V.job.it.next().done) { V.job = null; return; } while (performance.now() - t < dur);
}
function* vCkPeint(m, cx, cy, key) {
  const B = PLACES[vId(m.city)], C = m.C, c = mkCanvas(CKP, CKP), x = c.getContext('2d'), id = x.createImageData(CKP, CKP), p = id.data, wet = new Uint8Array(CKP * CKP), o = [0, 0, 0, 0, 0, 1], W = m.w, H = m.h, cols = VM.map(k => C.mat[k] || [120, 120, 130]);
  const mat = (a, b) => a < 0 || b < 0 || a >= W || b >= H ? 0 : m.mt[b * W + a], chr = (a, b) => m.rows[b]?.[a] || 'T', eau = (a, b) => chr(a, b) === '~';
  const px = (z, r, g2, b) => { p[z * 4] = r; p[z * 4 + 1] = g2; p[z * 4 + 2] = b; p[z * 4 + 3] = 255; };
  for (let ty = 0; ty < CK; ty++) for (let tx = 0; tx < CK; tx++) {
    const gx = cx * CK + tx, gy = cy * CK + ty, k0 = mat(gx, gy), q = chr(gx, gy), N = [mat(gx - 1, gy), mat(gx + 1, gy), mat(gx, gy - 1), mat(gx, gy + 1)], wt = q === '~', WN = wt && [eau(gx - 1, gy), eau(gx + 1, gy), eau(gx, gy - 1), eau(gx, gy + 1)], mur = m.block.has(gx + ',' + gy);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const X = gx * 16 + i, Y = gy * 16 + j, z = (ty * 16 + j) * CKP + tx * 16 + i, d = BAY[(Y & 3) * 4 + (X & 3)], n = nAt(N32, X, Y) * .62 + nAt(N8, X, Y) * .38, n4 = nAt(N4, X, Y); let k = k0, s = 1, bord = 0;
      if (wt) { // berge : margelle de pierre, ombre sous le bord haut, écume
        const u = WN[2] ? 99 : j, b = WN[3] ? 99 : 15 - j, e = Math.min(WN[0] ? 99 : i, WN[1] ? 99 : 15 - i, b);
        if (u < 5 || e < 2) { const st = cols[VMI.pave], f = (u === 0 || e === 0 ? .95 : .48) + n4 * .24; px(z, st[0] * f, st[1] * f, st[2] * f); continue; }
        if (C.neige) { const col = cols[VMI.glace], f = .92 + n * .16 + (Math.abs(nAt(N16, X, Y) - .5) < .012 ? .2 : 0) - (u < 8 ? .2 : 0); px(z, col[0] * f, col[1] * f, col[2] * f); wet[z] = 80; continue; }
        const w = Math.sin((Y + nAt(N16, X, Y) * 14) * .8 + X * .08), col = cols[VMI.eau], add = e < 4 && n4 > .4 ? 46 : 0; s = .86 + n * .24 + (w > .86 ? .22 : 0) + d * .05; if (u < 10) s *= .6 + u * .038;
        px(z, col[0] * s + add, col[1] * s + add, col[2] * s + add); wet[z] = 190; continue;
      }
      // bords irréguliers entre matières douces, bordure de pierre pour les rues
      const ed = 1 + n4 * 5, D = [i, 15 - i, j, 15 - j]; let a = 99, v = k0; for (let h = 0; h < 4; h++) if (N[h] !== k0 && N[h] !== VMI.eau && D[h] < a) { a = D[h]; v = N[h]; }
      if (v !== k0 && VDOUX.has(v)) { if (VDOUX.has(k0)) { if (a < ed && k0 > v) k = v; } else if (a < 4 && n4 > .78) k = v; else if (a < 2) bord = a ? 1.14 : .6; }
      let col = cols[k]; o[3] = o[4] = 0; o[5] = 1;
      if (k === 0) { const f = n + d * .16; s = C.neige ? (f < .34 ? .92 : f > .62 ? 1.05 : 1) : (f < .34 ? .84 : f > .66 ? 1.1 : 1) * (n4 > .74 && (X * 3 + Y) % 5 < 2 ? 1.14 : 1); }
      else if (k === 1) { MATS.pave(X, Y, n, d, o); s = .3 + o[5] * .7; } else if (k === 2) { MATS.dalle(X, Y, .6, d, o); s = .2 + o[5] * .82; }
      else if (k === 3) { const r = Math.floor(Y / 6), l = Y - r * 6, f = X + hsh(r, 5) % 40, u = f % 44; s = l === 0 ? .52 : u === 0 ? .6 : l === 1 ? 1.14 : .88 + (hsh(r, f / 44 | 0) % 7) / 24 - (n4 > .7 ? .08 : 0); if (u === 3 && l === 3) s = .5; }
      else if (k === 4) s = .92 + (n + d * .2 > .58 ? .08 : n < .4 ? -.1 : 0) + (n4 > .86 ? -.18 : n4 < .1 ? .12 : 0); else if (k === 5) { MATS.sable(X, Y, n, d, o); s = o[5]; }
      else if (k === 7) { const r = Math.floor(Y / 5), f = X + (r & 1) * 5; s = Y - r * 5 === 0 || f % 10 === 0 ? .66 : .9 + (hsh(f / 10 | 0, r) % 8) / 30; }
      else if (k === 8) { const l = (Y + nAt(N16, X, 9) * 10) % 11; s = .62 + nAt(N16, X, Y * .3 | 0) * .55 + (l < 1 ? -.22 : l < 2 ? .16 : 0) - (Math.abs(nAt(N8, X, Y) - .5) < .02 ? .2 : 0); if (N[2] !== 8 && j < 5) { col = cols[0]; s = j === 4 ? .8 : 1.02; } else if (N[2] !== 8 && j < 8) s *= .66; if (N[3] !== 8 && j > 12) s *= .6; }
      else if (k === 9) s = .94 + n * .14 + (Math.abs(nAt(N16, X, Y) - .5) < .014 ? .22 : 0) + ((X + Y * 2) % 60 < 3 ? .08 : 0);
      else if (k === 10) { const a = Math.floor((X + Y) / 8), b = Math.floor((X - Y) / 8), e = (X + Y) % 8 === 0 || (((X - Y) % 8) + 8) % 8 === 0; col = (a + b) & 1 ? cols[10] : cols[10].map((v, q) => [v * .8, v * 1.12, (v + cols[VMI.pave][q]) * .48][hsh(a, b) % 3]); s = e ? .66 : .9 + n * .12; }
      else if (k === 11) { const l = Y % 5; col = cols[2]; s = l === 0 ? .5 : l === 1 ? 1.2 : .94 - l * .05; if ((N[0] !== 11 && i < 2) || (N[1] !== 11 && i > 13)) s *= .7; }
      if (bord) s = bord;
      let r = col[0] * s, g2 = col[1] * s, b = col[2] * s;
      if (k && k !== 8) { // flaques, jamais au pied d'un mur
        if (B.wet && !mur) { const h = nAt(N32, X + 130, Y + 60) * .7 + nAt(N16, X, Y + 120) * .3, lim = .84 - B.wet * .62; if (h > lim) { r = r * .42 + 14; g2 = g2 * .46 + 22; b = b * .52 + 38; wet[z] = 225; } else { if (h > lim - .035) { r *= .76; g2 *= .78; b *= .84; if (h > lim - .008) { r += 30; g2 += 36; b += 42; } } wet[z] = B.sheen * 255; } } else wet[z] = B.sheen * 255;
        if (C.neige && k !== 9) { const f = n + d * .25; if (f > .6 || (bord && n4 > .3)) { r += (228 - r) * .7; g2 += (237 - g2) * .7; b += (250 - b) * .7; } }
      }
      px(z, r, g2, b);
    }
    if (tx % 4 === 3) yield;
  }
  x.putImageData(id, 0, 0);
  const ox = cx * CKP, oy = cy * CKP;
  for (let ty = 0; ty < CK; ty++) for (let tx = 0; tx < CK; tx++) { const gx = cx * CK + tx, gy = cy * CK + ty, q = chr(gx, gy), X = tx * 16, Y = ty * 16, h = hsh(gx, gy); if (q === ',') x.drawImage(TALL, X, Y); else if (q === 'S') blit(x, 'signs', 32, 0, 16, 16, X, Y, 1); else if (q === 'F') { dspr(x, 'fleur', X + 1, Y + 2); dspr(x, 'fleur', X + 8, Y + 9); } else if (q === '.' && h % 11 === 0 && !m.block.has(gx + ',' + gy)) dspr(x, C.neige ? ['caillou', 'cristal'][h & 1] : ['touffe', 'caillou', 'champi', 'touffe', 'fleur'][h % 5], X + h % 7, Y + 4 + (h >> 4) % 5); }
  yield;
  // ombres portées, découpées dans le morceau
  const sh = mkCanvas(CKP, CKP), sx = sh.getContext('2d'), [kx, kl] = B.sun; sx.imageSmoothingEnabled = false;
  const cast = (s, X, Y) => { const im = IMG['tiles/' + s[0]]; if (!im?.width || X + s[3] * 2 + 40 < 0 || X - s[4] > CKP || Y + 4 < 0 || Y - s[4] > CKP + s[4] * kl) return; sx.save(); sx.setTransform(1, 0, -kx, -kl, X, Y); sx.drawImage(im, s[1], s[2], s[3], s[4], 0, -s[4], s[3], s[4]); sx.restore(); };
  for (const b of m.all) if (!b.deco && !b.sansOmbre) { const s = OBJ[b.k]; cast(s, b.x * 16 + (b.w * 16 - s[3]) / 2 - ox, (b.y + b.h) * 16 - 3 - oy); }
  for (const [a, b] of m.arbres) cast(OBJ[TREES[hsh(a, b) % TREES.length]], a * 16 - 8 - ox, b * 16 + 14 - oy);
  sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#0a0820'; sx.fillRect(0, 0, CKP, CKP); x.globalAlpha = B.sun[2]; x.drawImage(sh, 0, 0); x.globalAlpha = 1;
  x.fillStyle = 'rgba(10,8,30,.34)'; for (const b of m.all) if (b.bat) x.fillRect(b.x * 16 + 2 - ox, (b.y + b.h) * 16 - oy, b.w * 16 - 4, 4);
  const wc = mkCanvas(CKP, CKP), wx = wc.getContext('2d'), wi = wx.createImageData(CKP, CKP); for (let i = 0; i < wet.length; i++) wi.data[i * 4 + 3] = wet[i]; wx.putImageData(wi, 0, 0);
  const out = { c, wc, wet, t: tick }; m.ck.set(key, out);
  if (m.ck.size > 48) m.ck.delete([...m.ck].sort((a, b) => a[1].t - b[1].t)[0][0]); // mémoire bornée
  return out;
}
function vWetAt(m, x, y) { const X = Math.round(x), Y = Math.round(y), a = Math.floor(X / CKP), b = Math.floor(Y / CKP), e = m.ck.get(a + ',' + b); return !!e && e.wet[(Y - b * CKP) * CKP + X - a * CKP] > 180; }
function vWetView(m, cx, cy, w, h) { if (!V.wv || V.wv.width !== w || V.wv.height !== h) V.wv = mkCanvas(w, h); const x = V.wv.getContext('2d'); x.clearRect(0, 0, w, h); for (let b = Math.floor(cy / CKP); b * CKP < cy + h; b++) for (let a = Math.floor(cx / CKP); a * CKP < cx + w; a++) { const e = m.ck.get(a + ',' + b); if (e) x.drawImage(e.wc, a * CKP - cx, b * CKP - cy); } return V.wv; }
const _groundV = drawGroundFast;
drawGroundFast = (m, x0, y0, x1, y1, T, wf) => {
  if (!m.city) return _groundV(m, x0, y0, x1, y1, T, wf);
  const B = biomeNow(), S = CKP * Z, a0 = Math.floor(cam.x / S), b0 = Math.floor(cam.y / S), a1 = Math.floor((cam.x + cv.width) / S), b1 = Math.floor((cam.y + cv.height) / S);
  for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) g.drawImage(vCk(m, a, b).c, a * S - cam.x, b * S - cam.y, S, S);
  // un morceau d'avance par image, du côté où on marche : pas d'à-coup
  const [dx, dy] = DIRS[P.dir], av = []; if (dx) for (let y = b0; y <= b1; y++) av.push([dx > 0 ? a1 + 1 : a0 - 1, y]); if (dy) for (let a = a0; a <= a1; a++) av.push([a, dy > 0 ? b1 + 1 : b0 - 1]);
  for (let y = b0 - 1; y <= b1 + 1; y++) for (let a = a0 - 1; a <= a1 + 1; a++) if (a < a0 || a > a1 || y < b0 || y > b1) av.push([a, y]); // puis tout le tour, pour les demi-tours
  vCkAvance(m, av);
  if (!B) { ATMO.lit = false; return; }
  lightsNow(m, B, T); groundLife(m, B, T, x0, y0, x1, y1); if (LVQ()) reflections(m, B);
};

// ---------- arbres teintés pour chaque ville, remis comme avant en sortant
const TREES0 = [...TREES];
function vArbres(id) {
  TREES.length = 0; const C = id && VILLES[id]; if (!C) return TREES.push(...TREES0);
  for (const k of C.arbres[1]) {
    const n = `va_${id}_${k}`, src = IMG['tiles/nature'];
    if (!OBJ[n] && src?.width) {
      const s = OBJ[k], c = mkCanvas(s[3], s[4]), x = c.getContext('2d', { willReadFrequently: true }); x.filter = C.arbres[0]; x.drawImage(src, s[1], s[2], s[3], s[4], 0, 0, s[3], s[4]); x.filter = 'none';
      if (C.neige) { const im = x.getImageData(0, 0, s[3], s[4]), p = im.data, A = Uint8Array.from({ length: s[3] * s[4] }, (_, i) => p[i * 4 + 3]); for (let Y = 1; Y < s[4] - 8; Y++) for (let X = 0; X < s[3]; X++) { const i = Y * s[3] + X; if (A[i] && (!A[i - s[3]] || (nAt(N4, X + 9, Y * 2) > .62 && Y < s[4] * .7))) p.set([238, 245, 255, 255], i * 4); } x.putImageData(im, 0, 0); }
      IMG['tiles/' + n] = c; OBJ[n] = [n, 0, 0, s[3], s[4]];
    }
    TREES.push(OBJ[n] ? n : k);
  }
}
const _placeV = place;
place = function (id, ...a) { vArbres(cityOf(id)); if (cityOf(id) && !MAPS[id]) id = 'bourg'; const r = _placeV(id, ...a); vEntre(id); return r; };

// ---------- fontaine : huit images, jets, pièces au fond, anneaux
function vFontaine(k, [p0, p1, p2], eau, w = 6, h = 6) {
  if (OBJ[k]) return k; const W = w * 16, H = h * 16, N = 8, c = mkCanvas(W * N, H), x = c.getContext('2d'); IMG['tiles/' + k] = c; OBJ[k] = [k, 0, 0, W, H]; V.fonts = [...(V.fonts || []), k];
  const el = (cx, cy, a, b, col) => { x.fillStyle = col; for (let y = -b; y <= b; y++) { const q = Math.round(a * Math.sqrt(1 - (y / b) ** 2)); x.fillRect(cx - q, cy + y, q * 2, 1); } }, R = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), w, h); };
  for (let f = 0; f < N; f++) {
    const o = f * W + W / 2, by = H - 27; el(o, by + 4, W / 2 - 1, 23, INK); el(o, by + 3, W / 2 - 2, 22, p0); el(o, by - 1, W / 2 - 2, 22, INK); el(o, by - 1, W / 2 - 3, 21, p2); el(o, by, W / 2 - 7, 18, p0); el(o, by + 1, W / 2 - 8, 17, eau[0]);
    for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .35 + (i % 5) / 8, l = 3 + (f + i) % 4; R(o + Math.cos(a) * (W / 2 - 12) * q - l / 2, by + 1 + Math.sin(a) * 14 * q, l, 1, (f + i) % 3 ? eau[1] : eau[2]); }
    for (let i = 0; i < 9; i++) { const a = i * 1.7 + 1; if ((f + i) % 8) R(o + Math.cos(a) * (W / 2 - 18) * .8, by + 4 + Math.sin(a) * 9, 2, 1, i % 3 ? '#e8c060' : '#f6e6a0'); }
    R(o - 8, by - 34, 16, 36, INK); R(o - 7, by - 34, 14, 35, p1); R(o - 7, by - 34, 4, 35, p2); R(o + 4, by - 34, 3, 35, p0);
    el(o, by - 33, 24, 7, INK); el(o, by - 34, 23, 6, p2); el(o, by - 34, 20, 4, eau[0]); R(o - 12 + f, by - 35, 6, 1, eau[2]); R(o + 4 - f, by - 33, 5, 1, eau[2]);
    R(o - 6, by - 54, 12, 19, INK); R(o - 5, by - 53, 10, 17, p1); R(o - 3, by - 50, 6, 10, '#7fe7d2'); R(o - 1, by - 48 + (f >> 2), 2, 5, '#e8fff6'); R(o - 7, by - 56, 14, 3, p2);
    for (let s = -1; s < 2; s += 2) for (let i = 0; i < 26; i++) { const q = (i / 26 + f / N / 3.25) % 1; R(o + s * (20 + q * 15), by - 33 - Math.sin(q * 2.2) * 7 + q * q * 31, 2, 3, i % 3 ? eau[1] : eau[2]); }
    for (let i = 0; i < 10; i++) { const a = i * .9 + f * .78; R(o + Math.cos(a) * 34, by + 4 + Math.sin(a * 1.3) * 5 - (f + i) % 4, 1, 1, eau[2]); }
  }
  return k;
}

// ---------- horloge des villes : images animées, fumée, Échos en liberté
function vTick() {
  const f = Math.floor(tick / 7) % 8; for (const k of V.fonts || []) OBJ[k][1] = f * OBJ[k][3];
  if (tick % 8 === 0) for (const k of ['fireplace', 'candle_stand', 'campfire', 'cauldron', 'cat_sleeping']) { const v = DECO[k], o = OBJ['d_' + k]; if (v && o) o[1] = v[0] + (Math.floor(tick / (k === 'cat_sleeping' ? 40 : 8)) % 4) * v[2]; }
  if (!cityOf(save.map) || mode === 'title') return; const m = map();
  if (tick % 26 === 0 && LVQ()) for (const o of vVis(m)) if (o.chem) ATMO.puffs.push({ x: o.x * 16 + o.w * 16 * o.chem[0], y: o.y * 16 + o.h * 16 * o.chem[1], vx: .07 + ATMO.wind * .06, vy: -.14, s: 1, t: tick, l: 170 });
  for (const o of m.mons) {
    if (o.t < 1.25) { o.t = Math.min(1.25, o.t + .06); continue; } if ((tick + o.x * 31 + o.y * 17) % 130 || Math.random() > .6) continue;
    const [dx, dy] = pick(Object.values(DIRS)), x = o.x + dx, y = o.y + dy, va = Math.abs(x - o.hx) + Math.abs(y - o.hy) < 4 && '.,F'.includes(tileAt(x, y)) && !m.block.has(x + ',' + y) && !(x === P.x && y === P.y) && !(x === P.tx && y === P.ty);
    o.face = dx ? (dx > 0 ? 'right' : 'left') : o.face; o.fx = o.x; o.fy = o.y; if (va) { o.x = x; o.y = y; } o.t = 0;
  }
}
// Échos des parcs : on les caresse, on ne les combat pas
const _dunAtV = dunAt; dunAt = (x, y) => _dunAtV(x, y) || (cityOf(save?.map) ? map().mons.find(o => o.x === x && o.y === y) : null) || null;
const _storyTickVi = storyTick; storyTick = () => { _storyTickVi(); if (save?.team?.length) vTick(); };

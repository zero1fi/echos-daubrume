// Échos d'Aubrume : décor de l'écran titre. La Tour, le village et le lac, peints en code à la taille d'un pixel de jeu.
// Chaque plan est peint une fois, puis posé avec son décalage : nuages, brume, reflets et lucioles bougent seuls.

// ---------- lettres du titre, dessinées pour le jeu (aucune police) : 20 de haut, petites lettres 13
const LETTRES = {
  E: ['##############', '##############', '.####......###', '.####.......##', '.####.......##', '.####........#', '.####....#....', '.####...##....', '.#########....', '.#########....', '.#########....', '.####...##....', '.####....#....', '.####........#', '.####.......##', '.####.......##', '.####......###', '.####.....####', '##############', '##############'],
  c: ['...######...', '..#########.', '.####...####', '####.....###', '####......#.', '####........', '####........', '####........', '####........', '####......##', '.####....###', '..#########.', '...######...'],
  h: ['#####..........', '#####..........', '.####..........', '.####..........', '.####..........', '.####..........', '.####..........', '.####..####....', '.####.#######..', '.############..', '.#####...#####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '######...######', '######...######'],
  o: ['....#####....', '..#########..', '.####...####.', '.###.....###.', '####.....####', '####.....####', '####.....####', '####.....####', '####.....####', '.###.....###.', '.####...####.', '..#########..', '....#####....'],
  s: ['..######.##', '.##########', '####...####', '####....###', '#####.....#', '.########..', '..########.', '...########', '#.....#####', '###.....###', '####...####', '##########.', '##.######..'],
  d: ['.........#####.', '.........#####.', '..........####.', '..........####.', '..........####.', '..........####.', '..........####.', '....####..####.', '..#######.####.', '.####..#######.', '####.....#####.', '####......####.', '####......####.', '####......####.', '####......####.', '####......####.', '####.....#####.', '.####...######.', '..#######.#####', '....####..#####'],
  "'": ['####', '####', '####', '.###', '..##', '.##.', '##..', '....', '....', '....', '....', '....', '....', '....', '....', '....', '....', '....', '....', '....'],
  A: ['........###........', '.......#####.......', '.......#####.......', '......#######......', '......##.####......', '......##.####......', '.....##...####.....', '.....##...####.....', '.....##...####.....', '....##.....####....', '....##.....####....', '....###########....', '...#############...', '...##.......####...', '...##.......####...', '..##.........####..', '..##.........####..', '..###........####..', '######.....########', '######.....########'],
  u: ['#####....#####.', '#####....#####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####.....####.', '.####....#####.', '.####...######.', '..#######.#####', '...#####..#####'],
  b: ['#####.........', '#####.........', '.####.........', '.####.........', '.####.........', '.####.........', '.####.........', '.####..####...', '.####.#######.', '.#######..####', '.#####....####', '.####.....####', '.####.....####', '.####.....####', '.####.....####', '.####.....####', '.#####....####', '.######..####.', '.##.########..', '.#...#####....'],
  r: ['#####..####.', '#####.######', '.######.####', '.#####...##.', '.####.......', '.####.......', '.####.......', '.####.......', '.####.......', '.####.......', '.####.......', '#######.....', '#######.....'],
  m: ['#####..####....####....', '#####.#######.#######..', '.######..######..#####.', '.#####....####....####.', '.####.....####....####.', '.####.....####....####.', '.####.....####....####.', '.####.....####....####.', '.####.....####....####.', '.####.....####....####.', '.####.....####....####.', '######...######..######', '######...######..######'],
  e: ['....#####....', '..#########..', '.####...####.', '.###.....###.', '####.....####', '#############', '#############', '####.........', '####.........', '.####......##', '.#####....###', '..#########..', '....######...'],
  z: ['############', '###....#####', '##....#####.', '#....#####..', '....#####...', '...#####....', '..#####.....', '.#####......', '#####......#', '#####.....##', '####.....###', '############', '############'],
};
// un mot en grille de 0 et 1 ; double : deux fois plus fin, les escaliers sont adoucis (Scale2x)
function motGrille(mot, double) {
  const L = [...mot].map(k => LETTRES[k]), w = L.reduce((n, l) => n + l[0].length + 1, -1), g = Array.from({ length: 20 }, () => new Uint8Array(w)), boites = []; let x = 0;
  for (const l of L) { l.forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') g[20 - l.length + j][x + i] = 1; })); boites.push([x, x + l[0].length]); x += l[0].length + 1; }
  if (!double) return { g, boites };
  const at = (i, j) => g[j]?.[i] || 0, o = Array.from({ length: 40 }, () => new Uint8Array(w * 2));
  for (let j = 0; j < 20; j++) for (let i = 0; i < w; i++) {
    const p = at(i, j), a = at(i, j - 1), b = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1);
    o[j * 2][i * 2] = c === a && c !== d && a !== b ? a : p; o[j * 2][i * 2 + 1] = a === b && a !== c && b !== d ? b : p;
    o[j * 2 + 1][i * 2] = d === c && d !== b && c !== a ? c : p; o[j * 2 + 1][i * 2 + 1] = b === d && b !== a && d !== c ? b : p;
  }
  return { g: o, boites: boites.map(([a, b]) => [a * 2, b * 2]) };
}

// ---------- outils
const HXC = {};
function tsPix(w, h, f) { // une couleur par pixel, ou rien
  const m = mkCanvas(w, h), q = m.getContext('2d'), d = q.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = f(x, y); if (!c) continue; const p = HXC[c] ||= hx(c); d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255; }
  q.putImageData(d, 0, 0); return m;
}
const PIERRE_N = ['#081419', '#0d1f27', '#142d36', '#1d3d47', '#2a515a', '#3f6b72', '#5f8e90', '#8fb9b4', '#c3ddd2'];

const TS = { W: 0, H: 0, pluie: Math.random() < .34, mx: 0, px: 0, t0: 0, p: null, cam: { de: 0, a: 0, t: 0, d: 1 } };
// la caméra : 0 devant la porte, 1 la tête levée vers les nuages. Chaque plan descend à sa vitesse
function tsCam(a, d = 0) { const n = performance.now(); TS.cam = { de: tsHaut(n), a, t: n, d: d || 1 }; if (!d) TS.cam.de = a; }
function tsHaut(n) { const c = TS.cam, k = Math.max(0, Math.min(1, (n - c.t) / c.d)); return c.de + (c.a - c.de) * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); }
function tsPeint() {
  const S = Math.max(2, Math.round(Math.min(innerWidth / 427, innerHeight / 225))), W = Math.ceil(innerWidth / S), H = Math.ceil(innerHeight / S); if (W === TS.W && H === TS.H) return;
  const M = 10, L = W + M * 2, k = H / 240, gy = Math.round(H * .785), wy = gy + 9, cx = Math.round(W * (W < H ? .66 : .735)), rnd = rng(77), p = { gy, wy, cx, k, M, ex: Math.round(H * .27) };
  Object.assign(TS, { W, H, p }); $('#tcv').width = W; $('#tcv').height = H; p.im = mkCanvas(W, H); p.c = p.im.getContext('2d');
  // ciel : nuit en haut, brume éclairée à l'horizon
  p.ciel = mkCanvas(W, H); const c0 = p.ciel.getContext('2d'); ctTrame(c0, 0, 0, W, gy + 4, ['#071118', '#0a1922', '#0e242e', '#13323c', '#1b444d', '#275a60', '#3b7573', '#5d938b', '#8bb3a2']);
  p.et = Array.from({ length: Math.round(W * .32) }, () => [Math.floor(rnd() * W), Math.floor(rnd() ** 1.5 * H * .5), rnd(), rnd() * 6]);
  for (const [x, y, r] of p.et) if (r < .7) rc(c0, x, y, 1, 1, r < .35 ? '#2f5560' : '#5d8a8c');
  // lune : derrière la Tour, à droite
  const lx = cx + Math.round(66 * k), ly = Math.round(H * .27), lr = Math.round(25 * k); c0.globalCompositeOperation = 'lighter'; for (const [r, a] of [[lr * 4, .4], [lr * 2.4, .5]]) { c0.globalAlpha = a; const m = ctLueur('#4f8f8c', Math.round(r)); c0.drawImage(m, lx - m.width / 2, ly - m.height / 2); } c0.globalCompositeOperation = 'source-over'; c0.globalAlpha = 1;
  c0.drawImage(tsPix(lr * 2, lr * 2, (x, y) => { const a = (x - lr + .5) / lr, b = (y - lr + .5) / lr, r = Math.hypot(a, b); if (r > 1) return; const n = nAt(N8, x * 2 + 9, y * 2) * .6 + nAt(N16, x * 2, y * 2 + 40) * .7, v = 1.25 - r * .35 + a * .25 - b * .15 - (n > .72 ? .34 : n > .6 ? .16 : 0) + tr(x, y) * .16; return v > 1.05 ? '#f4f3dc' : v > .86 ? '#dbe6cf' : v > .68 ? '#b7cfbf' : '#8fb1a8'; }), lx - lr, ly - lr);
  // nuages et bancs de brume : des bandes qui se referment sur elles-mêmes
  const bande = (h, s, seuil, cols, ex = 2) => { const n = (a, b) => nAt(N32, a + s * 31, b + s * 17) * .55 + nAt(N16, a + s * 7, b + s * 3) * .3 + nAt(N8, a + s, b + s * 5) * .2; return tsPix(NZ * ex, h, (x, y) => { const X = Math.floor(x / ex), e = (1 - Math.abs(y - h * .55) / (h * .55)) * .42 - seuil, d = n(X, y * 2) + e; if (d + tr(x, y) * .1 < 0) return; const v = (d - n(X + 2, y * 2 - 5) - e) * 3 + .35 + tr(x, y) * .35; return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v * cols.length)))]; }); };
  p.nu = [
    { m: bande(46, 1, .86, ['#12303a', '#17404a', '#235259']), y: H * .02, v: 1.3, a: .9, f: .15 },
    { m: bande(40, 4, .88, ['#1a4650', '#25585f', '#3a7473']), y: H * .3, v: 2.2, a: .75, f: .25 },
    { m: bande(30, 9, .86, ['#2f686b', '#427f7c', '#629a90']), y: H * .53, v: 3.2, a: .7, f: .35 }];
  p.haut = bande(64, 12, .78, ['#1b454e', '#28595f', '#3f7775', '#5c948c']); p.brume = bande(26, 15, .8, ['#7fb0a6', '#95c2b4', '#b6d6c4']);
  // montagnes, puis deux lisières
  p.mont = mkCanvas(L, H); let c = p.mont.getContext('2d'); ctColline(c, L, gy - 18 * k, 46 * k, 2, '#3a6f70', H); ctColline(c, L, gy - 8 * k, 34 * k, 5, '#2c5c60', H);
  p.bois = mkCanvas(L, H); c = p.bois.getContext('2d'); for (let x = -4; x < L + 6; x += 4 + rnd() * 4) ctSapin(c, x, gy - 1 - rnd() * 3, (14 + ctBruit(x, 8) * 20) * k, '#1c464b', '#28585a');
  for (let x = -4; x < L + 6; x += 6 + rnd() * 6) if (Math.abs(x - M - cx) > 50 * k) ctSapin(c, x, gy + 1, (10 + ctBruit(x, 3) * 17) * k, '#12323a', '#1a4147'); rc(c, 0, gy - 2, L, 12, '#12323a');
  tsTour(p, L, H); tsRive(p, L, rnd);
  { const w = Math.round(W * .5); p.ombre = tsPix(w, H, (x, y) => (1 - x / w) * Math.min(1, y / H * 1.5) > .42 + tr(x, y) * .5 ? '#050d11' : 0); } // le côté du menu reste sombre : textes lisibles sans panneau
  p.lum = Array.from({ length: 52 }, (_, i) => ({ x: rnd() * W, y: H * (.3 + rnd() * .52), r: rnd() * 9, v: .5 + rnd(), g: i % 6 === 0 })); p.pl = Array.from({ length: 120 }, () => [rnd() * (W + 60), rnd() * H, 5 + rnd() * 5, .7 + rnd() * .5]); p.ro = Array.from({ length: 22 }, () => [rnd() * W, rnd(), rnd()]);
  p.jonc = Array.from({ length: 46 }, (_, i) => { const d = i % 3 === 0, x = d ? rnd() ** 2 * W * .12 : W - rnd() ** 1.7 * W * .26; return [x, (14 + rnd() * 26) * k * (d ? .8 : 1), rnd() * 6, rnd() < .4]; });
}
// la Tour : un cylindre de pierre vu d'en bas, les assises montent en arc, la lune l'éclaire par la droite
function tsTour(p, L, H) {
  const { gy, k, M } = p, cx = p.cx + M, E = Math.round(44 * k), hw = y => (45 + 17 * Math.max(0, y / gy) ** 1.3) * k, arc = y => Math.max(0, (gy - y) / gy) * 11 * k, N = PIERRE_N.length - 1;
  const ton = (l, x, y) => PIERRE_N[Math.max(0, Math.min(N, Math.round(l * N + tr(x, y) * .9)))], jour = u => .13 + .5 * Math.max(0, Math.cos(Math.asin(u) - 1)) ** 2.4 + (u < -.94 ? .12 : 0) + (u > .93 ? .16 : 0);
  p.tour = tsPix(L, H + p.ex, (x, y) => { // plus haute que l'écran : la caméra peut lever la tête
    y -= p.ex; if (y > gy) return; const dx = x - cx + .5, w = hw(y), u2 = dx / (w + 4 * k), brume = Math.max(0, 1 - y / (H * .55)) * .1; if (Math.abs(u2) >= 1) return;
    const h2 = gy - y - arc(y) * Math.sqrt(1 - u2 * u2), z2 = (h2 % E + E) % E; if (h2 > 0 && z2 >= E - 5) return ton(jour(u2) + (z2 >= E - 1.2 ? .2 : z2 < E - 4 ? -.14 : .07) + (Math.floor(Math.asin(u2) * 9) & 1 ? .02 : 0) + brume, x, y); // corniche
    const u = dx / w; if (Math.abs(u) >= 1) return; const an = Math.asin(u), h = gy - y - arc(y) * Math.sqrt(1 - u * u), z = (h % E + E) % E, r = Math.floor(h / 5), q = h - r * 5, b = (an / Math.PI + .5) * 24 + (r & 1) * .5, fb = b - Math.floor(b), t = (hsh(Math.floor(b) + 3, r + 91) % 100) / 100;
    if (z > E - 10 && z < E - 5) return ton(jour(u) - .13 + ((b * 2) % 1 < .5 ? .12 : 0) + brume, x, y); // corbeaux sous la corniche
    const li = nAt(N8, Math.floor(an * 46) + 80, 40) * .9 + nAt(N4, Math.floor(an * 60) + 90, y) * .28; if (li - (E - 5 - z) / E * 1.15 > .52 && z < E - 4) return tr(x, y) > .1 ? '#1d4a42' : li > .9 ? '#2f6a58' : '#143730'; // lierre qui pend
    let l = jour(u) + (t - .5) * .13 + brume; if (q < 1 || fb < .09) l -= .13; else if (q >= 4) l += .05; if (t > .955) l -= .17; if (z < 6) l += .03; return ton(l, x, y);
  });
  p.voile = tsPix(Math.round(170 * k), Math.round(66 * k), (x, y) => { const e = Math.abs(x / (85 * k) - 1), d = 1.1 - y / (58 * k) - e ** 3 + (nAt(N32, x * 2 + 60, y * 5) - .5) * .7 + tr(x, y) * .3; return d > .75 ? '#3a6b6e' : d > .5 ? '#2c565d' : d > .3 ? '#1f454e' : 0; });
  const c = p.tour.getContext('2d'); c.translate(0, p.ex); p.fen = [];
  for (let s = 1; s < 9; s++) for (const a of s % 2 ? [-.62, .3] : [-.2, .78]) { // fenêtres
    const y0 = gy - s * E - E * .66, h = Math.round(13 * k), w = Math.max(3, Math.round(6 * k * Math.cos(a))), y = Math.round(y0 - arc(y0) * Math.cos(a)), x = Math.round(cx + Math.sin(a) * hw(y0) - w / 2); if (y < 14 * k - p.ex) continue;
    rc(c, x - 2, y - 1, w + 4, h + 3, '#081419'); rc(c, x - 1, y - 3, w + 2, 3, '#081419'); rc(c, x - 2, y + h + 1, w + 4, 2, '#5f8e90'); rc(c, x + w + 1, y - 1, 1, h + 2, '#3f6b72'); rc(c, x - 1, y - 4, w + 2, 1, '#3f6b72'); rc(c, x, y, w, h, '#0d1f27');
    p.fen.push({ x: x - M, y, w, h, on: hsh(s * 5, Math.round(a * 50)) % 7 > 1, r: hsh(s, Math.round(a * 90)) % 100 / 100, fin: 0 });
  }
  for (const d of [-1, 1]) for (let i = 0; i < 46 * k; i++) { // contreforts du pied
    const w = (4 + Math.floor(i / (11 * k)) * 4) * k, y = Math.round(gy - 46 * k + i), x0 = cx + d * (hw(y) - 3);
    for (let j = 0; j < w; j++) { const x = Math.round(x0 + d * j), bo = i % 6 < 1 || (j + (Math.floor(i / 6) & 1) * 4) % 9 < 1; rc(c, x, y, 1, 1, ton((d > 0 ? .52 : .2) - j / w * .12 * d - (bo ? .14 : 0) + (Math.floor(i % (11 * k)) < 1 ? .2 : 0), x, y)); }
  }
  // la porte : arc de pierres claires, runes, lumière de plus en plus vive vers le milieu
  const pw = Math.round(13 * k), ph = Math.round(38 * k), dans = (x, y, e) => { const dx = Math.abs(x - cx + .5), Y = gy - y, ar = ph - pw; return Y > ar ? Math.hypot(dx, Y - ar) < pw + e : dx < pw + e; };
  for (let y = gy - ph - 9; y < gy; y++) for (let x = cx - pw - 8; x < cx + pw + 8; x++) {
    if (!dans(x, y, 6)) continue;
    if (dans(x, y, 0)) { const v = Math.min(1, Math.hypot((x - cx + .5) / pw, (y - (gy - ph * .45)) / (ph * .62))) + tr(x, y) * .22; rc(c, x, y, 1, 1, v < .3 ? '#e6fff8' : v < .52 ? '#aef3e4' : v < .74 ? '#7fe7d2' : v < .92 ? '#46b3a3' : '#257a74'); continue; }
    const an = Math.atan2(gy - ph + pw - y, x - cx + .5), jt = y < gy - ph + pw ? (an * 5.2 % 1 + 1) % 1 < .16 : (gy - y) % 7 < 1; rc(c, x, y, 1, 1, !dans(x, y, 1) ? ton((jt ? .34 : .62) + (dans(x, y, 5) ? 0 : -.2), x, y) : '#0d1f27');
  }
  for (const a of [.5, 1.05, 1.57, 2.1, 2.64]) rc(c, cx + Math.cos(a) * (pw + 3.5) - 1, gy - ph + pw - Math.sin(a) * (pw + 3.5), 2, 1, '#7fe7d2'); p.porte = { x: cx - M, y: gy - ph * .45, w: pw, h: ph };
}
// la rive : maisons, marches, rochers, la barque vide, et quelqu'un qui regarde la porte
function tsRive(p, L, rnd) {
  const { gy, wy, k, M } = p, cx = p.cx + M, D = Math.round(62 * k); p.rive = mkCanvas(L, TS.H); const c = p.rive.getContext('2d'); p.mais = []; p.fum = [];
  const maison = (X, w, h, f, ch) => {
    const y = gy + 1, t = Math.round(w * .46); rc(c, X, y - h, w, h, '#0c2128'); for (let j = 0; j < h; j += 4) rc(c, X, y - h + j, w, 1, '#0f2931'); rc(c, X + w - 1, y - h, 1, h, '#1f4850');
    if (ch) { rc(c, X + w * .68, y - h - t * .9, 4, t * .7, '#10292f'); rc(c, X + w * .68 + 3, y - h - t * .9, 1, t * .7, '#3f716f'); p.fum.push([X - M + w * .68 + 2, y - h - t * .9, rnd() * 9]); }
    for (let i = 0; i < t; i++) { const e = (w + 6) * (1 - i / t) / 2 + 1; rc(c, X + w / 2 - e, y - h - i, e * 2, 1, i % 3 ? '#17383f' : '#10292f'); rc(c, X + w / 2 + e - 2, y - h - i, 2, 1, '#3f716f'); }
    for (const [fx, fy] of f) { const x = Math.round(X + w * fx), yy = y - h + fy; rc(c, x - 1, yy - 1, 5, 6, '#071318'); rc(c, x, yy, 3, 4, '#f1d9a0'); rc(c, x + 1, yy, 1, 4, '#b98f5a'); p.mais.push([x - M + 1, yy + 2, rnd() * 6]); }
  };
  const g = cx - D; { const x = g - 74, y = gy - 34; rc(c, x, y, 9, 35, '#0c2128'); rc(c, x + 8, y, 1, 35, '#1f4850'); for (let i = 0; i < 13; i++) rc(c, x + 4.5 - (13 - i) / 2, y - i, 13 - i, 1, '#17383f'); rc(c, x + 3, y + 4, 3, 5, '#2a515a'); } // clocher
  maison(g - 34, 22, 15, [[.2, 5], [.62, 5]], 1); maison(g - 62, 18, 12, [[.4, 4]]); maison(g - 94, 24, 18, [[.18, 7], [.6, 7]], 1); maison(g - 120, 17, 11, [[.4, 4]]); maison(g - 150, 22, 14, [[.6, 5]]); maison(g - 186, 20, 13, [[.3, 5]], 1); maison(g - 222, 24, 15, [[.5, 6]]); maison(cx + D + 18, 20, 14, [[.25, 5], [.65, 5]], 1); maison(cx + D + 46, 24, 11, [[.5, 4]]);
  for (let x = 0; x < L; x++) { const h = Math.round(nAt(N8, x, 12) * 3); rc(c, x, gy - h, 1, wy - gy + h, '#0a1c22'); if (nAt(N4, x, 3) > .55) rc(c, x, gy - h - 1 - (x % 5 ? 0 : 1), 1, 2, '#173b3c'); else rc(c, x, gy - h, 1, 1, '#1c474a'); if (x % 7 < 3) rc(c, x, gy + 3 + x % 4, 2, 1, '#102a30'); }
  for (let i = 0; i < 7; i++) { const w = p.porte.w + 6 + i * 5; rc(c, cx - w, gy - 1 + i, w * 2, 1, i % 2 ? '#1d3d47' : '#5f8e90'); rc(c, cx - w * .55, gy - 1 + i, w * 1.1, 1, i % 2 ? '#3fa596' : '#aef3e4'); }
  p.lan = []; for (const d of [-1, 1]) { const x = cx + d * Math.round(34 * k), y = gy - 15; rc(c, x, y, 2, 18, '#081419'); rc(c, x + 1, y, 1, 18, '#2a515a'); rc(c, x - 2, y - 7, 6, 7, '#081419'); rc(c, x - 1, y - 6, 4, 5, '#7fe7d2'); rc(c, x, y - 5, 2, 3, '#e6fff8'); rc(c, x - 1, y - 8, 4, 1, '#2a515a'); p.lan.push([x - M + 1, y - 4, d]); }
  // la silhouette, minuscule et à contre-jour : cape, écharpe au vent, lanterne dans la main gauche
  const G = ['....###...', '...#####..', '...#####r.', '...#####r.', '....###...', '..eeeee...', '.ee####r..', 'ee.#####r.', '..######r.', '.#######r.', '.########r', '.########r', '..#######r', '...##.##..', '...##.##..', '...##.##..'], GC = { '#': '#08181e', r: '#4fae9f', e: '#2c6f6a' };
  p.heros = tsPix(10, 16, (x, y) => GC[G[y][x]]); p.hp = [p.cx - 10, gy - 11];
  const E = ['.#.....r....', '.##...#r....', '.######r....', '.#o##o#r....', '.######r..#.', '..#####...##', '.#######...#', '.########.##', '.#########r.', '.##..#.##...'], EC = { '#': '#0b2228', r: '#4fae9f', o: '#e6fff8' }; p.echo = tsPix(12, 10, (x, y) => EC[E[y][x]]);
  p.barque = tsPix(34, 9, (x, y) => { const e = y < 3 ? 0 : (y - 2) * 1.6, b = x - 17; if (y === 0 && (x < 4 || x > 30)) return '#2a515a'; if (y === 1 && (x < 6 || x > 28)) return '#1d3d47'; if (y >= 2 && Math.abs(b) < 17 - e) return y === 2 ? '#5f8e90' : y === 4 ? '#2a515a' : '#16333b'; });
}

// ---------- une image
function tsLueur(q, col, r, x, y, a) { const m = ctLueur(col, r); q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.max(0, Math.min(1, a)); q.drawImage(m, Math.round(x - r), Math.round(y - r)); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
function tsDessine(now) {
  const { W, H, p } = TS, X = $('#tcv').getContext('2d'), c = p.c, doux = entDoux(), t = now / 1000 * (doux ? .3 : 1), e = (now - TS.t0) / 1000, bas = GFX.key === 'low', fort = GFX.key === 'high'; D = doux ? 0 : Math.round(tsHaut(now) * p.ex); TS.px += ((doux ? 0 : TS.mx) - TS.px) * .06;
  const dec = f => Math.round(-TS.px * f), pose = (m, f, y = 0) => c.drawImage(m, dec(f) - p.M, Math.round(y)), file = (q, m, y, v, a, f) => { const w = m.width; q.globalAlpha = a; for (let x = Math.round((t * v + f * 90) % w) - w; x < W; x += w) q.drawImage(m, x, Math.round(y)); q.globalAlpha = 1; };
  const Dc = Math.round(D * .3), Dn = Math.round(D * .5); c.globalAlpha = 1; if (D) rc(c, 0, 0, W, Dc + 1, '#071118'); c.drawImage(p.ciel, 0, Dc); c.save(); c.translate(0, Dc);
  for (const [x, y, r, o] of p.et) if (r > .7) { const k = Math.sin(t * (.6 + r) + o); if (k > -.3) { rc(c, x, y, 1, 1, k > .5 ? '#e6f3e4' : '#9cc3c0'); if (r > .96 && k > .7) { c.globalAlpha = .5; rc(c, x - 1, y, 3, 1, '#9cc3c0'); rc(c, x, y - 1, 1, 3, '#9cc3c0'); c.globalAlpha = 1; } } }
  if (!doux && !bas) { const f = (t + 8) % 19; if (f < .7) for (let i = 0; i < 12; i++) { c.globalAlpha = (1 - i / 12) * (1 - f / .7); rc(c, W * .4 + f * 150 - i * 2, H * .04 + f * 60 - i * .8, 2, 1, '#dcfff7'); } c.globalAlpha = 1; } c.restore(); // une étoile filante, toutes les 19 s
  for (const n of p.nu.slice(0, 2)) file(c, n.m, n.y + Dn, n.v, n.a, n.f); pose(p.mont, 1.2, D * .82); file(c, p.nu[2].m, p.nu[2].y + D * .7, 3.2, .7, .35); pose(p.bois, 2, D * .92);
  c.save(); c.translate(0, D);
  if (!bas) file(c, p.brume, p.gy - 30 * p.k, 3.8, .16, .2);
  pose(p.tour, 3, -p.ex); const ox = dec(3), P = p.porte, vif = TS.vif = (TS.vif || 0) + ((TS.appel ? 1 : 0) - (TS.vif || 0)) * .08, souffle = .72 + vif * .24 + Math.sin(t * 1.1) * .2; // la porte s'éveille quand le choix est de partir
  for (const f of p.fen) { // une fenêtre vacille de temps en temps, jamais toutes
    if (!doux && now > f.fin + 200 && Math.random() < .0007) f.fin = now + 900 + Math.random() * 900; const v = now < f.fin && Math.sin(now / 110 + f.r * 9) > .1 ? !f.on : f.on; if (!v) continue;
    rc(c, f.x + ox, f.y, f.w, f.h, '#7fe7d2'); rc(c, f.x + ox, f.y, 1, f.h, '#46b3a3'); rc(c, f.x + ox + (f.w >> 1), f.y + 1, 1, f.h - 3, '#e6fff8'); rc(c, f.x + ox, f.y + Math.round(f.h * .45), f.w, 1, '#257a74'); if (!bas) tsLueur(c, '#3fa596', 11, f.x + ox + f.w / 2, f.y + f.h / 2, .5);
  }
  tsLueur(c, '#3fa596', Math.round(46 * p.k), P.x + ox, P.y, .75 * souffle); tsLueur(c, '#7fe7d2', Math.round(24 * p.k), P.x + ox, P.y, .4 * souffle);
  for (let i = 0; i < 9; i++) { const a = (t * .3 + i / 9) % 1; c.globalAlpha = 1 - a; rc(c, P.x + Math.sin(i * 2.4 + t * .8) * P.w * .7 + ox, p.gy - 3 - a * P.h * .8, 1, 2, '#ffffff'); } c.globalAlpha = 1;
  c.globalAlpha = .9; c.drawImage(p.voile, Math.round(p.cx - p.voile.width / 2 + ox + Math.sin(t * .13) * 6), -4 - D); c.globalAlpha = 1; file(c, p.haut, -24 * p.k - D, 5, .8, .6); // le haut de la Tour reste dans les nuages
  const or = dec(4); pose(p.rive, 4);
  for (const [x, y, o] of p.mais) tsLueur(c, '#8a6a3c', 8, x + or, y, .55 + Math.sin(t * 2 + o) * .08); for (const [x, y, d] of p.lan) tsLueur(c, '#3fa596', 15, x + or, y, .7 + Math.sin(t * 1.7 + d) * .12);
  for (const [x, y, o] of p.fum) for (let i = 0; i < 7; i++) { const a = (t * .14 + i / 7 + o) % 1, r = 1 + a * 4; c.globalAlpha = .3 * (1 - a); rc(c, x + or + a * 12 + Math.sin(a * 7 + o) * 2, y - a * 26, r, r, '#8fb9b4'); } c.globalAlpha = 1;
  file(c, p.brume, p.gy - 14 * p.k, 7, .3, .7);
  { const [x, y] = p.hp, lx = x + or - 2, ly = y + 10 + (Math.sin(t * 1.6) > 0 ? 1 : 0); c.drawImage(p.heros, x + or, y); c.drawImage(p.echo, x + or + 11, p.gy - 5 - (Math.sin(t * 2.3) > .6 ? 1 : 0)); tsLueur(c, '#7fe7d2', 17, lx, ly, .75); rc(c, lx - 2, ly - 3, 4, 5, '#081419'); rc(c, lx - 1, ly - 2, 2, 3, '#e6fff8'); }
  c.restore(); const n = Math.round(p.lum.length * (bas ? .4 : fort ? 1 : .7) * (doux ? .5 : 1)), luciole = (q, l, y0) => { const k = Math.sin(t * .6 * l.v + l.r * 3); if (k < -.35) return; const x = l.x + Math.sin(t * .16 * l.v + l.r) * 17 + Math.sin(t * .4 + l.r * 2) * 4 - TS.px * (l.g ? 7 : 4), y = y0 + Math.cos(t * .23 * l.v + l.r * 2) * 8; tsLueur(q, '#4fc4b2', l.g ? 9 : 5, x, y, .35 + k * .45); rc(q, x, y, l.g ? 2 : 1, l.g ? 2 : 1, k > .4 ? '#f0fff9' : '#a9f3e4'); };
  for (let i = 0; i < n; i++) if (!p.lum[i].g) luciole(c, p.lum[i], p.lum[i].y);
  // le lac : l'image retournée, ligne par ligne, qui ondule
  X.globalAlpha = 1; X.drawImage(p.im, 0, 0); const wy = p.wy + D, hl = H - wy; if (hl > 0) { rc(X, 0, wy, W, hl, '#0a1d24');
  for (let j = 0; j < hl; j++) { const s = wy - 1 - Math.floor(j * 1.7) - (bas ? 0 : Math.round(Math.sin(j * .7 - t * 2.2) * (.4 + j * .03))), dx = bas ? 0 : Math.round(Math.sin(j * .85 + t * 1.7) * (.5 + j * .05) + Math.sin(j * .31 - t) * .8); X.globalAlpha = .72 - j / hl * .34; X.drawImage(p.im, 0, Math.max(0, Math.min(wy - 1, s)), W, 1, dx, wy + j, W, 1); }
  X.globalAlpha = 1; X.globalCompositeOperation = 'multiply'; rc(X, 0, wy, W, hl, '#9fe0da'); X.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 46; i++) { const a = Math.sin(t * .9 + i * 2.1); if (a < .2) continue; X.globalAlpha = a * .3; rc(X, (i * 97 + t * 3) % (W + 20) - 10, wy + 1 + i * 37 % hl, 4 + i % 9, 1, i % 4 ? '#5d938b' : '#c3ddd2'); } X.globalAlpha = 1; rc(X, 0, wy, W, 1, '#1c474a');
  for (let i = 0; i < 13; i++) { const x = (i * 71 + 13) % W + or, w = 3 + i % 5; rc(X, x, wy, w, 2, '#081419'); rc(X, x, wy - 1, w - 1, 1, '#2a515a'); }
  { const bx = p.cx - Math.round(112 * p.k) + or, by = wy + 7 + (Math.sin(t * .9) > 0 ? 1 : 0); X.globalAlpha = .55; rc(X, bx + 3, by + 8, 28, 3, '#050d11'); X.globalAlpha = 1; X.drawImage(p.barque, bx, by); }
  for (const o of p.ro.slice(0, TS.pluie && !bas ? 22 : 4)) { const a = (t * (TS.pluie ? 1.1 : .3) + o[2]) % 1, y = wy + 5 + o[1] * (hl - 8), r = 1 + a * 6; X.globalAlpha = .4 * (1 - a); rc(X, o[0] - r, y, r * .7, 1, '#a9d8cc'); rc(X, o[0] + r * .3, y, r * .7, 1, '#a9d8cc'); rc(X, o[0] - r * .4, y + 1 + a, r * .8, 1, '#5d938b'); } X.globalAlpha = 1; }
  file(X, p.brume, p.wy - 6 + D, 10, .2, .4); if (!bas) file(X, p.brume, H - 24, 14, .13, .1);
  for (let i = 0; i < n; i++) if (p.lum[i].g) luciole(X, p.lum[i], p.lum[i].y + H * .1);
  if (TS.pluie && !doux) { X.globalAlpha = .26; for (let i = 0; i < (bas ? 40 : 120); i++) { const [x, y, l, v] = p.pl[i], Y = (y + t * 250 * v) % (H + 12) - 12, Xx = (x - Y * .18 + 60) % (W + 60) - 20; for (let j = 0; j < l; j += 3) rc(X, Xx - j * .18, Y + j, 1, 3, '#a9d8cc'); } X.globalAlpha = 1; }
  for (const [x, h, o, epi] of p.jonc) { const s = doux ? 0 : Math.sin(t * .8 + o) * 2.2; for (let j = 0; j < h; j += 2) { const r = j / h; rc(X, x + s * r * r - TS.px * 8, H - j - 1 + D * 1.5, r < .5 ? 2 : 1, 2, '#040a0d'); } if (epi) rc(X, x + s - TS.px * 8, H - h - 5 + D * 1.5, 2, 6, '#081419'); }
  X.globalAlpha = .62; X.drawImage(p.ombre, 0, 0); X.globalAlpha = 1;
  if (TS.part) { const k = Math.min(1, (now - TS.part) / 520), m = p.haut; X.globalAlpha = k; for (let i = 0; i < 9; i++) { const d = i & 1 ? 1 : -1; X.drawImage(m, Math.round(d * (1 - k) * W * .9 - 40 - i * 11), Math.round(i * H / 8 - 34), m.width * 1.4, 72 * p.k); } X.globalAlpha = 1; } // départ : la brume se referme
  if (e < 3.2 && !doux) { // entrée : la brume s'écarte
    const k = Math.max(0, 1 - e / 3.2), o = 1 - k * k * (3 - 2 * k), m = p.haut; X.globalAlpha = Math.min(1, k * 1.5);
    for (let i = 0; i < 9; i++) { const d = i & 1 ? 1 : -1; X.drawImage(m, Math.round(d * o * W * 1.1 - (d < 0 ? 40 + i * 13 : 90 + i * 9)), Math.round(i * H / 8 - 34), m.width * 1.4, 72 * p.k); }
    X.globalAlpha = Math.max(0, 1 - e / 1.1); if (!ENT.on) rc(X, 0, 0, W, H, '#050b0f'); X.globalAlpha = 1;
  }
}

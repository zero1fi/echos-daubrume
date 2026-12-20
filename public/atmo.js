// Échos d'Aubrume : caméra, lumière, météo, reflets, brume, profondeur. Réglages par monde dans decor.js.
const ATMO = window.ATMO = { B: null, key: '', amb: null, wind: 0, off: 0, rain: 0, flash: 0, bolt: 900, zoom: 1, cx: 0, cy: 0, ct: 0, lights: [], puffs: [], rings: [], prints: [], crush: new Map(), seen: new Map(), lit: false };
const LVQ = () => GFX.key === 'low' ? 0 : GFX.key === 'mid' ? 1 : 2;

// réglage du lieu actuel : monde + météo de l'étage + deuil au village
function biomeNow() {
  if (!save || INTRO.on || FF.on || map()?.inside) return null;
  const dun = save.map === 'donjon' && DG, sad = !dun && PLACES[save.map] && save.map !== 'nuit' && deuilNow() ? 1 : 0, key = dun ? 'f' + DG.fl : save.map + sad;
  if (ATMO.key === key && ATMO.B) return ATMO.B;
  let B = dun ? BIOMES[worldOf(DG.fl).n] : PLACES[save.map]; if (!B) return null;
  B = { ...B, wx: B.wx.map(a => [...a]), amb: [...B.amb] }; ATMO.key = key;
  const add = (k, w = 1) => {
    const F = FLOORFX[k]; if (!F) return;
    if (F.calm) B.wx = B.wx.filter(a => !a[0].startsWith('rain'));
    for (const [t, n] of F.wx || []) { const o = B.wx.find(a => a[0] === t); if (o) o[1] = Math.max(o[1], n * w); else B.wx.push([t, n * w]); }
    if (F.amb) B.amb = B.amb.map((v, i) => v * F.amb[i]);
    if (F.fog) B.fog = [B.fog[0], Math.min(.8, B.fog[1] + F.fog * w)];
    for (const z of ['snow', 'storm', 'moon']) if (F[z]) B[z] = F[z];
    if (F.wet) B.wet = Math.max(B.wet, F.wet); if (F.sheen) B.sheen = Math.max(B.sheen, F.sheen);
  };
  if (dun) {
    const th = THEMES[DG.fl], el = th.types?.[0], wn = worldOf(DG.fl).n; add(th.fx); if (th.fx2 && !B.snow) add(th.fx2, .7);
    if (th.tint) { const c = [1, 3, 5].map(i => parseInt(th.tint[0].slice(i, i + 2), 16)), mx = Math.max(40, ...c), a = th.tint[1]; B.amb = B.amb.map((v, i) => v * (1 - a * .75 + a * .75 * (c[i] / mx)) * (1 - a * .22)); }
    if (DG.fl === CFG.special.horreur) { B.amb = B.amb.map(v => v * .62); B.rays = null; B.fog = ['120,120,150', .6]; B.fond = null; }
    B.elem = { feu: [255, 120, 40], glace: [110, 210, 255], foudre: [255, 226, 90], eau: [80, 170, 255], plante: [150, 230, 110], astral: [190, 130, 255] }[el] || [255, 140, 60];
    if (wn === 8) { B.lamp = [B.elem + '', .05, 2.4]; if (el === 'glace') B.fond = 'gouffre'; }
    if (wn === 10) { const k = (DG.fl - 90) / 10; B.amb = B.amb.map(v => v * (.86 + k * .16)); }
  } else if (sad) { add('rain', .7); B.amb = B.amb.map((v, i) => v * [.6, .64, .78][i]); B.rays = null; B.wx = B.wx.filter(a => a[0] !== 'pollen'); }
  if (B.moon) { // l'astre est dans le ciel, en haut à droite : le vide autour du terrain le montre, les ombres partent à l'opposé
    const red = B.moon === 'lune'; Object.assign(B, { fond: B.moon, sun: [-.9, .62, .45], clouds: 0, wash: red ? ['200,30,50', .07] : ['255,220,170', .03], rays: red ? ['255,70,70', .16] : ['255,226,180', .1], vig: red ? ['24,2,12', .7] : ['4,4,14', .8], fog: [red ? '170,60,80' : '130,130,160', .22], deep: red ? '22,4,14' : '6,6,16' });
    B.wx = B.wx.filter(a => !/^(rain|flies|wisp|pollen)/.test(a[0]));
  }
  ATMO.rain = B.wx.find(a => a[0].startsWith('rain'))?.[1] || 0; ATMO.red = B.wx.some(a => a[0] === 'rainred'); B.wx = B.wx.filter(a => !a[0].startsWith('rain'));
  if (ATMO.rain) B.amb = B.amb.map(v => v * .92);
  B.cave = dun ? worldOf(DG.fl).light || 0 : 0;
  if (B.snow) { B.fog = ['222,234,250', B.fog[1]]; B.deep = '38,54,84'; B.vig = ['30,44,76', .55]; B.wx = B.wx.filter(x => x[0] !== 'flies' && x[0] !== 'pollen'); if (B.rays) B.rays = ['214,230,255', .12]; }
  // jamais trop sombre pour jouer, sauf grottes, astres et Bois des Silences
  const lum = (B.amb[0] + B.amb[1] + B.amb[2]) / 3; if (!B.cave && !B.moon && lum < .62 && !(dun && DG.fl === CFG.special.horreur)) B.amb = B.amb.map(v => v * .62 / lum);
  Object.assign(ATMO, { puffs: [], rings: [], prints: [], flash: 0, bolt: tick + 400 }); ATMO.crush.clear(); ATMO.seen.clear();
  return ATMO.B = B;
}

// ---------- sol : on retravaille le cache une fois, au chargement de la carte
const _groundCacheD = groundCache;
groundCache = function (m, wf) {
  const B = biomeNow(); if (!B || m !== map()) return _groundCacheD(m, wf);
  const tag = ATMO.key + (LVQ() ? 1 : 0); if (m.gc?.tag && m.gc.tag !== tag) m.gc = null;
  const c = _groundCacheD(m, wf); if (m.gc.ok?.has(c)) return c;
  const first = !m.gc.tag; m.gc.tag = tag; (m.gc.ok ||= new Set()).add(c);
  if (first) { MATS.glow = B.elem || [255, 130, 50]; m.dep = depthMap(m); m.void = !!B.fond; m.emiC = m.deepC = m.wetD = null; }
  if (first && B.moon) orbPlace(m, B);
  paintGround(m, c, B, first);
  if (first) groundCache(m, 1 - wf); // la deuxième image de l'eau tout de suite, pas d'à-coup plus tard
  return c;
};
const _groundD = drawGroundFast;
drawGroundFast = (m, x0, y0, x1, y1, T, wf) => {
  const B = biomeNow(); if (!B) { ATMO.lit = false; return _groundD(m, x0, y0, x1, y1, T, wf); }
  groundCache(m, wf);
  if (m.void) { backdrop(B); _groundD(m, Math.max(x0, -GM), Math.max(y0, -GM), Math.min(x1, m.w + GM - 1), Math.min(y1, m.h + GM - 1), T, wf); } else _groundD(m, x0, y0, x1, y1, T, wf);
  lightsNow(m, B, T); groundLife(m, B, T, x0, y0, x1, y1); if (LVQ()) reflections(m, B);
};

// ---------- arrière-plans en parallaxe, dessinés une fois en petit puis agrandis
const BACKS = {};
function backLayers(kind) {
  const H = Math.ceil(cv.height / Z) + 8, W = 512, key = kind + H; if (BACKS[key]) return BACKS[key];
  const L = [], R = rng(kind.length * 97 + 5);
  const mk = (px, py, vx, fn) => { const c = mkCanvas(W, H), x = c.getContext('2d'); fn(x); L.push({ c, px, py, vx }); };
  const grad = cols => mk(0, 0, 0, x => {
    const id = x.createImageData(W, H), n = cols.length - 1;
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const f = clamp(y / H * n + BAY[(y & 3) * 4 + (X & 3)] * .22, 0, n - .001), i = f | 0, a = Math.round((f - i) * 5) / 5, q = (y * W + X) * 4; for (let c = 0; c < 3; c++) id.data[q + c] = cols[i][c] + (cols[i + 1][c] - cols[i][c]) * a; id.data[q + 3] = 255; }
    x.putImageData(id, 0, 0);
  });
  const ridge = (px, py, base, amp, col, seed, rim) => mk(px, py, 0, x => { for (let X = 0; X < W; X++) { const h = base * H - (nAt(N32, X >> 1, seed) * .7 + nAt(N8, X, seed) * .3) * amp | 0; x.fillStyle = col; x.fillRect(X, h, 1, H); if (rim) { x.fillStyle = rim; x.fillRect(X, h, 1, 2); } } });
  const puffs = (px, py, vx, n, col, y0, y1, sz) => mk(px, py, vx, x => {
    const el = (c, X, Y, a, b) => { x.fillStyle = c; x.beginPath(); x.ellipse(X | 0, Y | 0, a | 0, b | 0, 0, 0, 7); x.fill(); };
    for (let i = 0; i < n; i++) { const X = R() * W, Y = (y0 + R() * (y1 - y0)) * H, P2 = [...Array(7)].map((_, j) => [X + (j - 3) * sz * .7, Y + (R() - .5) * sz * .5, sz * (.4 + R() * .7)]); for (const o of [-W, 0, W]) { for (const [a, b, r] of P2) el(`rgb(${col[0]})`, a + o, b + 3, r * 1.3, r * .6); for (const [a, b, r] of P2) el(`rgb(${col[1]})`, a + o, b, r * 1.2, r * .5); } }
  });
  const towerAt = (x, X, Y, w, h, col, win, flip) => {
    x.save(); if (flip) { x.translate(0, 2 * Y); x.scale(1, -1); } x.fillStyle = col; x.fillRect(X, Y - h, w, h + H); x.fillRect(X - 2, Y - h, w + 4, 4); x.beginPath(); x.moveTo(X - 3, Y - h); x.lineTo(X + w / 2, Y - h - w * 1.1); x.lineTo(X + w + 3, Y - h); x.fill();
    x.fillStyle = win; for (let y = Y - h + 8; y < Y + 60; y += 11) for (let i = 3; i < w - 3; i += 7) if (R() < .5) x.fillRect(X + i, y, 2, 4); x.restore();
  };
  if (kind === 'ciel') {
    grad([[78, 108, 170], [150, 160, 200], [244, 196, 160], [255, 226, 180]]); ridge(.04, .02, .72, 70, '#8e93bd', 11);
    mk(.06, .03, 0, x => { towerAt(x, 180, H * .66, 20, 96, '#6f6f9e', '#ffe0a0'); towerAt(x, 420, H * .7, 12, 50, '#7a7aa8', '#ffe0a0'); });
    ridge(.09, .05, .86, 54, '#6d74a6', 90); puffs(.16, .1, .05, 9, ['204,172,186', '252,232,220'], .2, .95, 13); puffs(.3, .2, .12, 6, ['226,190,184', '255,248,236'], .3, 1, 20);
  }
  if (kind === 'gouffre') {
    grad([[4, 5, 16], [10, 14, 36], [16, 26, 58], [8, 10, 28]]);
    mk(.08, .06, 0, x => { for (let i = 0; i < 46; i++) { const X = R() * W | 0, Y = R() * H | 0, h = 4 + R() * 12 | 0, c = R() < .7 ? '90,180,240' : '160,120,240'; x.fillStyle = `rgba(${c},.12)`; x.beginPath(); x.arc(X, Y, h * 1.6, 0, 7); x.fill(); x.fillStyle = `rgba(${c},.55)`; x.fillRect(X, Y - h, 2, h); x.fillRect(X + 2, Y - (h * .6 | 0), 2, h * .6 | 0); x.fillStyle = 'rgba(220,245,255,.6)'; x.fillRect(X, Y - h, 1, h >> 1); } });
    ridge(.15, .1, 1, 60, '#05060f', 40, '#1a2448');
  }
  if (kind === 'abime') {
    grad([[22, 4, 34], [50, 14, 74], [84, 24, 104], [28, 4, 44]]); puffs(.1, .07, .05, 8, ['50,12,72', '80,28,106'], .1, 1, 20);
    mk(.16, .12, 0, x => { x.strokeStyle = 'rgba(214,92,250,.5)'; for (let i = 0; i < 9; i++) { let X = R() * W, Y = 0; x.beginPath(); x.moveTo(X, Y); while (Y < H) { X += (R() - .5) * 26; Y += 10 + R() * 14; x.lineTo(X, Y); } x.stroke(); } });
    puffs(.26, .18, -.09, 5, ['34,4,52', '62,18,84'], .2, 1, 26);
  }
  if (kind === 'renverse') {
    grad([[168, 158, 226], [104, 96, 180], [52, 44, 112], [22, 18, 60]]);
    mk(.03, .02, 0, x => { for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(240,236,255,${.2 + R() * .6})`; const s = R() < .85 ? 1 : 2; x.fillRect(R() * W | 0, H * .4 + R() * H * .6 | 0, s, s); } });
    mk(.08, .05, 0, x => { towerAt(x, 120, H * .1, 24, 80, '#4a4290', '#cfc4ff', true); towerAt(x, 330, 0, 34, 120, '#3c3580', '#cfc4ff', true); towerAt(x, 440, H * .08, 14, 46, '#564ea0', '#cfc4ff', true); });
    puffs(.18, .12, -.06, 6, ['70,62,140', '128,118,196'], 0, .7, 16);
  }
  if (kind === 'mer') {
    grad([[26, 54, 88], [34, 78, 116], [30, 66, 104], [16, 40, 72]]);
    for (let l = 0; l < 3; l++) mk(.2 + l * .25, .2 + l * .25, (l - 1) * .1 + .05, x => { for (let i = 0; i < 60 + l * 20; i++) { const X = R() * W | 0, Y = R() * H | 0, w = 6 + R() * 20 | 0; x.fillStyle = `rgba(${l === 2 ? '190,226,244' : '80,140,180'},${.16 + l * .1})`; for (const o of [0, -W]) { x.fillRect(X + o, Y, w, 1); x.fillRect(X + o + 3, Y - 1, w - 7, 1); } } });
  }
  if (kind === 'lave') {
    grad([[26, 10, 14], [54, 18, 16], [92, 30, 18], [40, 12, 14]]);
    mk(.12, .09, 0, x => { const id = x.createImageData(W, H); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const a = Math.abs(nAt(N32, X, y) - .5 + (nAt(N8, X, y) - .5) * .2); if (a > .06) continue; id.data.set(a < .02 ? [255, 190, 90, 255] : [214, 74, 30, 190], (y * W + X) * 4); } x.putImageData(id, 0, 0); });
    puffs(.24, .16, .07, 5, ['30,14,16', '52,24,24'], 0, 1, 22);
  }
  if (kind === 'toits') {
    grad([[18, 20, 52], [30, 32, 74], [46, 44, 92], [24, 22, 56]]);
    const roofs = (px, py, n, y0, col, rim, win) => mk(px, py, 0, x => { for (let i = 0; i < n; i++) { const w = 34 + R() * 34 | 0, X = i * W / n | 0, Y = (y0 + R() * .18) * H | 0; x.fillStyle = col; x.fillRect(X, Y, w, H); x.beginPath(); x.moveTo(X - 4, Y); x.lineTo(X + w / 2, Y - 18); x.lineTo(X + w + 4, Y); x.fill(); x.fillStyle = rim; x.fillRect(X - 4, Y, w + 8, 2); for (let y = Y + 8; y < H; y += 13) for (let a = 5; a < w - 5; a += 9) if (R() < .42) { x.fillStyle = 'rgba(255,176,90,.2)'; x.fillRect(X + a - 1, y - 1, 6, 8); x.fillStyle = win; x.fillRect(X + a, y, 4, 6); } } });
    roofs(.05, .03, 11, .12, '#262a5c', '#3a3f78', '#d8a060'); roofs(.12, .08, 9, .4, '#1a1c44', '#31356a', '#ffc070'); roofs(.2, .14, 7, .68, '#10112e', '#262a58', '#ffd28a');
  }
  if (kind === 'aube') {
    grad([[120, 130, 190], [226, 160, 180], [255, 204, 168], [255, 234, 196]]);
    mk(.02, .02, 0, x => { x.fillStyle = 'rgba(255,240,206,.35)'; x.beginPath(); x.arc(256, H * .58, 62, 0, 7); x.fill(); x.fillStyle = 'rgba(255,248,226,.95)'; x.beginPath(); x.arc(256, H * .58, 30, 0, 7); x.fill(); });
    ridge(.05, .03, .8, 60, '#c98aa8', 60, '#f4c0b4'); ridge(.1, .06, .94, 44, '#9a6f9c', 130, '#d89ab0'); puffs(.18, .12, .05, 8, ['232,160,170', '255,226,210'], .2, 1, 16);
  }
  if (kind === 'lune' || kind === 'eclipse') {
    const red = kind === 'lune', c = red ? ['46,10,24', '110,26,40'] : ['14,14,30', '40,38,60']; grad(red ? [[12, 5, 20], [40, 8, 26], [84, 18, 34], [44, 8, 24]] : [[5, 6, 16], [14, 15, 34], [40, 34, 48], [16, 14, 28]]);
    mk(.02, .015, 0, x => { for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(255,${red ? '214,214' : '244,226'},${.15 + R() * .6})`; const s = R() < .9 ? 1 : 2; x.fillRect(R() * W | 0, R() * H * .8 | 0, s, s); } });
    L.push({ moon: kind }); ridge(.05, .03, .84, 62, red ? '#2c0a1c' : '#0e0f20', 60, red ? '#a03040' : '#6a604c'); puffs(.1, .07, .07, 5, c, .15, .9, 12); ridge(.1, .06, .98, 46, red ? '#16040f' : '#070812', 130, red ? '#5c1a2a' : '#343040'); puffs(.2, .14, .12, 4, c, .3, 1, 18);
  }
  return BACKS[key] = L;
}
// la Lune Rouge : vraie sphère avec mers et cratères. L'éclipse : disque noir et couronne qui ondule
const ORB = {};
function orbC(kind) {
  if (ORB[kind]) return ORB[kind]; const n = 112, r = n / 2 - 1, c = mkCanvas(n, n), x = c.getContext('2d'), id = x.createImageData(n, n), R = rng(91);
  const cr = [...Array(26)].map(() => { const a = R() * 6.28, d = Math.sqrt(R()) * r * .9; return [Math.cos(a) * d, Math.sin(a) * d, 2 + R() ** 3 * 11]; }), P5 = [[38, 6, 18], [86, 14, 26], [140, 30, 34], [190, 56, 46], [226, 96, 66], [250, 150, 104]];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const X = i - n / 2 + .5, Y = j - n / 2 + .5, d = Math.hypot(X, Y); if (d > r) continue;
    const z = Math.sqrt(1 - (d / r) ** 2), q = (j * n + i) * 4; if (kind === 'eclipse') { const v = 5 + (1 - z) ** 4 * 26; id.data.set([v, v * .95, v * 1.5, 255], q); continue; }
    const u = X / (.45 + z * .55), w = Y / (.45 + z * .55); let l = .25 + z * .5 - X / r * .1 - Y / r * .16, sea = nAt(N32, u + 60 | 0, w + 90 | 0) * .7 + nAt(N8, u + 9 | 0, w + 40 | 0) * .3;
    l -= clamp((sea - .48) * 2.6, 0, .3); l += (nAt(N4, u + 80 | 0, w + 80 | 0) - .5) * .12;
    for (const [a, b, s] of cr) { const e = Math.hypot(X - a, Y - b) / (s * (.4 + z * .6)); if (e < .82) l -= .09 + ((X - a) + (Y - b)) / s * -.06; else if (e < 1.1) l += .07 - ((X - a) + (Y - b)) / s * .05; }
    const k = clamp(l * 6.2 + BAY[(j & 3) * 4 + (i & 3)] * .8, 0, 5.99) | 0; id.data.set([...P5[k], 255], q);
  }
  x.putImageData(id, 0, 0); return ORB[kind] = c;
}
function coronaC(v) { // filaments de lumière autour du disque noir
  const key = 'cor' + v; if (ORB[key]) return ORB[key]; const n = 260, c = mkCanvas(n, n), x = c.getContext('2d'), id = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = i - n / 2 + .5, Y = j - n / 2 + .5, d = Math.hypot(X, Y) - 54; if (d < -2) continue; const a = Math.atan2(Y, X) / 6.2832 * NZ * 2 + v * 70 | 0, s = .35 + nAt(N32, a, 10 + v * 50) * 1.1, f = .55 + nAt(N8, a * 2, (d / 5 | 0) + v * 30) * .9, k = Math.exp(-Math.max(0, d) / (20 * s)) * f * clamp(1 - d / 74, 0, 1) + (d < 2.5 ? .9 : 0), t = clamp(Math.exp(-d / 12), 0, 1); id.data.set([255, 214 + 36 * t, 170 + 70 * t, clamp(k, 0, 1) * 255], (j * n + i) * 4); }
  x.putImageData(id, 0, 0); return ORB[key] = c;
}
function orbDraw(x, kind, X, Y, s, a = 1) { // s : taille d'un pixel de l'astre
  const red = kind === 'lune', br = .9 + Math.sin(tick / 120) * .1, d = (img, k, al) => { x.globalAlpha = al * a; x.drawImage(img, Math.round(X - k / 2), Math.round(Y - k / 2), k, k); }, op = x.globalCompositeOperation; x.globalCompositeOperation = 'lighter';
  d(glowC(red ? '255,60,60' : '255,220,170'), 420 * s, (red ? .34 : .22) * br); d(glowC(red ? '255,110,80' : '255,236,200'), 200 * s, (red ? .5 : .4) * br);
  if (!red) { d(coronaC(0), 260 * s, .55 + Math.sin(tick / 70) * .2); d(coronaC(1), 260 * s * (1 + Math.sin(tick / 190) * .03), .55 - Math.sin(tick / 70) * .2); }
  x.globalCompositeOperation = op; d(orbC(kind), 112 * s, 1);
  if (!red) { x.globalCompositeOperation = 'lighter'; const g0 = X, g1 = Y; X += 38 * s; Y -= 39 * s; d(glowC('255,246,224'), 46 * s * br, .95); X = g0; Y = g1; x.globalCompositeOperation = op; } x.globalAlpha = 1;
}
// à l'arrivée, l'astre se place du côté où le ciel est le plus dégagé, puis n'en bouge plus ; ombres et rayons suivent
function orbPlace(m, B) {
  const T = 16 * Z, [sx, sy] = DG ? DG.start : [P.x, P.y]; let best = -1;
  for (const [a, b] of [[.7, .28], [.26, .42], [.72, .5], [.5, .24], [.3, .7], [.7, .74]]) { let n = 0; const X = sx + (a - .5) * cv.width / T, Y = sy + (b - .5) * cv.height / T; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < 11 && isVoid(m, Math.round(X + i), Math.round(Y + j))) n++; if (n > best + 2) { best = n; B.orb = [a, b]; } }
  B.sun = [B.orb[0] > .5 ? -.9 : .9, .62, .45];
}
const orbAt = () => { const m = map(), [sx, sy] = DG?.start || [m.w / 2, m.h / 2], o = ATMO.B?.orb || [.7, .27]; return [cv.width * o[0] - clamp((cam.x + cv.width / 2 - sx * 16 * Z) * .06, -cv.width * .12, cv.width * .12), cv.height * o[1] - clamp((cam.y + cv.height / 2 - sy * 16 * Z) * .05, -cv.height * .07, cv.height * .07)]; };
function backdrop(B) {
  g.imageSmoothingEnabled = false; const W = cv.width;
  for (const l of backLayers(B.fond)) {
    if (l.moon) { const [X, Y] = orbAt(); orbDraw(g, l.moon, X, Y, Z * .95); continue; }
    const w = l.c.width * Z, y = Math.round(clamp((map().h * 8 * Z - cam.y - cv.height / 2) * l.py * .35, -4 * Z, 60 * Z)); let x = -((cam.x * l.px + tick * l.vx * Z) % w); if (x > 0) x -= w;
    for (x = Math.round(x); x < W; x += w) g.drawImage(l.c, x, y - 4 * Z * (y > 0 ? 0 : 1), w, l.c.height * Z);
  }
  if (ATMO.flash > .02) { g.fillStyle = `rgba(200,215,255,${ATMO.flash * .5})`; g.fillRect(0, 0, W, cv.height); }
}

// ---------- lumières visibles : lanterne du joueur, portail, objets, portes, coffres
const LAMPC = {};
function glowC(col) { if (LAMPC[col]) return LAMPC[col]; const c = mkCanvas(96, 96), x = c.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [k, a] of [[0, 1], [.25, .78], [.5, .4], [.75, .13], [1, 0]]) gr.addColorStop(k, `rgba(${col},${a})`); x.fillStyle = gr; x.fillRect(0, 0, 96, 96); return LAMPC[col] = c; }
function lightsNow(m, B, T) {
  const L = ATMO.lights; L.length = 0; const W = cv.width, H = cv.height;
  const put = (x, y, r, c, a = 1, k) => { const X = x * Z - cam.x, Y = y * Z - cam.y, rr = r * T; if (X > -rr && Y > -rr && X < W + rr && Y < H + rr) L.push({ X, Y, r: rr, c, a, k }); };
  const fl = s => .88 + Math.sin(tick / 9 + s) * .06 + Math.sin(tick / 3.7 + s * 2) * .04;
  if (save.team.length && !P.hide) put(P.x * 16 + (P.tx - P.x) * P.prog + 8, P.y * 16 + (P.ty - P.y) * P.prog + 6, B.cave ? B.cave * 1.3 : 3.4, B.cave ? '255,236,206' : '255,206,140', fl(0), 'moi');
  const st = DG && save.map === 'donjon' ? DG.stairs : save.map === 'halte' ? HALTE_PORTAL : save.map === 'nuit' ? NUIT_PORTAL : null;
  if (st) put(st[0] * 16 + 8, st[1] * 16 + 4, 2.8 + Math.sin(tick / 18) * .2, '170,120,255', 1, 'portail');
  for (const l of m.lamps || []) put(l.x, l.y, l.r, l.c, l.k === 'porte' && (tick + l.s * 9) % 700 < 14 ? .35 : fl(l.s), l.k);
  if (DG && save.map === 'donjon') for (const c of DG.chests) put(c.x * 16 + 8, c.y * 16 + 8, 1.1 + (c.sz || 0) * .25, (c.sz || 0) > 2 ? '255,215,110' : '190,225,255', .5);
  if (save.map === 'nuit') for (const p of LAMPS) put(p[0] * 16 + 8, p[1] * 16 - 2, 2.6, '255,184,96', fl(p[0]), 'reverbere');
  for (const o of Object.values(net.others)) if (o.map === netMap()) put(o.px + 8, o.py + 6, B.cave ? 2 : 2.4, '255,206,140', .8);
}

// ---------- vie au sol : traces, herbe couchée, éclats de l'eau, lanternes posées, veines qui battent
function groundLife(m, B, T, x0, y0, x1, y1) {
  if (m.emiC) emissive(m, .5 + Math.sin(tick / 34) * .22, false);
  for (const f of ATMO.prints) { const a = 1 - (tick - f.t) / 620; if (a <= 0) continue; g.fillStyle = `rgba(${B.snow ? '90,110,160' : '10,8,20'},${a * (B.snow ? .45 : .3)})`; const X = Math.round(f.x * Z - cam.x), Y = Math.round(f.y * Z - cam.y); g.fillRect(X, Y, 2 * Z, 2 * Z); g.fillRect(X + (f.v ? 4 : 1) * Z, Y + (f.v ? 2 : 5) * Z, 2 * Z, 2 * Z); }
  for (const [k, t] of ATMO.crush) { const a = 1 - (tick - t) / 260; if (a <= 0) { ATMO.crush.delete(k); continue; } const [x, y] = k.split(',').map(Number); g.fillStyle = `rgba(8,30,20,${a * .34})`; g.beginPath(); g.ellipse(x * T - cam.x + T / 2, y * T - cam.y + T * .7, T * .42, T * .24, 0, 0, 7); g.fill(); }
  for (let y = Math.max(0, y0); y <= Math.min(m.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(m.w - 1, x1); x++) if (m.rows[y][x] === '~') {
    const s = hsh(x, y) % 97, k = Math.sin(tick / 26 + s); if (k < .1 || !puddle(m, x * 16 + s % 9 + 2, y * 16 + 3 + s % 10) || !puddle(m, x * 16 + s % 9 + 8, y * 16 + 3 + s % 10)) continue;
    g.fillStyle = `rgba(214,240,255,${k * .42})`; const X = x * T - cam.x + ((s % 9) + Math.sin(tick / 40 + s) * 2 | 0) * Z, Y = y * T - cam.y + (3 + s % 10) * Z; g.fillRect(X, Y, (4 + s % 4) * Z, Z / 2); g.fillRect(X + 2 * Z, Y + Z, 2 * Z, Z / 2);
  }
  for (const l of m.lamps || []) if (l.k === 'lanterne') {
    const X = Math.round((l.x - 3) * Z - cam.x), Y = Math.round((l.y - 1) * Z - cam.y); if (X < -T || Y < -T || X > cv.width || Y > cv.height) continue;
    const f = Math.sin(tick / 5 + l.s) > 0 ? 1 : 0; g.fillStyle = '#1a1620'; g.fillRect(X, Y + 2 * Z, 6 * Z, 8 * Z); g.fillRect(X + 2 * Z, Y, 2 * Z, 2 * Z); g.fillStyle = '#ffb050'; g.fillRect(X + Z, Y + 3 * Z, 4 * Z, 6 * Z); g.fillStyle = '#fff2c0'; g.fillRect(X + 2 * Z, Y + (5 - f) * Z, 2 * Z, (3 + f) * Z);
  }
  for (const r of ATMO.rings) {
    const k = (tick - r.t) / r.l, X = r.x * Z - cam.x, Y = r.y * Z - cam.y;
    if (r.w) { g.strokeStyle = `rgba(206,226,255,${(1 - k) * .5})`; g.lineWidth = Math.max(1, Z * .4); for (const q of [k, k - .3]) if (q > 0) { g.beginPath(); g.ellipse(X, Y, (1 + q * r.s) * Z, (.5 + q * r.s * .45) * Z, 0, 0, 7); g.stroke(); } }
    else { g.fillStyle = `rgba(214,230,255,${(1 - k) * .55})`; const h = Math.sin(k * 3.1) * 3, s = Z / 2; g.fillRect(X - (1 + k * 3) * Z, Y - h * Z, s, s); g.fillRect(X + (1 + k * 3) * Z, Y - h * Z, s, s); g.fillRect(X, Y - h * 1.5 * Z, s, s); }
  }
}
function emissive(m, a, add) {
  const O = GM * 16, ax = Math.max(0, Math.floor(cam.x / Z) + O), ay = Math.max(0, Math.floor(cam.y / Z) + O), w = Math.min(Math.ceil(cv.width / Z) + 1, m.emiC.width - ax), h = Math.min(Math.ceil(cv.height / Z) + 1, m.emiC.height - ay); if (w <= 0 || h <= 0) return;
  g.globalAlpha = a; if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(m.emiC, ax, ay, w, h, (ax - O) * Z - cam.x, (ay - O) * Z - cam.y, w * Z, h * Z); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------- reflets : tout est redessiné à l'envers en petit, découpé par les flaques, puis posé ligne par ligne avec une ondulation
let RFC = null;
function reflections(m, B) {
  if ((!m.wetC && !m.wetView) || (!B.wet && !B.sheen && !(m.hasW ??= m.rows.some(r => r.includes('~'))))) return;
  const w = Math.ceil(cv.width / Z) + 2, h = Math.ceil(cv.height / Z) + 2, O = GM * 16; if (!RFC || RFC.width !== w || RFC.height !== h) RFC = mkCanvas(w, h);
  const r = RFC.getContext('2d'), cx = Math.floor(cam.x / Z), cy = Math.floor(cam.y / Z); r.globalCompositeOperation = 'source-over'; r.globalAlpha = 1; r.imageSmoothingEnabled = false; r.clearRect(0, 0, w, h);
  const s = B.vig[0].split(',').map(v => Math.round(Math.min(255, v * 1.4 + 70))); r.fillStyle = `rgba(${s},.34)`; r.fillRect(0, 0, w, h);
  if (ATMO.flash > .02) { r.fillStyle = `rgba(220,232,255,${ATMO.flash})`; r.fillRect(0, 0, w, h); }
  if (B.moon) { // l'astre et sa traînée de lumière se reflètent dans chaque flaque
    const [X, Y] = orbAt(), rx = X / Z, red = B.moon === 'lune'; r.globalCompositeOperation = 'lighter'; r.globalAlpha = red ? .34 : .26; const c = glowC(red ? '255,50,56' : '255,214,160'); r.drawImage(c, rx - w * .3, -h * .1, w * .6, h * 1.3); r.globalCompositeOperation = 'source-over'; r.globalAlpha = 1;
    // chaque flaque voit le même ciel : le disque se répète de flaque en flaque et glisse un peu quand on marche
    const gx = 78, gy = 62, ax = ((cx * .8 % gx) + gx) % gx, ay = ((cy * .8 % gy) + gy) % gy; for (let j = -1; j * gy - ay < h + gy; j++) for (let i = -1; i * gx - ax < w + gx; i++) { const ox = i * gx - ax + (j & 1 ? gx / 2 : 0), oy = j * gy - ay; r.globalCompositeOperation = 'lighter'; r.globalAlpha = .5; r.drawImage(c, ox - 34, oy - 34, 68, 68); if (!red) { r.globalAlpha = .9; r.drawImage(coronaC(0), ox - 33, oy - 33, 66, 66); } r.globalCompositeOperation = 'source-over'; r.globalAlpha = 1; r.drawImage(orbC(B.moon), Math.round(ox - 14), Math.round(oy - 14), 28, 28); }
  }
  const flip = (fy, fn) => { r.save(); r.translate(0, 2 * fy); r.scale(1, -1); fn(); r.restore(); };
  // lumières : traînées chaudes dans l'eau
  r.globalCompositeOperation = 'lighter';
  for (const l of ATMO.lights) if (l.k !== 'moi') { const X = l.X / Z, Y = l.Y / Z + 20, R = l.r / Z; r.globalAlpha = .8 * l.a; r.drawImage(glowC(l.c), X - R * .3, Y - R * .5, R * .6, R * 1.6); }
  r.globalCompositeOperation = 'source-over'; r.globalAlpha = .8;
  if (LVQ() > 1) {
    const ty0 = Math.floor(cy / 16) - 1, ty1 = ty0 + Math.ceil(h / 16) + 2, tx0 = Math.floor(cx / 16) - 1, tx1 = tx0 + Math.ceil(w / 16) + 2, TR = curTheme()?.trees || TREES;
    for (let y = ty0; y < ty1; y++) for (let x = tx0; x < tx1; x++) if (tileAt(x, y) === 'T' && isOpen(tileAt(x, y + 1))) { const o = OBJ[TR[hsh(x, y) % TR.length]], fy = (y + 1) * 16 + 3 - cy; flip(fy, () => blit(r, o[0], o[1], o[2], o[3], o[4], x * 16 - 8 - cx, fy - o[4], 1)); }
  }
  for (const o of m.objs) if (!o.deco && OBJ[o.k]) { const q = OBJ[o.k], fy = (o.y + o.h) * 16 - cy - 2; if (fy > -q[4] && fy < h + 10) flip(fy, () => blit(r, q[0], q[1], q[2], q[3], q[4], o.x * 16 + (o.w * 16 - q[3]) / 2 - cx, fy - q[4], 1)); }
  const who = (sk, d, f, x, y) => { const fy = y + 15 - cy; if (fy < -32 || fy > h + 32) return; flip(fy, () => drawChar(r, sk, d, f, Math.round(x - cx), Math.round(fy - 31), 1)); };
  for (const n of npcs()) if (!n.dedans && !(m.city && horsVue(n))) who(n.skin, n.dir, n.f ?? 1, n.px ?? n.x * 16, n.py ?? n.y * 16);
  for (const o of Object.values(net.others)) if (o.map === netMap()) who(cosSkinOf(o), o.dir || 'down', o.mov ? [0, 1, 2, 1][Math.floor(o.step * 2) % 4] : 1, o.px, o.py);
  if (save.team.length && !P.hide) who(cosMoi(), P.dir, P.moving ? [0, 1, 2, 1][Math.floor((P.step * 16 + P.prog) / 8) % 4] : 1, P.x * 16 + (P.tx - P.x) * P.prog, P.y * 16 + (P.ty - P.y) * P.prog);
  if (DG && save.map === 'donjon') for (const o of DG.mobs) if (!o.amb) { const [x, y] = mobPos(o), z = 64 * (o.boss ? .95 : .56), fy = y + 15 - cy; if (fy > -z && fy < h + z) flip(fy, () => r.drawImage(monSheet(o.sp), 0, 0, 64, 64, x + 8 - z / 2 - cx, fy - z * .94, z, z)); }
  r.globalAlpha = 1; r.globalCompositeOperation = 'destination-in'; if (m.wetView) r.drawImage(m.wetView(cx, cy, w, h), 0, 0); else r.drawImage(m.wetC, -cx - O, -cy - O);
  g.globalAlpha = .62; const ox = cx * Z - cam.x, oy = cy * Z - cam.y, step = LVQ() > 1 ? 2 : 4;
  for (let y = 0; y < h; y += step) g.drawImage(RFC, 0, y, w, step, ox + Math.round(Math.sin((y + cy) * .55 + tick / 13) * .7 * Z), oy + y * Z, w * Z, step * Z);
  g.globalAlpha = 1;
}

// ---------- arbres qui se balancent, ombres des personnages
ATMO.hideTree = (m, x, y) => !!(ATMO.B && m.void && m.dep && isVoid(m, x, y));
ATMO.tree = (s, dx, dy, tx, ty) => {
  if (!ATMO.B || !LVQ() || s[4] < 40) return blit(g, s[0], s[1], s[2], s[3], s[4], dx, dy, Z);
  const a = Math.sin(tick / 46 + tx * .7 + ty * .45) * (.5 + Math.abs(ATMO.wind) * .7) + ATMO.wind * .4, h1 = 16, h2 = 14;
  blit(g, s[0], s[1], s[2] + h1 + h2, s[3], s[4] - h1 - h2, dx, dy + (h1 + h2) * Z, Z); blit(g, s[0], s[1], s[2] + h1, s[3], h2, dx + Math.round(a * .5 * Z), dy + h1 * Z, Z); blit(g, s[0], s[1], s[2], s[3], h1, dx + Math.round(a * Z), dy, Z);
};
const SHAD = {};
function shadSheet(skin) { if (SHAD[skin]) return SHAD[skin]; const im = IMG['walk/' + skin]; if (!im?.width) return null; const c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0a0820'; x.fillRect(0, 0, c.width, c.height); return SHAD[skin] = c; }
ATMO.shadow = (e, x, y, T) => { // ombre au sol dans le sens de la lumière du lieu
  const B = ATMO.B, im = B && LVQ() && shadSheet(e.skin); if (!im) return;
  g.save(); g.globalAlpha = B.sun[2] * .9; g.translate(x, y + T * .9); g.transform(1, 0, -B.sun[0], -B.sun[1], 0, 0); g.drawImage(im, e.f * 16, ROW[e.dir] * 32, 16, 32, 0, -31 * Z, T, 32 * Z); g.restore();
};
// respiration : le haut du corps descend d'un demi-pixel de jeu, chacun à son rythme
ATMO.char = (e, x, y, k) => {
  const im = IMG['walk/' + e.skin]; if (!im || e.f !== 1 || !ATMO.B || Math.sin(tick / 30 + hsh(Math.round(e.x), Math.round(e.y)) % 7) < .35) return drawChar(g, e.skin, e.dir, e.f, x, y, k);
  const r = ROW[e.dir] * 32; g.drawImage(im, 16, r + 23, 16, 9, x, y + 23 * k, 16 * k, 9 * k); g.drawImage(im, 16, r, 16, 23, x, y + Math.round(k / 2), 16 * k, 23 * k);
};
// Échos sauvages : petit saut ou tassement de temps en temps
const _drawMobD = drawMob;
drawMob = (o, l, T) => {
  const k = (tick + (o.x * 37 + o.y * 91)) % 310; if (!ATMO.B || o.boss || o.t < 1.25 || k > 26) return _drawMobD(o, l, T);
  const by = mobPos(o)[1] * Z - cam.y + T; g.save(); if (k < 8) { g.translate(0, by); g.scale(1, 1 - Math.sin(k / 8 * 3.1) * .07); g.translate(0, -by); } else g.translate(0, -Math.sin((k - 8) / 18 * 3.1) * 3 * Z);
  try { _drawMobD(o, l, T); } finally { g.restore(); }
};

// ---------- caméra : elle suit avec un léger retard. Pas de zoom pendant les dialogues : l'image bougeait à chaque fin de phrase
ATMO.cam = T => {
  const now = performance.now(), dt = Math.min(60, now - (ATMO.ct || now)); ATMO.ct = now;
  if (!ATMO.B || CS.cam || !save.team.length || CALM.matches || Math.abs(cam.x - ATMO.cx) + Math.abs(cam.y - ATMO.cy) > T * 4) { ATMO.cx = cam.x; ATMO.cy = cam.y; return; }
  const k = 1 - Math.exp(-dt / 110); ATMO.cx += (cam.x - ATMO.cx) * k; ATMO.cy += (cam.y - ATMO.cy) * k; cam.x = Math.round(ATMO.cx); cam.y = Math.round(ATMO.cy);
};

// ---------- particules ancrées au monde : elles ne collent pas à l'écran quand on marche
const PT = { // [quantité, vx, vy, balancement, parallaxe, dessin, couleurs, force]
  flies: [26, .06, -.03, 22, 1, 'glow', ['150,255,214', '255,240,140'], 1], pollen: [44, .18, .07, 12, 1.05, 'px', ['255,246,190'], .55], leaf: [22, .55, .42, 16, 1.1, 'leaf', ['#6fbf5a', '#3f8f4a', '#a8c860']], autumn: [30, .5, .45, 18, 1.1, 'leaf', ['#f0a030', '#d8602a', '#f8d050']],
  petal: [30, .45, .34, 20, 1.1, 'leaf', ['#ffc0d8', '#fff0f4', '#ff9ec0']], snow: [110, .16, .42, 14, 1.1, 'snow', ['255,255,255']], ember: [52, .14, -.62, 14, 1.05, 'fire', ['255,150,50', '255,90,40']], ash: [44, .2, .2, 12, 1.05, 'px', ['176,164,164'], .6],
  mote: [44, .07, -.02, 12, 1, 'px', ['200,214,255'], .5], bubble: [18, .02, -.3, 8, 1, 'ring', ['200,240,255']], wisp: [12, .05, -.05, 40, 1.05, 'glow', ['190,150,255'], 1.8], star: [70, 0, 0, 0, .3, 'px', ['255,246,255'], .9], corrupt: [46, .08, -.4, 16, 1.05, 'fire', ['214,90,255', '130,40,210']],
  up: [46, .03, -.35, 8, 1, 'px', ['214,206,255'], .7], upstone: [9, .02, -.12, 5, 1.15, 'stone', ['#4a4478']], spark: [16, 0, 0, 0, 1, 'star', ['220,240,255']], windline: [7, 3, .12, 8, 1.2, 'line', ['255,246,226']], leafup: [26, .2, -.4, 14, 1.1, 'leaf', ['#7cc06c', '#4a8a50']],
  turq: [24, .05, -.04, 24, 1, 'glow', ['110,240,220'], 1.2], lantern: [10, .08, -.1, 20, 1, 'glow', ['255,190,100'], 2], bluefire: [16, 0, -.25, 6, 1, 'glow', ['110,170,255'], 1.3], onefly: [1, .1, 0, 60, 1, 'glow', ['255,245,180'], 2],
};
function particles(kind, amt, dim = 1) {
  const q = PT[kind]; if (!q) return; const [n0, vx, vy, sw, par, how, cols, sc = 1] = q, M = 30 * Z, W = cv.width + M * 2, H = cv.height + M * 2, n = Math.max(1, Math.round(n0 * amt * GFX.part)), px = Math.max(1, Math.round(Z / 2));
  for (let i = 0; i < n; i++) {
    const a = ((i * 7919 + 13) % 1009) / 1009, b = ((i * 104729 + 71) % 997) / 997, sp = .6 + ((i * 31) % 10) / 12, big = i % 5 === 0, tw = (Math.sin(tick / 22 + i * 2.3) + 1) / 2, col = cols[i % cols.length];
    let x = a * W + (tick * vx * sp + (vx > .1 ? ATMO.off * sp : 0) + Math.sin(tick / 52 + i * 1.7) * sw * .5) * Z - cam.x * par, y = b * H + (tick * vy * sp + Math.cos(tick / 61 + i) * sw * .25) * Z - cam.y * par;
    x = ((x % W) + W) % W - M; y = ((y % H) + H) % H - M;
    if (how === 'glow') {
      const r = (big ? 9 : 6) * sc * Z, al = .25 + tw * .75; if (GFX.glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .6; g.drawImage(glowC(col), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = al; g.fillStyle = '#fffbe8'; const s = px + (big ? px : 0); g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    } else if (how === 'px') { g.globalAlpha = sc * dim * (.3 + tw * .7); g.fillStyle = `rgb(${col})`; const s = big ? px * 2 : px; g.fillRect(Math.round(x), Math.round(y), s, s); }
    else if (how === 'snow') { const s = [1, 1, 2, 2, 3][i % 5] * px; g.globalAlpha = dim * (s > px * 2 ? .55 : .85); g.fillStyle = '#f6faff'; if (s > px) { g.fillRect(Math.round(x) - px, Math.round(y), s + px * 2, s); g.fillRect(Math.round(x), Math.round(y) - px, s, s + px * 2); } else g.fillRect(Math.round(x), Math.round(y), s, s); }
    else if (how === 'leaf') { const w = Math.max(px, Math.abs(Math.sin(tick / 12 + i)) * 3 * px); g.globalAlpha = .9; g.fillStyle = col; g.fillRect(Math.round(x - w), Math.round(y), Math.round(w * 2), px * 2); g.fillRect(Math.round(x - w * .4), Math.round(y - px), Math.round(w), px * 4); }
    else if (how === 'fire') { const s = px * (big ? 2 : 1); if (GFX.glow && big) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 * tw; g.drawImage(glowC(col), x - 6 * Z, y - 6 * Z, 12 * Z, 12 * Z); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = .4 + tw * .6; g.fillStyle = `rgb(${col})`; g.fillRect(Math.round(x), Math.round(y), s, s); }
    else if (how === 'ring') { g.globalAlpha = .5; g.strokeStyle = `rgb(${col})`; g.lineWidth = Math.max(1, px * .6); g.beginPath(); g.arc(x, y, (1 + i % 3) * px * 1.4, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fillRect(x - px, y - px, px / 2, px / 2); }
    else if (how === 'star') { const k = Math.max(0, Math.sin(tick / 30 + i * 2.3)); if (k > .6) { g.globalAlpha = (k - .6) * 2; g.fillStyle = `rgb(${col})`; g.fillRect(x - px * 2, y, px * 5, px); g.fillRect(x, y - px * 2, px, px * 5); } }
    else if (how === 'stone') { const s = (4 + i % 4) * Z; g.globalAlpha = .9; g.fillStyle = '#0a082055'; g.fillRect(x, y + 12 * Z, s * 1.6, Z); g.fillStyle = col; g.fillRect(x, y, s * 1.6, s * .8); g.fillRect(x + Z, y + s * .8, s, Z * 1.5); g.fillStyle = '#8a82c0'; g.fillRect(x, y, s * 1.6, Z); }
    else if (how === 'line') { const l = (14 + i * 5) * Z; g.globalAlpha = .13 * tw; g.fillStyle = `rgb(${col})`; g.fillRect(x - l, y, l, Math.max(1, Z / 3)); g.fillRect(x - l * .7, y + Z, l * .5, Math.max(1, Z / 3)); }
  }
  g.globalAlpha = 1;
}

// ---------- pluie : trois profondeurs, gouttes fines en dégradé, une goutte floue devant de temps en temps
const DROPS = {};
function dropC(col, len, blur) {
  const k = col + len + blur; if (DROPS[k]) return DROPS[k]; const p = blur ? 8 : 1, w = Math.ceil(len * .26) + 2 + p * 2, c = mkCanvas(w, len + p * 2), x = c.getContext('2d'); if (blur) x.filter = 'blur(2px)';
  for (let j = 0; j < len; j++) { x.fillStyle = `rgba(${col},${(j / len) ** 1.6 * (blur ? .6 : .95)})`; x.fillRect(w - p - 2 - Math.floor(j * .26), p + j, blur ? 3 : 1, 1); } return DROPS[k] = c;
}
function rainDraw(amt) {
  const col = ATMO.red ? '214,60,80' : '196,218,250', half = Z / 2, M = 40 * Z, W = cv.width + M * 2, H = cv.height + M * 2;
  for (const [n, len, v, par, al, k] of [[190, 9, 2.6, .75, .38, 1], [150, 15, 3.7, 1, .62, 1], [46, 22, 5, 1.25, .72, 1.25]]) {
    const c = dropC(col, len, 0), w = c.width * half * k, h = c.height * half * k, N = Math.round(n * amt * GFX.part);
    for (let i = 0; i < N; i++) { const a = ((i * 7919 + len * 77) % 1009) / 1009, b = ((i * 104729 + len * 31) % 997) / 997, s = v * (.85 + (i % 7) / 20); let x = a * W - tick * s * .26 * Z - cam.x * par, y = b * H + tick * s * Z - cam.y * par; x = ((x % W) + W) % W - M; y = ((y % H) + H) % H - M; g.globalAlpha = al * (.55 + (i % 5) / 9); g.drawImage(c, Math.round(x), Math.round(y), w, h); }
  }
  if (LVQ() > 1) { const c = dropC(col, 34, 1); g.imageSmoothingEnabled = true; for (let i = 0; i < 4; i++) { const L = 260 + i * 90, t = (tick + i * 71) % L; if (t > 34) continue; const s = hsh(i, Math.floor((tick + i * 71) / L)) % 1000 / 1000, h = c.height * Z * 1.2; g.globalAlpha = .34; g.drawImage(c, s * cv.width - t * 2 * Z, -h + t / 34 * (cv.height + h * 1.5), c.width * Z * 1.2, h); } g.imageSmoothingEnabled = false; }
  g.globalAlpha = 1;
}

// ---------- brume en deux couches, percée par les lumières
const SOFT = {};
function softC(col, lo, hi) {
  const k = col + lo + hi; if (SOFT[k]) return SOFT[k]; const c = mkCanvas(NZ, NZ), x = c.getContext('2d'), id = x.createImageData(NZ, NZ), q = col.split(',');
  for (let y = 0; y < NZ; y++) for (let X = 0; X < NZ; X++) { const v = nAt(N32, X, y) * .7 + nAt(N16, X + 31, y + 77) * .3, i = (y * NZ + X) * 4, a = clamp((v - lo) / (hi - lo), 0, 1); id.data[i] = q[0]; id.data[i + 1] = q[1]; id.data[i + 2] = q[2]; id.data[i + 3] = a * a * (3 - 2 * a) * 255; }
  x.putImageData(id, 0, 0); return SOFT[k] = c;
}
function tileSoft(x, c, sc, ox, oy, W, H) { const s = NZ * sc, X0 = -(((ox % s) + s) % s), Y0 = -(((oy % s) + s) % s); for (let X = X0; X < W; X += s) for (let Y = Y0; Y < H; Y += s) x.drawImage(c, X, Y, s + .5, s + .5); }
let FGB = null, LTB = null;
const buf = (c, d) => { const w = Math.ceil(cv.width / Z / d), h = Math.ceil(cv.height / Z / d); return c && c.width === w && c.height === h ? c : mkCanvas(w, h); };
function fogDraw(B, bords) { // bords : petit PC, les coins sombres sont peints dans la même passe que la brume
  const d = B.fog[1]; if (d < .04) { if (bords) edges(B); return; } const D = LVQ() > 1 ? 2 : 3; FGB = buf(FGB, D); const x = FGB.getContext('2d'), W = FGB.width, H = FGB.height, c = softC(B.fog[0], .34, .86), u = Z * D;
  x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = true; x.clearRect(0, 0, W, H); x.globalAlpha = .75; tileSoft(x, c, 2.2 / D, cam.x / u + (tick * .05 + ATMO.off * .1) * 2 / D, cam.y / u * 1.02, W, H);
  if (LVQ()) { x.globalAlpha = .7; tileSoft(x, c, 1.24 / D, cam.x / u * 1.15 - tick * .07, cam.y / u * 1.15 + 60 + Math.sin(tick / 200) * 4, W, H); }
  x.globalCompositeOperation = 'destination-out'; for (const l of ATMO.lights) { const r = l.r / u * (l.k === 'moi' ? .95 : .8); x.globalAlpha = Math.min(1, .75 * l.a); x.drawImage(glowC('0,0,0'), l.X / u - r, l.Y / u - r, r * 2, r * 2); }
  x.globalAlpha = 1; if (bords) { x.globalCompositeOperation = 'destination-in'; x.globalAlpha = Math.min(.9, d); x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(vigC(B), 0, 0, W, H); }
  g.imageSmoothingEnabled = true; g.globalAlpha = bords ? 1 : Math.min(.9, d); g.drawImage(FGB, 0, 0, W * u, H * u); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
}

// ---------- éclairage : une petite image de lumière qui multiplie la scène, puis les halos par-dessus
function lightDraw(B) {
  const t = ATMO.amb ||= [...B.amb]; for (let i = 0; i < 3; i++) t[i] += (B.amb[i] - t[i]) * .05;
  const D = 2, f = ATMO.flash, cave = B.cave; LTB = buf(LTB, D); const x = LTB.getContext('2d'), u = Z * D, W = LTB.width, H = LTB.height, base = cave ? t.map(v => v * .085 + f * .3) : t.map(v => v + f * .6);
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgb(${base.map(v => Math.round(clamp(v, 0, 1) * 255))})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
  const dark = cave ? 1 : clamp(1.35 - (t[0] + t[1] + t[2]) / 3 * 1.15, .12, .9);
  for (const l of ATMO.lights) {
    const me = l.k === 'moi', r = l.r / u * (me && cave ? 1 : 1.15), c = glowC(l.c); x.globalAlpha = Math.min(1, (me ? (cave ? 1 : .55) : .8) * l.a * dark); x.drawImage(c, l.X / u - r, l.Y / u - r, r * 2, r * 2);
    if (cave && me) x.drawImage(c, l.X / u - r * .8, l.Y / u - r * .8, r * 1.6, r * 1.6);
  }
  const O = B.moon && orbAt(), oc = O && glowC(B.moon === 'lune' ? '255,74,66' : '255,214,160'); if (O) { x.globalAlpha = B.moon === 'lune' ? .75 : .4; x.drawImage(oc, O[0] / u - W * .75, O[1] / u - W * .75, W * 1.5, W * 1.5); }
  g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply'; g.drawImage(LTB, 0, 0, W * u, H * u); g.globalCompositeOperation = 'source-over'; ATMO.lit = true;
  if (O) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (B.moon === 'lune' ? .2 : .1) + Math.sin(tick / 120) * .02; const q = cv.width * .55; g.drawImage(oc, O[0] - q, O[1] - q, q * 2, q * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (GFX.glow) { g.globalCompositeOperation = 'lighter'; for (const l of ATMO.lights) { const me = l.k === 'moi'; if (me && !cave && dark < .4) continue; const r = l.r * (me ? .9 : .75); g.globalAlpha = (me ? .1 : .3) * l.a * Math.max(.35, dark); g.drawImage(glowC(l.c), l.X - r, l.Y - r, r * 2, r * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  g.imageSmoothingEnabled = false;
}
function deepDraw(m, B) { // les bois profonds s'assombrissent loin du sol praticable
  if (m.void || !m.dep) return;
  if (!m.deepC) { const { d, w, h } = m.dep, c = m.deepC = mkCanvas(w, h), x = c.getContext('2d'), id = x.createImageData(w, h), q = B.deep.split(','); for (let i = 0; i < d.length; i++) id.data.set([+q[0], +q[1], +q[2], [0, 0, 70, 130, 175, 200][Math.min(5, d[i])]], i * 4); x.putImageData(id, 0, 0); }
  const T = 16 * Z; g.imageSmoothingEnabled = true; g.drawImage(m.deepC, -GM * T - cam.x, -GM * T - cam.y - T * .7, m.deepC.width * T, m.deepC.height * T); g.imageSmoothingEnabled = false;
}

// ---------- rayons, premier plan flou, bords, grain
const RAYC = {}, FGC = {}, VIGC = {};
function rayC(col) {
  if (RAYC[col]) return RAYC[col]; const c = mkCanvas(320, 180), x = c.getContext('2d'), R = rng(5); x.filter = 'blur(5px)';
  for (let i = 0; i < 7; i++) { const X = -40 + i * 52 + R() * 26, w = 10 + R() * 26, gr = x.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, `rgba(${col},${.5 + R() * .5})`); gr.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gr; x.beginPath(); x.moveTo(X + 60, -10); x.lineTo(X + 60 + w, -10); x.lineTo(X + w * 1.5 - 20, 190); x.lineTo(X - 20, 190); x.fill(); }
  return RAYC[col] = c;
}
function frontC(kind, B) { // silhouettes floues dans les coins, dessinées une fois
  const k = kind + B.deep; if (FGC[k]) return FGC[k]; const c = mkCanvas(200, 130), x = c.getContext('2d'), R = rng(kind.length * 13 + 3); x.filter = 'blur(2.2px)'; x.fillStyle = x.strokeStyle = `rgba(${B.deep},.92)`;
  if (kind === 'feuilles') for (let b = 0; b < 5; b++) { let X = -8, Y = -8 + b * 13, a = .05 + b * .22; for (let i = 0; i < 16 - b * 2; i++) { X += Math.cos(a) * 9; Y += Math.sin(a) * 6; a += (R() - .45) * .3; for (let j = 0; j < 3; j++) { x.save(); x.translate(X + (R() - .5) * 13, Y + (R() - .5) * 13); x.rotate(R() * 6); x.beginPath(); x.ellipse(0, 0, 8 * (1 - i / 22), 3.4, 0, 0, 7); x.fill(); x.restore(); } } }
  if (kind === 'stal') for (let i = 0; i < 11; i++) { const X = i * 17, h = (70 - i * 5) * (.5 + R() * .7); x.beginPath(); x.moveTo(X - 10, -8); x.lineTo(X + 10, -8); x.lineTo(X + (R() - .5) * 6, h); x.fill(); }
  if (kind === 'corde') { x.lineWidth = 3; for (let i = 0; i < 2; i++) { x.beginPath(); x.moveTo(-10, 26 + i * 26); x.quadraticCurveTo(70, 66 + i * 20, 190 - i * 30, -10); x.stroke(); } for (let i = 1; i < 6; i++) { const t = i / 6.5, X = (1 - t) ** 2 * -10 + 2 * t * (1 - t) * 70 + t * t * 190, Y = (1 - t) ** 2 * 26 + 2 * t * (1 - t) * 66 - t * t * 10; x.beginPath(); x.moveTo(X - 6, Y); x.lineTo(X + 7, Y); x.lineTo(X + 1, Y + 19); x.fill(); } }
  if (kind === 'veines') for (let b = 0; b < 6; b++) { let X = -5, Y = b * 15 - 8, a = .1 + b * .18; for (let i = 0; i < 22 - b * 2; i++) { x.beginPath(); x.arc(X, Y, 9 * (1 - i / 24), 0, 7); x.fill(); X += Math.cos(a) * 7; Y += Math.sin(a) * 6; a += (R() - .5) * .6; } }
  if (kind === 'toit') { x.beginPath(); x.moveTo(-10, -10); x.lineTo(176, -10); x.lineTo(-10, 66); x.fill(); for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 15 - 4, 64 - i * 6.4, 7, 0, 7); x.fill(); } }
  return FGC[k] = c;
}
function frontDraw(B) { // coins haut gauche et bas droit : jamais sur le centre, où se passe le jeu
  if (LVQ() < 2 || !B.fg || CS.cam) return; const c = frontC(B.fg, B), W = cv.width, H = cv.height, w = W * .27, h = w * .65, sx = Math.sin(cam.x / (90 * Z)) * 8 * Z + Math.sin(tick / 80) * (1 + Math.abs(ATMO.wind)) * Z, sy = Math.cos(cam.y / (90 * Z)) * 6 * Z;
  g.imageSmoothingEnabled = true; g.globalAlpha = .8; g.drawImage(c, sx - 9 * Z, sy - 9 * Z, w * 1.3, h * 1.1); g.save(); g.translate(W + sx + 8 * Z, H + sy + 8 * Z); g.scale(-1, -1); g.drawImage(c, 0, 0, w, h); g.restore(); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
}
function vigC(B) { const W = 192, H = 108, k = B.vig + ''; if (VIGC[k]) return VIGC[k]; const c = mkCanvas(W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, H / W, 0, 0); const gr = x.createRadialGradient(W / 2, W / 2, W * .27, W / 2, W / 2, W * .66); gr.addColorStop(0, `rgba(${B.vig[0]},0)`); gr.addColorStop(.6, `rgba(${B.vig[0]},${B.vig[1] * .42})`); gr.addColorStop(1, `rgba(${B.vig[0]},${B.vig[1]})`); x.fillStyle = gr; x.fillRect(0, 0, W, W); return VIGC[k] = c; }
let GRAINC = null;
function edges(B) {
  frontDraw(B); g.imageSmoothingEnabled = true; g.drawImage(vigC(B), 0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
  if (LVQ() < 2) return;
  if (!GRAINC) { GRAINC = mkCanvas(128, 128); const x = GRAINC.getContext('2d'), id = x.createImageData(128, 128); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; id.data.set([v, v, v, Math.random() * 12], i); } x.putImageData(id, 0, 0); GRAINC.pat = g.createPattern(GRAINC, 'repeat'); }
  const k = Math.floor(tick / 5), ox = k * 37 % 128, oy = k * 59 % 128; g.save(); g.translate(-ox, -oy); g.fillStyle = GRAINC.pat; g.fillRect(0, 0, cv.width + 128, cv.height + 128); g.restore();
}

// ---------- tout l'habillage, dans l'ordre
function atmoDraw(m, B) {
  const W = cv.width, H = cv.height; g.globalAlpha = 1; deepDraw(m, B);
  for (const p of ATMO.puffs) {
    const k = (tick - p.t) / p.l, X = (p.x + p.vx * (tick - p.t)) * Z - cam.x, Y = (p.y + p.vy * (tick - p.t)) * Z - cam.y;
    if (p.s) { const r = (5 + k * 12) * Z; g.globalAlpha = (1 - k) * .34 * Math.min(1, k * 6); g.drawImage(glowC('190,186,200'), X - r, Y - r, r * 2, r * 2); } else { g.globalAlpha = (1 - k) * .8; g.fillStyle = p.c; g.fillRect(Math.round(X), Math.round(Y + k * k * 4 * Z), Math.ceil(Z * .8), Math.ceil(Z * .8)); }
  } g.globalAlpha = 1;
  if (B.clouds && LVQ()) { g.imageSmoothingEnabled = true; g.globalAlpha = B.clouds; tileSoft(g, softC('14,16,50', .46, .66), Z * 3.2, cam.x + (tick * .35 + ATMO.off) * Z, cam.y + tick * .1 * Z, W, H); g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
  lightDraw(B); if (m.emiC) emissive(m, (.4 + Math.sin(tick / 34) * .2) * (B.moon ? .4 : 1), true);
  if (B.wash) { g.fillStyle = `rgba(${B.wash})`; g.fillRect(0, 0, W, H); }
  fogDraw(B, !LVQ());
  if (B.rays && LVQ()) { g.save(); if (B.orb && B.orb[0] < .5) { g.translate(W, 0); g.scale(-1, 1); } g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; const c = rayC(B.rays[0]); for (let i = 0; i < 2; i++) { g.globalAlpha = B.rays[1] * (.6 + Math.sin(tick / 130 + i * 2) * .4); g.drawImage(c, -W * .15 + Math.sin(tick / 400 + i * 3) * W * .05 - Math.sin(cam.x / (200 * Z)) * W * .06 + i * W * .1, -H * .04, W * 1.25, H * 1.1); } g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; }
  for (const [k, n] of B.wx) particles(k, n, B.cave ? .35 : 1);
  if (ATMO.rain) rainDraw(ATMO.rain);
  if (ATMO.flash > .02) { g.fillStyle = `rgba(214,226,255,${ATMO.flash * .2})`; g.fillRect(0, 0, W, H); }
  if (LVQ()) edges(B);
}
const _moodD = drawMood;
drawMood = th => { const B = biomeNow(); if (!B) { ATMO.B = null; ATMO.lit = false; return _moodD(th); } atmoDraw(map(), B); };
ATMO.out = () => { const B = biomeNow(); if (!B) { ATMO.B = null; ATMO.key = ''; ATMO.lit = false; ATMO.rain = 0; return; } if (save.map !== 'nuit') atmoDraw(map(), B); };
// en ville la nuit existante passe avant : on ajoute seulement brume, lucioles et bords
const _storyDrawD = storyDraw;
storyDraw = () => {
  _storyDrawD(); const B = ATMO.B;
  // les pancartes restent lisibles, même la nuit ou dans la brume
  if (B) for (const o of map().objs) if (o.label && !(P.y < o.y + o.h && P.y > o.y - 1 && P.x >= o.x - 1 && P.x <= o.x + o.w)) { g.globalAlpha = .8; drawSign(o); g.globalAlpha = 1; }
  if (save?.map === 'nuit' && B) { fogDraw(B); for (const [k, n] of B.wx) particles(k, n); edges(B); }
};
// l'ancienne pluie du deuil, au village, est remplacée par la nouvelle
const _drawFxD = drawFx;
drawFx = (fx, amt) => { if (ATMO.B && fx === 'rain') return; _drawFxD(fx, amt); };

// ---------- horloge : vent, éclairs, éclaboussures, pas, fumée, sons lointains
function thunder(v) { if (!ambAc()) return; nz(300, 0, 2.6, .5 * v, .8, 70, 'lowpass'); nz(180, .5, 3, .5 * v, .8, 60, 'lowpass'); }
function puddle(m, x, y) { if (m.wetAt) return m.wetAt(x, y); if (!m.wetC) return false; m.wetD ||= m.wetC.getContext('2d').getImageData(0, 0, m.wetC.width, m.wetC.height).data; return m.wetD[((Math.round(y) + GM * 16) * m.wetC.width + Math.round(x) + GM * 16) * 4 + 3] > 180; }
function stepFx(m, B, x, y, ox, oy, dir) {
  const at = m.rows[y]?.[x], px = x * 16 + 8, py = y * 16 + 14, n = LVQ() ? 5 : 2, puff = (c, v, vy, l) => ATMO.puffs.push({ x: px + (Math.random() - .5) * 6, y: py, vx: (Math.random() - .5) * v, vy: -vy * (.5 + Math.random()), c, t: tick, l });
  if (m.rows[oy]?.[ox] === ',') ATMO.crush.set(ox + ',' + oy, tick);
  if (B.wet && puddle(m, px, py)) { ATMO.rings.push({ x: px, y: py, t: tick, l: 40, w: 1, s: 8 }); for (let i = 0; i < n; i++) puff('#cfe4ff', .5, .4, 22); return; }
  const c = B.snow ? '#ffffff' : at === ',' ? '#7ed99a' : at === '=' ? '#d8c49c' : { pierre: '#8a94b8', chair: '#a060c0', sable: '#d8ccb0', brise: '#a08478' }[B.mat] || '#a8b08c'; for (let i = 0; i < n - 2; i++) puff(c, .25, .18, 26);
  if ((B.snow || ['vase', 'sable'].includes(B.mat)) && at !== ',') ATMO.prints.push({ x: x * 16 + 5, y: y * 16 + 9, t: tick, v: dir === 'up' || dir === 'down' });
}
function atmoTick() {
  const B = ATMO.B, m = save && map(); if (!B || !m?.gc || battleOpen()) return; const t = tick;
  ATMO.wind = Math.sin(t / 210) * .6 + Math.sin(t / 77) * .3 + (DG?.gust && save.map === 'donjon' ? 1.5 : 0); ATMO.off += .12 + ATMO.wind * .3; ATMO.flash *= .93;
  if ((B.storm || (ATMO.rain && !ATMO.red)) && t > ATMO.bolt) { const s = B.storm; ATMO.bolt = t + (s ? 420 + Math.random() * 700 : 1500 + Math.random() * 2400); ATMO.flash = (s ? .9 : .35) * (CALM.matches ? 0 : 1); setTimeout(() => thunder(s ? .8 : .4), (s ? 500 : 1400) + Math.random() * 1200); }
  if (ATMO.rain) { // gouttes au sol : anneau dans une flaque, petite couronne ailleurs
    for (let i = Math.ceil(ATMO.rain * GFX.part * 2); i--;) { const x = (cam.x + Math.random() * cv.width) / Z, y = (cam.y + Math.random() * cv.height) / Z, c = m.rows[Math.floor(y / 16)]?.[Math.floor(x / 16)]; if (isOpen(c)) { const w = c === '~' || puddle(m, x, y); if (w || Math.random() < .5) ATMO.rings.push({ x, y, t, l: w ? 46 : 16, w, s: 4 + Math.random() * 4 }); } }
    if (t % 150 === 0 && ambAc()) { nz(3600, 0, 3.4, .045 * ATMO.rain, .5); nz(900, 0, 3.4, .03 * ATMO.rain, .4); }
  } else if (t % 420 === 60 && ambAc()) nz(B.cave ? 180 : 340, 0, 4, .05, .8, B.cave ? 120 : 620);
  if (t % 1300 === 700 && Math.random() < .5 && B.snd && mode === 'world' && !msg) amb(pick(B.snd));
  const at = (id, x, y, dir) => { const o = ATMO.seen.get(id); if (o && (o[0] !== x || o[1] !== y) && Math.abs(o[0] - x) + Math.abs(o[1] - y) < 3) stepFx(m, B, x, y, o[0], o[1], dir); ATMO.seen.set(id, [x, y]); };
  at('moi', P.x, P.y, P.dir); if (t % 3 === 0) for (const [id, o] of Object.entries(net.others)) if (o.map === netMap()) at(id, Math.round(o.px / 16), Math.round(o.py / 16), o.dir);
  if (t % 20 === 0 && LVQ()) for (const o of m.objs) if (o.k.startsWith('cabin')) ATMO.puffs.push({ x: o.x * 16 + o.w * 11, y: o.y * 16 + 6, vx: .07 + ATMO.wind * .06, vy: -.14, s: 1, t, l: 170 });
  for (const a of [ATMO.puffs, ATMO.rings, ATMO.prints]) for (let i = a.length; i--;) if (t - a[i].t >= (a[i].l || 620)) a.splice(i, 1);
  if (ATMO.prints.length > 60) ATMO.prints.shift();
}
const _storyTickD = storyTick;
storyTick = () => { _storyTickD(); atmoTick(); };

// ---------- combat : la météo du lieu, l'arrivée du gardien, l'anneau de capture, une secousse minuscule
function battleAir(c, bi) {
  const W = 768, H = 324, t = tick - B.t0, n = GFX.part, hA = i => (i * 7919 % 1009) / 1009, hB = i => (i * 104729 % 997) / 997, col = bi.cave ? [.7, .74, .95] : bi.amb.map(v => .45 + Math.min(1, v) * .55);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${col.map(v => v * 255 | 0)})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  if (ATMO.rain) {
    const d = dropC(ATMO.red ? '214,60,80' : '196,218,250', 11, 0); for (let i = 0; i < 60 * ATMO.rain * n; i++) { const s = 7 + i % 5; c.globalAlpha = .25 + (i % 4) * .12; c.drawImage(d, ((hA(i) * W - tick * s * .26) % W + W) % W, (hB(i) * H + tick * s) % (H + 40) - 40, d.width * 3, d.height * 3); }
    for (let i = 0; i < 9; i++) { const k = ((tick + i * 17) % 44) / 44, e = Math.floor((tick + i * 17) / 44); c.globalAlpha = (1 - k) * .4; c.strokeStyle = '#cfe0ff'; c.lineWidth = 2; c.beginPath(); c.ellipse(hsh(i, e) % W, 200 + hsh(e, i) % 120, 3 + k * 16, 1 + k * 5, 0, 0, 7); c.stroke(); }
  }
  if (bi.snow) for (let i = 0; i < 60 * n; i++) { const s = 3 * (1 + i % 2); c.globalAlpha = .8; c.fillStyle = '#f6faff'; c.fillRect(((hA(i) * W + Math.sin(tick / 40 + i) * 20) % W + W) % W, (hB(i) * H + tick * (.6 + hA(i))) % H, s, s); }
  const em = bi.wx.find(a => a[0] === 'ember' || a[0] === 'corrupt'); if (em) for (let i = 0; i < 26 * n; i++) { c.globalAlpha = .4 + .5 * Math.sin(tick / 9 + i) ** 2; c.fillStyle = em[0] === 'ember' ? '#ff9a40' : '#d05aff'; c.fillRect(hA(i) * W + Math.sin(tick / 30 + i) * 14, H - (hB(i) * H + tick * (.5 + hA(i))) % H, 3, 3); }
  const f = glowC(bi.fog[0]); c.imageSmoothingEnabled = true; for (let i = 0; i < 6; i++) { c.globalAlpha = Math.min(.26, bi.fog[1] * .6) * (.7 + Math.sin(tick / 70 + i) * .3); c.drawImage(f, (i * 210 + tick * (.25 + i % 3 * .12)) % (W + 460) - 460, 190 + i % 3 * 22, 460, 150); }
  if (B.boss && t < 130) { // entrée du gardien : la brume s'ouvre, deux lueurs douces à la couleur du monde
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; c.globalAlpha = clamp(1.15 - t / 95, 0, 1) * .6; c.drawImage(f, W / 2 - 210 + s * (t * t * .035 + t * 1.6 + (i >> 1) * 62), -60 + (i * 97) % 300, 420, 210); }
    const k = Math.max(0, 1 - Math.abs(t - 44) / 12, .7 - Math.abs(t - 70) / 18); if (k > 0) { c.globalAlpha = k * (CALM.matches ? 0 : .42); c.fillStyle = bi.snow ? '#e8f4ff' : `rgb(${bi.lamp?.[0] || bi.fog[0]})`; c.fillRect(0, 0, W, H); }
    if (t >= 44 && ATMO.bt !== B.t0) { ATMO.bt = B.t0; thunder(.7); }
  }
}
const _drawBattleD = drawBattle;
drawBattle = function () {
  _drawBattleD(); const c = bg, el = c.canvas; if (!B || E || !B.me || !B.foe) { if (ATMO.bz) { el.style.transform = ''; ATMO.bz = false; } return; }
  const bi = biomeNow(); if (bi) { c.save(); try { battleAir(c, bi); } finally { c.restore(); } }
  // capture : anneau et étincelles quand la lanterne s'ouvre, plus fort quand c'est gagné
  ATMO.lt = B.lant ? ATMO.lt || tick : 0; ATMO.ld = B.lantDone ? ATMO.ld || tick : 0;
  for (const [s, col, big] of [[ATMO.lt, '255,220,140', 1], [ATMO.ld, '150,255,214', 1.7]]) {
    const k = s ? (tick - s) / 44 : 1; if (k >= 1) continue; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},${1 - k})`; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.ellipse(560, 168, (14 + k * 120) * big, (6 + k * 46) * big, 0, 0, 7); c.stroke();
    c.globalAlpha = (1 - k) * .6; c.drawImage(glowC(col), 560 - 110 * big, 160 - 110 * big, 220 * big, 220 * big); c.fillStyle = `rgb(${col})`; for (let i = 0; i < 12; i++) { const a = i * .523, d = k * 110 * big; c.fillRect(560 + Math.cos(a) * d, 158 + Math.sin(a) * d * .6 - k * 20, 4, 4); } c.restore();
  }
  const h = B.boss && B.anim.hit ? tick - B.anim.hit.t : 99, sh = h < 10 && !CALM.matches; if (sh || ATMO.bz) { el.style.transform = sh ? `translate(${h & 2 ? 2 : -2}px,${h & 1 ? 1 : -1}px)` : ''; ATMO.bz = sh; }
};

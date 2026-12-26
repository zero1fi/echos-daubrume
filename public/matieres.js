// Échos d'Aubrume : ce qui vit sur les sols. Feuilles et cailloux qu'on pousse, herbe qui se couche et se relève, pas de la foule,
// givre, souffle froid. Les matières elles-mêmes sont dans sols.js. Tout est dessiné en code, local, et refait à chaque arrivée.

// ---------- litière : feuilles au pied des arbres, cailloux sur les chemins. m.lit[case] = { f : des feuilles, l : les objets }
const LITFEU = { bourg: ['#c8923a', '#a86a2c', '#8a9a48'], v_sylve: ['#4fae88', '#b8a04a', '#2f7a62'], v_feste: ['#c8788a', '#a8587a', '#d8a060'], v_ondee: ['#8a7a4a', '#6a6a48', '#a08a50'] };
const LITSOL = new Set(['terre', 'gadoue', 'cendre']), LITMV = [];
function solArrive(m) {
  if (!m.inside) biomeNow(); // le climat du lieu où l'on arrive, pas celui d'avant
  LITMV.length = 0; HAUTB.t = tick + 240; if (m.inside) { m.lit = null; return; }
  if (m.C?.neige && !m.gue) { m.gue = new Set(); m.gel = 1; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.rows[y][x] === '~') m.gue.add(x + ',' + y); } // les bassins gelés portent
  const L = m.lit = [], w = m.w, coul = LITFEU[save.map] || LITFEU.bourg, bois = !ATMO.B?.snow && ['herbe', 'aube', undefined].includes(ATMO.B?.mat) && save.map !== 'nuit', it = (x, y, s, f) => ({ x: x * 16 + 2 + hsh(x + s, y) % 12, y: y * 16 + 3 + hsh(y, x + s) % 11, c: f ? coul[hsh(x, y + s) % coul.length] : ['#8a7860', '#a8987c', '#6e6250'][s % 3], f, k: hsh(x + s, y + s) & 3, vx: 0, vy: 0, z: 0, vz: 0 });
  const arbre = (a, b) => m.rows[b]?.[a] === 'T';
  for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const c = m.rows[y][x], h = hsh(x * 3, y * 7) % 100; if (m.block.has(x + ',' + y)) continue;
    if (bois && c === '.' && h < 46 && (arbre(x - 1, y) || arbre(x + 1, y) || arbre(x, y - 1) || arbre(x, y + 1)) && (!m.mt || VM[m.mt[y * w + x]] === 'herbe')) L[y * w + x] = { f: 1, l: Array.from({ length: 3 + h % 3 }, (_, s) => it(x, y, s * 5 + 1, 1)) };
    else if (c === '=' && h < 24 && LITSOL.has(solDe(x, y, m))) L[y * w + x] = { l: Array.from({ length: 1 + h % 2 }, (_, s) => it(x, y, s * 5 + 2, 0)) };
  }
}
// un pied, une patte ou une roue passe : ce qui est dessous s'écarte, sans jamais partir loin
function solPousse(X, Y, dir, f) {
  const m = map(), L = m.lit; if (!L) return; const a = Math.floor(X / 16), b = Math.floor(Y / 16), [dx, dy] = DIRS[dir] || [0, 0];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const o of L[(b + j) * m.w + a + i]?.l || []) {
    const u = o.x - X, v = o.y - Y; if (u * u + v * v > 40 || LITMV.length >= 48) continue; const n = Math.hypot(u, v) || 1;
    o.vx += (u / n * .5 + dx * .5) * f; o.vy += (v / n * .35 + dy * .35) * f; if (o.f) o.vz = .5 + Math.random() * .7 * f; if (!LITMV.includes(o)) LITMV.push(o); o.hx ??= o.x; o.hy ??= o.y;
  }
}
function litBouge() {
  for (let i = LITMV.length; i--;) {
    const o = LITMV[i]; o.x = clamp(o.x + o.vx, o.hx - 13, o.hx + 13); o.y = clamp(o.y + o.vy, o.hy - 11, o.hy + 11); o.vx *= o.f ? .93 : .82; o.vy *= o.f ? .93 : .82;
    if (o.f) { o.z = Math.max(0, o.z + o.vz); o.vz = o.z > 0 ? Math.max(-.22, o.vz - .05) : 0; if (o.z > 0) o.vx += ATMO.wind * .006; } if (o.z <= 0 && Math.abs(o.vx) + Math.abs(o.vy) < .04) LITMV.splice(i, 1);
  }
}
function solLitiere(m, x0, y0, x1, y1) {
  const L = m.lit; if (!L) return; const q = LVQ() ? 9 : 2;
  for (let y = Math.max(0, y0); y <= Math.min(m.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(m.w - 1, x1); x++) {
    const t = L[y * m.w + x]; if (!t) continue; for (let i = 0; i < t.l.length && i < q; i++) {
      const o = t.l[i], X = Math.round(o.x) * Z - cam.x, Y = Math.round(o.y - o.z) * Z - cam.y, r = o.z > 0 ? o.k + (tick >> 3) & 3 : o.k;
      g.fillStyle = 'rgba(16,24,20,.3)'; g.fillRect(X, Math.round(o.y + 1) * Z - cam.y, 2 * Z, Z); g.fillStyle = o.c;
      if (!o.f) g.fillRect(X, Y, (o.k & 1 ? 2 : 1) * Z, Z); else if (r === 0) g.fillRect(X, Y, 3 * Z, Z); else if (r === 1) { g.fillRect(X, Y, 2 * Z, Z); g.fillRect(X + Z, Y + Z, 2 * Z, Z); } else if (r === 2) g.fillRect(X, Y, 2 * Z, 2 * Z); else { g.fillRect(X + Z, Y, 2 * Z, Z); g.fillRect(X, Y + Z, 2 * Z, Z); }
    }
  }
}

// ---------- herbes hautes : couchées sur ton passage, elles se relèvent en trois temps. Parfois, quelque chose y bouge
const HAUTC = {}, HAUTB = { t: 0, x: 0, y: 0, d: -99 }, HAUTL = 780;
function herbeCouche(x, y) { if (map().rows[y]?.[x] === ',') ATMO.crush.set(x + ',' + y, tick); }
function hautPlie() {
  const n = ATMO.B?.snow, v = !!map().mt, f = curTheme()?.filter || 'none', key = f + (n ? 'n' : v ? 'v' : ''); if (HAUTC[key]) return HAUTC[key];
  return HAUTC[key] = [0, 1, 2].map(e => {
    const c = mkCanvas(16, 16), x = c.getContext('2d'); x.filter = f; const pt = [[1, 3], [6, 1], [11, 4], [3, 8], [8, 7], [12, 10], [1, 12], [6, 12], [10, 13]];
    if (e < 2 && !n) for (let j = 1; j < 16; j++) for (let i = 0; i < 16; i++) { const d = Math.hypot((i - 7.5) / 8.5, (j - 8) / 8); if (d + (hsh(i, j) % 10) / 40 < (e ? .8 : 1.02)) { x.fillStyle = v ? `rgba(40,96,70,${e ? .3 : .5})` : e ? 'rgba(48,130,88,.6)' : (i * 3 + j * 5) % 7 < 3 ? '#3f9a6a' : '#378e61'; x.fillRect(i, j, 1, 1); } }
    pt.forEach(([a, b], i) => { const s = i & 1 ? 1 : -1; if (e === 0) { x.fillStyle = '#1f6b47'; x.fillRect(a, b + 1, 4, 1); x.fillStyle = '#7ed99a'; x.fillRect(a + (s > 0 ? 1 : 0), b, 3, 1); } else if (e === 1) { x.fillStyle = '#1f6b47'; x.fillRect(a + 1, b + 2, 2, 1); x.fillStyle = '#7ed99a'; x.fillRect(a + 1, b + 1, 1, 1); x.fillRect(a + 1 + s, b, 1, 1); } }); return c;
  });
}
function herbeDessin(T) {
  if (ATMO.crush.size) { const C = hautPlie(); for (const [k, t] of ATMO.crush) { const a = (tick - t) / HAUTL; if (a >= .8) { ATMO.crush.delete(k); continue; } const i = k.indexOf(','), X = +k.slice(0, i) * T - cam.x, Y = +k.slice(i + 1) * T - cam.y; if (X > -T && Y > -T && X < cv.width && Y < cv.height) g.drawImage(C[a < .5 ? 0 : 1], X, Y, T, T); } }
  const d = tick - HAUTB.d; if (d >= 0 && d < 40 && map().rows[HAUTB.y]?.[HAUTB.x] === ',') g.drawImage(tallFor(), HAUTB.x * T - cam.x + ((d >> 2) & 1 ? 1 : -1) * Z, HAUTB.y * T - cam.y, T, T);
}
function herbeFremit() {
  if (tick < HAUTB.t || lock) return; HAUTB.t = tick + 200 + Math.random() * 320; const m = map();
  for (let i = 0; i < 24; i++) { const x = P.x + Math.floor(solA(18)), y = P.y + Math.floor(solA(10)), d = Math.abs(x - P.x) + Math.abs(y - P.y); if (d < 3 || m.rows[y]?.[x] !== ',') continue; Object.assign(HAUTB, { x, y, d: tick }); for (let j = 0; j < 4; j++) solGrain(x * 16 + 8 + solA(10), y * 16 + 12, { vx: solA(.4), vz: .5 + Math.random() * .7, p: .04, c: pick(SOLMAT.hautes.c), l: 40, fe: 1 }); return; }
}

// ---------- autour : la foule et les Échos laissent aussi leurs pas, le givre brille, on souffle dans le froid
const MOBPAS = new Map(); let SONNE = 0;
function solAlentour(x, y) {
  const m = map(), q = LVQ(); litBouge(); if (m.inside) return; herbeFremit();
  if (q && m.cits && tick % 2 === 0) for (const n of m.cits) { if (n.dedans || n.fixe || !n.px || horsVue(n)) continue; const k = Math.floor((n.px + n.py) / 8); if (k === n.solk) continue; if (n.solk !== undefined) solPied(n.px, n.py, n.dir, .5, k & 1 ? 1 : -1, 2); n.solk = k; }
  if (m.cits && veloOn() && P.moving && tick > SONNE) { const [a, b] = DIRS[P.dir]; if (m.cits.some(n => { if (n.dedans || !n.px) return false; const u = (n.px - x) / 16, v = (n.py - y) / 16, d = u * a + v * b; return d > .5 && d < 3.5 && Math.abs(u * b - v * a) < .8; })) { SONNE = tick + 260; son('sonnette'); } } // quelqu'un juste devant : un coup de sonnette
  if (DG && save.map === 'donjon') for (const o of DG.mobs) { const k = o.x + o.y * 1000, a = MOBPAS.get(o); if (a === k) continue; MOBPAS.set(o, k); if (a !== undefined && Math.abs(o.x - P.x) < 16 && Math.abs(o.y - P.y) < 10) solPied(o.x * 16, o.y * 16, o.face || 'down', .7, (o.x + o.y) & 1 ? 1 : -1, 2); } else if (MOBPAS.size) MOBPAS.clear();
  if (MOBPAS.size > 120) MOBPAS.clear();
  if (!ATMO.B?.snow) return;
  if (q && tick % 9 === 0) solGrain((cam.x + Math.random() * cv.width) / Z, (cam.y + Math.random() * cv.height) / Z, { c: '#ffffff', l: 20, p: 0, br: 1 });
  if (tick % (P.moving ? 90 : 170) === 0) for (let i = 0; i < 3; i++) solGrain(x + 8 + DIRS[P.dir][0] * 6 + solA(3), y + 10, { z: 12, vx: DIRS[P.dir][0] * .12 + solA(.1), vz: .1, p: 0, c: '#eef6ff', l: 40, flou: 1, s: 2 });
}

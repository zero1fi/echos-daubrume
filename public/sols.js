// Échos d'Aubrume : la matière des sols. Chaque sol dit comment on y marche, ce qu'il projette et ce qu'on y laisse.
// Tout est local et compté : une réserve fixe de grains et de traces, rien sur le réseau. La litière, l'herbe couchée et la foule sont dans matieres.js.
// v : allure à pied, velo : allure à vélo, el : vitesse à laquelle on prend son élan, n : grains par pas, c : leurs couleurs,
// der : dérapage dans les virages en pixels, clair : bord éclairé des traces profondes, pluie : la matière quand il pleut
// h : hauteur des grains, tr : trace [couleur, force, durée], roue : force de la trace de pneu, vib : tremblement du vélo, fond : enfoncement en pixels
const SOLMAT = {
  herbe: { v: 1, velo: .95, el: 1, n: 1, c: ['#7ed99a', '#4f9a5c'], h: .7, roue: .24, rc: '16,44,24' },
  hautes: { v: .9, velo: .78, el: .8, n: 5, c: ['#7ed99a', '#4f9a5c', '#2f7048', '#c4e08a'], h: 1.3, feuille: 1, roue: .2, rc: '10,34,20' },
  terre: { v: 1, velo: 1, el: 1, n: 3, c: ['#d8c49c', '#b89a68', '#e6d6b2'], h: .5, tr: ['74,48,24', .46, 700], roue: .46, rc: '74,48,24', flou: 1, der: 1, pluie: 'gadoue' },
  gadoue: { v: .95, velo: .85, el: .85, n: 3, c: ['#8a6a44', '#6a4e30', '#a88858'], h: .8, tr: ['52,32,16', .5, 800], roue: .5, rc: '52,32,16', fond: 1, der: 2, clair: '214,190,150' },
  pierre: { v: 1, velo: 1, el: 1.1, n: 0, c: ['#c9c2b0'], h: .4, roue: 0, vib: 1, feu: 1 },
  marche: { v: .86, velo: .7, el: 1, n: 0, c: ['#c9c2b0'], h: .4, roue: 0, vib: 1 },
  pont: { v: 1, velo: .95, el: 1, n: .6, c: ['#caa57a', '#9a7650'], h: .3, roue: 0, vib: 1, plie: 1 },
  bois: { v: 1, velo: 1, el: 1.1, n: 0, c: ['#caa57a'], h: .3, roue: 0 },
  sable: { v: .88, velo: .66, el: .7, n: 4, c: ['#e6d6a8', '#cbb684'], h: .8, tr: ['84,64,34', .62, 760], roue: .58, rc: '96,78,44', flou: 1, fond: 1, der: 2, clair: '255,244,208' },
  boue: { v: .8, velo: .6, el: .6, n: 4, c: ['#5a4632', '#7a6044', '#3e3024'], h: .8, tr: ['30,20,14', .62, 1500], roue: .62, rc: '34,24,16', fond: 2, der: 3, clair: '150,140,110' },
  neige: { v: .9, velo: .7, el: .8, n: 3, c: ['#ffffff', '#dbe8fa'], h: .6, tr: ['84,104,160', .72, 1300], roue: .66, rc: '96,116,168', fond: 1, der: 2, clair: '255,255,255', flou: 1 },
  glace: { v: 1.06, velo: 1, el: .3, n: 1, c: ['#ffffff', '#c8ecff'], h: .5, tr: ['250,254,255', .7, 500], roue: .7, rc: '240,250,255', der: 4, glisse: 1 },
  feuilles: { v: .97, velo: .9, el: .95, n: 3, c: ['#c8923a', '#a86a2c', '#8a9a48'], h: 1, feuille: 1, roue: .16, rc: '40,30,14' },
  cristal: { v: 1, velo: 1, el: 1.1, n: 1, c: ['#e8f0ff', '#b8c4ff'], h: .9, roue: 0 },
  cendre: { v: 1, velo: .9, el: .9, n: 4, c: ['#a08478', '#7a6258', '#c8a898'], h: .7, tr: ['30,16,14', .42, 900], roue: .4, rc: '30,16,14', flou: 1, clair: '190,150,136' },
  chair: { v: 1, velo: .9, el: .9, n: 1, c: ['#a060c0', '#d088e0'], h: .5, tr: ['60,10,70', .4, 420], roue: .3, rc: '60,10,70' },
  flaque: { v: 1, velo: .95, el: 1, n: 4, c: ['#e8fbff', '#a8dcf0', '#8ab8e0'], h: 1.1, eau: 1, roue: 0 },
  gue: { v: .74, velo: .62, el: .6, n: 6, c: ['#e8fbff', '#a8dcf0', '#6fb4d8'], h: 1.5, eau: 1, roue: 0, fond: 3 },
};
const solZone = () => !!save && !INTRO.on && !FF.on && !!map();
const SOL = { g: [], gi: 0, tr: [], ti: 0, au: [], ai: 0, gl: null, roue: [], ri: 0, e: 0, im: 9, dir: '', eau: 0, vu: 0, pas: 0, frein: 0, lx: 0, ly: 0, cd: 0 };
const solMax = () => Math.round([44, 110, 180][LVQ()] * (SET.part ?? 100) / 100);

// ---------- quel sol ici ? (x, y en cases)
const SOLVILLE = { pave: 'pierre', dalle: 'pierre', brique: 'pierre', mosa: 'pierre', planche: 'pont', terre: 'terre', sable: 'sable', glace: 'glace', marche: 'marche' };
const SOLLIEU = { sable: 'sable', vase: 'boue', pierre: 'pierre', dalle: 'pierre', pave: 'pierre', miroir: 'cristal', brise: 'cendre', chair: 'chair' };
function solDe(x, y, m = map()) {
  const c = m.rows[y]?.[x], B = ATMO.B, r = ATMO.rain > .3; if (m.inside) return 'bois'; if (m.gue?.has(x + ',' + y)) return m.gel ? 'glace' : 'gue';
  if (c === ',') return B?.snow ? 'neige' : 'hautes'; let s;
  if (m.mt) s = SOLVILLE[VM[m.mt[y * m.w + x]]]; else if (c === '=') s = m.pave?.has(x + ',' + y) ? 'pierre' : B?.snow ? 'neige' : B?.mat === 'vase' ? 'terre' : SOLLIEU[B?.mat] || 'terre'; else s = B?.snow ? 'neige' : SOLLIEU[B?.mat];
  if (!s) s = B?.snow ? 'neige' : m.lit?.[y * m.w + x]?.f ? 'feuilles' : 'herbe'; return r && SOLMAT[s].pluie || s;
}
// au pixel près : une flaque change le pas, pas la case
const solMouille = (x, y, s) => s !== 'gue' && s !== 'hautes' && s !== 'bois' && s !== 'glace' && !!ATMO.B?.wet && puddle(map(), x, y);
// part du corps au-dessus de l'eau : entre deux cases, on descend peu à peu
function solFond(x, y, m = map()) {
  if (!m.gue || m.gel) return 0; const X = x / 16, Y = y / 16, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, q = (a, b) => m.gue.has(a + ',' + b) ? 1 : 0;
  return (q(i, j) * (1 - u) + (u ? q(i + 1, j) * u : 0)) * (1 - v) + (v ? (q(i, j + 1) * (1 - u) + (u ? q(i + 1, j + 1) * u : 0)) * v : 0);
}

// ---------- allure : on prend son élan, le vélo tourne moins vite et freine avant de s'arrêter
function solAllure(v) {
  if (!solZone() || lock || save.map === 'donjon' || Q.play) return v; const velo = veloOn(), M = SOLMAT[solDe(P.prog < 8 ? P.x : P.tx, P.prog < 8 ? P.y : P.ty)];
  if (SOL.dir && SOL.dir !== P.dir) solDerape(M, velo); if (SOL.dir && SOL.dir !== P.dir && velo) SOL.e *= .5; SOL.dir = P.dir; SOL.im = 0; SOL.e += (1 - SOL.e) * (velo ? .05 : .16) * M.el;
  let k = (velo ? .5 + SOL.e * .56 : .72 + SOL.e * .28) * (velo ? M.velo : M.v); SOL.frein = 0;
  if (velo && !P.path?.length && !['up', 'down', 'left', 'right'].some(d => keys[d]) && SOL.e > .5) { k *= 1 - .5 * P.prog / 16; SOL.frein = 1; } // dernière case : les freins
  return v * k;
}

// en virage ou à l'arrêt, le corps part un instant dans l'ancienne direction : la case d'arrivée ne change jamais
function solDerape(M, velo) { if (!(M.der && SOL.e > .55 && (velo || M.glisse))) { if (velo && M.feu && SOL.e > .8) solFeu(); return; } SOL.gl = { d: DIRS[SOL.dir], n: M.der * (velo ? 1 : .8), t: tick }; }
function solGlisse() { const o = SOL.gl, k = o && (tick - o.t) / 16; if (!o || k >= 1 || CALM.matches) return [0, 0]; const n = Math.round(Math.sin(k * Math.PI) * o.n * Z); return [o.d[0] * n, o.d[1] * n]; }
function solFeu() { if (ATMO.rain || !LVQ()) return; for (let i = 0; i < 3; i++) solGrain(P.x * 16 + 8 + solA(8), P.y * 16 + 14, { vx: solA(1.4), vy: solA(.4), vz: .4 + Math.random() * .8, c: pick(['#ffe9a8', '#ffc060']), l: 14 }); }

// ---------- réserves : le plus vieux grain laisse sa place
function solGrain(x, y, o) { const n = solMax(); if (!n) return; if (SOL.g.length > n) SOL.g.length = n; SOL.g[SOL.gi = (SOL.gi + 1) % n] = { x, y, z: 0, vx: 0, vy: 0, vz: 0, t: tick, l: 26, p: .09, ...o }; }
function solTrace(L, i, n, o) { L[SOL[i] = (SOL[i] + 1) % n] = o; }
const solA = n => (Math.random() - .5) * n;
// un pied ou une patte se pose. f : force
function solPied(x, y, dir, f = 1, cote = 0, patte = 0) {
  const h = dir === 'left' || dir === 'right', X = x + 8 + (h ? 0 : cote * 2.5), Y = y + 14 + (h ? cote * 1.5 : 0), s0 = solDe(Math.floor((x + 8) / 16), Math.floor((y + 12) / 16)), s = solMouille(X, Y, s0) ? 'flaque' : s0, M = SOLMAT[s], nb = Math.round(M.n * f * (LVQ() ? 1 : .5));
  if (s === 'flaque' && !patte) SOL.eau = Math.max(SOL.eau, 7); if (s === 'hautes') herbeCouche(Math.floor((x + 8) / 16), Math.floor((y + 12) / 16)); else solPousse(X, Y, dir, f);
  if (M.eau) { ATMO.rings.push({ x: X, y: Y - 2, t: tick, l: 44, w: 1, s: 7 + f * 3 }); for (let i = 0; i < nb; i++) solGrain(X + solA(6), Y - 1, { vx: solA(1.1) * f, vy: solA(.4), vz: .7 + Math.random() * M.h * f, c: pick(M.c), l: 40, eau: 1 }); return s; }
  for (let i = 0; i < nb; i++) solGrain(X + solA(7), Y, { vx: solA(.5) - DIRS[dir][0] * .16, vy: solA(.16), vz: .2 + Math.random() * M.h, p: M.feuille ? .045 : M.flou ? .028 : .07, c: pick(M.c), l: M.feuille ? 42 : 28, s: M.flou && Math.random() < .5 ? 2 : 1, flou: M.flou, fe: M.feuille });
  const [L, li, ln] = patte === 2 ? [SOL.au, 'ai', [30, 80, 140][LVQ()]] : [SOL.tr, 'ti', 150];
  if (M.tr) solTrace(L, li, ln, { x: Math.round(X), y: Math.round(Y - 1), h, c: M.tr[0], a: M.tr[1] * (patte ? .7 : 1), l: M.tr[2] * (ATMO.rain > .3 && s !== 'boue' ? .55 : 1), t: tick, p: patte, r: LVQ() && M.clair });
  else if (SOL.eau > 0 && !patte && s !== 'herbe') solTrace(SOL.tr, 'ti', 150, { x: Math.round(X), y: Math.round(Y - 1), h, c: '28,34,52', a: .1 + SOL.eau * .022, l: 420, t: tick }); // semelles mouillées
  return s;
}
function solTick() {
  const ou = solZone() ? map() : null; if (SOL.vu !== ou) { SOL.g.length = SOL.tr.length = SOL.roue.length = SOL.au.length = 0; SOL.vu = ou; SOL.eau = 0; SOL.gl = null; if (ou) solArrive(ou); } if (!ou) return;
  if (!P.moving && SOL.im === 0 && SOL.dir) solDerape(SOLMAT[solDe(P.x, P.y)], veloOn()); if (!P.moving && ++SOL.im > 4) { SOL.e *= .8; SOL.dir = ''; }
  const x = P.x * 16 + (P.tx - P.x) * P.prog, y = P.y * 16 + (P.ty - P.y) * P.prog, velo = veloOn(), dedans = solFond(x, y) > .5, av = SOL.dedans; SOL.dedans = dedans;
  if (dedans && !av && P.moving) { for (let i = 0; i < 8; i++) solGrain(x + 8 + solA(10), y + 13, { vx: solA(1.6), vy: solA(.5), vz: 1 + Math.random() * 1.5, c: pick(SOLMAT.gue.c), l: 44, eau: 1 }); ATMO.rings.push({ x: x + 8, y: y + 12, t: tick, l: 60, w: 1, s: 16 }); canal('vs', () => nz(700, 0, .22, .16, 1, 1500)); }
  if (dedans) SOL.eau = 14; if (dedans && !P.moving && tick % 54 === 0) ATMO.rings.push({ x: x + 8, y: y + 12, t: tick, l: 56, w: 1, s: 8 });
  if (P.moving && !velo) { const q = Math.floor((P.step * 16 + P.prog) / 8); if (q !== SOL.pas) { SOL.pas = q; solPied(x, y, P.dir, keys.run ? 1.5 : 1, q & 1 ? 1 : -1); if (SOL.eau > 0 && !dedans) { SOL.eau--; if (LVQ()) solGrain(x + 8 + solA(8), y + 8, { vz: .1, c: '#a8dcf0', l: 22, eau: 1 }); } } }
  if (P.moving && velo) solRoue(x, y, P.dir); solAlentour(x, y);
  // les pattes de l'Écho qui suit
  if (compIci() && COMP.map === save.map) { const cx = COMP.x * 16, cy = COMP.y * 16; SOL.cd += Math.abs(cx - SOL.lx) + Math.abs(cy - SOL.ly); if (SOL.cd > 60) SOL.cd = 0; if (SOL.cd > 9) { SOL.cd = 0; SOL.cc = -(SOL.cc || 1); solPied(cx, cy, Math.abs(cx - SOL.lx) >= Math.abs(cy - SOL.ly) ? COMP.face : 'down', .6, SOL.cc, 1); } SOL.lx = cx; SOL.ly = cy; }
  for (const p of SOL.g) { if (!p || tick - p.t > p.l) continue; p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vz -= p.p; if (p.fe) p.vx = p.vx * .96 + ATMO.wind * .012; if (p.z < 0) { p.z = 0; if (p.eau) { if (Math.random() < .35 && solDe(Math.floor(p.x / 16), Math.floor(p.y / 16)) === 'gue') ATMO.rings.push({ x: p.x, y: p.y, t: tick, l: 24, w: 1, s: 3 }); p.l = 0; } else { p.vx *= .7; p.vy = 0; p.vz = 0; p.p = p.flou ? 0 : p.p; } } }
}
// le vélo : pneus, poussière qui part derrière, gerbes dans l'eau, dérapage au frein
function solRoue(x, y, dir) {
  const [dx, dy] = DIRS[dir], h = dx !== 0, s = solDe(Math.floor((x + 8) / 16), Math.floor((y + 12) / 16)), ar = [x + 8 - dx * 9, y + 14 - dy * 3], M = SOLMAT[solMouille(ar[0], ar[1], s) ? 'flaque' : s], d = Math.abs(x - (SOL.rx ?? x)) + Math.abs(y - (SOL.ry ?? y)); SOL.rd = (SOL.rd || 0) + (d > 20 ? 0 : d); SOL.rx = x; SOL.ry = y;
  if (s === 'hautes') herbeCouche(Math.floor((x + 8) / 16), Math.floor((y + 12) / 16)); else if (tick % 3 === 0) solPousse(ar[0], ar[1], dir, 1.4); if (M === SOLMAT.flaque) SOL.eau = Math.max(SOL.eau, 9); if (SOL.frein && M.feu && tick % 4 === 0) solFeu();
  if (SOL.rd >= 2) { SOL.rd %= 2; const f = M.roue || (SOL.eau > 0 && !M.eau && s !== 'herbe' ? .05 + SOL.eau * .018 : 0); if (f) solTrace(SOL.roue, 'ri', [90, 200, 320][LVQ()], { x: Math.round(ar[0]), y: Math.round(ar[1]), h, c: M.rc || '28,34,52', a: f * (SOL.frein ? 1.6 : 1), l: (M.tr ? M.tr[2] * 1.2 : 900) * (ATMO.rain > .3 && s !== 'boue' ? .6 : 1), t: tick, g: SOL.frein }); }
  if (M.eau) { if (tick % 2 === 0) for (const c of [-1, 1]) solGrain(ar[0] + (h ? 0 : c * 3), ar[1] - 1, { vx: h ? -dx * .5 + solA(.3) : c * (.5 + Math.random() * .6), vy: h ? c * .3 : -dy * .3, vz: .9 + Math.random() * 1.2, c: pick(M.c), l: 40, eau: 1 }); if (tick % 7 === 0) ATMO.rings.push({ x: ar[0], y: ar[1] - 1, t: tick, l: 50, w: 1, s: 12 }); return; }
  if (SOL.eau > 0 && !M.eau && tick % 6 === 0) { SOL.eau -= .5; solGrain(ar[0], ar[1] - 3, { vx: -dx * .3, vz: .6, c: '#a8dcf0', l: 24, eau: 1 }); }
  const n = SOL.frein ? 2 : SOL.e < .5 ? 3 : 6; if (M.n && tick % n === 0) solGrain(ar[0] + solA(3), ar[1], { vx: SOL.frein ? dx * .5 + solA(.4) : -dx * .28 + solA(.2), vy: solA(.12) - dy * .1, vz: .25 + Math.random() * M.h * .8, p: M.flou ? .024 : .05, c: pick(M.c), l: 30, s: M.flou ? 2 : 1, flou: M.flou, fe: M.feuille });
}
const _storyTickSol = storyTick; storyTick = () => { _storyTickSol(); if (mode === 'world' && !battleOpen()) solTick(); };
// les autres joueurs : un pas par case, avec le même sol ; le mien est déjà fait plus haut
const _stepFxSol = stepFx; stepFx = function (m, B, x, y, ox, oy, dir) { if (!solZone()) return _stepFxSol(m, B, x, y, ox, oy, dir); if (m.rows[oy]?.[ox] === ',') ATMO.crush.set(ox + ',' + oy, tick); if (x !== P.x || y !== P.y) solPied(x * 16, y * 16, dir || 'down', 1, (x + y) & 1 ? 1 : -1); };

// ---------- dessin : traces sur le sol, grains à leur place dans la profondeur
function solTraces() {
  for (const L of [SOL.roue, SOL.au, SOL.tr]) for (const p of L) {
    const a = p && 1 - (tick - p.t) / p.l; if (!(a > 0)) continue; const X = p.x * Z - cam.x, Y = p.y * Z - cam.y; if (X < -20 || Y < -20 || X > cv.width || Y > cv.height) continue;
    if (p.r) { g.fillStyle = `rgba(${p.r},${(p.a * .7 * Math.min(1, a * 1.6)).toFixed(3)})`; g.fillRect(X - (p.h ? 2 : 1) * Z, Y + (p.h || p.p ? 1 : 3) * Z, (p.h ? 4 : 2) * Z, Z / 2); }
    g.fillStyle = `rgba(${p.c},${(p.a * Math.min(1, a * 1.6)).toFixed(3)})`;
    if (L === SOL.roue) g.fillRect(X, Y, (p.h ? 2 : p.g ? 2 : 1) * Z, (p.h ? p.g ? 2 : 1 : 2) * Z); else if (p.p) { g.fillRect(X - Z, Y, 2 * Z, Z); g.fillRect(X - Z, Y - Z, Z / 2, Z); g.fillRect(X + Z / 2, Y - Z, Z / 2, Z); } else if (p.h) { g.fillRect(X - 2 * Z, Y, 2 * Z, Z); g.fillRect(X + Z, Y, Z, Z); } else { g.fillRect(X - Z, Y - Z, 2 * Z, 2 * Z); g.fillRect(X - Z, Y + 2 * Z, 2 * Z, Z); }
  }
}
const _groundSol = drawGroundFast; drawGroundFast = (m, x0, y0, x1, y1, T, wf) => {
  _groundSol(m, x0, y0, x1, y1, T, wf); if (m.eauP && ATMO.B) solEcume(m); if (solZone()) { solTraces(); solLitiere(m, x0, y0, x1, y1); }
};
function solGrains(l) {
  const R = new Map(); for (const p of SOL.g) if (p && tick - p.t <= p.l) { const k = Math.floor(p.y / 8); (R.get(k) || R.set(k, []).get(k)).push(p); }
  for (const [k, q] of R) l.push({ y: k * 8 - 6, fn: () => { for (const p of q) { const a = 1 - (tick - p.t) / p.l, s = (p.s || 1) * Z, X = Math.round(p.x * Z - cam.x), Y = Math.round((p.y - p.z) * Z - cam.y); g.globalAlpha = p.flou ? a * .55 : Math.min(1, a * 2.2); g.fillStyle = p.c; if (p.fe && (tick + p.t >> 2) & 1) g.fillRect(X, Y, s * 2, s); else g.fillRect(X, Y, s, s); } g.globalAlpha = 1; } });
}

// dans l'eau : les pieds disparaissent, une ligne d'écume suit la taille
function solPlonge(x, y, bas, large, f, fn) {
  const px = Math.round(SOLMAT.gue.fond * f), L = Math.round(bas - 2 * Z); if (px < 1) return fn(0);
  g.save(); g.beginPath(); g.rect(x - 4 * T16(), y - 5 * T16(), 9 * T16(), L - y + 5 * T16()); g.clip(); try { fn(px * Z - 2 * Z); } finally { g.restore(); }
  const o = Math.sin(tick / 11 + x) > 0 ? 1 : 0, c = x + 8 * Z, w = large; g.fillStyle = 'rgba(232,251,255,.75)'; g.fillRect(Math.round(c - (w + o) * Z), L, Math.round(w * .7) * Z, Z); g.fillRect(Math.round(c + (w * .3 + o) * Z), L, Math.round(w * .7) * Z, Z); g.fillStyle = 'rgba(190,232,246,.4)'; g.fillRect(Math.round(c - (w - 2) * Z), L + Z, (w * 2 - 4) * Z, Z);
}
const T16 = () => 16 * Z;
const _charSol = ATMO.char; ATMO.char = (e, x, y, k) => {
  const moi = e.me, al = moi && P.al !== undefined && P.al < 1 ? P.al : 1; if (al <= 0) return; if (al < 1) g.globalAlpha = al;
  const m = map(), f = m.gue ? solFond(e.x, e.y) : 0, M = f > .1 || m.inside || !solZone() ? 0 : SOLMAT[solDe(Math.floor((e.x + 8) / 16), Math.floor((e.y + 12) / 16))], [gx, gy] = moi ? solGlisse() : [0, 0], pen = moi && solZone() && P.moving && keys.run && SOL.e > .6 && DIRS[P.dir][0], corps = d => {
    if (!pen) return _charSol(e, x, y + d, k); const im = IMG['walk/' + e.skin]; if (!im?.width) return _charSol(e, x, y + d, k); const r = ROW[e.dir] * 32; // en courant, le buste part en avant
    g.drawImage(im, e.f * 16, r + 24, 16, 8, x, y + d + 24 * k, 16 * k, 8 * k); g.drawImage(im, e.f * 16, r, 16, 24, x + pen * k, y + d, 16 * k, 24 * k);
  };
  x += gx; y += gy; if (moi && M.glisse && P.moving && P.step & 1) e = { ...e, f: 1 }; // sur la glace : une poussée, puis on se laisse aller
  if (moi && M.plie && P.moving && P.prog % 8 < 3) y += Math.ceil(Z / 3); // la planche plie
  if (f > .1) solPlonge(x, y + 16 * k, y + 32 * k, 6, f, corps); else if (M.fond && (moi || LVQ())) { const b = Math.round(y + (31 - M.fond) * k); g.save(); g.beginPath(); g.rect(x - 32 * k, y - 32 * k, 80 * k, b - y + 32 * k); g.clip(); try { corps(M.fond * k * .5); } finally { g.restore(); } } else corps(0); g.globalAlpha = 1;
};
const _veloSol = veloDraw; veloDraw = function (e, x, y, T) {
  const m = map(), f = m.gue && e.velo && e.name ? solFond(e.x, e.y) : 0; if (f > .1) return solPlonge(x, y, y + T, e.dir === 'left' || e.dir === 'right' ? 14 : 5, f, d => _veloSol(e, x, y + d, T));
  if (e.me) { const [a, b] = solGlisse(); x += a; y += b; } const vib = e.me && P.moving && solZone() && SOLMAT[solDe(P.x, P.y)].vib && (tick >> 2) & 1 && !CALM.matches; _veloSol(e, x, y - (vib ? Math.ceil(Z / 2) : 0), T);
};
const _mobSol = drawMob; drawMob = (o, l, T) => { if (o !== COMP || !map().gue) return _mobSol(o, l, T); const f = solFond(COMP.x * 16, COMP.y * 16); if (f <= .1) return _mobSol(o, l, T); const x = Math.round(COMP.x * T - cam.x), y = Math.round(COMP.y * T - cam.y); solPlonge(x, y, y + T, 9, f, d => { g.translate(0, d); _mobSol(o, l, T); }); };

// ---------- l'eau du village et de la route : berge, haut-fond qu'on traverse, fond bleu où l'on n'a plus pied
const MARE = [[158, 190, 146], [118, 178, 156], [82, 154, 158], [56, 126, 150], [42, 100, 134], [33, 80, 116]];
function solPrepare(m) {
  m.eauP = 1; m.gue = new Set(); const sec = (x, y) => WALK.includes(m.rows[y]?.[x] || 'T'); m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '~' && (sec(x - 1, y) || sec(x + 1, y) || sec(x, y - 1) || sec(x, y + 1))) m.gue.add(x + ',' + y); }));
}
// distance au bord, arrondie dans les angles ; e : bord le plus proche, p : profondeur (le bord côté forêt tombe à pic)
function mareD(m, X, Y) {
  const tx = X >> 4, ty = Y >> 4; let s = 0, q = 0; for (let b = ty - 2; b <= ty + 2; b++) for (let a = tx - 2; a <= tx + 2; a++) { const c = m.rows[b]?.[a]; if (c === '~') continue; const dx = Math.max(a * 16 - X, 0, X - a * 16 - 15), dy = Math.max(b * 16 - Y, 0, Y - b * 16 - 15), d = Math.hypot(dx, dy); s += Math.exp(-d * .4); q += Math.exp(-(d + (WALK.includes(c || 'T') ? 0 : 12)) * .4); }
  const n = nAt(N8, X + 31, Y + 77) * 3.4; return [(s ? -Math.log(s) / .4 : 40) - 1.2 - n, (q ? -Math.log(q) / .4 : 40) - 1.2 - n];
}
function solMare(m, tx, ty, p, W, bx, by, av, wi, wf) {
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const X = tx * 16 + i, Y = ty * 16 + j, q = ((by + j) * W + bx + i) * 4, d = BAY[(Y & 3) * 4 + (X & 3)], n = nAt(N32, X, Y) * .62 + nAt(N8, X, Y) * .38, [f, pr] = mareD(m, X, Y); let c;
    if (f < 0) { const s = .9 + (n - .5) * .3, h = f + d * 1.6; c = h < -2.2 ? av.map(v => v * s) : f > -1.1 ? [104, 88, 60] : [150, 130, 88].map(v => v * s); } // herbe, sable, puis terre mouillée
    else {
      const k = clamp(Math.floor(pr / 4.4 + d * 1.1), 0, 5), v = nAt(N4, X + 13, Y + 41), ca = Math.abs(nAt(N16, X + wf * 5, Y + 60 - wf * 3) - .5); c = [...MARE[k]];
      if (k < 3 && v > .82) c = c.map(h => h * .84); if (k < 4 && ca < .022) c = c.map(h => h + 22); // cailloux du fond, lumière qui danse
      if (k > 2 && Math.sin((Y + nAt(N16, X, Y) * 9 + wf * 2) * .85) + d * .5 > 1.12) c = c.map(h => h + 20); if (f < 1) c = [204, 228, 206]; if (wi) wi.data[q + 3] = f < 1 ? 0 : [50, 84, 130, 180, 210, 220][k];
    }
    p[q] = c[0]; p[q + 1] = c[1]; p[q + 2] = c[2]; p[q + 3] = 255;
  }
}
// l'écume va et vient sur la berge : huit images peintes une fois
function solEcume(m) {
  if (!m.ecume) {
    let a = 1e9, b = 1e9, c = 0, d = 0; m.rows.forEach((r, y) => [...r].forEach((q, x) => { if (q === '~') { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); } })); const w = (c - a) * 16, h = (d - b) * 16; if (!(w > 0)) return void (m.ecume = { f: [] });
    const D = new Float32Array(w * h).fill(-9); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = a * 16 + x, Y = b * 16 + y; if (m.rows[Y >> 4]?.[X >> 4] === '~') D[y * w + x] = mareD(m, X, Y)[0]; }
    m.ecume = { x: a * 16, y: b * 16, w, h, f: Array.from({ length: 8 }, (_, i) => { const C = mkCanvas(w, h), x = C.getContext('2d'), id = x.createImageData(w, h), t = i / 8 * 6.283; for (let k = 0; k < D.length; k++) { const X = k % w, Y = k / w | 0, r = 2.6 + Math.sin(t + nAt(N32, X, Y) * 6) * 1.6; if (D[k] > r && D[k] < r + 1.1 && nAt(N8, X + 9, Y + 3) > .34) id.data.set([226, 246, 240, 150], k * 4); else if (D[k] > 5 && nAt(N4, X * 2 + i * 7, Y * 3) > .955) id.data.set([232, 250, 255, 120], k * 4); } x.putImageData(id, 0, 0); return C; }) };
  }
  const E = m.ecume; if (E.f.length) g.drawImage(E.f[(tick / 11 | 0) % 8], E.x * Z - cam.x, E.y * Z - cam.y, E.w * Z, E.h * Z);
}
for (const id of ['bourg', 'route']) solPrepare(MAPS[id]);

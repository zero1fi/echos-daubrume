// Échos d'Aubrume : objets redessinés au pixel, dans la palette du jeu. Aucun fichier ajouté.
{
  const pose = (k, w, h, f) => { const c = mkCanvas(w, h); f(c.getContext('2d'), w, h); IMG['tiles/' + k] = c; OBJ[k] = [k, 0, 0, w, h]; };
  const cerne = (k, w, h, f) => pose(k, w, h, x => poCerne(w, h, f, x, 0, 0));
  const tr = (d, n) => d[Math.max(0, Math.min(d.length - 1, n | 0))], BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  // volume en demi-boule : 5 tons, trame entre les tons, lumière en haut à gauche
  const boule = (R, cx, cy, a, b, tons, bas = 1) => { for (let y = -b; y <= b * bas; y++) for (let x = -a; x <= a; x++) { const q = (x / a) ** 2 + (y / b) ** 2; if (q > 1) continue; const l = .62 - x / a * .34 - y / b * .42 - q * .22; R(cx + x, cy + y, 1, 1, tr(tons, l * tons.length + BY[((cy + y) & 3) * 4 + ((cx + x) & 3)] * .9 - .3)); } };

  // ---------- Sylvelueur : grand champignon et bocal à lucioles
  cerne('vo_champg', 32, 42, R => {
    for (let y = 18; y < 41; y++) { const w = y < 22 ? 4 : y > 36 ? 5 : 3, n = Math.round(Math.sin(y / 9) * .8); for (let x = -w; x <= w; x++) R(16 + x + n, y, 1, 1, x < -w + 2 ? '#fff6dc' : x < w - 2 ? '#e6d8bc' : x < w ? '#c2ae8c' : '#9a8468'); }
    for (const y of [26, 31, 35]) R(14, y, 2, 1, '#c2ae8c');
    for (let x = -12; x <= 12; x++) { const h = Math.round(Math.sqrt(1 - (x / 12.5) ** 2) * 4); R(16 + x, 16, 1, h + 1, x & 1 ? '#d8c8a4' : '#8f7f68'); }
    boule(R, 16, 15, 14, 13, ['#1f5c5a', '#2c7d76', '#3fa596', '#5fcdb8', '#9ff4e2'], .2);
    for (const [x, y, w, h] of [[8, 9, 4, 3], [17, 4, 3, 2], [19, 11, 4, 3], [25, 13, 2, 2], [13, 14, 2, 2], [4, 14, 2, 1]]) { R(x, y, w, h, '#e8fff6'); R(x + w - 1, y + h - 1, 1, 1, '#a6dccf'); }
    R(21, 35, 2, 5, '#e6d8bc'); R(19, 33, 6, 2, '#3fa596'); R(20, 32, 4, 1, '#7fe7d2'); R(8, 37, 2, 4, '#e6d8bc'); R(7, 35, 4, 2, '#5a8f6a'); R(8, 34, 2, 1, '#8cc49a');
  });
  cerne('vo_bocal', 16, 44, R => {
    for (let y = 14; y < 43; y++) { const n = Math.round(Math.sin(y / 6) * .7); R(3 + n, y, 1, 1, '#a87a50'); R(4 + n, y, 1, 1, '#7a5234'); R(5 + n, y, 1, 1, '#4f3424'); }
    R(1, 41, 7, 2, '#5f4030'); R(2, 40, 2, 1, '#448a70'); R(6, 39, 2, 2, '#5aa67c'); R(1, 29, 2, 2, '#5aa67c'); R(6, 23, 2, 2, '#448a70'); // racine et feuilles
    R(3, 12, 2, 3, '#8f6642'); R(4, 10, 2, 2, '#a87a50'); R(5, 9, 5, 1, '#a87a50'); R(9, 10, 2, 1, '#7a5234'); R(10, 11, 1, 2, '#c9a45c');
    R(8, 13, 6, 2, '#b48a54'); R(8, 13, 6, 1, '#e0b878'); R(8, 15, 6, 1, '#bff4e4');
    for (let y = 16; y < 25; y++) { const w = y === 16 || y === 24 ? 3 : 4; R(11 - w, y, w * 2, 1, y > 21 ? '#2f8f7c' : y > 18 ? '#45b49a' : '#6fdcc0'); }
    R(8, 17, 1, 5, '#d8fff2'); R(13, 18, 1, 5, '#2a7768'); for (const [x, y] of [[10, 18], [12, 20], [9, 22]]) { R(x, y, 1, 1, '#fffbd0'); R(x, y + 1, 1, 1, '#d8f08a'); }
  });

  // ---------- Port-Ondée : barque et voilier. La coque suit une courbe, l'avant est à droite.
  const coque = (R, x0, x1, pont, fond, creux, bandes) => { const n = x1 - x0; for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / n, h = pont - Math.round(creux * ((u - .42) * 1.7) ** 2), bout = u < .08 ? (.08 - u) * 60 : u > .74 ? ((u - .74) / .26) ** 2 * (fond - h) * .82 : 0, b = fond - Math.round(bout), l = u < .5 ? 1 : 0;
    for (let y = h; y <= b; y++) { const k = (y - h) / (fond - h), [, c1, c2] = bandes.find(q => k <= q[0]) || bandes.at(-1), joint = (y - h) % 4 === 3 || ((x + ((y - h) >> 2) * 7) % 19 === 0 && y > h + 3); R(x, y, 1, 1, joint ? c2 : u > .8 || k > .86 ? c2 : c1); }
    R(x, h, 1, 1, l ? '#e4bd84' : '#c9975c'); } };
  cerne('vo_barque', 64, 30, R => {
    for (let x = 8; x < 56; x++) R(x, 10 + Math.round(((x - 30) / 26) ** 2 * -2), 1, 5, x % 9 ? '#4e3424' : '#3b2719'); // intérieur
    for (const x of [16, 29, 42]) { R(x, 9, 6, 2, '#c9975c'); R(x, 11, 6, 1, '#7a5234'); }
    coque(R, 2, 61, 14, 28, 5, [[.22, '#b4824c', '#8f6238'], [.6, '#9a5f42', '#7a4632'], [1, '#6f3d30', '#532c26']]);
    poLigne(R, 8, 5, 50, 11, '#c9a87a', 1); poLigne(R, 8, 6, 50, 12, '#8a6a48', 1); R(4, 2, 5, 4, '#d8bd90'); R(4, 5, 5, 1, '#8a6a48'); // rame
    R(55, 16, 2, 2, '#c9a45c'); R(47, 8, 5, 3, '#d8ccb0'); R(48, 9, 3, 1, '#9a8c70'); // anneau, cordage
  });
  cerne('vo_voilier', 112, 112, R => {
    const CR = ['#b8a27a', '#d8c69c', '#efe4c8', '#fff8e4'], mx = 50;
    poLigne(R, mx, 6, 4, 84, '#6b5a4a', 1); poLigne(R, mx + 1, 6, 108, 74, '#6b5a4a', 1); poLigne(R, mx, 30, 22, 86, '#6b5a4a', 1); // haubans
    // foc, devant le mât (à droite) puis grand-voile derrière : toile gonflée, lés cousus, ombre au creux
    for (let y = 14; y < 78; y++) { const k = (y - 14) / 64, a = mx + 4 + Math.round(k * 3), b = mx + 4 + Math.round(50 * k ** .92 + Math.sin(k * 3.14) * 3); for (let x = a; x < b; x++) { const u = (x - a) / Math.max(1, b - a), l = 2.6 - Math.abs(u - .4) * 2.6 + BY[(y & 3) * 4 + (x & 3)] * .8; R(x, y, 1, 1, (y + (x >> 3)) % 15 === 0 ? CR[0] : tr(CR, l)); } }
    for (let y = 10; y < 76; y++) { const k = (y - 10) / 66, b = mx - 2, a = mx - 2 - Math.round(41 * k ** .85 + Math.sin(k * 3.14) * 4); for (let x = a; x < b; x++) { const u = (x - a) / Math.max(1, b - a), l = 3.1 - Math.abs(u - .35) * 2.8 + BY[(y & 3) * 4 + (x & 3)] * .8; R(x, y, 1, 1, y % 13 === 0 ? CR[0] : tr(CR, l)); } }
    for (const y of [40, 41]) for (let x = 24; x < 47; x += 5) R(x, y + 10, 1, 2, '#a8906a'); // garcettes
    R(29, 59, 9, 9, '#3fa596'); R(31, 57, 5, 13, '#3fa596'); R(31, 61, 5, 5, '#7fe7d2'); R(33, 62, 2, 3, '#f4ffe0'); // la luciole du port
    R(mx - 1, 3, 4, 84, '#8c6a4c'); R(mx - 1, 3, 1, 84, '#c49a6c'); R(mx + 2, 3, 1, 84, '#5c4230'); for (const y of [24, 46, 68]) R(mx - 1, y, 4, 1, '#4a3628');
    R(6, 77, 45, 2, '#a87a50'); R(6, 79, 45, 1, '#6b4a34'); // bôme
    R(mx + 3, 2, 10, 2, '#d8504a'); R(mx + 3, 4, 8, 2, '#b43a3c'); R(mx + 11, 3, 4, 2, '#d8504a');
    R(16, 80, 22, 9, '#b08458'); R(16, 80, 22, 2, '#d8ab78'); R(16, 87, 22, 2, '#7a5638'); for (const x of [20, 30]) { R(x, 83, 4, 3, '#ffd27a'); R(x, 83, 4, 1, '#fff0bc'); } // cabine éclairée
    poLigne(R, 96, 82, 110, 74, '#a87a50', 2);
    coque(R, 3, 103, 90, 109, 6, [[.16, '#d8ab78', '#a87a50'], [.3, '#f0ece0', '#c8c4b8'], [.78, '#35577e', '#27425f'], [1, '#8f3a3a', '#6a2a30']]);
    for (const x of [30, 46, 62]) { R(x, 98, 4, 4, '#c9a45c'); R(x + 1, 99, 2, 2, '#ffe6a6'); } // hublots
    for (let x = 60; x < 92; x += 7) { R(x, 82, 1, 6, '#8c6a4c'); } R(60, 82, 30, 1, '#c9975c'); // lisse
    R(4, 76, 1, 10, '#6b5a4a'); R(2, 77, 5, 6, '#4a4656'); R(3, 78, 3, 4, '#ffd27a'); // fanal de poupe
    R(90, 92, 5, 3, '#4a4656'); R(92, 95, 1, 5, '#4a4656'); R(90, 99, 5, 1, '#4a4656'); // ancre
  });

  // ---------- ce qu'on pose sur les meubles : la base de l'objet tombe au milieu du plateau
  const DG0 = { d_mug: R => { R(5, 3, 5, 7, '#a5703c'); R(5, 3, 1, 7, '#cf9a5c'); R(9, 4, 1, 6, '#6b4322'); R(5, 2, 5, 2, '#fff8e8'); R(6, 1, 3, 1, '#fff8e8'); R(10, 4, 2, 1, '#8a5a30'); R(11, 5, 1, 2, '#8a5a30'); R(10, 7, 2, 1, '#8a5a30'); },
    d_food_plate: R => { R(3, 5, 10, 4, '#efe9da'); R(4, 4, 8, 1, '#fffaf0'); R(4, 9, 8, 1, '#b8b09c'); R(5, 5, 6, 3, '#d2cab6'); R(5, 3, 4, 4, '#a5703c'); R(5, 3, 2, 2, '#d8a468'); R(9, 5, 2, 2, '#62b06c'); } };
  for (const [k, f] of Object.entries(DG0)) cerne(k, 16, 16, f);
}
// la coque monte et descend, l'écume suit la ligne d'eau
const FLOT = { vo_voilier: [3, 108, 107], vo_barque: [5, 56, 27] };
function flotDy(o) { return FLOT[o.k] ? Math.round(Math.sin(tick / 38 + o.x * 1.3) * 1.2) : 0; }
function flotEcume(o) {
  const [a, b, y] = FLOT[o.k], X = o.x * 16 + (o.w * 16 - OBJ[o.k][3]) / 2, Y = (o.y + o.h) * 16 - OBJ[o.k][4] + y;
  for (let i = a; i < b; i += 3) { const s = Math.sin(i * .5 + tick / 20) + Math.sin(i * .23 - tick / 31); if (s < -.5) continue; g.fillStyle = s > .9 ? '#e4f6ff' : '#8fc0dc'; g.globalAlpha = s > .9 ? .8 : .5; g.fillRect(Math.round((X + i) * Z - cam.x), Math.round((Y + (s > .4 ? 0 : 1)) * Z - cam.y), 3 * Z, Z); } g.globalAlpha = 1;
}

// ---------- comptoirs : on parle au marchand depuis le devant, jamais à travers un autre meuble
const CTR = /^d_counter/, ctrEn = (x, y) => (map().objs || []).some(o => CTR.test(o.k) && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
// le client devant (x, y) : le PNJ juste derrière le comptoir dans la direction donnée
const ctrNpc = (x, y, d) => { const [a, b] = DIRS[d]; return ctrEn(x + a, y + b) ? npcAt(x + a * 2, y + b * 2) : null; };
// un clic sur le marchand mène devant son comptoir : [case, comptoir]
function ctrDevant(n) { let best = null; for (const [a, b] of Object.values(DIRS)) { const x = n.x - a * 2, y = n.y - b * 2; if (!ctrEn(n.x - a, n.y - b) || !walkable(x, y)) continue; const p = P.x === x && P.y === y ? [] : findPath(x, y, false); if (p && (!best || p.length < best.p.length)) best = { p, x, y, c: [n.x - a, n.y - b] }; } return best; }
const _interactC = interact; interact = (...a) => {
  if (P.moving || npcAt(P.x + DIRS[P.dir][0], P.y + DIRS[P.dir][1])) return _interactC(...a);
  const n = ctrNpc(P.x, P.y, P.dir); if (!n || map().doors[(P.x + DIRS[P.dir][0]) + ',' + (P.y + DIRS[P.dir][1])]) return _interactC(...a);
  return script(async () => { n.dir = OPP[P.dir]; if (n.talk) return n.talk(); for (const l of (typeof n.lines === 'function' ? n.lines() : n.lines) || []) await say(l); });
};
// à qui la touche d'action parlerait, d'ici
function parleA() { const d = P.dir, f = npcAt(P.x + DIRS[d][0], P.y + DIRS[d][1]) || ctrNpc(P.x, P.y, d); if (f) return f; if (map().doors[(P.x + DIRS[d][0]) + ',' + (P.y + DIRS[d][1])]) return null; for (const k of Object.keys(DIRS)) { const n = npcAt(P.x + DIRS[k][0], P.y + DIRS[k][1]); if (n) return n; } return null; }

// ---------- repères : point d'exclamation de quête visible de loin, flèche au bord de l'écran, touche pour parler
const QM = { t: -99, l: [], bord: null };
function qmSigne(cx, y, k = 1) {
  const z = Z * k, b = Math.round(Math.abs(Math.sin(tick / 18)) * 3) * z, R = (X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(cx + X * z), Math.round(y - b + Y * z), Math.round(w * z), Math.round(h * z)); };
  g.globalAlpha = .28 + .14 * Math.sin(tick / 18); R(-5, -17, 10, 17, '#7fe7d2'); R(-7, -14, 14, 11, '#7fe7d2'); g.globalAlpha = 1;
  R(-4, -16, 8, 11, INK); R(-3, -17, 6, 1, INK); R(-3, -5, 6, 1, INK); R(-3, -16, 6, 8, '#ffd75e'); R(-2, -8, 4, 2, '#ffd75e'); R(-3, -16, 2, 7, '#fff6c8'); R(2, -15, 1, 6, '#d99a2e');
  R(-4, -4, 8, 5, INK); R(-3, -3, 6, 3, '#ffd75e'); R(-3, -3, 2, 2, '#fff6c8'); if (tick % 60 < 30) { R(5, -15, 1, 3, '#d8fff2'); R(4, -14, 3, 1, '#d8fff2'); } else { R(-7, -6, 1, 3, '#d8fff2'); R(-8, -5, 3, 1, '#d8fff2'); }
}
function qmDessine(T) {
  if (mode !== 'world' || INTRO.on || P.hide || document.body.classList.contains('cine')) return; const fs = 8 * Math.max(1, Math.round(4 * Z / 8));
  if (tick - QM.t > 20 || QM.m !== save.map) { QM.t = tick; QM.m = save.map; QM.l = npcs().filter(n => n.quete && !n.dedans && n.quete()); const k = cv.width / innerWidth, r = s => { const e = $(s); return e && e.offsetParent !== null ? e.getBoundingClientRect() : null; }, a = r('#lcol'), b = r('#rcol'), c = r('#chat'); QM.bord = [(a ? a.right : 0) * k + T * .6, T * 1.2, (b ? b.left : innerWidth) * k - T * .6, (c ? c.top : innerHeight) * k - T * .3]; }
  const [x0, y0, x1, y1] = QM.bord, hors = [];
  for (const n of QM.l) { const x = (n.px ?? n.x * 16) * Z - cam.x + T / 2, y = (n.py ?? n.y * 16) * Z - cam.y; if (x > -T / 2 && x < cv.width + T / 2 && y > 0 && y < cv.height + T) qmSigne(x, y - T - fs * 1.7); else hors.push([Math.hypot(x - cv.width / 2, y - cv.height / 2), x, y]); }
  // hors champ : les deux plus proches seulement, collés au bord libre de l'écran
  for (const [d, x, y] of hors.sort((a, b) => a[0] - b[0]).slice(0, 2)) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x - mx, dy = y - my, k = Math.min(Math.abs((x1 - x0) / 2 / (dx || 1e-6)), Math.abs((y1 - y0) / 2 / (dy || 1e-6))), X = mx + dx * k, Y = my + dy * k, h = Math.abs(dx * (y1 - y0)) > Math.abs(dy * (x1 - x0));
    qmSigne(X, Y + 8 * Z * .75, .75); g.fillStyle = '#7fe7d2'; for (let i = 0; i < 4; i++) { const u = (4 - i) * 2 - 1; if (h) g.fillRect(Math.round(X + Math.sign(dx) * (9 + i) * Z), Math.round(Y - u / 2 * Z), Z, u * Z); else g.fillRect(Math.round(X - u / 2 * Z), Math.round(Y + Math.sign(dy) * (dy < 0 ? 12 + i : 9 + i) * Z), u * Z, Z); }
  }
  if (lock || msg || curMenu || P.moving || P.path?.length || battleOpen()) return; const n = parleA(); if (!n) return;
  const t = `${keyName(SET.binds.a)}  Parler`, px = (n.px ?? n.x * 16) * Z - cam.x + T / 2, py = (n.py ?? n.y * 16) * Z - cam.y + T * 1.06; g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'bottom'; const w = g.measureText(t).width + fs;
  g.fillStyle = INK; g.fillRect(Math.round(px - w / 2) - Z, Math.round(py) - Z, Math.round(w) + 2 * Z, Math.round(fs * 1.4) + 2 * Z); g.fillStyle = '#efe4c8'; g.fillRect(Math.round(px - w / 2), Math.round(py), Math.round(w), Math.round(fs * 1.4)); g.fillStyle = '#2a2018'; g.fillText(t, px, py + fs * 1.3);
}

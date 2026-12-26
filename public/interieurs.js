// Échos d'Aubrume : la vie dans les pièces. Jour et météo aux fenêtres, vapeur, braises, gens qui se retournent, service en salle,
// clientèle qui entre et repart. Chaque client du jeu la calcule pour lui : rien sur le réseau, rien dans la sauvegarde.
const INTV = { m: null, vis: null, t: 0 };
function intPrepare(m) {
  if (m.viv) return m.viv; const v = m.viv = { fen: [], feu: [], chaud: new Map(), d: m.rows[m.h - 1].lastIndexOf('.'), places: new Set((m.seats || []).map(s => s[0] + ',' + s[1])) };
  for (const o of m.objs) { if (/window/.test(o.k)) v.fen.push(o); else if (/fireplace|^fire$/.test(o.k)) v.feu.push(o); else if (/d_mug|d_food_plate|teapot|cauldron/.test(o.k)) v.chaud.set(o.x + ',' + o.y, 1e12); }
  return v;
}
const intSol = (m, x, y) => m.rows[y]?.[x] === '.' && !m.block.has(x + ',' + y);
// le plus court chemin dans la pièce, sans passer sur les chaises
function intChemin(m, a, b, v) {
  const w = m.w, K = (x, y) => y * w + x, gens = new Set(npcs().filter(n => !n.vis && !n.wander && !n.ch?.length).map(n => K(n.x, n.y))), de = new Map([[K(...a), -1]]), q = [a]; for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; if (x === b[0] && y === b[1]) { const r = []; let k = K(x, y); while (de.get(k) >= 0) { r.unshift([k % w, k / w | 0]); k = de.get(k); } return r; } for (const [i, j] of Object.values(DIRS)) { const X = x + i, Y = y + j, k = K(X, Y); if (de.has(k) || (gens.has(k) && !(X === b[0] && Y === b[1])) || !intSol(m, X, Y) || v.places.has(X + ',' + Y)) continue; de.set(k, K(x, y)); q.push([X, Y]); } } return null;
}
// un pas de quelqu'un qui marche ; faux quand la case d'après est prise
function intPas(n, v = .8) {
  n.px ??= n.x * 16; n.py ??= n.y * 16; const dx = n.x * 16 - n.px, dy = n.y * 16 - n.py; if (dx || dy) { n.px += clamp(dx, -v, v); n.py += clamp(dy, -v, v); n.f = [0, 1, 2, 1][Math.floor((n.px + n.py) / 8) % 4]; return true; }
  n.f = 1; const c = n.ch?.[0]; if (!c) return true; const [x, y] = c; if ((!n.pas && !walkable(x, y)) || (x === P.x && y === P.y) || (P.moving && x === P.tx && y === P.ty) || (npcs().some(o => o !== n && o.x === x && o.y === y) && !(n.vis && (n.bloc = (n.bloc || 0) + 1) > 90))) return false; if (n.vis) n.bloc = 0;
  n.dir = x > n.x ? 'right' : x < n.x ? 'left' : y > n.y ? 'down' : 'up'; n.x = x; n.y = y; n.ch.shift(); return true;
}

// ---------- service en salle : du comptoir à une table, le plateau en main, puis retour
const INTSERV = { cafe: { nina: [[11, 5], [12, 5], [10, 6]], paulo: [[13, 5], [14, 5], [12, 6]] } };
function intSert(m, v, n, base) {
  if (n.cdS > 0) { n.cdS--; return void intPas(n); }
  if (n.ch?.length || n.px !== n.x * 16 || n.py !== n.y * 16) { if (!intPas(n) && (n.bloc = (n.bloc || 0) + 1) > 70) { n.bloc = 0; n.ch = null; n.but = null; n.cdS = 30; } return; } n.bloc = 0;
  if (n.but) { // arrivé
    if (n.plateau && n.but.t) { const [x, y] = n.but.t; n.dir = y < n.y ? 'up' : 'down'; v.chaud.set(x + ',' + y, tick + 1500); n.plateau = 0; } else if (!n.but.t) { n.dir = 'up'; n.plateau = 1; } n.but = null; n.cdS = 100 + rand(0, 90); return;
  }
  const L = n.plateau ? m.seats.filter(s => s[5] !== 'bar' && s[3] !== undefined).flatMap(s => [[s[3], s[4] + 1], [s[3], s[4] - 1]].map(q => ({ q, t: [s[3], s[4]] }))) : base.map(q => ({ q })), l = L.filter(o => intSol(m, ...o.q) && !v.places.has(o.q.join()) && !(n.x === o.q[0] && n.y === o.q[1])); if (!l.length) return void (n.cdS = 60);
  const o = pick(l), ch = intChemin(m, [n.x, n.y], o.q, v); if (ch) { n.ch = ch; n.but = o; } else n.cdS = 40;
}

// ---------- clientèle : une personne entre, attend au comptoir, repart. Elle ne barre jamais le passage
const INTCLI = [['Cliente', 'florist~4', ["Cliente : Passe devant, moi j'hésite encore.", 'Cliente : Je suis venue pour une chose précise. Je ne sais plus laquelle.']], ['Client', 'miner~3', ["Client : On m'a donné une liste, et je n'arrive pas à lire l'écriture.", 'Client : Je prends la même chose que la semaine dernière. Enfin, si elle s\'en souvient.']], ['Cliente', 'heroine~7', ["Cliente : J'attends mon tour. Il n'y a personne d'autre, mais j'attends quand même.", 'Cliente : Je rentre me réchauffer, et je finis toujours par acheter quelque chose.']]];
const INTBOUT = /^vi_(pain|velo|taille|loge|galerie|epicerie|auberge|archives|soins|criee|refuge)/;
function intSort() { const v = INTV.vis; if (v) { const l = NPCS[v.lieu], i = l.indexOf(v); if (i >= 0) l.splice(i, 1); INTV.vis = null; } }
function intClient(m, v) {
  const n = INTV.vis; if (!n) {
    if (tick < INTV.t || !LVQ() || lock || !INTBOUT.test(save.map)) return; INTV.t = tick + 900 + rand(0, 900);
    const c = m.objs.filter(o => /counter/.test(o.k) && intSol(m, o.x, o.y + 1) && !v.places.has(o.x + ',' + (o.y + 1))), de = [v.d - 1, m.h - 2]; if (!c.length || !intSol(m, ...de)) return; const o = pick(c), ch = intChemin(m, de, [o.x, o.y + 1], v); if (!ch) return;
    const [name, skin, lines] = pick(INTCLI); FACES[name] = skin.split('~')[0]; INTV.vis = { id: 'vis', vis: 1, pas: true, nolabel: true, lieu: save.map, name, sk: skin, skin: qSkin(skin), lines, x: de[0], y: de[1], px: de[0] * 16, py: (m.h - 1) * 16, dir: 'up', ch, et: 0 }; NPCS[save.map].push(INTV.vis); return void son('clochette');
  }
  if (!intPas(n, .7) || n.ch.length || n.px !== n.x * 16 || n.py !== n.y * 16) return;
  if (n.et === 0) { n.et = 1; n.dir = 'up'; n.fin = tick + 420 + rand(0, 260); } else if (n.et === 1 && tick > n.fin) { const ch = intChemin(m, [n.x, n.y], [v.d - 1, m.h - 2], v); n.et = 2; n.ch = ch || []; } else if (n.et === 2) { n.et = 3; n.dir = 'down'; n.y = m.h - 1; } else if (n.et === 3) intSort();
}
function intTick() {
  const m = map(); if (INTV.m !== m) { intSort(); INTV.m = m; INTV.t = tick + 260 + rand(0, 400); if (m.inside && INTSERV[save.map]) for (const n of npcs()) if (INTSERV[save.map][n.id]) { n.wander = false; n.plateau = 1; n.cdS = 40; } }
  if (!m.inside || battleOpen()) return; const v = intPrepare(m), libre = !lock && !msg && !curMenu;
  if (libre) { const S = INTSERV[save.map]; if (S) for (const n of npcs()) if (S[n.id]) intSert(m, v, n, S[n.id]); intClient(m, v); }
  if (libre && tick % 6 === 0 && /^(vi_|cafe)/.test(save.map)) for (const n of npcs()) { // debout sans rien faire : on se tourne vers qui approche, sinon on regarde ailleurs un instant
    if (n.wander || n.vis || n.music || n.ch || n.cdS || n.plateau || v.places.has(n.x + ',' + n.y)) continue; n.dir0 ??= n.dir || 'down'; const a = P.x - n.x, b = P.y - n.y, d = Math.abs(a) + Math.abs(b);
    if (d < 4) n.dir = Math.abs(a) > Math.abs(b) ? (a > 0 ? 'right' : 'left') : b > 0 ? 'down' : 'up'; else if (n.dir !== n.dir0) { if (tick > (n.reg || 0)) n.dir = n.dir0; } else if (Math.random() < .012) { n.dir = pick(['left', 'right', 'down']); n.reg = tick + 50 + rand(0, 50); }
  }
  if (LVQ() && tick % 16 === 0) for (const o of v.feu) solGrain((o.x + o.w / 2) * 16 + solA(8), (o.y + o.h) * 16 - 4, { z: 6, vx: solA(.2), vz: .35 + Math.random() * .4, p: .006, c: pick(['#ffb050', '#ff7a30', '#ffe08a']), l: 34 });
}
const _storyTickInt = storyTick; storyTick = () => { _storyTickInt(); if (save?.team?.length && mode === 'world' && !INTRO.on && !FF.on) intTick(); };

// ---------- dessin : le jour en biais sous les fenêtres, pluie ou neige sur les carreaux, vapeur, plateaux
function intEnts(l, m) {
  const v = intPrepare(m), q = LVQ(), col = VJOUR[m.ville] || VJOUR.bourg, bx = (X, Y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(X * Z - cam.x), Math.round(Y * Z - cam.y), Math.round(a * Z), Math.round(b * Z)); };
  if (v.fen.length) l.push({ y: -1e5, fn: () => { for (const o of v.fen) { const X = o.x * 16 + 2, Y = (o.y + o.h) * 16; for (let i = 0; i < 11; i++) bx(X + i * 1.6, Y + i * 4, 12 + i * .8, 4, `rgba(${col},${(.17 * (1 - i / 11)).toFixed(3)})`); if (q) for (let i = 0; i < 4; i++) { const k = (tick / (520 + i * 90) + hsh(o.x, i) / 97) % 1; bx(X + 3 + k * 16 + Math.sin(tick / 60 + i * 2) * 4, Y + 38 - k * 30 + i * 2, 1, 1, `rgba(${col},${(Math.sin(k * Math.PI) * .7).toFixed(3)})`); } } } });
  if (q && v.fen.length && (m.ville === 'ondee' || m.ville === 'azur')) l.push({ y: 33, fn: () => { for (const o of v.fen) for (let i = 0; i < 5; i++) { const n = m.ville === 'azur', k = (tick / (n ? 150 : 46) + hsh(o.x + i, 5) / 97) % 1; bx(o.x * 16 + 4 + (i * 5 + hsh(o.x, i)) % 8 + (n ? Math.sin(k * 6 + i) : 0), (o.y + o.h) * 16 - 13 + k * 8, 1, n ? 1 : 2, n ? 'rgba(255,255,255,.85)' : 'rgba(190,220,250,.7)'); } } });
  if (q) for (const [k, t] of v.chaud) { if (t < tick) { v.chaud.delete(k); continue; } const [x, y] = k.split(',').map(Number); l.push({ y: y * 16 + 3, fn: () => { for (let i = 0; i < 3; i++) { const p = (tick / 96 + i / 3 + x * .13) % 1; bx(x * 16 + 7 + Math.sin(p * 6 + i + x) * 1.6, y * 16 - 1 - p * 11, p > .5 ? 2 : 1, 1, `rgba(255,250,240,${(Math.sin(p * Math.PI) * .5).toFixed(3)})`); } if (t < 1e12) { bx(x * 16 + 6, y * 16, 5, 5, '#3a2418'); bx(x * 16 + 7, y * 16 + 1, 3, 3, '#f2e6cc'); bx(x * 16 + 7, y * 16 + 1, 3, 1, '#8a5432'); } } }); }
  for (const n of npcs()) if (n.plateau && n.px !== undefined) l.push({ y: n.py + (n.dir === 'up' ? -.2 : .2), fn: () => { const s = n.dir === 'left' ? -5 : n.dir === 'right' ? 9 : 3; bx(n.px + s, n.py + 3, 10, 2, '#3a2418'); bx(n.px + s + 1, n.py + 3, 8, 1, '#c89a62'); bx(n.px + s + 2, n.py, 3, 3, '#f2e6cc'); bx(n.px + s + 6, n.py + 1, 2, 2, '#e8c07a'); } });
}

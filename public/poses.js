// Échos d'Aubrume : poses assises et vélo. Tout est fabriqué à partir des planches de marche existantes (mêmes pixels, même palette), une fois par personnage, puis gardé en mémoire.
const PO = { k: {}, pous: [] };
const PCOL = ['repos', 'clin', 'table', 'boire', 'lire', 'manger', 'parler'], PDIR = ['down', 'left', 'right', 'up'];
// mesures d'un personnage : haut de tête, bas des pieds, couleurs de manche, de pantalon, de chaussure et de peau
function poMesure(im) {
  if (im.poM) return im.poM; const c = mkCanvas(48, 128), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 48, 128).data;
  const at = (r, X, Y) => { const i = ((r * 32 + Y) * 48 + 16 + X) * 4; return d[i + 3] > 20 ? [d[i], d[i + 1], d[i + 2]] : null; }, lum = q => q[0] * .3 + q[1] * .59 + q[2] * .11, css = q => `rgb(${q})`;
  const M = PDIR.map((_, r) => { let t = 32, b = 0; for (let Y = 0; Y < 32; Y++) for (let X = 0; X < 16; X++) if (at(r, X, Y)) { t = Math.min(t, Y); b = Math.max(b, Y + 1); } return { t: Math.min(t, b - 18), b }; });
  const top = (r, x0, x1, y0, y1, ok, def) => { const n = {}; for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) { const q = at(r, X, Y); if (q && ok(q)) n[q] = (n[q] || 0) + 1; } const l = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return l ? l[0].split(',').map(Number) : def; };
  const { b } = M[0], peau = top(0, 4, 12, b - 13, b - 7, q => q[0] > q[1] && q[1] > q[2] * .95 && q[0] - q[2] > 25 && lum(q) > 130, null), vis = q => lum(q) > 34, pres = (a, q) => a && Math.abs(a[0] - q[0]) + Math.abs(a[1] - q[1]) + Math.abs(a[2] - q[2]) < 60;
  const man = top(0, 4, 12, b - 7, b - 4, q => vis(q) && !pres(peau, q), [110, 96, 130]), pan = top(0, 4, 12, b - 4, b - 1, q => vis(q) && !pres(peau, q), [64, 58, 88]), mul = (q, k) => q.map(v => Math.min(255, Math.round(v * k)));
  const o = { M, man: css(man), man2: css(mul(man, .74)), pan: css(mul(pan, 1.12)), pan2: css(mul(pan, .78)), peau: css(peau || mul(man, 1.2)), ch: '#3a2a2c', yeux: [] };
  if (peau) for (let Y = b - 13; Y < b - 6; Y++) for (let X = 4; X < 12; X++) { const q = at(0, X, Y); if (q && lum(q) < 70 && (pres(peau, at(0, X - 1, Y) || [0, 0, 0]) || pres(peau, at(0, X + 1, Y) || [0, 0, 0])) && at(0, X, Y + 1) && X > 4 && X < 11) o.yeux.push([X, Y]); }
  return im.poM = o;
}
// membres dessinés à plat, puis cernés d'encre comme le reste des sprites
function poCerne(w, h, dessin, x, cx, cy) { // sur une grille en mémoire : une toile relue par membre bloquait l'image quand un nouveau personnage s'asseyait
  const G = new Array(w * h), p = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && G[Y * w + X]; dessin((X, Y, W, H, q) => { X = Math.round(X); Y = Math.round(Y); for (let b = Math.max(0, Y); b < Y + H && b < h; b++) for (let a = Math.max(0, X); a < X + W && a < w; a++) G[b * w + a] = q; });
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const q = G[Y * w + X] || ((p(X - 1, Y) || p(X + 1, Y) || p(X, Y - 1) || p(X, Y + 1)) && INK); if (q) { x.fillStyle = q; x.fillRect(cx + X, cy + Y, 1, 1); } }
}
const poLigne = (R, x0, y0, x1, y1, q, w = 2) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, q); };

// ---------- planche assise : cases de 24 x 32, 4 directions x 7 gestes
function poAssis(skin, cr, cf) { // cr, cf : seule la case demandée est peinte, les autres viendront quand elles serviront
  const im = IMG['walk/' + skin], key = 'assis/' + skin; if (!im?.width) return null; const S = IMG[key] ||= Object.assign(mkCanvas(24 * PCOL.length, 128), { fait: new Set() }); if (S.fait.size === 28 || S.fait.has(cr * 7 + cf)) return S;
  const o = poMesure(im), sx = S.getContext('2d');
  PDIR.forEach((dir, r) => PCOL.forEach((geste, f) => {
    if (S.fait.has(r * 7 + f) || (cr !== undefined && (r !== cr || f !== cf))) return; S.fait.add(r * 7 + f);
    const c = mkCanvas(24, 32), x = c.getContext('2d'), { t, b } = o.M[r], HY = 26, n = b - 4 - t, cote = dir === 'left' || dir === 'right';
    const boit = geste === 'boire', lit = geste === 'lire', mange = geste === 'manger', parle = geste === 'parler', table = geste === 'table';
    const buste = () => x.drawImage(im, 16, r * 32 + t, 16, n, 4, HY - n, 16, n), tasse = (R, X, Y) => { R(X, Y, 3, 3, '#f4ecd8'); R(X, Y, 3, 1, '#8a5a38'); }, livre = (R, X, Y) => { R(X, Y, 7, 4, '#8f3a34'); R(X + 1, Y, 5, 3, '#f4ecd8'); R(X + 3, Y, 1, 3, '#b8a888'); };
    if (cote) { // dessiné vers la droite, retourné pour la gauche
      x.save(); if (dir === 'left') { x.translate(24, 0); x.scale(-1, 1); }
      poCerne(24, 32, R => { R(10, 25, 6, 3, o.pan2); R(14, 27, 2, 3, o.pan2); R(14, 30, 4, 1, o.ch); }, x, 0, 0);
      x.restore(); buste(); x.save(); if (dir === 'left') { x.translate(24, 0); x.scale(-1, 1); }
      poCerne(24, 32, R => { R(9, 25, 8, 3, o.pan); R(9, 27, 6, 1, o.pan2); R(15, 27, 2, 3, o.pan); R(15, 30, 4, 1, o.ch); }, x, 0, 0);
      poCerne(24, 32, R => {
        if (boit || mange) { R(11, 22, 4, 2, o.man); R(15, 20, 2, 3, o.man); R(16, 18, 2, 2, o.peau); if (boit) tasse(R, 17, 17); else R(17, 17, 3, 2, '#d8a058'); }
        else if (lit) { R(11, 22, 4, 2, o.man); R(15, 22, 2, 2, o.peau); R(17, 19, 2, 5, '#8f3a34'); R(16, 19, 1, 4, '#f4ecd8'); }
        else if (parle) { R(11, 22, 4, 2, o.man); R(15, 20, 2, 2, o.man); R(16, 18, 2, 2, o.peau); }
        else if (table) { R(11, 22, 5, 2, o.man); R(16, 22, 2, 2, o.peau); tasse(R, 19, 20); }
        else { R(11, 22, 2, 2, o.man); R(12, 23, 3, 2, o.man); R(15, 24, 2, 1, o.peau); }
      }, x, 0, 0); x.restore();
    } else if (dir === 'down') {
      buste(); if (geste === 'clin') for (const [X, Y] of o.yeux) { x.fillStyle = o.yeux.some(q => q[0] === X && q[1] === Y + 1) ? o.peau : INK; x.fillRect(4 + X, HY - n + Y - t, 1, 1); }
      poCerne(24, 32, R => { R(7, 25, 4, 3, o.pan); R(13, 25, 4, 3, o.pan); R(8, 28, 3, 2, o.pan2); R(13, 28, 3, 2, o.pan2); R(7, 30, 4, 1, o.ch); R(13, 30, 4, 1, o.ch); }, x, 0, 0);
      poCerne(24, 32, R => {
        if (lit) { R(6, 22, 2, 2, o.man); R(16, 22, 2, 2, o.man); livre(R, 8, 21); R(7, 23, 2, 1, o.peau); R(15, 23, 2, 1, o.peau); return; }
        if (boit || mange) { R(6, 22, 2, 3, o.man); R(6, 25, 2, 1, o.peau); R(15, 21, 2, 2, o.man); R(13, 21, 2, 2, o.peau); if (boit) tasse(R, 11, 20); else R(10, 20, 4, 2, '#d8a058'); return; }
        if (parle) { R(6, 22, 2, 3, o.man); R(6, 25, 2, 1, o.peau); R(17, 20, 2, 3, o.man); R(18, 18, 2, 2, o.peau); return; }
        R(6, 22, 2, 2, o.man); R(16, 22, 2, 2, o.man); R(7, 24, 2, 1, o.peau); R(15, 24, 2, 1, o.peau); if (table) tasse(R, 11, 22);
      }, x, 0, 0);
    } else {
      poCerne(24, 32, R => { R(8, 26, 3, 4, o.pan2); R(13, 26, 3, 4, o.pan2); R(7, 30, 4, 1, o.ch); R(13, 30, 4, 1, o.ch); }, x, 0, 0);
      const haut = boit || mange || parle; poCerne(24, 32, R => { R(5, 21, 2, 3, o.man2); R(17, haut ? 19 : 21, 2, 3, o.man2); R(5, 20, 2, 1, o.peau); if (haut) R(17, 17, 2, 2, o.peau); else R(17, 20, 2, 1, o.peau); if (boit) tasse(R, 19, 16); }, x, 0, 0);
      buste(); poCerne(24, 32, R => { R(8, 25, 8, 2, o.pan); }, x, 0, 0);
    }
    sx.drawImage(c, f * 24, r * 32);
  }));
  return S;
}

// ---------- places : bancs, chaises, tabourets, bord des fontaines, banc d'attente des boutiques. [x, y, direction, table x, table y, genre]
function poSieges(m) {
  if (m.poS) return m.poS; const S = m.poS = new Map(), libre = (x, y) => WALK.includes(m.rows?.[y]?.[x] || 'T') && !m.block?.has(x + ',' + y), L = m.all || m.objs || [], id = m.act || '';
  if (m.inside && !m.seats?.length && /^vi_/.test(id) && (NPCS[id] || []).length) { // boutique sans siège : un banc contre le mur du fond
    const w = m.rows[0].length, pris = (x, y) => !libre(x, y) || m.objs.some(o => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)) || NPCS[id].some(n => Math.abs(n.x - x) < 2 && n.y === y);
    for (let x = w - 3; x > 1; x--) if (!pris(x, 2) && !pris(x + 1, 2)) { m.objs.push({ k: 'vo_banc', x, y: 2, w: 2, h: 1, deco: 1 }); (m.seats ||= []).push([x, 2, 'down'], [x + 1, 2, 'down']); m.gc = null; break; }
  }
  for (const s of m.seats || []) S.set(s[0] + ',' + s[1], s);
  for (const o of L) {
    if (/^vo_banc/.test(o.k)) for (const i of [0, 1]) { const y = o.y + (o.h || 1) - 1; if (libre(o.x + i, y) && !S.has(o.x + i + ',' + y)) S.set(o.x + i + ',' + y, [o.x + i, y, 'down']); }
    if (/^fontaine/.test(o.k) && o.w > 3) for (const x of [o.x + 1, o.x + o.w - 2]) if (libre(x, o.y + o.h)) S.set(x + ',' + (o.y + o.h), [x, o.y + o.h, 'down', 0, 0, 'rebord']);
  }
  return S;
}
{ const m = MAPS.maison; if (!m.block.has('8,8')) { m.objs.push({ k: 'd_chair_right', x: 8, y: 8, w: 1, h: 1, deco: 1 }); (m.seats ||= []).push([8, 8, 'right', 9, 8]); m.gc = null; } }
const poSiege = (m, x, y) => poSieges(m).get(x + ',' + y);
// une place tenue par un autre joueur n'est pas libre
const poPris = (x, y) => !!poSiege(map(), x, y) && Object.values(net.others).some(o => o.map === netMap() && Math.round(o.px / 16) === x && Math.round(o.py / 16) === y);
// sur le bord d'une fontaine, la touche d'action s'adresse toujours à la fontaine
const _interactPo = interact; interact = (...a) => { if (!P.moving && poSiege(map(), P.x, P.y)?.[5] === 'rebord' && !npcAt(P.x + DIRS[P.dir][0], P.y + DIRS[P.dir][1])) P.dir = 'up'; return _interactPo(...a); };

const q3 = (h, t) => (h + Math.floor(t / 900)) % 4 === 0;
// le siège dessiné sous cette place, et si la table d'en face est déjà servie
function poMeuble(m, s) { if (s.mb !== undefined) return s.mb; const L = m.all || m.objs || [], y = s[1]; s.mis = s.length >= 5 && L.some(o => o.deco === 2 && o.x === s[3] && o.y === s[4]); return s.mb = L.find(o => /chair|stool|banc/.test(o.k) && s[0] >= o.x && s[0] < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)) || null; }
function poGeste(e, s, sid) {
  const h = [...sid].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0, t = tick + h % 997, table = s.length >= 5 && s[5] !== 'rebord', dit = net.bubbles[e.name] || (typeof NPCB !== 'undefined' && NPCB[e.n0]), clin = t % 190 < 7;
  if ((dit && Date.now() < dit.until) || e.bu?.until > Date.now()) return (t >> 4) % 3 ? 'parler' : table ? 'table' : 'repos';
  if (table && s.mis) return clin ? 'clin' : q3(h, t) ? 'lire' : 'repos'; // la table est déjà servie : pas de deuxième tasse
  if (e.dr) return t % 260 < 55 ? 'boire' : 'table';
  if (!e.npc) return clin ? 'clin' : 'repos';
  const q = (h + Math.floor(t / 900)) % 4; if (table) { if (q === 0) return 'lire'; if (q === 1) return t % 210 < 60 && (t >> 3) % 2 ? 'manger' : 'table'; return t % 260 < 50 ? 'boire' : 'table'; }
  return q === 0 ? 'lire' : clin ? 'clin' : 'repos';
}
// rend vrai si le personnage a été dessiné assis ; on s'assoit après un court arrêt, et on se relève dès le premier pas
function poDessine(e, x, y, T, m) {
  const sid = e.me ? '@me' : e.n0 || e.name || e.skin, K = PO.k[sid] ||= { k: 0, n: 0, d: 0 }; if (K.x === e.x && K.y === e.y) K.n++; else { if (Math.abs(K.x - e.x) + Math.abs(K.y - e.y) > 16 || K.vus !== m) K.k = K.d = 0; K.vus = m; K.x = e.x; K.y = e.y; K.n = 0; }
  const s = K.n > 7 && e.x % 16 === 0 && e.y % 16 === 0 ? poSiege(m, e.x / 16, e.y / 16) : null;
  const pris = s && e.npc && ((P.x === s[0] && P.y === s[1] && !P.hide && !e.me) || Object.values(net.others).some(o => o.map === netMap() && Math.round(o.px) === e.x && Math.round(o.py) === e.y)); // place prise par un joueur : l'habitant attend debout devant
  K.d += ((pris ? 1 : 0) - K.d) * .15; if (K.d > .02) { y += Math.round(13 * K.d) * Z; e.dir = 'up'; }
  K.k += ((s && !pris ? 1 : 0) - K.k) * .2; if (K.k < .02) K.k = 0;
  if (!s || pris || K.k < .3) return K.d > .02 ? y : null;
  const f = PCOL.indexOf(poGeste(e, s, sid)), S = poAssis(e.skin, PDIR.indexOf(s[2]), f); if (!S) return null;
  const saut = K.k < .9 ? -Math.round(Math.sin(K.k * 3.1) * 2) : 0, h = hsh(e.x, e.y) % 90, souffle = K.k > .9 && Math.sin((tick + h) / 32) > .45 ? 1 : 0, dy = (s[5] === 'rebord' ? -7 : 0) + saut, r = PDIR.indexOf(s[2]) * 32, X = x - 4 * Z, Y = y - T + dy * Z;
  const mb = poMeuble(m, s), ch = mb && OBJ[mb.k], bout = (sx, sy, w, h, X2, Y2) => blit(g, ch[0], ch[1] + sx, ch[2] + sy, w, h, X2, Y2, Z);
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x + T / 2, y + T * .92 + dy * Z, T * .46, T * .13, 0, 0, 7); g.fill();
  if (ch && /chair_down/.test(mb.k)) bout(0, 0, 16, 16, x, y - 6 * Z); // dossier derrière la tête
  g.drawImage(S, f * 24, r + 25, 24, 7, X, Y + 25 * Z, 24 * Z, 7 * Z); g.drawImage(S, f * 24, r, 24, 25, X, Y + souffle * Math.max(1, Math.round(Z / 2)), 24 * Z, 25 * Z);
  // le dossier et les pieds passent devant : on voit sur quoi la personne est assise
  if (ch) { if (/chair_right/.test(mb.k)) bout(0, 0, 7, 16, x - 4 * Z, y - Z); else if (/chair_left/.test(mb.k)) bout(9, 0, 7, 16, x + 13 * Z, y - Z); else if (/stool/.test(mb.k)) bout(0, 4, 16, 12, x, y + 3 * Z); }
  return true;
}
// le joueur se tourne vers sa table, ou dos au banc, une fois posé
const _storyTickPo = storyTick; storyTick = () => {
  _storyTickPo(); if (mode !== 'world' || !save?.team?.length || lock || P.moving || P.path?.length || VELO.on && veloOn()) return;
  const s = (PO.k['@me']?.n || 0) > 7 && poSiege(map(), P.x, P.y), c = s ? s[0] + ',' + s[1] : ''; if (c !== PO.ou) { PO.ou = c; if (s) { P.dir = s[2]; if (save.map !== 'cafe') sfx('menu.ogg', .15); netSend(true); } }
};

// ---------- vélo : cases de 40 x 40, 4 directions x 8 temps de pédalage, plus l'arrêt pied au sol
function poVelo(skin, velo) {
  const im = IMG['walk/' + skin], key = 'velo/' + skin + '/' + velo; if (!im?.width) return null; if (IMG[key]) return IMG[key];
  const o = poMesure(im), c = COS[velo]?.[3] || COS.b1[3], S = mkCanvas(360, 160), sx = S.getContext('2d');
  PDIR.forEach((dir, r) => { for (let f = 0; f < 9; f++) {
    const C = mkCanvas(40, 40), x = C.getContext('2d'), { t, b } = o.M[r], stop = f === 8, a = stop ? -.6 : f / 8 * 6.283, n = b - 4 - t, bob = !stop && f % 4 === 1 ? 1 : 0;
    if (dir === 'left' || dir === 'right') { // sol à la ligne 38, roues de rayon 5
      const L = dir === 'left', mir = fn => { x.save(); if (L) { x.translate(40, 0); x.scale(-1, 1); } fn(); x.restore(); }, hx = 15, hy = 28 + bob, px = Math.cos(a) * 2.5, py = Math.sin(a) * 2.5, bx = 19, by = 33;
      const R0 = (X, Y, w, h, q) => { x.fillStyle = q; x.fillRect(Math.round(X), Math.round(Y), w, h); };
      const jambe = (PX, PY, q) => R => { const gx = (hx + PX) / 2 + 3, gy = (hy + PY) / 2 - 1; poLigne(R, hx, hy - 1, gx, gy, q, 3); poLigne(R, gx, gy, PX - 1, PY - 1, q); R(PX - 1, PY + 1, 4, 1, o.ch); };
      mir(() => {
        poCerne(40, 40, jambe(bx - px, by - py, o.pan2), x, 0, 0);
        for (const X of [10, 29]) { for (let i = 0; i < 32; i++) R0(X + Math.cos(i / 32 * 6.283) * 5, 33 + Math.sin(i / 32 * 6.283) * 5, 1, 1, INK); for (let i = 0; i < 24; i++) R0(X + Math.cos(i / 24 * 6.283) * 4, 33 + Math.sin(i / 24 * 6.283) * 4, 1, 1, '#8c88a0'); for (let i = 0; i < 2; i++) { const q = a + i * 1.571; poLigne(R0, X - Math.cos(q) * 3, 33 - Math.sin(q) * 3, X + Math.cos(q) * 3, 33 + Math.sin(q) * 3, '#c8ccd8', 1); } R0(X, 33, 1, 1, '#f4cf62'); }
        poCerne(40, 40, R => { poLigne(R, 10, 33, 19, 33, c[0], 1); poLigne(R, 10, 33, 14, 29, c[1], 1); poLigne(R, 14, 29, 18, 33, c[1]); poLigne(R, 15, 29, 26, 28, c[1]); poLigne(R, 19, 33, 26, 28, c[1]); poLigne(R, 29, 33, 26, 25, c[2], 1); R(25, 24, 4, 1, '#4a4452'); R(28, 25, 1, 2, '#4a4452'); R(12, 27, 6, 1, '#5a3a30'); R(27, 27, 2, 2, '#fff0bc'); R(18, 32, 3, 3, '#c8ccd8'); }, x, 0, 0);
      });
      // buste penché : chaque rangée avance un peu plus que celle du dessous
      for (let i = 0; i < n; i++) { const k = Math.min(4, Math.round((n - 1 - i) * .55)); x.drawImage(im, 16, r * 32 + t + i, 16, 1, (L ? 40 - hx - 9 - k : hx - 7 + k), hy - n + i + 1, 16, 1); }
      mir(() => { if (stop) poCerne(40, 40, R => { poLigne(R, hx, hy - 1, hx + 4, 32, o.pan, 3); R(hx + 4, 33, 3, 4, o.pan); R(hx + 4, 37, 4, 1, o.ch); }, x, 0, 0); else poCerne(40, 40, jambe(bx + px, by + py, o.pan), x, 0, 0);
        poCerne(40, 40, R => { poLigne(R, hx + 3, hy - 4, 23, 24 + bob, o.man); R(25, 23, 2, 2, o.peau); }, x, 0, 0); });
    } else {
      const dos = dir === 'up', hy = 29 + bob, p = Math.round(Math.sin(a) * 2), k = f % 4;
      const roue = Y => { poCerne(40, 40, R => { R(18, Y, 4, 37 - Y, '#5c5668'); for (let i = k; i < 37 - Y; i += 4) R(19, Y + i, 2, 2, '#b8b4c8'); }, x, 0, 0); };
      const jambes = () => poCerne(40, 40, R => { for (const s of [-1, 1]) { const q = s * p, X = s < 0 ? 14 : 23; if (stop && s > 0) { R(23, 28, 3, 5, o.pan); R(25, 32, 3, 5, o.pan2); R(25, 37, 4, 1, o.ch); } else { R(X, 28 + q, 3, 4, o.pan); R(X + (s < 0 ? 1 : 0), 31 + q, 2, 3, o.pan2); R(X - (s < 0 ? 1 : 0), 34 + q, 4, 1, o.ch); } } }, x, 0, 0);
      const corps = () => x.drawImage(im, 16, r * 32 + t, 16, n, 12, hy - n, 16, n), guidon = Y => poCerne(40, 40, R => { R(12, Y, 16, 1, '#4a4452'); R(10, Y, 2, 2, '#3a2a2c'); R(28, Y, 2, 2, '#3a2a2c'); }, x, 0, 0);
      if (dos) { guidon(23); poCerne(40, 40, R => { R(12, 22, 2, 3, o.man2); R(26, 22, 2, 3, o.man2); R(11, 22, 2, 2, o.peau); R(27, 22, 2, 2, o.peau); }, x, 0, 0); roue(30); jambes(); corps(); poCerne(40, 40, R => { R(16, 28 + bob, 8, 1, o.pan); R(17, 30, 6, 1, '#5a3a30'); R(18, 31, 4, 1, c[1]); R(19, 32, 2, 1, '#e84838'); }, x, 0, 0); }
      else { corps(); jambes(); roue(30); poCerne(40, 40, R => { R(19, 26, 2, 5, c[1]); R(18, 30, 1, 4, c[2]); R(21, 30, 1, 4, c[0]); }, x, 0, 0); guidon(26); poCerne(40, 40, R => { R(12, 24, 2, 2, o.man); R(26, 24, 2, 2, o.man); R(11, 25, 2, 2, o.peau); R(27, 25, 2, 2, o.peau); R(19, 25, 2, 2, '#fff0bc'); }, x, 0, 0); }
    }
    sx.drawImage(C, f * 40, r * 40);
  } });
  return IMG[key] = S;
}
const veloSeul = veloDraw; // le vélo sans personne dessus, pour monter et descendre (gestes.js)
veloDraw = function (e, x, y, T) {
  const sid = 'v' + (e.me ? '@me' : e.name || 'essai'), K = PO.k[sid] ||= { n: 0, deb: tick }, S = poVelo(e.skin, e.velo); if (!S) return;
  if (tick - (K.vu ?? -99) > 12) { K.deb = tick; K.vd = 0; } K.vu = tick;
  const va = K.x !== e.x || K.y !== e.y; if (va) { K.n = 0; K.x = e.x; K.y = e.y; } else K.n++; // à l'arrêt : un pied se pose
  if (K.dir !== e.dir) { if (K.dir) { K.vd = tick; K.vs = (PDIR.indexOf(e.dir) > PDIR.indexOf(K.dir)) ? 1 : -1; } K.dir = e.dir; }
  const r = PDIR.indexOf(e.dir), dist = Math.abs(e.x) + Math.abs(e.y), q = Math.floor((e.x + e.y) / 4), f = K.n > 7 ? 8 : (((e.dir === 'left' || e.dir === 'up' ? -q : q) % 8) + 8) % 8, d = tick - K.deb, saut = d < 14 ? Math.round(Math.sin(d / 14 * 3.1) * 5) : 0, X = x - 12 * Z, Y = y - 22 * Z - saut * Z, cote = r === 1 || r === 2;
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x + T / 2, y + T * .97, T * (cote ? .85 : .36), T * .12, 0, 0, 7); g.fill();
  const pen = tick - (K.vd || -99) < 12 && K.vd ? K.vs : 0; // virage : le haut du corps penche, les roues restent au sol
  if (pen) for (const [h0, h1, k] of [[0, 14, 2], [14, 26, 1], [26, 40, 0]]) g.drawImage(S, f * 40, r * 40 + h0, 40, h1 - h0, X + pen * k * Z, Y + h0 * Z, 40 * Z, (h1 - h0) * Z); else g.drawImage(S, f * 40, r * 40, 40, 40, X, Y, 40 * Z, 40 * Z);
  if (va && sid !== 'vessai' && f !== K.f && f % 2 === 0) { const s = { left: [14, 0], right: [-2, 0], up: [7, 2], down: [7, -4] }[e.dir]; PO.pous.push({ x: e.x + s[0], y: e.y + 13 + s[1], t: tick, p: inDeuil() || solFond(e.x, e.y) > .5 }); if (PO.pous.length > 40) PO.pous.shift(); } K.f = f;
  if (sid !== 'vessai') for (const p of PO.pous) { const a = tick - p.t; if (a < 0 || a > 22 || p.vu === tick) continue; p.vu = tick; g.fillStyle = p.p ? `rgba(170,214,232,${.7 - a / 36})` : `rgba(226,208,170,${.6 - a / 40})`; for (const s of [-1, 0, 1]) g.fillRect(Math.round((p.x + s * (1 + a / 5)) * Z - cam.x), Math.round((p.y - (p.p ? Math.sin(a / 22 * 3.1) * 4 : a / 6) - (s ? 0 : 1)) * Z - cam.y), a < 12 ? 2 * Z : Z, p.p ? Z : a < 12 ? 2 * Z : Z); }
};
// joueur assis au bord de cette fontaine : son nom et lui passent avant le panneau
const poRebord = o => /^fontaine/.test(o.k) && [[P.x, P.y, save?.map], ...Object.values(net.others).map(q => [Math.round(q.px / 16), Math.round(q.py / 16), q.map === netMap() ? save?.map : ''])].some(([x, y, c]) => c === save?.map && y === o.y + o.h && poSiege(map(), x, y));

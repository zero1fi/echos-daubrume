// Échos d'Aubrume : les portes. Le battant s'ouvre, on passe le seuil, la lumière sort ; en sortant, l'inverse.
// Une maison a une porte animée quand son dessin a sa place ici : [x dans la case, hauteur sous le seuil, largeur, hauteur], en pixels du jeu.
const PORTEG = { cabin1: [1, 3, 14, 12], cabin2: [1, 3, 14, 12], cabin_epicerie: [3, 2, 10, 16], cabin_veillee: [3, 2, 10, 16] };
const VJOUR = { valombre: '255,214,150', ondee: '150,186,220', sylve: '150,236,196', azur: '206,228,255', feste: '236,170,220', bourg: '255,238,196' };
const PORTE = { va: null, k: {}, a: null };
// les bâtiments des villes ont leur porte dans le plan (pte : case de gauche, largeur) ; ceux qui n'ouvrent pas gardent leur porte peinte
const porteGeo = o => o.pte ? (/^(vi_|v_cafe)/.test(o.act || '') ? [o.pte[0] * 16 + 3, 2, o.pte[1] * 16 - 6, 16, o.pte[1] > 1] : null) : PORTEG[o.k] && o.door ? [o.door[0] * 16 + PORTEG[o.k][0], ...PORTEG[o.k].slice(1)] : null;
const porteLa = (x, y, m = map()) => (m.all || m.objs || []).find(o => o.door && porteGeo(o) && o.x + o.door[0] === x && o.y + o.door[1] === y);
const porteCle = o => o.x + ',' + o.y;
function portesEnts(l) {
  for (const o of map().objs) {
    const q = o.door && porteGeo(o); if (!q) continue; if (PORTE.a?.o === o || PORTE.toit?.o === o) toitOuvre(o, l);
    l.push({ y: (o.y + o.h - 1) * 16 + .2, fn: () => {
      const [dx, dy, w, h, deux] = q, X = o.x * 16 + dx, Y = (o.y + o.h) * 16 - dy - h; if ((X + 32) * Z < cam.x || (X - 32) * Z > cam.x + cv.width || (Y + 48) * Z < cam.y || (Y - 16) * Z > cam.y + cv.height) return;
      const vise = hover && hover[0] === o.x + o.door[0] && hover[1] === o.y + o.door[1] && !lock ? .2 : 0, k = Math.max(vise, PORTE.k[porteCle(o)] || 0), R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round((X + x) * Z - cam.x), Math.round((Y + y) * Z - cam.y), Math.round(a * Z), Math.round(b * Z)); };
      if (h < 14) { R(0, 0, w, h, '#e9ad58'); R(0, 0, w, 3, '#ffdf9a'); R(2, h - 5, w - 4, 5, '#b8743a'); } // les vieilles maisons n'ont qu'un creux gris : la pièce éclairée derrière
      if (o.pte) { R(0, 0, w, h, '#f2b860'); R(0, 0, w, 5, '#ffdf9a'); R(1, h - 7, w - 2, 7, '#c9823e'); }
      const W = deux ? w / 2 : w, b = Math.max(2, Math.round(W * (1 - k * .84))), s = k > .3 ? ['#3a2418', '#5a3a26', '#6e4a30'] : ['#3a2418', '#6f4628', '#8d5d38']; // le battant tourne sur le gond de gauche
      R(0, 0, b, h, s[1]); for (let i = 3; i < b - 1; i += 4) R(i, 0, 1, h, s[0]); R(0, 0, b, 1, s[2]); R(0, Math.round(h * .28), b, 1, s[0]); R(0, Math.round(h * .74), b, 1, s[0]); R(b - 1, 0, 1, h, s[0]); if (b > 5) R(b - 4, Math.round(h * .52), 2, 2, '#f4cf62');
      if (deux) { const e = w - b; R(e, 0, b, h, s[1]); for (let i = 3; i < b - 1; i += 4) R(w - i - 1, 0, 1, h, s[0]); R(e, 0, b, 1, s[2]); R(e, Math.round(h * .28), b, 1, s[0]); R(e, Math.round(h * .74), b, 1, s[0]); R(e, 0, 1, h, s[0]); if (b > 5) R(e + 2, Math.round(h * .52), 2, 2, '#f4cf62'); }
      if (k > .05) for (let i = 0; i < 4; i++) R((deux ? b * .5 : b * .5) - i * 1.5, h + dy - 1 + i * 3, w - b * (deux ? 1 : .5) + i * 3, 3, `rgba(255,214,130,${(.34 - i * .075) * k})`); // la lumière tombe sur le seuil
    } });
  }
}

// ---------- le toit s'ouvre : la façade s'efface de haut en bas et montre la vraie pièce, calée sur la porte, gens compris
const TOIT = { k: '', c: null };
const toitPiece = a => a === 'home' ? 'maison' : /cafe$/.test(a) ? 'cafe' : a;
function toitPeint(o) {
  const id = toitPiece(o.act), k = save.map + porteCle(o); if (TOIT.k === k) return TOIT.c; TOIT.k = k; TOIT.c = null; const m = MAPS[id], s = OBJ[o.k]; if (!m?.inside || !s) return null;
  const W = o.w * 16, H = s[4], c = mkCanvas(W, H), x = c.getContext('2d'), sol = groundCache(m, 0), dx = (o.pte ? o.pte[0] + o.pte[1] - 1 : o.door[0]) * 16 - m.rows[m.h - 1].lastIndexOf('.') * 16, dy = H - m.h * 16; x.imageSmoothingEnabled = false;
  x.drawImage(sol, dx - (sol.width - m.w * 16) / 2, dy - (sol.height - m.h * 16) / 2);
  const L = m.objs.map(b => ({ y: b.deco === 1 ? b.y * 16 - 400 : (b.y + b.h - 1) * 16 + (b.deco ? 1 : 0), b })).concat((NPCS[id] || []).map(n => ({ y: (n.py ?? n.y * 16), n }))).sort((a, b) => a.y - b.y);
  for (const { b, n } of L) if (b) { const q = OBJ[b.k]; if (q) blit(x, q[0], q[1], q[2], q[3], q[4], b.x * 16 + (b.w * 16 - q[3]) / 2 + dx, (b.y + b.h) * 16 - q[4] - (b.deco === 2 ? 4 : 0) + dy, 1); } else drawChar(x, n.skin, n.dir || 'down', 1, (n.px ?? n.x * 16) + dx, (n.py ?? n.y * 16) - 16 + dy, 1);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ffe2b8'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-in'; const im = sheetFor(s[0]); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -1]]) x.drawImage(im, s[1], s[2], s[3], s[4], (W - s[3]) / 2 + a, b, s[3], s[4]); // les murs de la façade restent autour
  return TOIT.c = c;
}
function toitOuvre(o, l) {
  const a = PORTE.a, t = a && tick - a.t, q = !a || a.o !== o ? 0 : a.n === 'entre' ? clamp((t - 5) / 15, 0, 1) : a.n === 'sort' ? clamp(1 - t / 22, 0, 1) : 0; if (q <= 0 || CALM.matches) return;
  const c = toitPeint(o); if (!c) return; const X = o.x * 16, Y = (o.y + o.h) * 16 - c.height, n = Math.round(c.height * q);
  l.push({ y: (o.y + o.h - 1) * 16 + .1, fn: () => { const x = Math.round(X * Z - cam.x), y = Math.round(Y * Z - cam.y); g.drawImage(c, 0, 0, c.width, n, x, y, c.width * Z, n * Z); if (q < 1) for (let i = 0; i < c.width; i += 2) { const d = hsh(i, o.x) % 9; g.drawImage(c, i, n, 2, d, x + i * Z, y + n * Z, 2 * Z, d * Z); } } });
}

// entrer : devant la porte d'un lieu où l'on va vraiment, la suite attend que le seuil soit passé
const _interactPorte = interact; interact = (...a) => {
  const [dx, dy] = DIRS[P.dir], o = !lock && porteLa(P.x + dx, P.y + dy); PORTE.va = o && P.dir === 'up' && /^(home|cafe|v_cafe|vi_)/.test(o.act || '') && !INTRO.on && !FF.on ? o : null;
  const l = lock, r = _interactPorte(...a); if (lock <= l) PORTE.va = null; else Promise.resolve(r).finally(() => { if (PORTE.va === o) PORTE.va = null; }); return r;
};
const porteAnim = (n, o, d) => new Promise(r => { PORTE.a?.fin(); PORTE.a = { n, o, d, t: tick, fin: r }; setTimeout(r, d * 17 + 400); });
const _fadeP = fade; fade = async fn => {
  const o = PORTE.va, de = save?.map; PORTE.va = null; if (window.FAST) return _fadeP(fn);
  if (o && !CALM.matches) { CAM.porte = [o.x + o.door[0], o.y + o.door[1]]; await porteAnim('entre', o, 26); }
  await _fadeP(async () => {
    if (o && !/^(home|vi_guilde|vi_[a-z]+\d)/.test(o.act)) son('clochette');
    await fn(); porteFin(); TOIT.k = ''; CAM.porte = null; if (o) PORTE.k[porteCle(o)] = 0; if (!save || save.map === de || CALM.matches || P.hide) return;
    const s = P.dir === 'down' && porteLa(P.x, P.y - 1); if (s) porteAnim('sort', s, 34); else if (map().inside && P.dir === 'up' && P.y >= map().h - 3) porteAnim('arrive', null, 14);
    porteTick();
  });
};
function porteFin() { const a = PORTE.a; PORTE.a = null; P.dy = 0; P.al = 1; P.pas = 0; a?.fin(); }
function porteTick() {
  const a = PORTE.a; if (!a) return; const t = tick - a.t, k = clamp(t / a.d, 0, 1), c = a.o && porteCle(a.o);
  if (P.moving) { if (c && a.n === 'sort') PORTE.k[c] = 0; return porteFin(); }
  if (a.n === 'entre') { PORTE.k[c] = Math.min(1, t / 9); const q = clamp((t - 9) / 17, 0, 1); P.pas = q > 0; P.dy = -Math.round(q * 11); P.al = q < .55 ? 1 : Math.max(0, 1 - Math.floor((q - .55) / .45 * 4) / 4); if (k >= 1) { PORTE.a = null; a.fin(); } } // reste sur le seuil jusqu'au noir
  else if (a.n === 'sort') { const q = clamp(t / 16, 0, 1); PORTE.k[c] = t < 22 ? 1 : 1 - (t - 22) / 12; P.pas = q < 1; P.dy = -Math.round((1 - q) * 11); P.al = Math.min(1, Math.ceil(q * 5) / 4); if (k >= 1) { PORTE.k[c] = 0; porteFin(); } }
  else { P.pas = k < 1; P.dy = Math.round((1 - k) * 12); if (k >= 1) porteFin(); }
}
// sur le seuil, l'Écho qui suit se décale pour ne pas cacher la porte
let compEcart = 0; const _mobPorte = drawMob; drawMob = (o, l, T) => {
  if (o !== COMP) return _mobPorte(o, l, T); compEcart += ((PORTE.a && PORTE.a.n !== 'arrive' ? 1 : 0) - compEcart) * .14; if (compEcart < .02) return _mobPorte(o, l, T);
  g.save(); g.translate(-Math.round(compEcart * 20) * Z, 0); try { _mobPorte(o, l, T); } finally { g.restore(); }
};
const _storyTickPorte = storyTick; storyTick = () => { _storyTickPorte(); porteTick(); };
// le jour du dehors entre par la porte, à la couleur de la ville
for (const [id, m] of [['maison', MAPS.maison], ...Object.entries(VINT)]) (m.lum ||= []).push([m.rows[m.h - 1].lastIndexOf('.'), m.h - .4, 3, VJOUR[m.ville] || VJOUR.bourg]);

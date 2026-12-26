// Échos d'Aubrume : les portes. Le battant s'ouvre, on passe le seuil, la lumière sort ; en sortant, l'inverse.
// Une maison a une porte animée quand son dessin a sa place ici : [x dans la case, hauteur sous le seuil, largeur, hauteur], en pixels du jeu.
const PORTEG = { cabin1: [1, 3, 14, 12], cabin2: [1, 3, 14, 12], cabin_epicerie: [3, 2, 10, 16], cabin_veillee: [3, 2, 10, 16] };
const PORTE = { va: null, k: {}, a: null };
const porteLa = (x, y, m = map()) => (m.objs || []).find(o => o.door && PORTEG[o.k] && o.x + o.door[0] === x && o.y + o.door[1] === y);
const porteCle = o => o.x + ',' + o.y;
function portesEnts(l) {
  for (const o of map().objs) {
    const q = o.door && PORTEG[o.k]; if (!q) continue;
    l.push({ y: (o.y + o.h - 1) * 16 + .2, fn: () => {
      const [dx, dy, w, h] = q, X = (o.x + o.door[0]) * 16 + dx, Y = (o.y + o.h) * 16 - dy - h; if ((X + 32) * Z < cam.x || (X - 32) * Z > cam.x + cv.width || (Y + 48) * Z < cam.y || (Y - 16) * Z > cam.y + cv.height) return;
      const vise = hover && hover[0] === o.x + o.door[0] && hover[1] === o.y + o.door[1] && !lock ? .2 : 0, k = Math.max(vise, PORTE.k[porteCle(o)] || 0), R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round((X + x) * Z - cam.x), Math.round((Y + y) * Z - cam.y), Math.round(a * Z), Math.round(b * Z)); };
      if (h < 14) { R(0, 0, w, h, '#e9ad58'); R(0, 0, w, 3, '#ffdf9a'); R(2, h - 5, w - 4, 5, '#b8743a'); } // les vieilles maisons n'ont qu'un creux gris : la pièce éclairée derrière
      const b = Math.max(2, Math.round(w * (1 - k * .84))), s = k > .3 ? ['#3a2418', '#5a3a26', '#6e4a30'] : ['#3a2418', '#6f4628', '#8d5d38']; // le battant tourne sur le gond de gauche
      R(0, 0, b, h, s[1]); for (let i = 3; i < b - 1; i += 4) R(i, 0, 1, h, s[0]); R(0, 0, b, 1, s[2]); R(0, Math.round(h * .28), b, 1, s[0]); R(0, Math.round(h * .74), b, 1, s[0]); R(b - 1, 0, 1, h, s[0]); if (b > 5) R(b - 4, Math.round(h * .52), 2, 2, '#f4cf62');
      if (k > .05) for (let i = 0; i < 4; i++) R(b * .5 - i * 1.5, h + dy - 1 + i * 3, w - b * .5 + i * 3, 3, `rgba(255,214,130,${(.34 - i * .075) * k})`); // la lumière tombe sur le seuil
    } });
  }
}
for (const id of ['bourg', 'nuit']) { const m = MAPS[id], e = m.ents; m.ents = (l, T) => { e?.(l, T); portesEnts(l); }; }

// entrer : devant la porte d'un lieu où l'on va vraiment, la suite attend que le seuil soit passé
const _interactPorte = interact; interact = (...a) => {
  const [dx, dy] = DIRS[P.dir], o = !lock && porteLa(P.x + dx, P.y + dy); PORTE.va = o && P.dir === 'up' && /^(home|cafe|vi_)/.test(o.act || '') && !INTRO.on && !FF.on ? o : null;
  const l = lock, r = _interactPorte(...a); if (lock <= l) PORTE.va = null; return r;
};
const porteAnim = (n, o, d) => new Promise(r => { PORTE.a?.fin(); PORTE.a = { n, o, d, t: tick, fin: r }; setTimeout(r, d * 17 + 400); });
const _fadeP = fade; fade = async fn => {
  const o = PORTE.va, de = save?.map; PORTE.va = null; if (window.FAST) return _fadeP(fn);
  if (o && !CALM.matches) { CAM.porte = [o.x + o.door[0], o.y + o.door[1]]; await porteAnim('entre', o, 26); }
  await _fadeP(async () => {
    await fn(); porteFin(); CAM.porte = null; if (o) PORTE.k[porteCle(o)] = 0; if (!save || save.map === de || CALM.matches || P.hide) return;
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
const _storyTickPorte = storyTick; storyTick = () => { _storyTickPorte(); porteTick(); };
// le jour entre par la porte des pièces du village
for (const [id, x] of [['maison', 6], ['vi_epicerie', 6], ['vi_veillee', 8]]) (MAPS[id].lum ||= []).push([x, MAPS[id].h - .4, 3, '255,238,196']);

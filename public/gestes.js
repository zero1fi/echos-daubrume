// Échos d'Aubrume : petits mouvements du corps. Cheveux longs et écharpes en retard sur la marche, monter et descendre du vélo.
const CHEVEUX = /^(heroine|florist|sage)/;
const _charGe = ATMO.char; ATMO.char = (e, x, y, k) => {
  const im = IMG['walk/' + e.skin], v = e.me && VELO.an; if (v && !VELO.on && tick - v < 16) { const q = (tick - v) / 16; g.save(); g.globalAlpha = 1 - q; g.translate((VELO.ax * Z - cam.x) - x, 0); veloSeul({ ...e, x: VELO.ax, velo: VELO.quoi, skin: '-' }, x, y + 16 * Z, 16 * Z); g.restore(); y -= Math.round(Math.sin(q * 3.14) * 6 * Z); }
  _charGe(e, x, y, k); if (!im?.width || CALM.matches || !LVQ() || (e.dir !== 'left' && e.dir !== 'right')) return;
  const mv = e.f !== 1 || (e.me && P.moving), vent = Math.abs(ATMO.wind || 0) > .62; if (!mv && !vent) return; const d = e.dir === 'left' ? 1 : -1, r = ROW[e.dir] * 32, on = Math.sin(tick / (mv ? 5 : 11) + (e.x + e.y) % 7) > -.2 ? 1 : 0; if (!on) return;
  if (CHEVEUX.test(e.skin)) g.drawImage(im, e.f * 16 + (d > 0 ? 10 : 1), r + 18, 5, 5, x + ((d > 0 ? 10 : 1) + d) * k, y + 18 * k, 5 * k, 5 * k); // la mèche de derrière, un pixel en retard
  const ec = COS[/\+.*?(e\d+)/.exec(e.skin)?.[1]]?.[3]; if (ec) { const X = d > 0 ? 14 : 0, h = 21 + (tick >> 3) % 2; for (let i = 0; i < 3; i++) { g.fillStyle = i === 2 ? INK : ec[1]; g.fillRect(x + (X + i * d) * k, y + (h - (i >> 1)) * k, k, 2 * k); } } // le bout de l'écharpe
};
// vélo : on saute en selle, la monture arrive dessous ; en descendant, elle reste un instant derrière
const _veloGe = veloDraw; veloDraw = function (e, x, y, T) {
  const t = tick - (VELO.an || -99); if (!e.me || t >= 16 || !VELO.on) return _veloGe(e, x, y, T); const q = t / 16;
  if (q < .6) { g.save(); g.globalAlpha = Math.min(1, q * 2.4); veloSeul({ ...e, skin: '-' }, x, y, T); g.restore(); return drawChar(g, e.skin, e.dir, 1, x, y - T - Math.round((Math.sin(q / .6 * 2.2) * 7 + q * 2) * Z), Z); }
  const K = PO.k['v@me']; if (K) { K.vu = tick; K.deb = tick - 20; } g.save(); g.translate(0, Math.round(Math.sin((q - .6) / .4 * 3.14) * 1.4 * Z)); _veloGe(e, x, y, T); g.restore();
};
const _basculeGe = veloBascule; veloBascule = function () { const a = !!VELO.on, r = _basculeGe(); if (a !== !!VELO.on && !CALM.matches) { VELO.an = tick; VELO.ax = P.x * 16 + (P.tx - P.x) * P.prog; VELO.quoi = cosDe('b'); } return r; };

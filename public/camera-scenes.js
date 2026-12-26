// Échos d'Aubrume : la caméra des combats, des captures et des évolutions, les points de vue des villes, la pluie et l'eau qui bouge.
// En combat, seule l'image des Échos bouge : barres de vie, messages et boutons sont à part et ne tremblent jamais.
const BCAM = { x: .5, y: .5, z: 1, vx: 0, vy: 0, vz: 0, t: 0, b: null, tk: 0, css: '', plan: '', coup: null, amp: 0, ph: 0, pht: -999, lache: -999 };
const BCFOE = [.73, .4], BCME = [.26, .7]; // où se tiennent les deux Échos, en part de l'image
// le plan voulu : [nom, x, y, zoom, temps]. Le premier vrai gagne
function bcPlan() {
  if (E) { const k = clamp((tick - E.t0) / 190, 0, 1); return ['evolution', .5, .46, E.done ? 1.12 : 1 + k * k * .5, E.done ? .3 : .2]; }
  if (!B?.me || !B.foe) return ['', .5, .5, 1, .3];
  const t = tick - B.t0, a = B.anim, vers = (c, k) => [.5 + (c[0] - .5) * k, .5 + (c[1] - .5) * k];
  if (B.lant) { const n = B.lantDone ? 1.42 : 1.2 + Math.min(3, BCAM.sec || 0) * .06; return ['capture', ...vers(BCFOE, 1), n, .26]; }
  if (a.throw && tick - a.throw < 34) return ['lancer', ...vers(BCFOE, .5), 1.08, .22];
  if (a.faint && tick - a.faint.t < 46) return ['ko', ...vers(a.faint.side === 'foe' ? BCFOE : BCME, .9), 1.16, .24];
  if (B.boss && t < 108) return t < 26 ? ['gardien', .5, .5, 1, .01] : ['gardien', ...vers(BCFOE, 1), 1.34, .3];
  if (tick - BCAM.pht < 60) return ['colere', ...vers(BCFOE, .9), 1.22, .2];
  if (a.lunge && tick - a.lunge.t < 26) return ['attaque', ...vers(a.lunge.side === 'me' ? BCFOE : BCME, .6), 1.07, .13];
  if (B.charged && !B.hideFoe) return ['charge', ...vers(BCFOE, .6), 1.1, .7]; // la grosse attaque annoncée : l'image se resserre sur le gardien
  return ['', .5, .5, 1, .3];
}
function bcAvance() {
  const now = performance.now(), dt = Math.min(.06, (now - (BCAM.t || now)) / 1000), el = bg.canvas; BCAM.t = now;
  if (BCAM.b !== (B || E)) { BCAM.b = B || E; Object.assign(BCAM, { x: .5, y: .5, z: 1, vx: 0, vy: 0, vz: 0, coup: null, amp: 0, ph: 0, pht: -999, sec: 0, shk: 0 }); }
  if (B) {
    const a = B.anim, ph = (B.ph75 ? 1 : 0) + (B.phase2 ? 1 : 0) + (B.ph25 ? 1 : 0); if (ph > BCAM.ph) { BCAM.pht = tick; BCAM.amp = 3; BCAM.st = tick; } BCAM.ph = ph;
    if (!B.lant) BCAM.sec = 0; else if (a.shake && a.shake !== BCAM.shk) { BCAM.shk = a.shake; BCAM.sec = (BCAM.sec || 0) + 1; }
    if (a.hit && a.hit !== BCAM.coup) { // la secousse suit la force du coup, pas le type d'attaque
      BCAM.coup = a.hit; BCAM.st = tick; const n = B.nums?.at(-1), D = a.hit.side === 'foe' ? B.foe : B.me, f = n ? (parseInt(String(n.txt).replace(/\D/g, '')) || 0) / Math.max(1, stat(D, 'hp')) : 0; BCAM.amp = n?.col === '#ffd75a' ? 4 : f > .35 ? 3 : B.boss ? 2 : f > .15 ? 1.5 : 0;
    }
  }
  let [n, x, y, z, t] = bcPlan(); if (camFixe()) { n = ''; x = y = .5; z = 1; } BCAM.plan = n;
  if (camFixe()) Object.assign(BCAM, { x, y, z, vx: 0, vy: 0, vz: 0 }); else { [BCAM.x, BCAM.vx] = camRessort(BCAM.x, BCAM.vx, x, t, dt); [BCAM.y, BCAM.vy] = camRessort(BCAM.y, BCAM.vy, y, t, dt); [BCAM.z, BCAM.vz] = camRessort(BCAM.z, BCAM.vz, z, t, dt); }
  const h = tick - (BCAM.st ?? -99), s = h < 14 && !SECOU.matches ? BCAM.amp * SECOU.f * (1 - h / 14) : 0, Zb = Math.max(1, BCAM.z), L = clamp(BCAM.x - .5 / Zb, 0, 1 - 1 / Zb), T = clamp(BCAM.y - .5 / Zb, 0, 1 - 1 / Zb);
  const css = Zb < 1.003 && s < .3 ? '' : `translate(${(Math.sin(h * 2.4) * s).toFixed(1)}px,${(Math.cos(h * 3.1) * s * .6).toFixed(1)}px) scale(${Zb.toFixed(4)}) translate(${(-L * 100).toFixed(3)}%,${(-T * 100).toFixed(3)}%)`;
  BCAM.css = css; if (!css) return; // recadrage dans la toile elle-même, en pixels nets
  const W = el.width, H = el.height, z1 = Math.max(Zb, s >= .3 ? 1.014 : 1), w = W / z1, h1 = H / z1, X = clamp(BCAM.x * W - w / 2 + Math.sin(h * 2.4) * s, 0, W - w), Y = clamp(BCAM.y * H - h1 / 2 + Math.cos(h * 3.1) * s * .6, 0, H - h1);
  bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalAlpha = 1; bg.globalCompositeOperation = 'copy'; bg.imageSmoothingEnabled = false; bg.drawImage(el, X, Y, w, h1, 0, 0, W, H); bg.restore();
}
// un coup éclaire la cible à la couleur de son type ; une grosse attaque annoncée assombrit tout sauf le gardien
let bcNoir = 0; const bcRvb = h => /^#[0-9a-f]{6}/i.test(h || '') ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join() : '255,236,190';
function bcLumiere() {
  if (!B?.me || !B.foe || E) return void (bcNoir = 0); const c = bg, a = B.anim.hit, h = a ? tick - a.t : 99; bcNoir += ((B.charged && !B.hideFoe ? 1 : 0) - bcNoir) * .06;
  c.save(); c.imageSmoothingEnabled = true;
  if (bcNoir > .03) { const q = c.createRadialGradient(560, 120, 70, 560, 120, 420); q.addColorStop(0, 'rgba(10,8,24,0)'); q.addColorStop(1, `rgba(10,8,24,${(.5 * bcNoir).toFixed(3)})`); c.fillStyle = q; c.fillRect(0, 0, 768, 324); }
  if (h < 22 && !FLASHS.matches && LVQ()) { const f = a.side === 'foe', r = 150 + h * 5; c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - h / 22) * .24; c.drawImage(glowC(bcRvb(ECTON[a.type]?.[1])), (f ? 560 : 200) - r, (f ? 120 : 220) - r, r * 2, r * 2); }
  c.restore();
}
const _drawBattleBC = drawBattle; drawBattle = function () { _drawBattleBC(); bcAvance(); };
const _battleFxBC = battleFx; battleFx = c => { bcLumiere(); _battleFxBC(c); }; // sous les chiffres de dégâts, qui restent lisibles
// l'image du combat s'ouvre comme une paupière, une seule fois par combat
const _openBattleBC = openBattle; openBattle = function () {
  const neuf = !battleOpen(); _openBattleBC(); if (!neuf || CALM.matches) return; const s = $('#battle .scene'); s.classList.remove('ouvre'); void s.offsetWidth; s.classList.add('ouvre'); setTimeout(() => s.classList.remove('ouvre'), 520);
};

// ---------- points de vue : on s'arrête devant un beau lieu, la caméra recule d'un cran et le prend dans l'image
const VUES = ['La Grande Fontaine', 'Le Phare', 'Observatoire', 'La Grande Souche', 'Source chaude', 'Fontaine de givre', 'Fontaine aux lampions', 'La Scène'];
function vueIci() {
  if (lock && CAM.etat === 'vue' && !P.moving && !battleOpen()) return CAM.vue; // sac ou carte ouverts depuis un point de vue : l'image reste où elle est
  if (mode !== 'world' || battleOpen() || P.moving || CAM.arret < 55 || lock || map().inside || SET.zoom === false || camFixe() || CAM.z0 < 3) return null; const m = map();
  m.vues ||= (m.all || m.objs || []).filter(o => VUES.includes(o.label) || (/^fontaine/.test(o.k) && o.w > 3) || o.act === 'v_roue');
  return m.vues.find(o => P.x >= o.x - 3 && P.x < o.x + o.w + 3 && P.y >= o.y - 2 && P.y < o.y + o.h + 4) || null;
}
CAMETATS.splice(CAMETATS.findIndex(e => e.n === 'velo'), 0, { n: 'vue', vu: () => !!(CAM.vue = camLibre() && vueIci()), t: .55, dz: 1.3, z: () => Math.max(2, CAM.z0 - Math.max(1, camCran(.25))),
  but: (px, py) => { const o = CAM.vue, X = (o.x + o.w / 2) * 16, Y = (o.y + o.h / 2) * 16; return [px + clamp((X - px) * .5, -56, 56), py + clamp((Y - py) * .5, -48, 32)]; } });

// ---------- pluie : elle forcit et se calme, et les gens dehors ouvrent un parapluie
const averse = () => .82 + Math.sin(tick / 610) * .13 + Math.sin(tick / 173) * .05;
const _rainBC = rainDraw; rainDraw = amt => _rainBC(amt * averse());
const PLUIC = [['#b8473a', '#e0705a', '#7a2c2a'], ['#3f6f8f', '#6fa6c0', '#274a63'], ['#4f7a4a', '#82ad70', '#31502f'], ['#8a5a8f', '#b98abb', '#583a60'], ['#c08a3c', '#e6bd6c', '#7d5626']], PLUIT = [];
function pluieToile(i) {
  if (PLUIT[i]) return PLUIT[i]; const c = document.createElement('canvas'), x = c.getContext('2d'), [a, b, d] = PLUIC[i]; c.width = 20; c.height = 20; const R = (k, X, Y, w, h) => { x.fillStyle = k; x.fillRect(X, Y, w, h); };
  R('#1c1428', 9, 0, 2, 20); R('#c89a62', 10, 9, 1, 10); // manche
  [[7, 6], [4, 12], [2, 16], [1, 18], [0, 20], [0, 20]].forEach(([X, w], j) => { R('#1c1428', X, j + 1, w, 1); R(a, X + 1, j + 1, w - 2, 1); R(b, X + 2, j + 1, Math.max(1, w * .34 | 0), 1); R(d, X + w - 2 - (w * .2 | 0), j + 1, w * .2 | 0, 1); });
  for (let X = 0; X < 20; X += 5) { R('#1c1428', X, 7, 5, 1); R(a, X + 1, 7, 3, 1); } return PLUIT[i] = c;
}
function pluieEnts(l) {
  const m = map(); if (ATMO.rain < .3 || !ATMO.B) return; const T = 20 * Z;
  for (const n of npcs()) {
    if (n.dedans || n.mon || !n.skin || n.id === 'papa') continue; const px = n.px ?? n.x * 16, py = n.py ?? n.y * 16, X = Math.round(px * Z - cam.x), Y = Math.round(py * Z - cam.y); if (X < -T || Y < -T * 2 || X > cv.width || Y > cv.height + T) continue;
    const h = hsh(n.x0 ?? [...String(n.name || n.id || n.skin)].reduce((a, c) => a + c.charCodeAt(0), 0), 7) % 100; if (h > 62 || poSiege(m, n.x, n.y)) continue; // quelques-uns aiment la pluie
    l.push({ y: py + .3, fn: () => g.drawImage(pluieToile(h % 5), X - 2 * Z, Y - 21 * Z - (n.pas && tick >> 3 & 1 ? Z : 0), T, T) });
  }
}
// ---------- eau des villes : des reflets glissent dans le sens du courant ; rien sur la glace
const COURANT = { v_ondee: [.1, .5], v_sylve: [.6, .5], v_valombre: [.25, .35], v_feste: [.3, .35] };
function eauEnts(l) {
  const m = map(), q = LVQ(), F = COURANT[save.map] || (m.eauP ? [.25, .3] : null); if (!F || m.gel) return;
  l.push({ y: -9e4, fn: () => {
    const x0 = Math.floor(cam.x / 16 / Z), y0 = Math.floor(cam.y / 16 / Z), x1 = x0 + Math.ceil(cv.width / 16 / Z) + 1, y1 = y0 + Math.ceil(cv.height / 16 / Z) + 1; g.fillStyle = ATMO.B?.moon ? '#a8c8ff' : '#e4f6ff';
    for (let y = Math.max(0, y0); y <= y1 && y < m.h; y++) { const r = m.rows[y]; for (let x = Math.max(0, x0); x <= x1 && x < m.w; x++) {
      if (r[x] !== '~') continue; const h = hsh(x, y); if (!q && h % 2) continue; const L = 170 + h % 120, k = ((tick + h) % L) / L, a = Math.sin(k * Math.PI); if (a < .1) continue;
      const w = 3 + h % 5, X = x * 16 + (h >> 3) % 8 + k * 14 * F[0], Y = y * 16 + 2 + (h >> 6) % 11 + k * 8 * F[1] * F[1]; if (r[Math.floor((X + w) / 16)] !== '~' || m.rows[Math.floor(Y / 16)]?.[x] !== '~') continue;
      g.globalAlpha = a * .34; g.fillRect(Math.round(X * Z - cam.x), Math.round(Y * Z - cam.y), w * Z, Z); if (h % 3 === 0) g.fillRect(Math.round((X + 2) * Z - cam.x), Math.round((Y + 2) * Z - cam.y), (w >> 1) * Z, Z);
    } } g.globalAlpha = 1;
  } });
}
// ---------- la carte s'ouvre sur le joueur puis recule pour montrer tout le lieu
const _bigMapBC = openBigMap; openBigMap = function (...a) { const r = _bigMapBC(...a); if (!SET.calme && CM.niv?.[1]) { CM.z = CM.niv[1]; CM.cx = P.x + .5; CM.cy = P.y + .5; cmBorne(); } return r; };

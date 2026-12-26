// Échos d'Aubrume : la caméra. Un état à la fois, choisi par ordre d'importance, et un retour toujours au même endroit.
// La position est gardée en pixels du monde. Le zoom au repos est toujours un nombre entier de pixels par pixel dessiné, donc jamais flou :
// entre deux crans, la toile est agrandie par le navigateur le temps du mouvement. Le HUD et les fenêtres sont à part, ils ne bougent pas.
const CAM = { x: 0, y: 0, vx: 0, vy: 0, fx: 0, fy: 0, ax: 0, ay: 0, z0: Z, zr: Z, ze: Z, zt: Z, za: Z, zd: 0, zn: 1, etat: '', map: '', npc: null, fort: 0, porte: null, voile: 0, route: 0, arret: 0, elan: 0, souris: null, neuf: 1 };
const CAMVIT = { douce: 1.5, normale: 1, vive: .6 };
const camFixe = () => CALM.matches || SET.camera === 'fixe';
// la Tour garde son cadrage centré tant que le prototype n'est pas validé ailleurs
const camLibre = () => !(DG && save.map === 'donjon') && save.map !== 'halte' && !INTRO.on && !FF.on && !Q.play;
const camCran = r => CAM.z0 < 4 ? 0 : Math.max(1, Math.round(CAM.z0 * r));
// petite pièce : le plus grand cran entier qui la montre en entier
function camPiece(m) { let z = CAM.z0; while (z + 1 <= CAM.z0 * 1.34 && (m.w + 1) * 16 * (z + 1) < cv.width * .82 && (m.h + 1) * 16 * (z + 1) < cv.height) z++; return z; }

// états, du plus fort au plus faible. vu : est-ce le bon ? z : zoom voulu, t : temps pour s'y poser, dz : durée du zoom, but : point regardé
const CAMETATS = [
  { n: 'scene', vu: () => !!CS.cam },
  { n: 'porte', vu: () => !!CAM.porte, t: .2, dz: .42, z: m => (m.inside ? camPiece(m) : CAM.z0) + camCran(.2), but: () => [CAM.porte[0] * 16 + 8, CAM.porte[1] * 16 + 8] },
  { n: 'dialogue', vu: () => !!CAM.npc, t: .34, dz: .5, z: m => Math.max(m.inside ? camPiece(m) : 0, CAM.z0 + (SET.plans === false ? 0 : CAM.fort ? tick - CAM.fort > 70 ? Math.max(camCran(.2), CAM.z0 > 2 ? Math.round(CAM.z0 * .36) : 0) : camCran(.2) : camCran(.2))), dzf: 3.2,
    but: (px, py) => { const n = CAM.npc, k = CAM.fort ? .62 : .5, nx = (n.px ?? n.x * 16) + 8, ny = (n.py ?? n.y * 16) + 4; return [px + (nx - px) * k, py + (ny - py) * k + cv.height / CAM.zt * .11]; } }, // les deux au-dessus de la boîte de texte
  { n: 'tour', vu: () => !camLibre(), t: .1 },
  { n: 'velo', vu: () => CAM.elan > 26 && veloOn(), t: .2, dz: 1.1, av: 3.2, z: () => CAM.z0 - camCran(.2) },
  { n: 'course', vu: () => !!keys.run && CAM.route > 8 && !map().inside, t: .2, dz: 1.1, av: 2.1, z: () => CAM.elan > 60 && CAM.z0 > 5 ? CAM.z0 - 1 : CAM.z0 },
  { n: 'piece', vu: () => !!map().inside, t: .26, dz: .6, av: .6, z: camPiece },
  { n: 'exploration', vu: () => true, t: .22, dz: .9, av: 1.2 },
];
// ressort sans rebond : part doucement, arrive doucement, ne dépasse jamais
function camRessort(c, v, b, t, dt) { const o = 2 / t, x = o * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = c - b, q = (v + o * d) * dt; return [b + (d + q) * e, (v - o * q) * e]; }
// les bords : hors des murs d'une pièce il n'y a rien à voir ; dehors, assez de marge pour que le joueur ne passe pas sous le HUD
function camBorne(c, vue, taille, marge) { return taille + marge * 2 <= vue ? taille / 2 : clamp(c, vue / 2 - marge, taille - vue / 2 + marge); }

function camAvance() {
  const now = performance.now(), dt = Math.min(.06, (now - (CAM.t || now)) / 1000); CAM.t = now;
  if (cv.width !== CAM.w || cv.height !== CAM.h || Z !== CAM.zr) { cam.z0 = CAM.z0 = CAM.zr = CAM.ze = CAM.zt = CAM.za = Z; CAM.zd = 0; CAM.w = cv.width; CAM.h = cv.height; CAM.neuf = 1; } // fenêtre ou réglage changé
  if (!save?.team?.length || !MAPS[save.map]) return camZoom(CAM.z0, 0, dt);
  const m = map(), px = P.x * 16 + (P.tx - P.x) * P.prog + 8, py = P.y * 16 + (P.ty - P.y) * P.prog + 8 + (P.dy || 0) * .5;
  if (CAM.map !== save.map) { CAM.map = save.map; CAM.npc = null; CAM.neuf = 1; }
  if (CAM.npc && !lock) CAM.npc = null;
  // élan : depuis combien de temps on avance, et dans le même sens
  const n = Math.min(4, tick - (CAM.tk ?? tick)); CAM.tk = tick;
  if (P.moving) { CAM.arret = 0; CAM.route = CAM.dir === P.dir ? CAM.route + n : 0; CAM.elan = Math.min(120, CAM.elan + n); CAM.dir = P.dir; } else if ((CAM.arret += n) > 5) { CAM.route = 0; if (CAM.arret > 50) CAM.elan = 0; }
  const E = CAMETATS.find(e => e.vu()); if (E.n !== CAM.etat) { CAM.avant = CAM.etat; CAM.etat = E.n; }
  const fixe = camFixe(), vit = CAMVIT[SET.camera] || 1;
  if (E.n === 'scene') { CAM.x = CAM.fx = CS.cam[0] * 16 + 8; CAM.y = CAM.fy = CS.cam[1] * 16 + 8; CAM.vx = CAM.vy = CAM.ax = CAM.ay = 0; CAM.scene = 1; return camZoom(CAM.z0, 0, dt); }
  let z = E.z && !fixe && SET.zoom !== false ? E.z(m) : CAM.z0; z = Math.max(2, z);
  const zt = CAM.neuf || fixe ? 0 : E.n === 'dialogue' && CAM.fort && tick - CAM.fort > 70 ? E.dzf : (E.dz || .5) * vit;
  camZoom(z, zt, dt); if (CAM.neuf) CAM.scene = 0;
  // zone morte : un petit pas ne fait pas bouger l'image ; à l'arrêt, elle se recentre doucement
  const libre = E.av && !fixe, mort = libre && !m.inside ? 9 : 0; let dx = px - CAM.fx, dy = py - CAM.fy;
  if (Math.abs(dx) + Math.abs(dy) > 16 * 9) { CAM.neuf = 1; dx = dy = 0; CAM.fx = px; CAM.fy = py; }
  CAM.fx += Math.sign(dx) * Math.max(0, Math.abs(dx) - mort); CAM.fy += Math.sign(dy) * Math.max(0, Math.abs(dy) - mort);
  if (!P.moving && CAM.arret > 12 || !mort) { const k = mort ? 1 - Math.exp(-dt / .45) : 1; CAM.fx += (px - CAM.fx) * k; CAM.fy += (py - CAM.fy) * k; }
  // regard en avant, dans le sens de la marche, plus loin quand on va vite
  const D = DIRS[P.dir], a = libre && CAM.route > 14 ? E.av * 16 : 0, ka = 1 - Math.exp(-dt / (a ? .32 : .55)); CAM.ax += (D[0] * a - CAM.ax) * ka; CAM.ay += (D[1] * a * .7 - CAM.ay) * ka;
  let [bx, by] = E.but ? E.but(px, py) : [CAM.fx + CAM.ax, CAM.fy + CAM.ay];
  if (camLibre()) { const vw = cv.width / CAM.zt, vh = cv.height / CAM.zt, h = m.inside ? [48, 24] : [104, 56]; bx = camBorne(bx, vw, m.w * 16, h[0]); by = camBorne(by, vh, m.h * 16, h[1]); }
  if (CAM.neuf || (fixe && E.n !== 'dialogue') || Math.hypot(bx - CAM.x, by - CAM.y) > 16 * 14) { CAM.x = bx; CAM.y = by; CAM.vx = CAM.vy = 0; if (CAM.neuf) { CAM.ax = CAM.ay = 0; CAM.fx = px; CAM.fy = py; } CAM.neuf = 0; }
  else { const t = E.t * (camLibre() ? vit : 1); [CAM.x, CAM.vx] = camRessort(CAM.x, CAM.vx, bx, t, dt); [CAM.y, CAM.vy] = camRessort(CAM.y, CAM.vy, by, t, dt); }
  CAM.voile += ((E.n === 'dialogue' ? 1 : 0) - CAM.voile) * (1 - Math.exp(-dt / .25));
}
function camZoom(z, duree, dt) {
  if (z !== CAM.zt) { CAM.zt = z; CAM.za = CAM.ze; CAM.zd = duree; CAM.zn = duree ? 0 : 1; } else if (duree > CAM.zd * 2 && CAM.zn < 1 && CAM.zn === 0) CAM.zd = duree;
  if (CAM.zn < 1) { CAM.zn = Math.min(1, CAM.zn + dt / CAM.zd); const k = CAM.zn; CAM.ze = CAM.za + (CAM.zt - CAM.za) * k * k * (3 - 2 * k); } else CAM.ze = CAM.zt;
  Z = CAM.zr = Math.max(1, Math.floor(CAM.ze + 1e-6)); const s = CAM.ze / Z, t = s > 1.0005 ? `scale(${s.toFixed(4)})` : ''; if (t !== CAM.css) cv.style.transform = CAM.css = t;
}
// appelée par drawWorld à la place de l'ancien suivi
ATMO.cam = () => { if (!save.team.length) return; cam.x = Math.round(CAM.x * Z - cv.width / 2); cam.y = Math.round(CAM.y * Z - cv.height / 2); };
const _drawCam = draw; draw = function () {
  camAvance(); _drawCam();
  if (CAM.souris && hover && mode === 'world' && !lock) hover = screenToTile(CAM.souris); // l'image a pu glisser sous une souris immobile
};
cv.addEventListener('pointermove', e => { CAM.souris = { clientX: e.clientX, clientY: e.clientY }; });

// au comptoir, la personne qui sert n'est pas toujours pile en face : la plus proche, derrière le meuble
const camComptoir = (dx, dy) => npcs().filter(n => !n.vis && Math.abs(n.x - P.x) + Math.abs(n.y - P.y) < 5 && (n.x - P.x) * dx + (n.y - P.y) * dy > 0).sort((a, b) => Math.abs(a.x - P.x) + Math.abs(a.y - P.y) - Math.abs(b.x - P.x) - Math.abs(b.y - P.y))[0];
// à qui on parle : juste devant, ou de l'autre côté du comptoir
const _interactCam = interact; interact = (...a) => {
  const l = lock, r = _interactCam(...a);
  if (lock > l && camLibre()) { const [dx, dy] = DIRS[P.dir], n = npcAt(P.x + dx, P.y + dy) || (map().inside && npcAt(P.x + dx * 2, P.y + dy * 2)) || (map().inside && map().block.has((P.x + dx) + ',' + (P.y + dy)) && camComptoir(dx, dy)); if (n) { CAM.npc = n; let q = 0; try { q = n.quete?.(); } catch {} CAM.fort = q ? tick : 0; } }
  return r;
};
// le fond baisse un peu autour des deux qui parlent
let CAMVOILE = null;
const _storyDrawCam = storyDraw; storyDraw = () => {
  _storyDrawCam(); if (CAM.voile < .02 || !LVQ()) return;
  if (!CAMVOILE) { CAMVOILE = mkCanvas(96, 54); const x = CAMVOILE.getContext('2d'); x.translate(48, 21); x.scale(1, .6); const q = x.createRadialGradient(0, 0, 13, 0, 0, 58); q.addColorStop(0, 'rgba(8,16,26,0)'); q.addColorStop(.45, 'rgba(8,16,26,.3)'); q.addColorStop(1, 'rgba(8,16,26,.62)'); x.fillStyle = q; x.fillRect(-60, -60, 120, 160); }
  g.globalAlpha = CAM.voile; g.imageSmoothingEnabled = true; g.drawImage(CAMVOILE, 0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
};

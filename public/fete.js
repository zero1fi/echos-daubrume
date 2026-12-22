// Échos d'Aubrume : fausse fin de l'étage 50, jouable dans le moteur.
// Victoire, fête, générique, puis la fête se détraque. Village vide, maison, page d'Aldric, portail inversé.
// La partie est enregistrée à chaque étape (story.ffStep) : un rechargement reprend au même endroit.

const FF = { on: false, skip: false, replay: false, busy: 0, mal: 0, malTo: 0, crack: 0, gris: 0, smile: 0, head: 0, spots: [], cast: {}, conf: 0, dust: [], alpha: {}, bref: null, portal: 0, flyNext: 0, dms: [] };
const FF_SKIP = { skip: true };
const FFSEEN = 'echos_fin50_vue';
const ffSeen = () => !!(save?.story?.ffSeen || localStorage.getItem(FFSEEN));

// ---------- musiques : la fête tourne autour des quatre notes d'Aldric, le village vide n'en garde que des restes
Object.assign(ISCORE, {
  sacre: { bpm: 84, pad: .06, arp: .04, box: .1, bass: .06, ch: [[48, 55, 64], [43, 59, 62], [45, 60, 64], [41, 57, 60]], mel: [[72, 0, 76, 0, 79, 0, 76, 0], [74, 0, 0, 71, 74, 0, 0, 0], [69, 0, 72, 0, 76, 0, 74, 0], [77, 0, 76, 0, 72, 0, 0, 0]] },
  fete: { bpm: 126, pad: .025, arp: .05, box: .1, bass: .1, drum: 1, ch: [[48, 55, 64], [41, 57, 60], [43, 59, 62], [48, 55, 64]], mel: [[69, 72, 76, 74, 72, 0, 76, 0], [77, 0, 76, 72, 69, 0, 72, 0], [74, 0, 71, 74, 79, 0, 77, 0], [76, 72, 67, 72, 76, 0, 0, 0]] },
  vide: { bpm: 44, pad: .06, arp: 0, box: .07, ch: [[45, 60, 64], [38, 57, 65], [41, 57, 60], [40, 59, 64]], mel: [[69, 0, 0, 0, 0, 0, 0, 0], [72, 0, 0, 0, 0, 0, 0, 0], [0, 0, 76, 0, 0, 0, 0, 0], [74, 0, 0, 0, 0, 0, 0, 0]] },
});
const _musicFF = music; music = n => FF.on ? _musicFF(null) : _musicFF(n);

// ---------- pendant la scène : sauvegarde à part, pas de réseau, pas de fenêtres
const _storeFF = store; store = function () {
  if (!FF.on) return _storeFF();
  if (FF.replay || !save?.team?.length) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, map: 'bourg', x: 18, y: 8, dir: 'down', dun: null, snap: null, run: {} }));
};
const _netSendFF = netSend; netSend = function (f) { if (!FF.on) return _netSendFF(f); };
const _pressFF = press; press = function (k) {
  if (FF.on) { if (k.startsWith('w_') && k !== 'w_son') return; if (k === 'enter') k = 'a'; if (k === 'a' && FF.cred && !msg) FF.fast = 1; }
  return _pressFF(k);
};
const _openInfoFF = openInfo; openInfo = w => { if (!FF.on) return _openInfoFF(w); };
const _askDMFF = askDM; askDM = async d => { if (FF.on) { FF.dms.push(d); return; } return _askDMFF(d); };
const ffSpot = (x, y) => FF.spots.find(s => s.x === x && s.y === y);
const _dunAtFF = dunAt; dunAt = (x, y) => FF.on ? ffSpot(x, y) : _dunAtFF(x, y);
const _interactFF = interact; interact = () => {
  if (!FF.on) return _interactFF();
  if (!FF.free || FF.busy || msg || curMenu || performance.now() < FF.calm) return; // on ne parle que quand on a la main, une seule personne à la fois
  const at = d => { const x = P.x + DIRS[d][0], y = P.y + DIRS[d][1]; return npcAt(x, y) || ffSpot(x, y); };
  if (!at(P.dir)) { const d = Object.keys(DIRS).find(at); if (d) P.dir = d; }
  const t = at(P.dir); if (!t) return; const run = t.run || t.talk; if (!run) return;
  FF.busy = 1; lock = 1; P.path = P.goal = null; // pas de script() ici : le verrou appartient à free(), il ne peut plus se décaler
  (async () => { try { await run(t); } catch (e) { if (e !== FF_SKIP) console.error(e); } finally { FF.busy = 0; FF.calm = performance.now() + 700; if (FF.free) lock = 0; store(); updateHUD(true); } })(); // calm : la touche qui ferme le texte ne relance pas la même personne
};

// ---------- attentes : toutes coupées par « Passer »
const fw = async p => { const v = await Promise.race([p, FF.skipP]); if (FF.skip) throw FF_SKIP; return v; };
const fsay = (t, a) => fw(say(t, a));
const fsleep = ms => fw(sleep(ms));
async function ftw(n, set) { for (let i = 1; i <= n; i++) { if (FF.skip) throw FF_SKIP; set(i / n); await frame(); } }
async function fpan(x, y, n) { const [x0, y0] = CS.cam || [P.x, P.y]; await ftw(n, k => { const e = k * k * (3 - 2 * k); CS.cam = [x0 + (x - x0) * e, y0 + (y - y0) * e]; }); }
const fback = async n => { await fpan(P.x, P.y, n); CS.cam = null; };
const fmenu = (list, title) => fw(menu(list.map((l, i) => ({ label: l, value: i + 1, cls: 'center' })), { cols: list.length > 2 ? 1 : 2, title }));
// le joueur reprend la main. goal : s'il reste immobile longtemps, ses pas l'y mènent tout seuls. max : la suite arrive de toute façon.
async function free(hint, done, { goal, max } = {}) {
  lock = 0; FF.free = 1; FF.goal = goal || null; ihint(hint || ''); const t0 = performance.now(); let idle = t0, last = '', tries = 0;
  while (msg || curMenu || P.moving || FF.busy || !(done() || (max && performance.now() - t0 > max) || tries > 3)) {
    if (FF.skip) { FF.free = 0; lock = 1; throw FF_SKIP; }
    INTRO.hint?.classList.toggle('show', !!hint && !msg && !curMenu && !lock);
    const k = P.x + ',' + P.y, now = performance.now(); if (k !== last || msg || curMenu || lock) { last = k; idle = now; }
    if (goal && now - idle > 25000 && !P.path?.length) { idle = now; tries++; const [x, y] = goal; if (Math.abs(x - P.x) + Math.abs(y - P.y) === 1) { P.dir = dirTo(x - P.x, y - P.y); interact(); } else { P.path = findPath(x, y, true); P.goal = P.path ? goal : null; } }
    await frame();
  }
  FF.free = 0; lock = 1; FF.goal = null; ihint(''); P.path = P.goal = null; for (const k in pressed) pressed[k] = false;
}
const ffMark = n => { const st = STY(); st.ffStep = n; store(); };

// ---------- dessins : villageois (copies à part, pour pouvoir les effacer et figer leur sourire) et petits décors
const FFBASE = { ysolde: 'sage', lina: 'fisher', aubin: 'knight', maelle: 'heroine', lou: 'childactor', armand: 'monk' };
const FFMOUTH = { ysolde: 22, lina: 21, maelle: 21, lou: 25, armand: 23 };
function ffSheet(id, draw) { // planche 3 x 4 : la même image dans toutes les directions, trois poses
  const c = mkCanvas(48, 128), x = c.getContext('2d');
  for (let f = 0; f < 3; f++) for (let r = 0; r < 4; r++) { x.save(); x.translate(f * 16, r * 32); draw((px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); }, f); x.restore(); }
  IMG['walk/' + id] = c;
}
function ffSkins() {
  if (IMG['walk/ff_feu']) return;
  for (const [k, src] of Object.entries(FFBASE)) {
    const im = IMG['walk/' + src]; if (!im) continue; const n = mkCanvas(48, 128), s = mkCanvas(48, 128), a = n.getContext('2d'), b = s.getContext('2d');
    a.drawImage(im, 0, 0); b.drawImage(im, 0, 0); const m = FFMOUTH[k];
    if (m) for (let f = 0; f < 3; f++) { b.fillStyle = '#3a0c18'; b.fillRect(f * 16 + 5, m, 1, 1); b.fillRect(f * 16 + 10, m, 1, 1); b.fillRect(f * 16 + 6, m + 1, 4, 1); b.fillStyle = '#fff6ea'; b.fillRect(f * 16 + 6, m, 4, 1); }
    IMG['walk/ff_' + k] = n; IMG['walk/ff_' + k + '_s'] = s;
  }
  const flame = (R, f, c) => { const h = [[2, 5, 8, 11, 7, 4], [4, 8, 12, 9, 6, 3], [3, 6, 10, 12, 9, 5]][f]; h.forEach((v, i) => { R(2 + i * 2, 27 - v, 2, v, c[0]); if (v > 4) R(2 + i * 2, 27 - v + 3, 2, v - 3, c[1]); if (v > 7) R(2 + i * 2, 27 - v + 6, 2, v - 6, c[2]); }); R(1, 27, 14, 2, '#5a3520'); R(3, 29, 11, 2, '#3c2214'); R(1, 27, 2, 2, '#7d4a2a'); R(12, 29, 2, 2, '#7d4a2a'); };
  ffSheet('ff_feu', (R, f) => flame(R, f, ['#e8622c', '#f8a838', '#fff0a8']));
  ffSheet('ff_feu_v', (R, f) => flame(R, 0, ['#5a3a9a', '#8a6ad0', '#d8c8ff']));
  ffSheet('ff_cendre', R => { R(1, 27, 14, 2, '#2e2a34'); R(3, 29, 11, 2, '#1e1a24'); R(5, 26, 6, 1, '#4a4452'); });
  ffSheet('ff_table', (R, f) => { R(0, 20, 16, 5, '#f4ead2'); R(0, 25, 16, 2, '#cbb890'); R(1, 27, 2, 4, '#6a4424'); R(13, 27, 2, 4, '#6a4424'); R(2, 16, 5, 4, '#c8743c'); R(2, 15, 5, 1, '#fff0f4'); R(4, 13, 1, 2, '#f8d048'); R(9, 18, 4, 2, '#e8c070'); R(10, 16, 2, 2, '#d04858'); });
  ffSheet('ff_tasses', R => { R(0, 20, 16, 5, '#8a5c34'); R(0, 25, 16, 2, '#5e3c20'); R(1, 27, 2, 4, '#4a2c18'); R(13, 27, 2, 4, '#4a2c18'); R(3, 17, 3, 3, '#e8e0d0'); R(6, 18, 1, 1, '#e8e0d0'); R(10, 17, 3, 3, '#b8c8d8'); R(13, 18, 1, 1, '#b8c8d8'); R(10, 17, 3, 1, '#8a94a4'); });
  ffSheet('ff_lanterne', R => { R(7, 4, 2, 4, '#2a2230'); R(5, 8, 6, 1, '#4a4256'); R(4, 9, 8, 9, '#3a3346'); R(5, 10, 6, 7, '#565064'); R(6, 11, 2, 3, '#726a82'); R(5, 18, 6, 1, '#4a4256'); R(9, 12, 1, 4, '#2a2230'); });
}
const ffNpc = (id, name, skin, x, y, dir, talk) => Object.assign(actor(name, skin, x, y, dir), { id, talk, nolabel: !name });

const _drawCharFF = drawChar;
drawChar = function (ctx, skin, dir, f, x, y, s) {
  if (!FF.on || ctx !== g) return _drawCharFF(ctx, skin, dir, f, x, y, s);
  const al = FF.alpha[skin]; if (al !== undefined) { if (al <= 0) return; g.globalAlpha = al; }
  if (FF.head && skin === save.skin) { // il baisse la tête : le haut du sprite descend sur les épaules
    const im = IMG['walk/' + skin]; if (!im) return; const d = Math.round(FF.head * 2), cut = 22;
    g.drawImage(im, f * 16, ROW[dir] * 32 + cut, 16, 32 - cut, x, y + cut * s, 16 * s, (32 - cut) * s); g.drawImage(im, f * 16, ROW[dir] * 32, 16, cut, x, y + d * s, 16 * s, cut * s);
  } else _drawCharFF(ctx, skin, dir, f, x, y, s);
  if (al !== undefined) g.globalAlpha = 1;
};

// le ciel se fend : une fissure en gros pixels, avec ses branches, qui grandit depuis le haut
const FFCR = (() => { let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, out = []; const go = (x, y, dx, n, w, t) => { for (let i = 0; i < n; i++) { const x0 = x, y0 = y; x += dx * .012 + (R() - .5) * .03; y += .016 + R() * .012; out.push([x0, y0, w, t + i / 34, x, y]); if (w > 1 && R() < .2) go(x, y, (R() - .5) * 5, 5 + R() * 8, 1, t + i / 34); } }; go(.5, -.02, .2, 26, 3, 0); go(.24, -.02, .9, 17, 2, .15); go(.79, -.02, -.8, 19, 2, .25); return out; })();
function ffDraw() {
  if (!FF.on) return;
  const W = cv.width, H = cv.height, sx = x => x * Z - cam.x, sy = y => y * Z - cam.y;
  if (FF.bref) { const b = FF.bref, x = sx(b.x * 16 + 8), y = sy(b.y * 16 + 4); g.drawImage(halo('190,150,255', .5), x - 34 * Z, y - 34 * Z, 68 * Z, 68 * Z); }
  if (FF.mal > .02 && !FF.crack) { g.fillStyle = `rgba(64,26,84,${.3 * FF.mal})`; g.fillRect(0, 0, W, H); }
  if (FF.crack) {
    g.fillStyle = `rgba(70,20,120,${.34 * Math.min(1, FF.crack)})`; g.fillRect(0, 0, W, H);
    FF.ca = (FF.ca ?? 1) + ((FF.bref ? .3 : 1) - (FF.ca ?? 1)) * .03; g.globalAlpha = FF.ca; // la fissure s'estompe quand Brumâtre parle
    for (const pass of [0, 1]) for (const [x0, y0, w, t, x1, y1] of FFCR) if (t < FF.crack * 1.2) { // trait continu, en marches de pixels
      const A = Math.round(x0 * W / Z), C = Math.round(y0 * H / Z), n = Math.max(1, Math.round(y1 * H / Z) - C), dx = (Math.round(x1 * W / Z) - A) / n, q = Math.ceil(Math.abs(dx));
      g.fillStyle = pass ? '#f0e0ff' : `rgba(150,80,255,${.2 + Math.sin(tick / 12 + t * 9) * .06})`;
      for (let i = 0; i < n; i++) { const X = Math.round(A + dx * i - (dx < 0 ? q : 0)); pass ? g.fillRect(X * Z, (C + i) * Z, (w + q) * Z, Z) : g.fillRect((X - 3) * Z, (C + i) * Z, (w + q + 6) * Z, Z); }
    }
    g.globalAlpha = 1;
  }
  if (FF.gris) { g.fillStyle = `rgba(24,18,44,${.34 * FF.gris})`; g.fillRect(0, 0, W, H); if (save.map === 'fete') drawFx('rain', .5 * FF.gris); }
  for (let i = 0; i < FF.conf; i++) { const a = ((i * 7919) % 1000) / 1000, b = ((i * 104729) % 1000) / 1000, x = (a * W + Math.sin(tick / 30 + i) * 14 * Z) % W, y = (b * H + tick * (.8 + a) * Z * .5) % H; g.fillStyle = ['#f3c64a', '#ff6a7a', '#6fe3c1', '#9a8aff', '#fff6d0'][i % 5]; g.fillRect(x, y, (tick + i * 9) % 30 < 15 ? 2 * Z : Z, 2 * Z); }
  for (let i = FF.dust.length; i--;) { const d = FF.dust[i]; d.x += d.vx; d.y += d.vy; if (--d.l <= 0) { FF.dust.splice(i, 1); continue; } g.fillStyle = `rgba(${d.c},${Math.min(1, d.l / 40)})`; g.fillRect(Math.round(sx(d.x)), Math.round(sy(d.y)), d.s * Z, d.s * Z); }
  if (FF.portal) ffPortal(11.5 * 16, 14 * 16, FF.portal);
}
// le portail du Seuil : celui de la tour, la tête en bas
function ffPortal(px, py, k = 1) {
  const T = 16 * Z, x = px * Z - cam.x, y = py * Z - cam.y, b = .5 + Math.sin(tick / 22) * .12;
  g.globalAlpha = k; g.drawImage(halo('160,90,255', .6), x - T * 2.6 * (1 + b * .3), y - T * 3.3, T * 5.2 * (1 + b * .3), T * 5.2);
  g.save(); g.translate(x, y - T * .8); g.scale(1, -1); drawPortalPx(0, T * .8, T); g.restore(); g.globalAlpha = 1;
}
const _storyDrawFF = storyDraw; storyDraw = () => { _storyDrawFF(); ffDraw(); if (!FF.on && save?.map === 'tour' && inDeuil() && (save.ckpt || 0) === 50) { ffPortal(11.5 * 16, 14 * 16); if (P.y >= 13 && P.y < 16 && !P.hide) drawChar(g, save.skin, P.dir, P.moving ? [0, 1, 2, 1][Math.floor((P.step * 16 + P.prog) / 8) % 4] : 1, Math.round((P.x * 16 + (P.tx - P.x) * P.prog) * Z - cam.x), Math.round((P.y * 16 + (P.ty - P.y) * P.prog) * Z - cam.y) - 16 * Z, Z); } };

function ffPoof(x, y, n = 40, c = '170,120,255') { for (let i = 0; i < n; i++) FF.dust.push({ x: x * 16 + 2 + Math.random() * 12, y: y * 16 - 14 + Math.random() * 28, vx: (Math.random() - .5) * .35, vy: -.15 - Math.random() * .4, l: 60 + Math.random() * 90, s: Math.random() < .3 ? 2 : 1, c: Math.random() < .3 ? '230,210,255' : c }); }

// ---------- vie de la fête, puis son détraquement
function ffTick() {
  if (!FF.on) return;
  FF.mal += clamp(FF.malTo - FF.mal, -.004, .004);
  IM.slow = 1 - FF.mal * .5; IM.bend = 1 - FF.mal * .13; IM.warp = FF.mal;
  cv.style.filter = FF.mal > .02 || FF.gris ? `saturate(${(1 - Math.max(FF.mal * .7, FF.gris * .72)).toFixed(2)}) contrast(${(1 + FF.mal * .12).toFixed(2)})` : '';
  if (save.map === 'fete') for (const n of NPCS.fete || []) {
    if (n.id === 'feu') { n.f = FF.smile ? 0 : [0, 1, 2, 1][Math.floor(tick / 9) % 4]; continue; }
    if (!FFBASE[n.id] || n.walking) continue;
    if (FF.smile) { n.py = n.y * 16; n.f = 1; if (tick % 14 === 0) { const dx = P.x - n.x, dy = P.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down'; } } // ils tournent la tête en même temps
    else if (FF.dance && !msg) { const t = tick + n.x * 31; n.py = n.y * 16 - Math.abs(Math.sin(t / 11)) * 3; if (t % 64 === 0) n.dir = ['down', 'left', 'down', 'right'][Math.floor(t / 64) % 4]; } else n.py = n.y * 16;
  }
  if (FF.dance && tick % 34 === 0) for (const m of CS.mons) if (Math.random() < .6) hop(m);
  if (FF.flyNext && tick >= FF.flyNext && FXL.festOut < FXL.festFlies) { // les lucioles s'éteignent, une par une
    FXL.festOut++; FF.flyNext = tick + 60 + Math.random() * 50; an(1500 - FXL.festOut * 28, 0, .5, .05, 'sine', 420); introBlip('click');
  }
}
const _storyTickFF = storyTick; storyTick = () => { _storyTickFF(); ffTick(); };

// ---------- bouton « Passer » : seulement si la scène a déjà été vue une fois
function ffButton() {
  if (!FF.replay && !ffSeen()) return null;
  const b = Object.assign(document.createElement('button'), { id: 'iskip', type: 'button', className: 'btn', textContent: 'Passer' });
  b.onclick = () => { b.blur(); FF.skip = true; FF.skipRes(); if (msg) finishMsg(); }; document.body.append(b); return b;
}
// récompenses données une seule fois, dès que Brumâtre tombe
function ffReward() {
  const st = STY(); if (st.ffGift) return; st.ffGift = 1;
  save.coins = (save.coins || 0) + 1000; save.bag.super = (save.bag.super || 0) + 5; st.titre = "Sauveur d'Aubrume";
  save.home ||= {}; save.home.cles = (save.home.cles || 0) + 1; save.ckpt = Math.max(save.ckpt || 0, 50); if ((save.best || 0) < 50) { save.best = 50; netRecord(); }
}
const ffPage = () => { const st = STY(); if (!st.carnet50) { st.carnet50 = 1; save.bag.carnet_50 = 1; } };
Object.assign(ITEMS, { carnet_50: ['Page du carnet', "« J'ai passé quatre jours à une fête, au cinquantième. J'ai voulu compter les lucioles, il n'y en avait aucune. Ce n'est pas le haut. Je remets mes bottes. 51. » C'est l'écriture de ton père."] });
ITEM_ICON.carnet_50 = ITEM_ICON.page_aldric;

// ---------- les scènes
const FFCRED = ["Échos d'Aubrume", '', 'Une histoire de brume et de lucioles', '', "Dans le rôle du Sauveur", '@', '', 'Ysolde, Lina, Aubin', 'Maëlle, Armand, Lou', '', 'Échos et décors : Tuxemon (CC BY-SA)', 'Meubles : Pixemith (CC0)', 'Bruitages : Tuxemon, Kelvin Shadewing, wubitog', '', 'La brume ne reviendra plus', 'Tout le monde est heureux', '', "Merci d'avoir joué"];

async function ffTower() {
  const [bx, by] = [DG.stairs[0], DG.stairs[1] + 1]; CS.cam = [P.x, P.y]; cine(true);
  DG.mobs = []; sfx('shiney.ogg', .5); await fpan(bx, by, 70);
  await fsay('Brumâtre vacille et tombe à genoux. Sa brume s\'en va par petits morceaux, et chaque morceau devient une luciole.', 1600);
  for (let k = 0; k < 7; k++) { spawnFlies(bx, by, 36); tone(392 * (1 + k * .125), .6, 'sine', .035); await fsleep(260); }
  flash = tick; introMusic('sacre'); FXL.skyCol = '255,206,120'; await ftw(170, k => { FXL.sky = k; CS.cam = [bx, by - 2.5 * k * k]; });
  await fw(bigTitle("La brume s'est dissipée", 3000));
  await fsay('Le soleil entre par les fenêtres de la tour. Il te chauffe le visage, et en bas tu entends les cloches de Cendrebourg.');
  await fsleep(1200);
}

function ffVillage(empty) {
  const s = MAPS.bourg, said = {}, n50 = (id, name, x, y, dir, ok, rep) => ffNpc(id, name, 'ff_' + id, x, y, dir, async me => {
    if (FF.smile) return ffMalaise(me, ok, rep);
    if (said[id]) { FF.more = (FF.more || 0) + 1; FF.met = Object.keys(said).length + FF.more; return fsay(`${name} : Ne reste pas avec moi, va voir les autres ! Ils ont tous préparé quelque chose !`); } // reparler à la même personne fait aussi avancer la fête
    emote(me, 'heart', 1500); await fsay(`${name} : ${ok}`); said[id] = 1; FF.met = Object.keys(said).length + (FF.more || 0);
  });
  MAPS.fete = { ...s, name: 'Cendrebourg', objs: s.objs.filter(o => o.k !== 'farm' && o.k !== 'stone').map(o => ({ k: o.k, x: o.x, y: o.y })), warp: () => null, signs: {}, wild: null, gc: null };
  prepMap(MAPS.fete); FF.met = 0;
  if (empty) { NPCS.fete = [ffNpc('feu', '', 'ff_cendre', 13, 11, 'down', () => fsay('Il reste un cercle de cendres, tassées par la pluie. Personne n\'a fait de feu ici depuis des années.'))]; return; }
  NPCS.fete = [
    ffNpc('feu', '', 'ff_feu', 13, 11, 'down', async () => { if (FF.smile) return fsay("Tu approches la main du feu, puis tu la mets dedans. Les flammes passent entre tes doigts et tu ne sens rien."); sfx('hop.ogg', .3); spawnFlies(13, 11, 26, '255,170,80'); await fsay('Tu ajoutes une bûche. Les braises s\'envolent, et tout le monde applaudit comme si c\'était un feu d\'artifice.'); }),
    ffNpc('table', '', 'ff_table', 18, 11, 'down', async () => fsay(FF.smile ? "Le gâteau est entier. Tu en avais mangé une part tout à l'heure, et il y avait des miettes." : 'Il y a un gâteau au miel encore tiède. Tu en prends une part. Lou en est déjà à sa troisième.')),
    n50('ysolde', 'Ysolde', 13, 9, 'down', "Regarde le ciel, il est tout bleu ! J'ai mis ma belle robe et j'ai fait un gâteau. Tu restes manger, hein ?", null),
    n50('lina', 'Pêcheuse Lina', 10, 12, 'right', 'Les poissons sont revenus ! J\'en ai pris douze ce matin ! Je te pardonne pour la truite, va !', 'Ils sont tous remontés. Ils flottent sur le dos. J\'en ai pris douze. J\'en ai pris douze.'),
    n50('aubin', 'Veilleur Aubin', 16, 13, 'left', "J'ai fermé le registre, on n'en a plus besoin ! Vingt ans que je n'avais pas passé une soirée assis !", 'Je suis assis. Je ne me lève plus. Ton nom n\'est pas dans le registre. Aucun nom n\'est dans le registre.'),
    n50('maelle', 'Troqueuse Maëlle', 17, 10, 'left', "Ce soir, tout est gratuit ! Prends ce que tu veux sur le comptoir, c'est la maison qui offre !", 'Prends ce que tu veux. Tu as déjà payé. Tu as payé en entrant, tu ne te souviens pas ?'),
    n50('lou', 'Lou', 13, 14, 'up', 'C\'est toi le plus fort ! Moi je serai toi quand je serai grande ! Viens jouer avec moi !', 'Viens jouer avec moi. Pourquoi tu souris pas ? Nous, on sourit depuis ce matin. Ça fait un peu mal aux joues.'),
    n50('armand', 'Vieil Armand', 9, 10, 'right', "J'ai dansé trois danses, et mes genoux ne me font même pas mal ! Si ton père me voyait !", "Mes genoux ne me font pas mal. Je ne les sens pas. Je ne sens pas mes pieds non plus."),
  ];
}
const ffAt = id => NPCS.fete.find(n => n.id === id);
// ils redisent la même phrase, mot pour mot, puis une autre
async function ffMalaise(me, ok, rep) {
  if (me.id === 'ysolde') { await fsay(`Ysolde : ${ok}`); if (FF.mad < 3) return; FF.ysCall = 1; return; }
  const n = me.name, k = me.seen = (me.seen || 0) + 1;
  await fsay(`${n} : ${ok}`);
  if (k === 1) { FF.mad++; FF.malTo = Math.min(.75, .25 + FF.mad * .16); await fsay(`${n} : ${ok}`, 1100); an(196, 0, 1.6, .05, 'sine', 183); await fsay(`${n} : ${rep}`); }
  else { if (k < 4) FF.mad++; await fsay(`${n} : ${rep}`); await fsay(`${n} te sourit et continue de parler, mais sa bouche ne bouge plus.`); }
}

async function ffEnter(x, y, dir) {
  DG = null; save.dun = save.snap = null; save.run = {}; healAll(); CS.cam = null; FXL.sky = 0; cine(true); P.hide = false;
  place('fete', x, y, dir);
}
async function ffFeast() {
  await Promise.all(save.team.slice(0, 3).map(m => loadMon(m.id)));
  await fw(fade(async () => {
    ffVillage(); await ffEnter(18, 8, 'down');
    FXL.skyCol = '255,206,120'; FXL.sky = .55; CS.tint = ['#ffb860', .1]; FXL.lamps = [[8, 8], [16, 8], [8, 14], [18, 14]]; FXL.festFlies = 36; FXL.festOut = 0; FF.conf = Math.round(50 * GFX.part); FF.dance = 1;
    const at = [[11, 13], [15, 12], [12, 15]]; CS.mons = save.team.slice(0, 3).map((m, i) => ({ sp: m.id, x: at[i][0], y: at[i][1], fx: at[i][0], fy: at[i][1], t: 1.25, face: i === 1 ? 'left' : 'right', nolabel: true }));
    FF.spots = CS.mons.map(m => ({ x: m.x, y: m.y, run: async () => { hop(m); emote(m, 'heart', 1600); sfx('hop.ogg', .3); await fsay(`${SP[m.sp].name} saute partout et vole des morceaux de gâteau dans les assiettes.`, 900); } }));
    CS.cam = [14, 6]; introMusic('fete');
  }));
  await fpan(13.5, 11, 150); for (const n of NPCS.fete) if (FFBASE[n.id]) emote(n, 'heart', 1800); SND.rire && amb('rire');
  await fsay("Lou : Il arrive ! Il arrive ! Faites de la place, c'est le Sauveur !"); await fback(50);
  for (const m of [1, 2, 3]) await free(`Profite de la fête, parle aux villageois (${m - 1}/3) : ${iMove()}.`, () => FF.met >= m, { goal: [[16, 13], [10, 12], [13, 14]][m - 1], max: 60000 });
  // le discours
  const ys = ffAt('ysolde'); CS.cam = [P.x, P.y]; emote(ys, 'note', 1500); await fpan(13, 10, 60);
  await fsay(`Ysolde : Écoutez-moi tous ! On a perdu du monde dans cette tour. On a gardé des chaises vides à table pendant des années. Eh bien ${save.name} est monté jusqu'en haut, et c'est terminé !`);
  await fsay("Ysolde : On s'est mis d'accord entre nous. À partir de ce soir, tu es le Sauveur d'Aubrume.");
  FF.conf *= 2; for (const n of NPCS.fete) if (FFBASE[n.id]) emote(n, 'heart', 2200); for (const m of CS.mons) emote(m, 'heart', 2000); amb('rire'); sfx('niveau.ogg', .4); spawnFlies(13, 10, 50);
  await fsay('Tous : Sau-veur ! Sau-veur ! Sau-veur !', 1500);
  // le faux générique, caméra lente vers le ciel
  introMusic('sacre'); FF.fast = 0; FF.cred = 1;
  const cr = credits(FFCRED.map(l => l === '@' ? save.name : l || '\u00a0')), d = cr.firstChild; cr.classList.add('dim'); d.style.transitionDuration = '26s';
  const [cx, cy] = CS.cam, t0 = performance.now(); while (performance.now() - t0 < 22000 && !FF.fast) { const k = Math.min(1, (performance.now() - t0) / 22000); CS.cam = [cx, cy - 7 * k * k * (3 - 2 * k)]; await frame(); if (FF.skip) throw FF_SKIP; }
  FF.cred = 0; cr.remove(); await fw(bigTitle('Fin', 2600));
}

const ffNext = () => { const n = NPCS.fete.filter(n => FFMOUTH[n.id] && n.id !== 'ysolde' && !n.seen || n.id === 'aubin' && !n.seen).sort((a, b) => Math.abs(a.x - P.x) + Math.abs(a.y - P.y) - Math.abs(b.x - P.x) - Math.abs(b.y - P.y))[0]; return n && [n.x, n.y]; };
async function ffUnease(resume) {
  const set = () => { FF.dance = 0; FF.conf = 0; FF.smile = 1; FF.mad = 0; FF.ysCall = 0; for (const n of NPCS.fete) if (FFBASE[n.id] && IMG['walk/ff_' + n.id + '_s']) n.skin = 'ff_' + n.id + '_s'; FF.mal = FF.malTo = .12; };
  // faux silence : l'écran reste noir trop longtemps, puis la fête est encore là
  introMusic(null, .3); $('#fade').classList.add('on'); await fsleep(600);
  if (resume) { await Promise.all(save.team.slice(0, 3).map(m => loadMon(m.id))); ffVillage(); await ffEnter(18, 9, 'left'); FXL.skyCol = '255,206,120'; FXL.sky = .4; FXL.lamps = [[8, 8], [16, 8], [8, 14], [18, 14]]; FXL.festFlies = 36; FXL.festOut = 0; CS.mons = save.team.slice(0, 3).map((m, i) => ({ sp: m.id, x: 11 + i * 2, y: 13, fx: 11 + i * 2, fy: 13, t: 1.25, face: 'right', nolabel: true })); }
  CS.cam = null; set(); FF.spots = CS.mons.map(m => ({ x: m.x, y: m.y, run: async () => { emote(m, 'dots', 2000); amb('pleur', .05); await fsay(`${SP[m.sp].name} ne joue plus. Il s'est assis, il regarde la tour et il tremble.`); } }));
  await fsleep(2600); $('#fade').classList.remove('on'); await fsleep(2600);
  FXL.festOut = 1; an(1500, 0, .7, .07, 'sine', 420); await fsleep(1800);
  introMusic('fete', .2); FF.flyNext = tick + 80;
  await free('La fête continue.', () => FF.mad >= 1, { goal: ffNext(), max: 60000 });
  aldricMotif(1.5, .12, [0, 0, -1, -1.6]); // la berceuse du père, qui finit faux
  for (const m of [2, 3]) await free('', () => FF.mad >= m, { goal: ffNext(), max: 35000 });
  const ys = ffAt('ysolde'); FF.mad = 3; FF.malTo = .8;
  await fsay(`Ysolde : ${save.name}, viens t'asseoir. On t'a gardé la place à côté de la mienne.`);
  await free('Ysolde t\'attend près du feu.', () => FF.ysCall, { goal: [13, 9], max: 45000 });
  ys.dir = 'down'; CS.cam = [P.x, P.y]; await fpan(13, 10, 70);
  await fsay("Tu regardes la chaise d'à côté, et tu lui dis qu'il faut encore retrouver ton père.");
  await fsay('Ysolde : Ton père ? De qui tu parles ?');
  introMusic(null, .15); FF.flyNext = 0; await fsleep(1500);
  await fsay("Ysolde : Tu es arrivé un matin, tout petit, il n'y avait personne avec toi. Il n'y a jamais eu personne avec toi. C'est pour ça que tu es bien ici.");
  await fmenu(['Rester', 'Partir'], 'Reste avec nous'); await fsay('Ysolde : Bien sûr que tu restes, le gâteau n\'est pas fini.');
  await fmenu(['Rester', 'Rester'], 'Reste avec nous'); await fsay('Tous : On reste tous. On est bien.', 1800);
  // la dernière luciole, puis le ciel
  while (FXL.festOut < FXL.festFlies - 1) { FXL.festOut++; an(1400 - FXL.festOut * 25, 0, .25, .035, 'sine', 380); await fsleep(90); }
  await fsleep(1500); FXL.festOut = FXL.festFlies; an(500, 0, 1.6, .07, 'sine', 110); FXL.lamps = []; const feu = ffAt('feu'); if (feu) feu.skin = 'ff_feu_v'; await fsleep(1700);
  SND.cristal && amb('cristal'); amb('tonnerre'); const sky0 = FXL.sky;
  await ftw(200, k => { FF.crack = k; FXL.sky = sky0 * (1 - k); FF.malTo = FF.mal = .8 + k * .2; CS.tint = ['#2a0f4a', .1 + k * .2]; CS.cam = [13, 10 - k * 2]; });
  await fsay('Le ciel se fend comme la glace sur l\'étang. Il n\'y a pas de soleil derrière. Il n\'y a que la brume.');
  await fpan(13, 10, 80); FF.alpha = {};
  for (const id of ['lou', 'armand', 'lina', 'maelle', 'aubin', 'ysolde']) { // ils se défont sans cesser de sourire
    const n = ffAt(id); if (!n) continue; ffPoof(n.x, n.y); nz(900, 0, .8, .08, 1.5, 300); if (id === 'ysolde') await fsay("Ysolde : Mange, ça va refroidir.", 1300);
    await ftw(id === 'ysolde' ? 70 : 34, k => { FF.alpha[n.skin] = 1 - k; }); NPCS.fete.splice(NPCS.fete.indexOf(n), 1);
  }
  if (feu) { ffPoof(13, 11, 30); feu.skin = 'ff_cendre'; } const tb = ffAt('table'); if (tb) { ffPoof(18, 11, 30); NPCS.fete.splice(NPCS.fete.indexOf(tb), 1); }
  await fsleep(1400);
}

async function ffBrume(resume) {
  if (resume) { await Promise.all(save.team.slice(0, 3).map(m => loadMon(m.id))); await fw(fade(async () => { ffVillage(1); await ffEnter(13, 13, 'up'); FF.crack = 1; FF.mal = FF.malTo = 1; CS.tint = ['#2a0f4a', .3]; CS.mons = []; })); }
  await loadMon('brumatre'); FF.spots = []; introMusic(null); CS.cam ||= [P.x, P.y];
  // le joueur baisse la tête
  await fpan(P.x, P.y, 70); P.dir = 'down'; await fsleep(700); await ftw(60, k => { FF.head = k; }); await fsleep(1500);
  for (const m of CS.mons) { m.sad = 1; emote(m, 'dots', 3000); } amb('pleur', .06); await fsleep(1600);
  // Brumâtre, calme
  const [bx, by] = [[13, 9], [12, 6], [12, 13], [9, 9]].find(([x, y]) => Math.abs(x - P.x) + Math.abs(y - P.y) >= 3 && !CS.mons.some(m => Math.abs(m.x - x) + Math.abs(m.y - y) < 2)) || [12, 6];
  const b = { sp: 'brumatre', x: bx, y: by, fx: bx, fy: by, t: 1.25, face: 'left', nolabel: true, ghostA: .05 }; CS.mons.push(b); FF.bref = b; introMusic('vide'); FF.malTo = 0;
  await fpan(bx, by + 1, 90); await ftw(110, k => { b.ghostA = .05 + k * .6; });
  await fsay('Brumâtre : Tu peux baisser les mains. Je ne vais pas me battre. Je suis fatiguée, et toi aussi.');
  FF.spots = [{ x: bx, y: by, run: () => { FF.met = 9; } }]; FF.met = 0; await fback(40);
  await ftw(30, k => { FF.head = 1 - k; });
  await free('Approche-toi de Brumâtre.', () => FF.met === 9, { goal: [bx, by], max: 40000 });
  CS.cam = [P.x, P.y]; await fpan(bx, by + 1, 50);
  const q = await fmenu(["C'était quoi, cette fête ?", 'Je t\'ai vaincue.', 'Ne rien dire'], 'Brumâtre te regarde');
  await fsay(['', "Brumâtre : Tu es arrivé ici, et tu ne tenais plus debout. Alors j'ai mis une table, j'ai allumé des lampions, et j'ai assis tout le monde autour. J'ai oublié l'odeur du gâteau. Je l'oublie à chaque fois.", "Brumâtre : Tu as battu quelque chose qui me ressemblait. Tu avais tellement envie que ce soit fini que tu n'as pas regardé de près.", "Brumâtre : Ton père n'a rien dit non plus. Il s'est assis par terre, à peu près là où tu es, et il a délacé ses bottes."][q]);
  await fsay("Brumâtre : Chez toi, il y a une femme qui lave deux tasses tous les soirs et qui n'en parle à personne. Quand elle range la deuxième, il arrive un peu plus de brume ici. Je la ramasse. Il y a beaucoup de tasses, dans ton village.");
  await fsay('Brumâtre : Aldric a eu la sienne, de fête. Tu étais dedans. Tu avais six ans, tu courais vers lui avec ta lanterne, et elle ne s\'éteignait pas.');
  emote(P, 'dots', 2600); await fsleep(1800);
  await fsay("Brumâtre : Il est resté quatre jours dans sa fête avant de remettre ses bottes. Après, il a pris l'escalier du haut. Je peux te dire qu'il marchait encore, la dernière fois que je l'ai vu.");
  aldricMotif(1.6, .16); await fsleep(1500);
  await fsay("Brumâtre : Rentre chez toi dormir un peu. Et regarde derrière le verre de sa vieille lanterne. Il y a un papier.");
  await ftw(120, k => { b.ghostA = .65 * (1 - k); if (Math.floor(k * 120) % 12 === 0) ffPoof(bx, by, 5, '200,170,255'); }); CS.mons.splice(CS.mons.indexOf(b), 1); FF.bref = null; FF.spots = [];
  await ftw(120, k => { FF.crack = 1 - k; FF.gris = k; FF.mal = FF.malTo = 0; CS.tint = ['#2a0f4a', .3 * (1 - k)]; });
  FF.crack = 0; CS.tint = null; amb('vent');
}

async function ffHome(resume) {
  const team = save.team.slice(0, 3); let open = 0;
  if (resume) { await Promise.all(team.map(m => loadMon(m.id))); await fw(fade(async () => { ffVillage(1); await ffEnter(13, 13, 'up'); })); }
  else if (!NPCS.fete.length) ffVillage(1);
  FF.gris = 1; introMusic('vide'); FF.met = 0;
  // les Échos tristes, un peu partout dans le village vide : on va les Réconforter
  const free3 = [[10, 12], [16, 12], [13, 15]].map(p => p[0] === P.x && p[1] === P.y ? [p[0] + 1, p[1]] : p);
  CS.mons = team.map((m, i) => ({ sp: m.id, x: free3[i][0], y: free3[i][1], fx: free3[i][0], fy: free3[i][1], t: 1.25, face: i === 1 ? 'left' : 'right', nolabel: true, sad: 1 }));
  FF.spots = CS.mons.map((m, i) => ({ x: m.x, y: m.y, run: async s => {
    const n = nm(team[i]); if (s.ok) { emote(m, 'heart', 1400); return fsay(`${n} reste collé à ta jambe.`, 900); }
    const c = await fmenu(['Réconforter', 'Rester à côté'], `${n} pleure`); s.ok = 1; FF.met++; m.sad = 0; emote(m, 'heart', 2400); hop(m); amb('coeurs', .06);
    await fsay(c === 1 ? pick([`Tu prends ${n} dans tes bras et tu le gardes contre toi jusqu'à ce qu'il arrête de trembler.`, `Tu dis à ${n} que ça va aller. Il te regarde, et il essuie son nez sur ta manche.`]) : `Tu t'assieds dans l'herbe mouillée. ${n} vient poser sa tête sur ton genou.`);
  } }));
  FF.spots.push({ x: 6, y: 7, run: () => fsay("Tu frappes chez Ysolde, mais la lumière est éteinte. Ses chaussures sont devant la porte. Elle dort, elle n'a rien su de tout ça.") });
  await fback(40); await fsay('Il pleut sur la place. Il n\'y a ni table ni guirlandes, et l\'herbe n\'est même pas écrasée.');
  while (FF.met < team.length) { const s = FF.spots.find(s => !s.ok && s.y !== 7), k = FF.met; await free(`Va Réconforter tes Échos (${k}/${team.length}).`, () => FF.met > k, { goal: [s.x, s.y], max: 70000 }); if (FF.met === k) { s.ok = 1; FF.met++; } }
  save.team.forEach(m => m.hp = stat(m, 'hp'));
  FF.spots.push({ x: 18, y: 7, run: () => { open = 1; } });
  await free('Rentre chez toi, la maison à droite.', () => open, { goal: [18, 7], max: 120000 });
  // la maison vide
  await fw(fade(async () => {
    const s = MAPS.maison; MAPS.maison50 = { ...s, objs: s.objs.filter(o => ['rug', 'bed', 'wardrobe', 'shelf', 'plant'].includes(o.k)).map(o => ({ k: o.k, x: o.x, y: o.y, deco: o.deco })), warp: () => null, signs: {}, gc: null }; prepMap(MAPS.maison50);
    for (const o of MAPS.maison50.objs) if (o.deco) for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) MAPS.maison50.block.delete((o.x + x) + ',' + (o.y + y));
    NPCS.maison50 = [ffNpc('lant', '', 'ff_lanterne', 5, 2, 'down', ffLantern), ffNpc('tasses', '', 'ff_tasses', 3, 6, 'down', () => fsay('Il y a deux tasses sur la table. Personne ne se sert de la deuxième, mais Ysolde la lave tous les soirs avec l\'autre.'))];
    CS.mons = []; FF.spots = [{ x: 1, y: 3, run: () => fsay("Ton lit est fait. Tu t'assieds dessus, puis tu te relèves. Tu ne vas pas dormir maintenant.") }, { x: 2, y: 3, run: () => fsay("Ton lit est fait. Tu t'assieds dessus, puis tu te relèves. Tu ne vas pas dormir maintenant.") }]; FF.page = 0; place('maison50', 5, 8, 'up'); CS.cam = [5.5, 5.5]; CS.tint = ['#141030', .42]; introMusic(null);
  }));
  amb('pluie'); await fsleep(1200); await fsay('La lanterne de ton père est éteinte. Tu ne l\'as jamais vue éteinte, même les jours où il n\'y avait plus d\'huile au village.');
  await free('Regarde la lanterne, au fond de la pièce.', () => FF.page, { goal: [5, 2], max: 120000 });
  if (!FF.page) await ffLantern();
  await fsleep(600);
}
async function ffLantern() {
  if (FF.page) return fsay('La lanterne est froide. Tu as la page dans ta poche.');
  await fsay('Tu craques une allumette, puis une deuxième. La mèche fume un peu, mais elle ne prend pas.'); introBlip('click'); await fsleep(500); introBlip('click'); await fsleep(700);
  amb('feuilles'); await fsay("En la retournant, tu fais tomber un papier qui était coincé derrière le verre. C'est une page de son carnet.");
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'page50', innerHTML: '<canvas width="64" height="84"></canvas><p>« J\'ai passé quatre jours à une fête, au cinquantième. J\'ai voulu compter les lucioles, il n\'y en avait aucune.</p><p>Ce n\'est pas le haut. L\'escalier continue, mais il part à l\'envers.</p><p>Je remets mes bottes. 51. »</p>' }));
  const x = el.querySelector('canvas').getContext('2d'), R = (a, b, w, h, c = '#4a3524') => { x.fillStyle = c; x.fillRect(a, b, w, h); }; // la tour dessinée, et la même à l'envers
  for (const f of [1, -1]) { const y = v => f > 0 ? 40 - v : 43 + v - 1, r = (a, v, w, h, c) => R(a, f > 0 ? y(v) : y(v) - h + 1 + 0, w, h, c); for (let v = 0; v < 34; v++) { const w = 22 - Math.floor(v / 9) * 4; r(32 - w / 2, v, 1, 1); r(32 + w / 2, v, 1, 1); if (v % 9 === 8) r(32 - w / 2, v, w, 1); } for (let v = 0; v < 8; v++) { r(32 - 8 + v, 34 + (v >> 1), 1, 1); r(32 + 8 - v, 34 + (v >> 1), 1, 1); } for (let v = 0; v < 7; v++) R(29, y(v), 6, 1, f > 0 ? '#4a3524' : '#7a4ad0'); }
  R(6, 41, 52, 1); requestAnimationFrame(() => el.classList.add('show')); aldricMotif(1.4, .18);
  try { await fsleep(2600); await fsay("C'est bien son écriture. Il a dessiné la tour au crayon, et la même tour dessous, la tête en bas."); await fsay('Le papier a l\'air neuf. Il n\'a pas pu le mettre là avant de partir. Quelqu\'un l\'a redescendu jusqu\'ici.'); } finally { el.remove(); }
  if (!FF.replay) ffPage(); FF.page = 1;
}

async function ffGate() {
  await fw(fade(() => {
    const id = souvMap('tour'); NPCS[id] = []; FF.spots = []; CS.mons = []; place(id, 11, 18, 'up'); P.hide = false; CS.tint = ['#0c0a2a', .5]; CS.cam = [11.5, 15]; FF.gris = .6; introMusic(null);
  }));
  await fsleep(900); amb('cloche', 0, .2); await fpan(11.5, 8, 190); await fsleep(500);
  await fpan(11.5, 12, 110); amb('cristal'); await ftw(130, k => { FF.portal = k; });
  await fsay('Au pied de la tour, le portail se rallume, violet, avec l\'arche à l\'envers.');
  amb('cloche', 0, .2); await fw(bigTitle('Étage 51 : Seuil du Rêve', 2800));
}

fakeEnding = async (late, replay) => {
  if (FF.on) return; ffSkins();
  const prev = { lock, save, P: { ...P }, hide: P.hide, mode }; FF.replay = !!replay;
  if (replay) { save = JSON.parse(JSON.stringify(save)); save.story.fake50 = 0; save.story.ending = null; }
  const st = STY(), from = late ? clamp(st.ffStep || 1, 1, 5) : 0;
  Object.assign(FF, { on: true, skip: false, busy: 0, mal: 0, malTo: 0, crack: 0, gris: 0, smile: 0, head: 0, spots: [], conf: 0, dust: [], alpha: {}, bref: null, portal: 0, flyNext: 0, dance: 0, cred: 0, met: 0, mad: 0, page: 0, more: 0, free: 0, calm: 0 });
  FF.skipP = new Promise(r => FF.skipRes = r); if (!lock) lock = 1; P.path = P.goal = null; const btn = ffButton();
  music(null); introAudio();
  if (!replay) { if (!late) ffReward(); st.ffGift = 1; st.fakePending = 1; if (!late) st.ffStep = 1; }
  try {
    cine(true);
    if (from <= 0) { store(); await ffTower(); }
    if (from <= 1) { if (!replay) ffMark(1); await ffFeast(); }
    if (from <= 2) { if (!replay) ffMark(2); await ffUnease(from === 2); }
    if (from <= 3) { if (!replay) ffMark(3); await ffBrume(from === 3); }
    if (from <= 4) { if (!replay) ffMark(4); await ffHome(from === 4); }
    if (!replay) ffMark(5); await ffGate();
  } catch (e) { if (e !== FF_SKIP) console.error(e); }
  finally { // même arrivée, que la scène soit finie, passée ou plantée
    FF.skip = true; FF.skipRes(); btn?.remove(); $('#fade').classList.add('on');
    for (let i = 0; i < 30 && (FF.busy || msg || curMenu); i++) { if (msg) finishMsg(); if (curMenu) { curMenu = null; closeWin(); } await new Promise(r => setTimeout(r, 30)); if (!msg && !curMenu && !FF.busy) break; }
    if (msg) finishMsg(); ihint(''); introMusic(null, .3); $('#fcred')?.remove(); $('#page50')?.remove(); const bt = $('#bigt'); if (bt) bt.className = '';
    await new Promise(r => setTimeout(r, 350)); cv.style.filter = ''; IM.slow = IM.bend = 1; IM.warp = 0;
    Object.assign(FXL, { festFlies: 0, festOut: 0, lamps: [], cracks: 0, sky: 0, skyCol: '255,190,110', flies: [] }); Object.assign(CS, { cam: null, tint: null, stars: false, mons: [], props: [], emotes: [], glow: null });
    P.hide = prev.hide; lock = Math.min(prev.lock, scripts); cine(false); localStorage.setItem(FFSEEN, 1);
    for (const k of ['fete', 'maison50']) { delete MAPS[k]; delete NPCS[k]; }
    if (replay) { save = prev.save; FF.on = false; Object.assign(P, prev.P); place(save.map, save.x, save.y, save.dir || 'down'); (save.story ||= {}).ffSeen = 1; }
    else {
      DG = null; save.dun = save.snap = null; save.run = {}; healAll(); ffPage(); Object.assign(st, { fake50: 1, ffSeen: 1, ffV: 2, deuilTalk: 0 }); delete st.fakePending; delete st.ffStep; hapSet('pleurs'); save.heal = { map: 'bourg', x: 18, y: 8 };
      FF.on = false; place('bourg', 18, 8, 'down');
    }
    FF.replay = false; store(); updateHUD(true); $('#fade').classList.remove('on');
    if (FF.dms.length) (net.inbox ||= []).push(...FF.dms.splice(0));
  }
  if (!replay) await say("La page de ton père parle d'un étage 51. Le portail à l'envers est au pied de la tour. Là-haut, tu croiseras des Échos qui pleurent : tu peux les Réconforter au lieu de les combattre.");
};

// ---------- objectif, anciennes sauvegardes, rejouer la scène
const _goalFF = goalText; goalText = () => save?.team?.length && inDeuil() && (save.best || 0) <= 50 && save.map !== 'donjon' ? "Étage 51 : passe le portail inversé, au pied de la tour" : _goalFF();
// partie qui a déjà vu l'ancienne fausse fin : rien à refaire, elle reçoit la page et peut revoir la scène
setInterval(() => { const st = save?.story; if (FF.on || INTRO.on || mode !== 'world' || lock || !st?.fake50 || st.ffV) return; st.ffV = 2; st.ffSeen = 1; ffPage(); store(); }, 1000);
const _openSettingsFF = openSettings;
openSettings = function () {
  const r = _openSettingsFF(), b = $('#win .wbody');
  if (b?.querySelector('.rejoue') && mode === 'world' && !battleOpen() && save?.story?.fake50 && !inRun() && save.map !== 'halte' && !b.querySelector('[data-fin50]')) {
    const x = Object.assign(document.createElement('button'), { className: 'btn center', type: 'button', textContent: "Revoir la fête de l'étage 50" }); x.dataset.fin50 = 1;
    x.onclick = () => { closeWin(); if (!lock) script(() => fakeEnding(true, true)); }; b.querySelector('.rejoue').append(x);
  }
  return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
#fcred.dim{background:#0d0a18a8;animation:fcin 2s}
@keyframes fcin{from{background:#0d0a1800}}
#page50{position:fixed;left:50%;top:44%;transform:translate(-50%,-46%) rotate(-2deg);z-index:38;width:min(300px,78vw);box-sizing:border-box;padding:20px 22px;background:#e9d9b0;color:#4a3524;border:4px solid #b89a64;box-shadow:0 10px 0 #0006;font-family:${FONT};font-size:16px;line-height:1.5;text-align:center;opacity:0;transition:opacity .9s,transform .9s}
#page50.show{opacity:1;transform:translate(-50%,-50%) rotate(-2deg)}
#page50 canvas{width:128px;height:168px;image-rendering:pixelated;display:block;margin:0 auto 10px}
#page50 p{margin:0 0 6px}
@media(max-height:620px){#page50 canvas{width:64px;height:84px}}
</style>`);

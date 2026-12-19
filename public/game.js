'use strict';
// =================== Échos d'Aubrume ===================
const $ = s => document.querySelector(s);
const cv = $('#cv'); let g = cv.getContext('2d'); // l'aperçu des vélos dessine un instant ailleurs
const bcv = $('#bcv'), bg = bcv.getContext('2d');
const FONT = '"Echos Pixel", monospace';

// ---------- outils
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => window.FAST ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
const until = f => window.FAST ? (B && (B.dh.me = B.me.hp, B.dh.foe = B.foe.hp), Promise.resolve()) : new Promise(r => { const i = setInterval(() => { if (f()) { clearInterval(i); r(); } }, 30); });
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const IMG = {};
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => { IMG[src] = i; r(); }; i.onerror = () => r(); i.src = 'img/' + src + '.png'; });

// ---------- types
const TYPES = { normal: ['Normal', '#8f8a6a'], feu: ['Feu', '#e0622a'], eau: ['Eau', '#3f74d8'], plante: ['Plante', '#4a9e3a'], foudre: ['Foudre', '#c9a012'], roche: ['Roche', '#8f7848'], vent: ['Vent', '#3f9fb0'], ombre: ['Ombre', '#6a4a98'], glace: ['Glace', '#5fb8d8'], metal: ['Métal', '#7c8894'], poison: ['Poison', '#9a4ab0'], astral: ['Astral', '#c058a0'] };
const STRONG = { feu: ['plante', 'glace', 'metal'], eau: ['feu', 'roche'], plante: ['eau', 'roche'], foudre: ['eau', 'vent', 'metal'], roche: ['feu', 'foudre', 'glace'], vent: ['plante', 'ombre', 'poison'], ombre: ['foudre', 'normal', 'astral'], glace: ['plante', 'vent'], metal: ['glace', 'roche', 'astral'], poison: ['plante', 'eau'], astral: ['ombre', 'poison'], normal: [] };
function eff(at, defs) { let m = 1; for (const d of defs) { if (STRONG[at].includes(d)) m *= 2; else if (STRONG[d].includes(at)) m *= .5; } return m; }
const tags = types => types.map(t => `<span class="tag" style="background:${TYPES[t][1]}">${TYPES[t][0]}</span>`).join('');

// ---------- attaques [nom, type, puissance, précision, effet]
const MOVES = {
  charge: ['Charge', 'normal', 40, 100], griffe: ['Griffure', 'normal', 50, 95],
  cri: ['Cri perçant', 'normal', 0, 100, 'foe-atk'], durcir: ['Carapace', 'normal', 0, 100, 'me+def'], concentr: ['Concentration', 'normal', 0, 100, 'me+atk'],
  flammeche: ['Flammèche', 'feu', 40, 100], brasier: ['Brasier', 'feu', 70, 95], fournaise: ['Fournaise', 'feu', 95, 85],
  bulle: ['Bulle', 'eau', 40, 100], vague: ['Vague', 'eau', 70, 95], deluge: ['Déluge', 'eau', 95, 85],
  feuille: ['Feuille vive', 'plante', 40, 100], liane: ['Liane', 'plante', 70, 95], ronces: ['Ronces royales', 'plante', 95, 85],
  etincelle: ['Étincelle', 'foudre', 40, 100], eclair: ['Éclair', 'foudre', 70, 95], orage: ['Orage', 'foudre', 95, 85],
  caillou: ['Jet de pierres', 'roche', 45, 95], eboulis: ['Éboulis', 'roche', 75, 90],
  souffle: ['Souffle', 'vent', 40, 100], rafale: ['Rafale', 'vent', 70, 95], tornade: ['Tornade', 'vent', 95, 85],
  plaquage: ['Plaquage', 'normal', 70, 95], ultime: ['Coup ultime', 'normal', 100, 85], lutte: ['Lutte', 'normal', 30, 100], seisme: ['Séisme', 'roche', 95, 85],
  givre: ['Givre', 'glace', 40, 100], blizzard: ['Blizzard', 'glace', 70, 95], avalanche: ['Avalanche', 'glace', 95, 85],
  lame: ['Lame', 'metal', 45, 100], acier: ['Poing d\'acier', 'metal', 70, 95], marteau: ['Marteau', 'metal', 95, 85],
  dard: ['Dard', 'poison', 40, 100], venin: ['Venin', 'poison', 70, 95], miasme: ['Miasme', 'poison', 90, 85],
  poussiere: ['Poussière d\'étoile', 'astral', 40, 100], comete: ['Comète', 'astral', 70, 95], nova: ['Nova', 'astral', 95, 85],
  morsure: ['Morsure', 'ombre', 60, 100], griffombre: ["Griffe d'ombre", 'ombre', 70, 95], voile: ['Voile de brume', 'ombre', 90, 85],
  // capacités de palier (étages 40 et 50)
  e_normal: ['Élan farouche', 'normal', 105, 90], p_normal: ['Dernier élan', 'normal', 120, 80],
  e_feu: ['Brasier vif', 'feu', 105, 90], p_feu: ['Cœur de forge', 'feu', 120, 80],
  e_eau: ['Torrent', 'eau', 105, 90], p_eau: ['Raz-de-marée', 'eau', 120, 80],
  e_plante: ['Racines folles', 'plante', 105, 90], p_plante: ['Forêt ancienne', 'plante', 120, 80],
  e_foudre: ['Arc électrique', 'foudre', 105, 90], p_foudre: ['Foudre céleste', 'foudre', 120, 80],
  e_roche: ['Éboulement', 'roche', 105, 90], p_roche: ['Chute de montagne', 'roche', 120, 80],
  e_vent: ['Bourrasque', 'vent', 105, 90], p_vent: ['Œil du cyclone', 'vent', 120, 80],
  e_glace: ['Lance de givre', 'glace', 105, 90], p_glace: ['Hiver éternel', 'glace', 120, 80],
  e_metal: ['Lame tranchante', 'metal', 105, 90], p_metal: ['Lame du Titan', 'metal', 120, 80],
  e_poison: ['Nuage acide', 'poison', 105, 90], p_poison: ['Brume toxique', 'poison', 115, 85],
  e_astral: ['Éclat stellaire', 'astral', 105, 90], p_astral: ['Supernova', 'astral', 120, 80],
  e_ombre: ['Ombre vive', 'ombre', 105, 90], p_ombre: ['Nuit noire', 'ombre', 120, 80],
};

// ---------- Échos (sprites : projet libre Tuxemon)
const SP = {};
function sp(id, name, art, types, st, learn, o = {}) {
  SP[id] = { id, name, art, types: types.split('/'), st, evo: o.evo, rate: o.rate ?? .5, xp: o.xp || 60, desc: o.desc || '',
    learn: learn.split(' ').map(s => { const m = s.match(/^([a-z]+)(\d+)$/); return [+m[2], m[1]]; }) };
}
sp('braisille', 'Braisille', 'agnite', 'feu', [39, 52, 43, 65], 'charge1 flammeche1 cri4 morsure11 brasier15 fournaise30', { evo: ['brasilard', 16], rate: .4, xp: 65, desc: "Une braise tombée de la tour qui a refusé de s'éteindre." });
sp('brasilard', 'Brasilard', 'agnidon', 'feu/roche', [68, 84, 70, 80], 'charge1 flammeche1 morsure11 brasier15 eboulis22 fournaise30', { rate: .2, xp: 140 });
sp('ondelin', 'Ondelin', 'kroki', 'eau', [44, 48, 65, 43], 'charge1 bulle1 durcir4 morsure11 vague15 deluge30', { evo: ['ondoral', 16], rate: .4, xp: 65, desc: "Né d'une flaque où la lune s'est reflétée trop longtemps." });
sp('ondoral', 'Ondoral', 'krokivip', 'eau', [79, 70, 90, 60], 'charge1 bulle1 morsure11 vague15 deluge30', { rate: .2, xp: 140 });
sp('pousson', 'Pousson', 'anoleaf', 'plante', [45, 49, 49, 45], 'charge1 feuille1 cri4 durcir10 liane14 ronces30', { evo: ['ronceroi', 16], rate: .4, xp: 65, desc: 'Un lézard-feuille qui a poussé en une seule nuit, au pied de la tour.' });
sp('ronceroi', 'Ronceroi', 'gectile', 'plante/ombre', [80, 82, 83, 55], 'charge1 feuille1 liane14 griffombre22 ronces30', { rate: .2, xp: 140 });
sp('pipeau', 'Pipeau', 'chickadee', 'vent/normal', [40, 45, 40, 56], 'charge1 souffle4 concentr9 rafale15 tornade28', { evo: ['rafaleau', 14], rate: .75, xp: 50 });
sp('rafaleau', 'Rafaleau', 'birdee', 'vent/normal', [70, 75, 65, 90], 'charge1 souffle1 concentr9 rafale14 tornade28', { rate: .3, xp: 120 });
sp('musaraille', 'Musaraille', 'pickoon', 'normal', [30, 56, 35, 72], 'charge1 cri2 griffe5 morsure10', { evo: ['musarou', 18], rate: .8, xp: 45 });
sp('musarou', 'Musarou', 'raccscal', 'normal/ombre', [60, 86, 60, 97], 'charge1 griffe1 morsure10 griffombre20', { rate: .3, xp: 110 });
sp('grignon', 'Grignon', 'turnipper', 'plante', [40, 40, 50, 30], 'charge1 feuille4 durcir8 liane16', { rate: .75, xp: 45 });
sp('flaquette', 'Flaquette', 'squink', 'eau', [40, 40, 45, 55], 'bulle1 cri4 vague16', { rate: .75, xp: 50 });
sp('zinzelle', 'Zinzelle', 'pythwire', 'foudre', [35, 55, 40, 90], 'charge1 etincelle4 cri8 eclair15 orage30', { rate: .45, xp: 70 });
sp('caillouche', 'Caillouche', 'rockitten', 'roche', [40, 60, 80, 20], 'charge1 durcir3 caillou6 eboulis16', { evo: ['rocalpin', 18], rate: .6, xp: 55 });
sp('rocalpin', 'Rocalpin', 'rockat', 'roche', [70, 95, 115, 35], 'charge1 caillou1 durcir1 eboulis16', { rate: .25, xp: 130 });
sp('brumelin', 'Brumelin', 'noctula', 'ombre', [35, 50, 40, 70], 'griffe1 morsure5 cri9 griffombre14 voile24', { evo: ['nocturne', 20], rate: .5, xp: 65 });
sp('nocturne', 'Nocturne', 'noctalo', 'ombre/vent', [65, 90, 60, 105], 'griffe1 morsure1 griffombre14 rafale20 voile24', { rate: .2, xp: 140 });
sp('lampyre', 'Lampyre', 'cardiling', 'feu/vent', [45, 55, 45, 65], 'flammeche1 souffle5 brasier14 rafale20', { rate: .5, xp: 70 });
sp('siffloune', 'Siffloune', 'bumbulus', 'vent', [50, 50, 50, 60], 'souffle1 concentr6 rafale14 tornade26', { rate: .5, xp: 60 });
sp('galetor', 'Galetor', 'tigrock', 'roche/foudre', [90, 95, 115, 45], 'caillou1 eclair1 durcir1 eboulis1', { rate: .1, xp: 200 });
sp('brumatre', 'Brumâtre', 'lendos', 'ombre/vent', [106, 100, 90, 95], 'griffombre1 tornade1 concentr1 voile1', { rate: .04, xp: 260 });
const STARTERS = ['braisille', 'ondelin', 'pousson'];
const CORE_SP = Object.keys(SP);

const ST = { hp: 0, atk: 1, def: 2, spd: 3 };
const xpFor = l => l * l * l;
const stat = (m, k) => { const b = SP[m.id].st[ST[k]]; return (k === 'hp' ? Math.floor(2 * b * m.lvl / 100) + m.lvl + 10 : Math.floor(2 * b * m.lvl / 100) + 5) + (m.bon?.[k] || 0); };
const nm = m => SP[m.id].name;
function mkMon(id, lvl) {
  const moves = [...new Set(SP[id].learn.filter(([l]) => l <= lvl).map(x => x[1]))].slice(-4);
  const m = { id, lvl, xp: xpFor(lvl), moves }; m.hp = stat(m, 'hp'); return m;
}

// planche d'Écho 128x88 : face (0,0) et dos (64,0), 64x64
const BLANKMON = document.createElement('canvas'); BLANKMON.width = 128; BLANKMON.height = 88;
const loadMon = id => IMG['mon/' + SP[id].art] ? Promise.resolve() : loadImg('mon/' + SP[id].art);
const monSheet = id => { const k = 'mon/' + SP[id].art; if (!IMG[k]) { if (!IMG[k + '?']) { IMG[k + '?'] = 1; loadImg(k); } return BLANKMON; } return OUTL[k] ||= outlined(IMG[k]); };
// sprites très pâles sans contour (Pipeau dans son œuf) : on ajoute un contour sombre, sinon ils disparaissent sur les fonds clairs
const OUTL = {};
function outlined(im) {
  if (!im.width) return im;
  const c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, im.width, im.height), p = d.data; let op = 0, dark = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 20) { op++; if (p[i] + p[i + 1] + p[i + 2] < 180) dark++; }
  if (!op || dark / op > .06) return im;
  const W = im.width, o = new Uint8ClampedArray(p);
  for (let y = 0; y < im.height; y++) for (let X = 0; X < W; X++) { const i = (y * W + X) * 4; if (p[i + 3] > 20) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const xx = X + a, yy = y + b; return xx >= 0 && yy >= 0 && xx < W && yy < im.height && p[((yy * W + xx) * 4) + 3] > 20; })) { o[i] = 40; o[i + 1] = 32; o[i + 2] = 48; o[i + 3] = 255; } }
  x.putImageData(new ImageData(o, W, im.height), 0, 0); return c;
}
const SIL = {};
function silhouette(id) {
  if (SIL[id]) return SIL[id]; const ready = monSheet(id) !== BLANKMON;
  const c = mkCanvas(64, 64), x = c.getContext('2d'); x.drawImage(monSheet(id), 0, 0, 64, 64, 0, 0, 64, 64);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); return ready ? SIL[id] = c : c;
}
const ICON = {};
function icon(id) { if (ICON[id]) return ICON[id]; const sh = monSheet(id); if (sh === BLANKMON) return 'img/mon/' + SP[id].art + '.png#face'; const c = mkCanvas(64, 64); c.getContext('2d').drawImage(sh, 0, 0, 64, 64, 0, 0, 64, 64); return ICON[id] = c.toDataURL(); }

// personnages : planche 48x128 (3 images x 4 directions, 16x32)
const SKINS = ['adventurer', 'adventurer_red', 'adventurer_green', 'adventurer_yellow', 'heroine', 'heroine_red', 'heroine_black', 'heroine_brown'];
const ROW = { down: 0, left: 1, right: 2, up: 3 };
function drawChar(ctx, skin, dir, frame, x, y, s) { const im = IMG['walk/' + skin]; if (im) ctx.drawImage(im, frame * 16, ROW[dir] * 32, 16, 32, x, y, 16 * s, 32 * s); }
const SKINURL = {};
function skinURL(skin) { if (SKINURL[skin]) return SKINURL[skin]; const c = mkCanvas(16, 32); drawChar(c.getContext('2d'), skin, 'down', 1, 0, 0, 1); return SKINURL[skin] = c.toDataURL(); }
const SITK = {}, HEADURL = {};
function headURL(skin) {
  const im = skin && IMG['walk/' + skin]; if (!im?.width) return '';
  if (HEADURL[skin]) return HEADURL[skin];
  const c = mkCanvas(16, 32), x = c.getContext('2d'); drawChar(x, skin, 'down', 1, 0, 0, 1);
  const a = x.getImageData(0, 0, 16, 32).data; let top = 0; while (top < 24 && ![...Array(16)].some((_, i) => a[(top * 16 + i) * 4 + 3] > 20)) top++;
  const o = mkCanvas(72, 72), ox = o.getContext('2d'); ox.imageSmoothingEnabled = false; ox.drawImage(c, 0, Math.max(0, top - 1), 16, 16, 4, 8, 64, 64);
  return HEADURL[skin] = o.toDataURL();
}
const FACEURL = {};
function faceURL(f) { if (f && !IMG['face/' + f]) f = f.split('_')[0]; if (!f || !IMG['face/' + f]) return ''; if (FACEURL[f]) return FACEURL[f]; const c = mkCanvas(64, 64); c.getContext('2d').drawImage(IMG['face/' + f], 64, 0, 64, 64, 0, 0, 64, 64); return FACEURL[f] = c.toDataURL(); }

// ---------- décors (tuiles du projet libre Tuxemon : CC BY, CC BY-SA, CC0)
function blit(ctx, sheet, sx, sy, sw, sh, dx, dy, k) { const im = sheetFor(sheet); if (im) ctx.drawImage(im, sx, sy, sw, sh, dx, dy, sw * k, sh * k); }
const tile = (ctx, sheet, c, r, dx, dy, k) => blit(ctx, sheet, c * 16, r * 16, 16, 16, dx, dy, k);
const OBJ = {
  tree: ['nature', 768, 0, 32, 48], pine: ['nature', 704, 0, 32, 48], treeY: ['nature', 768, 64, 32, 48], pineD: ['nature', 704, 64, 32, 48],
  rock: ['nature', 672, 32, 32, 32], stone: ['nature', 672, 96, 32, 32],
  // une maison par monde (houses2.png : planche Tuxemon recolorée, voir CREDITS.md)
  cabin_w1: ['houses2', 0, 0, 76, 90], cabin_w2: ['houses2', 78, 0, 76, 122], cabin_w3: ['houses2', 156, 0, 62, 43], cabin_w4: ['houses2', 220, 0, 80, 70], cabin_w5: ['houses2', 302, 0, 76, 90],
  cabin_w6: ['houses2', 380, 0, 76, 90], cabin_w7: ['houses2', 458, 0, 62, 45], cabin_w8: ['houses2', 522, 0, 62, 44], cabin_w9: ['houses2', 586, 0, 76, 122], cabin_w10: ['houses2', 664, 0, 62, 45],
  cabin1: ['houses', 112, 304, 80, 96], cabin2: ['houses', 192, 304, 80, 96], cabin3: ['houses', 272, 304, 80, 96],
  tower: ['big', 243, 6, 138, 202],
};
const TREES = ['tree', 'tree', 'pine', 'treeY', 'pineD'];
const TALL = (() => { const c = mkCanvas(16, 16), x = c.getContext('2d'); for (const [a, b] of [[1, 2], [6, 0], [11, 3], [3, 8], [8, 7], [13, 9], [0, 12], [6, 12], [11, 13]]) { x.fillStyle = '#1f6b47'; x.fillRect(a, b + 1, 1, 3); x.fillRect(a + 2, b + 1, 1, 3); x.fillStyle = '#7ed99a'; x.fillRect(a + 1, b, 1, 4); x.fillStyle = '#2e8a5a'; x.fillRect(a, b + 4, 3, 1); } return c; })();
const WALK = '.,=FH';
const MINICOL = { '.': '#4fb77a', ',': '#2e8a5a', '=': '#e2c98e', '~': '#3f6fd2', T: '#1f5a3a', H: '#1f5a3a', F: '#7fd890', S: '#b88a50' };
const hsh = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
function drawGround(ctx, m, ch, x, y, dx, dy, k, wf) {
  if (m.inside) return drawInside(ctx, m, ch, x, y, dx, dy, k);
  const at = (a, b) => m.rows[clamp(b, 0, m.h - 1)][clamp(a, 0, m.w - 1)];
  const h = hsh(x, y), gr = [[1, 3], [2, 3]][h % 2];
  if (ch === '=') { const P2 = (a, b) => at(a, b) === '='; return tile(ctx, 'nature', 19, 23, dx, dy, k); }
  if (ch === '~') {
    const Wt = (a, b) => at(a, b) === '~';
    tile(ctx, 'outdoor', (x + y + wf) & 1 ? 19 : 22, 25, dx, dy, k);
    const c = !Wt(x - 1, y) ? 16 : !Wt(x + 1, y) ? 18 : 17, r = !Wt(x, y - 1) ? 15 : !Wt(x, y + 1) ? 17 : 16;
    if (c !== 17 || r !== 16) tile(ctx, 'outdoor', c, r, dx, dy, k); return;
  }
  if (ch === 'F') return tile(ctx, 'outdoor', 6 + (x & 1), y & 1, dx, dy, k);
  tile(ctx, 'outdoor', gr[0], gr[1], dx, dy, k);
  if (ch === ',') ctx.drawImage(TALL, dx, dy, 16 * k, 16 * k);
  else if (ch === 'S') blit(ctx, 'signs', 32, 0, 16, 16, dx, dy, k);
}

// ---------- cartes
const MAPS = {
  bourg: { name: 'Cendrebourg', bg: 'grass', rows: [
    'TTTTTTTTTTT==TTTTTTTTTTT', 'TTT........==........TTT', 'TT.........==.........TT', 'T..........==..........T', 'T..........==..........T', 'T..........==..........T',
    'T..........==..........T', 'T..........==..........T', 'T....==....==.....==...T', 'T======================T', 'T..........==..........T',
    'T.FF..S....==.....FF...T', 'T..........==..........T', 'T.~~~~~....==..........T', 'T.~~~~~....==...FF.....T', 'T.~~~~~....==..........T', 'TT.........==.........TT', 'TTTTTTTTTTTTTTTTTTTTTTTT'],
    objs: [{ k: 'cabin2', x: 3, y: 2, door: [3, 5], act: 'ysolde', label: "Chez Ysolde" }, { k: 'cabin1', x: 15, y: 2, door: [3, 5], act: 'home', label: 'Ma maison' }],
    warp: (x, y) => y === 0 ? ['route', x - 2, 19, 'up'] : null,
    signs: { '6,11': "Cendrebourg. Ici, la brume s'arrête au portail." } },
  route: { name: 'Route 1', bg: 'forest', rows: [
    'TTTTTTTTT==TTTTTTTTT', 'T,,,,....==....,,,,T', 'T,,,,....==....,,,,T', 'T........==........T', 'TTTTT....==....TTTTT',
    'T,,,,,,,,==,,,,,,,,T', 'T,,,,,,,,==,,,,,,,,T', 'T,,,,,,,,==,,,,,,,,T', 'T........==........T', 'T..S.....==........T',
    'T~~~~~~..==..TTTTTTT', 'T~~~~~~..==..,,,,,,T', 'T........==..,,,,,,T', 'T,,,,,...==..,,,,,,T', 'T,,,,,...==........T',
    'T,,,,,...==....FF..T', 'TTTTTT...==...TTTTTT', 'T,,,,,,,,==,,,,,,,,T', 'T,,,,,,,,==,,,,,,,,T', 'T........==........T', 'TTTTTTTTT==TTTTTTTTT'],
    objs: [{ k: 'rock', x: 15, y: 8 }, { k: 'stone', x: 2, y: 14 }],
    warp: (x, y) => y === 20 ? ['bourg', x + 2, 1, 'down'] : y === 0 ? ['tour', x + 2, 19, 'up'] : null,
    signs: { '3,9': "Route 1. Au nord, la Tour de Brume. Les herbes hautes sont pleines d'Échos." },
    wild: y => y > 12 ? [['musaraille', 2, 4], ['pipeau', 2, 4], ['grignon', 2, 4], ['flaquette', 3, 4], ['caillouche', 3, 4]] : [['musaraille', 4, 6], ['pipeau', 4, 6], ['grignon', 4, 6], ['zinzelle', 4, 6], ['caillouche', 4, 6], ['lampyre', 5, 6], ['brumelin', 5, 7], ['siffloune', 4, 6]] },
  tour: { name: 'Pied de la Tour', bg: 'night_forest', rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTT', 'TT....................TT', 'TT....................TT', 'T......................T', 'T......................T', 'T......................T', 'T......................T',
    'T......................T', 'T......................T', 'T......................T', 'T......................T', 'T......................T', 'T......................T', 'T......................T',
    'T..........==..........T', 'T.FF.......==......FF..T', 'T......S...==..........T', 'T..........==..........T', 'T..........==..........T', 'TT.........==.........TT', 'TTTTTTTTTTT==TTTTTTTTTTT'],
    objs: [{ k: 'tower', x: 7, y: 1, door: [4, 12], act: 'tower' }],
    warp: (x, y) => y === 20 ? ['route', x - 2, 1, 'down'] : null,
    signs: { '7,16': "Tour de Brume. Personne ne sait combien elle a d'étages." } },
};
function prepMap(m) {
  m.w = Math.max(...m.rows.map(r => r.length)); m.rows = m.rows.map(r => r.padEnd(m.w, 'T')); m.h = m.rows.length;
  m.block = new Set(); m.doors = {}; m.objs ||= [];
  for (const o of m.objs) {
    const s = OBJ[o.k]; o.w = Math.ceil(s[3] / 16); o.h = Math.ceil(s[4] / 16);
    for (let y = s[5] ? o.h - s[5] : o.k.startsWith('cabin') ? m.gwall ? 2 : 1 : 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { m.block.add((o.x + x) + ',' + (o.y + y)); if (o.act && !o.door) m.doors[(o.x + x) + ',' + (o.y + y)] = o.act; }
    if (o.door) m.doors[(o.x + o.door[0]) + ',' + (o.y + o.door[1])] = o.act;
  }
}
for (const m of Object.values(MAPS)) prepMap(m);

const RIVAL = { braisille: 'ondelin', ondelin: 'pousson', pousson: 'braisille' };
const NPCS = {
  bourg: [
    { id: 'ysolde', name: 'Ysolde', skin: 'magician', x: 8, y: 8, dir: 'down', talk: async () => {
      save.bag.lanterne = Math.max(save.bag.lanterne, 5); save.bag.potion = Math.max(save.bag.potion, 5); healAll();
      await say(`Ysolde : Te revoilà, ${save.name}. Je soigne tes Échos et je remplis ton sac.`);
      const w = save.story?.wipes || 0;
      if (w && !save.story.consol) { save.story.consol = 1; await say("Ysolde : Elle t'a recraché, hein. Moi aussi, la première fois. J'ai pleuré trois jours."); await say("Ysolde : Ton père est tombé plus souvent que tu ne crois. Il remontait quand même. Mange, dors, et tu y retournes."); }
      else if (save.flags.lina && !save.best && !save.story?.ylina) { (save.story ||= {}).ylina = 1; await say("Ysolde : Lina est venue se plaindre que tu lui as fait peur à ses poissons. Bien joué."); }
      else await say(save.best ? `Ysolde : Étage ${save.best} de la tour... Plus haut que moi à ton âge.` : "Ysolde : La tour, c'est au nord, après la Route 1. Reste sur le chemin, dans les herbes ça mord.");
    } },
    { id: 'vieux', name: 'Vieil Armand', skin: 'monk', x: 20, y: 12, dir: 'left', lines: ["Vieil Armand : Quand j'étais petit, la brume s'arrêtait à la rivière.", "Vieil Armand : Ton père est monté, et il n'est jamais redescendu. N'y va pas en croyant que c'est un jeu."] },
    { id: 'enfant', name: 'Lou', skin: 'childactor', x: 14, y: 15, dir: 'up', lines: ["Lou : Ma sœur dit que le feu craint l'eau, que l'eau craint la plante et que la plante craint le feu.", "Lou : Et l'ombre ? Elle craint le vent, je crois."] },
  ],
  route: [
    { id: 'lina', name: 'Pêcheuse Lina', skin: 'fisher', x: 12, y: 12, dir: 'left', trainer: true, team: () => save.starter === 'braisille' ? [['musaraille', 4], ['pipeau', 4]] : [['flaquette', 4], ['pipeau', 4]],
      pre: 'Tu as fait fuir tout le poisson ! Tu vas me le payer.', post: "D'accord, d'accord... Va pêcher ailleurs.",
      lines: () => [save.story?.wipes ? "Pêcheuse Lina : La tour t'a mis une raclée ? Ça arrive. Mon frère n'a jamais passé le deuxième." : save.best ? `Pêcheuse Lina : Étage ${save.best} ? Moi j'ose même pas mettre un pied dedans.` : "Pêcheuse Lina : Ton père ? Il est parti par là. On l'a jamais revu descendre."] },
  ],
  tour: [
    { id: 'veilleur', name: 'Veilleur Aubin', skin: 'knight', x: 14, y: 15, dir: 'down', talk: async () => { healAll(); await say('Veilleur Aubin : Repose-toi. Tes Échos sont soignés. La tour ne dort jamais, elle.'); await say(pick(["Veilleur Aubin : Ça fait vingt ans que je garde cette porte. J'ai vu ton père passer. Il m'a dit « à demain ».", "Veilleur Aubin : Si t'as peur dedans, c'est normal. Ceux qui ont pas peur, je les revois pas.", "Veilleur Aubin : Le portail violet, au bout de chaque étage. Cherche-le avant de faire le malin.", "Veilleur Aubin : Les coffres, c'est comme les gens. La plupart sont honnêtes. Pas tous."])); } },
    { id: 'mira', name: 'Mira', skin: 'florist', x: 5, y: 17, dir: 'right', lines: ["Mira : On dit qu'il y a au moins cinquante étages. Personne n'est jamais revenu du cinquantième. On ne sauvegarde que tous les dix.", 'Mira : Ouvre les coffres. Certains rendent fou de joie, d\'autres mordent.', 'Mira : Les autres dresseurs que tu croises ici grimpent aussi. Regarde le classement.'] },
  ],
};
const FACES = { 'Noé': 'rogue', 'Dame Brindille': 'florist', 'Marchand Gus': 'miner', 'Coach Théo': 'postboy', 'Veilleuse Ida': 'monk' };
for (const list of Object.values(NPCS)) for (const n of list) FACES[n.name] = n.skin;

// ---------- sauvegarde
let save = null;
const DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]debug\b/.test(location.search); // outils de debug : en local seulement, avec ?debug
const SAVE_KEY = DEV ? 'echos_save_debug' : 'echos_save_v3';
// Remise à zéro du 19/12/2026 : les parties d'avant (v2) sont effacées, tout le monde repart d'une nouvelle partie
if (!DEV) try { if (localStorage.getItem('echos_save_v2') !== null) { localStorage.removeItem('echos_save_v2'); localStorage.removeItem('echos_fin50_vue'); } } catch {}
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } }
function store() { if (save && save.team.length) localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
function healAll() { for (const m of save.team) { m.hp = stat(m, 'hp'); m.mp = maxMp(m); } store(); }
const ITEMS = { potion: ['Potion', 'Soigne 20 PV'], super: ['Super Potion', 'Soigne 60 PV'], plume: ["Plume d'aube", 'Ranime un Écho K.O.'], lanterne: ['Lanterne', 'Capture un Écho sauvage'], grande: ['Grande Lanterne', 'Capture deux fois mieux'], eclat: ['Éclat de brume', 'Un Écho gagne un niveau'] };

// ---------- entrées
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', z: 'up', s: 'down', q: 'left', a: 'left', d: 'right', ' ': 'a', Enter: 'enter', x: 'b', Escape: 'b', Backspace: 'b', Shift: 'run', e: 'w_team', i: 'w_bag', r: 'w_rec', c: 'w_credits', m: 'w_son' };
const keyOf = e => KEYMAP[e.key.length === 1 ? e.key.toLowerCase() : e.key];
const keys = {}, pressed = {};
function press(k) {
  if (k === 'enter') { if (msg || curMenu || mode !== 'world' || lock || performance.now() - msgEnd < 700) k = 'a'; else { const ch = $('#chat'); if (ch.classList.contains('min')) ch.querySelector('.ctog').click(); $('#chat input').focus(); return; } }
  if (msg) { if (k === 'a' || k === 'b') advance(); return; }
  if (k === 'b' && infoOpen()) return closeWin();
  if (curMenu) { curMenu.key(k); return; }
  if (k === 'b' && !$('#win').classList.contains('hidden')) return closeWin();
  if (k === 'w_son') return toggleSound();
  if (k.startsWith('w_') && mode === 'world' && !lock) return openInfo(k.slice(2));
  if (k === 'a' && mode === 'world' && performance.now() - msgEnd < 400) return; // la touche qui ferme un texte ne relance pas la même personne
  pressed[k] = true;
}
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.closest('#chat') && !e.target.value && (e.key === ' ' || ['up', 'down', 'left', 'right'].includes(keyOf(e)))) { e.preventDefault(); e.target.blur(); } // chat vide : les touches de déplacement reviennent au jeu
  else if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
  const k = keyOf(e); if (!k) return;
  e.preventDefault(); if (!e.repeat) press(k); keys[k] = true;
  if (['up', 'down', 'left', 'right'].includes(k)) { P.path = null; P.goal = null; }
});
addEventListener('keyup', e => { const k = keyOf(e); if (k) keys[k] = false; });
$('#dialog').addEventListener('pointerdown', () => press('a'));
$('#bmsg').addEventListener('pointerdown', () => press('a'));
const hit = k => { if (pressed[k]) { pressed[k] = false; return true; } return false; };

// ---------- texte (boîte de dialogue ou message de combat)
let msg = null;
const battleOpen = () => !$('#battle').classList.contains('hidden');
async function say(text, auto = 0) {
  // un seul texte à la fois : on attend le précédent, et on ferme celui qui n'est plus visible
  while (msg) { if (!msg.host.isConnected || msg.host.closest('.hidden')) finishMsg(); else await sleep(40); }
  const inBattle = battleOpen(), host = inBattle ? $('#bmsg') : $('#dialog');
  let who = '', body = text; const m = text.match(/^(.{2,24}?) : (.*)$/);
  if (m && !inBattle) { who = m[1]; body = m[2]; }
  await new Promise(res => { msg = { host, who, text: body, n: 0, res, auto, done: false }; renderMsg(); });
}
function renderMsg() {
  const d = $('#dialog');
  if (msg.host === d) {
    d.classList.remove('hidden');
    // le portrait vient du sprite de celui qui parle : le PNJ présent sur la carte d'abord, sinon son nom
    const sk = !msg.who ? '' : msg.who === save?.name ? save.skin : (npcs().find(n => n.name === msg.who)?.skin || FACES[msg.who]);
    d.querySelector('.face').src = headURL(sk); d.querySelector('.who').textContent = msg.who;
    msg.el = d.querySelector('.text'); msg.el.textContent = ''; d.querySelector('.next').style.visibility = 'hidden';
  } else { msg.host.innerHTML = '<div class="t"></div><span class="next"></span>'; msg.el = msg.host.querySelector('.t'); msg.host.querySelector('.next').style.visibility = 'hidden'; }
}
function advance() { if (!msg) return; if (!msg.done) { msg.n = msg.text.length; return; } finishMsg(); }
let msgEnd = 0;
function finishMsg() { if (!msg) return; msgEnd = performance.now(); clearTimeout(msg.timer); const r = msg.res, host = msg.host; msg = null; if (host === $('#dialog')) host.classList.add('hidden'); r(); }

// ---------- menus et fenêtres
let curMenu = null;
function openWin(title, closable = true, wide = false) {
  const w = $('#win'); w.classList.remove('hidden'); w.classList.toggle('wide', wide);
  w.querySelector('.wtitle span').textContent = title; w.querySelector('.x').style.display = closable ? '' : 'none';
  w.dataset.kind = 'info';
  w.querySelector('.x').onclick = () => w.dataset.kind === 'menu' && curMenu ? curMenu.key('b') : closeWin();
  return w.querySelector('.wbody');
}
function closeWin() { $('#win').classList.add('hidden'); }
const infoOpen = () => !$('#win').classList.contains('hidden') && $('#win').dataset.kind === 'info';
// clic en dehors d'une fenêtre d'info : on la ferme
addEventListener('pointerdown', e => { if (infoOpen() && !e.target.closest('#win .panel, #side, #title .tbody, #hud button')) { closeWin(); e.stopPropagation(); } }, true);
function menu(items, { cols = 2, cancel = false, title = '', wide = false, def } = {}) {
  return new Promise(res => {
    const inBattle = battleOpen();
    const host = inBattle ? $('#bact') : openWin(title || 'Choix', cancel, wide);
    if (!inBattle) $('#win').dataset.kind = 'menu';
    host.innerHTML = '';
    if (!inBattle && typeof sceneFor === 'function') sceneFor(title, host);
    if (inBattle && title) { const t = document.createElement('div'); t.className = 'btitle'; t.textContent = title; host.append(t); }
    let grid = host;
    if (!inBattle) { grid = document.createElement('div'); grid.className = 'grid'; grid.style.gridTemplateColumns = `repeat(${cols},1fr)`; host.append(grid); }
    // un clic qui sert à fermer un dialogue ne doit jamais choisir le bouton qui apparaît dessous
    const t0 = performance.now(), guard = items.length > 1 ? 450 : 250;
    host.classList.add('arming'); setTimeout(() => host.classList.remove('arming'), guard);
    const btns = items.map(it => {
      const b = document.createElement('button'); b.className = 'btn ' + (it.cls || ''); b.innerHTML = it.html || ((typeof iconFor === 'function' ? iconFor(it.label) : '') + esc(it.label)); b.disabled = !!it.disabled;
      if (it.style) b.style.cssText = it.style; b.onclick = () => { if (performance.now() - t0 < guard) return; done(it.value); }; grid.append(b); return b;
    });
    if (cancel) { const b = document.createElement('button'); b.className = 'btn center back'; b.textContent = 'Retour'; b.onclick = () => done(null); host.append(b); }
    const c = inBattle ? 2 : cols;
    let sel = Math.max(0, items.findIndex(i => !i.disabled && (def === undefined || i.value === def)));
    const upd = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel)); upd();
    const move = d => { const n = sel + d; if (n >= 0 && n < items.length) sel = n; upd(); };
    // hors combat : les flèches vont au bouton le plus proche dans cette direction, la souris et Tab déplacent la même sélection
    const va = (dx, dy) => {
      const R = btns.map(b => b.getBoundingClientRect()), o = R[sel], cx = o.x + o.width / 2, cy = o.y + o.height / 2; let best = -1, bd = 1e9;
      R.forEach((q, i) => { if (i === sel || btns[i].disabled) return; const ax = q.x + q.width / 2 - cx, ay = q.y + q.height / 2 - cy, av = ax * dx + ay * dy, co = dx ? Math.abs(ay) : Math.max(0, Math.abs(ax) - (q.width + o.width) / 2 + 8); if (av < 4 || dx && co > 8) return; const s = av + co * 3 + (dy ? Math.abs(ax) * .01 : 0); if (s < bd) { bd = s; best = i; } });
      if (best >= 0) { sel = best; btns[best].scrollIntoView({ block: 'nearest' }); upd(); }
    };
    if (!inBattle) btns.forEach((b, i) => { b.onpointermove = b.onfocus = () => { if (sel !== i && !b.disabled) { sel = i; upd(); } }; });
    const slow = guard;
    curMenu = { key(k) {
      if ((k === 'a' || k === 'b') && performance.now() - t0 < slow) return;
      if (!inBattle && /left|right|up|down/.test(k)) va(k === 'left' ? -1 : k === 'right' ? 1 : 0, k === 'up' ? -1 : k === 'down' ? 1 : 0);
      else if (k === 'left') move(-1); else if (k === 'right') move(1); else if (k === 'up') move(-c); else if (k === 'down') move(c);
      else if (k === 'a' && !items[sel].disabled) done(items[sel].value); else if (k === 'b' && cancel) done(null); else if (k === 'b' && def !== undefined) done(def);
    } };
    function done(v) { if (!curMenu) return; curMenu = null; sfx('menu.ogg', .25); if (inBattle) host.innerHTML = ''; else closeWin(); res(v); }
  });
}
const monBtn = m => `<img src="${icon(m.id)}" alt=""><span>${esc(nm(m))} <small>N.${m.lvl}, ${m.hp}/${stat(m, 'hp')} PV${B ? `, vitesse ${stat(m, 'spd')}${B.foe ? ` (ennemi ${stat(B.foe, 'spd')})` : ''}` : ''}</small></span>`;
function pickMon(title, cancel = true, ok = m => m.hp > 0) {
  return menu(save.team.map((m, i) => ({ html: monBtn(m), value: i, disabled: !ok(m, i) })), { cols: 2, cancel, title });
}

// ---------- état général
let mode = 'title', tick = 0, lock = 0, flash = 0, hover = null, marker = null;
const P = { x: 0, y: 0, tx: 0, ty: 0, prog: 0, moving: false, dir: 'down', step: 0, path: null, goal: null };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const dirTo = (dx, dy) => Object.keys(DIRS).find(k => DIRS[k][0] === dx && DIRS[k][1] === dy);
const map = () => MAPS[save.map];
const npcs = () => NPCS[save.map] || [];
const npcAt = (x, y) => npcs().find(n => n.x === x && n.y === y);
const tileAt = (x, y) => map().rows[y]?.[x] || 'T';
const walkable = (x, y) => WALK.includes(tileAt(x, y)) && !map().block.has(x + ',' + y) && !npcs().some(n => n.x === x && n.y === y && !n.pas) && !dunAt(x, y) && !poPris(x, y); // n.pas : un citoyen qui marche ne barre jamais la route

let scripts = 0; // scripts en cours : une scène qui se termine ne rend jamais un verrou dont le script est déjà fini
async function script(fn) { lock++; scripts++; P.path = null; P.goal = null; try { await fn(); } finally { lock--; scripts--; store(); updateHUD(true); } }
async function fade(fn) { $('#fade').classList.add('on'); await sleep(260); await fn(); $('#fade').classList.remove('on'); }
function place(mapId, x, y, dir) {
  Object.assign(save, { map: mapId, x, y, dir }); Object.assign(P, { x, y, tx: x, ty: y, prog: 0, moving: false, dir, path: null, goal: null });
  $('#mini .zone').textContent = MAPS[mapId].name; if (mapId === 'bourg') refreshFarm(); if (mode !== 'battle') music(mapMusic()); store(); netSend(true); drawMini(true);
}

// ---------- déplacement (clavier + clic)
function findPath(tx, ty, adj) {
  const m = map(), key = (x, y) => y * 1000 + x, prev = new Map([[key(P.x, P.y), -1]]), q = [[P.x, P.y]];
  while (q.length) {
    const [x, y] = q.shift();
    if (adj ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty) {
      const path = []; let k = key(x, y); while (prev.get(k) !== -1) { path.unshift([k % 1000, Math.floor(k / 1000)]); k = prev.get(k); } return path;
    }
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || prev.has(k) || !walkable(nx, ny)) continue;
      prev.set(k, key(x, y)); q.push([nx, ny]);
    }
  }
  return null;
}
function screenToTile(e) {
  const r = cv.getBoundingClientRect(), dpr = cv.width / r.width;
  return [Math.floor(((e.clientX - r.left) * dpr + cam.x) / (16 * Z)), Math.floor(((e.clientY - r.top) * dpr + cam.y) / (16 * Z))];
}
const isTarget = (x, y) => !!(npcAt(x, y) || dunAt(x, y) || map().signs?.[x + ',' + y] || map().doors[x + ',' + y]);
cv.addEventListener('pointermove', e => { if (mode !== 'world' || !save?.team.length) return; hover = screenToTile(e); cv.style.cursor = isTarget(...hover) ? 'help' : 'pointer'; });
cv.addEventListener('pointerdown', e => {
  if (msg) return press('a');
  if (mode !== 'world' || lock || curMenu || !save?.team.length) return;
  $('#chat input').blur();
  const [tx, ty] = screenToTile(e);
  if (tx < 0 || ty < 0 || tx >= map().w || ty >= map().h) return;
  const pl = Object.values(net.others).find(o => o.map === netMap() && Math.round(o.px / 16) === tx && Math.round(o.py / 16) === ty);
  if (pl) return script(() => playerMenu(pl));
  const rd = typeof clickRedirect === 'function' && clickRedirect(tx, ty);
  if (rd) {
    if (P.x === rd[0] && P.y === rd[1] && !P.moving) { P.dir = 'up'; return interact(); }
    const p = findPath(rd[0], rd[1], false); if (p) { P.path = p; P.goal = [rd[0], rd[1] - 1]; marker = { x: rd[0], y: rd[1], t: tick }; return; }
  }
  const target = isTarget(tx, ty), vendeur = npcAt(tx, ty), dv = vendeur && ctrDevant(vendeur);
  if (dv) { if (!dv.p.length && !P.moving) { P.dir = dirTo(Math.sign(dv.c[0] - P.x), Math.sign(dv.c[1] - P.y)) || P.dir; return interact(); } P.path = dv.p; P.goal = dv.c; P.repath = 0; marker = { x: dv.x, y: dv.y, t: tick }; return; }
  // case bloquée (arbre, mur) : on va juste à côté si on peut, sinon petite croix rouge
  const path = target ? findPath(tx, ty, true) : walkable(tx, ty) ? findPath(tx, ty, false) : Math.abs(tx - P.x) + Math.abs(ty - P.y) < 30 ? findPath(tx, ty, true) : null;
  if (path && !target && !walkable(tx, ty)) marker = { x: tx, y: ty, t: tick, bad: 1 };
  if (path && !target && !walkable(tx, ty)) { P.path = path; P.goal = null; P.repath = 0; return; }
  if (!path) { marker = { x: tx, y: ty, t: tick, bad: 1 }; return; } // case inaccessible : petite croix rouge
  P.path = path; P.goal = target ? [tx, ty] : null; P.repath = 0; marker = { x: tx, y: ty, t: tick };
});

function worldUpdate() {
  if (DG && save.map === 'donjon' && mobTick()) return;
  if (P.moving) {
    P.prog += veloOn() ? 1.45 * VELO.vit : keys.run ? 2.4 : 1.45;
    if (P.prog >= 16) { P.x = P.tx; P.y = P.ty; P.prog = 0; P.moving = false; save.x = P.x; save.y = P.y; arrived(); }
    return;
  }
  if (hit('a')) return interact();
  let d = ['up', 'down', 'left', 'right'].find(k => keys[k]), nx, ny;
  if (d) { nx = P.x + DIRS[d][0]; ny = P.y + DIRS[d][1]; }
  else if (P.path?.length) {
    [nx, ny] = P.path[0]; d = dirTo(nx - P.x, ny - P.y);
    if (!d || !walkable(nx, ny)) { // un Écho ou un joueur passe devant : on recalcule le chemin une ou deux fois
      const end = P.path[P.path.length - 1], np = (P.repath = (P.repath || 0) + 1) <= 3 && (P.goal ? findPath(P.goal[0], P.goal[1], true) : findPath(end[0], end[1], false));
      P.path = np || null; if (!np) { P.goal = null; marker = { x: end[0], y: end[1], t: tick, bad: 1 }; } return;
    }
    P.path.shift();
  } else if (P.goal) {
    const [gx, gy] = P.goal; P.goal = null;
    P.dir = dirTo(gx - P.x, gy - P.y) || P.dir;
    return interact();
  } else return;
  P.dir = d; save.dir = d;
  if (walkable(nx, ny)) { P.tx = nx; P.ty = ny; P.moving = true; P.step++; netStep(nx, ny); } else P.path = null;
}
function arrived() {
  if (DG && save.map === 'donjon' && P.x === DG.stairs[0] && P.y === DG.stairs[1]) return script(stairsEvent);
  if (save.map === 'halte' && P.x === HALTE_PORTAL[0] && P.y === HALTE_PORTAL[1]) return script(haltePortal);
  const w = map().warp(P.x, P.y);
  if (w) { lock++; fade(() => place(...w)).then(() => lock--); return; }
  const n = spotted();
  if (n) return script(() => trainerEvent(n, true));
  P.calm = (P.calm || 0) + 1;
  if (tileAt(P.x, P.y) === ',' && P.calm > 6 && Math.random() < .07 && map().wild) {
    P.calm = 0;
    const first = save.map === 'route' && save.team.length + (save.box || []).length < 2 && Math.random() < .6;
    const [id, a, b] = first ? ['grignon', 4, 4] : pick(map().wild(P.y));
    script(() => fight({ wild: mkMon(id, rand(a, b)) }));
  }
}
function spotted() {
  for (const n of npcs()) if (n.trainer && !save.flags[n.id]) {
    const [dx, dy] = DIRS[n.dir];
    for (let i = 1; i <= 5; i++) { const x = n.x + dx * i, y = n.y + dy * i; if (x === P.x && y === P.y) return n; if (!walkable(x, y)) break; }
  }
}
function interact() {
  if (!npcAt(P.x + DIRS[P.dir][0], P.y + DIRS[P.dir][1]) && !dunAt(P.x + DIRS[P.dir][0], P.y + DIRS[P.dir][1])) { const d = Object.keys(DIRS).find(k => npcAt(P.x + DIRS[k][0], P.y + DIRS[k][1]) || dunAt(P.x + DIRS[k][0], P.y + DIRS[k][1])); if (d) P.dir = d; }
  const fx = P.x + DIRS[P.dir][0], fy = P.y + DIRS[P.dir][1], n = npcAt(fx, fy), t = tileAt(fx, fy);
  if (n) return script(async () => {
    n.dir = OPP[P.dir];
    if (n.trainer && !save.flags[n.id]) return trainerEvent(n, false);
    if (n.trainer && typeof n.lines === 'function') { await say(`${n.name} : ${n.post}`); for (const l of n.lines()) await say(l); return; }
    if (n.trainer) return say(`${n.name} : ${n.post}`);
    if (n.talk) return n.talk();
    for (const l of (typeof n.lines === 'function' ? n.lines() : n.lines) || []) await say(l);
  });
  const d = dunAt(fx, fy);
  if (d) return script(() => d.sp ? mobFight(d) : openChest(d));
  const sign = map().signs?.[fx + ',' + fy];
  if (sign) return script(() => say(sign));
  const door = map().doors[fx + ',' + fy];
  if (door === 'tower') return script(towerDoor);
  if (door === 'help') return script(hutEvent);
  if (BUILD_ACT[door]) return script(BUILD_ACT[door]);
  if (door === 'home') { sfx('ok.ogg', .4); return script(() => fade(() => place('maison', 5, 8, 'up'))); }
  if (door === 'lit' || door === 'soin') return script(async () => { healAll(); sfx('niveau.ogg', .35); if (door === 'lit') save.heal = { map: 'bourg', x: 18, y: 8 }; await say(door === 'lit' ? 'Tu fais une sieste. Tes Échos sont soignés.' : 'Une veilleuse soigne tes Échos sans un mot.'); });
  if (door === 'boutique') return script(shop);
  if (door === 'projets') return script(projects);
  if (door === 'ferme') return script(farmEvent);
  if (door === 'pc') return script(async () => { if (!save.home?.pc) return say("Le PC est éteint. Construis-le avec une clé de maison dans ton carnet de projets."); openPC(); });
  if (door === 'altar') return script(altarEvent);
  if (door) return script(async () => { healAll(); save.heal = { map: save.map, x: P.x, y: P.y }; await say(door === 'ysolde' ? "C'est la maison d'Ysolde. Tu te reposes un moment. Tes Échos sont soignés." : 'Ta maison. Tu fais une sieste rapide. Tes Échos sont soignés.'); });
}
async function trainerEvent(n, seen) {
  if (seen) { n.alert = tick; await sleep(800); P.dir = OPP[n.dir]; }
  n.dir = OPP[P.dir];
  await say(`${n.name} : ${n.pre}`);
  const r = await fight({ trainer: { name: n.name, team: n.team().map(([id, l]) => mkMon(id, l)) } });
  if (r === 'win') { save.flags[n.id] = 1; await say(`${n.name} : ${n.post}`); }
}
async function fight(o) {
  const r = await battle(o);
  await evolutions();
  closeBattle();
  if (r === 'lose') {
    healAll(); const h = save.heal || { map: 'bourg', x: 18, y: 8 };
    await fade(() => place(h.map, h.x, h.y, 'down'));
    await say(`${save.name} revient en courant se mettre à l'abri. Tes Échos sont soignés.`);
  }
  store(); return r;
}

// ---------- combat
let B = null, E = null;
const lbl = s => s === 'me' ? nm(B.me) : B.boss ? nm(B.foe) : `${nm(B.foe)} ${B.wild ? 'sauvage' : 'ennemi'}`;
function openBattle() { $('#battle').classList.remove('hidden'); }
function closeBattle() { if (save) delete save.inFight; if (DG && B?.t0) { const d = tick - B.t0; for (const k of ['nextGust', 'nextTide', 'nextElem']) if (DG[k]) DG[k] += d; if (DG.gust) DG.gust.at += d; } $('#battle').classList.add('hidden'); $('#bmsg').innerHTML = ''; $('#bact').innerHTML = ''; B = null; E = null; mode = 'world'; netSend(true); music(mapMusic()); }
async function battle(o) {
  const team = save.team;
  B = { wild: !o.trainer, tr: o.trainer, foeTeam: o.trainer ? o.trainer.team : [o.wild], fi: 0, ally: o.ally, mi: team.findIndex(m => m.hp > 0), st: { me: { atk: 0, def: 0 }, foe: { atk: 0, def: 0 } },
    dh: {}, anim: {}, noRun: o.noRun, boss: o.boss, floor: o.floor, hideMe: true, hideFoe: false, bg: o.bg || (o.floor ? (o.boss ? 'cavern' : 'night_forest') : map().bg) };
  await Promise.race([Promise.all([...B.foeTeam, ...team].map(m => loadMon(m.id))), sleep(4000)]);
  for (const m of B.foeTeam) m.mp ??= maxMp(m);
  B.foe = B.foeTeam[0]; B.me = team[B.mi]; seen(B.foe.id); music(B.mus = o.boss && o.floor ? 'boss' + o.floor : o.boss ? 'boss' : 'combat'); B.dh.foe = B.foe.hp; B.dh.me = B.me.hp;
  mode = 'battle'; P.path = null; save.inFight = B.tr ? 'tr' : 'wild'; store();
  await fade(async () => { openBattle(); B.t0 = tick; });
  netSend(true);
  await sleep(500);
  if (B.boss) await say(`Le gardien ${nm(B.foe)} bloque l'escalier !`);
  else if (B.wild) await say(`Un ${nm(B.foe)} sauvage apparaît !${rarTxt(B.foe)}`);
  else { await say(`${B.tr.name} veut se battre !`); await say(`${B.tr.name} envoie ${nm(B.foe)} !`, 700); }
  await sendOut(B.mi);
  let res;
  while (!res) { const act = await chooseAction(); if (act) res = await runTurn(act); }
  if (res === 'win' && B.tr && !o.floor) { save.bag.potion++; await say(`${B.tr.name} te donne une Potion.`, 1000); }
  await sleep(250);
  return res;
}
async function sendOut(i) {
  B.mi = i; B.me = save.team[i]; B.dh.me = B.me.hp; B.st.me = { atk: 0, def: 0 }; B.anim = {}; B.hideMe = false; B.inT = tick;
  await say(`Vas-y, ${nm(B.me)} !`, 600);
}
async function chooseAction() {
  $('#bmsg').innerHTML = `<div class="t">Que doit faire ${esc(nm(B.me))} ?</div>`;
  const c = await menu([{ label: 'Attaque', value: 'fight', cls: 'c-red center' }, { label: 'Sac', value: 'bag', cls: 'c-yel center' }, { label: 'Échos', value: 'mons', cls: 'c-grn center' }, { label: fuiteTexte(), value: 'run', cls: 'c-blu center' }]);
  if (c === 'fight') {
    const mp = curMp(B.me), list = B.me.moves.map(k => { const [n, t, p] = MOVES[k], c = mpCost(k), ef = p ? eff(t, SP[B.foe.id].types) : 1, et = ef > 1 ? '<em class="ef up">Super efficace</em>' : ef < 1 ? '<em class="ef down">Peu efficace</em>' : ''; const est = p ? Math.max(1, Math.round(hitDmg(rawHit(B.me, B.foe, k, B.st.me.atk, B.st.foe.def) * .925, 'me', t) / stat(B.foe, 'hp') * 100)) : 0;
      return { html: `<span class="mv"><i class="ty" style="background:${TYPES[t][1]}"></i>${esc(n)}${p && t === B.weak ? '<em class="ef up">Fissure</em>' : et}<small>${TYPES[t][0]}, ${p ? 'puiss. ' + p : 'effet'}, ${c ? c + ' PM' : 'gratuit'}${est ? `, ~${Math.min(100, est)} % de ses PV` : ''}</small></span>`, value: k, disabled: c > mp, cls: 'move' }; });
    if (list.every(o => o.disabled)) list.push({ html: '<span>Lutte<small style="color:#fffc">Plus de PM, coup de base</small></span>', value: 'lutte', style: 'background:#8f8a6a' });
    const mv = await menu(list, { cancel: true });
    return mv && { kind: 'move', move: mv };
  }
  if (c === 'bag') {
    const its = Object.keys(ITEMS).filter(k => save.bag[k] > 0 && ITEM_FX[k] && (ITEM_FX[k].heal || ITEM_FX[k].revive || ITEM_FX[k].mana || ITEM_FX[k].ball || ITEM_FX[k].team));
    if (!its.length) { await say('Ton sac est vide.', 900); return null; }
    const cc = k => ITEM_FX[k].ball && B.wild && !B.boss ? ` (${Math.round(catchChance(B.foe, ITEM_FX[k].ball) * 100)} % de chances)` : '';
    const it = await menu(its.map(k => ({ html: `<span>${ITEMS[k][0]} x${save.bag[k]}<small>${ITEMS[k][1]}${cc(k)}</small></span>`, value: k })), { cancel: true });
    if (!it) return null;
    if (ITEM_FX[it].ball) { if (!B.wild || B.boss) { await say(B.boss ? 'Un gardien ne se laisse pas enfermer.' : "On ne capture pas l'Écho d'un dresseur !", 1200); return null; } return { kind: 'item', it }; }
    if (ITEM_FX[it].team) return { kind: 'item', it, ti: 0 };
    if (!save.team.some(itemTarget(it))) { await say(ITEM_FX[it].revive ? "Aucun Écho n'est K.O." : ITEM_FX[it].mana ? 'Tous tes Échos ont leurs PM au maximum.' : (save.team.some(m => m.hp <= 0) ? "Une potion ne relève pas un Écho K.O. Utilise une Plume d'aube : elle ranime un Écho K.O." : 'Tous tes Échos ont déjà leurs PV au maximum.'), 1100); return null; }
    const ti = await pickMon('Sur qui ?', true, itemTarget(it));
    return ti === null ? null : { kind: 'item', it, ti };
  }
  if (c === 'mons') { const i = await pickMon("Changer pour qui ? (ça prend ton tour : l'ennemi frappe le nouvel arrivant)", true, (m, i) => m.hp > 0 && i !== B.mi); return i === null ? null : { kind: 'switch', i }; }
  if (c === 'run') { // fuite interdite : on explique, sans perdre le tour (avant, ça annulait aussi le coup annoncé d'un gardien)
    if (!INTRO.on && (B.tr || B.noRun)) { await say(B.tr ? `On ne fuit pas un combat de dresseur. ${B.tr.name} attend ton coup.` : B.boss ? "On ne fuit pas un gardien : la brume a fermé la sortie. Il faut gagner, ou tomber." : 'Impossible de fuir ici : quelqu\'un compte sur toi.', 1500); return null; }
    return { kind: 'run' };
  }
}
const fuiteTexte = () => { if (INTRO.on || B.tr || B.noRun || typeof fuiteChance !== 'function') return 'Fuite'; const p = Math.round(fuiteChance() * 100); return p < 100 ? `Fuite (${p} %)` : 'Fuite'; };
const sm = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const speed = s => stat(s === 'me' ? B.me : B.foe, 'spd');
// dégâts d'une attaque avant hasard, plafonds et adaptation
function rawHit(A, D, key, sa = 0, sd = 0) {
  const [, t, p] = MOVES[key], d = ((2 * A.lvl / 5 + 2) * p * stat(A, 'atk') * sm(sa) / (stat(D, 'def') * sm(sd))) / 50 + 2;
  return d * (SP[A.id].types.includes(t) ? 1.5 : 1) * eff(t, SP[D.id].types);
}
// l'ennemi choisit avec ce que tu vois aussi : types, PV restants, ses PM. Il ne connaît pas ton action du tour.
function aiPick() {
  const f = B.foe, m = B.me, ok = f.moves.filter(k => mpCost(k) <= curMp(f)), atk = ok.filter(k => MOVES[k][2]);
  if (!atk.length) atk.push('lutte');
  const val = k => { const d = hitDmg(rawHit(f, m, k, B.st.foe.atk, B.st.me.def) * .925, 'foe', MOVES[k][1]); return Math.min(1, d / m.hp) * MOVES[k][3] / 100 + (d * .92 >= m.hp ? .3 * MOVES[k][3] / 100 : 0); };
  const sc = atk.map(k => [k, val(k)]).sort((a, b) => b[1] - a[1]);
  if (B.big) return sc[0][0];
  const soutien = ok.filter(k => { const e = MOVES[k][4]; return e && (e === 'foe-atk' ? B.st.me.atk > -2 : e === 'me+atk' ? B.st.foe.atk < 2 && f.hp > stat(f, 'hp') * .5 : B.st.foe.def < 2); });
  if (soutien.length && sc[0][1] < .6 && !B.sup && Math.random() < .25) { B.sup = 2; return pick(soutien); }
  if (B.sup) B.sup--;
  return Math.random() < (B.boss ? .9 : .75) ? sc[0][0] : pick(sc)[0];
}
async function runTurn(act) {
  const r0 = await runTurn0(act);
  if (B) for (const m of [B.me, B.foe]) if (m && m.hp > 0) m.mp = Math.min(maxMp(m), curMp(m) + CFG.mana.regen);
  store();
  return r0;
}
async function runTurn0(act) {
  const fm = aiPick();
  if (act.kind === 'run') {
    if (B.tr || B.noRun) { await say(B.tr ? 'Impossible de fuir un combat de dresseur !' : 'La brume bloque la sortie !', 1100); return; }
    if (Math.random() < .5 + speed('me') / speed('foe') * .4) { await say('Tu prends la fuite !', 800); return 'run'; }
    await say('Impossible de fuir !', 800);
  } else if (act.kind === 'switch') {
    await say(`Reviens, ${nm(B.me)} !`, 500); B.hideMe = true; await sleep(250); await sendOut(act.i);
  } else if (act.kind === 'item') {
    const r = await useItem(act); if (r) return r;
  } else {
    const meFirst = speed('me') > speed('foe') || (speed('me') === speed('foe') && Math.random() < .5);
    for (const s of meFirst ? ['me', 'foe'] : ['foe', 'me']) { const r = await doMove(s, s === 'me' ? act.move : fm); if (r === 'next') return; if (r) return r; }
    if (B.ally && B.foe.hp > 0) return allyHit();
    return;
  }
  const r = await doMove('foe', fm); if (r === 'next') return; return r;
}
async function useItem({ it, ti }) {
  save.bag[it]--; B.lk = it;
  if (ITEM_FX[it].ball) return throwLantern(ITEM_FX[it].ball, ITEMS[it][0]);
  const m = save.team[ti], txt = applyItem(it, m);
  await until(() => m !== B.me || B.dh.me === m.hp);
  await say(txt, 900);
}
async function throwLantern(mult, name = 'Lanterne') {
  await say(`Tu lances : ${name} !`, 500);
  B.anim.throw = tick; sfx('throw.ogg', .5); await sleep(560); B.lant = true; B.hideFoe = true; flash = tick; await sleep(400);
  const f = B.foe, mx = stat(f, 'hp');
  const p = catchChance(f, mult), ok = Math.random() < p, shakes = ok ? 3 : p > .3 ? rand(1, 2) : rand(0, 1);
  for (let i = 0; i < shakes; i++) { B.anim.shake = tick; await sleep(700); }
  if (ok) {
    B.lantDone = true; seen(f.id, 3); sfx('recrue.ogg', .5); await say(`Et voilà ! ${nm(f)} est capturé !`);
    f.hp = Math.max(1, f.hp); if (f.bon) { const r = f.hp / stat(f, 'hp'); f.bon = {}; f.hp = Math.max(1, Math.round(stat(f, 'hp') * r)); } delete f.kd;
    if (f.lvl > obeyCap()) await say(`Attention : ${nm(f)} est bien plus fort que ton équipe. Tant qu'elle ne l'aura pas rattrapé, il désobéira de temps en temps.`, 1600);
    f.foreign = 1;
    if (save.team.length < 6) { save.team.push(f); await say(`${nm(f)} rejoint ton équipe.`, 900); } else if (save.box.length < boxCap()) { save.box.push(f); await say(`Ton équipe est pleine. ${nm(f)} part dans ta réserve.`, 1200); } else await say(`Ta réserve est pleine (${boxCap()} places). Tu relâches ${nm(f)}. Agrandis-la chez toi.`, 1400);
    return 'caught';
  }
  B.lant = false; B.hideFoe = false; flash = tick;
  await say(shakes ? 'Raté ! Il y était presque...' : `${nm(f)} s'est échappé tout de suite !`, 900);
}
async function doMove(side, key) {
  const A = side === 'me' ? B.me : B.foe, D = side === 'me' ? B.foe : B.me, os = side === 'me' ? 'foe' : 'me', mv = MOVES[key];
  if (side === 'me' && disobeys(A)) { await say(`${nm(A)} n'obéit pas. Il est trop fort pour toi et regarde ailleurs.`, 1100); return; }
  A.mp = Math.max(0, curMp(A) - mpCost(key));
  await say(`${lbl(side)} utilise ${mv[0]} !`, 550);
  if (Math.random() * 100 >= mv[3]) { await say(`Raté ! L'attaque touche ${mv[3]} fois sur 100.`, 900); return; }
  if (mv[4]) {
    const [who, stt] = mv[4].split(/[+-]/), up = mv[4].includes('+'), tgt = who === 'me' ? side : os;
    const cur = B.st[tgt][stt];
    if ((up && cur >= 6) || (!up && cur <= -6)) { await say(`${stt === 'atk' ? 'Son attaque' : 'Sa défense'} est déjà au ${up ? 'maximum' : 'minimum'}. Ça ne fait plus rien.`, 900); return; }
    B.st[tgt][stt] += up ? 1 : -1; B.anim.stat = { side: tgt, up, t: tick };
    await say(`${tgt === 'me' ? nm(B.me) : lbl('foe')} : ${stt === 'atk' ? 'Attaque' : 'Défense'} ${up ? 'augmente' : 'baisse'} ! (aucun dégât, c'est un effet)`, 900); return;
  }
  B.anim.lunge = { side, t: tick }; await sleep(180);
  const e = eff(mv[1], SP[D.id].types), crit = Math.random() < 1 / 16, hp0 = D.hp;
  const d = hitDmg(rawHit(A, D, key, B.st[side].atk, B.st[os].def) * (crit ? 1.5 : 1) * (.85 + Math.random() * .15), side, mv[1]);
  if (side === 'foe' && B.big === 'combo') await say('Deux coups d\'affilée !', 500);
  B.anim.hit = { side: os, t: tick, type: mv[1] }; sfx(TYPE_SFX[mv[1]], .5); D.hp = Math.max(0, D.hp - d); if (typeof hitNum === 'function') hitNum(os, '-' + (hp0 - D.hp), crit ? '#ffd75a' : e > 1 ? '#ff9a6a' : '#fff');
  await until(() => B.dh[os] === D.hp);
  if (crit) await say('Coup critique !', 650);
  if (e > 1) await say("C'est super efficace !", 750); else if (e < 1) await say(`${nm(D)} résiste au type ${TYPES[mv[1]][0]} : seulement ${hp0 - D.hp} PV en moins.`, 900);
  if (side === 'me' && B.weak === mv[1] && B.boss) await say('En plein dans la fissure !', 700);
  if (D.hp <= 0) return faint(os);
}
async function faint(side) {
  B.anim.faint = { side, t: tick }; sfx('faint.ogg', .45); await sleep(450);
  if (side === 'foe') {
    B.hideFoe = true; seen(B.foe.id, 2); await say(`${lbl('foe')} est K.O. !`, 700);
    await gainXp();
    if ((B.tr || B.multi) && B.fi < B.foeTeam.length - 1) {
      B.fi++; B.foe = B.foeTeam[B.fi]; B.dh.foe = B.foe.hp; B.st.foe = { atk: 0, def: 0 }; B.anim = {}; B.hideFoe = false; B.inF = tick;
      seen(B.foe.id); await say(B.tr ? `${B.tr.name} envoie ${nm(B.foe)} !` : `${nm(B.foe)} prend le relais !`, 700); return 'next';
    }
    if (B.tr) await say(`Tu as battu ${B.tr.name} !`);
    return 'win';
  }
  B.hideMe = true; await say(`${nm(B.me)} est K.O. !`, 700);
  if (!save.team.some(m => m.hp > 0)) { await say("Tu n'as plus d'Écho en état de se battre..."); return 'lose'; }
  const i = await pickMon('Qui envoyer ?', false); await sendOut(i); return 'next';
}
async function gainXp() {
  const f = B.foe, m = B.me;
  const g2 = Math.max(1, Math.floor(SP[f.id].xp * f.lvl / 5 * (B.tr ? 1.5 : 1) * clamp((f.lvl / m.lvl) ** 1.5, .5, 3) * (1 + (save.run?.xp || 0) * .25 + (save.home?.dojo ? .2 : 0))));
  await say(`${nm(m)} gagne ${g2} points d'expérience !`, 700);
  m.xp += g2;
  while (m.lvl < 100 && m.xp >= xpFor(m.lvl + 1)) await levelUp(m);
}
async function levelUp(m) {
  const oh = stat(m, 'hp'); m.lvl++; m.hp += stat(m, 'hp') - oh; if (B && m === B.me) B.dh.me = m.hp;
  m.xp = Math.max(m.xp, xpFor(m.lvl));
  sfx('niveau.ogg', .35); await say(`${nm(m)} passe au niveau ${m.lvl} !`, 900);
  for (const [l, k] of SP[m.id].learn) if (l === m.lvl) await learn(m, k);
}
async function learn(m, k) {
  if (m.moves.includes(k)) return;
  if (m.moves.length < 4) { m.moves.push(k); return say(`${nm(m)} apprend ${MOVES[k][0]} !`, 900); }
  flash = tick; sfx('niveau.ogg', .4); await sleep(500);
  await say(`${nm(m)} veut apprendre ${MOVES[k][0]}, mais il connaît déjà 4 attaques.`);
  const desc = mk => `${TYPES[MOVES[mk][1]][0]}, ${MOVES[mk][2] ? 'puiss. ' + MOVES[mk][2] : 'effet'}, ${mpCost(mk)} PM`;
  let i;
  while (true) {
    const p = menu([...m.moves.map((mk, i) => ({ html: `<span>Oublier ${esc(MOVES[mk][0])}<small>${desc(mk)}</small></span>`, value: i, cls: 'c-red' })), { html: `<span>Garder mes attaques<small>Ne pas apprendre ${esc(MOVES[k][0])}</small></span>`, value: -1, cls: 'c-grn center' }], { title: `Nouvelle : ${MOVES[k][0]} (${desc(k)})` });
    setTimeout(() => document.querySelectorAll('#bact button, #win button').forEach(b => { if (!b.disabled) { b.disabled = true; b.dataset.tmp = 1; setTimeout(() => { if (b.dataset.tmp) { b.disabled = false; delete b.dataset.tmp; } }, 800); } }), 0);
    i = await p;
    if (i == null || i < 0) return say(`${nm(m)} n'apprend pas ${MOVES[k][0]}.`, 900);
    const ok = await menu([{ label: `Oui, oublier ${MOVES[m.moves[i]][0]}`, value: 1, cls: 'c-red center' }, { label: 'Non, revenir', value: 0, cls: 'center' }], { title: `Remplacer ${MOVES[m.moves[i]][0]} par ${MOVES[k][0]} ?` });
    if (ok) break;
  }
  const old = MOVES[m.moves[i]][0]; m.moves[i] = k; await say(`${nm(m)} oublie ${old} et apprend ${MOVES[k][0]} !`, 1100);
}
async function evolutions() {
  for (const m of save.team) {
    const ev = SP[m.id].evo; if (!ev || m.lvl < ev[1] || m.hp <= 0) continue;
    openBattle(); E = { from: m.id, to: ev[0], t0: tick + 9999 };
    await say(`Quoi ? ${nm(m)} réagit à la brume !`);
    E.t0 = tick; await sleep(3200);
    const old = nm(m), oh = stat(m, 'hp'); m.id = ev[0]; m.hp += stat(m, 'hp') - oh; E.done = true; flash = tick;
    await say(`${old} est devenu ${nm(m)} !`);
    E = null;
  }
}

async function useOutside(pre) {
  let it = pre;
  if (!it) {
    const its = Object.keys(ITEMS).filter(k => save.bag[k] > 0 && ITEM_FX[k] && !ITEM_FX[k].ball && !ITEM_FX[k].mat);
    if (!its.length) return say('Aucun objet de soin dans ton sac.', 900);
    it = await menu(its.map(k => ({ html: `<span>${ITEMS[k][0]} x${save.bag[k]}<small>${ITEMS[k][1]}</small></span>`, value: k })), { cancel: true, title: 'Sac' });
    if (!it) return;
  }
  const fx = ITEM_FX[it];
  if (!fx.team && !save.team.some(itemTarget(it))) return say(fx.revive ? "Aucun Écho n'est K.O. : rien à ranimer." : fx.heal ? (save.team.some(m => m.hp <= 0) ? "Une potion ne relève pas un Écho K.O. Utilise une Plume d'aube, ou va voir Ysolde au village (ou le Veilleur au pied de la tour) : ils soignent tout, gratuitement." : 'Tous tes Échos ont déjà leurs PV au maximum.') : fx.mana ? 'Tous tes Échos ont déjà leurs PM au maximum.' : fx.lvl ? 'Tes Échos sont tous au niveau 100.' : "Cet objet ne peut servir sur personne pour l'instant.", 1400);
  const ti = fx.team ? 0 : await pickMon('Sur qui ?', true, itemTarget(it));
  if (ti === null) return;
  const m = save.team[ti]; save.bag[it]--;
  if (ITEM_FX[it].lvl) { for (let i = 0; i < ITEM_FX[it].lvl && m.lvl < 100; i++) { m.xp = xpFor(m.lvl + 1); await levelUp(m); } if (mode === 'world') { await evolutions(); if (!B) $('#battle').classList.add('hidden'); } }
  else await say(applyItem(it, m), 900);
  store();
}

// ---------- HUD
const hpCol = r => r > .5 ? '#4fbf8c' : r > .2 ? '#e58a3c' : '#d8452f';
let hudKey = '';
function updateHUD(force) {
  if (!save?.team.length) return;
  const k = JSON.stringify([save.team.map(m => [m.id, m.lvl, m.hp]), save.name, save.best, save.dun?.fl, save.run, save.coins, save.map]);
  if (k === hudKey && !force) return; hudKey = k;
  const p = $('#party');
  p.innerHTML = `<div class="me"><canvas width="16" height="16"></canvas><div><b>${esc(save.name)}</b><small>${save.map === 'halte' ? 'Halte des Dresseurs' : save.dun ? `Étage ${save.dun.fl} : ${THEMES[save.dun.fl].name}` : `Record : étage ${save.best || 0}`}<br><img class="coin" src="img/items/good_penny.png" alt="">${save.coins || 0} pièces${Object.keys(save.run || {}).length ? `<br>${Object.entries(save.run).map(([k, n]) => PERKS[k][0] + (n > 1 ? ' x' + n : '')).join(', ')}` : ''}</small></div></div>` +
    save.team.map((m, i) => { const r = m.hp / stat(m, 'hp'); return `<div class="mon ${i ? '' : 'lead'} ${m.hp ? '' : 'ko'}" data-i="${i}" title="Mettre en tête"><img src="${icon(m.id)}" alt=""><div class="g"><div class="l"><span>${esc(nm(m))}</span><span>N.${m.lvl}</span></div><div class="bar"><i style="width:${r * 100}%;background:${hpCol(r)}"></i></div></div></div>`; }).join('');
  const c = p.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false; drawChar(c, save.skin, 'down', 1, 0, -2, 1);
  p.querySelectorAll('.mon').forEach(el => el.onclick = () => { const i = +el.dataset.i; if (i && !lock && mode === 'world') { save.team.unshift(save.team.splice(i, 1)[0]); store(); updateHUD(true); } });
}
function openInfo(w) {
  if (w === 'team') return openTeam();
  if (w === 'bag') return openBag();
  if (w === 'pc') return save.home?.pc && openPC();
  if (w === 'rec') {
    const b = openWin('Classement de la Tour');
    if (save.best && !net.records.some(r => r.name === save.name)) { net.records.push({ name: save.name, floor: save.best }); net.records.sort((a, b) => b.floor - a.floor); netRecord(); }
    b.classList.add('dalles');
    b.innerHTML = `<div class="hint">Ton record : étage ${save.best || (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY))?.best; } catch {} })() || 0}</div>` + (net.records.length ? net.records.slice(0, 15).map((r, i) => `<div class="row rk${i < 3 ? i + 1 : ''} ${r.name === save?.name ? 'me' : ''}"><b class="rank">${i < 3 ? ico('crown', { c: ['#c9a45c', '#c4ced1', '#a9764e'][i], C: ['#8a6c34', '#8496a0', '#6b4630'][i] }) : i + 1}</b><span class="g">${esc(r.name)}${r.name === save?.name ? ' (toi)' : ''}</span><span class="et">étage ${r.floor}</span></div>`).join('') + (() => { const i = net.records.findIndex(r => r.name === save?.name); return i >= 15 ? `<div class="row me"><b class="rank">${i + 1}</b><span class="g">${esc(save.name)} (toi)</span><span>étage ${net.records[i].floor}</span></div>` : i < 0 && save?.name ? `<div class="hint">Tu n'es pas encore classé : monte au moins d'un étage et passe un portail.</div>` : ''; })() : `<div class="hint">${net.on ? 'Personne encore. Sois le premier.' : 'Classement en ligne indisponible : lance le serveur.'}</div>` + onlineList());
  } else if (w === 'credits') {
    const b = openWin('Crédits');
    b.innerHTML = `<p style="line-height:1.5">Jeu, histoire et noms : Échos d'Aubrume.<br><br>Sprites des monstres, des personnages et fonds de combat : projet libre <a href="https://github.com/Tuxemon/Tuxemon" target="_blank" rel="noopener">Tuxemon</a>, sous licences CC BY-SA 4.0 et CC BY. Auteurs : Mike Bramson, Sanglorian, Leo et la communauté Tuxemon.<br><br>Musiques : JRPG Collection 1 et 2 de Yubatake (CC BY 3.0, OpenGameArt). Bruitages : Kelvin Shadewing (CC BY 3.0), wubitog (CC0), broumbroum (CC BY 3.0), Mike Koenig (CC BY 3.0). Meubles et objets : ArMM1998 et la communauté Tuxemon.<br><br>Police : PKMN RBYGSC de David Fens (FontStruct, licence non commerciale), complétée des accents français. Interface, cadres et icônes : dessinés pour le jeu.<br><br>Meubles des scènes de bâtiments : RPG Town &amp; World Tileset d'Arslan Eren (Pixemith, CC0).<br><br><a href="CREDITS-Tuxemon.md" target="_blank">Liste complète des auteurs</a></p>`;
  }
}
document.querySelectorAll('#hotbar [data-w]').forEach(b => b.onclick = () => { if (b.dataset.w === 'son') return toggleSound(); if (mode === 'world' && !lock) openInfo(b.dataset.w); });
$('#chat form').onsubmit = e => { e.preventDefault(); const i = $('#chat input'); if (i.value.trim()) netChat(i.value); i.value = ''; i.blur(); };
function renderChat() {
  const log = $('#chat .log'); log.innerHTML = '';
  if (!net.on) { const d = document.createElement('div'); d.className = 'sys'; d.textContent = 'Hors ligne : lance le serveur pour jouer avec les autres.'; log.append(d); }
  for (const m of net.chat.slice(-40)) { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = m.name + ' : '; d.append(b, m.text); log.append(d); }
  log.scrollTop = 1e6;
  $('#mini .online').textContent = net.on ? `${Object.keys(net.others).length + 1} dresseur(s) en ligne` : 'Hors ligne';
}
// minicarte : la carte dessinée vue de haut, 4 px par case, centrée sur le joueur
const MINI = { s: 4, ox: 0, oy: 0 };
function miniPlan(m) {
  const th = curTheme(), key = (th?.id || 0) + (m.inside ? 'i' : '');
  if (m.plan && m.plan.r === m.rows && m.plan.key === key) return m.plan;
  const S = 4, c = mkCanvas(m.w * S, m.h * S), x = c.getContext('2d');
  const R = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  // couleurs prises sur le vrai décor (sol de la carte, sprite d'arbre du thème)
  const avg = (im, sx, sy, w, h) => { if (!im) return null; const t = mkCanvas(w, h), tc = t.getContext('2d', { willReadFrequently: true }); tc.drawImage(im, sx, sy, w, h, 0, 0, w, h); const d = tc.getImageData(0, 0, w, h).data; let r = 0, g2 = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; g2 += d[i + 1]; b += d[i + 2]; n++; } return n ? [r / n, g2 / n, b / n] : null; };
  const sh = (c, f) => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * f)))).join(',')})`;
  const gc = groundCache(m, 0), base = {};
  const tcol = (t, tx, ty) => base[t] ||= avg(gc, (tx + GM) * 16, (ty + GM) * 16, 16, 16);
  const tr = OBJ[(th?.trees || TREES)[0]], treeC = avg(sheetFor(tr[0]), tr[1], tr[2], tr[3], tr[4] - 16) || [44, 107, 69];
  const CT = { T1: sh(treeC, .55), T2: sh(treeC, .95), T3: sh(treeC, 1.3) };
  for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
    const t0 = m.rows[ty][tx], bc = t0 === 'T' || t0 === 'H' ? null : tcol(t0, tx, ty);
    if (bc) { const X = tx * S, Y = ty * S, h = hsh(tx, ty); R(X, Y, S, S, sh(bc, 1));
      if (t0 === ',') { R(X + 1, Y + 1, 1, 2, sh(bc, 1.35)); R(X + 3, Y, 1, 2, sh(bc, 1.35)); }
      else if (t0 === '~') { if ((tx + ty) % 3 === 0) R(X, Y + 1, 2, 1, sh(bc, 1.4)); }
      else if (t0 === 'F') { R(X + 1, Y + 1, 1, 1, h % 2 ? '#f2a0c8' : '#f5e06a'); R(X + 3, Y + 2, 1, 1, '#ffffff'); }
      else if (h % 5 === 0) R(X + h % 3, Y + (h >> 3) % 3, 1, 1, sh(bc, 1.15));
      continue; }
    const t = m.rows[ty][tx], X = tx * S, Y = ty * S, h = hsh(tx, ty);
    if (t === '.' || t === 'F') { R(X, Y, S, S, '#4fb77a'); if (h % 5 === 0) R(X + h % 3, Y + (h >> 3) % 3, 1, 1, '#66c98c'); if (t === 'F') { R(X + 1, Y + 1, 1, 1, h % 2 ? '#f2a0c8' : '#f5e06a'); R(X + 3, Y + 2, 1, 1, '#ffffff'); } }
    else if (t === ',') { R(X, Y, S, S, '#2e8a5a'); R(X + 1, Y + 1, 1, 2, '#57c27f'); R(X + 3, Y, 1, 2, '#57c27f'); }
    else if (t === '=' || t === 'S') { R(X, Y, S, S, t === 'S' ? '#c99a5c' : '#dcc38c'); if (h % 4 === 0) R(X + h % 4, Y + (h >> 2) % 4, 1, 1, '#c4a86e'); }
    else if (t === '~') { R(X, Y, S, S, '#3f6fd2'); if ((tx + ty) % 3 === 0) R(X, Y + 1, 2, 1, '#7aa2ee'); }
    else if (t === 'T' || t === 'H') { R(X, Y, S, S, CT.T1); R(X, Y + 1, 4, 2, CT.T2); R(X + 1, Y, 2, 4, CT.T2); R(X + 1, Y + 1, 1, 1, CT.T3); }
    else { R(X, Y, S, S, MINICOL[t] || '#7a5f45'); if (!MINICOL[t]) R(X, Y + 3, S, 1, '#5e4734'); }
  }
  for (const o of m.objs) {
    if (o.deco) continue;
    const X = o.x * S, Y = o.y * S, w = o.w * S, hh = o.h * S;
    if (w >= 12 && hh >= 8) { R(X, Y, w, hh, '#4a2418'); R(X + 1, Y + 1, w - 2, hh - 5, '#a8553c'); R(X + 1, Y + 1 + ((hh - 5) >> 1), w - 2, 1, '#c97a52'); R(X + 1, Y + hh - 4, w - 2, 3, '#d9c39a'); R(X + (w >> 1) - 1, Y + hh - 3, 2, 3, '#4a2c1a'); }
    else { R(X + 1, Y + 1, Math.max(2, w - 2), Math.max(2, hh - 2), '#8a5a30'); R(X + 1, Y + 1, Math.max(2, w - 2), 1, '#b07a44'); }
  }
  let out = c;
  if (th?.filter) { out = mkCanvas(c.width, c.height); const o2 = out.getContext('2d'); o2.filter = th.filter; o2.drawImage(c, 0, 0); }
  m.plan = out; out.r = m.rows; out.key = key; return out;
}
function drawMini(force) {
  if (!save?.team.length || (!force && tick % 2)) return;
  const c = $('#mini canvas'), x = c.getContext('2d'), m = map(), pl0 = miniPlan(m), W = c.width, H = c.height;
  const k = Math.max(1, Math.min(3, Math.round(Math.min(W / pl0.width, H / pl0.height)))), S = MINI.s = 4 * k, pl = { width: pl0.width * k, height: pl0.height * k };
  x.imageSmoothingEnabled = false;
  const fx = P.x + (P.tx - P.x) * P.prog / 16, fy = P.y + (P.ty - P.y) * P.prog / 16;
  const fit = (size, view, p) => size <= view ? Math.round((view - size) / 2) : Math.round(Math.min(0, Math.max(view - size, view / 2 - p * S - S / 2)));
  const ox = MINI.ox = fit(pl.width, W, fx), oy = MINI.oy = fit(pl.height, H, fy);
  x.fillStyle = '#0d1b22'; x.fillRect(0, 0, W, H); x.drawImage(pl0, ox, oy, pl.width, pl.height);
  const R = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), w, h); }, at = (tx, ty) => [ox + tx * S, oy + ty * S];
  const ic = (k, tx, ty) => { const [X, Y] = at(tx, ty); mapIcon(x, k, X + S / 2, Y + S / 2); };
  for (const o of m.objs) if (o.door) ic('door', o.x + o.door[0], o.y + o.door[1]);
  if (DG && save.map === 'donjon') {
    for (const ch of DG.chests) ic('chest', ch.x, ch.y);
    for (const o of DG.mobs) ic(mobIcon(o), o.x, o.y);
    const [X, Y] = at(...DG.stairs); mapIcon(x, 'portal', Math.max(6, Math.min(W - 6, X + S / 2)), Math.max(6, Math.min(H - 6, Y + S / 2)));
  }
  for (const n of npcs()) ic(n.trainer && !save.flags[n.id] ? 'gate' : 'npc', n.x, n.y);
  for (const o of Object.values(net.others)) if (o.map === netMap()) { const [X, Y] = at(o.px / 16, o.py / 16); R(X + S / 2 - 4, Y + S - 2, 8, 2, '#6fe3c1'); drawChar(x, cosSkinOf(o), o.dir || 'down', 1, Math.round(X + S / 2 - 4), Math.round(Y + S - 16), .5); }
  const [X, Y] = at(fx, fy);
  R(X + S / 2 - 5, Y + S - 2, 10, 3, tick % 50 < 25 ? '#7fe7d2' : '#3fa596'); R(X + S / 2 - 4, Y + S - 1, 8, 1, '#0d1b22');
  drawChar(x, cosMoi(), P.dir, 1, Math.round(X + S / 2 - 4 * k), Math.round(Y + S - 16 * k), .5 * k);
}

function onlineList() {
  const os = Object.values(net.others); if (!os.length) return '';
  const where = m => /^d\d+_/.test(m) ? 'Tour, étage ' + m.slice(1).split('_')[0] : MAPS[m]?.name || m;
  return `<div class="hint" style="margin-top:14px">En ligne maintenant</div>` + os.map(o => `<div class="row"><span class="g">${esc(o.name)}</span><span>${esc(where(o.map))}</span></div>`).join('') + `<div class="hint" style="margin-top:8px">Clique sur un joueur près de toi pour lui donner des pièces, un objet ou proposer un échange. Au gardien d'un étage, tu peux l'appeler en renfort.</div>`;
}
// ---------- réseau (multijoueur)
const net = { bubbles: {}, on: false, id: Math.random().toString(36).slice(2, 10), others: {}, records: [], chat: [], last: '' };
function netStart() {
  if (location.protocol === 'file:') return;
  const es = new EventSource('/events?id=' + net.id);
  es.onopen = () => { net.on = true; renderChat(); if (save?.best) netRecord(); };
  es.onerror = () => { net.on = false; };
  es.addEventListener('init', e => { const d = JSON.parse(e.data); net.records = d.records; net.chat = d.chat; if (d.now) net.dt = d.now - Date.now(); renderChat(); window.coRecu?.({ k: 'init' }); });
  es.addEventListener('gu', e => gRecu(JSON.parse(e.data)));
  es.addEventListener('co', e => window.coRecu?.(JSON.parse(e.data)));
  es.addEventListener('dm', e => onDM(JSON.parse(e.data)));
  es.addEventListener('chat', e => { const m = JSON.parse(e.data); bubble(m); net.chat.push(m); if (net.chat.length > 60) net.chat.shift(); renderChat(); });
  es.addEventListener('rec', e => { net.records = JSON.parse(e.data); });
  es.addEventListener('p', e => {
    const seen = new Set(), before = Object.keys(net.others).length;
    for (const p of JSON.parse(e.data)) {
      if (p.id === net.id) continue; seen.add(p.id);
      const o = net.others[p.id] || (net.others[p.id] = { px: p.x * 16, py: p.y * 16, step: 0 });
      netTrail(o, p);
    }
    for (const id in net.others) if (!seen.has(id)) delete net.others[id];
    if (before !== Object.keys(net.others).length) renderChat();
  });
  setInterval(() => netSend(), 150);
}
// trajet : on envoie les dernières cases marchées, les autres rejouent le même chemin même si un message se perd ou arrive en retard
function netStep(x, y) { net.k = (net.k || 0) + 1; (net.tr ||= []).push(x, y); if (net.tr.length > 20) net.tr.splice(0, 2); }
function netTrail(o, p) {
  const wp = o.wp ||= [], same = o.map === p.map, n = (p.k || 0) - (o.k || 0), tr = p.tr || [], end = wp.length ? wp[wp.length - 1] : [o.px / 16, o.py / 16], dir = o.dir;
  const gap = Math.abs(end[0] - p.x) + Math.abs(end[1] - p.y);
  if (!same || o.map === undefined || gap > 20) { o.px = p.x * 16; o.py = p.y * 16; wp.length = 0; } // autre étage : là, on saute
  else if (n > 0 && n * 2 <= tr.length && tr[tr.length - 2] === p.x && tr[tr.length - 1] === p.y) for (let i = tr.length - n * 2; i < tr.length; i += 2) wp.push([tr[i], tr[i + 1]]);
  else if (gap) wp.push([p.x, p.y]);
  Object.assign(o, p); o.nd = p.dir; if (wp.length) o.dir = dir || p.dir;
}
function netGlide(o) {
  const wp = o.wp || []; let R = 0, x = o.px, y = o.py;
  for (const [a, b] of wp) { R += Math.abs(a * 16 - x) + Math.abs(b * 16 - y); x = a * 16; y = b * 16; }
  if (!R) { wp.length = 0; o.idle = (o.idle || 0) + 1; if (o.idle > 10) { o.mov = false; o.v = 1.3; o.dir = o.nd || o.dir; } return; }
  o.idle = 0; o.mov = true; o.v = (o.v || 1.3) + (clamp(R / 18, 1.2, 6) - (o.v || 1.3)) * .12; o.step += .055 * o.v; // plus il est en retard, plus il presse le pas
  for (let s = o.v; s > 0 && wp.length;) {
    const dx = wp[0][0] * 16 - o.px, dy = wp[0][1] * 16 - o.py;
    if (!dx && !dy) { wp.shift(); continue; }
    if (dx) { const m = clamp(dx, -s, s); o.px += m; s -= Math.abs(m); o.dir = dx > 0 ? 'right' : 'left'; } else { const m = clamp(dy, -s, s); o.py += m; s -= Math.abs(m); o.dir = dy > 0 ? 'down' : 'up'; }
  }
}
function netSend(force) {
  if (!net.on || !save?.team.length) return;
  const d = { id: net.id, name: save.name, map: netMap(), x: P.moving ? P.tx : P.x, y: P.moving ? P.ty : P.y, dir: P.dir, c: save.skin, b: mode === 'battle', l: lead()?.id, lv: lead()?.lvl };
  const s = JSON.stringify(d); if (s === net.last && !force && Date.now() - (net.lt || 0) < 3000) return; net.last = s; net.lt = Date.now();
  fetch('/state', { method: 'POST', body: s }).catch(() => {});
}
function netChat(text) { fetch('/chat', { method: 'POST', body: JSON.stringify({ name: save.name, text }) }).catch(() => {}); }
function netRecord() { if (net.on) fetch('/record', { method: 'POST', body: JSON.stringify({ name: save.name, floor: save.best }) }).catch(() => {}); }

// ---------- boucle
let last = 0, acc = 0, Z = 3;
const cam = { x: 0, y: 0 };
// ---------- qualité graphique : auto (selon le navigateur et la machine), petit PC, moyen, gros PC
const NAV = (() => { const u = navigator.userAgent; return /Firefox\//.test(u) ? 'Firefox' : /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Autre'; })();
const GPU = (() => { try { const c = document.createElement('canvas').getContext('webgl'), e = c?.getExtension('WEBGL_debug_renderer_info'); return c ? String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)) : 'aucun'; } catch { return 'aucun'; } })();
const GFX_LV = { low: { px: 1.35e6, dpr: 1, fps: 30, fog: 3, part: .4, glow: 0 }, mid: { px: 2.4e6, dpr: 1.5, fps: 60, fog: 5, part: .7, glow: 1 }, high: { px: 4.2e6, dpr: 2, fps: 60, fog: 7, part: 1, glow: 1 } };
const GFX_ORDER = ['low', 'mid', 'high'];
function autoGfx() {
  const soft = /swiftshader|llvmpipe|software|basic render|aucun/i.test(GPU), cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8;
  if (soft || cores <= 2 || mem <= 2) return 'low';
  // Firefox et Safari dessinent les dégradés du canvas plus lentement que Chrome et Edge
  if (cores <= 4 || mem <= 4 || NAV === 'Firefox' || NAV === 'Safari') return 'mid';
  return 'high';
}
const GFX = { pick: (() => { try { return JSON.parse(localStorage.getItem('echos_reglages'))?.gfx || 'auto'; } catch { return 'auto'; } })(), down: null, ft: [] };
function setGfx(p) { GFX.pick = p; GFX.key = p === 'auto' ? (GFX.down || autoGfx()) : p; Object.assign(GFX, GFX_LV[GFX.key]); GFX.ft = []; if (typeof resize === 'function' && cv) resize(); }
// en auto : si le jeu rame plusieurs secondes, on descend d'un cran
function gfxWatch(dt) {
  if (GFX.pick !== 'auto' || GFX.key === 'low' || document.hidden || dt > 250) return;
  GFX.ft.push(dt); if (GFX.ft.length < 240) return;
  const avg = GFX.ft.reduce((a, b) => a + b, 0) / GFX.ft.length; GFX.ft = [];
  if (avg > 1000 / GFX.fps * 1.6) { GFX.down = GFX_ORDER[GFX_ORDER.indexOf(GFX.key) - 1]; setGfx('auto'); }
}
// le même cadrage quel que soit le réglage : on baisse la finesse par crans entiers, donc chaque pixel du jeu garde la même taille à l'écran
function resize() {
  let d = Math.min(devicePixelRatio || 1, GFX.dpr || 2); const px = GFX.px || 4.2e6, k = Math.max(2, Math.round(innerHeight * d / (16 * 14))); Z = k;
  while (Z > 2 && innerWidth * innerHeight * (d * Z / k) ** 2 > px) Z--; d *= Z / k; cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d);
}
addEventListener('resize', resize); setGfx(GFX.pick);
function loop(t) {
  const dt = t - last; acc += Math.min(100, dt); last = t;
  requestAnimationFrame(loop);
  try { while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; tick++; } if (t - (loop.dt || 0) >= 1000 / GFX.fps - 3) { gfxWatch(t - (loop.dt || t)); loop.dt = t; draw(); } } catch (e) { acc = 0; if (!loop.err) { loop.err = 1; console.error(e); } }
}
function update() {
  if (msg && !msg.done) {
    msg.n += window.TXT_SPD || 1.4; msg.el.textContent = msg.text.slice(0, Math.floor(msg.n));
    if (msg.n >= msg.text.length) {
      msg.done = true; msg.el.textContent = msg.text;
      const nx = msg.host.querySelector('.next'); if (nx && !msg.auto) nx.style.visibility = 'visible';
      if (msg.auto) { const m = msg; m.timer = setTimeout(() => { if (msg === m) finishMsg(); }, m.auto); }
    }
  }
  if (mode === 'world' && save?.team.length && !msg && !curMenu && !lock) worldUpdate();
  for (const o of Object.values(net.others)) netGlide(o);
  if (DG && save?.map === 'donjon') for (const o of DG.mobs) if (o.t < 1.25) o.t = Math.min(1.25, o.t + 1 / (o.stepF || 11));
  if (B && B.me && B.foe) for (const s of ['me', 'foe']) {
    const m = s === 'me' ? B.me : B.foe, mx = stat(m, 'hp'), d = m.hp - B.dh[s];
    if (d) B.dh[s] += clamp(d, -Math.max(.5, mx / 50), Math.max(.5, mx / 50)); if (Math.abs(m.hp - B.dh[s]) < .5) B.dh[s] = m.hp;
  }
  if (save?.team.length) { updateHUD(); drawMini(); }
  storyTick();
}

// ---------- dessin du monde
function draw() {
  g.imageSmoothingEnabled = false;
  if (save && MAPS[save.map]) drawWorld(); else { g.fillStyle = '#0e0c16'; g.fillRect(0, 0, cv.width, cv.height); }
  if (battleOpen()) drawBattle();
}
function drawWorld() {
  const m = map(), T = 16 * Z;
  const ppx = (P.x * 16 + (P.tx - P.x) * P.prog) * Z, ppy = (P.y * 16 + (P.ty - P.y) * P.prog) * Z;
  if (CS.cam) { cam.x = Math.round(CS.cam[0] * T + T / 2 - cv.width / 2); cam.y = Math.round(CS.cam[1] * T + T / 2 - cv.height / 2); }
  else if (!save.team.length) { cam.x = Math.round((m.w * T - cv.width) / 2 + Math.sin(tick / 400) * T * 3); cam.y = Math.round((m.h * T - cv.height) / 2); }
  else { cam.x = Math.round(ppx + T / 2 - cv.width / 2); cam.y = Math.round(ppy + T / 2 - cv.height / 2); }
  window.ATMO?.cam(T);
  const wf = Math.floor(tick / 50) % 2;
  const x0 = Math.floor(cam.x / T) - 1, x1 = Math.floor((cam.x + cv.width) / T) + 1, y0 = Math.floor(cam.y / T) - 1, y1 = Math.floor((cam.y + cv.height) / T) + 3;
  drawGroundFast(m, x0, y0, x1, y1, T, wf);
  if (hover && mode === 'world' && !lock && save.team.length) { g.strokeStyle = isTarget(...hover) ? '#7fe7d2cc' : '#ffffff55'; g.lineWidth = Z; g.strokeRect(hover[0] * T - cam.x + Z / 2, hover[1] * T - cam.y + Z / 2, T - Z, T - Z); }
  if (marker?.bad && tick - marker.t < 36) { const cx = marker.x * T - cam.x + T / 2, cy = marker.y * T - cam.y + T / 2, r = T * .25; g.strokeStyle = `rgba(232,72,56,${1 - (tick - marker.t) / 36})`; g.lineWidth = Z * 1.5; g.beginPath(); g.moveTo(cx - r, cy - r); g.lineTo(cx + r, cy + r); g.moveTo(cx + r, cy - r); g.lineTo(cx - r, cy + r); g.stroke(); }
  else if (marker && !marker.bad && (P.path?.length || P.goal || P.moving)) { const k = (tick - marker.t) % 40 / 40; g.strokeStyle = `rgba(127,231,210,${1 - k})`; g.lineWidth = Z; g.beginPath(); g.ellipse(marker.x * T - cam.x + T / 2, marker.y * T - cam.y + T * .75, T * .2 + k * T * .3, T * .1 + k * T * .15, 0, 0, 7); g.stroke(); }
  const ents = [];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if ((tileAt(tx, ty) === 'T' || tileAt(tx, ty) === 'H') && !m.inside) ents.push({ y: ty * 16 - (m.gwall?.has(tx + ',' + ty) ? 17 : 1), tree: (curTheme()?.trees || TREES)[hsh(tx, ty) % (curTheme()?.trees || TREES).length], tx, ty });
  for (const o of m.objs) ents.push({ y: o.deco === 2 ? o.y * 16 + .5 : o.deco ? -1e9 : (o.y + o.h - 1) * 16, obj: o });
  const portal = DG && save.map === 'donjon' ? DG.stairs : save.map === 'halte' ? HALTE_PORTAL : null;
  if (portal) {
    const [sx, sy] = portal, k = (Math.sin(tick / 15) + 1) / 2, cx = sx * T - cam.x + T / 2, cy = sy * T - cam.y + T / 2, el = (r, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, r, r * .7, 0, 0, 7); g.fill(); };
    if (typeof drawPortalPx === 'function') drawPortalPx(cx, sy * T - cam.y + T, T); else { el(T * .62, `rgba(150,110,255,${.3 + k * .3})`); el(T * .46, '#2a1850'); el(T * (.12 + k * .22), '#b9a0ff'); }
    if (DG && save.map === 'donjon') { for (const c of DG.chests) ents.push({ y: c.y * 16, chest: c }); for (const o of DG.mobs) ents.push({ y: mobPos(o)[1], mob: o }); }
  }
  if (save.map === 'nuit') for (const p of LAMPS) ents.push({ y: p[1] * 16, lamp: p });
  m.ents?.(ents, T);
  for (const n of npcs()) if (!n.dedans && !(m.city && horsVue(n))) ents.push({ x: n.px ?? n.x * 16, y: n.py ?? n.y * 16, skin: n.skin, dir: n.dir, f: n.f ?? 1, name: n.nolabel ? '' : n.name + (n.role ? ', ' + n.role : ''), n0: n.name, bu: n.bu, npc: true, quete: n.quete && n.quete(), alert: n.alert && tick - n.alert < 70, foe: n.trainer && !save.flags?.[n.id] });
  for (const o of Object.values(net.others)) if (o.map === netMap()) ents.push({ x: o.px, y: o.py, skin: cosSkinOf(o), velo: o.bk, aura: cosAura(o.cs), titre: o.gt, dir: o.dir || 'down', f: o.mov ? [0, 1, 2, 1][Math.floor(o.step * 2) % 4] : 1, name: o.name, b: o.b, dr: o.dr });
  if (save.team.length && !P.hide) ents.push({ x: ppx / Z, y: ppy / Z, skin: cosMoi(), velo: veloOn() && cosDe('b'), aura: cosDe('a'), titre: gTitre(), dir: P.dir, f: P.moving ? [0, 1, 2, 1][Math.floor((P.step * 16 + P.prog) / 8) % 4] : 1, name: save.name, me: true, dr: CAFE.drink && Date.now() < CAFE.drinkEnd ? CAFE.drink : '' });
  if (typeof compEnts === 'function') compEnts(ents);
  ents.sort((a, b) => a.y - b.y);
  const behind = ents.filter(e => e.skin).map(e => [e.x, e.y]);
  const labels = [];
  for (const e of ents) {
    if (e.fn) { e.fn(T); continue; }
    if (e.tree && window.ATMO?.hideTree(m, e.tx, e.ty)) continue; // vide autour des îles
    if (e.tree && m.gwall?.has(e.tx + ',' + e.ty)) { const s = OBJ.stone; blit(g, s[0], s[1], s[2], s[3], s[4], (e.tx * 16 - 8) * Z - cam.x, (e.ty * 16 + 17 - s[4]) * Z - cam.y, Z); continue; }
    if (e.tree) { const s = OBJ[e.tree], hid = behind.some(([x, y]) => Math.abs(x - e.tx * 16) < 22 && y < e.ty * 16 && y > e.ty * 16 - 44); if (hid) g.globalAlpha = .45; if (tileAt(e.tx, e.ty) === 'H') g.globalAlpha = .5; const op = (x, y) => tileAt(x, y) !== 'T', l = op(e.tx - 1, e.ty), r = op(e.tx + 1, e.ty);
      if (((l && r) || (op(e.tx, e.ty - 1) && op(e.tx, e.ty + 1))) && typeof bushSheet === 'function' && bushSheet()) { const b = DECO[['bush', 'bush_flowers', 'bush_berries'][hsh(e.tx, e.ty) % 3]]; g.drawImage(bushSheet(), b[0], b[1], 16, 16, e.tx * T - cam.x, e.ty * T - cam.y, T, T); g.globalAlpha = 1; continue; }
      (window.ATMO?.tree || ((s, x, y) => blit(g, s[0], s[1], s[2], s[3], s[4], x, y, Z)))(s, (e.tx * 16 - (l && !r ? 0 : r && !l ? 16 : 8)) * Z - cam.x, (e.ty * 16 + (op(e.tx, e.ty + 1) ? 20 : op(e.tx, e.ty - 1) ? 48 : 22) - s[4]) * Z - cam.y, e.tx, e.ty); g.globalAlpha = 1; continue; }
    if (e.lamp) { drawLamp(e.lamp); continue; }
    if (e.chest) { drawChest(e.chest, T); continue; }
    if (e.mob) { drawMob(e.mob, labels, T); continue; }
    if (e.obj) { const o = e.obj, s = OBJ[o.k], hid = o.h > 2 && behind.some(([x, y]) => x > o.x * 16 - 12 && x < (o.x + o.w) * 16 - 4 && y < (o.y + o.h - 1) * 16 && y > o.y * 16 - 20); if (hid) g.globalAlpha = .45; blit(g, s[0], s[1], s[2], s[3], s[4], (o.x * 16 + (o.w * 16 - s[3]) / 2) * Z - cam.x, ((o.y + o.h) * 16 - s[4] - (o.deco === 2 ? 4 : 0) + (FLOT[o.k] ? flotDy(o) : 0)) * Z - cam.y, Z); g.globalAlpha = 1; if (FLOT[o.k]) flotEcume(o); if (o.label) drawSign(o); continue; }
    const x = Math.round(e.x * Z - cam.x), y = Math.round(e.y * Z - cam.y);
    if (e.velo) { veloDraw(e, x, y, T); labels.push([e, x, y - 2 * Z]); continue; }
    if (e.aura) auraDraw(e, x, y, T);
    // assis (poses.js) : vrai quand c'est dessiné, un nombre quand il attend debout devant une place prise
    const pose = poDessine(e, x, y, T, m); if (pose === true) { labels.push([e, x, y]); continue; } const yp = pose ?? y;
    window.ATMO?.shadow(e, x, yp, T);
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x + T / 2, yp + T * .88, T * .32, T * .12, 0, 0, 7); g.fill();
    (window.ATMO?.char || ((e, x, y, k) => drawChar(g, e.skin, e.dir, e.f, x, y, k)))(e, x, yp - T, Z);
    if (m.rows[Math.round(e.y / 16)]?.[Math.round(e.x / 16)] === ',') g.drawImage(TALL, 0, 9, 16, 7, x, y + 9 * Z, T, 7 * Z);
    labels.push([e, x, y]);
  }
  if (curTheme()) drawMood(curTheme()); else window.ATMO?.out();
  storyDraw();
  g.textAlign = 'center'; g.textBaseline = 'bottom';
  const fs = 8 * Math.max(1, Math.round(4 * Z / 8)), placed = [];
  for (const [e, x, y0] of labels.sort((a, b) => (b[0].me ? 1 : 0) - (a[0].me ? 1 : 0))) {
    if (!e.name) continue;
    if (e.npc && !e.alert && Math.abs(e.x / 16 - P.x) + Math.abs(e.y / 16 - P.y) > 6) continue; // noms des PNJ lointains masqués
    let y = e.foe && !e.npc ? y0 : y0 + Math.round(T * .58);
    g.font = `${fs}px ${FONT}`;
    // deux joueurs côte à côte : la deuxième plaque monte d'un cran au lieu de disparaître
    if (!e.me && !e.npc && !e.foe) { const w = g.measureText(e.name + (e.b ? ' (en combat)' : '')).width + fs, rx = x + T / 2 - w / 2; for (let i = 0; i < 3 && placed.some(r => rx < r[0] + r[2] && rx + w > r[0] && y - T - fs * 1.5 < r[1] + fs * 1.3 && y - T - fs * .2 > r[1]); i++) y -= fs * 1.5; }
    if (e.titre) titreDraw(e.titre, x + T / 2, y - T - fs * 1.5, fs);
    const label = e.name + (e.b ? ' (en combat)' : ''), w = g.measureText(label).width + fs, rx = x + T / 2 - w / 2, ry = y - T - fs * 1.5;
    if (!e.me && placed.some(r => rx < r[0] + r[2] && rx + w > r[0] && ry < r[1] + fs * 1.3 && ry + fs * 1.3 > r[1])) continue; // pas de plaques qui se chevauchent
    placed.push([rx, ry, w]);
    g.fillStyle = 'rgba(13,27,34,.82)'; g.fillRect(x + T / 2 - w / 2, y - T - fs * 1.5, w, fs * 1.3);
    g.fillStyle = e.me ? '#7fe7d2' : e.foe ? '#f0998a' : '#efe4c8'; g.fillText(label, x + T / 2, y - T - fs * .25);
    const bu = net.bubbles[e.name]; if (bu && !e.npc && Date.now() < bu.until) drawBubble(bu, x + T / 2, y - T - fs * (e.titre ? 2.9 : 1.7), fs);
    if (e.alert) { g.font = `${fs * 2}px ${FONT}`; g.fillStyle = '#e84838'; g.fillText('!', x + T / 2, y - T - fs * 1.7); }
  }
  qmDessine(T);
}

// ---------- dessin du combat (canvas 768x324, fond x3)
function drawBattle() {
  if (B && (!B.me || !B.foe)) return;
  const c = bg, W = 768, Hh = 324; c.imageSmoothingEnabled = false;
  if (E) {
    c.fillStyle = '#100c1c'; c.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(160,130,230,${.05 + .03 * Math.sin(tick / 20 + i)})`; c.beginPath(); c.arc(W / 2, Hh / 2, 30 + i * 24 + (tick % 24), 0, 7); c.fill(); }
    const t = tick - E.t0, per = Math.max(4, 40 - t / 6), id = E.done ? E.to : Math.floor(t / per) % 2 ? E.to : E.from;
    if (E.done || t < 0) c.drawImage(monSheet(id), 0, 0, 64, 64, W / 2 - 128, Hh / 2 - 140, 256, 256); else c.drawImage(silhouette(id), W / 2 - 128, Hh / 2 - 140, 256, 256);
    hidePlates(); return;
  }
  if (!B) { hidePlates(); return; }
  const im = IMG['bg/' + B.bg]; if (im) c.drawImage(im, 0, 0, W, Hh); else { c.fillStyle = '#3a5'; c.fillRect(0, 0, W, Hh); }
  if (B.floor) { c.fillStyle = '#1a103070'; c.fillRect(0, 0, W, Hh); }
  const slide = Math.max(0, 30 - (tick - B.t0)) * 14;
  const shadow = (x, y, rx) => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(x, y, rx, rx * .22, 0, 0, 7); c.fill(); };
  shadow(560 - slide, 180, 90); shadow(200 + slide, 296, 110);
  const sf = B.inF && tick - B.inF < 16 ? (16 - (tick - B.inF)) * 12 : 0;
  if (!B.hideFoe) monDraw(B.foe.id, false, 560 - slide + sf, 188, 2.6, 'foe');
  if (B.lant) { let lx = 560; if (B.anim.shake && tick - B.anim.shake < 24) lx += Math.sin((tick - B.anim.shake) / 3) * 8; battleLantern(lx, 178); }
  else if (B.anim.throw && tick - B.anim.throw < 34) { const p = (tick - B.anim.throw) / 34; battleLantern(170 + 390 * p, 280 - 70 * p - Math.sin(p * Math.PI) * 140); }
  const si = B.inT && tick - B.inT < 16 ? (16 - (tick - B.inT)) * 14 : 0;
  if (!B.hideMe) monDraw(B.me.id, true, 200 - si + slide, 302, 3, 'me');
  battleFx(c);
  const f = tick - flash; if (f < 12 && !CALM.matches) { c.fillStyle = `rgba(255,255,255,${1 - f / 12})`; c.fillRect(0, 0, W, Hh); }
  plates();
}
function monDraw(id, back, x, y, k, side) {
  const c = bg, a = B.anim, el = t => tick - t, sheet = monSheet(id); if (!sheet) return;
  if (a.hit?.side === side && el(a.hit.t) < 30 && Math.floor(el(a.hit.t) / 4) % 2) return;
  if (a.lunge?.side === side && el(a.lunge.t) < 12) x += (side === 'me' ? 1 : -1) * Math.sin(el(a.lunge.t) / 12 * Math.PI) * 30;
  const s = 64 * k, bob = Math.round(Math.sin(tick / 25 + (side === 'me' ? 1 : 0)) * 2);
  if (a.faint?.side === side) { const p = Math.min(1, el(a.faint.t) / 20); c.save(); c.beginPath(); c.rect(0, 0, 768, y); c.clip(); c.globalAlpha = 1 - p * .5; c.drawImage(sheet, back ? 64 : 0, 0, 64, 64, x - s / 2, y - s + s * p, s, s); c.restore(); c.globalAlpha = 1; return; }
  c.drawImage(sheet, back ? 64 : 0, 0, 64, 64, x - s / 2, y - s + bob, s, s);
  if (a.hit?.side === side && el(a.hit.t) < 14) { c.globalAlpha = .5 * (1 - el(a.hit.t) / 14); c.fillStyle = TYPES[a.hit.type]?.[1] || '#fff'; c.beginPath(); c.arc(x, y - s / 2, s * .35 + el(a.hit.t) * 4, 0, 7); c.fill(); c.globalAlpha = 1; }
  if (a.stat?.side === side && el(a.stat.t) < 40) { c.globalAlpha = .55 * (1 - el(a.stat.t) / 40); c.fillStyle = a.stat.up ? '#f86040' : '#4080f8'; for (let i = 0; i < 6; i++) c.fillRect(x - s / 2 + i * s / 6, y - s + ((el(a.stat.t) * (a.stat.up ? -4 : 4) + i * 30) % s + s) % s, 8, 22); c.globalAlpha = 1; }
}
const plateEl = { foe: $('.plate.foe'), me: $('.plate.me') };
function hidePlates() { plateEl.foe.style.visibility = plateEl.me.style.visibility = 'hidden'; $('.floor').textContent = ''; }
function plates() {
  const show = tick - B.t0 > 30;
  for (const s of ['foe', 'me']) {
    const m = s === 'me' ? B.me : B.foe, el = plateEl[s], mx = stat(m, 'hp'), r = clamp(B.dh[s] / mx, 0, 1);
    el.style.visibility = show && !(s === 'me' ? B.hideMe : B.hideFoe && !B.lant) ? 'visible' : 'hidden';
    el.querySelector('.nm span').textContent = nm(m); el.querySelector('.nm em').textContent = 'N.' + m.lvl;
    const i = el.querySelector('.hp i'); i.style.width = r * 100 + '%'; i.style.background = hpCol(r);
    el.querySelector('.mp i').style.width = clamp(curMp(m) / maxMp(m), 0, 1) * 100 + '%'; el.querySelector('.mp b').textContent = curMp(m) + ' PM';
    if (s === 'me') { el.querySelector('.num').textContent = `${curMp(m)}/${maxMp(m)} PM  ${Math.ceil(B.dh.me)}/${mx} PV`; el.querySelector('.xp i').style.width = clamp((m.xp - xpFor(m.lvl)) / (xpFor(m.lvl + 1) - xpFor(m.lvl)), 0, 1) * 100 + '%'; }
    else {
      const t = SP[m.id].types.join(); if (el.dataset.t !== t) { el.dataset.t = t; el.querySelector('.types').innerHTML = tags(SP[m.id].types); }
      const d = B.tr && B.foeTeam.length > 1 ? B.foeTeam.map(x => `<i class="${x.hp > 0 ? '' : 'ko'}"></i>`).join('') : ''; if (el.dataset.d !== d) { el.dataset.d = d; el.querySelector('.dots').innerHTML = d; }
    }
  }
  $('.floor').textContent = B.floor ? 'Étage ' + B.floor : '';
}

// ---------- titre et intro
async function title() {
  mode = 'title'; save = { map: 'bourg', team: [], flags: {} };
  $('#hud').classList.add('hidden'); $('#title').classList.remove('hidden');
  const old = loadSave(), tb = $('#title .tbody');
  const choice = await new Promise(res => {
    tb.innerHTML = (old ? `<button class="btn gold" data-v="cont"><span>Continuer<small>${esc(old.name)}, record étage ${old.best || 0}</small></span></button>` : '') + '<button class="btn center" data-v="new">Nouvelle partie</button><button class="btn center" data-v="rec">Classement</button>';
    tb.querySelectorAll('button').forEach(b => b.onclick = () => b.dataset.v === 'rec' ? openInfo('rec') : res(b.dataset.v));
    curMenu = { key: k => { if (k === 'a') res(old ? 'cont' : 'new'); } };
  });
  curMenu = null; $('#title').classList.add('hidden');
  if (choice === 'cont') { save = old; save.box ||= []; startWorld(); return; }
  if (old) {
    $('#title').classList.remove('hidden'); tb.innerHTML = `<div class="hint" style="margin-bottom:10px">Ta partie de ${esc(old.name)} (record étage ${old.best || 0}) sera effacée.</div><button class="btn c-red center" data-v="1">Effacer et recommencer</button><button class="btn center" data-v="0">Retour</button>`;
    const ok = await new Promise(res => { tb.querySelectorAll('button').forEach(b => b.onclick = () => res(b.dataset.v === '1')); curMenu = { key: k => { if (k === 'b') res(false); } }; });
    curMenu = null; $('#title').classList.add('hidden');
    if (!ok) return title();
    localStorage.removeItem(SAVE_KEY);
  }
  await intro();
}
function startWorld() {
  mode = 'world'; $('#hud').classList.remove('hidden');
  save.run ||= {}; save.coins ||= 0; save.home ||= {}; save.dex ||= {}; fixSave(); for (const m of save.team) seen(m.id, 3);
  refreshFarm();
  if (save.map === 'donjon') { if (save.dun) buildFloor(); else Object.assign(save, { map: 'tour', x: 11, y: 14 }); }
  if (!MAPS[save.map]) save.map = 'bourg';
  place(save.map, save.x, save.y, save.dir || 'down');
  if (map().vu && !map().vu[P.y * map().w + P.x]) place(save.map, ...vPres(map(), P.x, P.y), 'down'); // ancienne sauvegarde arrêtée sur un toit
  if (save.map === 'donjon' && DG && !walkable(P.x, P.y)) place('donjon', DG.start[0], DG.start[1], 'down'); // étage en cours, case devenue un mur : début de l'étage, pas le village
  if (!walkable(P.x, P.y)) { const h = save.heal || { map: 'bourg', x: 6, y: 8 }; place(h.map, h.x, h.y, 'down'); }
  updateHUD(true); renderChat();
  if (save.inFight) { delete save.inFight; store(); script(() => say('Le combat a été interrompu. Tes Échos gardent leurs blessures.', 1400)); }
}
async function intro() {
  mode = 'intro';
  await introScene();
  document.getElementById('caption')?.classList.remove('show'); document.body.classList.remove('cine');
  await say("Ysolde : Tu es réveillé ? Tu as encore rêvé de lui, je le vois à ta tête.");
  await say("Ysolde : Ton père, Aldric, était le meilleur dresseur de Cendrebourg. Il y a dix ans, il est entré dans la Tour de Brume. Il n'est jamais ressorti.");
  await say("Ysolde : Personne ne sait s'il est encore en vie. Personne ne sait non plus combien d'étages compte cette tour.");
  await say("Ysolde : Chaque nuit elle souffle une brume qui prend vie : les Échos. On les garde dans des lanternes et on se bat à leurs côtés.");
  await say("Ysolde : Tout le monde te dira que c'est dangereux. Ils ont raison. Mais je sais que tu iras quand même. Rappelle-moi ton nom ?");
  const nu = { name: '', skin: SKINS[0], team: [], box: [], bag: { potion: 5, super: 0, plume: 0, lanterne: 5, grande: 0, eclat: 0 }, map: 'bourg', x: 6, y: 8, dir: 'up', flags: {}, best: 0 };
  await new Promise(res => {
    const b = openWin('Ton dresseur', false);
    b.innerHTML = `<div class="form"><input maxlength="12" placeholder="Ton nom"><div class="skins">${SKINS.map((s, i) => `<button data-s="${s}" class="${i ? '' : 'on'}"><img src="${skinURL(s)}" alt=""></button>`).join('')}</div><button class="btn gold center" style="width:60%">C'est moi</button></div>`;
    const inp = b.querySelector('input'); inp.focus();
    b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { nu.skin = x.dataset.s; b.querySelectorAll('[data-s]').forEach(y => y.classList.toggle('on', y === x)); });
    const ok = () => { const v = inp.value.trim(); if (!v) return inp.focus(); nu.name = v.slice(0, 12); closeWin(); res(); };
    b.querySelector('.gold').onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
  save = nu;
  await say(`Ysolde : ${save.name}... comme ton père l'avait choisi. Mon apprenti Noé est parti vers la tour il y a trois jours. Il cherche la gloire, toi tu cherches ton père. Vous vous croiserez.`);
  await say('Ysolde : Il te faut un Écho. Trois sont nés cette nuit dans mon jardin. Choisis.');
  let pickId;
  while (!pickId) {
    const id = await menu(STARTERS.map(id => ({ html: `<img src="${icon(id)}" alt=""><span><b>${SP[id].name}</b><br>${tags(SP[id].types)}<small style="margin-top:6px">${SP[id].desc}</small></span>`, value: id, cls: 'big' })), { cols: 3, title: 'Ton premier Écho', wide: true });
    const ok = await menu([{ label: `Prendre ${SP[id].name}`, value: 1, cls: 'gold center' }, { label: 'Revoir les trois', value: 0, cls: 'center' }], { cols: 1, title: SP[id].name });
    if (ok) pickId = id;
  }
  save.starter = pickId; save.team.push(mkMon(pickId, 6)); save.heal = { map: 'bourg', x: 6, y: 8 };
  await fade(startWorld);
  await script(async () => {
    await say(`${save.name} reçoit ${SP[pickId].name} !`);
    await say('Ysolde : Prends aussi 5 Lanternes et 5 Potions. La Route 1 part au nord du village, la tour est au bout.');
    await say("Ysolde : Dans les hautes herbes, des Échos sauvages t'attendent. Le premier que tu croiseras se laissera attraper, lance-lui une Lanterne. Un Écho plante, ce serait parfait contre la pêcheuse de la route.");
    await say('Ysolde : Avant de partir, fais le tour du village. Suis les points dorés, ils mènent chez toi.');
    guideStart();
  });
}

(async () => {
  await new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r) : r());
  try { await document.fonts.load('16px "Echos Pixel"', 'Aéèàùç0123456789'); } catch {}
  const all = Object.values(NPCS).flat().map(n => n.skin).filter(s => !SKBASE[s]); // aieule et sage sont fabriquées en code
  await Promise.all([...new Set(CORE_SP.map(id => SP[id].art))].map(a => loadImg('mon/' + a)).concat(
    [...SKINS, ...all].map(s => loadImg('walk/' + s)), ['adventurer', 'heroine', ...all.filter(s => !s.includes('_'))].map(s => loadImg('face/' + s)), ['grass', 'forest', 'night_forest', 'cavern'].map(b => loadImg('bg/' + b)), ['outdoor', 'nature', 'houses', 'houses2', 'big', 'signs', 'objects', 'interior'].map(t => loadImg('tiles/' + t)), ['snow', 'night_snow', 'sunset', 'night_valley', 'night_plain', 'night_desert', 'cave'].map(b => loadImg('bg/' + b)), Object.values(ITEM_ICON).concat(['good_penny', 'yellow-key']).map(i => loadImg('items/' + i)), ['miner', 'postboy'].map(s => loadImg('walk/' + s).then(() => loadImg('face/' + s))), loadImg('walk/rogue'), loadImg('face/rogue')));
  netStart();
  requestAnimationFrame(loop);
  title();
})();

// Échos d'Aubrume : donjon à étages, coffres, halte, maison, sac, équipe, bestiaire, sons
// (chargé après game.js, partage ses variables globales)

// ---------- sons (musiques JRPG Collection de Yubatake, bruitages Tuxemon / Kelvin Shadewing / wubitog)
const AUD = { on: localStorage.getItem('echos_son') !== '0', cur: null, name: '', ac: null, vm: 1, vs: 1, vi: 1, va: 1, v0: 1, can: 'vs', bas: 1, basV: 1, duck: 1, vifs: new Set(), sorties: new Set() }; // bas : musique baissée pendant un souvenir, duck : pendant un dialogue ou la pause (sons.js)
const musiqueBas = k => { AUD.bas = k; };
// avant le premier geste, le navigateur refuse le son ; onglet caché : silence
const aSon = () => navigator.userActivation?.hasBeenActive !== false;
// sortie commune de tous les sons fabriqués : muet immédiat, puis un limiteur qui arrête les pics quand beaucoup de sons tombent ensemble
function sortie(ac) {
  if (!ac.sor) {
    const g = ac.sor = ac.createGain(), c = ac.createDynamicsCompressor(), r = ac.createGain(); g.gain.value = AUD.on && !document.hidden ? 1 : 0;
    c.threshold.value = -12; c.knee.value = 6; c.ratio.value = 14; c.attack.value = .003; c.release.value = .16; r.gain.value = .52; // le limiteur remonte le son tout seul, on le redescend
    g.connect(c).connect(r).connect(ac.destination); AUD.sorties.add(ac);
  }
  return ac.sor;
}
function sortieMaj() {
  const v = AUD.on && !document.hidden ? 1 : 0; for (const ac of AUD.sorties) if (ac.sorV !== v) { ac.sorV = v; ac.sor.gain.cancelScheduledValues(ac.currentTime); ac.sor.gain.setTargetAtTime(v, ac.currentTime, .008); }
  if (!AUD.on) { for (const a of AUD.vifs) a.pause(); AUD.vifs.clear(); }
}
// ---------- musiques : fondu à l'entrée et à la sortie, une seule ancienne à la fois, et un lieu reprend là où il s'était arrêté
const MUS = { vieux: new Set(), pos: {} }, JINGLE = ['defaite', 'victoire', 'tresor'], VIF = ['combat', 'boss', ...JINGLE];
const musVol = a => Math.min(1, .32 * AUD.vm * AUD.basV * AUD.duck * (a.k ?? 1) * a.f);
const musJette = a => { MUS.vieux.delete(a); a.pause(); a.removeAttribute('src'); a.load(); };
function musTick() {
  AUD.basV += (AUD.bas - AUD.basV) * .2; if (Math.abs(AUD.bas - AUD.basV) < .01) AUD.basV = AUD.bas; sortieMaj();
  const c = AUD.cur; if (c) { if (!c.paused && c.f < 1) c.f = Math.min(1, c.f + 40 / c.ent); const v = musVol(c); if (c.volume !== v) c.volume = v; }
  for (const a of MUS.vieux) { a.f -= 40 / a.sor; if (a.f <= 0 || document.hidden) musJette(a); else a.volume = musVol(a); }
}
setInterval(musTick, 40);
function music(n) {
  const old = AUD.cur; if (AUD.name === n && old && AUD.on && !old.ended) { if (old.paused && !document.hidden) old.play().catch(() => {}); return; }
  AUD.name = n; AUD.cur = null; const vif = VIF.includes(n);
  if (old) { if (old.loop && !VIF.includes(old.nom)) MUS.pos[old.nom] = [old.currentTime, Date.now()]; for (const a of MUS.vieux) a.sor = 120; old.sor = vif ? 260 : 900; MUS.vieux.add(old); if (!AUD.on) musJette(old); }
  if (!n || !AUD.on) return;
  const a = new Audio('snd/' + n + '.ogg'), p = MUS.pos[n]; a.nom = n; a.loop = !JINGLE.includes(n); a.f = vif ? .4 : 0; a.ent = vif ? 200 : 1100; a.volume = musVol(a); if (p && p[0] > 4 && Date.now() - p[1] < 3e5) a.currentTime = p[0];
  AUD.cur = a; if (!document.hidden) a.play().catch(() => {});
}
// can : à quel volume va un son fabriqué (vs effets, vi menus, va ambiance)
const canal = (k, f) => { const o = AUD.can; AUD.can = k; try { return f(); } finally { AUD.can = o; } };
// un seul petit son de menu à la fois : survoler vite une liste ne mitraille pas
let uiT = -1e9; const uiLibre = (ms = 80) => { const t = performance.now(); if (t - uiT < ms) return false; uiT = t; return true; };
// fichiers mesurés un par un puis rapprochés : les trop forts baissent, les trop faibles montent
const NIV = { 'faint.ogg': .5, 'temple_bell.mp3': .55, 'ding.wav': .6, 'hop.ogg': .55, 'coinecho.wav': .7, 'tornado1.ogg': .65, 'bubble.ogg': .7, 'ok.ogg': .8, 'cry1.ogg': .7, 'kick.ogg': 1.5, 'throw.ogg': 1.7, 'zap1.ogg': 1.9, 'niveau.ogg': 2.4 }, SFXT = {};
function sfx(n, v = .55) {
  const ui = n === 'menu.ogg', k = AUD[ui ? 'vi' : 'vs'], t = performance.now(); if (!AUD.on || !n || !k || document.hidden || !aSon()) return;
  if (ui ? !uiLibre() : t - (SFXT[n] ?? -1e9) < 60) return; SFXT[n] = t; if (n === 'ok.ogg') uiT = t;
  if (AUD.vifs.size > 11) { const a = AUD.vifs.values().next().value; a.pause(); AUD.vifs.delete(a); }
  const a = new Audio('snd/' + n); a.volume = Math.min(1, v * k * (NIV[n] || 1)); AUD.vifs.add(a); a.onended = a.onerror = () => AUD.vifs.delete(a); a.play().catch(() => AUD.vifs.delete(a));
}
function tone(f, d = .12, type = 'square', v = .06, f2) {
  if (!AUD.on || !AUD[AUD.can] || document.hidden || !aSon()) return; v *= AUD[AUD.can];
  try {
    const ac = AUD.ac ||= new AudioContext(), o = ac.createOscillator(), g2 = ac.createGain(), t = ac.currentTime; if (ac.state === 'suspended') ac.resume().catch(() => {});
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g2.gain.setValueAtTime(.0001, t); g2.gain.exponentialRampToValueAtTime(v, t + Math.min(.006, d / 4)); g2.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g2).connect(sortie(ac)); o.start(t); o.stop(t + d + .02);
  } catch {}
}
const mapMusic = () => ({ maison: 'maison', nuit: 'maison', halte: 'boutique', donjon: DG ? THEMES[DG.fl]?.music : 'donjon' })[save?.map] || MAPS[save?.map]?.music || 'village';
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (AUD.on && AUD.cur?.paused && !AUD.cur.ended) AUD.cur.play().catch(() => {}); else if (AUD.on && !AUD.cur && !AUD.name && save?.team.length && mode === 'world') music(mapMusic()); });
function toggleSound() { AUD.on = !AUD.on; localStorage.setItem('echos_son', AUD.on ? '1' : '0'); if (AUD.on) { AUD.name = ''; music(mode === 'battle' ? B?.mus || 'combat' : mapMusic()); } else music(null); if (typeof onSound === 'function') onSound(); }
const TYPE_SFX = { feu: 'flamey.ogg', eau: 'bubble.ogg', plante: 'kick.ogg', foudre: 'zap1.ogg', roche: 'crumble.ogg', vent: 'tornado1.ogg', ombre: 'bite1.ogg', normal: 'kick.ogg' };

// ---------- les 10 étages
const THEMES = [null,
  { name: 'Lisière des Lucioles', trees: ['tree', 'tree', 'treeY'], fx: 'fireflies', bg: 'grass', music: 'donjon', pool: ['musaraille', 'pipeau', 'grignon'] },
  { name: 'Bois Murmurant', trees: ['pine', 'pineD', 'pine'], filter: 'saturate(.85) brightness(.9)', tint: ['#06301c', .2], fx: 'leaves', bg: 'forest', music: 'donjon', pool: ['grignon', 'siffloune', 'pipeau', 'musaraille'] },
  { name: 'Marais Brumeux', trees: ['pineD', 'tree'], filter: 'saturate(.55) hue-rotate(-18deg) brightness(.92)', tint: ['#1e4a50', .28], fx: 'fog', bg: 'night_plain', music: 'donjon2', ponds: .8, pool: ['flaquette', 'grignon', 'brumelin', 'ondelin'] },
  { name: "Clairière d'Automne", trees: ['treeY', 'treeY', 'tree'], filter: 'hue-rotate(-38deg) saturate(1.25)', tint: ['#b0501a', .12], fx: 'autumn', bg: 'sunset', music: 'donjon', pool: ['lampyre', 'musaraille', 'caillouche', 'pipeau'] },
  { name: 'Étage de la Lune Rouge', trees: ['pineD', 'pine'], filter: 'saturate(.6) brightness(.75)', tint: ['#5a0818', .42], fx: 'redmoon', bg: 'night_valley', music: 'donjon2', pool: ['brumelin', 'caillouche', 'zinzelle'], boss: 'nocturne', intro: "La lune est rouge, et le gardien est assis en bas de l'escalier." },
  { name: 'Champs de Cendre', trees: ['pineD', 'pineD', 'treeY'], filter: 'grayscale(.9) brightness(.8)', tint: ['#2a2424', .25], fx: 'ash', bg: 'night_desert', music: 'donjon2', pool: ['caillouche', 'zinzelle', 'lampyre', 'braisille'] },
  { name: 'Forêt de Givre', trees: ['pine', 'pineD'], filter: 'hue-rotate(95deg) saturate(.3) brightness(1.35)', tint: ['#b8d8ff', .14], fx: 'snow', bg: 'snow', music: 'donjon', pool: ['flaquette', 'siffloune', 'zinzelle', 'ondelin'] },
  { name: 'Jardin des Spectres', trees: ['tree', 'pineD'], filter: 'hue-rotate(205deg) saturate(.8) brightness(.78)', tint: ['#2a0c48', .38], fx: 'wisps', bg: 'night_snow', music: 'donjon2', pool: ['brumelin', 'lampyre', 'pousson', 'siffloune'], rival: true },
  { name: 'Étage du Sang', trees: ['pineD', 'treeY'], filter: 'hue-rotate(-75deg) saturate(1.5) brightness(.7)', tint: ['#580006', .45], fx: 'blood', bg: 'night_desert', music: 'boss', pool: ['musaraille', 'brumelin', 'braisille', 'pipeau'] },
  { name: 'Cœur de Brume', trees: ['pineD'], filter: 'grayscale(.5) hue-rotate(230deg) brightness(.62)', tint: ['#140a2c', .5], fx: 'mist', bg: 'cave', music: 'boss', pool: ['brumelin', 'zinzelle', 'caillouche', 'lampyre', 'pousson', 'ondelin', 'braisille'], boss: 'brumatre' },
  { name: 'Racines Englouties', trees: ['pineD', 'tree'], filter: 'hue-rotate(150deg) saturate(.7) brightness(.8)', tint: ['#0a2a40', .35], fx: 'fog', bg: 'cavern', music: 'donjon2', ponds: .9, pool: ['ondoral', 'flaquette', 'grignon', 'ronceroi'] },
  { name: "Désert d'Ambre", trees: ['treeY'], filter: 'sepia(.6) saturate(1.6) hue-rotate(-20deg) brightness(1.05)', tint: ['#d08a30', .18], fx: 'ash', bg: 'sunset', music: 'donjon', pool: ['caillouche', 'rocalpin', 'lampyre', 'musarou'] },
  { name: 'Forêt Foudroyée', trees: ['pineD', 'pine'], filter: 'saturate(.4) brightness(.6) hue-rotate(40deg)', tint: ['#101840', .38], fx: 'storm', bg: 'night_forest', music: 'donjon2', pool: ['zinzelle', 'siffloune', 'rafaleau', 'galetor'] },
  { name: 'Vallée des Lanternes', trees: ['tree', 'treeY'], filter: 'hue-rotate(260deg) saturate(1.2) brightness(.85)', tint: ['#402060', .25], fx: 'fireflies', bg: 'night_valley', music: 'donjon', pool: ['lampyre', 'brumelin', 'nocturne', 'siffloune'] },
  { name: "Étage de l'Éclipse", trees: ['pineD'], filter: 'grayscale(.7) brightness(.55)', tint: ['#000000', .4], fx: 'eclipse', bg: 'night_plain', music: 'boss', pool: ['nocturne', 'rocalpin', 'zinzelle'], boss: 'galetor', intro: "Il fait nuit en plein jour. Le gardien est couché près de l'escalier, et tu ne vois que ses yeux." },
  { name: 'Toundra Hurlante', trees: ['pine', 'pine'], filter: 'hue-rotate(110deg) saturate(.2) brightness(1.45)', tint: ['#d8ecff', .22], fx: 'snow', bg: 'snow', music: 'donjon2', pool: ['ondoral', 'rocalpin', 'rafaleau', 'siffloune'] },
  { name: 'Serres Pourpres', trees: ['tree', 'tree'], filter: 'hue-rotate(200deg) saturate(1.3)', tint: ['#600c48', .22], fx: 'leaves', bg: 'forest', music: 'donjon', pool: ['ronceroi', 'pousson', 'lampyre', 'musarou'], rival: true },
  { name: 'Cimetière des Échos', trees: ['pineD', 'pineD'], filter: 'grayscale(.8) hue-rotate(180deg) brightness(.6)', tint: ['#10202a', .42], fx: 'wisps', bg: 'night_snow', music: 'donjon2', pool: ['nocturne', 'musarou', 'brumelin', 'ronceroi'] },
  { name: 'Étage du Brasier', trees: ['treeY', 'pineD'], filter: 'hue-rotate(-40deg) saturate(2) brightness(.75)', tint: ['#802000', .35], fx: 'embers', bg: 'night_desert', music: 'boss', pool: ['brasilard', 'lampyre', 'braisille', 'rocalpin'] },
  { name: 'Trône de Brume', trees: ['pineD'], filter: 'grayscale(.4) hue-rotate(250deg) brightness(.5)', tint: ['#1a0838', .55], fx: 'mist', bg: 'cave', music: 'boss', pool: ['nocturne', 'ondoral', 'brasilard', 'ronceroi', 'rafaleau', 'galetor'], boss: 'brumatre', intro: "Brumâtre est au milieu de la salle et elle t'a vu. Si tu as un allié, appelle-le maintenant, le combat sera long." },
];
THEMES.forEach((t, i) => t && (t.id = i));
const curTheme = () => save?.map === 'donjon' && DG ? THEMES[DG.fl] : null;
const TSHEET = {};
// une maison différente par monde : même porte que l'ancienne cabane, alignée en bas
const HOUSE = { 1: ['cabin_w1', [3, 5]], 2: ['cabin_w2', [3, 7]], 3: ['cabin_w3', [1, 2]], 4: ['cabin_w4', [3, 4]], 5: ['cabin_w5', [3, 5]], 6: ['cabin_w6', [1, 5]], 7: ['cabin_w7', [1, 2]], 8: ['cabin_w8', [1, 2]], 9: ['cabin_w9', [3, 7]], 10: ['cabin_w10', [1, 3]] };
function houseObj(fl, x, y, extra) {
  const w = typeof WORLDS !== 'undefined' && WORLDS.find(w => fl >= w.from && fl <= w.to), [k, d] = HOUSE[w?.n] || ['cabin1', [3, 5]];
  return { k, x: x + 3 - d[0], y: y + 5 - d[1], door: d, ...extra };
}
function halteHouses(fl) { MAPS.halte.objs = [houseObj(fl, 2, 1, { act: 'soin', label: 'Soins' }), houseObj(fl, 13, 1, { act: 'boutique', label: 'Boutique' })]; prepMap(MAPS.halte); }
function sheetFor(name) {
  const th = curTheme(), im = IMG['tiles/' + name];
  if (!th?.filter || !im || !['nature', 'outdoor', 'signs', 'houses', 'objects'].includes(name)) return im;
  const k = th.id + ' ' + name;
  if (!TSHEET[k]) { for (const v of Object.keys(TSHEET)) if (/ (nature|outdoor|signs|houses|objects)$/.test(v) && !v.startsWith(th.id + ' ')) { TSHEET[v].width = 0; delete TSHEET[v]; } const c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.filter = th.filter; x.drawImage(im, 0, 0); TSHEET[k] = c; } // les planches de l'étage d'avant sont rendues : 8 Mo chacune
  return TSHEET[k];
}
// halos en cache : un dégradé dessiné une fois, puis recopié (bien plus léger que recréer le dégradé à chaque image)
const HALO = {};
function halo(col, a = 1) { const k = col + a; if (HALO[k]) return HALO[k]; const c = mkCanvas(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return HALO[k] = c; }
function vignette(W, H, dark) { const k = W + 'x' + H + dark; if (vignette.k === k) return vignette.c; const c = mkCanvas(W, H), x = c.getContext('2d'), vg = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); vg.addColorStop(0, '#0000'); vg.addColorStop(1, dark ? '#000a' : '#0004'); x.fillStyle = vg; x.fillRect(0, 0, W, H); vignette.k = k; return vignette.c = c; }
function drawMood(th) {
  const W = cv.width, H = cv.height, t = tick, P2 = (n, f) => { n = Math.max(1, Math.round(n * GFX.part)); for (let i = 0; i < n; i++) f(i, ((i * 7919) % 1000) / 1000, ((i * 104729) % 1000) / 1000); };
  if (th.tint) { g.globalAlpha = th.tint[1]; g.fillStyle = th.tint[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  g.drawImage(vignette(W, H, !!th.tint), 0, 0);
  const z = Z;
  if (th.fx === 'redmoon') drawMoon('red', W, H);
  if (th.fx === 'storm') { if (typeof drawFx === 'function') drawFx('rain', 1.4); const k = (t + 40) % 260; if (k < 9 && k % 4 < 2) { g.fillStyle = '#e8f0ff70'; g.fillRect(0, 0, W, H); } }
  if (th.fx === 'eclipse') drawMoon('eclipse', W, H);
  if (th.fx === 'stars') P2(80, (i, a, b) => { const k = (Math.sin(t / 25 + i * 1.7) + 1) / 2; g.fillStyle = `rgba(255,${230 + (i % 3) * 8},255,${.2 + k * .7})`; const s2 = (i % 4 ? 1 : 2) * z; g.fillRect(a * W, b * H, s2, s2); });
  if (th.fx === 'embers') P2(60, (i, a, b) => { const y = H - (b * H + t * (.6 + a) * z) % H, x = (a * W + Math.sin(t / 30 + i) * 20 * z) % W, k = (Math.sin(t / 9 + i) + 1) / 2; g.fillStyle = `rgba(255,${120 + k * 100 | 0},40,${.5 + k * .5})`; g.fillRect(x, y, z * 1.5, z * 1.5); });
  if (th.fx === 'fireflies' || th.fx === 'wisps') P2(th.fx === 'wisps' ? 18 : 30, (i, a, b) => { const x = (a * W + Math.sin(t / 90 + i) * 60 * z) % W, y = (b * H + Math.cos(t / 110 + i * 2) * 40 * z) % H, k = (Math.sin(t / 20 + i * 3) + 1) / 2, col = th.fx === 'wisps' ? '190,150,255' : '255,240,140', r = (th.fx === 'wisps' ? 3 : 1.5) * z; g.globalAlpha = .9 * k; if (GFX.glow) g.drawImage(halo(col), x - r * 4, y - r * 4, r * 8, r * 8); else { g.fillStyle = `rgb(${col})`; g.fillRect(x - r / 2, y - r / 2, r, r); } g.globalAlpha = 1; });
  if (['leaves', 'autumn', 'ash', 'snow'].includes(th.fx)) P2(th.fx === 'snow' ? 90 : 40, (i, a, b) => { const sp = th.fx === 'ash' ? .25 : th.fx === 'snow' ? .5 : .7, y = (b * H + t * sp * z * (1 + a)) % H, x = (a * W + Math.sin(t / 40 + i) * 14 * z + t * .3 * z) % W; g.fillStyle = th.fx === 'snow' ? '#ffffffd0' : th.fx === 'ash' ? '#9a9090b0' : th.fx === 'autumn' ? ['#f0a030', '#d8602a', '#f8d050'][i % 3] : ['#6fbf5a', '#3f8f4a'][i % 2]; const s = (th.fx === 'snow' ? 1 + (i % 2) : 2) * z; g.fillRect(Math.round(x), Math.round(y), s, th.fx === 'leaves' || th.fx === 'autumn' ? z : s); });
  if (th.fx === 'blood') { g.fillStyle = '#c0102080'; P2(70, (i, a, b) => { const y = (b * H + t * 9 * z) % H, x = (a * W - t * 2 * z) % W; g.fillRect((x + W) % W, y, z, 6 * z); }); }
  if (th.fx === 'fog' || th.fx === 'mist') for (let i = 0; i < GFX.fog; i++) ((i, a, b) => { const x = ((a * W + t * .4 * z * (i % 2 ? 1 : -1)) % (W + 400 * z) + W + 400 * z) % (W + 400 * z) - 200 * z, y = b * H, im = halo(th.fx === 'mist' ? '120,90,200' : '200,230,230', .22); g.drawImage(im, x - 160 * z, y - 160 * z, 320 * z, 320 * z); })(i, ((i * 7919) % 1000) / 1000, ((i * 104729) % 1000) / 1000);
}

// ---------- génération d'un étage
const evoId = (id, lvl) => { while (SP[id].evo && lvl >= SP[id].evo[1] + 2) id = SP[id].evo[0]; return id; };
function towerMon(id, lvl) { lvl = clamp(lvl, 2, 100); return mkMon(evoId(id, lvl), lvl); }
// Échos de la tour : plus forts à chaque étage, gardien bien plus solide (PV x4)
function elite(m, fl, boss) {
  const f = fl * CFG.elite, hm = (CFG.bossHp[fl] || 4) - 1, b = {}; for (const k of ['hp', 'atk', 'def', 'spd']) b[k] = Math.round(stat(m, k) * (f + (boss ? (k === 'hp' ? hm : .35) : 0)));
  m.bon = b; m.hp = stat(m, 'hp'); return m;
}
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let DG = null;
const netMap = () => save.map === 'donjon' && save.dun ? 'd' + save.dun.fl + '_' + save.dun.seed : save.map;
let dunAt = (x, y) => DG && save.map === 'donjon' ? DG.mobs.find(o => o.x === x && o.y === y) || DG.chests.find(c => c.x === x && c.y === y) : null;
function genFloor(fl, seed) {
  const th = THEMES[fl], R = rng(seed), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rp = a => a[Math.floor(R() * a.length)];
  const sh = (typeof TOWER !== 'undefined' && TOWER.shape[th.shape]) || [6, 10, 5, 8, 1], [W, H, NR0] = CFG.size[Math.min(CFG.size.length - 1, Math.floor((fl - 1) / 10))], NR = Math.max(4, Math.round(NR0 * sh[4]));
  const g2 = Array.from({ length: H }, () => Array(W).fill('T')), rooms = [], kinds = floorBuildings(fl, R);
  for (let t = 0; t < 900 && rooms.length < NR; t++) {
    const big = (kinds.length > 0 && rooms.length === 2) || (kinds.length > 1 && rooms.length === 4), w = big ? 11 : ri(sh[0], sh[1]), h = big ? 11 : ri(sh[2], sh[3]), x = ri(2, W - w - 2), y = ri(3, H - h - 2);
    if (rooms.some(r => x < r.x + r.w + 3 && r.x < x + w + 3 && y < r.y + r.h + 3 && r.y < y + h + 3)) continue;
    rooms.push({ x, y, w, h, hut: big, cx: x + (w >> 1), cy: y + (h >> 1) });
  }
  if (rooms.length < 4) return genFloor(fl, seed + 1);
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) g2[y][x] = '.';
  rooms.sort((a, b) => a.cx - b.cx);
  const carve = (x, y) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1 && g2[y][x] === 'T') g2[y][x] = '='; };
  const link = (a, b) => { let x = a.cx, y = a.cy;
    const sx = () => { while (x !== b.cx) { carve(x, y); carve(x, y + 1); x += Math.sign(b.cx - x); } }, sy = () => { while (y !== b.cy) { carve(x, y); carve(x + 1, y); y += Math.sign(b.cy - y); } };
    if (R() < .5) { sx(); sy(); } else { sy(); sx(); } carve(x, y); };
  for (let i = 1; i < rooms.length; i++) link(rooms[i - 1], rooms[i]);
  for (let i = 2; i < rooms.length; i++) if (i === rooms.length - 1 || R() < .4) link(rooms[i - 2], rooms[i]); // boucles : toujours au moins deux chemins
  // un arbre seul entre deux passages déborde sur les cases voisines : on le retire
  const open = (x, y) => g2[y]?.[x] !== undefined && g2[y][x] !== 'T';
  for (let k = 0, ch = 1; k < 4 && ch; k++) { ch = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g2[y][x] === 'T' && ((open(x - 1, y) && open(x + 1, y)) || (open(x, y - 1) && open(x, y + 1)))) { g2[y][x] = '='; ch = 1; } }
  const plain = rooms.filter(r => !r.hut), start = plain[0], end = plain.reduce((a, r) => Math.abs(r.cx - start.cx) + Math.abs(r.cy - start.cy) > Math.abs(a.cx - start.cx) + Math.abs(a.cy - start.cy) ? r : a, plain[1]);
  const objs = [], used = new Set(), mark = (x, y) => used.add(x + ',' + y), isUsed = (x, y) => used.has(x + ',' + y);
  mark(start.cx, start.cy); mark(end.cx, end.cy); mark(end.cx, end.cy + 1);
  rooms.filter(r => r.hut).forEach((hr, i) => { const kd = kinds[i]; if (!kd) { hr.hut = false; return; } objs.push(houseObj(fl, hr.x + 3, hr.y + 1, { act: kd, label: BUILD[kd][1] })); for (let y = hr.y; y < hr.y + 8; y++) for (let x = hr.x + 2; x < hr.x + 9; x++) mark(x, y); });
  for (const r of rooms) {
    if (r === start || r.hut) continue;
    if (R() < .6) { const bx = ri(r.x, r.x + r.w - 3), by = ri(r.y, r.y + r.h - 2); for (let y = by; y < by + ri(2, 3); y++) for (let x = bx; x < bx + ri(3, 4); x++) if (g2[y]?.[x] === '.' && !isUsed(x, y)) g2[y][x] = ','; }
    for (let i = ri(0, 3); i--;) { const x = ri(r.x, r.x + r.w - 1), y = ri(r.y, r.y + r.h - 1); if (g2[y][x] === '.' && !isUsed(x, y)) g2[y][x] = 'F'; }
    if (r !== end && r.w >= 8 && r.h >= 7 && R() < (th.ponds || .3)) for (let y = r.y + 1; y < r.y + 3; y++) for (let x = r.x + 1; x < r.x + 4; x++) { g2[y][x] = '~'; mark(x, y); }
  }
  const spot = (r, pad = 0) => { for (let t = 0; t < 40; t++) { const x = ri(r.x + pad, r.x + r.w - 1 - pad), y = ri(r.y + pad, r.y + r.h - 1 - pad); if ('.,F'.includes(g2[y][x]) && !isUsed(x, y)) { mark(x, y); return [x, y]; } } return null; };
  const others = rooms.filter(r => r !== start);
  if (R() < .45) { const r = rp(others.filter(r => !r.hut && r !== end)) || end, s = spot(r, 2); if (s && [[1, 0], [0, 1], [1, 1]].every(([a, b]) => '.,F'.includes(g2[s[1] + b]?.[s[0] + a]) && !isUsed(s[0] + a, s[1] + b))) { objs.push({ k: 'stone', x: s[0], y: s[1], act: 'altar' }); mark(s[0] + 1, s[1]); mark(s[0], s[1] + 1); mark(s[0] + 1, s[1] + 1); } }
  const chests = [], mobs = [], npcs = [], base = lvlAt(fl);
  for (let i = ri(2, 3) + Math.floor(rooms.length / 4) + (R() < .15 ? 2 : 0); i--;) { const s = spot(rp(others)); if (s) chests.push({ id: 'c' + i, x: s[0], y: s[1], sz: chestSize(fl, R) }); }
  for (let i = CFG.mobs(fl); i--;) { const s = spot(rp(others)); if (s) { const lvl = clamp(ri(base - 1, base + 1), 2, 100); mobs.push({ id: 'm' + i, sp: rp(th.pool), lvl, x: s[0], y: s[1], aggro: fl > CFG.ai.calmFloors || R() < CFG.ai.calmAggro }); } }
  if (th.rival && !save.flags['noe' + (save.cycle || 0) + '_' + fl]) npcs.push({ id: 'noe' + (save.cycle || 0) + '_' + fl, name: 'Noé', skin: 'rogue', x: end.cx, y: end.cy + 1, dir: 'down', trainer: true, team: () => [['pipeau', base], [RIVAL[save.starter], base + 2], ['brumelin', base + 1]].map(([id, l]) => [evoId(id, l), l]),
    pre: fl < 11 ? "Tu viens de Cendrebourg ? C'est Ysolde qui t'envoie, hein. Moi c'est Noé, son apprenti. Je rentrerai quand je serai célèbre, et pour ça je dois battre tous ceux qui veulent prendre ce portail." : "Encore toi ! Mes Échos ont grandi, et moi j'ai appris à cuire les champignons sans me rendre malade. Tu ne prends pas ce portail avant de m'avoir battu.",
    post: fl < 11 ? "Bon, d'accord, passe. Si tu vois Ysolde, dis-lui que je mange bien. C'est faux, j'ai fini mon pain hier." : "Tu as gagné, passe. Je vais redescendre manger chez Ysolde dimanche. Ne lui dis pas que c'est pour la soupe." });
  if (th.boss) mobs.push({ id: 'boss', sp: th.boss, lvl: clamp(base + (fl === CFG.floors ? 6 : 4), 2, 100), x: end.cx, y: end.cy + 1, boss: true, aggro: true });
  return { rows: g2.map(r => r.join('')), objs, start: [start.cx, start.cy], stairs: [end.cx, end.cy], chests, mobs, npcs };
}
function buildFloor() {
  const d = save.dun, f = genFloor(d.fl, d.seed);
  const m = { name: `${d.fl}. ${THEMES[d.fl].name}`, bg: THEMES[d.fl].bg, rows: f.rows, objs: f.objs, warp: () => null, signs: {}, gwall: new Set((f.walls || []).map(w => w + '')) };
  prepMap(m); rendSol(MAPS.donjon); MAPS.donjon = m; NPCS.donjon = f.npcs; THEMES[d.fl].pool.forEach(id => loadMon(id)); if (THEMES[d.fl].boss) loadMon(THEMES[d.fl].boss);
  DG = { fl: d.fl, start: f.start, stairs: f.stairs, chests: f.chests.filter(c => !d.gone.includes(c.id)), mobs: f.mobs.filter(o => !d.gone.includes(o.id)).map(o => ({ ...o, fx: o.x, fy: o.y, t: 1, cd: rand(40, 90), face: 'left' })) };
}
function floorTitle(fl) {
  const el = $('#floortitle'); el.innerHTML = `<small>Étage ${fl}</small><b>${esc(THEMES[fl].name)}</b>`; el.className = ''; void el.offsetWidth; el.className = 'show';
}
async function goFloor(fl) {
  // joueurs visibles dans la tour : même plan pour tous sur un étage, renouvelé toutes les 4 heures.
  // Monstres, coffres et combats restent propres à chaque joueur.
  const shared = typeof SET === 'undefined' || SET.coop !== false, slot = Math.floor(Date.now() / 1.44e7);
  save.dun = { fl, seed: shared ? ((Math.imul(slot, 2654435761) ^ Math.imul(fl, 97531)) >>> 0) % 1e9 + 1 : rand(1, 1e9), gone: [] };
  const tot = (save.cycle || 0) * CFG.floors + fl; if (tot > (save.best || 0)) { save.best = tot; netRecord(); }
  if (fl > 1 && save.home?.ferme) save.home.pousse = (save.home.pousse || 0) + (save.home.serre ? 2 : 1);
  son('etage');
  await fade(() => { buildFloor(); place('donjon', DG.start[0], DG.start[1], 'down'); });
  floorTitle(fl); await sleep(1600);
  const th = THEMES[fl];
  if (th.rival && !save.flags['noe' + (save.cycle || 0) + '_' + fl]) await say("Un garçon de ton âge est planté devant le portail, les bras croisés. Il va falloir le battre pour monter.");
  else if (th.intro) await say(th.intro, 1800);
}
async function towerDoor() {
  if (!save.team.some(m => m.hp > 0)) return say("Tes Échos sont trop faibles. Va voir le Veilleur d'abord.");
  const cy = (save.cycle || 0) + 1;
  await say(`La porte de la tour est entrouverte, et il en sort de l'air froid. On ne sauvegarde que tous les 10 étages : si tu tombes avant, tu perds tout ce que tu as gagné depuis.`);
  const c = await menu([{ html: `<span>Entrer dans la tour<small>Tes Échos sont soignés en entrant. Ascension ${cy}, Échos sauvages dès le niveau ${lvlAt(1) - 1}</small></span>`, value: 1, cls: 'gold center' }, ...(save.ckpt ? [{ html: `<span>Reprendre à l'étage ${save.ckpt + 1}<small>${esc(THEMES[save.ckpt + 1].name)}, Échos niveau ${lvlAt(save.ckpt + 1)}</small></span>`, value: save.ckpt + 1, cls: 'c-red center' }] : []), { label: 'Pas maintenant', value: 0, cls: 'center' }, ...(save.flags.ville ? [{ html: `<span>Aller à Nocturne<small>La ville de l'étage 30, sans combat</small></span>`, value: 'ville', cls: 'center' }] : [])], { cols: 1, title: 'Tour de Brume' });
  if (!c) return;
  if (c === 'ville') return goCity();
  startRun(); music(null);
  await goFloor(c);
  if (!save.flags.healTip) { save.flags.healTip = 1; await say("Avant chaque ascension, la tour soigne tes Échos : PV et PM au maximum. Ensuite, plus de soin gratuit jusqu'à la prochaine sortie."); }
  if (!save.flags.tuto) { save.flags.tuto = 1; await say("Chaque étage cache un portail violet. Les Échos qui rôdent te foncent dessus s'ils te voient. Ouvre les coffres : ils ne sont pas tous gentils."); }
}
function restoreSnap() { if (!save.snap) return; Object.assign(save, JSON.parse(save.snap)); save.snap = null; }
async function stairsEvent() {
  if (DG.mobs.some(o => o.boss) || npcs().some(n => n.trainer && !save.flags[n.id])) return say("Le gardien de l'étage te barre la route. Bats-le d'abord.");
  son('portail'); const top = DG.fl === CFG.floors, mid = CFG.checkpoints.includes(DG.fl), halt = CFG.haltes.includes(DG.fl);
  while (true) {
    const c = await menu([
      { html: top ? '<span>Sortir au sommet<small>Sauvegarde, et une clé pour ta maison</small></span>' : mid ? `<span>Sauvegarder et rentrer<small>Une clé pour ta maison, tu reprendras à l'étage ${DG.fl + 1}</small></span>` : halt ? '<span>Monter<small>La Halte des Dresseurs t\'attend</small></span>' : `<span>Monter à l'étage ${DG.fl + 1}<small>${esc(THEMES[DG.fl + 1].name)}</small></span>`, value: 'go', cls: 'c-red center' },
      { label: 'Utiliser un objet', value: 'item', cls: 'center' }, { label: 'Rester ici', value: 0, cls: 'center' },
      ...(top || mid ? [] : [{ html: '<span>Abandonner<small>Tu perds tout le butin de cette ascension</small></span>', value: 'quit', cls: 'center' }])], { title: `Portail, étage ${DG.fl}` });
    if (c === 'item') { await useOutside(); continue; }
    if (!c) return;
    const total = (save.cycle || 0) * CFG.floors + DG.fl;
    if (total > (save.best || 0)) { save.best = total; netRecord(); }
    if (c === 'quit') {
      const ok = await menu([{ label: 'Oui, abandonner', value: 1, cls: 'c-red center' }, { label: 'Non, rester dans la tour', value: 0, cls: 'center' }], { cols: 1, title: 'Tout perdre ?', def: 0 });
      if (!ok) continue;
      restoreSnap(); healAll(); save.dun = null; save.run = {}; DG = null; await fade(() => place('tour', 11, 14, 'down'));
      return say(`Tu redescends les mains vides. La tour garde ce qu'elle t'a donné. Tu retrouves tes ${save.coins || 0} pièces du départ.`);
    }
    if (top || mid) return victory(DG.fl);
    if (halt) { halteHouses(DG.fl); save.dun.halte = 1; sfx('temple_bell.mp3', .35); return fade(() => place('halte', 9, 11, 'up')); }
    return goFloor(DG.fl + 1);
  }
}
async function victory(fl = CFG.floors) {
  save.snap = null; save.dun = null; save.run = {}; DG = null; save.home ||= {}; save.home.cles = (save.home.cles || 0) + 1;
  if (fl < CFG.floors) {
    save.ckpt = Math.max(save.ckpt || 0, fl); healAll(); music('victoire');
    await fade(() => place('bourg', 18, 8, 'down'));
    await say(`Étage ${fl} atteint ! La tour garde ta place : la prochaine fois, tu pourras reprendre à l'étage ${fl + 1}. Partie sauvegardée, et une Clé de maison en plus.`);
    return music(mapMusic());
  }
  save.ckpt = 0; save.cycle = (save.cycle || 0) + 1;
  if (save.home.ferme) save.home.pousse = (save.home.pousse || 0) + 3;
  healAll(); music('victoire');
  await fade(() => place('bourg', 18, 8, 'down'));
  await say(`Tu sors au sommet. Le vent chasse la brume, et tu redescends jusqu'à Cendrebourg. Ascension ${save.cycle} terminée !`);
  await say("Partie sauvegardée. Tu gagnes une Clé de maison. Sers-t'en dans la bibliothèque, chez toi.");
  await say(`La prochaine ascension sera plus dure : les Échos auront ${15 * save.cycle} niveaux de plus.`);
  music(mapMusic());
}
async function dunLose() {
  const fl = DG?.fl || 5, earned = save.snap ? Math.max(0, (save.coins || 0) - (JSON.parse(save.snap).coins || 0)) : 0;
  save.story ||= {}; save.story.wipes = (save.story.wipes || 0) + 1;
  const lost = typeof lossText === 'function' ? lossText() : '';
  restoreSnap(); const kept = Math.floor(earned * (save.home?.coffrefort ? .5 : .25)); if (kept) save.coins += kept; healAll(); save.dun = null; save.run = {}; DG = null;
  music('defaite');
  await fade(() => place('tour', 11, 14, 'down'));
  await say(`La brume te recrache au pied de la tour. Tu étais à l'étage ${fl}.`);
  await say((lost ? `Tu perds ${lost}` : "Tout ce que tu as gagné dans la tour est perdu : objets, pièces, niveaux et Échos capturés.") + (kept ? ` Tu as gardé ${kept} pièces dans tes poches.` : '') + ` Tu as maintenant ${save.coins || 0} pièces, comme en entrant${kept ? ' (plus ce que tu as gardé)' : ''}.`);
  music(mapMusic());
}

// ---------- les Échos qui rôdent (marche case par case, petit saut, pas de flottement)
function mobFree(x, y) { return walkable(x, y) && !(x === P.x && y === P.y) && !(x === P.tx && y === P.ty) && !(x === DG.stairs[0] && y === DG.stairs[1]); }
function mobTick() {
  const fl = DG.fl, A = CFG.ai, det = A.detect(fl);
  for (const o of DG.mobs) {
    if (o.hold && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) > 1) o.hold = 0; // après une fuite, il attend que tu te sois éloigné
    if (o.aggro && !o.tame && !o.hold && !(o.rest > tick) && !P.moving && o.t >= 1 && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) === 1) { o.face = P.x > o.x ? 'right' : P.x < o.x ? 'left' : o.face; script(() => mobFight(o)); return true; }
    if (o.boss || o.still || o.t < 1 || --o.cd > 0) continue;
    const dist = Math.abs(o.x - P.x) + Math.abs(o.y - P.y);
    o.hx ??= o.x; o.hy ??= o.y;
    const busy = !o.seen && DG.mobs.filter(m => m !== o && m.seen).length >= (A.chasers ? A.chasers(fl) : 1);
    if (o.aggro && !o.hold && !(o.rest > tick) && dist <= det && !busy && (typeof sees !== 'function' || sees(o, det)) && Math.abs(o.x - o.hx) + Math.abs(o.y - o.hy) <= A.leash) { if (!o.seen) { o.seen = 1; DG.chaser = o; o.alert = tick; o.cd = fl <= A.calmFloors ? 28 : A.spot; sfx(pick(['cry1.ogg', 'cry2.ogg', 'Growl1.wav']), .3); o.last = tick; continue; } o.last = tick; }
    const chasing = o.aggro && o.seen && tick - o.last < A.chase(fl);
    if (o.seen && Math.abs(o.x - o.hx) + Math.abs(o.y - o.hy) > A.leash) o.seen = 0;
    if (!chasing && o.seen && tick - o.last >= A.chase(fl)) o.seen = 0;
    if (!o.seen && DG.chaser === o) DG.chaser = null;
    o.stepF = chasing ? A.step(fl) : 11;
    o.cd = chasing ? A.think(fl) : o.walk > 0 ? 8 : rand(60, 140);
    let d;
    if (chasing) { d = bfsStep(o); if (!d) continue; }
    else {
      const opts = Object.values(DIRS).filter(([dx, dy]) => mobFree(o.x + dx, o.y + dy)); if (!opts.length) continue;
      if (!(o.walk > 0)) { o.walk = rand(1, 3); o.dir = pick(opts); } d = opts.find(([a, b]) => a === o.dir[0] && b === o.dir[1]) || (o.walk = 0, null); o.walk--; if (!d) continue;
    }
    if (!mobFree(o.x + d[0], o.y + d[1])) continue;
    o.fx = o.x; o.fy = o.y; o.x += d[0]; o.y += d[1]; o.t = 0; if (d[0]) o.face = d[0] > 0 ? 'right' : 'left';
  }
}
function mobPos(o) { const k = o.t < 1 ? o.t : 1; return [(o.fx + (o.x - o.fx) * k) * 16, (o.fy + (o.y - o.fy) * k) * 16]; }
function drawMob(o, labels, T) {
  const [px, py] = mobPos(o), base = o.boss ? .95 : .56, hop = o.t < 1 ? Math.sin(Math.PI * o.t) : 0;
  const land = o.t >= 1 && o.t < 1.25 ? 1 - (o.t - 1) * 4 : 0, breathe = o.t >= 1 ? Math.sin(tick / 14 + o.x) * .025 : 0;
  const sw = 64 * base * Z * (1 + land * .08 - breathe * .5), sh = 64 * base * Z * (1 - land * .1 + breathe);
  const bx = px * Z - cam.x + T / 2, by = py * Z - cam.y + T * .92, lift = hop * 5 * Z;
  g.fillStyle = '#0008'; g.beginPath(); g.ellipse(bx, by, sw * .3 * (1 - hop * .25), sw * .09, 0, 0, 7); g.fill();
  g.save(); g.translate(bx, by - lift); if (o.face === 'right') g.scale(-1, 1);
  g.drawImage(o.img || monSheet(o.sp), 0, 0, 64, 64, -sw / 2, -sh * .94, sw, sh); g.restore();
  if (o.alert && tick - o.alert < 40) { g.fillStyle = '#e84838'; g.font = `${pxT(9 * Z)}px ${FONT}`; g.textAlign = 'center'; g.fillText('!', bx, by - sh - lift - 2 * Z); }
  if (!o.nolabel) labels.push([{ name: (o.boss ? 'Gardien ' : '') + SP[o.sp].name + ' N.' + o.lvl, foe: true }, bx - T / 2, by - lift - sh * .62 + T]);
}
async function mobFight(o) {
  o.alert = tick; sfx(pick(['cry1.ogg', 'cry2.ogg', 'oddGrowl.ogg']), .4); await sleep(350);
  const wild = o.keep || elite(towerMon(o.sp, o.lvl), DG.fl, o.boss);
  const r = await battle({ wild, noRun: o.boss, boss: o.boss, floor: DG.fl, bg: THEMES[DG.fl].bg });
  await evolutions(); closeBattle();
  if (r === 'lose') return dunLose();
  // fuite devant un Écho sauvage : il s'en va pour de bon, sans rien laisser. Restent en place ceux qui gardent quelque chose (coffre, passage, cage, agresseur)
  if (r === 'run' && !o.guard && !o.gate && !o.boss && !/^(cage|agresseur)/.test(o.id || '')) {
    const i = DG.mobs.indexOf(o); if (i >= 0) DG.mobs.splice(i, 1); if (DG.chaser === o) DG.chaser = null; if (o.id && !save.dun.gone.includes(o.id)) save.dun.gone.push(o.id);
    return say(`${SP[o.sp].name} disparaît dans la brume.`, 900);
  }
  if (r === 'run') { // un garde reste là avec ses blessures et attend que tu t'éloignes
    Object.assign(o, { keep: wild, rest: tick + 300, hold: 1, seen: 0, wind: null, dash: 0, dashD: null }); if (DG.chaser === o) DG.chaser = null;
    if (!DG.mobs.includes(o)) DG.mobs.push(Object.assign(o, { id: o.id || 'mim' + o.x + '_' + o.y, aggro: true, cd: 60, face: 'left' }));
    const left = Math.max(1, Math.round(wild.hp / stat(wild, 'hp') * 100));
    if (o.guard) return say(`Tu as fui, donc le coffre reste fermé. ${SP[o.sp].name} le garde toujours, il lui reste ${left} % de ses PV. Bats-le pour l'ouvrir.`);
    if (o.gate) return say(`${SP[o.sp].name} garde le passage. Il lui reste ${left} % de ses PV.`, 1500);
    return;
  }
  const i = DG.mobs.indexOf(o); if (i >= 0) DG.mobs.splice(i, 1);
  if (o.id) save.dun.gone.push(o.id);
  if (save.run.regen) for (const m of save.team) if (m.hp > 0) m.hp = Math.min(stat(m, 'hp'), m.hp + Math.ceil(stat(m, 'hp') * .1 * save.run.regen));
  if (r === 'win') { const c = o.boss ? 150 + o.lvl * 6 : Math.round(o.lvl * 1.6 + rand(2, 8)); await gainCoins(c); }
  if (o.boss) { healAll(); DG.chests.push({ id: 'boss' + DG.fl, x: o.x, y: o.y, sz: 3, min: 3 }); await say("Le gardien se dissout dans la brume. Un coffre royal apparaît, et le portail est libre. Tes Échos reprennent des forces."); }
  else if (r === 'win' && Math.random() < .15) { const k = pick(['potion', 'potion', 'lanterne', 'super']); save.bag[k]++; await say(`${SP[o.sp].name} a laissé tomber : ${ITEMS[k][0]}.`, 1000); }
}
async function gainCoins(n) { save.coins = (save.coins || 0) + n; sfx('coinecho.wav', .35); await say(`+${n} pièces`, 650); }

// ---------- coffres : la lumière monte de palier en palier
const RAR = [['Commun', '#d8d0c0'], ['Or', '#ffcc33'], ['Platine', '#bfeaff'], ['Légendaire', '#ff7a1a'], ['Mythique', '#ff4bd8']];
const STATN = { hp: 'PV', atk: 'Attaque', def: 'Défense', spd: 'Vitesse', pm: 'PM max' };
const PERKS = { luck: ['Trèfle de brume', 'Les coffres sont plus généreux'], xp: ['Plume de sage', "+25 % d'expérience"], regen: ['Cœur tranquille', 'Soigne 10 % des PV après chaque combat'] };
const lead = () => save.team[0];
function boost(m, k, n) { m.bon ||= {}; m.bon[k] = (m.bon[k] || 0) + n; if (k === 'hp') m.hp += n; }
function perk(k) { save.run[k] = (save.run[k] || 0) + 1; return [PERKS[k][0], PERKS[k][1] + " (jusqu'à ta sortie de la tour)"]; }
async function joinTeam(m) { sfx('recrue.ogg', .5); await loadMon(m.id); if (save.team.length < 6) { save.team.push(m); await say(`${nm(m)} rejoint ton équipe !`, 1000); } else if (save.box.length < boxCap()) { save.box.push(m); await say(`Ton équipe est pleine. ${nm(m)} part dans ta réserve.`, 1200); } else await say(`Ta réserve est pleine (${boxCap()} places). ${nm(m)} retourne dans la brume.`, 1400); seen(m.id, 3); }
async function teamUp(n) { for (const m of save.team) for (let i = 0; i < n; i++) { m.xp = xpFor(m.lvl + 1); await levelUp(m); } await evolutions(); if (!B) $('#battle').classList.add('hidden'); }
const allStats = (n, who = lead()) => { for (const k of ['hp', 'atk', 'def', 'spd']) boost(who, k, n); };
const LOOT = [
  [() => (save.bag.potion += 3, ['3 Potions', 'Soigne 20 PV']), () => (save.bag.lanterne += 3, ['3 Lanternes', 'Pour capturer des Échos']), () => (save.bag.super++, ['Super Potion', 'Soigne 60 PV']), () => (save.coins = (save.coins || 0) + 30, ['30 pièces', 'À dépenser à la Halte'])],
  [() => { const k = pick(['atk', 'def', 'spd']); boost(lead(), k, 4); return [`Fruit de ${STATN[k].toLowerCase()}`, `+4 ${STATN[k]} pour ${nm(lead())}, pour toujours`]; }, () => (save.coins = (save.coins || 0) + 90, ['Bourse dorée', '90 pièces']), () => (save.bag.grande += 2, ['2 Grandes Lanternes', 'Capture deux fois mieux']), () => (save.bag.plume++, save.bag.super++, ["Plume d'aube et Super Potion", 'Ranime un Écho K.O.'])],
  [() => perk('luck'), () => perk('xp'), () => perk('regen'), () => (save.bag.eclat += 2, ['2 Éclats de brume', '+1 niveau chacun']), () => { allStats(4); return ['Cristal de force', `+4 dans toutes les stats de ${nm(lead())}`]; }],
  [() => ['Brume dorée', '+2 niveaux à toute ton équipe', () => teamUp(2)], () => { allStats(9); return ['Couronne de brume', `+9 dans toutes les stats de ${nm(lead())}`]; }, () => { const m = towerMon(pick(STARTERS), lvlAt(DG.fl) + 1); return ['Un Écho rare', `${nm(m)} sort du coffre`, () => joinTeam(m)]; }],
  [() => { const m = towerMon('galetor', lvlAt(DG.fl) + 3); return ['Galetor', `L'Écho mythique de la roche veut te suivre`, () => joinTeam(m)]; }, () => ["Pluie d'étoiles", '+4 niveaux à toute ton équipe', () => teamUp(4)], () => { for (const m of save.team) allStats(8, m); return ['Bénédiction de la tour', '+8 dans toutes les stats de toute ton équipe']; }],
];
async function chestAnim(r, [t, s], size = '') {
  const el = $('#chest'), c = el.querySelector('canvas').getContext('2d'), lo = el.querySelector('.loot'), tier = el.querySelector('.tier');
  const drawC = open => { c.imageSmoothingEnabled = false; c.clearRect(0, 0, 16, 16); c.drawImage(IMG['tiles/objects'], open ? 16 : 0, 0, 16, 16, 0, 0, 16, 16); };
  const set = i => { el.style.setProperty('--c', i < 0 ? '#e84838' : RAR[i][1]); el.dataset.t = i; };
  set(0); el.className = 'charge'; el.style.setProperty('--amp', 2); el.style.setProperty('--g', 6); lo.innerHTML = ''; tier.textContent = ''; drawC(0);
  if (size) { tier.textContent = size; tier.className = 'tier pop'; }
  await sleep(size ? 800 : 500);
  const last = r < 0 ? 0 : r;
  for (let i = 0; i <= last; i++) {
    set(i); el.style.setProperty('--amp', 2 + i * 2.5); el.style.setProperty('--g', 8 + i * 10);
    tier.textContent = RAR[i][0]; tier.className = 'tier'; void tier.offsetWidth; tier.className = 'tier pop';
    tone(330 * 2 ** (i * 4 / 12), .18, 'square', .07); tone(660 * 2 ** (i * 4 / 12), .25, 'triangle', .05);
    if (i) { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 180); }
    await sleep(i === last ? 900 + i * 150 : i < 3 ? 600 : 470);
  }
  if (r < 0) { set(-1); tier.textContent = 'Piège !'; tier.className = 'tier pop'; tone(180, .5, 'sawtooth', .08, 60); await sleep(500); }
  for (let i = 0; i < 6; i++) tone(200 + i * 90, .05, 'square', .03); await sleep(250);
  el.className = 'open r' + r; drawC(1);
  if (r >= 2) sfx('tresor.ogg', .5); else if (r >= 0) sfx('ding.wav', .5);
  const conf = el.querySelector('.confetti'); conf.innerHTML = '';
  for (let i = 0; i < (r < 0 ? 0 : 14 + r * 9); i++) { const sp2 = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260; sp2.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 80}px;--d:${.6 + Math.random() * .7}s;background:${r >= 6 ? `hsl(${Math.random() * 360} 90% 65%)` : i % 3 ? 'var(--c)' : '#fff'}`; conf.append(sp2); }
  lo.innerHTML = `<b>${esc(t)}</b><span>${esc(s)}</span><small>Clique pour continuer</small>`;
  await sleep(500);
  await new Promise(res => { const done = () => { curMenu = null; el.onclick = null; res(); }; el.onclick = done; curMenu = { key: k => { if (k === 'a' || k === 'b') done(); } }; });
  el.className = 'hidden';
}
async function openChest(ch) {
  DG.chests.splice(DG.chests.indexOf(ch), 1); save.dun.gone.push(ch.id);
  if (!ch.min && Math.random() < CFG.chest.trap - (save.run.luck || 0) * .02) {
    await chestAnim(-1, ['Le coffre a des dents !', "C'était un Écho déguisé."]);
    const lvl = lvlAt(DG.fl) + 2;
    return mobFight({ sp: pick(THEMES[DG.fl].pool), lvl, x: ch.x, y: ch.y, fx: ch.x, fy: ch.y, t: 1 });
  }
  const r = rollRarity(ch.sz || 0, ch.min || 0), res = lootRoll(r);
  await chestAnim(r, res, SIZES[ch.sz || 0][0]);
  if (res[2]) await res[2]();
}

// ---------- hutte, autel
async function hutEvent() {
  if (save.dun.gone.includes('hut')) return say("Dame Brindille : Je t'ai déjà aidé, petit, et mon chaudron est vide. Va, et ferme la porte, ça refroidit.");
  await say("Dame Brindille : Entre vite, tu fais rentrer la brume ! J'ai des herbes pour une seule potion. Dis-moi ce qu'il te faut.");
  const all = [
    ['Soin complet', 'Toute ton équipe, PV au max', async () => { healAll(); await say('Tes Échos sont en pleine forme.', 900); }],
    ['Entraînement', '+3 dans chaque stat pour un Écho', async () => { const i = await pickMon("Qui s'entraîne ?", false, () => true), m = save.team[i]; allStats(3, m); await say(`${nm(m)} sort de là plus fort.`, 900); }],
    ['Bénédiction', 'Un bonus au hasard pour cette ascension', async () => { const [a, b] = perk(pick(Object.keys(PERKS))); await say(`${a} : ${b}.`); }],
    ['Thé à la brume', '+1 niveau à toute ton équipe', () => teamUp(1)],
    ['Panier', '2 Éclats de brume et 2 Super Potions', async () => { save.bag.eclat += 2; save.bag.super += 2; await say('Tu ranges le panier dans ton sac.', 900); }],
  ].sort(() => Math.random() - .5).slice(0, 3);
  const i = await menu(all.map((o, i) => ({ html: `<span>${o[0]}<small>${o[1]}</small></span>`, value: i, cls: 'center' })), { title: 'La hutte de Dame Brindille', cols: 1 });
  save.dun.gone.push('hut'); await all[i][2]();
}
async function altarEvent() {
  if (save.dun.gone.includes('altar')) return say("L'autel est froid. Il ne donne qu'une fois.");
  await say("Un autel est couvert de brume. Il demande la moitié des PV de ton équipe, et tu ne sauras qu'après ce qu'il donne en échange. Ça peut être une attaque.");
  const c = await menu([{ label: "Toucher l'autel", value: 1, cls: 'c-red center' }, { label: 'Partir', value: 0, cls: 'center' }], { cols: 1, title: 'Autel de brume' });
  if (!c) return;
  save.dun.gone.push('altar'); for (const m of save.team) if (m.hp > 0) m.hp = Math.max(1, Math.floor(m.hp / 2));
  const r = Math.random();
  if (r < .3) { const [a, b] = perk(pick(Object.keys(PERKS))); await say(`L'autel s'illumine. ${a} : ${b}.`); }
  else if (r < .55) { await say('La brume entre dans tes Échos...'); await teamUp(1); }
  else if (r < .8) { allStats(6); await say(`${nm(lead())} brille. +6 dans toutes ses stats, pour toujours.`); }
  else {
    await say("L'autel grogne. Des Échos sortent de la brume autour de toi !");
    let n = 0; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2]]) { const x = P.x + dx, y = P.y + dy; if (n < 3 && mobFree(x, y)) { const lvl = lvlAt(DG.fl) + 1; DG.mobs.push({ sp: evoId(pick(THEMES[DG.fl].pool), lvl), lvl, x, y, fx: x, fy: y, t: 1, cd: 30, seen: 1, face: 'left' }); n++; } }
  }
}

// ---------- Halte des Dresseurs (après l'étage 5)
MAPS.halte = { name: 'Halte des Dresseurs', bg: 'grass', rows: [
  'TTTTTTTTTTTTTTTTTTTT', 'TT................TT', 'T..................T', 'T..................T', 'T..................T', 'T..................T', 'T........==........T',
  'T........==........T', 'T..FF....==....FF..T', 'T==================T', 'T........==........T', 'T........==........T', 'TT.......==.......TT', 'TTTTTTTTTTTTTTTTTTTT'],
  objs: [{ k: 'cabin1', x: 2, y: 1, door: [3, 5], act: 'soin', label: 'Soins' }, { k: 'cabin2', x: 13, y: 1, door: [3, 5], act: 'boutique', label: 'Boutique' }],
  warp: () => null, signs: {} };
prepMap(MAPS.halte);
NPCS.halte = [
  { id: 'gus', name: 'Marchand Gus', skin: 'miner', x: 15, y: 8, dir: 'down', talk: () => shop() },
  { id: 'theo', name: 'Coach Théo', skin: 'postboy', x: 4, y: 8, dir: 'down', talk: () => coach() },
  { id: 'veil', name: 'Veilleuse Ida', skin: 'monk', x: 7, y: 7, dir: 'down', talk: async () => { healAll(); son('soin'); await say('Veilleuse Ida : Assieds-toi, j\'ai mis de l\'eau à chauffer. Enlève tes bottes, au moins cinq minutes. Ceux qui ne les enlèvent pas, je les vois redescendre sur le dos des autres.'); } },
];
FACES['Marchand Gus'] = 'miner'; FACES['Coach Théo'] = 'postboy'; FACES['Veilleuse Ida'] = 'monk';
const HALTE_PORTAL = [9, 2];
const SHOP_ALL = [['potion', 25, 0], ['super', 70, 0], ['ether', 45, 0], ['lanterne', 35, 0], ['grande', 110, 0], ['plume', 140, 0], ['eclat', 220, 0], ['mega', 170, 15], ['grand_ether', 190, 15], ['lant_argent', 280, 15], ['the_brume', 240, 25], ['imperial', 400, 25], ['lant_aube', 600, 35], ['eclat_grand', 850, 35], ['elixir', 1000, 45]];
let SHOP = SHOP_ALL;
async function shop() {
  await say('Marchand Gus : Fais voir tes pièces. J\'ai monté tout ça sur mon dos, alors les prix montent avec les étages. Et je rachète les matériaux, les pierres surtout, pour caler ma charrette.', 900);
  { // l'étal change à chaque passage : une potion toujours là, le reste tiré au sort parmi ce que l'étage permet
    const fl = save.dun?.fl || 0, all = SHOP_ALL.filter(x => x[2] <= fl && x[0] !== 'potion'), key = fl + '_' + (save.story?.wipes || 0) + '_' + (save.cycle || 0);
    if (!save.dun || save.dun.shopKey !== key) { const pick5 = all.slice().sort(() => Math.random() - .5).slice(0, 6).map(x => x[0]); if (save.dun) { save.dun.shopKey = key; save.dun.shopList = pick5; } SHOP = [SHOP_ALL[0], ...all.filter(x => pick5.includes(x[0]))]; }
    else SHOP = [SHOP_ALL[0], ...all.filter(x => save.dun.shopList.includes(x[0]))];
  }
  while (true) {
    const mode2 = await menu([{ label: 'Acheter', value: 'buy', cls: 'gold center' }, { label: 'Vendre des matériaux', value: 'sell', cls: 'center' }], { cancel: true, cols: 2, title: `Boutique, tu as ${save.coins || 0} pièces` });
    if (!mode2) return; if (mode2 === 'sell') { await sellMats(); continue; }
    break;
  }
  while (true) {
    const i = await menu(SHOP.map(([k, p], i) => ({ html: `<img src="img/items/${ITEM_ICON[k]}.png" alt="" class="ico"><span>${ITEMS[k][0]} <b class="price">${p}</b> <i style="color:${RAR[p < 60 ? 0 : p < 200 ? 1 : p < 500 ? 2 : 3][1]};font-style:normal">${RAR[p < 60 ? 0 : p < 200 ? 1 : p < 500 ? 2 : 3][0]}</i><small>${ITEMS[k][1]}, tu en as ${save.bag[k] || 0}</small></span>`, value: i, disabled: (save.coins || 0) < p })), { cancel: true, title: `Boutique, tu as ${save.coins || 0} pièces`, wide: true });
    if (i === null) return;
    const [k, p] = SHOP[i]; save.coins -= p; save.bag[k] = (save.bag[k] || 0) + 1; sfx('coinecho.wav', .35);
  }
}
async function coach() {
  save.coachN ||= 0;
  await say("Coach Théo : On fait dix minutes, et demain il ne pourra plus monter les escaliers. Après-demain, il les montera deux par deux. Plus tu reviens, plus c'est cher.", 900);
  while (true) {
    const p = 60 + save.coachN * 30;
    const k = await menu(['hp', 'atk', 'def', 'spd'].map(k => ({ html: `<span>+${k === 'hp' ? 5 : 3} ${STATN[k]} <b class="price">${p}</b><small>Pour un Écho, pour toujours</small></span>`, value: k, disabled: (save.coins || 0) < p })), { cancel: true, title: `Entraînement, tu as ${save.coins || 0} pièces` });
    if (!k) return;
    const i = await pickMon('Qui s\'entraîne ?', true, () => true); if (i === null) continue;
    save.coins -= p; save.coachN++; boost(save.team[i], k, k === 'hp' ? 5 : 3); sfx('niveau.ogg', .4);
    await say(`${nm(save.team[i])} : +${k === 'hp' ? 5 : 3} ${STATN[k]} !`, 900);
  }
}
async function haltePortal() {
  const n = save.dun.fl + 1, c = await menu([{ html: `<span>Monter à l'étage ${n}<small>` + esc(THEMES[n].name) + '</small></span>', value: 1, cls: 'c-red center' }, { label: 'Rester à la Halte', value: 0, cls: 'center' }], { cols: 1, title: 'Portail' });
  if (c) await goFloor(n);
}

// ---------- la maison
const HOUSE_OBJ = { bed: ['interior', 195, 480, 25, 33], pc: ['interior', 112, 790, 16, 27], shelf: ['interior', 208, 598, 32, 34], plant: ['interior', 166, 448, 20, 34], wardrobe: ['interior', 161, 512, 28, 33], fire: ['interior', 224, 910, 32, 42], rug: ['interior', 148, 883, 56, 57] };
Object.assign(OBJ, HOUSE_OBJ, { farm: ['farm', 0, 0, 48, 64] });
MAPS.maison = { name: 'Ta maison', bg: 'grass', inside: true, rows: [
  'TTTTTTTTTTTT', 'TTTTTTTTTTTT', 'T..........T', 'T..........T', 'T..........T', 'T..........T', 'T..........T', 'T..........T', 'T..........T', 'TTTTT..TTTTT'],
  objs: [{ k: 'rug', x: 4, y: 4, deco: 1 }, { k: 'fire', x: 5, y: 0 }, { k: 'bed', x: 1, y: 1, act: 'lit' }, { k: 'wardrobe', x: 3, y: 0 }, { k: 'pc', x: 9, y: 1, act: 'pc' }, { k: 'shelf', x: 7, y: 0, act: 'projets' }, { k: 'plant', x: 1, y: 6 }],
  warp: (x, y) => y === 9 ? ['bourg', 18, 8, 'down'] : null, signs: {} };
prepMap(MAPS.maison);
for (const o of MAPS.maison.objs) if (o.deco) for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) MAPS.maison.block.delete((o.x + x) + ',' + (o.y + y));
function drawInside(ctx, m, ch, x, y, dx, dy, k) {
  const s = 16 * k;
  if (ch !== 'T') { ctx.fillStyle = (x + (y >> 1)) % 2 ? '#b07a48' : '#a87040'; ctx.fillRect(dx, dy, s, s); ctx.fillStyle = '#8a5a30'; ctx.fillRect(dx, dy + s - k, s, k); if ((x * 3 + y) % 4 === 0) ctx.fillRect(dx + 7 * k, dy, k, s); return; }
  if (y < 0 || y >= m.h || x < 0 || x >= m.w) { ctx.fillStyle = '#120e18'; ctx.fillRect(dx, dy, s, s); return; }
  if (y <= 1 && x > 0 && x < m.w - 1) { ctx.fillStyle = y === 0 ? '#5a4a78' : '#6a5a8a'; ctx.fillRect(dx, dy, s, s); ctx.fillStyle = '#7a6a9c'; for (let i = 0; i < 4; i++) ctx.fillRect(dx + (i * 4 + (y & 1) * 2) * k, dy + 3 * k, k, k), ctx.fillRect(dx + (i * 4 + 2 - (y & 1) * 2) * k, dy + 10 * k, k, k); if (y === 1) { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(dx, dy + 12 * k, s, 4 * k); ctx.fillStyle = '#6a5038'; ctx.fillRect(dx, dy + 12 * k, s, k); } return; }
  ctx.fillStyle = '#2a2236'; ctx.fillRect(dx, dy, s, s); ctx.fillStyle = '#3a3048'; ctx.fillRect(dx + k, dy + k, s - 2 * k, s - 2 * k);
}
function farmSprite() {
  const c = mkCanvas(48, 64), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.fillStyle = '#6a4424'; x.fillRect(0, 8, 48, 56); x.fillStyle = '#4a2c14'; for (let r = 0; r < 4; r++) x.fillRect(2, 14 + r * 13, 44, 3);
  x.fillStyle = '#c8a060'; x.fillRect(0, 6, 48, 3); x.fillRect(0, 6, 3, 58); x.fillRect(45, 6, 3, 58); for (let i = 0; i < 48; i += 8) x.fillRect(i, 2, 3, 8);
  const berries = ['wood_berry', 'fire_berry', 'earth_berry', 'sky_berry'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const im = IMG['items/' + berries[(r + i) % 4]]; if (im) x.drawImage(im, 0, 0, 24, 24, 4 + i * 14, 4 + r * 13, 14, 14); }
  return c;
}
function refreshFarm() {
  const m = MAPS.bourg; if (!save.home?.ferme || m.objs.some(o => o.k === 'farm')) return;
  IMG['tiles/farm'] = farmSprite(); m.objs.push({ k: 'farm', x: 20, y: 3, act: 'ferme' }); prepMap(m);
}
const BERRIES = { baie_pv: ['Baie de sève', 'hp', 'wood_berry'], baie_atk: ['Baie de braise', 'atk', 'fire_berry'], baie_def: ['Baie de roc', 'def', 'earth_berry'], baie_spd: ['Baie de vent', 'spd', 'sky_berry'] };
async function farmEvent() {
  const h = save.home, n = h.pousse || 0;
  if (n) { h.pousse = 0; for (let i = 0; i < n; i++) { const k = pick(Object.keys(BERRIES)); save.bag[k] = (save.bag[k] || 0) + 1; } sfx('ding.wav', .4); await say(`Tu récoltes ${n} baie${n > 1 ? 's' : ''}. La ferme pousse à chaque étage que tu montes.`); }
  else await say("Rien à récolter. La ferme pousse à chaque étage que tu montes dans la tour.", 1200);
  await feedMenu();
}
async function feedMenu() {
  while (true) {
    const ks = Object.keys(BERRIES).filter(k => save.bag[k] > 0);
    if (!ks.length) return;
    const k = await menu(ks.map(k => ({ html: `<img src="img/items/${BERRIES[k][2]}.png" alt="" class="ico"><span>${BERRIES[k][0]} x${save.bag[k]}<small>+2 ${STATN[BERRIES[k][1]]}, pour toujours</small></span>`, value: k })), { cancel: true, title: 'Nourrir un Écho' });
    if (!k) return;
    const i = await pickMon('Qui a faim ?', true, () => true); if (i === null) continue;
    save.bag[k]--; boost(save.team[i], BERRIES[k][1], 2); sfx('niveau.ogg', .35);
    await say(`${nm(save.team[i])} adore. +2 ${STATN[BERRIES[k][1]]}.`, 900);
  }
}
const PROJECTS = { ferme: ['La ferme', 'Des baies qui renforcent tes Échos, elles poussent pendant tes ascensions'], pc: ['Le PC', 'Le bestiaire : tous les Échos croisés, leurs forces et leurs faiblesses'], atelier: ["L'atelier", 'Les coffres de la tour sont plus souvent rares'], dojo: ['Le dojo', '+20 % d\'expérience, pour toujours'] };
async function projects() {
  const h = save.home ||= {};
  const w = await menu([{ html: '<span>Améliorations<small>Avec tes pièces et tes matériaux</small></span>', value: 'up', cls: 'gold' }, { html: `<span>Grands projets<small>Avec les clés de maison, tu en as ${h.cles || 0}</small></span>`, value: 'key' }], { cancel: true, cols: 2, title: 'Carnet de la maison' });
  if (!w) return; if (w === 'up') return upgrades();
  await say(`Ton carnet de projets. ${h.cles ? `Tu as ${h.cles} clé${h.cles > 1 ? 's' : ''} de maison.` : "Il te faut une clé de maison : tu en gagnes une à chaque sauvegarde de la tour, tous les 10 étages."}`);
  const k = await menu(Object.entries(PROJECTS).map(([k, [n, d]]) => ({ html: `<span>${n}${h[k] ? ' <b style="color:var(--hi)">construit</b>' : ''}<small>${d}</small></span>`, value: k, disabled: !!h[k] || !h.cles })), { cancel: true, title: 'Carnet de projets', cols: 1, wide: true });
  if (!k) return;
  h.cles--; h[k] = 1; sfx('tresor.ogg', .45);
  if (k === 'ferme') refreshFarm();
  await say(`${PROJECTS[k][0]} est construit${k === 'ferme' || k === 'pc' ? '' : ''} !${k === 'ferme' ? ' Elle est juste à côté de ta maison.' : ''}`);
}

// ---------- bestiaire
function seen(id, lv = 1) { save.dex ||= {}; save.dex[id] = Math.max(save.dex[id] || 0, lv); }
const weakTo = types => Object.keys(TYPES).filter(t => eff(t, types) > 1);
const resists = types => Object.keys(TYPES).filter(t => eff(t, types) < 1);
const goodVs = types => [...new Set(types.flatMap(t => STRONG[t]))];
async function openPC(sel) {
  const ids = Object.keys(SP), dex = save.dex || {}; await Promise.all(Object.keys(dex).filter(i => SP[i]).map(loadMon));
  const b = openWin('Bestiaire', true, true);
  sel ||= ids.find(i => dex[i]) || ids[0];
  const s = SP[sel], st = dex[sel] || 0, lab = ['Jamais vu', 'Vu', 'Battu', 'Capturé'][st];
  b.innerHTML = `<div class="pc"><div class="pcgrid">${ids.map(i => `<button data-id="${i}" class="${i === sel ? 'on' : ''} ${dex[i] ? '' : 'unk'}">${dex[i] ? `<img src="${icon(i)}" alt="">` : '<span class="q">?</span>'}</button>`).join('')}</div>
  <div class="pcinfo">${st ? `<img class="big" src="${icon(sel)}" alt=""><h3>${esc(s.name)} ${tags(s.types)} ${rarTag(sel)}</h3><p class="st">${lab}</p>${s.desc ? `<p>${esc(s.desc)}</p>` : ''}
  <div class="kv"><b>Faible contre</b><span>${tags(weakTo(s.types)) || 'rien'}</span></div><div class="kv"><b>Résiste à</b><span>${tags(resists(s.types)) || 'rien'}</span></div><div class="kv"><b>Fort contre</b><span>${tags(goodVs(s.types)) || 'rien'}</span></div>
  ${['PV', 'Attaque', 'Défense', 'Vitesse'].map((n, i) => `<div class="sbar"><span>${n}</span><i><em style="width:${Math.min(100, s.st[i] / 1.2)}%"></em></i><b>${s.st[i]}</b></div>`).join('')}` : `<div class="big q">?</div><h3>???</h3><p class="st">Jamais vu. Il rôde quelque part dans la tour.</p>`}</div></div>
  <div class="hint">${Object.keys(dex).length} sur ${ids.length} Échos connus</div>`;
  b.querySelectorAll('[data-id]').forEach(x => x.onclick = () => { sfx('menu.ogg', .3); openPC(x.dataset.id); });
}
const SILU = {};
function silURL(id) { if (SILU[id]) return SILU[id]; const c = mkCanvas(64, 64), x = c.getContext('2d'); x.drawImage(silhouette(id), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3a3260'; x.fillRect(0, 0, 64, 64); return SILU[id] = c.toDataURL(); }

// ---------- sac à dos
const ITEM_ICON = { potion: 'potion', super: 'super_potion', plume: 'feather', lanterne: 'tuxeball', grande: 'tuxeball_grand', eclat: 'gem_cyan_emerald', baie_pv: 'wood_berry', baie_atk: 'fire_berry', baie_def: 'earth_berry', baie_spd: 'sky_berry' };
Object.assign(ITEMS, { baie_pv: ['Baie de sève', '+2 PV pour toujours'], baie_atk: ['Baie de braise', '+2 Attaque pour toujours'], baie_def: ['Baie de roc', '+2 Défense pour toujours'], baie_spd: ['Baie de vent', '+2 Vitesse pour toujours'] });
const POCKETS = [['Soins', ['potion', 'super', 'plume', 'eclat']], ['Capture', ['lanterne', 'grande']], ['Ferme', ['baie_pv', 'baie_atk', 'baie_def', 'baie_spd']]];
async function feedOne(k) { const i = await pickMon('Qui a faim ?', true, () => true); if (i === null) return; save.bag[k]--; boost(save.team[i], BERRIES[k][1], 2); sfx('niveau.ogg', .35); await say(`${nm(save.team[i])} adore. +2 ${STATN[BERRIES[k][1]]}.`, 900); }

// ---------- équipe
let teamSel = 0;
// une jauge : nom, barre, chiffres. La même partout (équipe, réserve)
const jauge = (n, v, mx, c, t = `${v}/${mx}`) => `<div class="jau ${c}"><span>${n}</span><i><u style="width:${Math.max(0, Math.min(100, v / (mx || 1) * 100))}%"></u></i><b>${t}</b></div>`;
const jaugePV = m => { const v = Math.max(0, Math.min(m.hp ?? stat(m, 'hp'), stat(m, 'hp'))), x = stat(m, 'hp'); return jauge('PV', v, x, v ? v / x < .25 ? 'pv bas' : v / x < .5 ? 'pv moy' : 'pv' : 'pv zero'); };
const atq = k => { const [n, t, p] = MOVES[k], c = mpCost(k); return `<li style="--t:${ECTON[t][3]};--td:${ECTON[t][2]}">${ecType(t)}<span>${n}<small>${TYPES[t][0]}</small></span><b>${p ? `Puissance ${p}` : 'Effet'}<small>${c ? `${c} PM` : 'Gratuit'}</small></b></li>`; };
function openTeam() {
  const b = openWin('Équipe', true, true), t = save.team; teamSel = clamp(teamSel, 0, t.length - 1); $('#win').dataset.mat = 'papier';
  const m = t[teamSel], s = SP[m.id], nx = xpFor(m.lvl + 1), pv = xpFor(m.lvl), max = m.lvl >= 100, faible = weakTo(s.types), box = (save.box || []).length;
  const slot = (x, i) => `<button type="button" class="slot ${i === teamSel ? 'on' : ''} ${x.hp ? '' : 'ko'}" data-i="${i}" aria-pressed="${i === teamSel}"><img src="${icon(x.id)}" alt=""><span class="nm"><b>${esc(nm(x))}</b><small>N.${x.lvl}</small></span>${x.hp ? jaugePV(x) : `<div class="jau pv zero"><span>K.O.</span><i></i><b>0/${stat(x, 'hp')}</b></div>`}</button>`;
  const barre = k => { const v = stat(m, k), bo = m.bon?.[k] || 0; return `<div class="sbar"><span>${STATN[k]}</span><i><em style="width:${Math.min(100, (v - bo) / (m.lvl * 2.4 + 20) * 100)}%"></em><em class="bo" style="width:${Math.min(40, bo / (m.lvl * 2.4 + 20) * 100)}%"></em></i><b>${v}${bo ? ` <small>+${bo}</small>` : ''}</b></div>`; };
  b.innerHTML = `<div class="eqp"><div class="gau"><div class="slots">${t.map(slot).join('')}${Array.from({ length: 6 - t.length }, () => '<div class="slot empty">Place libre</div>').join('')}</div>${box ? `<button type="button" class="btn papier center" data-res>${ico('box')}<span>Échanger avec la réserve, ${box}</span></button>` : ''}</div>
  <div class="sum"><div class="stage" data-t="${s.types[0]}"><img src="${icon(m.id)}" alt=""></div>
  <div class="ident"><h3>${esc(nm(m))}</h3><p>Niveau ${m.lvl}</p><div class="pu">${s.types.map(x => ecPuce(x)).join('')}</div>${teamSel ? '<button type="button" class="btn gold center" data-lead>Mettre en tête</button>' : `<p class="tetiere">${ico('lamp')}En tête de l'équipe</p>`}</div>
  ${m.hp ? '' : `<p class="kos"><b>K.O.</b> Une Plume d'aube le ranime. Les soins aussi, gratuits : Ysolde au village, le Veilleur au pied de la tour, les haltes.</p>`}
  <div class="jauges">${jaugePV(m)}${jauge('PM', curMp(m), maxMp(m), 'pm')}${jauge('XP', max ? 1 : m.xp - pv, max ? 1 : nx - pv, 'xpj', max ? 'Niveau max' : `${nx - m.xp} avant N.${m.lvl + 1}`)}</div>
  <section><h4>Attaques</h4><ul class="atqs">${m.moves.map(atq).join('')}</ul></section>
  <section><h4>Forces</h4>${['atk', 'def', 'spd'].map(barre).join('')}<h4>Craint</h4><div class="pu">${faible.map(x => ecPuce(x)).join('') || 'Aucun type'}</div></section></div></div>`;
  b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { teamSel = +x.dataset.i; sfx('menu.ogg', .3); openTeam(); $(`#win [data-i="${teamSel}"]`)?.focus({ preventScroll: true }); });
  b.querySelector('[data-lead]')?.addEventListener('click', () => { t.unshift(t.splice(teamSel, 1)[0]); teamSel = 0; store(); updateHUD(true); openTeam(); });
  b.querySelector('[data-res]')?.addEventListener('click', () => { sfx('menu.ogg', .3); openReserve(teamSel); });
}

// ---------- multijoueur : bulles, dons, échanges. Se battre à deux se fait seulement en guilde (coop.js)
function bubble(m) { if (m.text) net.bubbles[m.name] = { text: m.text, until: Date.now() + clamp(2500 + m.text.length * 90, 3000, 10000) }; }
function drawBubble(bu, cx, by, fs) {
  const f = fs, max = 70 * Z, lines = [], pad = f * .55, left = bu.until - Date.now();
  g.font = `${f}px ${FONT}`;
  let cur = ''; for (const w of bu.text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
  const w = Math.max(...lines.map(l => g.measureText(l).width)) + pad * 2, h = lines.length * f * 1.15 + pad * 1.4, x = Math.round(cx - w / 2), y = Math.round(by - h - Z * 4), b = Math.max(2, Z * .7);
  g.globalAlpha = Math.min(1, left / 500);
  g.fillStyle = '#14100c'; g.fillRect(x - b, y, w + b * 2, h); g.fillRect(x, y - b, w, h + b * 2);
  g.fillStyle = '#efe4c8'; g.fillRect(x, y, w, h);
  g.fillStyle = '#14100c'; g.beginPath(); g.moveTo(cx - Z * 3 - b, y + h); g.lineTo(cx + Z * 3 + b, y + h); g.lineTo(cx, y + h + Z * 4 + b); g.fill();
  g.fillStyle = '#efe4c8'; g.beginPath(); g.moveTo(cx - Z * 3, y + h - 1); g.lineTo(cx + Z * 3, y + h - 1); g.lineTo(cx, y + h + Z * 4); g.fill();
  g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.textBaseline = 'top';
  lines.forEach((l, i) => g.fillText(l, cx, y + pad * .7 + i * f * 1.15));
  g.textBaseline = 'bottom'; g.globalAlpha = 1;
}
const sysChat = text => { net.chat.push({ name: 'Info', text }); renderChat(); if ($('#chat')?.classList.contains('min')) gain(text, 'multi'); }; // chat replié : le message passe en notification
const dm = (o, t, d) => fetch('/dm', { method: 'POST', body: JSON.stringify({ to: o.id, from: net.id, name: save.name, t, d }) }).catch(() => {});
const inRun = () => !!(save.dun || save.snap);
const allMons = () => [...save.team, ...save.box];
const dropMon = m => { for (const a of [save.team, save.box]) { const i = a.indexOf(m); if (i >= 0) a.splice(i, 1); } };
const addMon = m => (save.team.length < 6 ? save.team : save.box).push(m);
const monOpt = (m, v) => ({ html: `<img src="${icon(m.id)}" alt=""><span>${esc(nm(m))}<small>N.${m.lvl}</small></span>`, value: v });
function cleanMon(m) {
  if (!m || !SP[m.id]) return null;
  const r = { id: m.id, lvl: clamp(m.lvl | 0, 1, 100), moves: (m.moves || []).filter(k => MOVES[k]).slice(0, 4), bon: {} };
  for (const k of ['hp', 'atk', 'def', 'spd']) r.bon[k] = clamp(m.bon?.[k] | 0, 0, 400);
  r.bon.pm = clamp(m.bon?.pm | 0, 0, PM_CAP);
  r.xp = xpFor(r.lvl); if (!r.moves.length) r.moves = mkMon(r.id, r.lvl).moves; r.hp = stat(r, 'hp'); return r;
}
async function playerMenu(o) {
  const c = await menu([
    { html: '<span>Donner des pièces<small>Tu en as ' + (save.coins || 0) + '</small></span>', value: 'coins' },
    { html: '<span>Donner un objet<small>Depuis ton sac</small></span>', value: 'item' },
    { html: '<span>Proposer un échange<small>Un de tes Échos contre un des siens</small></span>', value: 'trade' },
    ...(save.map === 'nuit' ? [{ html: '<span>Défier à l\'arène<small>Mise : pièces, objet ou Écho</small></span>', value: 'duel', cls: 'c-red' }] : []),
    { label: 'Fermer', value: 0, cls: 'center' }], { title: o.name });
  if (!c) return;
  if (c === 'duel') return duelAsk(o);
  if (inRun()) return say("Pas de don ni d'échange pendant une ascension. Fais-le en ville.");
  if (c === 'coins') {
    const n = await menu([10, 50, 100, 500].filter(n => n <= (save.coins || 0)).map(n => ({ label: n + ' pièces', value: n })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Combien ?' });
    if (!n) return; save.coins -= n; dm(o, 'coins', { n }); store(); return say(`Tu donnes ${n} pièces à ${o.name}.`, 1200);
  }
  if (c === 'item') {
    const k = await menu(Object.keys(ITEMS).filter(k => save.bag[k] > 0).map(k => ({ html: `<img src="img/items/${ITEM_ICON[k]}.png" alt="" class="ico"><span>${ITEMS[k][0]}<small>x${save.bag[k]}</small></span>`, value: k })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Quel objet ?' });
    if (!k) return; save.bag[k]--; dm(o, 'item', { k }); store(); return say(`Tu donnes ${ITEMS[k][0]} à ${o.name}.`, 1200);
  }
  if (c === 'trade') {
    const list = allMons().filter(m => save.team.length > 1 || !save.team.includes(m));
    const i = await menu(list.map((m, i) => monOpt(m, i + 1)).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Quel Écho proposer ?' });
    if (!i) return; const tid = Math.random().toString(36).slice(2, 9); (net.trades ||= {})[tid] = list[i - 1];
    dm(o, 'trade', { tid, mon: list[i - 1] }); return say(`Proposition envoyée à ${o.name}. Il doit choisir ce qu'il te donne.`, 1500);
  }
}
function onDM(d) {
  if (d.t === 'coins') { const n = clamp(d.d.n | 0, 0, 500); save.coins = (save.coins || 0) + n; store(); sfx('coinecho.wav', .4); return sysChat(`${d.name} t'a donné ${n} pièces.`); }
  if (d.t === 'item' && ITEMS[d.d.k]) { save.bag[d.d.k] = (save.bag[d.d.k] || 0) + 1; store(); return sysChat(`${d.name} t'a donné : ${ITEMS[d.d.k][0]}.`); }
  if (d.t === 'tradeno') return sysChat(`${d.name} a refusé ton échange.`);
  if (d.t === 'tradeok') {
    const mine = net.trades?.[d.d.tid], got = cleanMon(d.d.mon); if (!mine || !got) return;
    delete net.trades[d.d.tid]; dropMon(mine); addMon(got); seen(got.id, 3); store(); sfx('recrue.ogg', .4);
    return sysChat(`Échange fait : ${nm(mine)} part chez ${d.name}, tu reçois ${nm(got)} N.${got.lvl}.`);
  }
  (net.inbox ||= []).push(d);
}
async function askDM(d) {
  const o = { id: d.from, name: d.name };
  if (d.t === 'trade') {
    const got = cleanMon(d.d.mon); if (!got) return;
    if (inRun()) { dm(o, 'tradeno', {}); return sysChat(`${d.name} voulait échanger, mais tu es dans la tour.`); }
    const list = allMons().filter(m => save.team.length > 1 || !save.team.includes(m));
    const i = await menu(list.map((m, i) => monOpt(m, i + 1)).concat({ label: 'Refuser', value: 0, cls: 'center' }), { title: `${d.name} te propose ${nm(got)} N.${got.lvl}, tu donnes qui ?` });
    if (!i) return dm(o, 'tradeno', {});
    const mine = list[i - 1]; dropMon(mine); addMon(got); seen(got.id, 3); store(); dm(o, 'tradeok', { tid: d.d.tid, mon: mine }); sfx('recrue.ogg', .4);
    return say(`Échange fait ! ${nm(got)} rejoint ton équipe.`, 1400);
  }
}
setInterval(() => { if (net.inbox?.length && mode === 'world' && !lock && !curMenu && !msg) { const d = net.inbox.shift(); script(() => askDM(d)); } }, 500);

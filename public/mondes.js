// Échos d'Aubrume : les 5 mondes de la tour (10 étages chacun).
// Tout l'équilibrage des étages se règle dans WORLDS et PHASES, rien ailleurs.

const WORLDS = [
  { n: 1, name: 'Lisière des Lucioles', from: 1, to: 10, cap: 3, dmg: .55, capture: 1, mobs: 5, chasers: 1,
    ai: { detect: 3, chase: 150, step: 10, think: 7, leash: 9, spot: 30 }, mech: [],
    boss: { fl: 10, hp: 2, intro: "Au bout de la lisière, quelque chose de lourd respire. Il frappe lentement, mais fort. Regarde-le prendre son élan." },
    reward: [['grande', 5, 'Grandes Lanternes']], frag: ["Sur l'autel du gardien, une page arrachée du carnet de ton père.", "« Dix étages. Braise a failli y rester. J'ai compris que la tour apprend de nous. Elle grandit avec ceux qui montent. »"] },
  { n: 2, name: "Marais d'Aubrume", from: 11, to: 20, cap: 4, dmg: .36, capture: .9, mobs: 6, chasers: 1,
    ai: { detect: 4, chase: 180, step: 9.5, think: 6, leash: 10, spot: 30 }, mech: ['brouillard', 'poison', 'embuscade'], fog: 8,
    boss: { fl: 20, hp: 2.2, intro: "Le marais se tait d'un coup. Même les grenouilles ont peur de ce qui dort près du portail." },
    reward: [['bottes', 1, 'Bottes de brume (+15 % de fuite, pour toujours)']], frag: ["Un bout de tissu bleu accroché à une racine. L'écharpe de ton père.", "Brodé dedans, d'une main maladroite : ton prénom. C'est toi qui l'avais cousu."] },
  { n: 3, name: 'Grottes de Cristal', from: 21, to: 30, cap: 4, dmg: .5, capture: .8, mobs: 7, chasers: 2,
    ai: { detect: 4, chase: 200, step: 9, think: 5, leash: 10, spot: 30 }, mech: ['obscurite', 'charge', 'protection'], light: 4.2,
    boss: { fl: 30, hp: 2.5, intro: "La grotte s'ouvre sur une salle immense. Au fond, des yeux plus grands que ta tête." },
    reward: [['super', 5, 'Super Potions']], frag: ["Gravé dans un cristal, à hauteur d'homme : « A. est passé. 30. Je n'ai plus peur du noir. »", "Juste en dessous, une marque plus petite. Une patte d'Écho, appuyée dans la pierre encore molle."] },
  { n: 4, name: 'Cité Suspendue', from: 31, to: 40, cap: 5, dmg: .34, capture: .7, mobs: 7, chasers: 1,
    ai: { detect: 5, chase: 220, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['vent', 'tirs', 'renfort'],
    boss: { fl: 40, hp: 2.8, intro: "Le vent tombe. Sur le dernier pont, quelque chose t'attend, immobile." },
    reward: [['plume', 3, "Plumes d'aube"], ['super', 3, 'Super Potions']], frag: ["Une lanterne pend au bout d'un pont. Celle de ton père, cabossée.", "Dedans, un papier : « Je l'ai vue, en haut. La brume a un cœur. Il bat comme le mien. »"] },
  { n: 5, name: 'Cœur de la Tour', from: 41, to: 50, cap: 5, dmg: .24, capture: .6, mobs: 8, chasers: 1,
    ai: { detect: 5, chase: 240, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['brume', 'corrompus', 'feinte', 'charge', 'tirs'],
    boss: { fl: 50, hp: 3, intro: "Tout est silencieux. Une voix que tu connais murmure ton prénom." },
    reward: [], frag: [] },
];
// rythme dans chaque monde : X1-X3 calme, X4-X7 normal, X8-X9 tendu, X0 gardien
const PHASES = { calme: { mobs: .7, detect: -1, chase: .7 }, normal: { mobs: 1, detect: 0, chase: 1 }, tendu: { mobs: 1.25, detect: 1, chase: 1.3 }, gardien: { mobs: .6, detect: 0, chase: 1 } };
const TOWER = {
  lvl: fl => Math.round(2.6 + fl * .62), // 1:3, 10:9, 20:15, 30:21, 40:27, 50:34
  bossLvl: 2,                            // gardien = niveau de l'étage + 2
  elite: .006,                           // +0,6 % de stats par étage (pas d'éponge)
  shiny: .18,                            // chance par étage d'un Écho brillant (une fois par monde et par ascension)
  multiHp: .15,                          // +15 % de PV par joueur en plus sur le même étage
  wind: { every: 1500, warn: 120 },      // rafale toutes les 25 s, annoncée 2 s avant
  charge: { range: 5, wind: 40, cd: 240, feint: .5 },
  shot: { range: 6, wind: 45, cd: 260, speed: .2, dmg: .12 },
  poison: { n: [6, 10], every: 50, dmg: .04 },
  bossCharge: { every: 3, atk: 1 },      // un gros coup annoncé tous les 3 tours (+1 cran d'attaque)
  hitCap: .28, bigCap: .45,              // un coup ennemi ne dépasse jamais 28 % des PV max (45 % pour un gros coup annoncé)
  shapes: ['boucle', 'dedale', 'clairiere', 'S'], // formes prévues ; seule la boucle (2 chemins) est active
};

const worldOf = fl => WORLDS[clamp(Math.ceil(fl / 10), 1, 5) - 1];
const phaseOf = fl => { const r = fl % 10; return r === 0 ? 'gardien' : r <= 3 ? 'calme' : r <= 7 ? 'normal' : 'tendu'; };
const curW = () => save?.map === 'donjon' && DG ? worldOf(DG.fl) : null;
const hasMech = k => curW()?.mech.includes(k);

// ---------- réglages branchés sur la table
Object.assign(CFG, {
  lvl: TOWER.lvl, elite: TOWER.elite,
  bossHp: Object.fromEntries(WORLDS.map(w => [w.boss.fl, w.boss.hp])),
  mobs: fl => Math.round(worldOf(fl).mobs * PHASES[phaseOf(fl)].mobs),
});
CFG.ai.calmAggro = 0;
const aiOf = fl => { const w = worldOf(fl), p = PHASES[phaseOf(fl)]; return { ...w.ai, detect: fl <= CFG.ai.calmFloors ? 3 : w.ai.detect + p.detect, chase: Math.round(w.ai.chase * p.chase) }; };
Object.assign(CFG.ai, { detect: fl => aiOf(fl).detect, chase: fl => fl <= CFG.ai.calmFloors ? 45 : aiOf(fl).chase, step: fl => fl <= CFG.ai.calmFloors ? 12 : aiOf(fl).step, think: fl => fl <= CFG.ai.calmFloors ? 14 : aiOf(fl).think, chasers: fl => worldOf(fl).chasers });
CFG.lvlCap = { until: 50, gap: 3, gapAt: fl => worldOf(fl).cap };

// gardiens tous les 10 étages
(() => {
  const all = Object.keys(SP).filter(id => !STARTERS.includes(id) && !SP[id].noWild);
  const band = n => all.filter(id => THEMES.slice(n * 10 - 9, n * 10 + 1).some(t => t?.pool?.includes(id)));
  const old = THEMES[15].boss, b45 = THEMES[45].boss;
  delete THEMES[15].boss; delete THEMES[45].boss; delete THEMES[15].intro;
  const slowHeavy = band(1).sort((a, b) => (SP[b].st[1] - SP[b].st[3]) - (SP[a].st[1] - SP[a].st[3]))[0];
  THEMES[10].boss = slowHeavy; THEMES[20].boss = old; THEMES[40].boss = b45;
  for (const w of WORLDS) { THEMES[w.boss.fl].intro = w.boss.intro; THEMES[w.boss.fl].music = 'boss'; }
})();

// ---------- génération : boucles, poison, embuscades, chargeurs, tireurs, corrompus, brillants
const _genW = genFloor;
genFloor = (fl, seed) => {
  const f = _genW(fl, seed); if (f.worldDone) return f; f.worldDone = 1;
  const w = worldOf(fl), R = rng(seed ^ 0x51c3), rows = f.rows, at = (x, y) => rows[y]?.[x];
  const taken = new Set([...f.chests, ...f.mobs, ...f.npcs].map(o => o.x + ',' + o.y).concat([f.start + '', f.stairs + '']));
  for (const o of f.objs) for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) taken.add((o.x + x) + ',' + (o.y + y));
  const sd = (x, y) => Math.abs(x - f.start[0]) + Math.abs(y - f.start[1]);
  for (const o of f.mobs) {
    if (o.boss) { o.lvl = clamp(lvlAt(fl) + TOWER.bossLvl, 2, 100); continue; }
    if (o.guard || o.tame || o.caged || o.ghost || o.still) continue;
    if (w.mech.includes('embuscade') && sd(o.x, o.y) > 6 && R() < .4) { o.amb = 1; rows[o.y] = rows[o.y].slice(0, o.x) + ',' + rows[o.y].slice(o.x + 1); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(o.x + dx, o.y + dy) === '.') rows[o.y + dy] = rows[o.y + dy].slice(0, o.x + dx) + ',' + rows[o.y + dy].slice(o.x + dx + 1); }
    if (w.mech.includes('charge') && R() < .35) o.chg = 1;
    if (w.mech.includes('tirs') && !o.chg && R() < .35) o.rng = 1;
    if (w.mech.includes('corrompus') && R() < .35) { const src = THEMES[1 + Math.floor(R() * 40)].pool; if (src.length) { o.sp = src[Math.floor(R() * src.length)]; o.corrupt = 1; } }
  }
  if (w.mech.includes('poison')) {
    f.poison = []; const [a, b] = TOWER.poison.n;
    for (let n = a + Math.floor(R() * (b - a + 1)), t = 0; n > 0 && t < 600; t++) {
      const x = 1 + Math.floor(R() * (rows[0].length - 2)), y = 1 + Math.floor(R() * (rows.length - 2));
      if ('.,'.includes(at(x, y)) && !taken.has(x + ',' + y) && sd(x, y) > 6) { f.poison.push([x, y]); taken.add(x + ',' + y); n--; }
    }
  }
  const key = 'br' + w.n + '_' + (save?.cycle || 0), cand = f.mobs.filter(o => !o.boss && !o.guard && !o.tame && !o.caged && !o.ghost);
  if (phaseOf(fl) !== 'gardien' && !save?.story?.[key] && cand.length && R() < TOWER.shiny) cand[Math.floor(R() * cand.length)].shiny = 1;
  return f;
};
const _buildW = buildFloor;
buildFloor = () => {
  _buildW();
  const f = LASTF || genFloor(save.dun.fl, save.dun.seed);
  DG.poison = new Set((f.poison || []).map(p => p + '')); DG.shots = []; DG.gust = null;
  DG.nextGust = tick + TOWER.wind.every;
};

// ---------- IA par monde
const sees = (o, d) => { // ligne de vue : pas d'aggro à travers arbres et murs
  let x = o.x, y = o.y; const tx = P.x, ty = P.y, n = Math.max(Math.abs(tx - x), Math.abs(ty - y));
  if (n > d) return false;
  for (let i = 1; i < n; i++) { const cx = Math.round(o.x + (tx - o.x) * i / n), cy = Math.round(o.y + (ty - o.y) * i / n); if (!'.,=F~'.includes(tileAt(cx, cy))) return false; }
  return true;
};
const aligned = (o, r) => (o.x === P.x || o.y === P.y) && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= r && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) >= 2 && sees(o, r);
const _mobTickW = mobTick;
mobTick = () => {
  if (!DG) return _mobTickW();
  const C = TOWER.charge, S = TOWER.shot, fl = DG.fl;
  for (const o of DG.mobs) {
    if (o.amb) { // caché dans les herbes : se révèle à 2 cases avec « ! » et un délai
      if (Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= 2 && sees(o, 2)) { o.amb = 0; o.alert = tick; o.seen = 1; o.last = tick; o.cd = CFG.ai.spot; sfx('Growl1.wav', .3); }
      else { o.cd = 999; continue; }
    }
    if (o.wind) { // préparation d'une charge ou d'un tir
      o.cd = 999;
      if (tick - o.wind.t >= o.wind.n) {
        const [dx, dy] = o.wind.d;
        if (o.wind.k === 'chg') { if (hasMech('feinte') && Math.random() < C.feint) { o.alert = tick; } else o.dash = C.range + 1; o.ccd = tick + C.cd; }
        else { DG.shots.push({ x: o.x + dx * .5, y: o.y + dy * .5, dx, dy }); o.ccd = tick + S.cd; sfx('cry2.ogg', .2); }
        o.wind = null; o.cd = 20;
      }
      continue;
    }
    if (o.dash > 0 && o.t >= 1) {
      const [dx, dy] = o.dashD || [0, 0], nx = o.x + dx, ny = o.y + dy;
      if (!o.dashD || !mobFree(nx, ny)) { o.dash = 0; o.dashD = null; o.cd = 30; continue; }
      o.fx = o.x; o.fy = o.y; o.x = nx; o.y = ny; o.t = 0; o.stepF = 3; o.dash--; o.cd = 999; if (!o.dash) { o.dashD = null; o.cd = 30; }
      continue;
    }
    if (!o.seen || o.boss || mode !== 'world' || lock) continue;
    if ((o.chg || o.rng) && (o.ccd || 0) < tick && o.t >= 1 && aligned(o, o.chg ? C.range : S.range)) {
      const d = [Math.sign(P.x - o.x), Math.sign(P.y - o.y)];
      o.wind = { k: o.chg ? 'chg' : 'rng', t: tick, n: o.chg ? C.wind : S.wind, d, x: P.x, y: P.y }; if (o.chg) o.dashD = d; o.alert = tick; o.cd = 999;
    }
  }
  const r = _mobTickW();
  if (DG) for (const o of DG.mobs) if (o.dash > 0 || o.wind || o.amb) o.stepF = o.dash > 0 ? 3 : o.stepF;
  return r;
};

// ---------- mécaniques de monde (tick)
function worldTick() {
  if (save?.map !== 'donjon' || !DG || mode !== 'world') return;
  const lead = save.team.find(m => m.hp > 0);
  // projectiles visibles et esquivables
  for (const s of DG.shots) {
    s.x += s.dx * TOWER.shot.speed; s.y += s.dy * TOWER.shot.speed;
    const tx = Math.round(s.x), ty = Math.round(s.y);
    if (!'.,=F~'.includes(tileAt(tx, ty))) s.dead = 1;
    else if (tx === P.x && ty === P.y && lead && !lock) { s.dead = 1; flash = tick; lead.hp = Math.max(1, lead.hp - Math.ceil(stat(lead, 'hp') * TOWER.shot.dmg)); sfx('Growl1.wav', .25); floatTxt('-' + Math.ceil(stat(lead, 'hp') * TOWER.shot.dmg) + ' PV'); }
  }
  DG.shots = DG.shots.filter(s => !s.dead);
  // poison : dégâts si on reste dessus
  if (DG.poison.size && lead && !P.moving && DG.poison.has(P.x + ',' + P.y)) {
    DG.pz = (DG.pz || 0) + 1;
    if (DG.pz % TOWER.poison.every === 0) { const d = Math.max(1, Math.ceil(stat(lead, 'hp') * TOWER.poison.dmg)); lead.hp = Math.max(1, lead.hp - d); floatTxt(`Poison -${d} PV`); }
  } else DG.pz = 0;
  // rafales annoncées
  if (hasMech('vent') && !lock) {
    if (!DG.gust && tick >= DG.nextGust - TOWER.wind.warn) { const d = pick(Object.keys(DIRS)); DG.gust = { d, at: DG.nextGust }; caption('Rafale vers ' + { up: 'le nord', down: 'le sud', left: "l'ouest", right: "l'est" }[d] + ' !', 1500); }
    if (DG.gust && tick >= DG.gust.at) {
      const [dx, dy] = DIRS[DG.gust.d]; if (!P.moving && walkable(P.x + dx, P.y + dy)) place('donjon', P.x + dx, P.y + dy, P.dir);
      DG.gust = null; DG.nextGust = tick + TOWER.wind.every;
    }
  }
}
const FLOATS = [];
function floatTxt(t) { FLOATS.push({ t, at: tick }); }

// ---------- dessin
const DARK = {};
function darkMask(R) { if (DARK[R]) return DARK[R]; const c = mkCanvas(R * 2, R * 2), x = c.getContext('2d'); x.fillStyle = 'rgba(4,4,12,.86)'; x.fillRect(0, 0, R * 2, R * 2); x.globalCompositeOperation = 'destination-out'; const gr = x.createRadialGradient(R, R, R * .25, R, R, R); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, R * 2, R * 2); return DARK[R] = c; }
function worldDraw() {
  if (save?.map !== 'donjon' || !DG) return;
  const T = 16 * Z, W = cv.width, H = cv.height, sx = x => Math.round(x * Z - cam.x), sy = y => Math.round(y * Z - cam.y), w = worldOf(DG.fl);
  const ppx = (P.x * 16 + (P.tx - P.x) * P.prog) * Z - cam.x + T / 2, ppy = (P.y * 16 + (P.ty - P.y) * P.prog) * Z - cam.y + T / 2;
  // annonces de charge / tir : ligne rouge sur le sol
  for (const o of DG.mobs) if (o.wind) {
    const [dx, dy] = o.wind.d, k = (tick - o.wind.t) / o.wind.n; g.fillStyle = `rgba(232,72,56,${.18 + .3 * k * (Math.floor(tick / 5) % 2)})`;
    for (let i = 1; i <= (o.wind.k === 'chg' ? TOWER.charge.range : TOWER.shot.range); i++) { const x = o.x + dx * i, y = o.y + dy * i; if (!'.,=F~'.includes(tileAt(x, y))) break; g.fillRect(sx(x * 16 + 2), sy(y * 16 + 2), T - 4 * Z, T - 4 * Z); }
  }
  for (const s of DG.shots) { const X = sx(s.x * 16 + 8), Y = sy(s.y * 16 + 6); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(X, Y, 3 * Z, 0, 7); g.fill(); g.fillStyle = 'rgba(255,200,80,.35)'; g.beginPath(); g.arc(X, Y, 6 * Z, 0, 7); g.fill(); }
  // brume violette du dernier monde
  if (w.mech.includes('brume')) { g.fillStyle = `rgba(90,30,140,${.12 + Math.sin(tick / 90) * .03})`; g.fillRect(0, 0, W, H); }
  // obscurité : la lanterne éclaire un rayon, les cristaux brillent près des coffres
  if (w.light) {
    const R = Math.round(T * w.light), m = darkMask(R); g.drawImage(m, ppx - R, ppy - R); g.fillStyle = 'rgba(4,4,12,.86)';
    g.fillRect(0, 0, W, Math.max(0, ppy - R)); g.fillRect(0, ppy + R, W, H); g.fillRect(0, ppy - R, Math.max(0, ppx - R), R * 2); g.fillRect(ppx + R, ppy - R, W, R * 2);
    for (const c of DG.chests) { const k = (Math.sin(tick / 12 + c.x) + 1) / 2; for (const [ox, oy] of [[-6, -2], [14, 4], [4, 14]]) { g.fillStyle = `rgba(150,230,255,${.4 + k * .5})`; const X = sx(c.x * 16 + ox), Y = sy(c.y * 16 + oy); g.fillRect(X, Y, 2 * Z, 4 * Z); g.fillRect(X - Z, Y + Z, 4 * Z, 2 * Z); } }
    const st = DG.stairs; g.fillStyle = `rgba(185,160,255,${.35 + Math.sin(tick / 15) * .2})`; g.beginPath(); g.arc(sx(st[0] * 16 + 8), sy(st[1] * 16 + 8), T * .7, 0, 7); g.fill();
  }
  // brillants : luciole dorée
  for (const o of DG.mobs) if (o.shiny && !o.amb) { const [px, py] = mobPos(o); for (let i = 0; i < 3; i++) { const a = tick / 20 + i * 2.1; g.fillStyle = 'rgba(255,215,90,.9)'; g.fillRect(sx(px + 8 + Math.cos(a) * 12), sy(py - 6 + Math.sin(a) * 8), 2 * Z, 2 * Z); } }
  // textes flottants
  g.textAlign = 'center'; g.font = `${8 * Math.max(1, Math.round(6 * Z / 8))}px ${FONT}`;
  for (let i = FLOATS.length; i--;) { const f = FLOATS[i], e = tick - f.at; if (e > 70) { FLOATS.splice(i, 1); continue; } g.fillStyle = `rgba(255,120,110,${1 - e / 70})`; g.fillText(f.t, ppx, ppy - T * 1.2 - e * .6); }
}
const _groundW = drawGroundFast;
drawGroundFast = (m, x0, y0, x1, y1, T, wf) => {
  _groundW(m, x0, y0, x1, y1, T, wf);
  if (save?.map !== 'donjon' || !DG?.poison?.size) return;
  for (const p of DG.poison) { const [x, y] = p.split(',').map(Number); if (x < x0 || x > x1 || y < y0 || y > y1) continue; const X = x * T - cam.x, Y = y * T - cam.y, k = Math.sin(tick / 20 + x) * .06;
    g.fillStyle = `rgba(120,40,160,${.55 + k})`; g.beginPath(); g.ellipse(X + T / 2, Y + T * .6, T * .42, T * .26, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,120,255,.5)'; g.fillRect(X + T * .3, Y + T * .45, T * .12, T * .08); }
};
const _drawMobW = drawMob;
drawMob = (o, labels, T) => {
  if (o.amb) return; // caché dans les herbes
  if (o.corrupt || o.shiny) { g.save(); if (GFX.glow) g.filter = o.corrupt ? 'hue-rotate(250deg) saturate(1.7) brightness(.8)' : 'sepia(.6) saturate(2.5) brightness(1.15)'; }
  _drawMobW(o, labels, T);
  if (o.corrupt || o.shiny) g.restore();
};
const _storyDrawW = storyDraw;
storyDraw = () => { _storyDrawW(); worldDraw(); };
const _storyTickW = storyTick;
storyTick = () => { _storyTickW(); worldTick(); };

// minicarte : brouillard du marais, luciole dorée
const _miniW = drawMini;
drawMini = force => {
  const w = curW(); if (!w) return _miniW(force);
  if (!save?.team.length || (!force && tick % 2)) return;
  const near = o => Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= w.fog, ch = DG.chests, mo = DG.mobs;
  if (w.fog) { DG.chests = ch.filter(near); DG.mobs = mo.filter(near); }
  DG.mobs = DG.mobs.filter(o => !o.amb);
  try { _miniW(true); } finally { DG.chests = ch; DG.mobs = mo; }
  const sh = mo.find(o => o.shiny); if (!sh) return;
  const x = $('#mini canvas').getContext('2d'), X = MINI.ox + sh.x * MINI.s, Y = MINI.oy + sh.y * MINI.s;
  x.fillStyle = tick % 40 < 20 ? '#ffd75a' : '#fff4c0'; x.fillRect(X - 1, Y + 1, 6, 2); x.fillRect(X + 1, Y - 1, 2, 6);
};

// ---------- combat : gardiens annoncés, protection, renfort, multijoueur, brillants
let CURMOB = null;
const _mobFightW = mobFight;
mobFight = async o => { CURMOB = o; try { return await _mobFightW(o); } finally { CURMOB = null; } };
const _battleW = battle;
battle = async o => {
  if (o.floor && o.wild) {
    const n = Object.values(net.others).filter(x => x.map === netMap()).length;
    if (n) boost(o.wild, 'hp', Math.round(stat(o.wild, 'hp') * TOWER.multiHp * n));
    if (CURMOB?.shiny) { o.wild.shiny = 1; save.story ||= {}; save.story['br' + worldOf(o.floor).n + '_' + (save.cycle || 0)] = 1; boost(o.wild, 'atk', Math.round(stat(o.wild, 'atk') * .1)); boost(o.wild, 'def', Math.round(stat(o.wild, 'def') * .1)); }
    if (CURMOB?.corrupt) { o.wild.corrupt = 1; boost(o.wild, 'atk', Math.round(stat(o.wild, 'atk') * .1)); }
  }
  const r = await _battleW(o); return r;
};
const _sayW = say;
say = async (text, auto) => {
  if (B?.wild && B.foe && /sauvage apparaît/.test(text)) { if (B.foe.shiny) text += ' Il brille d\'une lueur dorée !'; else if (B.foe.corrupt) text += ' Sa brume est violette, corrompue.'; }
  $('#dialog').classList.toggle('danger', /te chassent|Rafale|bloque l'escalier/.test(text));
  return _sayW(text, auto);
};
const _turnW = runTurn;
runTurn = async act => {
  if (!B) return _turnW(act);
  B.turns = (B.turns || 0) + 1;
  const w = B.floor ? worldOf(B.floor) : null;
  if (B.boss && B.charged) { B.charged = 0; B.st.foe.atk += TOWER.bossCharge.atk; B.bigHit = 1; }
  const r = await _turnW(act);
  if (B && B.bigHit) { B.bigHit = 0; B.st.foe.atk -= TOWER.bossCharge.atk; }
  if (r || !B || !B.foe || B.foe.hp <= 0) return r;
  if (B.boss && B.turns % TOWER.bossCharge.every === TOWER.bossCharge.every - 1) { B.charged = 1; await say(`${nm(B.foe)} prend son élan. Son prochain coup sera terrible : soigne-toi ou change d'Écho.`, 1600); }
  if (B.boss && B.floor === 50 && !B.phase2 && B.foe.hp < stat(B.foe, 'hp') / 2) {
    B.phase2 = 1; await say("La brume se déchire. Une voix, derrière : « C'est toi ? Tu as grandi... »", 1800);
    await say(`${nm(B.foe)} hurle et se protège. Sa défense monte, mais il frappe moins fort.`, 1500); B.st.foe.def += 2; B.st.foe.atk -= 1;
  }
  if (w?.mech.includes('renfort') && B.wild && !B.boss && !B.called && B.turns >= 5) {
    B.called = 1; const m = towerMon(pick(THEMES[B.floor].pool), Math.max(2, B.foe.lvl - 2)); m.mp ??= maxMp(m); await loadMon(m.id);
    B.foeTeam.push(m); B.multi = 1; await say(`${nm(B.foe)} pousse un cri. Un ${nm(m)} arrive en renfort derrière lui !`, 1500);
  }
  return r;
};
const _aiW = aiPick;
aiPick = () => {
  const w = B?.floor ? worldOf(B.floor) : null, f = B?.foe;
  if (w?.mech.includes('protection') && f && !B.prot && f.hp < stat(f, 'hp') * .3) {
    const k = f.moves.find(k => MOVES[k][4] && MOVES[k][4].startsWith('me+def') && mpCost(k) <= curMp(f));
    if (k) { B.prot = 1; return k; }
  }
  return _aiW();
};
function foeDmg(d, D) { // dégâts reçus dans la tour : facteur du monde + plafond, jamais de one-shot sans annonce
  if (!B?.floor) return d;
  const cap = (B.bigHit ? TOWER.bigCap : TOWER.hitCap) * stat(D, 'hp');
  return Math.max(1, Math.floor(Math.min(d * worldOf(B.floor).dmg, cap)));
}
const _catchW = catchChance;
catchChance = (f, mult) => { const p = _catchW(f, mult); if (!B?.floor) return p; return clamp(p * worldOf(B.floor).capture * (f.shiny ? 2 : 1), CFG.capture.min, CFG.capture.max); };

// ---------- paliers : récompense, fragment d'histoire, réaction d'Ysolde
Object.assign(ITEMS, { bottes: ['Bottes de brume', '+15 % de chances de fuite, pour toujours'] });
ITEM_ICON.bottes = ITEM_ICON.cloche || ITEM_ICON.potion;
const _victW = victory;
victory = async fl => {
  const w = WORLDS.find(w => w.boss.fl === fl), first = w && !(save.story ||= {})['pal' + fl];
  await _victW(fl);
  if (!w || !first) return;
  save.story['pal' + fl] = 1; save.story.ypal = fl;
  await script(async () => {
    for (const l of w.frag) await say(l);
    for (const [k, n, label] of w.reward) { if (k === 'bottes') save.flags.bottes = 1; else save.bag[k] = (save.bag[k] || 0) + n; await say(`Palier ${fl} : tu reçois ${n > 1 ? n + ' ' : ''}${label}.`, 1400); }
    store();
  });
};
const YPAL = { 10: "Ysolde : Le gardien de la lisière ? Tu l'as battu ? ...Ton père avait mis trois semaines.", 20: "Ysolde : Tu sens le marais. Assieds-toi, je fais du thé. Et raconte, pour une fois.", 30: "Ysolde : Nocturne... J'y suis allée, jeune. Le barman fait toujours ce chocolat ?", 40: "Ysolde : Quarante. Plus personne au village ne t'appelle « le petit ». Tu as remarqué ?" };
const ys = NPCS.bourg.find(n => n.id === 'ysolde'), _ysTalk = ys.talk;
ys.talk = async () => {
  const p = save.story?.ypal;
  if (p && YPAL[p] && !save.story['ys' + p]) { save.story['ys' + p] = 1; healAll(); await say(YPAL[p]); return; }
  return _ysTalk();
};

// ---------- gardiens de passage : dès l'étage 4, on ne rejoint pas le portail sans au moins 2 combats
// Deux « coupes » disjointes entre l'arrivée et le portail : chaque chemin traverse un gardien de la coupe A
// (vers le tiers du trajet) et un de la coupe B (vers les trois quarts). Ils ne bougent pas, ne se chassent pas,
// et restent en place après une fuite.
const GATE = { from: 4, maxPerCut: 3 };
function gateLayout(f) {
  const H = f.rows.length, W = f.rows[0].length, blk = new Set();
  for (const o of f.objs) { const s = OBJ[o.k], w = o.w || Math.ceil(s[3] / 16), h = o.h || Math.ceil(s[4] / 16); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) blk.add((o.x + x) + ',' + (o.y + y)); }
  for (const c of f.chests) blk.add(c.x + ',' + c.y);
  for (const n of f.npcs) blk.add(n.x + ',' + n.y);
  const [ex, ey] = f.stairs, goal = ex + ',' + ey;
  const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && (WALK.includes(f.rows[y][x]) || (x === ex && y === ey)) && !blk.has(x + ',' + y);
  const path = stop => {
    const from = new Map([[f.start + '', null]]), q = [f.start];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (x + ',' + y === goal) { const p = []; for (let k = goal; k; k = from.get(k)) p.unshift(k.split(',').map(Number)); return p; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!from.has(k) && ok(nx, ny) && !stop.has(k)) { from.set(k, x + ',' + y); q.push([nx, ny]); } }
    }
    return null;
  };
  // coupe : on choisit sur le chemin une case de couloir étroit (3 cases de large au plus),
  // on resserre le couloir avec des arbres autour d'elle et on y met le gardien
  const walls = new Set();
  const across = (p, i, stop) => {
    const [x0, y0] = p[i - 1], [x, y] = p[i], [x2, y2] = p[i + 1];
    if (x0 !== x2 && y0 !== y2) return null; // virage
    const px = y0 === y2 ? 0 : 1, py = y0 === y2 ? 1 : 0, side = [];
    for (const sg of [1, -1]) for (let k = 1; k <= 3; k++) { const nx = x + px * k * sg, ny = y + py * k * sg, kk = nx + ',' + ny; if (!ok(nx, ny) || stop.has(kk)) break; side.push(kk); }
    return side.length <= 2 ? side : null;
  };
  const near = (k, set) => { const [x, y] = k.split(',').map(Number); return [...set].some(v => { const [vx, vy] = v.split(',').map(Number); return Math.abs(vx - x) + Math.abs(vy - y) < 4; }); };
  const cut = (frac, avoid) => {
    const G = new Set();
    for (let n = 0; n < GATE.maxPerCut; n++) {
      const p = path(G); if (!p) return G;
      const L = p.length; let best = null, bs = 1e9;
      for (let i = 4; i < L - 4; i++) {
        const k = p[i] + '', sd = across(p, i, G); if (!sd || avoid.has(k) || near(k, avoid) || sd.some(t => walls.has(t))) continue;
        const sc = sd.length * 2 + Math.abs(i / L - frac) * 10; if (sc < bs) { bs = sc; best = [k, sd]; }
      }
      if (!best) return null;
      G.add(best[0]); for (const t of best[1]) { walls.add(t); blk.add(t); }
    }
    return path(G) ? null : G;
  };
  const wl = new Set(blk);
  for (const [fa, fb] of [[.33, .72], [.25, .8], [.42, .62]]) {
    blk.clear(); for (const k of wl) blk.add(k); walls.clear();
    const A = cut(fa, new Set()); if (!A) continue;
    const B = cut(fb, new Set([...A, ...walls])); if (!B) continue;
    return { gates: [...A, ...B].map(k => k.split(',').map(Number)), walls: [...walls].map(k => k.split(',').map(Number)) };
  }
  return null;
}
const _genGate = genFloor;
genFloor = (fl, seed) => {
  let f = _genGate(fl, seed); if (f.gateDone || fl < GATE.from || THEMES[fl].boss) return f;
  // plan sans passage à garder : on reprend l'étage avec une autre graine (toujours la même, donc stable)
  for (let k = 1; k <= 8 && !gateLayout(f); k++) f = _genGate(fl, seed + 1013 * k);
  f.gateDone = 1;
  const R = rng(seed ^ 0x6a7e), pool = THEMES[fl].pool, norm = f.mobs.filter(o => !o.boss && !o.guard && !o.tame), lvl = norm.length ? norm.map(o => o.lvl).sort((a, b) => a - b)[norm.length >> 1] : lvlAt(fl);
  const lay = gateLayout(f), spots = lay ? lay.gates : []; f.gates = spots.length;
  if (lay) {
    const rows = f.rows.map(r => [...r]);
    for (const [x, y] of lay.walls) { rows[y][x] = 'T'; for (let i = f.mobs.length; i--;) if (f.mobs[i].x === x && f.mobs[i].y === y) f.mobs.splice(i, 1); }
    f.rows = rows.map(r => r.join('')); f.walls = lay.walls;
  }
  for (const [x, y] of spots) {
    for (let i = f.mobs.length; i--;) if (!f.mobs[i].boss && !f.mobs[i].gate && Math.abs(f.mobs[i].x - x) + Math.abs(f.mobs[i].y - y) <= 1) f.mobs.splice(i, 1);
    f.mobs.push({ id: `g${x}_${y}`, sp: pool[Math.floor(R() * pool.length)], lvl, x, y, aggro: true, still: true, gate: true });
  }
  return f;
};
// un gardien de passage reste en place après une fuite et laisse le temps de reculer
const _mobFightG = mobFight;
mobFight = async o => {
  if (!o.gate) return _mobFightG(o);
  if (!o.told) { o.told = 1; await say(`${SP[o.sp].name} te barre le passage. Il ne bougera pas tant que tu ne l'as pas battu.`, 1500); }
  return _mobFightG(o);
};
// repère des gardiens de passage : cercle de garde au sol et petite épée pixel au-dessus
const SWORD = ['....k', '...kp', '..kp.', 'kkp..', '.kk..', 'k.k..'];
const _drawMobG = drawMob;
drawMob = (o, labels, T) => {
  if (o.gate) {
    const [px, py] = mobPos(o), cx = px * Z - cam.x + T / 2, cy = py * Z - cam.y + T * .92, k = (Math.sin(tick / 18) + 1) / 2;
    g.strokeStyle = `rgba(196,80,63,${.45 + k * .35})`; g.lineWidth = Z; g.beginPath(); g.ellipse(cx, cy, T * .55, T * .2, 0, 0, 7); g.stroke();
  }
  _drawMobG(o, labels, T);
  if (o.gate) {
    const [px, py] = mobPos(o), s = Z * 1.5, x0 = px * Z - cam.x + T / 2 - 2.5 * s, y0 = py * Z - cam.y - T * .55 + Math.sin(tick / 20) * Z;
    SWORD.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; g.fillStyle = c === 'k' ? '#241d12' : '#ece0c4'; g.fillRect(x0 + x * s, y0 + y * s, s, s); }));
  }
};

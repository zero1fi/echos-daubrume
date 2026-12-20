// Échos d'Aubrume : histoires, scènes, ville de Nocturne (étage 30), raretés, fuite, runes, gardiens de coffres, étages spéciaux, duels.
// Tous les réglages sont dans CFG (complété ici).

Object.assign(CFG, {
  rarity: {
    names: ['Commun', 'Peu commun', 'Rare', 'Épique', 'Légendaire'], col: ['#a8a090', '#4fae5a', '#3f7fe0', '#a050d8', '#e8901a'],
    cut: [.45, .72, .88, .97],            // découpage par rang de puissance, dans chaque tranche de 10 étages
    spawn: [10, 6, 3, 1.2, .4],           // poids d'apparition dans les étages
    catch: [1, .85, .6, .4, .22],         // multiplicateur de capture
    trade: [60, 180, 450, 1100, 2800], tradeLvl: 3, // prix chez la troqueuse : base + niveau x tradeLvl
  },
  lvlCap: { until: 10, gap: 3 }, // jusqu'à l'étage 10, un Écho errant n'a jamais plus de 3 niveaux de plus que ton meilleur Écho
  flee: { freeGap: 3, first: .8, drop: .15, min: .5, rest: 60, again: .25 }, // écart < 3 : 100 % ; sinon 80 % ; -15 % par fuite récente (une de moins par minute), 50 % au pire ; échec = coup gratuit, puis +25 % à l'essai suivant
  guard: { calmFloors: 5, calm: .3, p: fl => Math.min(.75, .45 + fl * .006) }, // Écho qui garde un coffre
  runes: { from: 2, chance: .35 },
  help: { from: 3, chance: .12, lvl: 1.1 }, // personne attaquée : Écho 10 % plus fort que l'étage
  special: { rescue: 13, maze: 23, paradis: 26, ville: 30, horreur: 35 },
  memories: [4, 12, 19, 27, 38, 46],      // pièces cachées avec un souvenir
});
const RN = id => CFG.rarity.names[SP[id]?.rar || 0];
const rarTag = id => `<span class="tag" style="background:${CFG.rarity.col[SP[id]?.rar || 0]}">${RN(id)}</span>`;
const rarTxt = m => (SP[m.id]?.rar || 0) >= 2 ? ` C'est un Écho ${RN(m.id).toLowerCase()} !` : '';
const wpick = (list, R = Math.random) => { const w = list.map(id => CFG.rarity.spawn[SP[id].rar || 0]); let r = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) if ((r -= w[i]) < 0) return list[i]; return list[0]; };
const fmtT = s => s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s` : `${s} s`;
const isBoss = id => THEMES.some(t => t?.boss === id);

(function rarities() {
  const R = CFG.rarity;
  for (let band = 0; band < 5; band++) {
    const ids = [...new Set(THEMES.slice(band * 10 + 1, band * 10 + 11).flatMap(t => t.pool))], sc = id => total(id) + SP[id].st[1] * .5;
    ids.sort((a, b) => sc(a) - sc(b)).forEach((id, i) => { let r = R.cut.findIndex(c => i / ids.length < c); if (r < 0) r = 4; if (SP[id].stage === 'variant') r = Math.min(4, r + 1); SP[id].rar = r; });
  }
  THEMES.forEach((t, fl) => t?.pool.forEach(id => SP[id].fl ??= fl));
  for (const id of Object.keys(SP)) if (SP[id].rar == null) SP[id].rar = isBoss(id) ? 4 : STARTERS.includes(id) ? 2 : 0;
})();
const _catch = catchChance;
catchChance = (f, mult) => !B.floor && save.team.length + (save.box || []).length < 2 ? 1 : clamp(_catch(f, mult) * CFG.rarity.catch[SP[f.id].rar || 0], CFG.capture.min, CFG.capture.max);

Object.assign(ITEMS, { cloche: ['Cloche de fuite', 'Fuite garantie, même face à plus fort'] });
ITEM_ICON.cloche = 'cloche'; POCKETS[1][1].push('cloche'); POCKETS.push(['Souvenirs', ['page_aldric', 'carnet_50', 'bottes']]);

// ---------- étages spéciaux
Object.assign(THEMES[CFG.special.maze], { name: 'Dédale de Fer', intro: "Tous les couloirs de fer se ressemblent. Le portail est à l'autre bout, et les coffres sont dans les culs-de-sac." });
Object.assign(THEMES[CFG.special.paradis], { intro: "Les Échos d'ici ne t'attaqueront pas. C'est un bon endroit pour manger quelque chose et regarder ton équipe.", music: 'maison', fx: 'fireflies', tint: ['#ffe0a0', .08] });
Object.assign(THEMES[CFG.special.horreur], { name: 'Bois des Silences', intro: "Tu n'entends plus tes propres pas. Tes Échos se sont rapprochés de toi, et aucun ne veut passer devant.", tint: ['#08000c', .55], fx: 'fog', music: 'donjon2' });

function genMaze(fl, seed) {
  const R = rng(seed), cw = 13, chh = 9, W = cw * 3 + 1, H = chh * 3 + 1, rows = Array.from({ length: H }, () => Array(W).fill('T'));
  const open = (cx, cy) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) rows[cy * 3 + 1 + y][cx * 3 + 1 + x] = '.'; };
  const wall = (cx, cy, a, b, v = '.') => { if (a) { const wx = a > 0 ? cx * 3 + 3 : cx * 3; for (let y = 0; y < 2; y++) rows[cy * 3 + 1 + y][wx] = v; } else { const wy = b > 0 ? cy * 3 + 3 : cy * 3; for (let x = 0; x < 2; x++) rows[wy][cx * 3 + 1 + x] = v; } };
  const vis = new Set(['0,0']), st = [[0, 0]]; open(0, 0);
  while (st.length) {
    const [cx, cy] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [cx + a, cy + b, a, b]).filter(([x, y]) => x >= 0 && y >= 0 && x < cw && y < chh && !vis.has(x + ',' + y));
    if (!nb.length) { st.pop(); continue; }
    const [nx, ny, a, b] = nb[Math.floor(R() * nb.length)]; vis.add(nx + ',' + ny); open(nx, ny); wall(cx, cy, a, b); st.push([nx, ny]);
  }
  for (let i = 0; i < 10; i++) { const cx = Math.floor(R() * (cw - 1)), cy = Math.floor(R() * (chh - 1)); R() < .5 ? wall(cx, cy, 1, 0) : wall(cx, cy, 0, 1); }
  const dist = new Map([['1,1', 0]]), q = [[1, 1]];
  while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (rows[y + b]?.[x + a] === '.' && !dist.has(k)) { dist.set(k, dist.get(x + ',' + y) + 1); q.push([x + a, y + b]); } } }
  const cellD = (cx, cy) => dist.get((cx * 3 + 1) + ',' + (cy * 3 + 1)) || 0;
  let end = [0, 0]; for (let cy = 0; cy < chh; cy++) for (let cx = 0; cx < cw; cx++) if (cellD(cx, cy) > cellD(...end)) end = [cx, cy];
  const exits = (cx, cy) => [[cx * 3 + 3, cy * 3 + 1], [cx * 3, cy * 3 + 1], [cx * 3 + 1, cy * 3 + 3], [cx * 3 + 1, cy * 3]].filter(([x, y]) => rows[y]?.[x] === '.').length;
  const base = lvlAt(fl), th = THEMES[fl], chests = [], mobs = [], cells = [];
  for (let cy = 0; cy < chh; cy++) for (let cx = 0; cx < cw; cx++) cells.push([cx, cy]);
  cells.filter(([cx, cy]) => exits(cx, cy) === 1 && cx + cy > 1 && (cx !== end[0] || cy !== end[1])).sort(() => R() - .5).slice(0, 7).forEach(([cx, cy], i) => chests.push({ id: 'c' + i, x: cx * 3 + 1 + (R() < .5 ? 1 : 0), y: cy * 3 + 1, sz: chestSize(fl, R) }));
  const free = cells.filter(([cx, cy]) => cx + cy > 3 && !chests.some(c => Math.floor(c.x / 3) === cx && Math.floor(c.y / 3) === cy) && (cx !== end[0] || cy !== end[1])).sort(() => R() - .5);
  for (let i = 0; i < CFG.mobs(fl) && i < free.length; i++) { const [cx, cy] = free[i]; mobs.push({ id: 'm' + i, sp: th.pool[0], lvl: clamp(base - 1 + Math.floor(R() * 3), 2, 100), x: cx * 3 + 1, y: cy * 3 + 2, aggro: true }); }
  rows.forEach((r, y) => r.forEach((c, x) => { if (c === '.' && R() < .1) r[x] = ','; }));
  return { rows: rows.map(r => r.join('')), objs: [], start: [1, 1], stairs: [end[0] * 3 + 1, end[1] * 3 + 1], chests, mobs, npcs: [] };
}

// ---------- génération : on habille l'étage produit par genFloor
let LASTF = null;
const _genFloor = genFloor;
genFloor = (fl, seed) => {
  const f = fl === CFG.special.maze ? genMaze(fl, seed) : _genFloor(fl, seed);
  if (!f.post) { f.post = 1; decorate(f, fl, seed); }
  return (LASTF = f);
};
const _floorBuildings = floorBuildings;
floorBuildings = (fl, R) => fl === CFG.special.paradis ? ['repos', 'puits'] : _floorBuildings(fl, R);

function decorate(f, fl, seed) {
  const R = rng(seed ^ 0x2f6a1), th = THEMES[fl], S = CFG.special, base = lvlAt(fl), rows = f.rows.map(r => r.split('')), W = rows[0].length, H = rows.length;
  const gone = save?.dun?.gone || [], story = save?.story || {}, flags = save?.flags || {};
  const occ = new Set([...f.chests, ...f.mobs, ...f.npcs].map(o => o.x + ',' + o.y).concat([f.start + '', f.stairs + '', f.stairs[0] + ',' + (f.stairs[1] + 1)]));
  for (const o of f.objs) { const s = OBJ[o.k]; for (let y = 0; y < Math.ceil(s[4] / 16); y++) for (let x = 0; x < Math.ceil(s[3] / 16); x++) occ.add((o.x + x) + ',' + (o.y + y)); }
  const free = (x, y) => '.,F'.includes(rows[y]?.[x]) && !occ.has(x + ',' + y);
  const spot = (test, tries = 400) => { for (let t = 0; t < tries; t++) { const x = 1 + Math.floor(R() * (W - 2)), y = 1 + Math.floor(R() * (H - 2)); if (test(x, y)) return [x, y]; } return null; };
  const far = (x, y, d) => Math.abs(x - f.start[0]) + Math.abs(y - f.start[1]) >= d;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const o of f.mobs) if (!o.boss) o.sp = wpick(th.pool, R);
  if (fl === S.paradis) { for (const o of f.mobs) o.aggro = false; rows.forEach((r, y) => r.forEach((c, x) => { if (c === '.' && R() < .16 && !occ.has(x + ',' + y)) r[x] = 'F'; })); }
  if (fl === S.horreur) {
    for (const o of f.mobs) if (!o.boss && R() < .45) o.ghost = true;
    for (let i = 0; i < 4; i++) { const s = spot((x, y) => free(x, y) && far(x, y, 10)); if (s) { occ.add(s + ''); f.mobs.push({ id: 'h' + i, sp: wpick(th.pool, R), lvl: base, x: s[0], y: s[1], aggro: true, ghost: true }); } }
  }
  if (fl !== S.paradis) for (const ch of f.chests) {
    const calm = fl <= CFG.guard.calmFloors;
    if (R() >= (calm ? CFG.guard.calm : CFG.guard.p(fl))) continue;
    const ns = N4.filter(([a, b]) => free(ch.x + a, ch.y + b)); if (ns.length < 2) continue;
    const [a, b] = ns[Math.floor(R() * ns.length)], x = ch.x + a, y = ch.y + b; occ.add(x + ',' + y);
    f.mobs.push({ id: 'g' + ch.id, sp: wpick(th.pool, R), lvl: clamp(base + 1, 2, 100), x, y, aggro: !calm, guard: ch.id, still: true, calm, face: a > 0 ? 'left' : 'right' });
  }
  if (fl >= CFG.runes.from && ![S.maze, S.horreur].includes(fl) && R() < CFG.runes.chance) {
    const s = spot((x, y) => { for (let b = -1; b < 3; b++) for (let a = -1; a < 3; a++) if (!free(x + a, y + b)) return false; return far(x, y, 4); });
    if (s) { f.objs.push({ k: 'rock', x: s[0], y: s[1], act: 'runes', label: 'Runes' }); for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) occ.add((s[0] + a) + ',' + (s[1] + b)); }
  }
  if (CFG.memories.includes(fl) && !story['m' + fl] && fl !== S.maze) {
    const s = spot((x, y) => { for (let b = -1; b <= 5; b++) for (let a = -1; a <= 6; a++) if (rows[y + b]?.[x + a] !== 'T' || x + a < 1 || y + b < 1 || x + a > W - 2 || y + b > H - 2) return false; return true; }, 1500);
    if (s) {
      const [rx, ry] = s; let link = null;
      for (const [a, b, sx, sy] of [[1, 0, rx + 6, ry + 2], [-1, 0, rx - 1, ry + 2], [0, 1, rx + 3, ry + 5], [0, -1, rx + 3, ry - 1]]) {
        const path = []; let x = sx, y = sy;
        for (let i = 0; i < 12 && rows[y]?.[x] === 'T' && x > 0 && y > 0 && x < W - 1 && y < H - 1; i++) { path.push([x, y]); x += a; y += b; }
        if ('.,=F'.includes(rows[y]?.[x] || 'T') && path.length && (!link || path.length < link.length)) link = path;
      }
      if (link) {
        for (let b = 0; b < 5; b++) for (let a = 0; a < 6; a++) rows[ry + b][rx + a] = R() < .25 ? 'F' : '.';
        for (const [x, y] of link) rows[y][x] = 'H';
        f.secret = { x: rx, y: ry, w: 6, h: 5 };
      }
    }
  }
  if (fl === S.rescue && !flags.vasco) {
    const [sx, sy] = f.stairs, near = [];
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if ((a || b) && Math.abs(a) + Math.abs(b) >= 2 && free(sx + a, sy + b)) near.push([sx + a, sy + b]);
    const vp = N4.map(([a, b]) => [sx + a, sy + b]).find(([x, y]) => free(x, y));
    if (vp && near.length >= 3) {
      occ.add(vp + '');
      f.npcs.push({ id: 'vasco', name: 'Braconnier Vasco', skin: 'knight', x: vp[0], y: vp[1], dir: 'down', trainer: true, after: rescueScene,
        team: () => [[wpick(th.pool), base + 1], [wpick(th.pool), base + 2], [wpick(th.pool), base + 3]],
        pre: "Pas touche aux cages ! Chaque Écho là-dedans est déjà vendu. Si tu veux les ouvrir, il faudra d'abord battre les miens.", post: 'C\'est bon, arrête. La clé est là, prends-la. Je vais devoir rembourser tout le monde, moi.' });
      near.filter(p => !occ.has(p + '')).sort(() => R() - .5).slice(0, 3).forEach(([x, y], i) => { occ.add(x + ',' + y); f.mobs.push({ id: 'cage' + i, sp: wpick(th.pool, R), lvl: base, x, y, still: true, tame: true, caged: true, nolabel: true, aggro: false, talk: () => say("Il est enfermé dans une cage. Le braconnier a la clé.") }); });
    }
  }
  if (fl >= CFG.help.from && !th.boss && !Object.values(S).includes(fl) && !gone.includes('victime') && R() < CFG.help.chance) {
    const s = spot((x, y) => free(x, y) && free(x + 1, y) && far(x, y, 10));
    if (s) {
      const [x, y] = s; occ.add(x + ',' + y); occ.add((x + 1) + ',' + y);
      f.npcs.push({ id: 'victime', ...pick([['Grimpeuse Anouk', 'heroine_red'], ['Vieux Marius', 'monk'], ['Cartographe Inès', 'heroine_black'], ['Botaniste Paul', 'postboy'], ['Petit Tom', 'childactor']].map(([name, skin]) => ({ name, skin }))), x, y, dir: 'right', lines: ['...'] });
      f.mobs.push({ id: 'agresseur', sp: wpick(th.pool, R), lvl: base, x: x + 1, y, still: true, tame: true, aggro: false, face: 'left' });
      f.help = { x, y };
    }
  }
  f.rows = rows.map(r => r.join(''));
  // rien de fixe ne doit couper un passage : on retire ce qui bloque
  const objC = new Set(); for (const o of f.objs) { const s2 = OBJ[o.k]; for (let y = 0; y < Math.ceil(s2[4] / 16); y++) for (let x = 0; x < Math.ceil(s2[3] / 16); x++) objC.add((o.x + x) + ',' + (o.y + y)); }
  const fixed = [...f.npcs, ...f.mobs.filter(o => o.still)], block = new Set([...f.chests.map(c => c.x + ',' + c.y), ...objC]);
  const reach = () => { const seen = new Set([f.start + '']), q = [f.start]; while (q.length) { const [x, y] = q.shift(); for (const [a, b] of N4) { const k = (x + a) + ',' + (y + b); if (seen.has(k) || block.has(k) || !'.,=FH'.includes(rows[y + b]?.[x + a] || 'T')) continue; seen.add(k); q.push([x + a, y + b]); } } return seen; };
  const ok = () => { const r = reach(), near = (x, y) => N4.some(([a, b]) => r.has((x + a) + ',' + (y + b))); return near(...f.stairs) && f.chests.every(c => near(c.x, c.y)) && (!f.secret || r.has(f.secret.x + ',' + f.secret.y)); };
  for (const o of fixed) { const k = o.x + ',' + o.y; block.add(k); if (!ok()) { block.delete(k); if (o.guard || o.caged || o.id === 'agresseur') f.mobs.splice(f.mobs.indexOf(o), 1); else f.npcs.splice(f.npcs.indexOf(o), 1); if (o.id === 'victime') { f.mobs = f.mobs.filter(m => m.id !== 'agresseur'); f.help = null; } } }
  if (!f.npcs.some(n => n.id === 'vasco')) f.mobs = f.mobs.filter(m => !m.caged);
  if (f.help && !f.npcs.some(n => n.id === 'victime')) { f.mobs = f.mobs.filter(m => m.id !== 'agresseur'); f.help = null; }
}
const _buildFloor = buildFloor;
buildFloor = () => { _buildFloor(); DG.secret = LASTF?.secret; DG.help = LASTF?.help; };

// ---------- fuite, fantômes
let ghostNext = false;
// souffle : une fuite récente de moins par minute. Avant, chaque fuite relançait tout le délai et la chance restait au plus bas.
const fuiteSouffle = () => Math.max(0, (save.fleeN || 0) - Math.floor((Date.now() - (save.fleeT || 0)) / (CFG.flee.rest * 1000)));
const fuiteChance = () => { const F = CFG.flee; return Math.min(1, Math.max(F.min, (B.foe.lvl - B.me.lvl < F.freeGap ? 1 : F.first) - F.drop * fuiteSouffle()) + F.again * (B.fuiteRate || 0) + (save.flags?.bottes ? .15 : 0)); };
const _runTurn = runTurn;
runTurn = async act => {
  if (ghostNext) {
    ghostNext = false;
    await say(`${nm(B.me)} se jette sur ${nm(B.foe)}...`, 900); B.hideFoe = true; flash = tick; sfx('Growl1.wav', .2); await sleep(700);
    await say("Il n'y avait rien. Ton Écho renifle par terre, vexé, et revient s'asseoir.", 1500); return 'run';
  }
  if (act.kind !== 'run' || B.tr || B.noRun) return _runTurn(act);
  const n = fuiteSouffle(), p = fuiteChance();
  if (Math.random() >= p) {
    if (save.bag.cloche > 0) { save.bag.cloche--; await say("Tu agites la Cloche de fuite, et l'Écho se bouche les oreilles. Tu as le temps de filer !", 1200); return 'run'; }
    B.fuiteRate = (B.fuiteRate || 0) + 1;
    await say(`Tu n'arrives pas à fuir (${Math.round(p * 100)} % de chances). ${nm(B.foe)} en profite ! Le prochain essai sera plus facile.`, 1700);
    const r = await doMove('foe', aiPick()); return r === 'next' ? undefined : r;
  }
  save.fleeN = n + 1; save.fleeT = Date.now();
  B.fuiteRate = 0;
  await say(n ? `Tu prends la fuite ! Tu es essoufflé : plus que ${Math.round(fuiteChance() * 100)} % de chances la prochaine fois. Ton souffle revient peu à peu, en une minute par fuite.` : `Tu prends la fuite ! La prochaine : ${Math.round(fuiteChance() * 100)} % de chances, le temps de reprendre ton souffle.`, 1600);
  return 'run';
};
const HALLU = ["Il n'y avait personne. Ton Écho te regarde d'un drôle d'air.", "Tu cours jusqu'à l'endroit où il était. Il n'y a même pas de traces par terre.", "C'était une branche. Enfin, tu crois que c'était une branche.", "Tu vois des Échos partout parce que tu es fatigué. Trouve une salle de repos, ou redescends dormir."];
async function ghostFight(o) {
  o.alert = tick; sfx(pick(['cry1.ogg', 'cry2.ogg']), .35); await sleep(300); ghostNext = true;
  await battle({ wild: towerMon(o.sp, o.lvl), floor: DG.fl, bg: THEMES[DG.fl].bg });
  ghostNext = false; closeBattle();
  const i = DG.mobs.indexOf(o); if (i >= 0) DG.mobs.splice(i, 1);
  await say(pick(HALLU));
}
const _mobFight = mobFight;
mobFight = async o => {
  if (o.tame) return o.talk?.();
  if (!o.boss && DG.fl <= CFG.lvlCap.until) { const top = Math.max(...allMons().map(m => m.lvl)); o.lvl = Math.min(o.lvl, top + (CFG.lvlCap.gapAt ? CFG.lvlCap.gapAt(DG.fl) : CFG.lvlCap.gap)); }
  if (o.ghost) return ghostFight(o);
  if (o.guard && o.calm) {
    // un seul essai par rencontre, une chance sur deux
    if (!save.story?.chasseTip) { (save.story ||= {}).chasseTip = 1; await say(`${SP[o.sp].name} garde ce coffre, mais il n'est pas méchant. Tu peux le chasser en tapant du pied : une chance sur deux, un seul essai. Sinon, combats-le.`); }
    const c = await menu([{ label: o.chased ? 'Déjà essayé' : 'Le chasser', value: 1, cls: 'center', disabled: !!o.chased }, { label: 'Combattre', value: 2, cls: 'center' }], { cols: 2, cancel: true, title: `${SP[o.sp].name} garde un coffre` });
    if (!c) return;
    if (c === 1) {
      o.chased = 1;
      if (Math.random() < .5) { DG.mobs.splice(DG.mobs.indexOf(o), 1); save.dun.gone.push(o.id); return say(`Tu tapes du pied. ${SP[o.sp].name} détale dans les herbes.`, 1100); }
      await say(`Tu tapes du pied. ${SP[o.sp].name} ne bouge pas. Il refuse de partir !`, 1300);
    }
  }
  const boss = o.boss;
  await _mobFight(o);
  if (boss && DG?.fl === CFG.floors && !DG.mobs.includes(o) && !save.story?.fin) await finalTrace();
};
const _openChest = openChest;
openChest = async ch => {
  const gd = DG.mobs.find(o => o.guard === ch.id);
  if (gd) { gd.alert = tick; await say(`${SP[gd.sp].name} garde ce coffre et ne bougera pas.`, 1000); return mobFight(gd); }
  return _openChest(ch);
};
const _trainerEvent = trainerEvent;
trainerEvent = async (n, seen) => { await _trainerEvent(n, seen); if (n.after && save.flags[n.id]) await n.after(n); };

// ---------- moteur de scènes (mêmes cartes, mêmes sprites, texte dans la boîte de dialogue)
const CS = { cam: null, tint: null, stars: false, mons: [], props: [], emotes: [], glow: null, phantom: null };
// une étape de scène = un pas de l'horloge du jeu (60 par seconde), pas une image de l'écran :
// sur un écran 144 Hz, les personnages des scènes marchaient 2,4 fois trop vite. Rend le nombre de pas écoulés.
const frame = () => new Promise(r => { const t = tick, t0 = performance.now(), f = () => tick > t || performance.now() - t0 > 120 ? r(clamp(tick - t, 1, 4)) : requestAnimationFrame(f); requestAnimationFrame(f); });
function pereSkin() {
  if (!IMG['walk/pere'] && IMG['walk/miner']) { const im = IMG['walk/miner'], c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.filter = 'hue-rotate(150deg) saturate(.9) brightness(.95)'; x.drawImage(im, 0, 0); IMG['walk/pere'] = c; }
  return IMG['walk/pere'] ? 'pere' : 'miner';
}
FACES.Aldric = 'miner';
const actor = (name, skin, x, y, dir = 'down') => ({ id: 'a' + Math.random(), name, skin, x, y, px: x * 16, py: y * 16, dir, f: 1, nolabel: true, lines: [] });
async function walk(a, pts, spd = 1) {
  for (const [tx, ty] of pts) {
    const ex = tx * 16, ey = ty * 16;
    let n = 1;
    while (a.px !== ex || a.py !== ey) {
      const s = spd * n;
      if (a.px !== ex) { const d = Math.sign(ex - a.px); a.dir = d > 0 ? 'right' : 'left'; a.px += clamp(ex - a.px, -s, s); }
      else { const d = Math.sign(ey - a.py); a.dir = d > 0 ? 'down' : 'up'; a.py += clamp(ey - a.py, -s, s); }
      a.d = (a.d || 0) + s; a.f = [0, 1, 2, 1][Math.floor(a.d / 8) % 4]; a.x = Math.round(a.px / 16); a.y = Math.round(a.py / 16); n = await frame();
    }
    a.x = tx; a.y = ty;
  }
  a.f = 1;
}
async function pan(tx, ty, n = 60) { const [x0, y0] = CS.cam || [P.x, P.y]; for (let i = 1; i <= n; i++) { const k = i / n, e = k * k * (3 - 2 * k); CS.cam = [x0 + (tx - x0) * e, y0 + (ty - y0) * e]; await frame(); } }
function emote(who, kind, ms = 1600) { CS.emotes.push({ who, kind, until: performance.now() + ms, t0: performance.now() }); }
const hop = o => { o.fx = o.x; o.fy = o.y; o.t = 0; };
let capEl = null;
async function caption(text, ms = 2600) {
  capEl ||= Object.assign(document.createElement('div'), { id: 'caption' }); document.body.append(capEl);
  capEl.textContent = text; capEl.className = 'show'; await sleep(ms); capEl.className = ''; await sleep(450);
}
function cine(on) { document.body.classList.toggle('cine', on); }
function souvMap(src) {
  const id = 'souv_' + src;
  if (!MAPS[id]) { const s = MAPS[src]; MAPS[id] = { ...s, name: 'Souvenir', objs: s.objs.filter(o => o.k !== 'farm'), warp: () => null, signs: {} }; }
  return id;
}
async function scene(mapId, actors, fn, o = {}) {
  const back = save.map, hide = P.hide;
  await fade(() => {
    save.map = mapId; NPCS[mapId] = actors; P.hide = true; cine(true);
    CS.cam = o.cam || null; CS.tint = o.tint || null; CS.stars = !!o.stars; document.body.classList.toggle('souvenir', !!o.souvenir);
    if (o.music !== undefined) music(o.music);
  });
  try { await fn(); } finally {
    await fade(() => {
      save.map = back; P.hide = hide; cine(false); document.body.classList.remove('souvenir');
      Object.assign(CS, { cam: null, tint: null, stars: false, mons: [], props: [], emotes: [], glow: null });
      if (MAPS[back]) { drawMini(true); music(mapMusic()); }
    });
  }
}
const kidName = () => save.name || 'Toi';
const itemImg = k => { const key = 'items/' + k; if (!IMG[key]) { const im = new Image(); im.src = 'img/items/' + k + '.png'; IMG[key] = im; } return IMG[key]; };

// intro : le père entre dans la tour
async function introScene() {
  const id = souvMap('tour'), pere = actor('Aldric', pereSkin(), 11, 21, 'up'), kid = actor('Enfant', save.skin || 'childactor', 12, 21, 'up');
  music('donjon2');
  await scene(id, [pere, kid], async () => {
    await caption('Cendrebourg, il y a dix ans.', 2400);
    await Promise.all([walk(pere, [[11, 15]], .8), (async () => { await sleep(500); await walk(kid, [[12, 16]], .8); })()]);
    pere.dir = 'down'; kid.dir = 'up'; await sleep(400);
    await say("Aldric : Je te laisse ici, mon grand. Le Veilleur va te ramener au village.");
    await say('Enfant : Tu reviens quand ?');
    await say('Aldric : Demain. Garde-moi de la soupe.');
    emote(pere, 'heart', 1800); await sleep(1500);
    pere.dir = 'up'; await walk(pere, [[11, 14]], .6);
    CS.glow = { x: 11, y: 13, t0: performance.now() }; sfx('temple_bell.mp3', .35);
    await walk(pere, [[11, 13]], .5); NPCS[id].splice(NPCS[id].indexOf(pere), 1);
    await sleep(1400); CS.glow = null;
    emote(kid, 'dots', 2200); await sleep(2000);
    await caption("Il n'est jamais revenu.", 2800);
    await caption('Dix ans plus tard...', 2200);
  }, { cam: [11.5, 15], tint: ['#0a0a34', .5], stars: true });
  music(null);
}

// souvenirs des pièces cachées
const MEMS = {
  4: ['bourg', { tint: ['#ffd890', .12] }, async (pere, kid) => {
    Object.assign(pere, { x: 7, y: 13, px: 112, py: 208, dir: 'left' }); Object.assign(kid, { x: 7, y: 14, px: 112, py: 224, dir: 'left' }); CS.cam = [6, 13.5];
    await caption("Un été, au bord de l'étang.");
    await say("Aldric : Chut. Si tu parles, les poissons vont t'entendre.");
    await say(`${kidName()} : Les poissons ont des oreilles ?`);
    await say("Aldric : Non, mais ils ont des mères. Et elles leur ont dit de se méfier des petits garçons qui parlent tout le temps.");
    const m = { sp: 'flaquette', x: 5, y: 14, fx: 5, fy: 14, t: 0, face: 'right', nolabel: true }; await loadMon('flaquette'); CS.mons.push(m); sfx('bubble.ogg', .4);
    emote(kid, '!', 1000); emote(pere, '!', 1000); for (let i = 0; i < 3; i++) { hop(m); await sleep(380); }
    await say("Aldric : Regarde, une Flaquette. Ne bouge plus, elle vient voir ton seau.");
    emote(kid, 'heart', 1800); emote(m, 'heart', 1800); hop(m); await sleep(1500); CS.mons = [];
    await say(`${kidName()} : Elle est partie ! Elle va revenir ?`);
    await say("Aldric : Si on laisse un peu de pain au bord, oui. Moi aussi je reviens pour le pain.");
  }],
  12: ['bourg', { tint: ['#fff0c0', .08] }, async (pere, kid) => {
    Object.assign(pere, { x: 14, y: 12, px: 224, py: 192, dir: 'right' }); Object.assign(kid, { x: 15, y: 13, px: 240, py: 208, dir: 'right' }); CS.cam = [16, 12.5];
    const m = { sp: 'pipeau', x: 18, y: 13, fx: 18, fy: 13, t: 1.25, face: 'left', nolabel: true }; await loadMon('pipeau'); CS.mons.push(m);
    await caption('Ta première lanterne.');
    await say("Aldric : Tu la lances doucement, par en dessous. Ce n'est pas une pierre, il y a quelqu'un qui va dormir dedans.");
    const lp = { k: 'tuxeball', x: 15, y: 12.4 }; CS.props.push(lp);
    for (let i = 0; i <= 30; i++) { lp.x = 15 + 3 * i / 30; lp.y = 12.4 - Math.sin(Math.PI * i / 30) * 1.4 + .6 * i / 30; await frame(); }
    sfx('throw.ogg', .4); for (let i = 0; i < 6; i++) { m.hide = i % 2 === 0; await sleep(160); } m.hide = true; await sleep(900);
    m.hide = false; CS.props = []; hop(m); emote(m, 'heart', 1800); emote(kid, 'heart', 1800); sfx('recrue.ogg', .4); await sleep(1200);
    await say("Aldric : Il est resté ! Le mien, le premier, il est ressorti quatre fois. J'ai fini par m'asseoir à côté et lui donner mon goûter.");
  }],
  19: ['bourg', { tint: ['#0a0a40', .55], stars: true }, async (pere, kid) => {
    Object.assign(pere, { x: 12, y: 4, px: 192, py: 64, dir: 'up' }); Object.assign(kid, { x: 13, y: 4, px: 208, py: 64, dir: 'up' }); CS.cam = [12.5, 3];
    await caption('Une nuit de juillet, sur la colline.');
    await say(`${kidName()} : C'est quoi, tout en haut de la tour ?`);
    await say("Aldric : Je ne sais pas. Basile dit qu'il y a un jardin. Mais Basile dit aussi qu'il sait nager.");
    await say(`${kidName()} : Tu iras voir, un jour ?`);
    kid.dir = 'left'; await sleep(600); pere.dir = 'right'; await sleep(400);
    await say("Aldric : Peut-être. Pas ce soir. Tu en étais à combien d'étoiles ? Je me suis perdu à vingt.");
    emote(kid, 'note', 2000); await sleep(1800);
  }],
  27: ['maison', { tint: ['#10103a', .45] }, async (pere, kid) => {
    Object.assign(kid, { x: 2, y: 4, px: 32, py: 64, dir: 'up' }); Object.assign(pere, { x: 5, y: 8, px: 80, py: 128, dir: 'up' }); CS.cam = [4, 4.5];
    await caption("L'hiver de ta grosse fièvre.");
    await walk(pere, [[3, 8], [3, 4]], .7); pere.dir = 'left'; kid.dir = 'right';
    await say("Aldric : Tu es encore brûlant. Tiens, prends mon écharpe. Elle gratte, mais elle tient chaud.");
    emote(kid, 'heart', 1800); await sleep(1200);
    await say(`${kidName()} : Tu restes là ?`);
    await say("Aldric : Je ne bouge pas. J'ai posé ma chaise là, j'ai mon livre, et je n'ai même pas sommeil. Dors, toi.");
  }],
  38: ['bourg', { tint: ['#ffb070', .14] }, async (pere, kid) => {
    Object.assign(kid, { x: 18, y: 8, px: 288, py: 128, dir: 'down' }); Object.assign(pere, { x: 18, y: 10, px: 288, py: 160, dir: 'up' }); CS.cam = [18, 8];
    await caption("Une semaine avant son départ.");
    await say("Aldric : La semaine prochaine, je monte plus haut que d'habitude. Ne fais pas cette tête, on en reparlera.");
    await say(`${kidName()} : Pourquoi c'est toi qui y vas ?`);
    await say("Aldric : Parce que cette année, la brume est arrivée jusqu'au puits. L'année dernière, elle s'arrêtait au pont. Il faut bien que quelqu'un aille voir.");
    const lp = { k: 'tuxeball_ancient', x: 18, y: 9.4 }; CS.props.push(lp);
    await say("Aldric : Prends ma vieille lanterne. L'anse est tordue, mais elle éclaire bien. Comme ça, tu auras de la lumière à la fenêtre.");
    for (let i = 0; i <= 20; i++) { lp.y = 9.4 - i * .03; await frame(); } CS.props = []; emote(kid, 'heart', 1600); await sleep(1000);
    await walk(pere, [[18, 9], [12, 9], [12, 1]], 1.1);
  }],
  46: ['bourg', { tint: ['#ff9060', .16] }, async (pere, kid) => {
    Object.assign(pere, { x: 8, y: 9, px: 128, py: 144, dir: 'right' }); Object.assign(kid, { x: 14, y: 9, px: 224, py: 144, dir: 'left' }); CS.cam = [11, 9];
    await caption('La veille de son départ.');
    await walk(kid, [[9, 9]], 1.6); emote(kid, 'heart', 2400); emote(pere, 'heart', 2400); await sleep(1600);
    await say("Aldric : Si un jour je suis en retard, tu restes ici et tu ne viens pas me chercher. D'accord ? Promets-le-moi.");
    await say(`${kidName()} : ...Non.`);
    emote(pere, 'note', 1600); await sleep(900);
    await say("Aldric : Tu es aussi têtu que ta mère. Bon. On en reparlera demain.");
    await caption("Tu n'as jamais promis.", 2600);
  }],
};
async function memoryScene(fl) {
  const [src, o, fn] = MEMS[fl], pere = actor('Aldric', pereSkin(), 0, 0), kid = actor(kidName(), save.skin || 'childactor', 0, 0);
  await say("Tu arrives dans une petite clairière, à l'écart du chemin. Quelqu'un a fait cuire du pain par ici. Tu t'assieds une minute et tu fermes les yeux.");
  if (src === 'bourg') refreshFarm();
  await scene(souvMap(src), [pere, kid], () => fn(pere, kid), { ...o, souvenir: true, music: 'maison' });
  await say('Tu rouvres les yeux. Il n\'y a personne dans la clairière. Tu te frottes le visage et tu reprends ton sac.');
}

// traces du père : une fois par joueur, sur des étages qui ont un sens
const TRACES = {
  3: [null, ["Il y a des traces de bottes dans la boue. Elles sont grandes, et le pied gauche traîne un peu.", "Ton père boitait de la jambe gauche depuis qu'il était tombé du toit d'Honorine. Tu poses ton pied dans une des traces. Il est presque aussi grand.", 'La boue est sèche depuis des années, mais elles vont toutes dans le même sens, vers le portail.']],
  5: [null, ["Un papier plié en quatre est coincé sous une pierre. C'est l'écriture de ton père.", "« Si quelqu'un redescend, pouvez-vous passer à Cendrebourg, la maison à droite de la place ? Dites-leur que j'ai un jour de retard, et que j'ai mangé. »", "En bas, il a ajouté une ligne plus petite : « Et que le petit ne s'inquiète pas. » Le papier n'a jamais bougé d'ici."]],
  6: ['ox_stick', ["Quelqu'un a campé ici. Les cendres sont tassées par la pluie, et il y a un « A » gravé sur la plus grosse pierre.", 'Dans les copeaux, tu trouves un petit canard en bois. Il lui manque une aile. Il a dû être interrompu.']],
  7: [null, ["Une deuxième lettre est glissée dans une fente du mur.", "« Braise dort sur mes pieds depuis le cinquième, elle ne veut plus descendre. Moi je dis que c'est elle qui a peur. Elle dit sûrement pareil de moi. »", "« Cette nuit j'ai rêvé que tu avais perdu une dent et que je n'étais pas là. Ça m'a réveillé. Je suis resté assis un moment, et puis »"]],
  9: [null, ['Quelqu\'un a fait des encoches sur un tronc, une par jour. Tu en comptes quarante-trois.', "Par terre, il y a une attelle faite avec deux branches et un lacet. Il est resté ici le temps que sa jambe guérisse."]],
  16: ['tuxeball', ['Quelqu\'un a construit une petite tombe avec des pierres plates. Une lanterne vide est posée dessus.', "Tu lis le nom gravé au couteau : « Braise ». C'était l'Écho de ton père. Quand tu étais petit, elle dormait au pied de ton lit et tu lui donnais tes croûtes.", 'Entre les pierres, il a laissé un morceau de pain. Il est dur comme du bois. Tu n\'y touches pas.']],
  21: [null, ["L'eau renvoie les voix, ici. Tu dis ton prénom pour essayer, et c'est une voix d'homme qui te le répète.", "Tu te penches au-dessus de l'eau, mais tu es tout seul. Tu le redis encore une fois. Cette fois, rien ne répond."]],
  24: ['purple-potion', ["Une fiole d'antidote est posée bien droite sur une souche. Elle est encore pleine.", "Il a écrit sur l'étiquette : « À celui qui passe après moi. Les champignons bleus, il ne faut pas. J'ai essayé. »", 'Tu regardes autour de toi. Il y a des champignons bleus partout.']],
  28: [null, ["Quelqu'un a sculpté un enfant dans la glace, avec une lanterne à la main. Une oreille est beaucoup plus grande que l'autre.", "Il a fait ton bonnet, avec le pompon décousu. Tu avais ce bonnet à six ans."]],
  33: [null, ['Il a écrit sur la paroi, au charbon : « Jour 212. Recousu ma botte. Plus de sel. Aujourd\'hui c\'est ton anniversaire, je crois. »', 'Juste à côté, il a dessiné un gâteau avec sept bougies.']],
  40: ['tuxeball_ancient', ['Une lanterne dépasse de la cendre. Le verre est fendu, et il y a les initiales de ton père sous le socle.', 'Tu essaies de l\'allumer, mais l\'huile est finie depuis longtemps. Tu la ranges dans ton sac quand même.']],
  47: [null, ['Une écharpe rouge est accrochée dans les roseaux, au bord de l\'eau. Elle a été reprisée plusieurs fois.', "C'est celle qu'il t'avait prêtée quand tu avais la fièvre. Il y a encore la tache de sirop que tu avais faite dessus."]],
};
async function traceScene(fl) {
  const [ic, lines] = TRACES[fl], d = DIRS[P.dir], tx = P.x + d[0], ty = P.y + d[1];
  if (ic) CS.props.push({ k: ic, x: tx, y: ty - .2, bob: 1 });
  emote(P, 'dots', 1600); await sleep(1100);
  for (const l of lines) await say(l);
  CS.props = [];
}
async function finalTrace() {
  save.story.fin = 1;
  emote(P, '!', 1400); await sleep(900);
  await say("Il y a des traces de bottes dans la poussière, sur la première marche. Le pied gauche traîne. Elles sont toutes fraîches.");
  await say('Il a gravé quelque chose sur le mur avec la pointe d\'un couteau : « Demain, je redescends. A. » Le mot « demain » est barré, puis réécrit.');
  await say("La poussière de la pierre est encore dans les lettres. Il était là il y a quelques jours.");
}
async function storyArrive(fl) {
  save.story ||= {};
  if (fl === 1 && !save.story.tuto) { save.story.tuto = 1; await say("Regarde la carte en haut à droite. L'ovale violet, c'est le portail qui mène plus haut. Les coffres et les Échos y sont dessinés aussi."); await say("Sur les trois premiers étages, les Échos sont calmes. Profites-en pour ouvrir des coffres et gagner des niveaux."); }
  if (fl === CFG.ai.calmFloors + 1 && !save.story.chasse) { save.story.chasse = 1; await say("À partir d'ici, les Échos te courent après. Si tu vois un « ! » au-dessus d'un Écho, il t'a repéré. Change de salle et il laissera tomber."); }
  if (fl === CFG.special.rescue && !save.flags.vasco) await say("Tu entends des Échos crier du côté du portail, et quelqu'un qui leur dit de se taire.");
  if (TRACES[fl] && !save.story['t' + fl]) { save.story['t' + fl] = 1; await traceScene(fl); }
}
const _goFloor = goFloor;
goFloor = async fl => { await _goFloor(fl); await storyArrive(fl); };

// le braconnier
async function rescueScene(n) {
  const list = NPCS.donjon, cages = DG.mobs.filter(o => o.caged);
  emote(n, 'dots', 1200); await sleep(900);
  list.splice(list.indexOf(n), 1); sfx('ok.ogg', .4);
  await say('Tu ouvres les cages une par une.'); gain('Échos libérés', 'aide');
  for (const o of cages) { o.caged = false; emote(o, '!', 900); hop(o); await sleep(250); }
  for (let s = 0; s < 6; s++) { for (const o of cages) { const d = Math.abs(o.x - P.x) + Math.abs(o.y - P.y) > 1 && bfsStep(o); if (d && mobFree(o.x + d[0], o.y + d[1])) { o.fx = o.x; o.fy = o.y; o.x += d[0]; o.y += d[1]; o.t = 0; } } await sleep(230); }
  for (let i = 0; i < 5; i++) { for (const o of cages) { hop(o); if (i % 2 === 0) emote(o, 'heart', 900); } if (i === 1) emote(P, 'heart', 2000); await sleep(380); }
  await say("Les Échos sortent et se frottent contre tes jambes. Il y en a un qui s'est assis sur ton pied et qui ne bouge plus.");
  const band = Math.floor((DG.fl - 1) / 10), ids = Object.keys(SP).filter(id => SP[id].rar >= 2 && SP[id].rar <= 3 && Math.floor(((SP[id].fl || 1) - 1) / 10) === band);
  const id = pick(ids.length ? ids : THEMES[DG.fl].pool); await loadMon(id);
  for (const o of cages) DG.mobs.splice(DG.mobs.indexOf(o), 1);
  CS.mons.push({ sp: id, x: P.x + 1, y: P.y, fx: P.x + 1, fy: P.y, t: 0, face: 'left', nolabel: true }); emote(CS.mons[0], 'heart', 2000); await sleep(1400); CS.mons = [];
  await joinTeam(mkMon(id, lvlAt(DG.fl)));
  await say(`Les autres partent en courant sans se retourner. ${SP[id].name} reste avec toi. C'est un Écho ${RN(id).toLowerCase()}, et il t'obéira toujours.`);
}

// une personne attaquée
async function helpScene() {
  const h = DG.help, vic = NPCS.donjon.find(n => n.id === 'victime'), mob = DG.mobs.find(o => o.id === 'agresseur');
  if (!vic || !mob) return;
  await pan(h.x + .5, h.y, 40); vic.alert = tick; sfx(pick(['cry1.ogg', 'cry2.ogg']), .4);
  for (let i = 0; i < 4; i++) { hop(mob); await sleep(260); }
  await say(`${vic.name} : Par ici ! Il m'a mordu la jambe, je ne peux plus courir !`);
  const c = await menu([{ label: 'Aider', value: 1, cls: 'c-red center' }, { label: 'Passer ton chemin', value: 0, cls: 'center' }], { cols: 2, title: `${vic.name} est attaqué` });
  CS.cam = null;
  const bye = () => { NPCS.donjon.splice(NPCS.donjon.indexOf(vic), 1); const i = DG.mobs.indexOf(mob); if (i >= 0) DG.mobs.splice(i, 1); save.dun.gone.push('victime', 'agresseur'); };
  if (!c) { bye(); return say("Tu détournes les yeux et tu continues. On t'appelle encore deux fois, puis on ne t'appelle plus."); }
  const r = await battle({ wild: elite(towerMon(mob.sp, Math.round(lvlAt(DG.fl) * CFG.help.lvl)), DG.fl), noRun: true, floor: DG.fl, bg: THEMES[DG.fl].bg });
  await evolutions(); closeBattle();
  if (r === 'lose') return dunLose();
  const i = DG.mobs.indexOf(mob); if (i >= 0) DG.mobs.splice(i, 1);
  emote(vic, 'heart', 1800); gain(`Tu as aidé ${vic.name}`, 'aide');
  await say(`${vic.name} : Merci. J'avais fini mes Potions hier, je croyais que j'y restais. Prends ça, tu en auras plus besoin que moi. Moi, je rentre.`);
  await say(`Tu reçois : ${give('cloche')} et ${give(pick(['mega', 'grand_ether', 'lant_argent', 'eclat']))}.`);
  bye();
}

// ---------- pas du joueur : pièce cachée, rencontre
const _arrived = arrived;
arrived = () => {
  if (save.map === 'nuit' && P.x === NUIT_PORTAL[0] && P.y === NUIT_PORTAL[1]) return script(nuitPortal);
  if (DG && save.map === 'donjon') {
    const s = DG.secret;
    if (s && P.x >= s.x && P.y >= s.y && P.x < s.x + s.w && P.y < s.y + s.h && !save.story?.['m' + DG.fl]) { (save.story ||= {})['m' + DG.fl] = 1; return script(() => memoryScene(DG.fl)); }
    const h = DG.help;
    if (h && !DG.helpDone && Math.abs(P.x - h.x) + Math.abs(P.y - h.y) <= 6 && NPCS.donjon.some(n => n.id === 'victime')) { DG.helpDone = 1; return script(helpScene); }
  }
  return _arrived();
};

// ---------- runes : la roue du hasard des étages
const RUNES = [['coeur', 'Cœur', 18], ['lune', 'Lune', 16], ['etoile', 'Étoile', 12], ['trefle', 'Trèfle', 12], ['soleil', 'Soleil', 10], ['oeil', 'Œil', 8], ['crane', 'Crâne', 16]];
const RUNEPX = {
  coeur: ['#e85a6a', '.........', '.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
  lune: ['#9cc8ff', '...XXX...', '..XXX....', '.XXX.....', '.XXX.....', '.XXX.....', '.XXX.....', '..XXX....', '...XXX...', '.........'],
  etoile: ['#ffd54a', '....X....', '....X....', '...XXX...', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '.XXX.XXX.', '.XX...XX.', '.........'],
  trefle: ['#5ad06a', '...XXX...', '...XXX...', '.XX.X.XX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '....XX...', '.........'],
  soleil: ['#ffa030', 'X...X...X', '.X.....X.', '...XXX...', '..XXXXX..', 'XXXXXXXXX', '..XXXXX..', '...XXX...', '.X.....X.', 'X...X...X'],
  oeil: ['#b080ff', '.........', '..XXXXX..', '.XX...XX.', 'XX..X..XX', 'X..XXX..X', 'XX..X..XX', '.XX...XX.', '..XXXXX..', '.........'],
  crane: ['#e0e0e0', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'X..XXX..X', 'X..XXX..X', 'XXXX.XXXX', '.XXXXXXX.', '.X.X.X.X.', '.........'],
};
const RUNEURL = {};
function runeURL(k) {
  if (RUNEURL[k]) return RUNEURL[k];
  const [col, ...px] = RUNEPX[k], c = mkCanvas(11, 11), x = c.getContext('2d');
  px.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === 'X') { x.fillStyle = '#0b0912'; x.fillRect(i, y + 1, 2, 2); } }));
  px.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === 'X') { x.fillStyle = col; x.fillRect(i + 1, y + 1, 1, 1); } }));
  return (RUNEURL[k] = c.toDataURL());
}
const rollRune = () => { let r = Math.random() * RUNES.reduce((a, b) => a + b[2], 0); for (const x of RUNES) if ((r -= x[2]) < 0) return x[0]; return 'coeur'; };
async function runesEvent() {
  if (used('runes')) return say('Les runes sont éteintes. Elles ont déjà parlé à cet étage.');
  await say('Un rocher couvert de runes. Trois cercles de pierre se mettent à tourner quand on pose la main dessus.');
  const c = await menu([{ html: '<span>Faire tourner<small>Une fois par étage. Le crâne porte malheur.</small></span>', value: 1, cls: 'c-red center' }, { label: 'Partir', value: 0, cls: 'center' }], { cols: 1, title: 'Pierre des runes' });
  if (!c) { delete save.dun.used.runes; return; }
  const res = [rollRune(), rollRune(), rollRune()];
  await runesAnim(res); await runeEffect(res);
}
async function runesAnim(res) {
  const el = document.createElement('div'); el.id = 'runes';
  el.innerHTML = `<div class="rbox"><h3>Pierre des runes</h3><div class="reels">${res.map(() => '<div class="reel"><img alt=""></div>').join('')}</div><p></p></div>`;
  document.body.append(el); const imgs = [...el.querySelectorAll('img')], keys = Object.keys(RUNEPX), t0 = performance.now(), stop = [1300, 2100, 2900];
  await new Promise(res2 => {
    const fr = () => {
      const t = performance.now() - t0;
      imgs.forEach((im, i) => { if (t < stop[i]) { const k = keys[Math.floor(t / 70 + i * 3) % keys.length]; if (im.dataset.k !== k) { im.dataset.k = k; im.src = runeURL(k); } } else if (im.dataset.k !== res[i] || !im.parentNode.classList.contains('on')) { im.dataset.k = res[i]; im.src = runeURL(res[i]); im.parentNode.classList.add('on'); sfx('ok.ogg', .35); } });
      if (Math.floor(t / 70) !== Math.floor((t - 16) / 70) && t < stop[2]) tone(300 + Math.random() * 200, .03, 'square', .03);
      if (t > stop[2] + 500) return res2(); requestAnimationFrame(fr);
    };
    fr();
  });
  const cnt = {}; res.forEach(r => cnt[r] = (cnt[r] || 0) + 1); const n = Math.max(...Object.values(cnt));
  el.querySelector('p').textContent = n === 3 ? 'Trois runes alignées !' : n === 2 ? 'Deux runes pareilles.' : 'Rien ne s\'aligne.';
  if (n === 3) el.classList.add('jackpot');
  await sleep(1300); el.classList.add('out'); await sleep(300); el.remove();
}
async function runeEffect(res) {
  const cnt = {}; res.forEach(r => cnt[r] = (cnt[r] || 0) + 1);
  const [sym, n] = Object.entries(cnt).sort((a, b) => b[1] - a[1] || (a[0] === 'crane' ? -1 : 1))[0];
  if (n === 1) { if (Math.random() < .5) return say(`Une petite pierre roule à tes pieds : ${give('potion')}.`, 1200); return say('Les cercles s\'arrêtent dans un grincement. Rien.', 1100); }
  const big = n === 3;
  if (sym === 'coeur') { for (const m of save.team) { if (big || m.hp > 0) m.hp = big ? stat(m, 'hp') : Math.min(stat(m, 'hp'), m.hp + Math.ceil(stat(m, 'hp') / 2)); } sfx('niveau.ogg', .35); return say(big ? 'Une chaleur douce. Tous tes Échos sont soignés, même ceux à terre.' : 'Tes Échos récupèrent la moitié de leurs PV.'); }
  if (sym === 'lune') { for (const m of save.team) m.mp = maxMp(m); if (big) give('ether', 2); return say(big ? `Tous les PM sont rendus, et tu reçois 2 Éthers.` : 'Tous les PM de ton équipe sont rendus.'); }
  if (sym === 'etoile') { if (big) return teamUp(1); const [a, b] = perk('xp'); return say(`${a} : ${b}.`); }
  if (sym === 'trefle') { perk('luck'); if (big) perk('luck'); return say(big ? 'Deux trèfles de brume ! Les coffres seront bien plus généreux.' : 'Un trèfle de brume : les coffres seront plus généreux.'); }
  if (sym === 'soleil') { const ms = DG.mobs.filter(o => !o.boss && !o.guard); ms.forEach((o, i) => { if (big || i % 2) { o.aggro = false; o.seen = 0; } }); return say(big ? "Une lumière chaude envahit l'étage. Les Échos sauvages se couchent et ne t'attaquent plus." : "La moitié des Échos de l'étage s'endort au soleil."); }
  if (sym === 'oeil') {
    if (big) { const [sx, sy] = DG.stairs, t = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([a, b]) => [sx + a, sy + b]).find(([x, y]) => walkable(x, y)); if (t) { await fade(() => { Object.assign(P, { x: t[0], y: t[1], tx: t[0], ty: t[1], moving: false }); save.x = t[0]; save.y = t[1]; }); return say("L'œil s'ouvre. Tu te retrouves devant le portail."); } }
    const t = Object.values(DIRS).map(([a, b]) => [P.x + a * 2, P.y + b * 2]).find(([x, y]) => mobFree(x, y)); if (t) { DG.chests.push({ id: 'rune' + tick, x: t[0], y: t[1], sz: 2 }); return say('Un grand coffre sort de terre, juste à côté.'); }
    return say("L'œil cligne, puis se referme.");
  }
  if (sym === 'crane') {
    if (!big) { for (const m of save.team) if (m.hp > 0) m.hp = Math.max(1, Math.floor(m.hp * .7)); sfx('Growl1.wav', .3); return say('Un froid glacial. Tes Échos perdent un tiers de leurs PV.'); }
    let k = 0; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const x = P.x + dx, y = P.y + dy; if (k < 2 && mobFree(x, y)) { DG.mobs.push({ sp: wpick(THEMES[DG.fl].pool), lvl: lvlAt(DG.fl) + 2, x, y, fx: x, fy: y, t: 1, cd: 40, face: 'left', aggro: true, seen: 1, last: tick }); k++; } }
    sfx('Growl1.wav', .4); return say('Trois crânes. La pierre hurle, et deux Échos furieux sortent de la brume !');
  }
}

// ---------- maison : guide des types, garde-robe
const SHOPSKINS = [['postboy', 250, 'Veste de coursier'], ['florist', 300, 'Tablier fleuri'], ['fisher', 300, 'Ciré de pêcheur'], ['miner', 350, 'Bleu de mineur'], ['knight', 450, 'Armure de veilleur'], ['monk', 500, 'Bure de moine'], ['magician', 650, 'Robe de mage'], ['rogue', 800, 'Cape de rôdeur']];
async function outfits() {
  const own = [...SKINS, ...(save.skins || [])];
  const s = await menu(own.map(s => ({ html: `<img src="${skinURL(s)}" alt="" class="skin"><span>${s === save.skin ? 'Ta tenue' : 'Porter'}</span>`, value: s, cls: s === save.skin ? 'gold' : '' })).concat({ label: 'Fermer', value: 0, cls: 'center' }), { cols: 3, title: 'Garde-robe', wide: true });
  if (!s) return; save.skin = s; netSend(true); sfx('ok.ogg', .4);
}

// ---------- la troqueuse de Cendrebourg
async function traderEvent() {
  await say("Troqueuse Maëlle : Je troque un Écho contre un autre, de même rareté et de même niveau. Plus il est rare, plus je prends cher, parce que j'ai des frais.");
  const list = allMons().filter(m => save.team.length > 1 || !save.team.includes(m));
  if (!list.length) return say("Troqueuse Maëlle : Tu n'as que celui-là ? Alors je ne te le prends pas. Reviens quand tu en auras deux.");
  if (!(save.coins > 0)) await say('Troqueuse Maëlle : Et prends des pièces. Tu en trouveras dans les coffres de la tour, je ne fais pas crédit.');
  const i = await menu(list.map((m, i) => ({ html: `<img src="${icon(m.id)}" alt=""><span>${esc(nm(m))} N.${m.lvl}<small>${RN(m.id)}</small></span>`, value: i + 1 })).concat({ label: 'Partir', value: 0, cls: 'center' }), { title: 'Quel Écho échanger ?' });
  if (!i) return;
  const mine = list[i - 1], r = SP[mine.id].rar || 0, price = CFG.rarity.trade[r] + mine.lvl * CFG.rarity.tradeLvl, reach = Math.max(10, (save.best || 0) + 5);
  const offers = Object.keys(SP).filter(id => SP[id].rar === r && id !== mine.id && !STARTERS.includes(id) && !isBoss(id) && (SP[id].fl || 1) <= reach).sort(() => Math.random() - .5).slice(0, 3);
  if (!offers.length) return say("Troqueuse Maëlle : J'ai vendu le dernier de cette rareté hier. Repasse plus tard, on doit me livrer.");
  await Promise.all(offers.map(loadMon));
  const id = await menu(offers.map(id => ({ html: `<img src="${icon(id)}" alt=""><span>${SP[id].name} ${rarTag(id)}<br>${tags(SP[id].types)}<small>${price} pièces</small></span>`, value: id, cls: 'big', disabled: (save.coins || 0) < price })).concat({ label: 'Non merci', value: 0, cls: 'center' }), { cols: 3, wide: true, title: `Contre ${nm(mine)}, pour ${price} pièces (tu as ${save.coins || 0})` });
  if (!id) return;
  save.coins -= price; dropMon(mine); const m = mkMon(id, mine.lvl); m.foreign = 1; addMon(m); seen(id, 3); sfx('recrue.ogg', .45); store();
  await say(`Troqueuse Maëlle : Ça marche. ${SP[id].name} ronfle un peu, je préfère te le dire avant.`);
}
NPCS.bourg.push({ id: 'troc', name: 'Troqueuse Maëlle', skin: 'heroine', x: 16, y: 11, dir: 'down', talk: traderEvent });
FACES['Troqueuse Maëlle'] = 'heroine';
MAPS.maison.objs.push({ k: 'shelf', x: 9, y: 4, act: 'guide' });
MAPS.maison.objs.find(o => o.k === 'wardrobe').act = 'garderobe';
prepMap(MAPS.maison);
for (const o of MAPS.maison.objs) if (o.deco) for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) MAPS.maison.block.delete((o.x + x) + ',' + (o.y + y));

// ---------- Nocturne, la ville du 30e étage
const NUIT_PORTAL = [28, 12];
MAPS.nuit = (() => {
  const W = 32, H = 18, r = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || x === W - 1 || y === 0 || y === H - 1 ? 'T' : '.'));
  for (let x = 1; x < W - 1; x++) r[7][x] = '=';
  for (let y = 8; y < H; y++) { r[y][15] = '='; r[y][16] = '='; }
  for (let y = 11; y < 13; y++) for (let x = 4; x < 8; x++) r[y][x] = '~';
  for (const [x, y] of [[2, 9], [3, 9], [26, 9], [27, 9], [2, 14], [3, 14], [23, 14], [24, 14], [10, 15], [20, 15]]) r[y][x] = 'F';
  r[1][1] = r[1][W - 2] = r[16][1] = r[16][W - 2] = 'T'; r[8][13] = 'S'; r[12][26] = 'S';
  return { name: 'Nocturne, étage 30', bg: 'night_forest', rows: r.map(x => x.join('')),
    objs: [{ k: 'cabin2', x: 3, y: 1, door: [3, 5], act: 'cafe', label: 'Café de la Lune' }, { k: 'cabin1', x: 13, y: 1, door: [3, 5], act: 'tailleur', label: 'Tailleur' }, { k: 'cabin3', x: 23, y: 1, door: [3, 5], act: 'arene', label: 'Arène' }],
    warp: (x, y) => y === 17 ? ['tour', 11, 15, 'down'] : null,
    signs: { '13,8': "Nocturne, ville du trentième étage. Pas d'Échos sauvages dans les rues, pas de tapage après minuit.", '26,12': "Le portail violet mène à l'étage 31. Au sud, la route redescend au pied de la tour." } };
})();
prepMap(MAPS.nuit);
const NUITLINES = {
  'Poète Lune': ["Poète Lune : J'écris un poème par étage, et j'en suis à trente. Pour le trente et unième, j'attends que quelqu'un me raconte. Moi, je n'y retourne pas.", "Poète Lune : Il fait toujours nuit, à Nocturne. Au début je dormais tout le temps. Maintenant je me règle sur le pain du café : quand il sort, c'est le matin."],
  'Danseuse Elsa': ["Danseuse Elsa : On entend la musique du café jusqu'ici. Ça fait trois ans que je répète sur la même chanson, et Anselme se trompe toujours au même endroit.", "Danseuse Elsa : Tu viens d'arriver, toi, tu regardes encore le sol. Tu peux te détendre, rien ne va sortir des pavés."],
  'Grimpeur Joss': ["Grimpeur Joss : Je suis allé jusqu'au trente-huit. Au trente-cinq, j'ai vu ma cuisine au milieu du couloir. Avec la lumière allumée. J'ai fait demi-tour.", "Grimpeur Joss : Au Bois des Silences, des Échos imitent des voix. Si quelqu'un de ta famille t'appelle, demande-lui d'abord de venir, lui."],
  'Vieille Odette': ["Vieille Odette : Un homme est passé, il y a des années. Il a sorti un dessin de sa poche et il l'a montré à tout le café. On n'a jamais su si c'était un cheval ou une maison.", "Vieille Odette : Il a bu son café debout, il avait l'air pressé. Il a dit « à demain » à Ozan. Les gens disent ça, quand ils partent."],
  'Petite Mika': ["Petite Mika : Moi je suis née ici. Il paraît que chez vous, il y a une grosse lampe dans le ciel et que personne ne l'allume. C'est vrai ?", "Petite Mika : Parle pas fort, mon Écho dort dans ma capuche. Il m'a fait pipi dessus hier, mais je le garde."],
};
NPCS.nuit = [
  { id: 'ozan', name: 'Barman Ozan', skin: 'monk', x: 7, y: 8, dir: 'down', talk: () => cafe() },
  { id: 'prune', name: 'Tailleuse Prune', skin: 'florist', x: 17, y: 8, dir: 'down', talk: () => tailleur() },
  { id: 'kael', name: 'Maître Kael', skin: 'knight', x: 27, y: 8, dir: 'down', talk: () => arene() },
  ...[['Poète Lune', 'magician', 10, 12], ['Danseuse Elsa', 'fisher', 20, 11], ['Grimpeur Joss', 'adventurer', 24, 13], ['Vieille Odette', 'monk', 9, 14], ['Petite Mika', 'childactor', 12, 10]]
    .map(([name, skin, x, y]) => ({ id: name, name, skin, x, y, dir: 'down', wander: true, lines: NUITLINES[name] })),
];
for (const n of NPCS.nuit) FACES[n.name] = n.skin;
const LAMPS = [[2, 8], [10, 8], [21, 8], [29, 8], [14, 12], [17, 12], [14, 16], [17, 16], [9, 11], [22, 11]];
for (const p of LAMPS) MAPS.nuit.block.add(p + ''); // le pied du lampadaire bloque sa case
function drawLamp([x, y]) { const X = Math.round((x * 16 + 7) * Z - cam.x), Y = Math.round((y * 16 - 5) * Z - cam.y); g.fillStyle = '#1a1620'; g.fillRect(X, Y + 4 * Z, 2 * Z, 14 * Z); g.fillRect(X - Z, Y + 17 * Z, 4 * Z, Z); }

async function cafe() {
  await say("Barman Ozan : Bonsoir. Pose ton sac derrière le comptoir, personne n'y touchera. Qu'est-ce que je te sers ?");
  while (true) {
    const c = await menu([{ html: '<span>Café noir<small>15 pièces, tes Échos sont soignés</small></span>', value: 'cafe', disabled: (save.coins || 0) < 15 },
      { html: '<span>Chocolat chaud<small>30 pièces, un trèfle de brume pour ta prochaine ascension</small></span>', value: 'choco', disabled: (save.coins || 0) < 30 },
      { html: "<span>S'asseoir un moment<small>Écouter la musique, ne penser à rien</small></span>", value: 'chill' }, { label: 'Partir', value: 0, cls: 'center' }], { title: 'Café de la Lune' });
    if (!c) return;
    if (c === 'cafe') { save.coins -= 15; healAll(); sfx('niveau.ogg', .3); await say('Barman Ozan : Un noir, sans sucre. Fais attention, l\'anse est recollée.'); }
    if (c === 'choco') { save.coins -= 30; save.nextPerk = 'luck'; await say("Barman Ozan : Je mets de la cannelle dedans. Les grimpeurs disent que ça leur porte chance, et moi j'en vends plus."); }
    if (c === 'chill') { document.body.classList.add('chill'); music('maison'); for (const l of pick([[...NUITLINES['Vieille Odette']], ["Barman Ozan : La ville devait s'appeler Trentième-Étage. Quelqu'un a peint « Nocturne » sur le panneau une nuit, et on a trouvé ça mieux.", 'Barman Ozan : Reste autant que tu veux, je ferme quand le dernier s\'endort. D\'habitude c\'est Théodore, et il s\'endort sur ses cartes.'], ["Barman Ozan : Attends un peu avant de boire, il est brûlant. Raconte-moi plutôt où tu dors, ce soir.", "Tu gardes les mains autour de la tasse. Ton Écho s'est endormi sous la table, et quelqu'un lui a mis une serviette dessus."]])) await say(l); document.body.classList.remove('chill'); }
  }
}
async function tailleur() {
  await say('Tailleuse Prune : Entre, regarde. J\'ai doublé toutes les vestes aux coudes, c\'est là que ça s\'use quand on grimpe.');
  save.skins ||= [];
  const s = await menu(SHOPSKINS.map(([s, p, n]) => { const own = save.skins.includes(s); return { html: `<img src="${skinURL(s)}" alt="" class="skin"><span>${n}<small>${own ? 'Déjà à toi' : p + ' pièces'}</small></span>`, value: s, disabled: !own && (save.coins || 0) < p }; }).concat({ label: 'Partir', value: 0, cls: 'center' }), { cols: 3, wide: true, title: `Tailleur, tu as ${save.coins || 0} pièces` });
  if (!s) return;
  if (!save.skins.includes(s)) { save.coins -= SHOPSKINS.find(x => x[0] === s)[1]; save.skins.push(s); sfx('coinecho.wav', .35); }
  save.skin = s; netSend(true); store(); await say('Tailleuse Prune : Les manches tombent bien. Je mets l\'ancienne dans ton sac, et tu retrouveras tout dans ta garde-robe, chez toi.');
}
async function arene() {
  await say("Maître Kael : Ici, on se bat contre le champion ou entre dresseurs. Tu peux miser si tu veux. Si tu perds, tu paies, et personne ne discute.");
  const c = await menu([{ html: "<span>Combat d'entraînement<small>Contre le champion de l'arène, avec ou sans mise</small></span>", value: 'ia', cls: 'c-red' },
    { html: '<span>Défier un joueur<small>Clique sur un dresseur présent en ville</small></span>', value: 'pvp' }, { label: 'Partir', value: 0, cls: 'center' }], { cols: 1, title: 'Arène' });
  if (c === 'pvp') return say('Maître Kael : Clique sur un autre dresseur de la ville et choisis « Défier à l\'arène ». Vous misez des pièces, un objet ou un Écho. Le perdant paie.');
  if (c !== 'ia') return;
  const bet = await menu([0, 50, 200, 500].filter(n => n <= (save.coins || 0)).map(n => ({ label: n ? `Miser ${n} pièces` : 'Combat amical', value: n + 1 })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Ta mise' });
  if (!bet) return;
  const n = bet - 1, lv = Math.round(save.team.reduce((a, m) => a + m.lvl, 0) / save.team.length) + 1, pool = THEMES.slice(25, 31).flatMap(t => t.pool);
  healAll(); await say(`Maître Kael : ${n ? `Mise acceptée : ${n} pièces.` : 'Sans mise, d\'accord.'} En place !`);
  const r = await battle({ trainer: { name: 'Champion Kael', team: [0, 1, 2].map(() => mkMon(wpick(pool), lv)) }, bg: 'night_forest' });
  await evolutions(); closeBattle(); healAll();
  if (r === 'win') { if (n) save.coins += n; await say(`Maître Kael : Bien joué. Tu as changé d'Écho au bon moment. ${n ? `Tu gagnes ${n} pièces.` : 'Reviens quand tu veux.'}`); }
  else { if (n) save.coins -= n; await say(`Maître Kael : Tu as gardé le premier trop longtemps. ${n ? `Ta mise de ${n} pièces reste à l'arène.` : ''}`); }
}
function startRun() {
  save.run = {}; healAll();
  if (save.home?.garde) { give('potion', 3); give('ether', 2); }
  if (save.nextPerk) { perk(save.nextPerk); delete save.nextPerk; }
  save.snap = JSON.stringify({ team: save.team, box: save.box, bag: save.bag, coins: save.coins || 0 });
}
async function nuitPortal() {
  if (!save.team.some(m => m.hp > 0)) return say("Tes Échos tiennent à peine debout. Fais-les soigner au café avant de monter.");
  const c = await menu([{ html: `<span>Monter à l'étage ${CFG.special.ville + 1}<small>${esc(THEMES[CFG.special.ville + 1].name)}, Échos niveau ${lvlAt(CFG.special.ville + 1)}</small></span>`, value: 1, cls: 'c-red center' }, { label: 'Rester en ville', value: 0, cls: 'center' }], { cols: 1, title: 'Portail de Nocturne' });
  if (!c) return;
  startRun(); music(null); await goFloor(CFG.special.ville + 1);
}
async function goCity() { save.run = {}; await fade(() => place('nuit', 15, 15, 'up')); await say('Nocturne. Ça sent le pain, Ozan doit ouvrir.', 1400); }
async function cityIntro() {
  const back = CS.cam; CS.cam = [P.x, P.y]; cine(true);
  await pan(15.5, 6, 90); await caption('Nocturne, la ville du trentième étage.', 2400);
  await pan(5, 9, 70); await say("Tu pousses la porte, et il y a une ville derrière. Des lanternes, du linge aux fenêtres, et quelqu'un qui s'entraîne au luth.");
  await pan(26, 6, 80); await say("Les grimpeurs s'arrêtent ici pour dormir dans un vrai lit. On ne se bat qu'à l'arène.");
  await pan(P.x, P.y, 60); CS.cam = back; cine(false);
}
const _victory = victory;
victory = async fl => {
  if (fl !== CFG.special.ville) return _victory(fl);
  save.snap = null; save.dun = null; save.run = {}; DG = null; save.home ||= {}; save.home.cles = (save.home.cles || 0) + 1;
  save.ckpt = Math.max(save.ckpt || 0, fl); healAll(); const first = !save.flags.ville; save.flags.ville = 1;
  await fade(() => place('nuit', 15, 15, 'up'));
  if (first) await cityIntro();
  await say("Partie sauvegardée, et une Clé de maison en plus. Tu pourras revenir ici directement depuis la porte de la tour.");
};

// ---------- duels entre joueurs (arène de Nocturne)
const snapMon = m => JSON.parse(JSON.stringify(m));
const stakeTxt = st => st.k === 'coins' ? `${st.n} pièces` : st.k === 'item' ? ITEMS[st.it]?.[0] || '?' : `${SP[st.mon?.id]?.name || '?'} N.${st.mon?.lvl}`;
const pubStake = st => ({ k: st.k, n: st.n, it: st.it, mon: st.mon && snapMon(st.mon) });
function payStake(st) { if (st.k === 'coins') save.coins = Math.max(0, (save.coins || 0) - st.n); else if (st.k === 'item') save.bag[st.it] = Math.max(0, (save.bag[st.it] || 0) - 1); else dropMon(st.mon); store(); }
async function gainStake(st) {
  if (st.k === 'coins') save.coins = (save.coins || 0) + clamp(st.n | 0, 0, 5000);
  else if (st.k === 'item' && ITEMS[st.it]) give(st.it);
  else if (st.k === 'mon') { const m = cleanMon(st.mon); if (m) { m.foreign = 1; addMon(m); seen(m.id, 3); await loadMon(m.id); } }
  store();
}
async function pickStake(k, need) {
  if (k === 'coins') {
    if (need) return (save.coins || 0) >= need.n ? { k, n: need.n } : (await say(`Il te faut ${need.n} pièces pour accepter.`), null);
    const n = await menu([50, 100, 250, 500, 1000].filter(n => n <= (save.coins || 0)).map(n => ({ label: n + ' pièces', value: n })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Combien ?' });
    return n ? { k, n } : null;
  }
  if (k === 'item') {
    const it = await menu(Object.keys(ITEMS).filter(x => save.bag[x] > 0).map(x => ({ html: `<img src="img/items/${ITEM_ICON[x]}.png" alt="" class="ico"><span>${ITEMS[x][0]}<small>x${save.bag[x]}</small></span>`, value: x })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Quel objet tu mises ?' });
    return it ? { k, it } : null;
  }
  const list = allMons().filter(m => save.team.length > 1 || !save.team.includes(m));
  if (!list.length) return say("Troqueuse Maëlle : Tu n'as que celui-là ? Alors je ne te le prends pas. Reviens quand tu en auras deux.");
  if (!(save.coins > 0)) await say('Troqueuse Maëlle : Et prends des pièces. Tu en trouveras dans les coffres de la tour, je ne fais pas crédit.');
  const i = await menu(list.map((m, i) => monOpt(m, i + 1)).concat({ label: 'Annuler', value: 0, cls: 'center' }), { title: 'Quel Écho tu mises ?' });
  return i ? { k, mon: list[i - 1] } : null;
}
async function duelAsk(o) {
  const k = await menu([{ label: 'Des pièces', value: 'coins' }, { label: 'Un objet', value: 'item' }, { label: 'Un Écho', value: 'mon' }, { label: 'Annuler', value: 0, cls: 'center' }], { title: `Mise contre ${o.name}` });
  if (!k) return; const st = await pickStake(k); if (!st) return;
  const did = Math.random().toString(36).slice(2, 9); (net.duels ||= {})[did] = { o, st };
  dm(o, 'duel', { did, st: pubStake(st), team: save.team.map(snapMon) });
  return say(`Défi envoyé à ${o.name}. Ta mise : ${stakeTxt(st)}. S'il accepte, le combat commence.`, 1600);
}
async function duelIn(d) {
  const o = { id: d.from, name: d.name }, st = d.d.st || {};
  if (save.map !== 'nuit' || inRun()) return dm(o, 'duelno', { did: d.d.did });
  const ok = await menu([{ html: `<span>Accepter<small>Sa mise : ${esc(stakeTxt(st))}. Tu mises la même chose de ton côté.</small></span>`, value: 1, cls: 'c-red center' }, { label: 'Refuser', value: 0, cls: 'center' }], { cols: 1, title: `${d.name} te défie à l'arène` });
  const mine = ok && await pickStake(st.k, st.k === 'coins' ? st : null);
  if (!mine) return dm(o, 'duelno', { did: d.d.did });
  (net.duelIn ||= {})[d.d.did] = { o, mine, theirs: st };
  dm(o, 'duelok', { did: d.d.did, st: pubStake(mine), team: save.team.map(snapMon) });
  return say(`Duel accepté. ${d.name} affronte ton équipe dans l'arène.`, 1500);
}
async function duelGo(d) {
  const du = net.duels?.[d.d.did]; if (!du) return; delete net.duels[d.d.did];
  const team = (d.d.team || []).map(cleanMon).filter(Boolean).slice(0, 6); if (!team.length) return;
  healAll(); await say(`Arène de Nocturne : ${save.name} contre ${d.name} ! Mises : ${stakeTxt(du.st)} contre ${stakeTxt(d.d.st)}.`);
  const r = await battle({ trainer: { name: d.name, team }, bg: 'night_forest' });
  await evolutions(); closeBattle(); healAll();
  if (r === 'win') { (net.duelWon ||= {})[d.d.did] = 1; dm(du.o, 'duelres', { did: d.d.did, win: 1 }); return say(`Victoire ! ${d.name} va te remettre : ${stakeTxt(d.d.st)}.`); }
  payStake(du.st); dm(du.o, 'duelres', { did: d.d.did, win: 0, st: pubStake(du.st) });
  return say(`Perdu. Tu donnes ${stakeTxt(du.st)} à ${d.name}.`);
}
const DUEL_DM = {
  duelno: d => { delete net.duels?.[d.d.did]; sysChat(`${d.name} a refusé ton défi.`); },
  duelres: async d => {
    const du = net.duelIn?.[d.d.did]; if (!du) return; delete net.duelIn[d.d.did];
    if (d.d.win) { payStake(du.mine); dm(du.o, 'duelpay', { did: d.d.did, st: pubStake(du.mine) }); return sysChat(`Duel perdu contre ${d.name}. Tu lui donnes ${stakeTxt(du.mine)}.`); }
    await gainStake(d.d.st || du.theirs); sysChat(`Duel gagné contre ${d.name} ! Tu reçois ${stakeTxt(d.d.st || du.theirs)}.`);
  },
  duelpay: async d => { if (!net.duelWon?.[d.d.did]) return; delete net.duelWon[d.d.did]; await gainStake(d.d.st); sysChat(`${d.name} te remet ta prise : ${stakeTxt(d.d.st)}.`); },
};
const _onDM = onDM;
onDM = d => DUEL_DM[d.t] ? DUEL_DM[d.t](d) : _onDM(d);
const _askDM = askDM;
askDM = async d => d.t === 'duel' ? duelIn(d) : d.t === 'duelok' ? duelGo(d) : _askDM(d);

Object.assign(BUILD_ACT, { runes: runesEvent, guide: async () => typeGuide(), garderobe: outfits, cafe, tailleur, arene });

// ---------- boucle : PNJ qui marchent, peur au Bois des Silences
function storyTick() {
  for (const n of NPCS[save?.map] || []) {
    if (n.wander && !lock && !msg && !curMenu && mode === 'world') {
      n.cd = (n.cd ?? rand(60, 200)) - 1;
      if (n.cd <= 0 && n.px === n.x * 16 && n.py === n.y * 16) {
        n.cd = rand(90, 260); const d = pick(Object.entries(DIRS)), x = n.x + d[1][0], y = n.y + d[1][1];
        if (walkable(x, y) && !(x === P.x && y === P.y) && !(x === P.tx && y === P.ty) && Math.abs(x - n.hx) + Math.abs(y - n.hy) < 6) { n.dir = d[0]; n.x = x; n.y = y; }
      }
    }
    if (n.wander) { n.hx ??= n.x; n.hy ??= n.y; n.px ??= n.x * 16; n.py ??= n.y * 16; const dx = n.x * 16 - n.px, dy = n.y * 16 - n.py; n.px += clamp(dx, -.7, .7); n.py += clamp(dy, -.7, .7); n.f = dx || dy ? [0, 1, 2, 1][Math.floor((n.px + n.py) / 8) % 4] : 1; }
  }
  if (DG && save?.map === 'donjon' && DG.fl === CFG.special.horreur && mode === 'world' && !lock) {
    if (tick % 1100 === 500 && Math.random() < .7) caption(pick(['Quelqu\'un a murmuré ton nom, sur ta gauche.', 'Ça marche derrière toi, et ça boite.', 'Tes Échos regardent tous derrière toi.', 'Tu vois de la buée quand tu respires.']), 2200);
    if (!CS.phantom && tick % 900 === 300) {
      const t = [[6, 0], [-6, 0], [0, 5], [0, -5], [5, 4], [-5, -4]].map(([a, b]) => [P.x + a, P.y + b]).find(([x, y]) => walkable(x, y));
      if (t) CS.phantom = { x: t[0], y: t[1], until: tick + 260 };
    }
    if (CS.phantom && (tick > CS.phantom.until || Math.abs(CS.phantom.x - P.x) + Math.abs(CS.phantom.y - P.y) < 4)) { CS.phantom = null; tone(880, .05, 'sine', .04); }
    if (Math.random() < .0009) { gresil(300); }
  } else CS.phantom = null;
}

// ---------- dessin par-dessus le monde
const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const NOTE = ['...XX', '...XX', '...X.', '...X.', '.XXX.', 'XXXX.', '.XX..'];
function pix(bm, x, y, s, col) { for (let r = 0; r < bm.length; r++) for (let c = 0; c < bm[r].length; c++) if (bm[r][c] === 'X') { g.fillStyle = '#0b0912'; g.fillRect(x + c * s - s / 2, y + r * s - s / 2, s * 2, s * 2); } for (let r = 0; r < bm.length; r++) for (let c = 0; c < bm[r].length; c++) if (bm[r][c] === 'X') { g.fillStyle = col; g.fillRect(x + c * s, y + r * s, s, s); } }
let PHSIL = null;
function storyDraw() {
  const T = 16 * Z, W = cv.width, H = cv.height, now = performance.now(), sx = x => Math.round(x * Z - cam.x), sy = y => Math.round(y * Z - cam.y);
  if (save.map === 'nuit') {
    g.fillStyle = 'rgba(12,14,48,.52)'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const [x, y] of LAMPS) glow(sx(x * 16 + 8), sy(y * 16 - 3), T * 2.4 * (1 + Math.sin(tick / 30 + x) * .03), 'rgba(255,180,90,.33)');
    for (const o of MAPS.nuit.objs) glow(sx(o.x * 16 + 40), sy((o.y + 4) * 16), T * 2.2, 'rgba(255,200,120,.22)');
    g.globalCompositeOperation = 'source-over';
    for (const [x, y] of LAMPS) { const X = sx(x * 16 + 7), Y = sy(y * 16 - 5); g.fillStyle = '#ffd27a'; g.fillRect(X - Z, Y, 4 * Z, 4 * Z); g.fillStyle = '#fff4c8'; g.fillRect(X, Y + Z, 2 * Z, 2 * Z); }
    const [px, py] = NUIT_PORTAL, k = (Math.sin(tick / 15) + 1) / 2, cx = sx(px * 16 + 8), cy = sy(py * 16 + 8), el = (r, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, r, r * .7, 0, 0, 7); g.fill(); };
    el(T * .62, `rgba(150,110,255,${.3 + k * .3})`); el(T * .46, '#2a1850'); el(T * (.12 + k * .22), '#b9a0ff');
  }
  if (CS.tint) { g.globalAlpha = CS.tint[1]; g.fillStyle = CS.tint[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (CS.stars) for (let i = 0; i < 70; i++) { const a = ((i * 7919) % 1000) / 1000, b = ((i * 104729) % 1000) / 1000 * .5, kk = (Math.sin(tick / 25 + i * 1.7) + 1) / 2; g.fillStyle = `rgba(255,250,230,${.2 + kk * .7})`; g.fillRect(a * W, b * H, Z * (i % 4 ? 1 : 2), Z * (i % 4 ? 1 : 2)); }
  if (CS.glow) { const t = (now - CS.glow.t0) / 1400, r = T * (1 + t * 3), x = sx(CS.glow.x * 16 + 8), y = sy(CS.glow.y * 16 + 8), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(220,200,255,${Math.max(0, .9 - t * .6)})`); gr.addColorStop(1, 'rgba(120,80,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  if (DG && save.map === 'donjon') {
    for (const o of DG.mobs) if (o.caged) { const [mx, my] = mobPos(o), X = sx(mx), Y = sy(my); g.fillStyle = '#3a3440'; g.fillRect(X - 2 * Z, Y - 6 * Z, T + 4 * Z, 2 * Z); g.fillRect(X - 2 * Z, Y + T - 2 * Z, T + 4 * Z, 2 * Z); for (let i = 0; i < 6; i++) g.fillRect(X - 2 * Z + i * (T + 2 * Z) / 5, Y - 6 * Z, Z, T + 6 * Z); g.fillStyle = '#8a8090'; for (let i = 0; i < 6; i++) g.fillRect(X - 2 * Z + i * (T + 2 * Z) / 5, Y - 6 * Z, Z * .5, T + 6 * Z); }
    if (CS.phantom) {
      if (!PHSIL && IMG['walk/miner']) { const im = IMG['walk/miner']; PHSIL = mkCanvas(im.width, im.height); const x = PHSIL.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#05030a'; x.fillRect(0, 0, im.width, im.height); IMG['walk/phantom'] = PHSIL; }
      g.globalAlpha = .55 + Math.sin(tick / 6) * .15; drawChar(g, 'phantom', 'down', 1, sx(CS.phantom.x * 16), sy(CS.phantom.y * 16) - T, Z); g.globalAlpha = 1;
    }
  }
  for (const m of CS.mons) { if (m.t < 1.25) m.t = Math.min(1.25, m.t + .09); if (!m.hide) drawMob(m, [], T); }
  for (const p of CS.props) { const im = itemImg(p.k); if (im.complete && im.width) g.drawImage(im, sx(p.x * 16), sy(p.y * 16 - (p.bob ? 3 + Math.sin(tick / 10) * 2 : 0)), 16 * Z, 16 * Z); }
  CS.emotes = CS.emotes.filter(e => now < e.until);
  for (const e of CS.emotes) {
    const w = e.who, [wx, wy] = w === P ? [P.x * 16 + (P.tx - P.x) * P.prog, P.y * 16 + (P.ty - P.y) * P.prog] : w.sp ? mobPos(w) : [w.px ?? w.x * 16, w.py ?? w.y * 16];
    const up = Math.min(1, (now - e.t0) / 250), X = sx(wx + 8), Y = sy(wy - (w.sp ? 30 : 22) - up * 4), s = Z;
    if (e.kind === 'heart') pix(HEART, X - 3.5 * s, Y, s, '#ff5a7a');
    else if (e.kind === 'note') pix(NOTE, X - 2.5 * s, Y, s, '#ffe070');
    else if (e.kind === '!') pix(['X', 'X', 'X', 'X', '.', 'X'], X - s / 2, Y, s * 1.4, '#e84838');
    else pix(['X.X.X'], X - 2.5 * s, Y + 4 * s, s * 1.2, '#ffffff');
  }
}

// ---------- rendu rapide : sol pré-dessiné par carte, minicarte en cache
const GM = 16;
function groundCache(m, wf) {
  const key = (curTheme()?.id || 0) + (m.inside ? 'i' : '');
  if (!m.gc || m.gc.key !== key) m.gc = { key, c: [] };
  if (!m.gc.c[wf]) {
    const W = (m.w + GM * 2) * 16, H = (m.h + GM * 2) * 16, c = mkCanvas(W, H), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    for (let ty = -GM; ty < m.h + GM; ty++) for (let tx = -GM; tx < m.w + GM; tx++) drawGround(x, m, m.rows[ty]?.[tx] || 'T', tx, ty, (tx + GM) * 16, (ty + GM) * 16, 1, wf);
    m.gc.c[wf] = c; if (!m.rows.some(r => r.includes('~'))) m.gc.c[1 - wf] = c;
  }
  return m.gc.c[wf];
}
function drawGroundFast(m, x0, y0, x1, y1, T, wf) {
  const c = groundCache(m, wf), ax = Math.max(x0, -GM), ay = Math.max(y0, -GM), bx = Math.min(x1, m.w + GM - 1), by = Math.min(y1, m.h + GM - 1);
  if (bx >= ax && by >= ay) g.drawImage(c, (ax + GM) * 16, (ay + GM) * 16, (bx - ax + 1) * 16, (by - ay + 1) * 16, ax * T - cam.x, ay * T - cam.y, (bx - ax + 1) * T, (by - ay + 1) * T);
  if (ax > x0 || ay > y0 || bx < x1 || by < y1) for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tx < ax || tx > bx || ty < ay || ty > by) drawGround(g, m, tileAt(tx, ty), tx, ty, tx * T - cam.x, ty * T - cam.y, Z, wf);
}

// ---------- objectif et chat repliable
function goalText() {
  if (!save?.team?.length) return '';
  const fl = save.flags || {};
  if (save.map === 'donjon' && DG) return 'Étage ' + (save.dun?.fl || DG.fl) + ' : trouve le portail';
  if (save.map === 'nuit') return 'Le portail mène à l\'étage 31';
  if (save.team.length + (save.box || []).length < 2 && !fl.lina) return 'Attrape un Écho dans les herbes de la Route 1 (au nord)';
  if (!fl.lina) return 'Bats la pêcheuse Lina sur la Route 1';
  if (!save.best) return 'Entre dans la Tour de Brume, au bout de la Route 1';
  return 'Dépasse ton record : étage ' + save.best;
}
setInterval(() => { document.body.classList.toggle('indun', save?.map === 'donjon'); const g = $('#goal .t'); if (!g) return; const t = goalText(); if (g.textContent !== t) { g.textContent = t; $('#goal').classList.toggle('hidden', !t); } }, 500);
(() => {
  const c = $('#chat'), b = c && c.querySelector('.ctog'); if (!b) return;
  // le chat se réduit seul après 5 s sans message, revient à chaque nouveau message ou à Entrée
  let timer = 0, pinned = false;
  const set = v => { c.classList.toggle('min', v); b.textContent = v ? 'Chat' : 'Réduire'; };
  const wake = () => { set(false); clearTimeout(timer); timer = setTimeout(() => { if (!pinned && !c.contains(document.activeElement)) set(true); }, 5000); };
  b.onclick = () => { pinned = c.classList.contains('min'); if (pinned) set(false); else set(true); };
  c.addEventListener('focusout', () => { if (!pinned) wake(); });
  new MutationObserver(() => wake()).observe(c.querySelector('.log'), { childList: true });
  set(true);
})();

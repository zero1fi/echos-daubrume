// Simulation des combats (outil de test, non chargé par le jeu). Elle joue avec le vrai moteur du jeu, sans attente ni affichage.
// Dans la console : await import('./sim.js') puis await simTable([10, 20, 30, 40, 50], 200)
const SIMP = { // niveau du meilleur Écho et des autres par rapport à l'étage, nombre d'Échos, sac, PV et PM à l'arrivée (sans farm, on arrive un peu usé)
  faible: { lead: -1, rest: -3, n: 5, hp: .75, bag: { super: 1 } },
  normale: { lead: 2, rest: 0, n: 6, hp: .75, bag: { super: 2, ether: 1 } },
  préparée: { lead: 3, rest: 1, n: 6, bag: { super: 4, ether: 1 } },
  forte: { lead: 4, rest: 3, n: 6, bag: { super: 5, mega: 2, plume: 2, ether: 2 }, bon: 5, run: { regen: 1, luck: 1 } },
};
async function simRun(fl, prof, runs, kind = 'boss', brute = 0) { // brute : il attaque toujours
  const p = SIMP[prof], keep = { save, say, fade, sfx, music, store, netSend, gainXp, chooseAction, pickMon, seen, mode, lock, warn: gainXp };
  const S = { win: 0, t: [], koW: [], ko: [], maxFree: 0, maxBig: 0, full: 0, dmg: 0 }; let cur = null;
  window.FAST = 1; say = async () => {}; fade = async f => { await f(); }; sfx = music = store = netSend = seen = () => {}; gainXp = async () => {};
  const _hit = hitDmg; hitDmg = (d, s, t) => { const r = _hit(d, s, t); return r; };
  const est = (a, d, k) => rawHit(a, d, k, a === B.me ? B.st.me.atk : B.st.foe.atk, a === B.me ? B.st.foe.def : B.st.me.def) * (a === B.me && MOVES[k][1] === B.weak ? FIGHT.weak : 1) * MOVES[k][3] / 100;
  const bestK = m => { const ok = m.moves.filter(k => MOVES[k][2] && mpCost(k) <= curMp(m)); return ok.sort((a, b) => est(m, B.foe, b) - est(m, B.foe, a))[0] || 'lutte'; };
  const val = m => Math.min(est(m, B.foe, bestK(m)), stat(B.foe, 'hp') * (MOVES[bestK(m)][1] === B.weak ? FIGHT.takeWeak : FIGHT.take)) * (.4 + m.hp / stat(m, 'hp')) / Math.max(.4, bestHit(B.foe, m) * (B.foe.kd || 1) / stat(m, 'hp') * 3);
  const bestI = skip => save.team.map((m, i) => [i, m.hp > 0 && i !== skip ? val(m) : -1]).sort((a, b) => b[1] - a[1])[0];
  pickMon = async () => bestI(-1)[0];
  let prevHp = null, lastSw = -9;
  chooseAction = async () => { // un joueur correct : il soigne, change d'Écho quand c'est annoncé, et tape fort sinon
    const me = B.me, mx = stat(me, 'hp'), T = B.turns || 0, pot = (stat(me, 'hp') > 90 ? ['mega', 'imperial', 'super'] : ['super', 'mega', 'imperial']).find(k => save.bag[k] > 0), danger = B.charged ? FIGHT.cap[B.charged] : 0;
    cur.t = T + 1; if (cur.t > 80) { for (const m of save.team) m.hp = 0; me.hp = 1; }
    const k = bestK(me);
    if (brute) return { kind: 'move', move: k };
    if (danger && me.hp / mx < danger && !B.healing) {
      if (pot && me.hp + ITEM_FX[pot].heal > mx * danger && Math.random() < .6) return { kind: 'item', it: pot, ti: B.mi };
      const i = save.team.findIndex((m, i) => i !== B.mi && m.hp > stat(m, 'hp') * danger); if (i >= 0 && Math.random() < .5) return { kind: 'switch', i };
    }
    if (me.hp / mx < .3 && pot && ITEM_FX[pot].heal > mx * .5 && Math.random() < .5) return { kind: 'item', it: pot, ti: B.mi };
    if (save.bag.plume > 0 && save.team.filter(m => m.hp <= 0).length > 1 && me.hp / mx > .5) return { kind: 'item', it: 'plume', ti: save.team.findIndex(m => m.hp <= 0) };
    if (k === 'lutte' || (save.bag.ether > 0 && curMp(me) < 6 && me.hp / mx > .5)) if (save.bag.ether > 0) return { kind: 'item', it: 'ether', ti: B.mi };
    const [bi, bv] = bestI(B.mi); if (T - lastSw > 5 && bv > val(me) * 3) { lastSw = T; return { kind: 'switch', i: bi }; }
    return { kind: 'move', move: k };
  };
  const _do = doMove; doMove = async (s, k) => {
    if (s !== 'foe') { const f = B.foe, h = f.hp, mx = stat(f, 'hp'), r = await _do(s, k); S.atk = (S.atk || 0) + 1; S.give = (S.give || 0) + (h - f.hp) / mx; return r; }
    const m = B.me, h = m.hp, mx = stat(m, 'hp'), big = B.big, r = await _do(s, k), d = (h - m.hp) / mx;
    if (big) S.maxBig = Math.max(S.maxBig, d); else S.maxFree = Math.max(S.maxFree, d); if (h === mx && m.hp <= 0) S.full++; cur.lost += d; return r;
  };
  try {
    save = { team: [], run: {} }; const L = lvlAt(fl), from = fl - (fl - 1) % 10, pool = THEMES.slice(Math.max(1, from - 8), fl).flatMap(t => t.pool);
    for (let r = 0; r < runs; r++) {
      const team = [...Array(p.n)].map((_, i) => { const l = clamp(L + (i ? p.rest : p.lead), 3, 100), m = mkMon(evoId(i ? pick(pool) : pick(STARTERS), l), l); if (p.bon) for (const k of ['hp', 'atk', 'def', 'spd']) boost(m, k, p.bon); if (p.hp) { m.hp = Math.ceil(stat(m, 'hp') * p.hp); m.mp = Math.ceil((20 + m.lvl / 4) * p.hp); } return m; });
      save = { name: 'sim', team, box: [], bag: { ...p.bag, ...(fl >= 30 && p.bag.mega ? { super: 2, mega: 4, imperial: 1 } : {}) }, flags: {}, story: {}, home: {}, dex: {}, run: { ...(p.run || {}) }, map: 'bourg', x: 6, y: 8 };
      const foe = elite(towerMon(kind === 'boss' ? THEMES[fl].boss : pick(THEMES[fl].pool), L + (kind === 'boss' ? TOWER.bossLvl : 0)), fl, kind === 'boss');
      cur = { t: 0, lost: 0 }; lastSw = -9; if (kind === 'guard') CURMOB = { gate: 1 };
      const res = await battle({ wild: foe, boss: kind === 'boss', noRun: true, floor: fl, bg: 'cave' }); CURMOB = null;
      const ko = team.filter(m => m.hp <= 0).length; S.t.push(cur.t); S.ko.push(ko); S.dmg += cur.lost; if (res === 'win') { S.win++; S.koW.push(ko); }
      if (r % 10 === 9) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    }
  } finally { hitDmg = _hit; doMove = _do; ({ save, say, fade, sfx, music, store, netSend, gainXp, chooseAction, pickMon, seen } = keep); window.FAST = 0; $('#battle').classList.add('hidden'); B = null; mode = keep.mode; }
  const av = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null;
  return { fl, kind, prof, victoire: Math.round(S.win / runs * 100), tours: av(S.t), koVictoire: av(S.koW), ko: av(S.ko), coupMax: Math.round(S.maxFree * 100), annonceMax: Math.round(S.maxBig * 100), oneShot: S.full, attaques: +(S.atk / runs).toFixed(1), donne: +(S.give / S.atk * 100).toFixed(1), perte: +(S.dmg / runs).toFixed(2) };
}
async function simTable(fls = [10, 20, 30, 40, 50], runs = 200, kind = 'boss') { const out = []; for (const fl of fls) for (const p of Object.keys(SIMP)) out.push(await simRun(fl, p, runs, kind)); return out; }
// règle T pour viser ~13 tours et X pour ~50 % de victoires avec l'équipe normale
async function simTune(fl, runs = 100, steps = 7) {
  const c = FIGHT.boss[fl];
  for (let i = 0; i < steps; i++) { const r = await simRun(fl, 'normale', runs), s = 1 / (1 + i * .3); c[0] *= clamp(15 / r.tours, .6, 1.6) ** (s); c[1] *= Math.exp((r.victoire - 50) / 100 * 1.1 * s); c[1] = clamp(c[1], .08, 1.6); }
  return [fl, +c[0].toFixed(1), +c[1].toFixed(2)];
}
Object.assign(window, { simRun, simTable, simTune, SIMP });

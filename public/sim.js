// Simulation des gardiens (outil de test, non chargé par le jeu). Usage dans la console : simBosses(200)
function simBoss(fl, lvlGap = 3, pots = 4, runs = 200) {
  const w = worldOf(fl), bossId = THEMES[fl].boss, pool = THEMES.slice(fl - 9, fl).flatMap(t => t.pool), L = TOWER.lvl(fl) + lvlGap;
  const best = (A, D) => { let b = null, bv = 0; for (const k of A.moves) { const m = MOVES[k]; if (!m[2]) continue; const v = m[2] * eff(m[1], SP[D.id].types) * (SP[A.id].types.includes(m[1]) ? 1.5 : 1) * (m[3] || 100) / 100; if (v > bv) { bv = v; b = m; } } return b || ['', 'normal', 40, 100]; };
  const hit = (A, D, as, ds, m) => { const atk = stat(A, 'atk') * sm(as), def = stat(D, 'def') * sm(ds); let d = ((2 * A.lvl / 5 + 2) * m[2] * atk / def) / 50 + 2; if (SP[A.id].types.includes(m[1])) d *= 1.5; return Math.max(1, Math.floor(d * eff(m[1], SP[D.id].types) * (.85 + Math.random() * .15))); };
  let wins = 0, turnsT = 0, koT = 0, maxHitMe = 0, maxHitBoss = 0;
  for (let r = 0; r < runs; r++) {
    const team = [...Array(6)].map(() => mkMon(pick(pool), L)); let pot = pots, i = 0, ko = 0, t = 0;
    const boss = elite(towerMon(bossId, TOWER.lvl(fl) + TOWER.bossLvl), fl, true), mx = stat(boss, 'hp'); let st = { me: 0, foe: 0, fdef: 0 }, healAt = 0, healHp = 0, ph = {};
    while (boss.hp > 0 && i < 6 && t < 60) {
      t++; const me = team[i], startHp = boss.hp;
      if (me.hp < stat(me, 'hp') * .3 && pot > 0) { pot--; me.hp = Math.min(stat(me, 'hp'), me.hp + 60); }
      else { let d = hit(me, boss, 0, st.fdef, best(me, boss)); d = Math.min(d, Math.floor(mx * TOWER.bossTake)); maxHitBoss = Math.max(maxHitBoss, d / mx); boss.hp -= d; }
      if (boss.hp <= 0) break;
      const big = t % TOWER.bossCharge.every === 0, m = best(boss, me);
      let d = hit(boss, me, st.foe + (big ? TOWER.bossCharge.atk : 0), 0, m); d = Math.max(1, Math.floor(Math.min(d * (w.boss.dmg || w.dmg), (big ? TOWER.bigCap : TOWER.hitCap) * stat(me, 'hp')))); maxHitMe = Math.max(maxHitMe, d / stat(me, 'hp'));
      me.hp -= d; if (me.hp <= 0) { ko++; i++; }
      const p = boss.hp / mx;
      if (healAt && t >= healAt) { healAt = 0; if (boss.hp >= healHp - mx * .1) boss.hp = Math.min(mx, boss.hp + mx * TOWER.bossHeal); }
      if (p < .75 && !ph[75]) { ph[75] = 1; st.fdef += 1; }
      if (p < .5 && !ph[50]) { ph[50] = 1; st.fdef += 2; st.foe -= 1; }
      if (p < .25 && !ph[25]) { ph[25] = 1; healAt = t + 1; healHp = boss.hp; }
    }
    if (boss.hp <= 0) wins++; turnsT += t; koT += ko;
  }
  return { fl, boss: bossId, lvl: TOWER.lvl(fl) + TOWER.bossLvl, team: L, tours: +(turnsT / runs).toFixed(1), ko: +(koT / runs).toFixed(2), victoire: Math.round(wins / runs * 100) + ' %', maxCoupRecu: Math.round(maxHitMe * 100) + ' %', maxCoupDonne: Math.round(maxHitBoss * 100) + ' %' };
}
function simBosses(runs = 200, gap = 3) { save ||= { team: [], bag: {}, flags: {}, story: {} }; return WORLDS.map(w => simBoss(w.boss.fl, gap, 4, runs)); }
function tune(runs = 120) {
  const out = [];
  for (const w of WORLDS) {
    const fl = w.boss.fl;
    for (let it = 0; it < 3; it++) {
      let lo = .6, hi = 4; for (let k = 0; k < 7; k++) { CFG.bossHp[fl] = w.boss.hp = (lo + hi) / 2; const r = simBoss(fl, 3, 4, runs); if (r.tours > 10) hi = w.boss.hp; else lo = w.boss.hp; }
      lo = .1; hi = 3.5; for (let k = 0; k < 7; k++) { w.boss.dmg = (lo + hi) / 2; const r = simBoss(fl, 3, 4, runs); if (r.ko > 2) hi = w.boss.dmg; else lo = w.boss.dmg; }
    }
    out.push([fl, +w.boss.hp.toFixed(2), +w.boss.dmg.toFixed(2)]);
  }
  return out;
}

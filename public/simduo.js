// Simulation du gardien à deux (outil de test, non chargé par le jeu). Mêmes règles que le serveur : duo.js.
// Dans la console : await import('./duo.js') en <script>, puis import('./sim.js'), import('./simduo.js'), puis simDuoTable([10, 20, 30, 40, 50], 400)
const { R } = DUO;
function duoEquipe(fl, prof) { // mêmes équipes et mêmes sacs que sim.js, pour comparer solo et duo
  const p = SIMP[prof], L = lvlAt(fl), from = fl - (fl - 1) % 10, pool = THEMES.slice(Math.max(1, from - 8), fl).flatMap(t => t.pool);
  const team = [...Array(p.n)].map((_, i) => { const l = clamp(L + (i ? p.rest : p.lead), 3, 100), m = mkMon(evoId(i ? pick(pool) : pick(STARTERS), l), l); if (p.bon) for (const k of ['hp', 'atk', 'def', 'spd']) boost(m, k, p.bon); if (p.hp) { m.hp = Math.ceil(stat(m, 'hp') * p.hp); m.mp = Math.ceil((20 + m.lvl / 4) * p.hp); } return m; });
  return { name: 'sim', team, box: [], bag: { ...p.bag, ...(fl >= 30 && p.bag.mega ? { super: 2, mega: 4, imperial: 1 } : {}) }, flags: {}, story: {}, home: {}, dex: {}, run: { ...(p.run || {}) }, map: 'bourg', x: 6, y: 8 };
}
function duoCerveau(S, j, seul) { // un joueur correct : il lit les annonces, soigne, change d'Écho et aide l'allié
  const p = S.p[j], o = S.p[1 - j], m = DUO.actif(p), b = S.boss, an = S.annonce, vise = an && (an.k === 'zone' || an.j === j), dg = vise ? R.plafond[an.k === 'zone' ? 'zone' : 'marque'] : 0;
  const bestK = x => { const a0 = p.act, i = p.team.indexOf(x); p.act = i; const l = DUO.coups(x).filter(k => MOVES[k][2]).sort((a, c) => DUO.degats(S, j, c) * MOVES[c][3] - DUO.degats(S, j, a) * MOVES[a][3]), v = l.length ? DUO.degats(S, j, l[0]) * MOVES[l[0]][3] / 100 : 0; p.act = a0; return [l[0], v]; };
  const note = i => { const x = p.team[i]; if (x.hp <= 0) return -1; return bestK(x)[1] * (.4 + x.hp / x.max) / Math.max(.4, bestHit(b, x) * p.kd * S.dur / x.max * 3); }, top = sauf => p.team.map((_, i) => [i, i === sauf ? -1 : note(i)]).sort((a, c) => c[1] - a[1])[0];
  if (m.hp <= 0) return { k: 'change', i: top(-1)[0] };
  const pot = (x) => p.obj >= R.objets ? null : (x.max > 90 ? ['mega', 'imperial', 'super', 'potion'] : ['super', 'mega', 'imperial', 'potion']).find(k => p.bag[k] > 0 && DUO.SOIN[k].pv > x.max * .3), [k, v] = bestK(m);
  if (vise && m.hp / m.max <= dg + .02 && !S.soin) { const q = pot(m); if (Math.random() < .55) return { k: 'garde', qui: 'soi' }; if (q && m.hp + DUO.SOIN[q].pv > m.max * dg && Math.random() < .6) return { k: 'objet', it: q, q: j, i: p.act }; const i = p.team.findIndex((x, i) => i !== p.act && x.hp > x.max * dg); if (i >= 0) return { k: 'change', i }; }
  if (an?.k === 'marque' && an.j !== j && !seul && DUO.enJeu(o) && m.hp / m.max > .6 && DUO.actif(o).hp / DUO.actif(o).max < .75 && Math.random() < .5) return { k: 'garde', qui: 'allie' };
  if (p.obj < R.objets && p.bag.plume > 0 && m.hp / m.max > .5) { const i = p.team.findIndex(x => x.hp <= 0); if (i >= 0 && p.team.filter(x => x.hp <= 0).length > 1) return { k: 'objet', it: 'plume', q: j, i }; if (!seul && !o.parti && !DUO.debout(o)) return { k: 'objet', it: 'plume', q: 1 - j, i: 0 }; }
  if (m.hp / m.max < .3 && !S.soin && Math.random() < .5) { const q = pot(m); if (q) return { k: 'objet', it: q, q: j, i: p.act }; }
  if (!seul && DUO.enJeu(o)) { const x = DUO.actif(o), q = pot(x); if (x.hp / x.max < .25 && q && m.hp / m.max > .6 && Math.random() < .25) return { k: 'objet', it: q, q: 1 - j, i: o.act }; }
  if (p.obj < R.objets && p.bag.ether > 0 && m.mp < 6 && m.hp / m.max > .5) return { k: 'objet', it: 'ether', q: j, i: p.act };
  const [i, n] = top(p.act); if (n > note(p.act) * 3 && S.tour - (p.chg || -9) > 5) { p.chg = S.tour; return { k: 'change', i }; }
  return k ? { k: 'coup', mv: k } : { k: 'garde', qui: 'soi' };
}
async function simDuo(fl, prof, runs = 300, prof2 = prof) {
  const garde = save, T = { v: 0, t: [], ko: [], koV: [], un: 0, plein: 0, part: [], obj: 0 };
  try {
    for (let r = 0; r < runs; r++) {
      const js = [prof, prof2].map((q, i) => { save = duoEquipe(fl, q); const f = elite(towerMon(THEMES[fl].boss, lvlAt(fl) + TOWER.bossLvl), fl, true); adapt(f, fl, 'boss'); return { id: 'j' + i, name: 'J' + (i + 1), kd: f.kd, pvSolo: stat(f, 'hp'), bag: { ...save.bag }, f, team: save.team.map(m => ({ id: m.id, lvl: m.lvl, bon: m.bon, moves: m.moves, hp: m.hp, max: stat(m, 'hp'), mp: curMp(m), mpm: maxMp(m) })) }; });
      const S = DUO.cree(fl, js[0].f, js); let n = 0; while (!S.fin && n++ < 900) { const av = S.p.map(p => DUO.actif(p)).map(m => [m, m.hp, m.max]), c = duoCerveau(S, S.qui, S.p.length < 2); if (c.k === 'objet') T.obj++; const e = DUO.joue(S, S.qui, c) || DUO.auto(S); for (const x of e) if (x.t === 'ko' && av[x.j][0].hp <= 0 && av[x.j][1] === av[x.j][2]) T.un++; }
      const ko = S.p.reduce((s, p) => s + p.team.filter(m => m.hp <= 0).length, 0); T.t.push(S.tour); T.ko.push(ko); if (S.fin === 'win') { T.v++; T.koV.push(ko); T.part.push(Math.max(...S.p.map(p => p.deg)) / S.p.reduce((s, p) => s + p.deg, 0)); }
      if (r % 25 === 24) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    }
  } finally { save = garde; }
  const av = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null;
  return { fl, prof: prof === prof2 ? prof : prof + ' + ' + prof2, victoire: Math.round(T.v / runs * 100), tours: av(T.t), ko: av(T.ko), koVictoire: av(T.koV), koDepuisPlein: T.un, objets: +(T.obj / runs).toFixed(1), partDuMeilleur: T.part.length ? Math.round(av(T.part.map(x => x * 100))) : null };
}
async function simDuoTable(fls = [10, 20, 30, 40, 50], runs = 400) { const out = []; for (const fl of fls) for (const p of Object.keys(SIMP)) out.push(await simDuo(fl, p, runs)); return out; }
// règle les PV pour la durée visée, la force pour le taux de victoire visé avec deux équipes préparées
async function simDuoTune(fl, { tours = 15, cible = 50, runs = 400, pas = 9, prof = 'préparée' } = {}) {
  const c = R.force[fl]; for (let i = 0; i < pas; i++) { const r = await simDuo(fl, prof, runs), s = 1 / (1 + i * .25); c[0] = clamp(c[0] * clamp(tours / r.tours, .7, 1.4) ** s, 1.6, 4); c[1] = clamp(c[1] * Math.exp((r.victoire - cible) / 100 * .9 * s), .3, 4); } c[0] = +c[0].toFixed(2); c[1] = +c[1].toFixed(2); return [fl, ...c];
}
Object.assign(window, { simDuo, simDuoTable, simDuoTune });

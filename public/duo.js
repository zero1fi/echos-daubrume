// Échos d'Aubrume : moteur du combat de gardien à deux. Aucun affichage, aucun réseau ici :
// le serveur l'exécute pendant une vraie partie, simduo.js l'exécute pour l'équilibrage. Règles identiques des deux côtés.
// Ordre fixe : joueur 1, joueur 2, gardien, puis on recommence.
const DUO = (() => {
  // ---------- réglages
  const R = {
    // par étage : [PV du gardien par rapport au même gardien en solo, force de ses coups]. Les coups ont la force du solo ; les PV sont réglés avec simduo.js pour gagner aussi souvent à deux que tout seul (équipe normale : une fois sur deux)
    force: { 10: [2.82, 1], 20: [2.62, 1], 30: [3.01, 1], 40: [3.11, 1], 50: [2.81, 1], 60: [3.01, 1], 70: [2.67, 1], 80: [2.87, 1], 90: [2.79, 1], 100: [2.62, 1] },
    prend: .14, prendFissure: .19, min: .015, fissure: 1.6, // part des PV « solo » qu'un coup peut enlever, comme en solo
    plafond: { coup: .45, second: [.36, .42, .45, .45], zone: .55, marque: .75 }, // part des PV max d'un Écho, jamais plus
    puissance: { coup: 1, second: [.8, .9, 1, 1], zone: 1.35, marque: 2 },
    garde: .5, couvre: .5,        // se protéger : moitié des dégâts ; couvrir : on prend la moitié du coup destiné à l'allié
    rythme: 3,                    // un gros coup annoncé tous les 3 tours
    soin: .12, coupe: .1,         // soin du gardien sous 25 %, annulé si vous enlevez 10 % à vous deux dans le tour
    objets: 3,                    // par joueur et par combat : sans ça, deux sacs pleins rendent le gardien facile
    pm: 2, pmGarde: 5, max: 60,   // PM rendus par tour ; au-delà de 60 tours, le gardien frappe de plus en plus fort
  };
  const SOIN = { potion: { pv: 20 }, super: { pv: 60 }, mega: { pv: 150 }, imperial: { pv: 9999 }, plume: { releve: 1 }, elixir: { equipe: 'pv' }, ether: { pm: 15 }, grand_ether: { pm: 999 }, the_brume: { equipe: 'pm' } };
  const borne = (v, a, b) => Math.max(a, Math.min(b, v)), cran = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
  const cout = k => k === 'lutte' ? 0 : MOVES[k][2] ? Math.max(0, Math.round((MOVES[k][2] - 40) / 4)) : 4;
  const brut = (A, D, k, a = 0, d = 0) => { const [, t, p] = MOVES[k]; return (((2 * A.lvl / 5 + 2) * p * stat(A, 'atk') * cran(a) / (stat(D, 'def') * cran(d))) / 50 + 2) * (SP[A.id].types.includes(t) ? 1.5 : 1) * eff(t, SP[D.id].types); };
  const actif = p => p.team[p.act], debout = p => !p.parti && p.team.some(m => m.hp > 0), enJeu = p => !p.parti && actif(p).hp > 0;
  const reglage = fl => R.force[fl] || R.force[10];

  // boss : { id, lvl, moves, bon } ; chaque joueur apporte kd (force des coups contre lui) et pvSolo (PV du même gardien s'il était seul)
  function cree(fl, boss, joueurs) {
    const [mul, dur] = reglage(fl), solo = joueurs.reduce((s, j) => s + j.pvSolo, 0) / joueurs.length, max = Math.round(solo * mul);
    return { fl, mul, dur, tour: 1, qui: 0, boss: { id: boss.id, lvl: boss.lvl, moves: boss.moves, bon: { ...boss.bon }, max, hp: max, st: { atk: 0, def: 0 } }, annonce: null, fissure: '', ph: 0, soin: 0, pris: 0, cible: [0, 0], fin: null,
      p: joueurs.map(j => ({ id: j.id, name: j.name, skin: j.skin, kd: j.kd, act: Math.max(0, j.team.findIndex(m => m.hp > 0)), team: j.team, bag: j.bag, st: { atk: 0, def: 0 }, garde: '', parti: 0, obj: 0, deg: 0, soins: 0, recu: 0, releves: 0 })) };
  }
  const coups = m => m.moves.filter(k => MOVES[k] && cout(k) <= m.mp);

  // ce qu'un joueur enlèverait au gardien, avant hasard
  function degats(S, i, k) {
    const b = S.boss, m = actif(S.p[i]), un = b.max / S.mul, w = MOVES[k][1] === S.fissure;
    return borne(brut(m, b, k, S.p[i].st.atk, b.st.def) * (w ? R.fissure : 1), un * R.min, un * (w ? R.prendFissure : R.prend));
  }
  const val = (t, S) => Array.isArray(t) ? t[S.ph] : t; // le second coup grandit à chaque palier
  function frappeBoss(S, j, k, genre, ev, part = 1) {
    const p = S.p[j], m = actif(p), b = S.boss; if (p.parti || m.hp <= 0) return;
    const rage = S.tour > R.max ? 1 + (S.tour - R.max) * .15 : 1, crit = genre === 'coup' && Math.random() < 1 / 16;
    let d = brut(b, m, k, b.st.atk, p.st.def) * p.kd * S.dur * val(R.puissance[genre], S) * rage * (crit ? 1.4 : 1) * (.85 + Math.random() * .15) * part;
    d = Math.min(d, val(R.plafond[genre], S) * m.max * part); if (p.garde === 'soi') d *= R.garde;
    d = Math.max(1, Math.floor(d)); const av = m.hp; m.hp = Math.max(0, m.hp - d); p.recu += av - m.hp;
    ev.push({ t: 'recu', j, d: av - m.hp, hp: m.hp, e: eff(MOVES[k][1], SP[m.id].types), ty: MOVES[k][1], crit, garde: p.garde === 'soi' ? 1 : 0 });
    if (!m.hp) { ev.push({ t: 'ko', j }); p.st = { atk: 0, def: 0 }; }
  }
  const meilleur = (S, j) => { const b = S.boss, m = actif(S.p[j]), l = b.moves.filter(k => MOVES[k][2]); if (!l.length) return 'lutte'; return l.sort((x, y) => brut(b, m, y) * MOVES[y][3] - brut(b, m, x) * MOVES[x][3])[0]; };

  // qui viser : celui qu'on peut faire tomber, celui qui fait le plus mal, mais jamais trois fois de suite le même
  function viser(S) {
    const l = S.p.map((p, j) => j).filter(j => enJeu(S.p[j])); if (l.length < 2) return l[0] ?? -1;
    const tot = S.p.reduce((s, p) => s + p.deg, 1), [der, n] = S.cible, note = j => {
      const m = actif(S.p[j]), d = Math.min(m.max * R.plafond.coup, brut(S.boss, m, meilleur(S, j)) * S.p[j].kd * S.dur);
      return Math.min(1, d / m.hp) + (d * .9 >= m.hp ? .35 : 0) + .25 * S.p[j].deg / tot - (S.p[j].garde === 'soi' ? .25 : 0) - (der === j ? n * .4 : 0);
    };
    l.sort((a, b) => note(b) - note(a)); const j = der === l[0] && n >= 2 ? l[1] : Math.random() < .85 ? l[0] : l[1];
    S.cible = [j, der === j ? n + 1 : 1]; return j;
  }

  function coupSimple(S, j, genre, ev) {
    if (j < 0 || !enJeu(S.p[j])) return;
    const k = meilleur(S, j), o = 1 - j, cv = S.p[o] && S.p[o].garde === 'allie' && enJeu(S.p[o]);
    ev.push({ t: 'boss', k, j, genre }); if (genre !== 'marque' && Math.random() * 100 >= MOVES[k][3]) return ev.push({ t: 'rate' });
    if (cv) { ev.push({ t: 'couvre', j: o, a: j }); frappeBoss(S, o, k, genre, ev, R.couvre); }
    frappeBoss(S, j, k, genre, ev, cv ? 1 - R.couvre : 1);
  }

  function tourBoss(S, ev) {
    const b = S.boss, n = SP[b.id].name, r = () => b.hp / b.max; ev.push({ t: 'tourboss' });
    if (S.soin) {
      S.soin = 0; if (S.pris >= b.max * R.coupe) ev.push({ t: 'soinrate' });
      else { const h = Math.min(b.max - b.hp, Math.round(b.max * R.soin)); b.hp += h; ev.push({ t: 'soin', h, hp: b.hp }); }
    }
    const a = S.annonce; S.annonce = null;
    if (a && a.k === 'zone') { const k = meilleur(S, S.p.findIndex(enJeu)); ev.push({ t: 'boss', k, genre: 'zone' }); for (const j of [0, 1]) if (S.p[j] && enJeu(S.p[j])) frappeBoss(S, j, k, 'zone', ev); }
    else if (a) coupSimple(S, enJeu(S.p[a.j]) ? a.j : S.p.findIndex(enJeu), 'marque', ev);
    else {
      const j = viser(S); coupSimple(S, j, 'coup', ev);
      const o = S.p.findIndex((p, i) => i !== j && enJeu(p)); if (o >= 0) { ev.push({ t: 'second' }); coupSimple(S, o, 'second', ev); } // il répond à chacun, plus fort à chaque palier
    }
    if (!S.p.some(debout)) { S.fin = 'lose'; return ev.push({ t: 'fin', r: 'lose' }); }
    // paliers, toujours annoncés
    if (S.ph < 1 && r() < .75) {
      S.ph = 1; b.st.def = 1; const t = [...new Set(S.p.filter(debout).flatMap(p => p.team.filter(m => m.hp > 0).flatMap(m => m.moves)).filter(k => MOVES[k] && MOVES[k][2]).map(k => MOVES[k][1]))], bas = t.filter(x => eff(x, SP[b.id].types) <= 1), l = bas.length ? bas : t;
      S.fissure = l[Math.floor(Math.random() * l.length)] || 'normal'; ev.push({ t: 'palier', n: 1, ty: S.fissure });
    } else if (S.ph < 2 && r() < .5) { S.ph = 2; b.st.def = 0; S.annonce = { k: 'zone' }; ev.push({ t: 'palier', n: 2 }); }
    else if (S.ph < 3 && r() < .25) { S.ph = 3; S.soin = 1; ev.push({ t: 'palier', n: 3 }); }
    else if (!S.annonce && S.tour % R.rythme === 0) {
      const l = S.p.map((p, j) => j).filter(j => debout(S.p[j])), seul = l.length < 2; S.alt = !S.alt;
      S.annonce = S.alt && !seul ? { k: 'zone' } : { k: 'marque', j: l.sort((x, y) => S.p[y].deg - S.p[x].deg)[0] }; ev.push({ t: 'annonce', ...S.annonce });
    }
    for (const p of S.p) { const m = actif(p); if (m.hp > 0) m.mp = Math.min(m.mpm, m.mp + R.pm); p.garde = ''; }
    S.pris = 0; S.tour++; S.qui = 0; if (!debout(S.p[0])) S.qui = 1; ev.push({ t: 'tour', n: S.tour });
  }
  // au joueur suivant, ou au gardien
  function suite(S, ev) {
    if (S.boss.hp <= 0) { S.fin = 'win'; return ev.push({ t: 'fin', r: 'win' }); }
    S.qui++; while (S.qui < S.p.length && !debout(S.p[S.qui])) S.qui++;
    if (S.qui >= S.p.length) tourBoss(S, ev);
  }

  // action d'un joueur : { k: 'coup', mv } { k: 'change', i } { k: 'objet', it, q, i } { k: 'garde', qui: 'soi' | 'allie' }. Renvoie les événements, ou null si l'action est refusée
  function joue(S, j, a) {
    if (S.fin || S.qui !== j) return null; const p = S.p[j], m = actif(p), ev = [];
    if (a.k === 'change') {
      const x = p.team[a.i]; if (!x || x.hp <= 0 || a.i === p.act) return null; const libre = m.hp <= 0;
      p.act = a.i; p.st = { atk: 0, def: 0 }; ev.push({ t: 'change', j, i: a.i, libre: libre ? 1 : 0 }); if (!libre) suite(S, ev); return ev; // remplacer un Écho K.O. ne coûte pas le tour
    }
    if (a.k === 'objet') {
      const f = SOIN[a.it], c = S.p[a.q]; if (!f || p.obj >= R.objets || !(p.bag[a.it] > 0) || !c || c.parti) return null;
      const x = c.team[a.i]; let h = 0;
      if (f.equipe) { for (const y of c.team) if (f.equipe === 'pv') { h += y.max - y.hp; if (y.hp <= 0) p.releves++; y.hp = y.max; y.mp = y.mpm; } else if (y.hp > 0) y.mp = Math.min(y.mpm, y.mp + 10); }
      else if (!x) return null;
      else if (f.releve) { if (x.hp > 0) return null; x.hp = Math.floor(x.max / 2); h = x.hp; p.releves++; }
      else if (f.pv) { if (x.hp <= 0 || x.hp >= x.max) return null; h = Math.min(f.pv, x.max - x.hp); x.hp += h; }
      else { if (x.hp <= 0 || x.mp >= x.mpm) return null; x.mp = Math.min(x.mpm, x.mp + f.pm); }
      p.bag[a.it]--; p.obj++; p.soins += h; ev.push({ t: 'objet', j, it: a.it, q: a.q, i: f.equipe ? -1 : a.i, h }); if (m.hp > 0) suite(S, ev); else if (a.q !== j || actif(p).hp <= 0) suite(S, ev); return ev;
    }
    if (m.hp <= 0) return null;
    if (a.k === 'garde') { p.garde = a.qui === 'allie' && S.p[1 - j] && enJeu(S.p[1 - j]) ? 'allie' : 'soi'; m.mp = Math.min(m.mpm, m.mp + R.pmGarde); ev.push({ t: 'garde', j, qui: p.garde }); suite(S, ev); return ev; }
    if (a.k !== 'coup') return null;
    const ok = coups(m), k = a.mv === 'lutte' && !ok.length ? 'lutte' : a.mv; if (k !== 'lutte' && !ok.includes(k)) return null;
    if (m.dis && S.tour - (p.disT ?? -9) >= 4 && Math.random() < .12) { p.disT = S.tour; ev.push({ t: 'desobeit', j }); suite(S, ev); return ev; }
    const b = S.boss, mv = MOVES[k]; m.mp = Math.max(0, m.mp - cout(k)); ev.push({ t: 'coup', j, k });
    if (Math.random() * 100 >= mv[3]) ev.push({ t: 'rate', j });
    else if (mv[4]) {
      const moi = mv[4].startsWith('me'), st = mv[4].slice(-3), T = moi ? p : b, d = mv[4].includes('+') ? 1 : -1, lim = moi ? 3 : 2;
      T.st[st] = borne(T.st[st] + d, -lim, lim); ev.push({ t: 'effet', j, moi: moi ? 1 : 0, st, up: d > 0 ? 1 : 0 });
    } else {
      const crit = Math.random() < 1 / 16, un = b.max / S.mul; let d = Math.min(degats(S, j, k) * (crit ? 1.5 : 1) * (.85 + Math.random() * .15), un * (mv[1] === S.fissure ? R.prendFissure : R.prend)); d = Math.max(1, Math.floor(d));
      const av = b.hp; b.hp = Math.max(0, b.hp - d); p.deg += av - b.hp; S.pris += av - b.hp;
      ev.push({ t: 'touche', j, d: av - b.hp, hp: b.hp, e: eff(mv[1], SP[b.id].types), ty: mv[1], crit, fissure: mv[1] === S.fissure ? 1 : 0 });
    }
    suite(S, ev); return ev;
  }
  // temps écoulé : le jeu joue pour lui, sans objet
  function auto(S) {
    const j = S.qui, p = S.p[j], ev = [{ t: 'auto', j }]; if (S.fin || !p) return [];
    if (actif(p).hp <= 0) ev.push(...joue(S, j, { k: 'change', i: p.team.findIndex(m => m.hp > 0) }));
    const m = actif(p), l = coups(m).filter(k => MOVES[k][2]).sort((a, b) => degats(S, j, b) - degats(S, j, a)); ev.push(...(joue(S, j, l.length ? { k: 'coup', mv: l[0] } : { k: 'garde', qui: 'soi' }) || [])); return ev;
  }
  // un joueur s'en va : le gardien perd la part de PV prévue pour lui, le combat continue à un contre un
  function part(S, j) {
    const p = S.p[j], ev = [{ t: 'part', j }]; if (p.parti || S.fin) return []; p.parti = 1; const b = S.boss, k = 1 / S.mul; b.max = Math.max(1, Math.round(b.max * k)); b.hp = Math.max(1, Math.round(b.hp * k)); S.mul = 1; S.pris *= k; S.dur = 1;
    if (S.annonce && S.annonce.k === 'marque') S.annonce.j = 1 - j;
    if (!S.p.some(debout)) { S.fin = 'lose'; ev.push({ t: 'fin', r: 'lose' }); } else if (S.qui === j) suite(S, ev); return ev;
  }
  return { R, SOIN, cree, joue, auto, part, degats, cout, coups, actif, debout, enJeu, brut };
})();

// Contrôle des histoires et simulation de la durée du jeu (outil de test, non chargé par le jeu).
// Dans la console : await import('./simquetes.js') puis qLint(), await qPlay('premier'), await simDuree()
const errs = [];
// ---------- 1. contrôle du texte : personnes, choix, objets, Échos, et un élément unique sur chaque étage
function qLint() {
  const out = [], say1 = (...a) => out.push(a.join(' '));
  const blocs = ARCS.flatMap(a => a.etapes.flatMap((s, i) => [[a.id, a, s.t, `${a.id} ${i + 1}`, s], ...(s.ap ? [[a.id, a, s.ap, a.id + ' ap', s]] : [])])).concat(Object.entries(SECRETS).flatMap(([id, s]) => s.choses.map(c => [id, {}, c[4], 'secret ' + id, {}])));
  const keys = {}; for (const [id, , t] of blocs) for (const l of qLines(t)) if (l[0] === '=') (keys[id] ||= new Set()).add(l.slice(1).split('|')[0].trim());
  for (const [id, a, t, w, st] of blocs) {
    const vus = new Set([a.who, '???', 'Sacha, déjà loin', ...(st.gens || []).map(g => g[0]), ...Object.keys(FACES)]);
    for (const l of qLines(t)) {
      if (l[0] === '[') { for (const c of l.slice(1, -1).split('&')) { if (!c) continue; let k = c.replace('!', ''), who = id; if (k.includes(':')) [who, k] = k.split(':'); for (const x of k.split('/')) if (!['gagne', 'perdu', 'juste', 'faux'].includes(x) && !keys[who]?.has(x)) say1(w, 'choix inconnu', l); } continue; }
      if (l[0] === '!') { const [k, x] = l.slice(1).split(' '); if (!QCMD[k]) say1(w, 'commande', l); if (k === 'don' && !ITEMS[x]) say1(w, 'objet', l); if (k === 'ech' && !'*off'.includes(x) && !SP[x]) say1(w, 'écho', l); if (k === 'piece' && !PIECES[x]) say1(w, 'pièce', l); if (k === 'verite' && !VERITES[x]) say1(w, 'vérité', l); if (k === 'ouvre' && !SECRETS[x]) say1(w, 'secret', l); if (k === 'f' && !QF[x]) say1(w, 'fonction', l); continue; }
      const m = l.match(/^([^«»!?]{2,24}?) : /); if (m && m[1].split(' ').length < 4 && !vus.has(m[1])) say1(w, 'qui parle ?', l.slice(0, 60));
      if (/ · |—/.test(l)) say1(w, 'signe interdit', l); if (l.length > 330) say1(w, 'trop long', l.length);
    }
  }
  const vide = []; for (let f = 1; f <= 100; f++) if (!HAPS[f] && !TRACES[f] && !THEMES[f].boss && !ARCS.some(a => a.etapes.some(s => s.fl === f))) vide.push(f); if (vide.length) say1('étages sans rien d\'unique', vide);
  const tons = {}; for (const a of ARCS) for (const s of a.etapes) if (s.fl) { const w = Math.ceil(s.fl / 10); (tons[w] ||= new Set()); a.tons.forEach(t => tons[w].add(t)); } for (const w in tons) if (tons[w].size < 3) say1('monde', w, 'moins de 3 tons');
  for (const p in PIECES) if (!blocs.some(b => b[2].includes('!piece ' + p))) say1('pièce jamais donnée', p); for (const p in VERITES) if (!blocs.some(b => b[2].includes('!verite ' + p))) say1('vérité jamais donnée', p);
  for (const id in SECRETS) { // tout est accessible à pied
    const s = SECRETS[id], m = MAPS['sec_' + id], ok = (x, y) => WALK.includes(m.rows[y]?.[x] || 'T') && !m.block.has(x + ',' + y), seen = new Set([s.at + '']), q = [s.at]; if (!ok(...s.at)) say1(id, 'arrivée bloquée');
    while (q.length) { const [x, y] = q.shift(); for (const [a, b] of Object.values(DIRS)) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && ok(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
    for (const o of m.objs) if (![...seen].some(k => { const [x, y] = k.split(',').map(Number); return Object.values(DIRS).some(([a, b]) => m.doors[(x + a) + ',' + (y + b)] === o.act); })) say1(id, o.label, 'inaccessible');
  }
  return { erreurs: out, tons: Object.fromEntries(Object.entries(tons).map(([w, s]) => [w, [...s].join(', ')])), mots: blocs.reduce((s, b) => s + qLines(b[2]).filter(l => !'[!'.includes(l[0])).join(' ').split(/\s+/).length, 0) };
}
// ---------- 2. toutes les histoires, du 1 au 100, avec une façon de choisir : 'premier', 'dernier', 'hasard'
async function qPlay(mode0 = 'premier', o = {}) {
  const keep = { save, say, menu, fightHere, walk, pan, sfx, music, netSend, netRecord, caption, script, lock, mode, error: console.error, store, pos: { ...P } }, log = { scenes: 0, textes: 0, mots: 0, menus: 0, gagnes: 0, manques: [], dons: {} }; errs.length = 0;
  window.FAST = 1; lock = 1; mode = 'world'; console.error = (...a) => errs.push(a.map(x => x?.stack || x).join(' ').slice(0, 300));
  say = async t => { log.textes++; log.mots += t.split(/\s+/).length; if (/undefined|\{|NaN/.test(t)) errs.push('texte : ' + t); }; walk = pan = async () => {}; sfx = music = netSend = netRecord = () => {}; caption = async () => {}; store = () => {};
  menu = async it => { log.menus++; const ok = it.filter(x => !x.disabled); if (!ok.length) errs.push('menu sans issue'); return (mode0 === 'premier' ? ok[0] : mode0 === 'dernier' ? ok[ok.length - 1] : pick(ok)).value; };
  fightHere = async () => { const g2 = mode0 === 'hasard' ? Math.random() < .5 : mode0 === 'premier'; if (!g2) for (const m of save.team) m.hp = 0; else log.gagnes++; return g2 ? 'win' : 'lose'; };
  const vus = new Set(), run = async e => { const k = e.arc.id + e.i; if (vus.has(k)) errs.push('rejouée ' + k); vus.add(k); log.scenes++; await qScene(e); if (save.team.some(m => m.hp <= 0)) errs.push('K.O. après ' + k); };
  try {
    save = { name: 'Essai', skin: SKINS[0], team: [mkMon('braisille', 20)], box: [], bag: { lanterne: 5, potion: 5 }, coins: 500, flags: {}, best: 0, story: {}, home: {}, dex: {}, run: {}, map: 'bourg', x: 12, y: 9, snap: null, ...(o.save || {}) }; for (const k in ITEMS) save.bag[k] ||= 0; qs();
    const ville = async () => { for (const m of ['bourg', 'nuit']) { if (m === 'nuit' && save.best < 30) continue; save.map = m; Object.assign(P, { x: 12, y: 9, tx: 12, ty: 9 }); for (let k = 0; k < 4; k++) { qTown(); if (!Q.town.length) break; for (const e of Q.town.slice()) { if (!walkable(e.x, e.y) && !e.n) errs.push('village, case bloquée ' + e.arc.id); await run(e); } } if (m === 'bourg') await qNews(); } };
    for (let fl = o.de || 1; fl <= 100; fl++) {
      save.best = Math.max(save.best, fl); if (fl > 50) save.story.fake50 = 1; save.snap = JSON.stringify({ team: save.team, box: save.box, bag: save.bag, coins: save.coins });
      for (let pass = 0; pass < (o.passes || 2); pass++) { // deuxième passage : rien ne doit se rejouer
        save.dun = { fl, seed: rand(1, 1e8), gone: [] }; buildFloor(); save.map = 'donjon'; Object.assign(P, { x: DG.start[0], y: DG.start[1], tx: DG.start[0], ty: DG.start[1], moving: false }); DG.vie = DG.qv = fl;
        if (pass && ARCS.some(a => a.etapes[qNext(a)]?.fl === fl)) errs.push('encore une étape au ' + fl);
        qSpawn(); lock = 1; const L = DG.q.slice(); const home = ARCS.filter(a => a.etapes[qNext(a)]?.fl === fl); for (const a of home) if (!L.some(e => e.arc === a)) errs.push(`étage ${fl} : ${a.id} sans place`);
        for (const e of L) { if (e.n && !Object.values(DIRS).some(([a, b]) => walkable(e.x + a, e.y + b))) errs.push('personne coincée ' + e.arc.id); await run(e); }
        for (const n of NPCS.donjon) if (n.q && n.talk) await n.talk();
      }
      for (const id in SECRETS) if (SECRETS[id].fl === fl && qs().o[id]) { await qEnter0(id); }
      if (fl % 10 === 0) { save.story['pal' + fl] = 1; save.ckpt = fl; await ville(); }
    }
    await ville(); await ville();
    const q = qs(); log.manques = ARCS.filter(a => !qDone(a)).map(a => a.id + ' ' + qNext(a)); log.pieces = q.p.length; log.verites = q.vt.length; log.choix = Object.values(q.c).flat().length; log.sac = Object.fromEntries(Object.entries(save.bag).filter(([k, v]) => v > 5 || v && k !== 'potion' && k !== 'lanterne'));
    const s2 = JSON.parse(save.snap); log.copie = Object.keys(save.bag).every(k => (s2.bag[k] || 0) === (save.bag[k] || 0)) && s2.coins === save.coins; log.q = JSON.stringify(q).length; log.tenues = save.skins; log.fin = save;
    for (const t of ['main', 'gens', 'sec', 'fin']) { openQuests(); document.querySelector(`[data-q="${t}"]`).onclick(); if (/undefined|NaN|\{nom/.test($('#win').textContent)) errs.push('carnet ' + t); } closeWin();
  } finally { const { error, pos, ...r } = keep; ({ save, say, menu, fightHere, walk, pan, sfx, music, netSend, netRecord, caption, script, lock, mode, store } = r); console.error = error; Object.assign(P, pos); window.FAST = 0; DG = null; Q.sync = 0; Q.town = []; CS.cam = null; CS.mons = []; }
  return { ...log, erreurs: [...new Set(errs)] };
}
async function qEnter0(id) { const s = SECRETS[id], back = save.map; save.map = 'sec_' + id; for (let i = 0; i < s.choses.length; i++) { await BUILD_ACT[`q_${id}_${i}`](); if (!qs().d[`s_${id}_${i}`]) errs.push('secret ' + id); } await qEnter(id); await BUILD_ACT.q_sortie(); if (save.map !== 'donjon') errs.push('sortie ' + id); save.map = back; }
Object.assign(window, { qLint, qPlay });

// ---------- 3. durée du jeu : un joueur simulé monte les 100 étages avec le vrai moteur (étages, chemins, combats, XP, coffres, défaites)
// tour et entree : secondes mesurées dans le jeu réel par simMesure(), sans le temps de réflexion du joueur
const DUREE = { tour: 4.4, entree: 5 };
const JOUEUR = { // pas : secondes par case ; combats : part des Échos qui rôdent affrontés ; lire : mots par seconde ; pense : secondes par tour
  rapide: { pas: .111, mobs: .1, coffres: .25, scenes: .45, secrets: 0, lire: 8, pense: 1.2, egare: 1.15, pause: 4 },
  normale: { pas: .15, mobs: .3, coffres: .6, scenes: .9, secrets: .5, lire: 4, pense: 2.2, egare: 1.35, pause: 10 },
  complète: { pas: .17, mobs: .5, coffres: 1, scenes: 1, secrets: 1, lire: 3.4, pense: 2.8, egare: 1.6, pause: 18 },
};
async function simClimb(nom, maxFl = 100) {
  const J = JOUEUR[nom], keep = { save, say, menu, pickMon, chooseAction, battle, dunLose, walk, pan, sfx, music, netSend, netRecord, caption, store, gain, seen, chestAnim, lock, mode, fade, fakeEnding, trueEnding, bossVictoryFx, pos: { ...P } };
  const T = { marche: 0, combat: 0, scenes: 0, coffres: 0, reste: 0 }, R = { profil: nom, defaites: {}, combats: 0, tours: 0, niv: {}, sac: {}, etages: 0 }; let inScene = 0, perdu = 0;
  window.FAST = 1; lock = 1; mode = 'world'; fakeEnding = trueEnding = bossVictoryFx = async () => {}; walk = pan = async () => {}; sfx = music = netSend = netRecord = store = gain = seen = () => {}; caption = async () => {}; chestAnim = async () => { T.coffres += 4.5; }; fade = async f => { await f(); };
  say = async t => { if (inScene && !B) T.scenes += t.split(/\s+/).length / J.lire + .5; }; menu = async it => { if (inScene && !B) T.scenes += 3; const ok = it.filter(x => !x.disabled); return pick(ok).value; };
  const est = (a, d, k) => rawHit(a, d, k) * MOVES[k][3] / 100 * (B && a === B.me && MOVES[k][1] === B.weak ? FIGHT.weak : 1), bestK = m => m.moves.filter(k => MOVES[k][2] && mpCost(k) <= curMp(m)).sort((a, b) => est(m, B.foe, b) - est(m, B.foe, a))[0] || 'lutte', val = m => est(m, B.foe, bestK(m)) * m.hp;
  const pot = need => ['super', 'mega', 'imperial', 'potion', 'elixir'].filter(k => save.bag[k] > 0).find(k => (ITEM_FX[k].heal || 999) >= need) || ['elixir', 'imperial', 'mega', 'super'].find(k => save.bag[k] > 0);
  pickMon = async () => { let b = -1; save.team.forEach((m, i) => { if (m.hp > 0 && (b < 0 || (B ? val(m) > val(save.team[b]) : m.lvl < save.team[b].lvl))) b = i; }); return b < 0 ? 0 : b; };
  chooseAction = async () => {
    const me = B.me, mx = stat(me, 'hp'), ch = B.charged ? FIGHT.cap[B.charged] : 0; R.tours++; T.combat += DUREE.tour + J.pense; if ((B.turns || 0) > 70) for (const m of save.team) m.hp = Math.min(m.hp, 1);
    if (B.catchIt && B.foe.hp < stat(B.foe, 'hp') * .45 && save.bag.lanterne > 0) return { kind: 'item', it: 'lanterne', ti: 0 };
    const p = pot(mx - me.hp); if (p && (me.hp / mx < (B.boss ? .34 : .22) || ch && me.hp / mx < ch) && (B.boss || save.bag[p] > 2) && Math.random() < .75) return { kind: 'item', it: p, ti: B.mi };
    if (B.boss && save.bag.plume > 0 && save.team.filter(m => m.hp <= 0).length > 1 && me.hp / mx > .5) return { kind: 'item', it: 'plume', ti: save.team.findIndex(m => m.hp <= 0) };
    if (ch && me.hp / mx < ch) { const i = save.team.findIndex((m, i) => i !== B.mi && m.hp > stat(m, 'hp') * ch); if (i >= 0 && Math.random() < .5) return { kind: 'switch', i }; }
    if (curMp(me) < 6 && save.bag.ether > 0) return { kind: 'item', it: 'ether', ti: B.mi }; return { kind: 'move', move: bestK(me) };
  };
  battle = async o => { R.combats++; T.combat += DUREE.entree; return keep.battle(o); };
  dunLose = async () => { perdu = 1; };
  const pv = m => m.hp / stat(m, 'hp'), forme = () => save.team.reduce((s, m) => s + pv(m), 0) / save.team.length;
  const top = () => Math.max(...save.team.map(m => m.lvl)), apte = m => pv(m) > .5 && m.lvl >= top() - 4;
  const order = boss => { save.team.sort((a, b) => apte(b) - apte(a) || (b.hp > 0) - (a.hp > 0) || (boss ? b.lvl - a.lvl : apte(a) ? a.lvl - b.lvl : b.lvl - a.lvl)); }; // devant : celui qui tient debout et qui n'est pas trop en retard
  const voyage = () => { R.voyages = (R.voyages || 0) + 1; T.reste += 55; healAll(); achats(); save.snap = JSON.stringify({ team: save.team, box: save.box, bag: save.bag, coins: save.coins }); }; // bouton Voyager : village, soin, boutique, retour au début de l'étage
  const dist = (a, b) => { const q = [[...a, 0]], s = new Set([a + '']); while (q.length) { const [x, y, d] = q.shift(); if (Math.abs(x - b[0]) + Math.abs(y - b[1]) <= 1) return d; for (const [i, j] of Object.values(DIRS)) { const k = (x + i) + ',' + (y + j); if (!s.has(k) && WALK.includes(tileAt(x + i, y + j)) && !map().block.has(k)) { s.add(k); q.push([x + i, y + j, d + 1]); } } } return 30; };
  const soigne = () => { for (const m of save.team) { if (m.hp <= 0 && save.bag.plume > 2) { save.bag.plume--; m.hp = Math.round(stat(m, 'hp') / 2); } if (m.hp > 0 && m.hp < stat(m, 'hp') * .6) { for (let n = 0; n < 4 && pv(m) < .7; n++) { const k = ['potion', 'super', 'mega'].find(k => save.bag[k] > (k === 'potion' ? 0 : 3)); if (!k) break; save.bag[k]--; applyItem(k, m); T.reste += 3; } } } };
  try {
    save = { name: 'Sim', skin: SKINS[0], team: [mkMon('braisille', 5), mkMon('pipeau', 4)], box: [], bag: { lanterne: 5, potion: 5 }, coins: 0, flags: { lina: 1, vasco: 1 }, best: 0, story: { chasseTip: 1 }, home: {}, dex: {}, run: {}, map: 'bourg', x: 12, y: 9, snap: null, ckpt: 0 }; for (const k in ITEMS) save.bag[k] ||= 0; qs(); T.scenes += 15 * 60 * Math.min(1, 4 / J.lire); // intro, village, Route 1
    const run0 = () => { save.run = {}; healAll(); save.bag.potion = Math.max(5, save.bag.potion); save.bag.lanterne = Math.max(5, save.bag.lanterne); save.snap = JSON.stringify({ team: save.team, box: save.box, bag: save.bag, coins: save.coins }); }; run0(); const vuTxt = new Set();
    for (let fl = 1; fl <= maxFl; fl++) {
      if (++R.etages > (window.SIMMAX || 900)) { R.arret = fl; break; } if (R.etages % 4 === 0) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
      save.best = Math.max(save.best, fl); if (fl === 51) save.story.fake50 = 1; save.dun = { fl, seed: rand(1, 1e8), gone: [] }; perdu = 0; buildFloor(); save.map = 'donjon'; Object.assign(P, { x: DG.start[0], y: DG.start[1], tx: DG.start[0], ty: DG.start[1], moving: false }); DG.vie = DG.qv = fl; let pos = [...DG.start]; R.niv[fl] ??= Math.max(...save.team.map(m => m.lvl)) - lvlAt(fl);
      T.reste += 3.5 + J.pause; const go = t => { T.marche += dist(pos, t) * J.pas * J.egare; pos = [...t]; };
      const once = k => !vuTxt.has(k) && vuTxt.add(k);
      if (once('i' + fl) && THEMES[fl].intro) T.scenes += 18 / J.lire; if (TRACES[fl] && once('t' + fl)) T.scenes += TRACES[fl][1].join(' ').split(' ').length / J.lire + 3; if (CFG.memories.includes(fl) && Math.random() < J.secrets && once('m' + fl)) T.scenes += 60; // clairière cachée : environ une minute
      if (HAPS[fl] && !hapDone(HAPS[fl][0]) && Math.random() < J.scenes) { hapSet(HAPS[fl][0]); T.scenes += 22; go([pos[0] + 4, pos[1] + 4].map((v, i) => clamp(v, 1, i ? map().h - 2 : map().w - 2))); const s = HAPS[fl][1].toString().match(/say\((["'`])(.*?)\1\)/g) || []; T.scenes += s.join(' ').split(' ').length / J.lire; }
      order(); qSpawn(); lock = 1; for (const e of DG.q.slice()) { if (Math.random() > J.scenes) continue; go([e.x, e.y]); P.x = e.x; P.y = e.y; inScene = 1; T.scenes += 4 + (/!f (cachecache|lanternes|sac|lucioles)/.test(e.st.t) ? 55 : /!f chant/.test(e.st.t) ? 40 : 0); await qScene(e); inScene = 0; }
      for (const id in SECRETS) if (SECRETS[id].fl === fl && qs().o[id] && Math.random() < J.secrets && once('s' + id)) { T.marche += 12; inScene = 1; await qEnter0(id); inScene = 0; save.map = 'donjon'; }
      const fights = DG.mobs.filter(o => o.gate && !o.tame).concat(DG.mobs.filter(o => !o.gate && !o.boss && !o.tame && !o.guard && !o.sad && !o.ghost && Math.random() < J.mobs)).sort((a, b) => dist(DG.start, [a.x, a.y]) - dist(DG.start, [b.x, b.y]));
      for (const o of fights) { if (perdu || !DG.mobs.includes(o)) break; go([o.x, o.y]); soigne(); order(); if (forme() < .7 || save.team.filter(m => pv(m) > .5).length < 4) voyage(); const vieux = save.team.reduce((a, m) => m.lvl < a.lvl ? m : a), remplace = save.team.length >= 6 && vieux.lvl < o.lvl - 5, need = (save.team.length < 6 || remplace) && save.bag.lanterne > 0 && !o.gate; if (need && Math.random() < .6) { T.combat += DUREE.entree + 4 * (DUREE.tour + J.pense); save.bag.lanterne -= 1; if (Math.random() < .6) { if (remplace) save.team.splice(save.team.indexOf(vieux), 1); save.team.push(towerMon(o.sp, o.lvl)); } DG.mobs.splice(DG.mobs.indexOf(o), 1); continue; } await mobFight(o); }
      for (const c of DG.chests.slice()) { if (perdu) break; if (c.mirror || Math.random() > J.coffres) continue; soigne(); if (forme() < .7) voyage(); go([c.x, c.y]); order(); await openChest(c); }
      const b = DG.mobs.find(o => o.boss); if (b && !perdu) { if (forme() < .8) voyage(); b.warned = 1; go([b.x, b.y]); soigne(); for (const m of save.team) while (save.bag.eclat > 0 && m.lvl < lvlAt(fl) + 1) { save.bag.eclat--; applyItem('eclat', m); } order(1); T.reste += 20; await mobFight(b); if (!perdu) for (const c of DG.chests.filter(c => c.min)) await openChest(c); }
      if (perdu) { const k = Math.ceil(fl / 10); R.defaites[k] = (R.defaites[k] || 0) + 1; const earned = Math.max(0, save.coins - JSON.parse(save.snap).coins); Object.assign(save, JSON.parse(save.snap)); save.coins += Math.floor(earned * .25); T.reste += 40; achats(); run0(); fl = save.ckpt; continue; }
      go(DG.stairs); if (CFG.haltes.includes(fl)) { T.reste += 45; healAll(); achats(); }
      if (fl % 10 === 0) { R.sac[fl] = ['potion', 'super', 'mega', 'imperial', 'elixir', 'plume', 'eclat'].map(k => k + ' ' + save.bag[k]).join(', ') + ', pièces ' + save.coins; save.story['pal' + fl] = 1; save.ckpt = fl; T.reste += 60; if (fl === 50 || fl === 100) T.scenes += fl === 50 ? 12 * 60 * (J.lire > 6 ? .35 : 1) : 5 * 60; inScene = 1; for (const m of ['bourg', 'nuit']) if (m === 'bourg' || fl >= 30) { save.map = m; Object.assign(P, { x: 12, y: 9 }); qTown(); for (const e of Q.town.slice()) if (Math.random() < J.scenes) { T.marche += 10; await qScene(e); } if (m === 'bourg') await qNews(); } inScene = 0; DG = null; save.dun = null; achats(); run0(); }
    }
    R.histoires = ARCS.filter(qDone).length + ' sur ' + ARCS.length; R.pieces = qs().p.length;
  } finally { const { pos, ...k } = keep; ({ save, say, menu, pickMon, chooseAction, battle, dunLose, walk, pan, sfx, music, netSend, netRecord, caption, store, gain, seen, chestAnim, lock, mode, fade, fakeEnding, trueEnding, bossVictoryFx } = k); Object.assign(P, pos); window.FAST = 0; DG = null; B = null; CURMOB = null; Q.sync = 0; Q.town = []; CS.mons = []; CS.cam = null; $('#battle').classList.add('hidden'); }
  R.heures = +(Object.values(T).reduce((a, b) => a + b, 0) / 3600).toFixed(1); R.detail = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, +(v / 3600).toFixed(1)])); return R;
}
function achats() { for (const [k, p] of (save.best >= 15 ? [['mega', 170], ['super', 70], ['plume', 140]] : [['super', 70]])) while (save.coins >= p && save.bag[k] < 5) { save.coins -= p; save.bag[k]++; } }
async function simDuree(n = 4, noms = Object.keys(JOUEUR)) { const out = {}; for (const p of noms) { const l = []; for (let i = 0; i < n; i++) l.push(await simClimb(p)); out[p] = { heures: l.map(r => r.heures), moyenne: +(l.reduce((s, r) => s + r.heures, 0) / n).toFixed(1), ex: l[0] }; } return out; }
// mesure en vrai : secondes par tour et hors tour, animations et textes compris
async function simMesure(fl = 20, n = 2) {
  const c = chooseAction, p = pickMon, out = []; chooseAction = async () => ({ kind: 'move', move: B.me.moves.filter(k => MOVES[k][2] && mpCost(k) <= curMp(B.me))[0] || 'lutte' }); pickMon = async () => save.team.findIndex(m => m.hp > 0);
  const iv = setInterval(() => { if (msg && !msg.auto && msg.done) setTimeout(advance, 600); }, 300);
  try { for (const boss of [...Array(n).fill(false), true]) { healAll(); const t0 = performance.now(); await battle({ wild: elite(towerMon(pick(THEMES[fl].pool), lvlAt(fl)), fl, boss), floor: fl, boss, noRun: true, bg: 'cave' }); const t = B.turns; closeBattle(); out.push([boss, t, +((performance.now() - t0) / 1000).toFixed(1)]); } } finally { clearInterval(iv); chooseAction = c; pickMon = p; } return out;
}
Object.assign(window, { simClimb, simDuree, simMesure, DUREE, JOUEUR });

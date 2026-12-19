// Échos d'Aubrume : la tour à deux, avec un membre de ta guilde. Chargé en dernier : tout passe par des enveloppes, le jeu seul ne change pas.
// Le serveur (coop-serveur.js) garde la session. Le gardien à deux utilise les règles de duo.js, calculées côté serveur.

const CO = { s: null, inv: {}, env: {}, vote: null, ids: null, vu: new Set(), envoi: {}, pris: {}, pings: [], file: [], prep: null, combat: null, gard: 0, terre: null, trans: 0, duo: null, dq: [] };
const coPost = (a, o = {}) => fetch('/coop', { method: 'POST', body: JSON.stringify({ a, id: net.id, u: gv().uid, name: save.name, s: CO.s?.s || save.dun?.co?.s || '', fl: save.dun?.fl || 0, ...o }) }).catch(() => {});
const coMoi = () => CO.s?.j.find(j => j.id === net.id), coAmi = () => CO.s?.j.find(j => j.id !== net.id) || null;
const coVoit = () => { const a = coAmi(), o = a?.on && net.others[a.id]; return o && o.map === netMap() ? o : null; }; // l'allié, s'il est sur la même carte
const coLoin = o => Math.abs(o.x - P.x) + Math.abs(o.y - P.y), coCy = () => save.cycle || 0;
const coFe = () => clamp(Math.max((save.best || 0) - coCy() * CFG.floors, (save.ckpt || 0) + 1), 1, CFG.histoire || CFG.floors); // étage le plus haut débloqué dans cette ascension
const coDispo = () => { const t = gTitre(); return t && net.on ? Object.entries(net.others).filter(([, o]) => o.gt === t).map(([id, o]) => ({ id, ...o })) : []; };
const coLibre = () => mode === 'world' && !lock && !curMenu && !msg && save?.team.length && !INTRO.on && !FF.on;
window.coNet = () => ({ fe: coFe(), cy: coCy(), oc: (CO.s || inRun() || INTRO.on || FF.on || Q.play ? 1 : 0) + (lock > 0 || mode !== 'world' ? 2 : 0) });
// ce qui doit attendre la fin d'un dialogue ou d'un combat
function coQuand(fn) { CO.file.push(fn); }
const coMenuPortail = () => !!curMenu && !$('#win').classList.contains('hidden') && /^Portail/.test($('#win .wtitle span').textContent);
setInterval(() => { if (!CO.file.length) return; if (coMenuPortail()) [...document.querySelectorAll('#win .grid .btn')].find(b => /^Rester/.test(b.textContent.trim()))?.click(); if (coLibre()) CO.file.shift()(); }, 120);

// ---------- petits billets à droite : invitation, vote, appel. Ils ne bloquent jamais le jeu
function coBillet(id, { titre, texte, dur, boutons = [], etat = '', skin }) {
  let z = $('#cobox'); if (!z) { z = document.createElement('div'); z.id = 'cobox'; z.setAttribute('aria-live', 'polite'); document.body.append(z); }
  coRange(id); const b = document.createElement('div'); b.className = 'cobi'; b.dataset.id = id; b.setAttribute('role', 'alertdialog');
  b.innerHTML = `${skin ? `<img src="${skinURL(skin)}" alt="">` : ''}<div class="t"><b>${esc(titre)}</b><p>${esc(texte)}</p>${etat ? `<small>${esc(etat)}</small>` : ''}</div>${boutons.length ? `<div class="b">${boutons.map(([t, , c], i) => `<button class="btn center ${c || ''}" type="button" data-i="${i}">${esc(t)}</button>`).join('')}</div>` : ''}${dur ? '<i class="tps"><u></u></i>' : ''}`;
  z.append(b); b.querySelectorAll('button').forEach(x => x.onclick = () => { x.blur(); if (boutons[+x.dataset.i][1]() !== false) coRange(id); });
  if (dur) { const u = b.querySelector('u'); u.style.animationDuration = dur + 'ms'; b.fin = setTimeout(() => coRange(id), dur + 400); } return b;
}
function coRange(id) { const b = $(`#cobox [data-id="${id}"]`); if (b) { clearTimeout(b.fin); b.remove(); } }
const coDit = (t, n = 'aide') => { sysChat(t); gain(t, n); };

// ---------- porte de la tour : seul, ou avec la guilde
const _towerDoorK = towerDoor;
towerDoor = async () => {
  const l = coDispo(); if (!gUn() || !gG() || !l.length || CO.s || !save.team.some(m => m.hp > 0)) return _towerDoorK();
  const n = l.slice(0, 3).map(o => o.name).join(', '), im = k => `<img src="${skinURL(k)}" alt="" class="skin">`;
  const c = await menu([
    { html: `<span class="cosk">${im(cosMoi())}</span><span>Entrer seul<small>Ta tour, à ton rythme. Tu choisis l'étage.</small></span>`, value: 'seul', cls: 'coch' },
    { html: `<span class="cosk">${im(cosMoi())}${im(cosSkinOf(l[0]))}</span><span>Entrer avec ta guilde<small>${esc(gG().name)}, en ligne : ${esc(n)}${l.length > 3 ? ` et ${l.length - 3} de plus` : ''}</small></span>`, value: 'guilde', cls: 'gold coch' }], { cols: 2, cancel: true, wide: true, title: 'Le seuil de la tour' });
  if (c === 'seul') return _towerDoorK(); if (c === 'guilde') coSalon();
};
MATS_WIN.unshift([/^Le seuil/, 'pierre', ''], [/^Partir à deux/, 'papier', 'guilde']);

function coSalon() { const b = CO.salon = openWin('Partir à deux', true, true); b.innerHTML = ''; delete b.dataset.k; coSalonMaj(); }
function coSalonMaj() {
  const b = CO.salon; if (!b?.isConnected || $('#win').classList.contains('hidden') || !b.querySelector('.cosa') && b.childElementCount) { CO.salon = null; return; }
  const l = coDispo(), now = Date.now(), moi = coFe(), k = JSON.stringify([l.map(o => [o.id, o.name, o.fe, o.oc & 1, o.cy]), CO.env, Math.floor(now / 1000) * (Object.values(CO.env).some(e => e.fin > now) ? 1 : 0), CO.note]); if (b.dataset.k === k && b.childElementCount) return; b.dataset.k = k;
  const rang = o => { const e = CO.env[o.id], s = e && Math.ceil((e.fin - now) / 1000), dep = Math.min(moi, o.fe || 1), non = o.oc & 1 ? 'En expédition ou occupé' : (o.cy || 0) !== coCy() ? 'Pas à la même ascension que toi' : '';
    return `<li><img src="${skinURL(cosSkinOf(o))}" alt=""><span><b>${esc(o.name)}</b><small>${non || `Étage ${o.fe || 1} débloqué. À deux, départ étage ${dep}`}</small></span>${s > 0 ? `<em>Attend sa réponse, ${s} s</em>` : `<button class="btn center ${non ? '' : 'gold'}" type="button" data-i="${esc(o.id)}" ${non ? 'disabled' : ''}>Inviter</button>`}</li>`; };
  const at = Object.values(CO.env).some(e => e.fin > now);
  b.innerHTML = `<div class="cosa"><p>Vous partez de l'étage le plus bas des deux. Échos sauvages, passages et gardiens sont communs. Chacun a son propre butin dans les coffres. Tes Échos sont soignés au départ.</p><ul>${l.map(rang).join('') || '<li><span>Plus personne de ta guilde n\'est en ligne.</span></li>'}</ul><p class="gmsg" role="status">${esc(CO.note || '')}</p><div class="cob">${l.length > 1 && !at ? '<button class="btn center" type="button" data-t>Inviter tout le monde</button>' : ''}${at ? '<button class="btn center" type="button" data-a>Annuler</button>' : ''}</div></div>`;
  b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => coInvite(x.dataset.i)); const t = b.querySelector('[data-t]'), a = b.querySelector('[data-a]');
  if (t) t.onclick = () => coDispo().filter(o => !(o.oc & 1)).slice(0, 5).forEach(o => coInvite(o.id)); if (a) a.onclick = () => { coPost('annuler'); CO.env = {}; CO.note = 'Invitation annulée.'; coSalonMaj(); };
}
function coInvite(to) { CO.note = ''; coPost('inviter', { to, fe: coFe(), cy: coCy() }); }
setInterval(() => { if (CO.salon) coSalonMaj(); }, 500);

function coInvitation(d) {
  if (!gUn() || CO.s) return coPost('repondre', { de: d.de, ok: 0, occupe: 1 }); sfx('ding.wav', .4); const o = net.others[d.de];
  coBillet('inv' + d.de, { titre: d.name, texte: `${d.name} t'invite à entrer dans le donjon. Départ étage ${d.fl}.`, etat: `Guilde ${d.guilde}`, dur: d.dur, skin: o ? cosSkinOf(o) : null, boutons: [
    ['Oui', () => { if (inRun()) { coNote(d, "Tu es déjà dans la tour. Sors d'abord."); return false; } if (!coLibre()) { coNote(d, "Termine d'abord ce que tu fais."); return false; } if (!save.team.length) return; coPost('repondre', { de: d.de, ok: 1, fe: coFe(), cy: coCy() }); }, 'gold'],
    ['Non', () => { coPost('repondre', { de: d.de, ok: 0 }); }]] });
}
const coNote = (d, t) => { const p = $(`#cobox [data-id="inv${d.de}"] p`); if (p) p.textContent = t; };

// ---------- messages du serveur
window.coRecu = d => {
  if (d.k === 'init') { if (save?.team?.length && mode !== 'title' && save.dun?.co) { CO.rt = 0; coRetour(); } return; }
  if (!save?.team?.length || mode === 'title' || mode === 'intro') return; const a = coAmi();
  if (d.k === 'msg') { CO.note = d.text; coSalonMaj(); if (!CO.salon) sysChat(d.text), gain(d.text, 'aide'); return; }
  if (d.k === 'inv') return coInvitation(d);
  if (d.k === 'invfin') { coRange('inv' + d.de); if (d.text) sysChat(d.text); return; }
  if (d.k === 'attente') { CO.env[d.to] = { name: d.name, fin: Date.now() + d.dur }; CO.note = `${d.name} a reçu ton invitation.`; return coSalonMaj(); }
  if (d.k === 'refus') { delete CO.env[d.to]; CO.note = d.text; sysChat(d.text); return coSalonMaj(); }
  if (d.k === 'debut') { CO.env = {}; CO.s = d; CO.pris = {}; CO.trans = 1; if (CO.salon) { closeWin(); CO.salon = null; } $('#cobox')?.replaceChildren(); sfx('recrue.ogg', .4); coDit(`Tu pars avec ${coAmi().name}. Départ étage ${d.fl}.`); return coQuand(() => script(async () => { startRun(); music(null); await coVa(d); })); }
  if (d.k === 'perdu') return coPerdu(d);
  if (d.k === 'etat') return coEtat(d);
  if (!CO.s) return;
  if (d.k === 'revenu') { CO.s.j = d.j; coRange('off'); coDit(`${d.name} est revenu.`); coTout(); return coPan(); }
  if (d.k === 'absent') { if (a) { a.on = 0; a.off = Date.now() + d.left; } CO.pris = {}; sysChat(`${d.name} est déconnecté. Sa place reste libre pendant ${Math.round(d.left / 1000)} secondes.`); return coPan(); }
  if (d.k === 'parti') return coParti(d);
  if (d.k === 'vie') { if (a) a.hp = d.hp; return coPan(); }
  if (d.k === 'mobs') return coBouge(d); if (d.k === 'gone') return coDisparus(d);
  if (d.k === 'drapeau') { save.flags[d.f] = 1; CO.drap.add(d.f); const n = NPCS.donjon?.find(n => n.id === d.f); if (d.f === 'vasco' && n) NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1); store(); return coDit(`${d.name} a battu ${n?.name || 'le dresseur'}. Le passage est libre pour vous deux.`); }
  if (d.k === 'prise') { CO.pris[d.m] = 1; return; } if (d.k === 'lache') { delete CO.pris[d.m]; return; }
  if (d.k === 'prendre') { CO.rep?.(d); return; }
  if (d.k === 'ping') { CO.pings.push({ x: d.x, y: d.y, t: performance.now(), moi: d.id === net.id }); CO.pings.splice(0, CO.pings.length - 4); sfx('ding.wav', .25); if (d.id !== net.id && a) sysChat(`${a.name} te montre un endroit.`); return; }
  if (d.k === 'appel') { CO.pings.push({ x: d.x, y: d.y, t: performance.now() }); sfx('ding.wav', .35); return void coBillet('appel', { titre: d.name, texte: d.quoi === 'boss' ? "t'attend près du gardien." : "t'attend au portail.", dur: 25000, boutons: [["J'y vais", () => coMarche(d.x, d.y), 'gold'], ['Plus tard', () => {}]] }); }
  if (d.k === 'vote') return coVote(d);
  if (d.k === 'votefin') { CO.vote = null; coRange('vote'); const o = DG?.mobs.find(o => o.boss); if (d.quoi === 'boss' && o && !d.ok) { o.rest = tick + 240; o.hold = 1; } if (!d.ok && d.text) coDit(d.quoi === 'boss' ? `${d.text} Le gardien attendra, rien n'est perdu.` : d.text); return; }
  if (d.k === 'monter') { Object.assign(CO.s, d, { k: 'etat' }); CO.trans = 1; CO.pris = {}; return coQuand(() => script(() => coVa(d))); }
  if (d.k === 'palier') { const fl = d.fl; CO.trans = 1; return coQuand(() => { coFinie(); script(async () => { const t = coCy() * CFG.floors + fl; if (t > (save.best || 0)) { save.best = t; netRecord(); } await victory(fl); }); }); }
  if (d.k === 'boss') { CO.gard = 1; return coQuand(() => coGo()); }
  if (d.k === 'duo') return coDuoRecu(d);
  if (d.k === 'terre') { const j = CO.s.j.find(j => j.id === d.id); if (j) { j.hp = 0; j.terre = Date.now() + d.left; } if (d.id !== net.id) { sfx('kick.ogg', .4); coDit(`${d.name} est à terre ! Tu as une minute pour venir l'aider.`, 'ko'); coSecours(); } return coPan(); }
  if (d.k === 'debout') { const j = CO.s.j.find(j => j.id === d.id); if (j) { j.terre = 0; j.hp = 30; } coRange('aide'); if (d.id === net.id) CO.terre?.('debout', d.par); else coDit(`${j?.name} est debout.`); return coPan(); }
  if (d.k === 'tombe' || d.k === 'deroute') { if (CO.terre) CO.terre(d.k); else coFinie(); return; }
};
// la session est finie : on continue seul, sur le même étage
function coFinie() { CO.s = null; CO.vote = null; CO.pris = {}; CO.trans = 0; $('#cobox')?.replaceChildren(); if (DG) DG.loin = []; coPan(); }
function coParti(d) {
  coRange('off'); if (d.combat) { const a = coAmi(); if (a) { a.on = 0; a.sorti = 1; } return coDit(`${d.name} quitte le combat. Le gardien perd la force qu'il avait prise pour deux.`); }
  const t = d.pourquoi === 'tombe' ? `${d.name} est tombé et rentre au dernier palier.` : d.pourquoi === 'coupure' ? `${d.name} n'est pas revenu.` : `${d.name} a quitté le groupe.`;
  if (CO.terre) return CO.terre('tombe'); coFinie(); coDit(`${t} Tu continues seul, rien n'est perdu.`);
}
function coQuitte() { coPost('quitter'); coFinie(); }
function coRetour() { if ((CO.rt || 0) > Date.now() || !net.on || !gv().uid) return; CO.rt = Date.now() + 3000; coPost('retour', { s: save.dun.co.s }); }
function coPerdu(d) { if (save.dun?.co?.s !== d.s || save.dun.co.seul) return; save.dun.co.seul = 1; const la = CO.s; coFinie(); store(); if (CO.terre) CO.terre('tombe'); else if (la || mode === 'world') coDit("L'expédition à deux est finie. Tu continues seul, au même étage."); }
function coEtat(d) { // retour après une coupure ou un rechargement
  CO.s = d; const a = coAmi(); for (const j of d.j) j.terre = j.terre ? Date.now() + j.terre : 0; CO.pris = {}; for (const k in d.pris) if (d.pris[k] !== net.id) CO.pris[k] = 1; for (const f of d.drap) save.flags[f] = 1;
  if (save.dun.fl !== d.fl || (d.lieu === 'halte') !== (save.map === 'halte')) { CO.trans = 1; return coQuand(() => script(() => coVa(d))); }
  if (DG && DG.fl === d.fl) { coDisparus({ fl: d.fl, l: d.gone, muet: 1 }); coPlace(d.mobs); coCoffre(); } if (a) coDit(`Tu retrouves ${a.name}.`); if (d.vote) coVote(d.vote); coPan(); if (a?.terre) coSecours(); if (coMoi()?.terre && !CO.terre) coQuand(() => script(() => coATerre(1)));
  if (d.duo) { const q = { ev: [], v: d.duo, n: d.duo.n }; if (CO.gard) coDuoRecu(q); else { CO.gard = 1; CO.dq = [q]; coQuand(() => coGo(1)); } }
  else if (CO.duo) { const v = JSON.parse(JSON.stringify(CO.duo.v)); if (d.gone.includes('boss')) { v.fin = 'win'; v.boss.hp = 0; coDuoRecu({ ev: [], v, n: -1 }); } else coDuoRecu({ fuite: 1 }); } // le combat s'est terminé sans moi
}

// ---------- arriver à un étage
async function coVa(d) {
  CO.trans = 1; CO.arrive = d;
  try {
    if (d.lieu === 'halte') { if (!save.dun) save.dun = { fl: d.fl, seed: d.seed, gone: [], co: { s: d.s, cy: d.cy } }; halteHouses(d.fl); save.dun.halte = 1; sfx('temple_bell.mp3', .35); await fade(() => place('halte', 9, 11, 'up')); }
    else { CO.prep = { s: d.s, cy: d.cy, seed: d.seed }; try { await goFloor(d.fl); } finally { CO.prep = null; } }
  } finally { CO.trans = 0; } coPan();
}
const _buildK = buildFloor;
buildFloor = function (...a) {
  const p = CO.prep; if (p && save.dun) { save.dun.seed = p.seed; save.dun.co = { s: p.s, cy: p.cy }; }
  const r = _buildK(...a); if (save.dun?.co && DG) coApres(); return r;
};
// même étage pour les deux : le plan ne dépend plus de l'histoire de chacun, ni du hasard du navigateur
const _genK = genFloor;
genFloor = (fl, seed) => {
  if (!save?.dun?.co) return _genK(fl, seed);
  const vrai = save, hasard = Math.random; save = { ...vrai, cycle: vrai.dun.co.cy, flags: {}, home: {}, run: {}, story: fl > 50 ? { fake50: 1 } : {}, dun: { ...vrai.dun, gone: [] } }; Math.random = rng(seed ^ 0x3b17);
  try { return _genK(fl, seed); } finally { save = vrai; Math.random = hasard; }
};
function coApres() {
  const g = save.dun.gone, B0 = LASTF?.mobs.find(o => o.boss); DG.loin = []; for (const o of DG.mobs) { o.hx = o.x; o.hy = o.y; }
  if (g.includes('victime')) { NPCS.donjon = NPCS.donjon.filter(n => n.id !== 'victime'); DG.help = null; } if (B0) DG.gard = [B0.x, B0.y];
  CO.ids = new Set(DG.mobs.map(o => o.id)); CO.vu = new Set(g); CO.envoi = {}; CO.drap = new Set(NPCS.donjon.filter(n => n.trainer && save.flags[n.id]).map(n => n.id)); coCoffre();
  const d = CO.arrive; CO.arrive = null; if (d && d.fl === DG.fl && d.mobs) coPlace(d.mobs);
}
const coCoffre = () => { const g = save.dun.gone, id = 'boss' + DG.fl; if (DG.gard && g.includes('boss') && !g.includes(id) && !DG.chests.some(c => c.id === id)) DG.chests.push({ id, x: DG.gard[0], y: DG.gard[1], sz: 3, min: 3 }); }; // coffre royal manqué pendant une coupure
function coPlace(m) { for (const id in m) { const o = DG.mobs.find(o => o.id === id); if (o && !o.still && !o.boss) { [o.x, o.y] = m[id]; o.fx = o.x; o.fy = o.y; o.t = 1; } } }

// ---------- monde partagé : chaque Écho est animé par le joueur le plus proche, l'autre le voit marcher
// page rechargée : tant que le serveur n'a pas répondu (6 s au plus), rien ne se déclenche en solo par erreur
function coAttend() { const c = save.dun?.co; if (!c || c.seul || CO.s || CO.trans) { CO.att = 0; return false; } CO.att ||= Date.now(); return Date.now() - CO.att < 6000; }
const coPret = async () => { while (coAttend()) await sleep(80); };
const coIci = () => !!(CO.s && DG && !CO.trans && save.map === 'donjon' && save.dun?.co && DG.fl === CO.s.fl && CO.ids);
function coMien(o, a = coVoit()) { if (!a || a.b || a.oc & 2 || coAmi()?.terre || !CO.ids.has(o.id)) return true; const d1 = coLoin(o), d2 = Math.abs(o.x - a.x) + Math.abs(o.y - a.y); return d1 < d2 || (d1 === d2 && net.id < a.id); }
const _mobTickK = mobTick;
mobTick = (...q) => {
  if (coAttend()) return;
  if (!coIci() || !coVoit()) return _mobTickK(...q);
  const dg = DG, tout = dg.mobs, a = coVoit(), loin = new Set(tout.filter(o => CO.pris[o.id] || !(o.still || o.boss || coMien(o, a))));
  dg.mobs = tout.filter(o => !loin.has(o)); dg.loin = [...loin];
  try { return _mobTickK(...q); } finally { const r = new Set(dg.mobs); dg.mobs = [...tout.filter(o => loin.has(o) || r.has(o)), ...dg.mobs.filter(o => !tout.includes(o))]; dg.loin = []; }
};
const _dunAtK = dunAt; dunAt = (x, y) => _dunAtK(x, y) || (DG?.loin?.length && save.map === 'donjon' ? DG.loin.find(o => o.x === x && o.y === y) : null) || null;
const _mobFreeK = mobFree; mobFree = (x, y) => { if (!_mobFreeK(x, y)) return false; const a = CO.s && coVoit(); return !a || a.x !== x || a.y !== y; };
function coBouge(d) {
  if (!coIci() || d.fl !== DG.fl) return; const a = coVoit();
  for (const [id, x, y, vu] of d.l) {
    const o = DG.mobs.find(o => o.id === id); if (!o || (o.x === x && o.y === y)) continue; const n = Math.abs(o.x - x) + Math.abs(o.y - y); if (coMien(o, a) && n < 4) continue;
    if (x !== o.x) o.face = x > o.x ? 'right' : 'left'; if (n <= 3) { o.fx = o.x; o.fy = o.y; o.t = 0; o.stepF = 11; } else { o.fx = x; o.fy = y; o.t = 1; } o.x = x; o.y = y; o.cd = Math.max(o.cd, 20); if (o.amb) o.amb = 0; if (vu && !o.seen) o.alert = tick; o.seen = vu; o.last = tick;
  }
}
function coDisparus(d) {
  if (!save.dun || d.fl !== save.dun.fl) return; let porte = 0;
  for (const id of d.l) {
    if (!save.dun.gone.includes(id)) save.dun.gone.push(id); CO.vu.add(id); CO.ids?.delete(id); delete CO.pris[id]; if (!DG) continue;
    const i = DG.mobs.findIndex(o => o.id === id), o = DG.mobs[i]; if (o) { if (o.gate) porte = 1; DG.mobs.splice(i, 1); if (DG.chaser === o) DG.chaser = null; } if (id === 'victime') { NPCS.donjon = NPCS.donjon.filter(n => n.id !== id); DG.help = null; } if (id.startsWith('fk')) DG.fakes = (DG.fakes || []).filter(p => 'fk' + p !== id);
  }
  if (porte && !d.muet) coDit(`${d.name} a ouvert un passage.`);
}
const coTout = () => { CO.envoi = {}; };
setInterval(() => { // positions des Échos que j'anime, Échos battus, dresseurs vaincus
  if (!coIci()) return; const a = coVoit();
  if (a && !lock) { const l = []; for (const o of DG.mobs) if (CO.ids.has(o.id) && !o.still && !o.boss && coMien(o, a)) { const k = o.x + ',' + o.y; if (CO.envoi[o.id] !== k) { CO.envoi[o.id] = k; l.push([o.id, o.x, o.y, o.seen ? 1 : 0]); } } else delete CO.envoi[o.id]; if (l.length) coPost('mobs', { l }); }
  const la = new Set(DG.mobs.map(o => o.id)), l = []; for (const id of CO.ids) if (!la.has(id)) { CO.ids.delete(id); l.push(id); }
  for (const id of save.dun.gone) if (!CO.vu.has(id)) { CO.vu.add(id); if (!/^(c\d+|boss\d*|mir\d+|rune.*)$/.test(id) && !l.includes(id)) l.push(id); } if (l.length) coPost('gone', { l });
  for (const n of NPCS.donjon || []) if (n.trainer && save.flags[n.id] && !CO.drap.has(n.id)) { CO.drap.add(n.id); coPost('drapeau', { f: n.id }); }
}, 200);

// un Écho déjà attaqué par l'allié ne se combat pas deux fois ; s'il fuit, les blessures restent
const coPrendre = id => new Promise(res => { const t = setTimeout(() => { CO.rep = null; res({ ok: 1, r: 1 }); }, 2500); CO.rep = d => { if (d.m !== id) return; clearTimeout(t); CO.rep = null; res(d); }; coPost('prendre', { m: id }); });
const _mobFightK = mobFight;
mobFight = async o => {
  if (coAttend()) { await coPret(); if (CO.file.length || !DG?.mobs.includes(o)) return; }
  if (!coIci() || o.tame || (!o.boss && !CO.ids.has(o.id))) return _mobFightK(o);
  if (o.boss) return coGardien(o);
  const r = await coPrendre(o.id); if (!DG) return;
  if (!r.ok) { o.rest = tick + 180; o.hold = 1; if (r.parti) { coDisparus({ fl: DG.fl, l: [o.id], muet: 1 }); return; } CO.pris[o.id] = 1; return say(`${coAmi()?.name || 'Ton allié'} se bat déjà contre lui.`, 900); }
  const c = CO.combat = { o, r: r.r, fin: r.r }; try { return await _mobFightK(o); } finally { CO.combat = null; if (CO.s && DG?.mobs.includes(o)) coPost('lacher', { m: o.id, r: c.fin }); }
};
const _battleK = battle;
battle = async o => {
  if (CO.gard && o.boss && CO.s) return coCombat(o);
  const c = CO.combat; if (c && o.wild && !o.boss && c.r < 1) o.wild.hp = Math.max(1, Math.min(o.wild.hp, Math.round(stat(o.wild, 'hp') * c.r)));
  const r = await _battleK(o); if (c && o.wild) c.fin = Math.max(.01, o.wild.hp / stat(o.wild, 'hp')); return r;
};

// ---------- à terre : l'autre a une minute pour te relever. Les deux à terre, ou un gardien perdu : défaite normale pour chacun
const _dunLoseK = dunLose;
dunLose = async () => { const a = coAmi(); if (CO.gard || !coIci() || !a?.on || a.terre) { if (CO.s) { if (!CO.gard) coPost('terre'); coFinie(); } CO.gard = 0; return _dunLoseK(); } if (CURMOB) { CURMOB.rest = tick + 400; CURMOB.hold = 1; CURMOB.seen = 0; } return coATerre(); };
async function coATerre(deja) {
  const j = coMoi(), a = coAmi(); if (!deja) coPost('terre'); j.terre = deja ? j.terre : Date.now() + 60000; j.hp = 0; netSend(true); music('defaite');
  const el = document.createElement('div'); el.id = 'coterre'; el.setAttribute('role', 'status'); el.innerHTML = `<b>Tu es à terre</b><p>${esc(a.name)} peut te relever en venant à côté de toi. Tes Échos reprendront 30 % de leurs PV.</p><span></span><button class="btn center" type="button">Abandonner l'ascension</button>`; document.body.append(el);
  const r = await new Promise(res => {
    const fin = v => { clearInterval(iv); CO.terre = null; res(v); }, iv = setInterval(() => { const s = Math.ceil((j.terre - Date.now()) / 1000); el.querySelector('span').textContent = coAmi()?.on ? `${Math.max(0, s)} secondes` : `${a.name} est déconnecté, ${Math.max(0, s)} secondes`; if (s < -4) fin('tombe'); }, 200); CO.terre = (v, par) => { CO.par = par; fin(v); };
    const b = el.querySelector('button'); b.onclick = () => { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Sûr ? Tu rentres au dernier palier'; return; } coPost('quitter'); fin('tombe'); };
  }); el.remove();
  if (r !== 'debout') { coFinie(); return _dunLoseK(); }
  j.terre = 0; for (const m of save.team) m.hp = Math.max(m.hp, Math.ceil(stat(m, 'hp') * .3)); flash = tick; sfx('niveau.ogg', .4); music(mapMusic()); updateHUD(true); netSend(true); await say(`${CO.par} te tend la main. Tes Échos se relèvent avec toi.`, 1400);
}
function coSecours() { const a = coAmi(); if (!a?.terre) return coRange('aide'); coBillet('aide', { titre: a.name, texte: 'est à terre. Va à côté, puis relève ton allié.', dur: Math.max(1000, a.terre - Date.now()), boutons: [['Le rejoindre', () => { const o = coVoit(); if (o) coMarche(o.x, o.y); return false; }, ''], ['Relever', () => { coReleve(); return false; }, 'gold']] }); }
function coReleve() { const o = coVoit(); if (!coAmi()?.terre || !o) return; if (coLoin(o) > 2) return coDit('Trop loin. Approche-toi.'); coPost('releve'); }
function coMarche(x, y) { if (!coLibre()) return; const p = findPath(x, y, true); if (p) { P.path = p; P.goal = null; P.repath = 0; marker = { x, y, t: tick }; } else coDit("Le chemin n'est pas libre."); }
const _playerMenuK = playerMenu; playerMenu = async o => { const a = coAmi(); return a?.terre && (o.id === a.id || o.name === a.name) ? coReleve() : _playerMenuK(o); };

// ---------- votes : monter, gardien, fuite
function coVote(d) {
  CO.vote = d; const moi = d.oui.includes(net.id), a = coAmi(), n = `${d.oui.length} prêt${d.oui.length > 1 ? 's' : ''} sur 2`, pal = save.dun?.fl % 10 === 0 && save.map === 'donjon', w = DG?.mobs.find(o => o.boss);
  const T = { monter: ["Monter d'un étage", pal ? `Sauvegarder au palier ${save.dun.fl} et rentrer, tous les deux ?` : save.map === 'donjon' && save.dun.fl % 10 === 5 ? 'Monter ensemble à la Halte ?' : `Monter ensemble à l'étage ${save.dun?.fl + 1} ?`], boss: ['Commencer le boss', `${w ? SP[w.sp].name + ', ' : ''}étage ${save.dun?.fl}. Il a quatre fois plus de PV que seul. Soignez-vous avant. Si toute l'équipe tombe, vous perdez l'ascension.`], fuite: ['Fuir le gardien', 'Arrêter le combat sans rien perdre ?'] }[d.quoi];
  if (!T) return; coRange('appel'); sfx('ding.wav', .35);
  coBillet('vote', { titre: T[0], texte: T[1], etat: moi ? `${n}. On attend ${a?.name}.` : n, dur: Math.max(500, d.left), boutons: moi ? [['Annuler', () => coPost('vote', { quoi: d.quoi, oui: 0 })]] : [
    ['Oui', () => { if (d.quoi !== 'fuite' && !coLibre() && !coMenuPortail()) { const p = $('#cobox [data-id=vote] small'); if (p) p.textContent = "Termine d'abord ce que tu fais."; return false; } coPost('vote', { quoi: d.quoi, oui: 1 }); return false; }, 'gold'], ['Non', () => { coPost('vote', { quoi: d.quoi, oui: 0 }); }]] });
}
async function coSeulOuPas(titre) { // l'allié n'est pas là : on ne reste jamais coincé
  const a = coAmi(), s = a.off ? Math.max(0, Math.ceil((a.off - Date.now()) / 1000)) : 0;
  const c = await menu([{ html: `<span>Attendre ${esc(a.name)}<small>Sa place reste libre encore ${s} s</small></span>`, value: 0, cls: 'gold center' }, { html: '<span>Continuer seul<small>Tu quittes le groupe, tu gardes tout</small></span>', value: 1, cls: 'center' }], { cols: 2, title: titre }); if (c) coQuitte(); return c;
}
const coVoteMonter = () => { coPost('vote', { quoi: 'monter', oui: 1, x: P.x, y: P.y }); };
const _stairsK = stairsEvent;
stairsEvent = async () => {
  if (coAttend()) { await coPret(); if (CO.file.length) return; }
  if (!coIci()) return _stairsK(); if (CO.vote) return;
  if (DG.mobs.some(o => o.boss) || npcs().some(n => n.trainer && !save.flags[n.id])) return say("Le gardien de l'étage vous barre la route. Battez-le d'abord.");
  if (!coAmi().on) { if (await coSeulOuPas(`Portail, étage ${DG.fl}`)) return _stairsK(); return; }
  const fl = DG.fl, pal = fl % 10 === 0;
  while (coIci()) {
    const c = await menu([{ html: pal ? "<span>Sauvegarder et rentrer à deux<small>Une clé pour chaque maison</small></span>" : `<span>Monter à deux<small>${fl % 10 === 5 ? 'La Halte des Dresseurs vous attend' : `Étage ${fl + 1}, ${esc(THEMES[fl + 1].name)}`}</small></span>`, value: 'go', cls: 'gold center' }, { label: 'Utiliser un objet', value: 'item', cls: 'center' }, { label: 'Rester ici', value: 0, cls: 'center' }, { html: '<span>Quitter le groupe<small>Tu continues seul, chacun garde tout</small></span>', value: 'seul', cls: 'center' }], { title: `Portail, étage ${fl}` });
    if (c === 'item') { await useOutside(); continue; } if (c === 'seul') { coQuitte(); return _stairsK(); } if (c === 'go') coVoteMonter(); return;
  }
};
const _haltePortalK = haltePortal;
haltePortal = async () => {
  if (coAttend()) { await coPret(); if (CO.file.length) return; }
  if (!CO.s || !save.dun?.co || CO.trans) return _haltePortalK(); if (CO.vote) return; if (!coAmi().on) { if (await coSeulOuPas('Portail')) return _haltePortalK(); return; }
  const n = save.dun.fl + 1, c = await menu([{ html: `<span>Monter à deux<small>Étage ${n}, ${esc(THEMES[n].name)}</small></span>`, value: 1, cls: 'gold center' }, { label: 'Rester à la Halte', value: 0, cls: 'center' }], { cols: 1, title: 'Portail' }); if (c) coVoteMonter();
};
async function coGardien(o) {
  o.rest = tick + 240; o.hold = 1; if (CO.vote || CO.gard) return; if (!coAmi().on) { if (await coSeulOuPas("Gardien de l'étage")) { o.rest = 0; return _mobFightK(o); } return; }
  coPost('vote', { quoi: 'boss', oui: 1, seul: 1, x: P.x, y: P.y }); await sleep(250); // les deux joueurs répondent
}
function coGo(reprise) {
  const o = DG?.mobs.find(o => o.boss); if (!o || !CO.s) { CO.gard = 0; return; } P.path = null; CO.reprise = reprise; o.warned = 1; CO.gard = 1;
  return script(async () => { try { await _mobFightK(o); } finally { CO.gard = 0; CO.reprise = 0; delete o.keep; o.rest = tick + 300; coDuoFerme(); } });
}

// ---------- panneau du groupe, repères au sol et sur la minicarte
function coPan() {
  let b = $('#cogrp'); const a = coAmi(); if (!CO.s || !a) { b?.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'cogrp'; b.innerHTML = '<img alt=""><div><b></b><i class="pv"><u></u></i><small></small></div><div class="cb"><button class="btn center" type="button" data-p title="Touche P">Signaler</button><button class="btn center" type="button" data-q>Quitter</button></div>'; ($('#gbar') || $('#party')).after(b);
    b.querySelector('[data-p]').onclick = e => { e.target.blur(); coSignal(1); }; const q = b.querySelector('[data-q]'); q.onclick = () => { q.blur(); if (!q.dataset.s) { q.dataset.s = 1; q.textContent = 'Sûr ?'; setTimeout(() => { delete q.dataset.s; q.textContent = 'Quitter'; }, 3000); return; } if (CO.duo || CO.terre) return; coQuitte(); coDit('Tu as quitté le groupe. Tu continues seul.'); }; }
  const o = net.others[a.id], v = coVoit(), s = t => Math.max(0, Math.ceil((t - Date.now()) / 1000)), e = !a.on ? `Déconnecté, ${s(a.off || 0)} s` : a.terre ? `À terre, ${s(a.terre)} s` : !v ? 'Sur un autre étage' : o.b ? 'En combat' : coLoin(v) <= 2 ? 'À côté de toi' : `À ${coLoin(v)} cases`;
  const k = [a.name, e, a.hp, o?.c, o?.cs].join('|'); if (b.dataset.k === k) return; b.dataset.k = k; if (o) b.querySelector('img').src = skinURL(cosSkinOf(o)); b.querySelector('b').textContent = a.name; b.querySelector('small').textContent = e; const u = b.querySelector('u'); u.style.width = (a.hp ?? 100) + '%'; u.style.background = hpCol((a.hp ?? 100) / 100); b.classList.toggle('mal', !a.on || !!a.terre);
}
let coPing0 = 0;
function coSignal(ici) { if (!CO.s || performance.now() - coPing0 < 900) return; coPing0 = performance.now(); const p = !ici && hover && walkable(...hover) ? hover : [P.x, P.y]; coPost('ping', { x: p[0], y: p[1] }); }
DEFBINDS.w_ping = 'p'; BINDNAMES.w_ping = 'Signaler un endroit (à deux)'; SET.binds.w_ping ||= 'p'; applySettings();
const _openInfoK = openInfo; openInfo = w => w === 'ping' ? coSignal() : _openInfoK(w);
setInterval(() => {
  if (!save?.team?.length || mode === 'title') return; const c = save.dun?.co;
  if (c && !CO.s && !c.seul && !CO.trans) coRetour(); // page rechargée ou réseau revenu
  if (CO.s && !CO.trans && !lock && mode === 'world' && (save.dun?.co?.s !== CO.s.s || !['donjon', 'halte'].includes(save.map))) { coPost('quitter', { s: CO.s.s }); coFinie(); return; } // sorti de la tour
  if (!CO.s) return coPan(); coPan(); const t = save.team, hp = Math.round(t.reduce((q, m) => q + m.hp, 0) / t.reduce((q, m) => q + stat(m, 'hp'), 0) * 100); if (hp !== CO.hp) { CO.hp = hp; coPost('vie', { hp }); }
}, 500);
const _drawWorldK = drawWorld;
drawWorld = function () {
  _drawWorldK(); if (!CO.s || mode === 'title') return; const T = 16 * Z, now = performance.now(), a = coVoit();
  for (const p of CO.pings = CO.pings.filter(p => now - p.t < 6000)) { const k = (now - p.t) % 1000 / 1000, x = p.x * T - cam.x + T / 2, y = p.y * T - cam.y + T * .75; g.strokeStyle = `rgba(127,231,210,${1 - k})`; g.lineWidth = Z; g.beginPath(); g.ellipse(x, y, T * (.2 + k * .7), T * (.1 + k * .35), 0, 0, 7); g.stroke(); const b = Math.round(Math.abs(Math.sin(now / 200)) * 3) * Z; g.fillStyle = '#0d1b22'; g.fillRect(x - 2 * Z, y - 19 * Z - b, 4 * Z, 13 * Z); g.fillStyle = '#7fe7d2'; g.fillRect(x - Z, y - 18 * Z - b, 2 * Z, 7 * Z); g.fillRect(x - Z, y - 9 * Z - b, 2 * Z, 2 * Z); }
  if (!a) return; const x = a.px * Z - cam.x + T / 2, y = a.py * Z - cam.y + T / 2, m = 22 * Z; // flèche au bord de l'écran vers l'allié
  if (x > 0 && y > 0 && x < cv.width && y < cv.height) return; const cx = cv.width / 2, cy = cv.height / 2, r = Math.atan2(y - cy, x - cx), q = Math.min((cx - m) / Math.abs(Math.cos(r) || 1e-6), (cy - m) / Math.abs(Math.sin(r) || 1e-6)), X = Math.round(cx + Math.cos(r) * q), Y = Math.round(cy + Math.sin(r) * q);
  g.save(); g.translate(X, Y); g.rotate(Math.round(r / (Math.PI / 4)) * Math.PI / 4); g.fillStyle = '#0d1b22'; for (let i = 0; i < 5; i++) g.fillRect((i - 1) * 2 * Z - Z, (-5 + i) * Z - Z, 2 * Z + 2 * Z, (10 - 2 * i) * Z + 2 * Z); g.fillStyle = coAmi().terre ? '#f0998a' : '#7fe7d2'; for (let i = 0; i < 5; i++) g.fillRect((i - 1) * 2 * Z, (-5 + i) * Z, 2 * Z, (10 - 2 * i) * Z); g.restore();
};
const _drawMiniK = drawMini;
drawMini = function (f) {
  _drawMiniK(f); if (!CO.s || !save?.team.length || (!f && tick % 2)) return; const c = $('#mini canvas'), x = c.getContext('2d'), S = MINI.s, W = c.width, H = c.height, pt = (tx, ty, col, n) => { const X = clamp(Math.round(MINI.ox + tx * S + S / 2), 5, W - 5), Y = clamp(Math.round(MINI.oy + ty * S + S / 2), 5, H - 5); x.fillStyle = '#0d1b22'; x.fillRect(X - n - 1, Y - n - 1, n * 2 + 2, n * 2 + 2); x.fillStyle = col; x.fillRect(X - n, Y - n, n * 2, n * 2); };
  const a = coVoit(); if (a) pt(a.px / 16, a.py / 16, coAmi().terre ? (tick % 30 < 15 ? '#f0998a' : '#fff') : '#e9fffa', 3); const now = performance.now(); for (const p of CO.pings) if ((now - p.t) % 600 < 350) pt(p.x, p.y, '#7fe7d2', 2);
};

// ---------- combat du gardien à deux
const coI = () => Math.max(0, CO.duo.v.p.findIndex(p => p.id === net.id)), coNom = m => m.n || SP[m.id].name, coAct = p => p.team[p.act];
function coDuoRecu(d) { if (d.annule || d.fuite) { CO.dq.push(d); coDuoStop(); return; } CO.dq.push(d); if (CO.duo?.menu) coDuoStop(); }
function coDuoStop() { const m = CO.duo?.menu; if (m) { CO.duo.menu = null; m(null); } }
function coDuoFerme() { $('#duo')?.remove(); CO.duo = null; CO.dq = []; }
async function coCombat(o) {
  const f = o.wild, fl = o.floor; if (!CO.reprise) {
    if (!f.kd) adapt(f, fl, 'boss');
    coPost('pret', { team: save.team.map(m => ({ id: m.id, n: m.name || m.n || '', lvl: m.lvl, bon: m.bon, moves: m.moves, hp: m.hp, mp: curMp(m), mpm: maxMp(m), dis: m.foreign && m.lvl > obeyCap(m) ? 1 : 0 })), bag: save.bag, kd: f.kd, pvSolo: stat(f, 'hp'), skin: save.skin, boss: { id: f.id, lvl: f.lvl, moves: f.moves, bon: f.bon } });
  }
  mode = 'battle'; P.path = null; music('boss' + fl); netSend(true); let d; const t0 = Date.now(); while (!(d = CO.dq.shift())) { if (Date.now() - t0 > 20000) return 'run'; await sleep(60); }
  if (d.annule) { coDit(d.text || "Le combat n'a pas commencé."); return 'run'; }
  coDuoOuvre(d.v, fl); const D = CO.duo; D.n = d.n; await Promise.race([Promise.all(d.v.p.flatMap(p => p.team.map(m => loadMon(m.id))).concat(loadMon(d.v.boss.id))), sleep(3000)]); seen(d.v.boss.id); store();
  await coLog(CO.reprise ? 'Tu reprends ta place dans le combat.' : `${SP[d.v.boss.id].name} se dresse devant vous deux.`, 1100); let r = d.v.fin;
  while (!r) {
    while ((d = CO.dq.shift())) { if (d.fuite) { r = 'run'; await coLog('Vous reculez ensemble. Le gardien ne vous suit pas.', 1200); break; } for (const e of d.ev) await coJoue(e, d.v); D.v = d.v; D.n = d.n; D.recu = Date.now(); coSac(d.v); coDuoMaj(); if (d.v.fin) { r = d.v.fin; break; } }
    if (r) break; const p = D.v.p[coI()];
    if (D.v.qui === coI()) { const c = await coChoix(p); if (c && !CO.dq.length) { coPost('act', { n: D.n, c }); D.act.innerHTML = ''; const t = Date.now(); while (!CO.dq.length && Date.now() - t < 4000) await sleep(50); if (!CO.dq.length) CO.s && coPost('retour', { s: CO.s.s }); } }
    else { coDuoAttente(); await sleep(80); }
    if (!CO.s && !CO.dq.length) { r = 'run'; break; }
  }
  coSac(D.v); const seulFin = coAmi()?.sorti; if (r !== 'run') await coBilan(r);
  if (r === 'win') { const p = D.v.p[coI()], m = save.team[p.act]?.hp > 0 ? save.team[p.act] : save.team.find(m => m.hp > 0); $('#duo').remove(); if (m) { B = { foe: { ...f, hp: 0 }, me: m, floor: fl, dh: { me: m.hp, foe: 0 }, st: { me: {}, foe: {} }, anim: {} }; try { await gainXp(); } finally { B = null; } } gMission('battre', { types: SP[f.id].types }); gPts(10); gain(`Gardien ${SP[f.id].name} vaincu à deux`, 'ko'); if (seulFin) coFinie(); }
  return r;
}
// l'équipe et le sac du combat reviennent dans la vraie sauvegarde après chaque action
function coSac(v) { const p = v.p.find(p => p.id === net.id); if (!p) return; p.team.forEach((x, i) => { const m = save.team[i]; if (m && m.id === x.id) { m.hp = clamp(x.hp, 0, stat(m, 'hp')); m.mp = clamp(x.mp, 0, maxMp(m)); } }); for (const k in p.bag) if (save.bag[k] > p.bag[k]) save.bag[k] = p.bag[k]; store(); }

function coDuoOuvre(v, fl) {
  $('#duo')?.remove(); const el = document.createElement('div'); el.id = 'duo'; el.innerHTML = `<div class="dfr frame"><ol class="ordre"></ol><div class="dsc"><canvas width="768" height="324"></canvas><div class="plate dboss"><div class="nm"><span></span><em></em></div><div class="types"></div><div class="hp"><i></i></div><div class="num"></div></div><div class="annonce hidden"></div></div><div class="dj"></div><div class="dbas"><div class="dlog" role="log" aria-live="polite"></div><div class="dact"></div></div></div>`; document.body.append(el);
  CO.duo = { v, fl, el, act: el.querySelector('.dact'), log: el.querySelector('.dlog'), c: el.querySelector('canvas').getContext('2d'), an: {}, pv: { b: v.boss.hp, 0: coAct(v.p[0]).hp, 1: coAct(v.p[1]).hp }, recu: Date.now(), num: [] };
  el.querySelector('.dj').innerHTML = v.p.map((p, j) => `<section class="dcar ${p.id === net.id ? 'moi' : ''}"><img class="dre" src="${skinURL(p.id === net.id ? cosMoi() : net.others[p.id] ? cosSkinOf(net.others[p.id]) : IMG['walk/' + p.skin] ? p.skin : SKINS[0])}" alt=""><img class="ech" alt=""><div><div class="nm"><b>${esc(p.name)}</b><span></span><em></em></div><div class="hp"><i></i></div><div class="mp"><i></i></div><div class="bas"><span class="pv"></span><span class="pm"></span><span class="pts"></span></div></div></section>`).join(''); coDuoMaj();
}
const coNb = n => Math.round(n).toLocaleString('fr-FR');
function coDuoMaj() {
  const D = CO.duo; if (!D?.el.isConnected) return; const v = D.v, el = D.el, b = v.boss, w = (e, r) => { e.style.width = clamp(r, 0, 1) * 100 + '%'; };
  el.querySelector('.ordre').innerHTML = [...v.p.map((p, j) => [j, p.name + (p.id === net.id ? ' (toi)' : ''), !p.parti && p.team.some(m => m.hp > 0)]), [9, 'Gardien', 1]].map(([j, n, ok]) => `<li class="${(D.joue ?? v.qui) === j ? 'on' : ''} ${ok ? '' : 'out'}">${esc(n)}</li>`).join('') + `<li class="tn">Tour ${v.tour}<b></b></li>`;
  const B0 = el.querySelector('.dboss'); B0.querySelector('.nm span').textContent = 'Gardien ' + SP[b.id].name; B0.querySelector('.nm em').textContent = 'N.' + b.lvl; w(B0.querySelector('.hp i'), b.hp / b.max); B0.querySelector('.hp i').style.background = hpCol(b.hp / b.max); B0.querySelector('.num').textContent = `${coNb(b.hp)} / ${coNb(b.max)} PV`; const ty = tags(SP[b.id].types); if (B0.dataset.t !== ty) { B0.dataset.t = ty; B0.querySelector('.types').innerHTML = ty; }
  const a = el.querySelector('.annonce'), t = []; if (v.annonce) t.push(v.annonce.k === 'zone' ? "Vous vise tous les deux, 55 % des PV" : `Vise ${v.p[v.annonce.j].name}, 75 % des PV`); if (v.soin) t.push('Se soigne : enlevez-lui 10 %'); if (v.fissure) t.push(`Fissure ${TYPES[v.fissure][0]}`); a.classList.toggle('hidden', !t.length); a.innerHTML = t.map((x, i) => `<span class="${i || !v.annonce ? '' : 'dan'}">${esc(x)}</span>`).join('');
  el.querySelectorAll('.dcar').forEach((c, j) => { const p = v.p[j], m = coAct(p); c.classList.toggle('on', (D.joue ?? v.qui) === j); c.classList.toggle('out', !!p.parti); c.classList.toggle('vise', v.annonce?.k === 'zone' || v.annonce?.j === j); const im = c.querySelector('.ech'), ic = icon(m.id); if (im.src !== ic) im.src = ic; c.querySelector('.nm span').textContent = p.parti ? 'parti' : coNom(m); c.querySelector('.nm em').textContent = 'N.' + m.lvl; const hp = c.querySelector('.hp i'); w(hp, m.hp / m.max); hp.style.background = hpCol(m.hp / m.max); w(c.querySelector('.mp i'), m.mp / m.mpm); c.querySelector('.pv').textContent = `${m.hp}/${m.max} PV`; c.querySelector('.pm').textContent = `${m.mp}/${m.mpm} PM`; c.querySelector('.pts').innerHTML = p.team.map(m => `<i class="${m.hp > 0 ? '' : 'ko'}"></i>`).join(''); });
}
async function coLog(t, ms = 750) { const D = CO.duo; if (!D?.el.isConnected) return; const p = document.createElement('p'); p.textContent = t; D.log.append(p); while (D.log.childElementCount > 5) D.log.firstChild.remove(); D.log.scrollTop = 1e6; await sleep(CO.dq.length > 1 ? ms / 2 : ms); }
const coTouche = (k, d, ty) => { const D = CO.duo; D.an[k] = { t: tick, k: 'hit', ty }; D.num.push({ k, t: tick, s: d }); };
async function coJoue(e, v) { // un événement du serveur : une phrase, une animation
  const D = CO.duo, n = j => D.v.p[j].name, N = j => `${coNom(coAct(D.v.p[j]))} de ${n(j)}`, g0 = SP[D.v.boss.id].name, ef = x => x > 1 ? ' Super efficace !' : x > 0 && x < 1 ? ' Peu efficace.' : '';
  if (e.t === 'coup') { D.joue = e.j; D.an[e.j] = { t: tick, k: 'lunge' }; coDuoMaj(); return coLog(`${N(e.j)} utilise ${e.k === 'lutte' ? 'Lutte' : MOVES[e.k][0]}.`, 500); }
  if (e.t === 'touche') { D.v.boss.hp = e.hp; coTouche('b', '-' + coNb(e.d), e.ty); sfx('kick.ogg', .35); coDuoMaj(); return coLog(`${coNb(e.d)} PV en moins pour ${g0}.${e.fissure ? ' En plein dans la fissure !' : ef(e.e)}${e.crit ? ' Coup critique !' : ''}`); }
  if (e.t === 'rate') return coLog(e.j === undefined ? `${g0} rate son coup.` : "Raté.", 650);
  if (e.t === 'effet') { D.an[e.moi ? e.j : 'b'] = { t: tick, k: 'stat', up: e.up }; return coLog(`${e.st === 'atk' ? "L'attaque" : 'La défense'} de ${e.moi ? N(e.j) : g0} ${e.up ? 'monte' : 'baisse'}.`); }
  if (e.t === 'tourboss') { D.joue = 9; coDuoMaj(); return sleep(250); }
  if (e.t === 'boss') { D.an.b = { t: tick, k: 'lunge' }; return coLog(e.genre === 'zone' ? `${g0} déchaîne ${MOVES[e.k]?.[0] || 'Lutte'} sur vous deux !` : `${g0} ${e.genre === 'marque' ? 'frappe de toutes ses forces' : 'attaque'} ${n(e.j)} avec ${MOVES[e.k]?.[0] || 'Lutte'}.`, 600); }
  if (e.t === 'second') return coLog(`Il se retourne aussitôt.`, 400); if (e.t === 'couvre') return coLog(`${n(e.j)} se jette devant ${n(e.a)} et prend la moitié du coup.`);
  if (e.t === 'recu') { const m = coAct(D.v.p[e.j]); m.hp = e.hp; coTouche(e.j, '-' + e.d, e.ty); sfx('kick.ogg', .3); coDuoMaj(); return coLog(`${N(e.j)} perd ${e.d} PV.${e.garde ? ' Sa garde a tenu.' : ef(e.e)}`); }
  if (e.t === 'ko') { D.an[e.j] = { t: tick, k: 'ko' }; sfx('crumble.ogg', .35); return coLog(`${N(e.j)} est K.O.`, 900); }
  if (e.t === 'change') { D.v.p[e.j].act = e.i; D.an[e.j] = { t: tick, k: 'in' }; coDuoMaj(); return coLog(`${n(e.j)} envoie ${coNom(coAct(D.v.p[e.j]))}${e.libre ? ', sans perdre son tour' : ''}.`); }
  if (e.t === 'objet') { D.joue = e.j; D.v.p = v.p; D.num.push({ k: e.q, t: tick, s: ITEMS[e.it]?.[0] || 'Objet', c: '#8ff08a' }); sfx('niveau.ogg', .3); coDuoMaj(); return coLog(`${n(e.j)} utilise ${ITEMS[e.it]?.[0] || 'un objet'}${e.i < 0 ? ` sur l'équipe de ${n(e.q)}` : ` sur ${coNom(v.p[e.q].team[e.i])}${e.q !== e.j ? `, l'Écho de ${n(e.q)}` : ''}`}.`); }
  if (e.t === 'garde') { D.joue = e.j; coDuoMaj(); return coLog(e.qui === 'allie' ? `${n(e.j)} se prépare à couvrir ${n(1 - e.j)}.` : `${n(e.j)} se protège.`); }
  if (e.t === 'desobeit') return coLog(`${N(e.j)} fait la sourde oreille.`); if (e.t === 'auto') return coLog(`${n(e.j)} tarde. Son Écho se débrouille seul.`, 500); if (e.t === 'part') return coLog(`${n(e.j)} a quitté le combat. ${g0} perd la force prise pour deux.`, 1300);
  if (e.t === 'soin') { D.num.push({ k: 'b', t: tick, s: '+' + coNb(e.h), c: '#8ff08a' }); D.v.boss.hp = e.hp; coDuoMaj(); return coLog(`${g0} récupère ${coNb(e.h)} PV. Il ne pourra plus le refaire.`, 1100); } if (e.t === 'soinrate') return coLog(`Vous brisez sa concentration. ${g0} ne se soigne pas !`, 1100);
  if (e.t === 'palier') { D.an.b = { t: tick, k: 'stat', up: 1 }; sfx('Growl1.wav', .35); return coLog(e.n === 1 ? `${g0} durcit sa garde. Une fissure ${TYPES[e.ty][0]} s'ouvre : frappez avec ce type !` : e.n === 2 ? `${g0} entre en rage. Ses coups s'alourdissent, et il en prépare un sur vous deux. Protégez-vous !` : `${g0} rassemble sa brume pour se soigner. Enlevez-lui 10 % de ses PV à vous deux pendant ce tour !`, 2000); }
  if (e.t === 'annonce') { sfx('Growl1.wav', .25); return coLog(e.k === 'zone' ? `${g0} prend son élan. Le prochain coup vous touchera tous les deux.` : `${g0} fixe ${n(e.j)}. Le prochain coup sera terrible.`, 1300); }
  if (e.t === 'tour') { D.joue = null; return; }
}

// ---------- choix du joueur : même navigation que le reste du jeu (flèches, Espace, Échap)
function coMenu(items, { cols = 2, retour = false, titre = '' } = {}) {
  const D = CO.duo; return new Promise(res => {
    D.act.innerHTML = titre ? `<div class="btitle">${esc(titre)}</div>` : ''; const t0 = performance.now(), fin = v => { if (D.menu !== res2) return; D.menu = null; curMenu = null; sfx('menu.ogg', .2); D.act.innerHTML = ''; res(v); }, res2 = () => { curMenu = null; D.act.innerHTML = ''; res(null); }; D.menu = res2;
    if (retour) items = [...items, { label: 'Retour', value: null, cls: 'center' }]; D.act.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    const bs = items.map(it => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (it.cls || ''); b.innerHTML = it.html || esc(it.label); b.disabled = !!it.disabled; b.onclick = () => { if (performance.now() - t0 > 250) fin(it.value); }; D.act.append(b); return b; });
    let sel = Math.max(0, items.findIndex(i => !i.disabled)); const maj = () => { bs.forEach((b, i) => b.classList.toggle('sel', i === sel)); bs[sel]?.scrollIntoView({ block: 'nearest' }); }; maj();
    curMenu = { key(k) { if (performance.now() - t0 < 250) return; const d = { left: -1, right: 1, up: -cols, down: cols }[k]; if (d) { if (items[sel + d]) sel += d; maj(); } else if (k === 'a' && !items[sel].disabled) fin(items[sel].value); else if (k === 'b' && retour) fin(null); } };
  });
}
async function coChoix(p) {
  const D = CO.duo, j = coI(), o = D.v.p[1 - j], la = o && !o.parti && coAct(o).hp > 0, n = D.n, m = coAct(p), perime = () => D.n !== n || CO.dq.length; D.joue = null; coDuoMaj();
  if (m.hp <= 0) { const i = await coEcho(p, 'Qui prend la suite ?', false, x => x.hp > 0, 0); if (i !== null) return { k: 'change', i }; if (perime()) return null; return coChoix(p); }
  while (!perime()) {
    const c = await coMenu([{ label: 'Attaquer', value: 'coup', cls: 'c-red center' }, { html: `<span>Sac<small>${p.obj < 3 ? `${3 - p.obj} objet${p.obj < 2 ? 's' : ''} sur 3` : 'Plus d\'objet ce combat'}</small></span>`, value: 'sac', cls: 'center', disabled: p.obj >= 3 }, { label: 'Changer', value: 'change', cls: 'center', disabled: !p.team.some((x, i) => i !== p.act && x.hp > 0) }, { html: '<span>Se protéger<small>Moitié des dégâts, +5 PM</small></span>', value: 'garde', cls: 'center' }, { html: `<span>Couvrir ${esc(o?.name || '')}<small>La moitié du coup pour toi</small></span>`, value: 'couvre', cls: 'center', disabled: !la }, { html: '<span>Fuir à deux<small>Il faut deux oui</small></span>', value: 'fuite', cls: 'center', disabled: !o || o.parti }], { cols: 3, titre: `À toi. Que doit faire ${coNom(m)} ?` });
    if (c === null) return null;
    if (c === 'garde') return { k: 'garde', qui: 'soi' }; if (c === 'couvre') return { k: 'garde', qui: 'allie' }; if (c === 'fuite') { coPost('vote', { quoi: 'fuite', oui: 1 }); await sleep(300); continue; }
    if (c === 'coup') {
      const l = m.moves.filter(k => MOVES[k]), pu = l.filter(k => mpCost(k) <= m.mp), b = D.v.boss;
      const k = await coMenu([...l.map(k => { const [nom, t, pw] = MOVES[k], e = pw ? eff(t, SP[b.id].types) : 1, fi = t === D.v.fissure; return { html: `<span><i class="ty" style="background:${TYPES[t][1]}"></i>${esc(nom)}<small>${mpCost(k)} PM${pw ? `, ${fi ? 'dans la fissure' : e > 1 ? 'super efficace' : e < 1 ? 'peu efficace' : 'normal'}` : ', effet'}</small></span>`, value: k, disabled: mpCost(k) > m.mp, cls: fi ? 'gold' : '' }; }), ...(pu.length ? [] : [{ label: 'Lutte', value: 'lutte', cls: 'center' }])], { cols: 2, retour: true, titre: 'Quelle attaque ?' }); if (k) return { k: 'coup', mv: k }; continue;
    }
    if (c === 'change') { const i = await coEcho(p, 'Changer prend ton tour', true, (x, i) => x.hp > 0 && i !== p.act, 1); if (i !== null) return { k: 'change', i }; continue; }
    const its = Object.keys(p.bag).filter(k => p.bag[k] > 0 && ITEMS[k]); if (!its.length) { await coLog('Ton sac ne contient aucun soin.', 600); continue; }
    const it = await coMenu(its.map(k => ({ html: `<img src="img/items/${ITEM_ICON[k]}.png" alt=""><span>${esc(ITEMS[k][0])} x${p.bag[k]}<small>${esc(ITEMS[k][1])}</small></span>`, value: k })), { cols: 2, retour: true, titre: 'Un objet prend ton tour' }); if (!it) continue;
    const q = o && !o.parti ? await coMenu([{ label: 'Pour mon équipe', value: 1, cls: 'center' }, { label: `Pour ${o.name}`, value: 2, cls: 'gold center' }], { cols: 2, retour: true, titre: ITEMS[it][0] }) : 1; if (!q) continue; const qi = q === 1 ? j : 1 - j, F = ITEM_FX[it] || {};
    if (F.team) return { k: 'objet', it, q: qi, i: 0 }; const i = await coEcho(D.v.p[qi], ITEMS[it][0], true, x => it === 'plume' ? x.hp <= 0 : F.mana ? x.hp > 0 && x.mp < x.mpm : x.hp > 0 && x.hp < x.max, 1); if (i !== null) return { k: 'objet', it, q: qi, i };
  }
  return null;
}
const coEcho = (p, titre, retour, ok) => coMenu(p.team.map((m, i) => ({ html: `<img src="${icon(m.id)}" alt=""><span>${esc(coNom(m))}<small>${m.hp}/${m.max} PV, ${m.mp} PM</small></span>`, value: i, disabled: !ok(m, i) })), { cols: 3, retour, titre });
function coDuoAttente() { const D = CO.duo, v = D.v, s = Math.max(0, Math.ceil((v.left - (Date.now() - D.recu)) / 1000)), p = v.p[v.qui], t = p ? `${p.name} réfléchit, ${s} s` : ''; if (D.act.dataset.a !== t || !D.act.childElementCount) { D.act.dataset.a = t; D.act.innerHTML = `<div class="btitle">${esc(t)}</div>`; } }
async function coBilan(r) {
  const D = CO.duo, v = D.v, tot = Math.max(1, v.p.reduce((s, p) => s + p.deg, 0)); music(r === 'win' ? 'victoire' : 'defaite'); D.act.innerHTML = ''; const b = document.createElement('div'); b.className = 'dfin frame';
  b.innerHTML = `<h2>${r === 'win' ? 'Gardien vaincu' : 'Vos Échos sont tombés'}</h2><p>${v.tour} tour${v.tour > 1 ? 's' : ''}. ${r === 'win' ? "Pièces, expérience et coffre royal pour chacun, 10 points pour la guilde." : 'Vous rentrez tous les deux au dernier palier.'}</p><div class="dcon">${v.p.map(p => `<section><b>${esc(p.name)}</b><i class="pv"><u style="width:${Math.round(p.deg / tot * 100)}%"></u></i><dl><dt>Dégâts</dt><dd>${coNb(p.deg)} (${Math.round(p.deg / tot * 100)}&nbsp;%)</dd><dt>Soins</dt><dd>${coNb(p.soins)} PV</dd><dt>Échos relevés</dt><dd>${p.releves}</dd><dt>Coups reçus</dt><dd>${coNb(p.recu)}</dd></dl></section>`).join('')}</div><button class="btn gold center" type="button">Continuer</button>`;
  D.el.append(b); await new Promise(res => { const fin = () => { curMenu = null; clearTimeout(t); res(); }, t = setTimeout(fin, 30000); b.querySelector('button').onclick = fin; setTimeout(() => { curMenu = { key: k => { if (k === 'a' || k === 'b') fin(); } }; }, 500); });
}
// scène : le gardien au fond, vos deux Échos devant
function coDessin() {
  const D = CO.duo; if (!D?.el.isConnected) return; const tn = D.el.querySelector('.tn b'), tl = D.v.qui < 2 && !D.v.fin ? `, ${Math.max(0, Math.ceil((D.v.left - Date.now() + D.recu) / 1000))} s` : ''; if (tn && tn.textContent !== tl) tn.textContent = tl; const c = D.c, v = D.v, im = IMG['bg/' + (THEMES[D.fl]?.bg || 'cavern')] || IMG['bg/cavern']; c.imageSmoothingEnabled = false; if (im) c.drawImage(im, 0, 0, 768, 324); else { c.fillStyle = '#1d343d'; c.fillRect(0, 0, 768, 324); } c.fillStyle = '#10182870'; c.fillRect(0, 0, 768, 324);
  const pos = { b: [585, 206, 3], 0: [150, 296, 2.4], 1: [330, 314, 2.4] }, el = k => D.an[k] ? tick - D.an[k].t : 999;
  for (const k of ['b', 0, 1]) {
    const p = k === 'b' ? null : v.p[k], m = p ? coAct(p) : v.boss, sh = monSheet(m.id); let [x, y, s] = pos[k]; if (!sh || p?.parti) continue; const a = D.an[k], t = el(k), ko = m.hp <= 0; if (ko && !(a?.k === 'ko' && t < 24)) continue;
    c.fillStyle = '#0006'; c.beginPath(); c.ellipse(x, y - 6, 22 * s, 5 * s, 0, 0, 7); c.fill(); if (p && (D.joue ?? v.qui) === k) { c.strokeStyle = '#7fe7d2'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - 6, 25 * s, 6 * s, 0, 0, 7); c.stroke(); } if (p && (v.annonce?.k === 'zone' || v.annonce?.j === k)) { c.strokeStyle = `rgba(216,69,47,${.5 + Math.sin(tick / 8) * .4})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - 6, 29 * s, 7.5 * s, 0, 0, 7); c.stroke(); }
    if (a?.k === 'hit' && t < 26 && Math.floor(t / 4) % 2) continue; if (a?.k === 'lunge' && t < 14) x += (p ? 1 : -1) * Math.sin(t / 14 * Math.PI) * 34; if (a?.k === 'in' && t < 16) x -= (16 - t) * 12; const S = 64 * s, dy = a?.k === 'ko' ? t * 4 : Math.round(Math.sin(tick / 25 + (p ? k : 2)) * 2);
    c.save(); if (a?.k === 'ko') { c.beginPath(); c.rect(0, 0, 768, y); c.clip(); c.globalAlpha = Math.max(0, 1 - t / 24); } c.drawImage(sh, p ? 64 : 0, 0, 64, 64, Math.round(x - S / 2), Math.round(y - S + dy), S, S); c.restore();
    if (a?.k === 'stat' && t < 36) { c.fillStyle = a.up ? '#f0998a99' : '#6ea0d899'; for (let i = 0; i < 5; i++) c.fillRect(x - S / 3 + i * S / 7, y - 20 - ((t * 3 + i * 25) % 110), 6, 16); }
    if (p) { c.font = `16px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const w = c.measureText(p.name).width + 12; c.fillStyle = '#0d1b22d0'; c.fillRect(Math.round(x - w / 2), y - S - 14, w, 20); c.fillStyle = p.id === net.id ? '#7fe7d2' : '#efe4c8'; c.fillText(p.name, x, y - S + 2); }
  }
  c.textAlign = 'center'; c.font = `24px ${FONT}`; D.num = D.num.filter(n => tick - n.t < 60); for (const n of D.num) { const [x, y, s] = pos[n.k], t = tick - n.t, Y = y - 64 * s * .6 - t * .8; c.fillStyle = '#0d1b22'; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) c.fillText(n.s, x + a, Y + b); c.fillStyle = n.c || '#fff1de'; c.fillText(n.s, x, Y); }
}
const _drawK = draw; draw = function () { _drawK(); if (CO.duo) coDessin(); };

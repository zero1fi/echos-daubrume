// Échos d'Aubrume : moteur des histoires (arcs.js), choix mémorisés, souvenirs jouables, étages secrets, carnet.
// Chargé en dernier. Tout ce que le joueur a vécu est dans save.q :
//   s : étapes faites par arc, c : choix par arc, d : choses vues, o : ce qui est ouvert, p : pièces souvenir, vt : vérités sur Aldric
const Q = { run: 0, play: null, sent: 0, flags: new Set(), free: [], lamps: [], sync: 0 };
const ARC = Object.fromEntries(ARCS.map(a => [a.id, a]));

// ---------- sauvegarde : création et réparation, une ancienne partie garde tout
function qs() {
  const q = save.q && typeof save.q === 'object' && !Array.isArray(save.q) ? save.q : (save.q = {});
  if (Q.ok === q) return q;
  for (const k of ['s', 'c', 'd', 'o']) if (!q[k] || typeof q[k] !== 'object' || Array.isArray(q[k])) q[k] = {};
  for (const k of ['p', 'vt']) if (!Array.isArray(q[k])) q[k] = [];
  for (const k in q.c) if (!Array.isArray(q.c[k])) delete q.c[k];
  for (const k in q.s) { const a = ARC[k]; if (!a || !(q.s[k] >= 0)) delete q.s[k]; else q.s[k] = Math.min(a.etapes.length, Math.floor(q.s[k])); }
  if (!q.v) {
    q.v = 1;
    if ((save.best || 0) >= 10) { for (const n in NOUVELLES) if (save.story?.['pal' + n] || save.best > +n) q.d['n' + n] = 1; q.d.vieux = 1; } // partie d'avant les histoires : un mot au prochain passage au village
  }
  return Q.ok = q;
}
const qHas = (arc, k) => !!qs().c[arc]?.includes(k);
function qNext(a) { const q = qs(); let i = q.s[a.id] || 0; while (a.etapes[i]?.si && !a.etapes[i].si(q.c)) i++; return i; }
const qDone = a => qNext(a) >= a.etapes.length && (qs().s[a.id] || 0) > 0;
const qStarted = a => (qs().s[a.id] || 0) > 0;

// pas de sauvegarde au milieu d'une scène : si la page est fermée, la scène reprend au début, sans récompense en double
const _storeQ = store; store = function () { if (Q.run || Q.play) return; return _storeQ(); };
const _netSendQ = netSend; netSend = function (f) { if (Q.play) return; return _netSendQ(f); };
const _openInfoQ = openInfo; openInfo = w => { if (!Q.play) return _openInfoQ(w); };

// ---------- apparences
function qSkin(s) {
  if (!s) return SKINS[0];
  if (s === 'tilio') { for (const k of ['walk/', 'face/']) if (!IMG[k + 'tilio'] && IMG[k + 'postboy']?.width) IMG[k + 'tilio'] = recolor(IMG[k + 'postboy'], [150, 1, 1]); return IMG['walk/tilio'] ? s : 'postboy'; }
  if (s.includes('~')) { const [b, v] = s.split('~'); for (const k of ['walk/', 'face/']) if (!IMG[k + s] && IMG[k + b]?.width) IMG[k + s] = recolor(IMG[k + b], SKINVAR[+v % SKINVAR.length]); return IMG['walk/' + s] ? s : IMG['walk/' + b] ? b : SKINS[0]; }
  return IMG['walk/' + s] ? s : SKINS[0];
}
const qNpcs = () => (NPCS[save.map] ||= []);
const qOff = n => { const l = qNpcs(), i = l.indexOf(n); if (i >= 0) l.splice(i, 1); };
function qActor(name, skin, x, y, role) { const sk = qSkin(skNom(name, skin)), n = actor(name, sk, x, y, 'down'); FACES[name] = sk; delete n.nolabel; n.role = role || ''; n.q = 1; qNpcs().push(n); return n; }

// ---------- lecture d'une scène
function qCond(c, id) { // a/b : l'un ou l'autre, & : les deux, ! : l'inverse, arc:choix : un autre arc
  return c.split('&').every(t => {
    const neg = t[0] === '!'; if (neg) t = t.slice(1); const [a, ks] = t.includes(':') ? t.split(':') : [id, t];
    const ok = ks.split('/').some(k => (a === id && Q.flags.has(k)) || qHas(a, k)); return neg ? !ok : ok;
  });
}
const qLines = t => t.split('\n').map(l => l.trim()).filter(Boolean);
const qParts = new Set(['???', 'Sacha, déjà loin', 'Enfant']);
function qTxt(l) {
  l = l.replaceAll('{nom}', save.name || 'Toi'); const m = l.match(/^([^«»!?]{2,24}?) : /);
  return m && (FACES[m[1]] || qParts.has(m[1])) ? l : l.replaceAll(' : ', '\u00a0: ');
}
const QCMD = {
  async duel(x, n, k, ...nom) {
    const N = nom.join(' ') || x.arc.who; for (const f of ['gagne', 'perdu']) Q.flags.delete(f);
    const r = await fightHere(N, rivalTeam(+n, +k)); Q.flags.add(r === 'win' ? 'gagne' : 'perdu');
    if (r !== 'win') for (const m of save.team) if (m.hp <= 0) m.hp = Math.max(1, Math.round(stat(m, 'hp') * .25)); // un duel d'histoire ne met jamais fin à l'ascension
    CS.cam = [x.x, x.y];
  },
  coeur(x) { emote(x.n || P, 'heart', 2000); amb('coeurs'); }, point(x) { emote(x.n || P, 'dots', 2000); return sleep(900); }, note(x) { emote(x.n || P, 'note', 1800); }, excl(x) { emote(x.n || P, '!', 1000); return sleep(500); },
  don(x, k, n = 1) { qKeep(s => { s.bag[k] = (s.bag[k] || 0) + +n; }); },
  pieces(x, n) { qKeep(s => { s.coins = (s.coins || 0) + +n; }); },
  paye(x, n) { qKeep(s => { s.coins = Math.max(0, (s.coins || 0) - n); }); sfx('coinecho.wav', .3); },
  blesse(x, n) { for (const m of save.team) if (m.hp > 0) m.hp = Math.max(1, Math.round(m.hp - stat(m, 'hp') * n / 100)); },
  soin() { for (const m of save.team) { m.hp = stat(m, 'hp'); m.mp = maxMp(m); } sfx('niveau.ogg', .3); gain('Tes Échos sont soignés', 'aide'); },
  async part(x) { if (!x.n) return; for (const n of [x.n, ...x.gens]) { n.hide = 1; qOff(n); } x.n = null; x.gens = []; x.left = 1; await sleep(300); },
  async ech(x, sp, dx, dy) { if (sp === 'off') { CS.mons = []; return; } if (sp === '*') sp = pick(THEMES[DG?.fl || 1].pool); await loadMon(sp); const s = qNear(x.x + +dx, x.y + +dy); CS.mons.push({ sp, x: s[0], y: s[1], fx: s[0], fy: s[1], t: 1, face: 'left', nolabel: true }); },
  async sauts() { for (let i = 0; i < 4; i++) { for (const m of CS.mons) hop(m); sfx('hop.ogg', .15); await sleep(240); } },
  async coeurs() { const l = CS.mons.length ? CS.mons : [P]; for (const m of l) { if (m !== P) hop(m); emote(m, 'heart', 2000); } amb('coeurs'); await sleep(700); },
  prop(x, k) { CS.props.push({ k, x: x.x, y: x.y, bob: 1 }); },
  piece(x, k) { const q = qs(); if (q.p.includes(k)) return; q.p.push(k); gainPere(`Souvenir : ${PIECES[k][0]}`); },
  verite(x, k) { const q = qs(); if (q.vt.includes(k)) return; q.vt.push(k); gainPere("Ça, tu ne le savais pas sur ton père"); },
  ouvre(x, k) { qs().o[k] = 1; gain('Un passage secret est ouvert', 'pere'); Q.sync = 0; if (DG?.fl === SECRETS[k].fl) DG.qDoor = 0; },
  tenue(x, s) { save.skins ||= []; if (save.skins.includes(s)) return QCMD.pieces(x, 250); save.skins.push(s); gain('Nouvelle tenue dans ta garde-robe', 'aide'); },
  son(x, f) { sfx(f, .4); }, async noir() { await fade(() => sleep(500)); },
  async gris() { cv.style.filter = 'grayscale(1) contrast(1.1)'; await sleep(900); cv.style.filter = ''; },
  raccourci() { if (!DG) return; const s = [[0, 1], [1, 0], [-1, 0], [0, 2], [2, 0], [0, -1]].map(([a, b]) => [DG.stairs[0] + a, DG.stairs[1] + b]).find(([x, y]) => walkable(x, y)); if (s) { Object.assign(P, { x: s[0], y: s[1], tx: s[0], ty: s[1], prog: 0, moving: false }); save.x = s[0]; save.y = s[1]; CS.cam = null; } },
  suit() { qs().o.suit = 1; }, suitplus() { delete qs().o.suit; },
  async echo(x, sp, k) { if (sp === '*') sp = pick(THEMES[DG?.fl || 1].pool); const m = mkMon(evoId(sp, lvlHere(+k)), lvlHere(+k)), full = save.team.length >= 6; await loadMon(m.id); await joinTeam(m); qSnap(s => { const c = JSON.parse(JSON.stringify(m)); if (s.team.length < 6 && !full) s.team.push(c); else (s.box ||= []).push(c); }); },
  montre(x) { if (!x.n) { const s = qNear(x.x, x.y); x.n = qActor(x.arc.who, x.arc.skin, s[0], s[1], x.arc.role); } },
  f(x, k) { return QF[k](x); },
};
// ce que donne une histoire n'est jamais perdu si l'ascension échoue : c'est aussi écrit dans la copie de départ
function qSnap(fn) { if (!save.snap) return; try { const s = JSON.parse(save.snap); fn(s); save.snap = JSON.stringify(s); } catch (e) { console.error(e); } }
function qKeep(fn) { fn(save); qSnap(fn); }
function qNear(x, y) { const ok = (a, b) => walkable(a, b) && !(a === P.x && b === P.y) && !CS.mons.some(m => m.x === a && m.y === b); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [0, 2], [-2, 0], [0, -2]]) if (ok(x + a, y + b)) return [x + a, y + b]; return [x, y]; }

async function qRead(text, x) {
  const L = qLines(text); let on = true;
  for (let i = 0; i < L.length; i++) {
    const l = L[i];
    if (l[0] === '[') { const c = l.slice(1, -1); on = !c || qCond(c, x.arc.id); continue; }
    if (!on) continue;
    if (l[0] === '!') { const [k, ...a] = l.slice(1).split(' '); await QCMD[k](x, ...a); continue; }
    if (l.startsWith('? ')) {
      const opts = []; while (L[i + 1]?.[0] === '=') opts.push(L[++i].slice(1).split('|').map(s => s.trim()));
      const c = await menu(opts.map(([k, a, b, p]) => ({ html: `<span>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}</span>`, value: k, disabled: !!p && !qCan(p) })), { cols: 1, title: qTxt(l.slice(2)) });
      if (c) (qs().c[x.arc.id] ||= []).includes(c) || qs().c[x.arc.id].push(c); continue;
    }
    await say(qTxt(l));
  }
}
const qCan = p => p[0] === 'p' ? (save.coins || 0) >= +p.slice(1) : (save.bag[p.slice(2)] || 0) > 0;

// une étape, du début à la fin. Une erreur ne bloque jamais le joueur.
async function qScene(ev) {
  const { arc, i, st } = ev, x = { arc, x: ev.x, y: ev.y, n: ev.n, gens: ev.gens || [] }; Q.flags.clear(); Q.run = 1;
  try {
    await cin(async () => {
      CS.cam = [ev.x, ev.y]; if (x.n) { qFace(x.n); emote(x.n, '!', 900); await sleep(450); }
      await qRead(st.t, x);
    });
  } catch (e) { console.error('histoire', arc.id, i, e); } finally {
    Q.run = 0; cv.style.filter = ''; const q = qs(); q.s[arc.id] = i + 1;
    if (!x.left) { if (st.ap && x.n) x.n.talk = () => qRead(st.ap, x); else for (const n of [x.n, ...x.gens]) if (n) qOff(n); }
    if (qDone(arc) && !arc.cat) gain(`Histoire terminée : ${arc.nom}`, 'aide'); Q.sync = 0; store();
  }
}
function qFace(n) { const dx = P.x - n.x, dy = P.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down'; }

// ---------- qui est à cet étage
function qFloor(fl) {
  const cand = ARCS.map(arc => ({ arc, i: qNext(arc) })).map(o => ({ ...o, st: o.arc.etapes[o.i] })).filter(o => o.st && !o.st.map);
  const home = cand.filter(o => o.st.fl === fl), hap = HAPS[fl] && !hapDone(HAPS[fl][0]);
  if (home.length < 2 && !(home.length && hap) && !THEMES[fl].boss && fl !== 99 && fl !== CFG.special.horreur) { // quelqu'un qu'on a raté plus bas peut encore se montrer ici
    const late = cand.filter(o => !o.arc.cat && o.st.fl < fl && fl <= (o.st.to || (o.st.fl < 50 ? 49 : 99))).sort((a, b) => a.st.fl - b.st.fl)[0]; if (late) home.push(late);
  }
  return home;
}
function qSpot(used) { for (let k = 0; k < 24; k++) { const s = spotFar(k < 16 ? 5 : 3, k < 16 ? 14 : 20); if (s && used.every(u => Math.abs(u[0] - s[0]) + Math.abs(u[1] - s[1]) > 4)) return s; } return null; }
function qPut(o, used) {
  const { st, arc } = o, solo = !st.obj && !st.cache && !st.muet && (st.solo || arc.who); let s = st.map ? [st.x, st.y] : null;
  if (!solo) { s ||= qSpot(used) || spotFar(2, 20); if (!s) return null; return { ...o, x: s[0], y: s[1], gens: [] }; }
  const sk = solo === arc.who ? arc.skin : st.gens?.find(g => g[0] === solo)?.[1];
  const put = ([x, y]) => qActor(solo, sk, x, y, solo === arc.who ? arc.role : ''), n = s ? put(qNear(...s)) : safeSpot(p => put(used.length ? qSpot(used) || p : p), qOff);
  if (!n) { s = qSpot(used) || spotFar(2, 20); return s ? { ...o, x: s[0], y: s[1], gens: [] } : null; }
  const gens = (st.gens || []).filter(g => g[0] !== solo).map(([a, b, dx, dy]) => { const p = qNear(n.x + dx, n.y + dy); return qActor(a, b, p[0], p[1]); });
  return { ...o, x: n.x, y: n.y, n, gens };
}
function qSpawn() {
  const fl = DG.fl, used = DG.hapS ? [[DG.hapS.x, DG.hapS.y]] : []; DG.q = [];
  for (const o of qFloor(fl)) { const e = qPut(o, used); if (e) { DG.q.push(e); used.push([e.x, e.y]); } }
  // ceux qu'on a déjà rencontrés ici sont restés là, tant que leur histoire n'est pas allée plus loin
  for (const arc of ARCS) { const k = qs().s[arc.id] || 0, st = arc.etapes[k - 1]; if (st?.ap && st.fl === fl) { const e = qPut({ arc, i: k - 1, st }, used); if (e?.n) { const x = { arc, x: e.x, y: e.y, n: e.n, gens: [] }; e.n.talk = () => qRead(st.ap, x); used.push([e.x, e.y]); } } }
  const s = DG.q.find(e => e.st.sent); Q.sent = s ? { t: tick + 200, s: s.st.sent, fl } : 0;
  if (qs().o.suit && fl > 71 && fl < 78 && fl !== 77) { const L = { 72: "Séraphin : Ce désert, on y a perdu Basile deux heures. Il était derrière nous. Il se cachait pour rire.", 73: "Séraphin : Aldric ronflait. Il disait que c'était moi. J'ai fini par le croire.", 74: "Séraphin : Il ne faut pas toucher ce lac. Je l'ai touché. Ne le touche pas.", 75: "Séraphin : Si le sol bouge, c'est normal, la montagne dort. Ne chante pas ici. Enfin, toi tu peux, moi je chante trop faux.", 76: "Séraphin : Il y a un bon rocher pour s'asseoir, après le virage. On y avait mangé tous les trois. Basile avait oublié le pain." }; script(async () => { for (const m of save.team) if (m.hp > 0) m.hp = Math.min(stat(m, 'hp'), m.hp + Math.round(stat(m, 'hp') * .2)); await say(L[fl], 2600); }); }
}
folExtra = () => qs().o.suit ? 'monk~2' : null;

// ---------- étages secrets
for (const [id, s] of Object.entries(SECRETS)) {
  MAPS['sec_' + id] = { name: s.nom, bg: s.bg, rows: s.rows, warp: () => null, signs: {}, objs: [...s.choses.map((c, i) => ({ k: c[0], x: c[1], y: c[2], act: `q_${id}_${i}`, label: c[3] })), { k: 'stone', x: s.sortie[0], y: s.sortie[1], act: 'q_sortie', label: 'Remonter' }] };
  prepMap(MAPS['sec_' + id]); NPCS['sec_' + id] = [];
  s.choses.forEach((c, i) => {
    BUILD_ACT[`q_${id}_${i}`] = async () => {
      const q = qs(), k = `s_${id}_${i}`; if (q.d[k]) return say(`${c[3]}. Tu as déjà fouillé ici, et tu n'as rien raté.`);
      const x = { arc: { id, who: '' }, x: P.x, y: P.y, gens: [] }; Q.flags.clear(); Q.run = 1;
      try { await qRead(c[4], x); } catch (e) { console.error('secret', id, i, e); } finally { Q.run = 0; q.d[k] = 1; CS.cam = null; store(); }
    };
  });
}
const qSec = () => save?.map?.startsWith('sec_') ? SECRETS[save.map.slice(4)] : null;
BUILD_ACT.q_sortie = async () => {
  const r = qs().ret; sfx('temple_bell.mp3', .3);
  if (!save.dun) return fade(() => place('tour', 11, 14, 'down'));
  await fade(() => { if (!DG || DG.fl !== save.dun.fl) buildFloor(); const a = r && r[0] === save.dun.fl ? r.slice(1) : DG.start; place('donjon', a[0], a[1], 'down'); if (!walkable(P.x, P.y)) place('donjon', DG.start[0], DG.start[1], 'down'); });
};
async function qEnter(id) {
  const s = SECRETS[id]; await say(s.porte);
  const c = await menu([{ html: '<span>Entrer<small>Rien ne t\'attaque, là-dedans</small></span>', value: 1 }, { label: 'Plus tard', value: 0, cls: 'center' }], { cols: 1, title: 'Un passage secret' });
  if (!c) return; qs().ret = [DG.fl, P.x, P.y]; qs().d['vu_' + id] = 1; for (const [sp] of s.mons || []) await loadMon(sp);
  await fade(() => place('sec_' + id, ...s.at, 'up')); floorTitleQ(s.nom);
}
function floorTitleQ(t) { const el = $('#floortitle'), [a, b] = t.split(', '); el.innerHTML = `<small>${esc(a)}</small><b>${esc((b || a).replace(/^./, c => c.toUpperCase()))}</b>`; el.className = ''; void el.offsetWidth; el.className = 'show'; }
const _musicQ = music; music = n => { const s = qSec(); if (s && ['village', 'donjon'].includes(n) && mode !== 'battle') n = s.music; return _musicQ(n); };

// ---------- portes de la tour : revenir vers ceux qu'on a ratés
const _menuQ = menu;
menu = async (items, o = {}) => {
  const top = save?.cycle ? 90 : save?.ckpt || 0;
  if (o.title !== 'Tour de Brume' || top < 20 && !(top >= 10 && save?.cycle)) return _menuQ(items, o);
  while (true) {
    const c = await _menuQ([...items, { html: "<span>Revenir sur d'anciens étages<small>Des gens y sont peut-être encore</small></span>", value: 'q_vieux', cls: 'center' }], o); if (c !== 'q_vieux') return c;
    const l = []; for (let f = 11; f <= top - 9; f += 10) { const w = worldOf(f), n = qLeft(w.n); l.push({ html: `<span>${esc(w.name)}<small>Étage ${f}. ${n ? "Quelqu'un que tu n'as pas croisé" : 'Tu y connais tout le monde'}</small></span>`, value: f }); }
    const f = await _menuQ(l, { cols: 1, cancel: true, title: 'Anciens étages' }); if (f) return f;
  }
};
const qLeft = w => ARCS.filter(a => { const st = a.etapes[qNext(a)]; return st?.fl && Math.ceil(st.fl / 10) === w; }).length;

// ---------- au village et à Nocturne
function qTown() {
  const q = qs(), m = save.map;
  for (const l of [NPCS.bourg, NPCS.nuit]) for (let i = l.length; i--;) if (l[i].q) l.splice(i, 1);
  Q.town = [];
  for (const arc of ARCS) { const i = qNext(arc), st = arc.etapes[i]; if (st?.map === m && (save.best || 0) >= (st.from || 0) && (!st.attend || st.attend(q.c))) { const e = qPut({ arc, i, st }, []); if (e) Q.town.push(e); } }
  for (const v of VOISINS) if (v.map === m && (q.s[v.arc] || 0) >= v.n && (save.best || 0) && !qNpcs().some(n => n.name === v.who)) { const s = qNear(v.x, v.y), n = qActor(v.who, v.skin, s[0], s[1]); n.lines = () => [v.t[(v.k = (v.k ?? -1) + 1) % v.t.length]]; }
  Q.free = m === 'bourg' && qDone(ARC.douze) && q.c.douze?.some(k => k !== 'partir' && k !== 'chaine') ? LIBRES.map(([sp, x, y]) => { loadMon(sp); return { sp, x, y, fx: x, fy: y, t: 1, face: 'left', nolabel: true }; }) : [];
  const nb = ARCS.filter(a => !a.cat && qDone(a)).length * 2 + ARCS.filter(a => a.cat && qDone(a)).length;
  const mp = MAPS.bourg; Q.lamps = m === 'bourg' ? LUMIERES.filter(([x, y]) => '.F=,'.includes(mp.rows[y]?.[x]) && !mp.block.has(x + ',' + y)).slice(0, nb) : [];
}
async function qNews() {
  const q = qs(), st = save.story || {}, todo = Object.keys(NOUVELLES).map(Number).filter(n => !q.d['n' + n] && (st['pal' + n] || (save.best || 0) > n)); if (!todo.length) return false;
  for (const n of todo) q.d['n' + n] = 1; const L = NOUVELLES[Math.max(...todo)];
  await sleep(300); for (const l of L) await say(qTxt(l)); return true;
}

// ---------- boucle
function qTick() {
  if (!save?.team?.length || FF.on || INTRO.on || mode !== 'world') return;
  if (Q.play) return;
  qs(); const sec = qSec();
  if (sec) { if (CS.tint !== sec.tint) { CS.tint = sec.tint; CS.stars = sec.stars; Q.inSec = 1; } if (!CS.mons.length && sec.mons) { for (const [sp] of sec.mons) loadMon(sp); CS.mons = sec.mons.map(([sp, x, y]) => ({ sp, x, y, fx: x, fy: y, t: 1, face: x < 8 ? 'right' : 'left', nolabel: true, deco: 1 })); } if (tick % 28 === 0) for (const m of CS.mons) if (Math.random() < .5) { hop(m); m.face = Math.random() < .5 ? 'left' : 'right'; } }
  else if (Q.inSec && !lock) { Q.inSec = 0; CS.tint = null; CS.stars = false; CS.mons = []; }
  if (lock || msg || curMenu || B) return;
  if (save.map === 'bourg' || save.map === 'nuit') {
    if (Q.sync !== save.map + (save.best || 0)) { Q.sync = save.map + (save.best || 0); qTown(); }
    if (Q.free.length && tick % 70 === 0) { const m = pick(Q.free); hop(m); m.face = m.face === 'left' ? 'right' : 'left'; }
    if (P.moving) return;
    if (save.map === 'bourg' && !document.body.classList.contains('cine') && Object.keys(NOUVELLES).some(n => !qs().d['n' + n] && (save.story?.['pal' + n] || (save.best || 0) > +n))) return script(qNews);
    if (save.map === 'bourg' && qs().d.vieux === 1) { qs().d.vieux = 2; return script(async () => { await say("Vieil Armand : Bastien dit que des gens te demandent, dans la tour. Pas en haut. Aux étages que tu as traversés en courant."); await say("À la porte de la tour, tu peux maintenant revenir sur d'anciens étages. Ta place tout en haut est gardée."); }); }
    const e = (Q.town || []).find(e => Math.abs(P.x - e.x) + Math.abs(P.y - e.y) <= 1); if (e) { Q.town.splice(Q.town.indexOf(e), 1); return script(() => qScene(e)); }
    return;
  }
  Q.sync = 0;
  if (!DG || save.map !== 'donjon') return;
  if (DG.vie === DG.fl && DG.qv !== DG.fl) { DG.qv = DG.fl; return qSpawn(); }
  if (DG.qv !== DG.fl) return;
  if (DG.qDoor !== DG.fl) { DG.qDoor = DG.fl; const id = Object.keys(SECRETS).find(k => SECRETS[k].fl === DG.fl && qs().o[k]); if (id) { const s = qSpot((DG.q || []).map(e => [e.x, e.y])) || spotFar(2, 20); if (s) DG.qSec = { id, x: s[0], y: s[1], out: 1 }; } }
  if (Q.sent && Q.sent.fl === DG.fl && tick > Q.sent.t) { caption(Q.sent.s, 3200); Q.sent = 0; return; }
  if (P.moving) return;
  const d = DG.qSec; if (d) { const k = Math.abs(P.x - d.x) + Math.abs(P.y - d.y); if (k > 2) d.out = 1; else if (k <= 1 && d.out) { d.out = 0; return script(() => qEnter(d.id)); } }
  const e = (DG.q || []).find(e => Math.abs(P.x - e.x) + Math.abs(P.y - e.y) <= (e.n ? 2 : 1)); if (e) { DG.q.splice(DG.q.indexOf(e), 1); return script(() => qScene(e)); }
}
const _storyTickQ = storyTick; storyTick = () => { _storyTickQ(); qTick(); };

// ---------- dessin : lucioles au-dessus de ceux qui ont une histoire, lanternes du village, trappes
function qFly(x, y, col = '127,231,210', n = 3) {
  const T = 16 * Z, cx = x * T - cam.x + T / 2, cy = y * T - cam.y; if (cx < -T * 2 || cy < -T * 2 || cx > cv.width + T * 2 || cy > cv.height + T * 2) return;
  const r = T * .9; g.globalAlpha = .28 + Math.sin(tick / 22) * .1; g.drawImage(halo(col, .5), cx - r, cy - r, r * 2, r * 2); g.globalAlpha = 1;
  for (let i = 0; i < n; i++) { const a = tick / 38 + i * 2.1, X = Math.round(cx + Math.cos(a) * 7 * Z), Y = Math.round(cy + Math.sin(a * 1.4) * 5 * Z); g.fillStyle = `rgba(${col},${.55 + Math.sin(tick / 9 + i * 2) * .4})`; g.fillRect(X, Y, Z, Z); }
}
function qDraw() {
  if (!save?.team?.length || FF.on) return; const T = 16 * Z;
  if (qSec()) { // salle secrète : autour, il fait noir
    const m = map(), x0 = Math.round(-cam.x), y0 = Math.round(-cam.y), x1 = x0 + m.w * T, y1 = y0 + m.h * T, W = cv.width, H = cv.height;
    for (const [k, a] of [[0, 1], [.5, .55], [1, .3]]) { const d = Math.round(k * T); g.fillStyle = `rgba(9,14,20,${a})`; const l = x0 + d, t = y0 + d, rr = x1 - d, b = y1 - d; g.fillRect(0, 0, W, t); g.fillRect(0, b, W, H - b); g.fillRect(0, t, l, b - t); g.fillRect(rr, t, W - rr, b - t); }
  }
  if (Q.play) { for (const b of Q.play.buts) if (!b.fait && (!b.cache || b.aide)) qFly(b.x, b.y - .2, b.col || '255,214,120', 2); for (const [x, y] of Q.play.lamps || []) qLamp(x, y); return; }
  if (save.map === 'bourg') { for (const [x, y] of Q.lamps) qLamp(x, y); for (const m of Q.free) { m.t = Math.min(1.25, m.t + .05); drawMob(m, [], T); } if (qs().s.graine >= 2) qPlant(9, 11, qDone(ARC.graine) ? 3 : (save.best || 0) >= 70 ? 2 : 1); }
  if (CS.cam) return;
  if (save.map === 'bourg' || save.map === 'nuit') for (const e of Q.town || []) qFly(e.x, e.y - (e.n ? 1.4 : .3));
  if (save.map !== 'donjon' || !DG) return;
  for (const e of DG.q || []) qFly(e.x, e.y - (e.n ? 1.4 : .3));
  const d = DG.qSec; if (d) { const X = Math.round(d.x * T - cam.x), Y = Math.round(d.y * T - cam.y); g.fillStyle = '#0d1b22'; g.fillRect(X + 2 * Z, Y + 5 * Z, 12 * Z, 8 * Z); g.fillStyle = '#7fe7d2'; g.fillRect(X + 4 * Z, Y + 7 * Z, 8 * Z, Z); g.fillStyle = '#3fa596'; g.fillRect(X + 5 * Z, Y + 9 * Z, 6 * Z, Z); g.fillRect(X + 6 * Z, Y + 11 * Z, 4 * Z, Z); qFly(d.x, d.y, '127,231,210', 4); }
}
function qLamp(x, y) { const X = Math.round((x * 16 + 7) * Z - cam.x), Y = Math.round((y * 16 + 4) * Z - cam.y), r = 20 * Z; if (X < -r || Y < -r || X > cv.width + r || Y > cv.height + r) return; g.globalAlpha = .5 + Math.sin(tick / 30 + x) * .08; g.drawImage(halo('255,190,110', .45), X - r + Z, Y - r, r * 2, r * 2); g.globalAlpha = 1; g.fillStyle = '#3a2a20'; g.fillRect(X, Y + 2 * Z, 2 * Z, 9 * Z); g.fillRect(X - 2 * Z, Y - 4 * Z, 6 * Z, Z); g.fillRect(X - 2 * Z, Y + 2 * Z, 6 * Z, Z); g.fillStyle = '#ffd28a'; g.fillRect(X - Z, Y - 3 * Z, 4 * Z, 5 * Z); g.fillStyle = '#fff6d0'; g.fillRect(X, Y - Z, 2 * Z, 2 * Z); }
function qPlant(x, y, k) { const X = Math.round((x * 16 + 7) * Z - cam.x), Y = Math.round((y * 16 + 14) * Z - cam.y), R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(X + a * Z, Y + b * Z, w * Z, h * Z); }; R(-4, 0, 10, 2, '#6b4630'); R(0, -4 * k, 2, 4 * k, '#3f8f6a'); R(-2, -3, 2, 2, '#57b184'); if (k > 1) R(2, -6, 3, 2, '#57b184'); if (k > 2) { R(-2, -17, 6, 5, '#7fe7d2'); R(-4, -15, 10, 2, '#3fa596'); R(0, -16, 2, 3, '#fff6d0'); qFly(x, y - .9); } }
const _storyDrawQ = storyDraw; storyDraw = () => { _storyDrawQ(); qDraw(); };

// ---------- l'Écho libéré n'oublie pas : une fois par gardien (30, 60, 90), quand ça va mal
const _runTurnQ = runTurn;
runTurn = async act => {
  const r = await _runTurnQ(act), fl = B?.floor;
  if (r || !B?.boss || ![30, 60, 90].includes(fl) || B.foe.hp <= 0 || B.me.hp <= 0 || B.me.hp > stat(B.me, 'hp') * .35 || B.douze) return r;
  const c = qs().c.douze; if (!c?.length || c.includes('partir') || qs().d['dz' + fl]) return r;
  B.douze = 1; qs().d['dz' + fl] = 1; const n = ['Roc', 'Libre', 'Aldo'].find(k => c.includes(k)) || 'Un Écho avec une trace de chaîne au cou', h = Math.round(stat(B.me, 'hp') * .35), d = Math.round(stat(B.foe, 'hp') * .08);
  B.foe.hp = Math.max(1, B.foe.hp - d); B.dh.foe = B.foe.hp; B.me.hp = Math.min(stat(B.me, 'hp'), B.me.hp + h); B.dh.me = B.me.hp; sfx('kick.ogg', .5); flash = tick; hitNum('foe', '-' + d); hitNum('me', '+' + h, '#8ff08a');
  await say(`${n} surgit de la brume et se jette entre ${nm(B.me)} et le gardien ! Tu l'avais libéré. Il ne l'a pas oublié.`, 2600); return r;
};

// ======================================================================
// souvenirs jouables : tu es enfant, tu te déplaces, tu cherches
// ======================================================================
// buts : { x, y, run, cache (sans lueur), r (distance) }. Au bout d'un moment la lueur apparaît toute seule : impossible de rester coincé.
async function jouable(o) {
  const src = MAPS[o.src], id = 'souv_j_' + o.src, base = { map: save.map, x: save.x, y: save.y, dir: save.dir, skin: save.skin }, pp = { ...P }, lk = lock, cs = { cam: CS.cam };
  MAPS[id] = { ...src, name: 'Souvenir', objs: src.objs.filter(b => b.k !== 'farm' && b.act !== 'nell').map(b => ({ ...b, act: undefined, label: undefined })), warp: () => null, signs: {}, wild: null };
  prepMap(MAPS[id]); for (const b of MAPS[id].objs) if (b.deco) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) MAPS[id].block.delete((b.x + x) + ',' + (b.y + y));
  const S = Q.play = { buts: o.buts, lamps: [], fin: 0 }; NPCS[id] = [];
  const busy = async fn => { lock = 1; P.path = null; P.goal = null; try { await fn(); } finally { lock = 0; } };
  try {
    await fade(() => { save.map = id; save.skin = 'childactor'; Object.assign(P, { x: o.at[0], y: o.at[1], tx: o.at[0], ty: o.at[1], prog: 0, moving: false, dir: 'down', path: null, goal: null }); Object.assign(CS, { cam: null, tint: o.tint || null, stars: !!o.stars, mons: [], props: [], emotes: [], glow: null }); document.body.classList.add('souvenir'); music(o.music || 'maison'); drawMini(true); });
    lock = 1; if (o.debut) await o.debut(S); lock = 0;
    let t0 = performance.now(), hint = 0;
    while (o.buts.some(b => !b.fait)) {
      await (window.FAST ? Promise.resolve() : new Promise(r => setTimeout(r, 60)));
      const left = o.buts.filter(b => !b.fait), cur = o.ordre ? left.slice(0, 1) : left, dt = performance.now() - t0;
      if (o.tick) o.tick(S, cur);
      if (dt > 22000) for (const b of cur) b.aide = 1;
      if (o.indice && dt > 2500 && performance.now() - hint > 3200 && !P.moving) { hint = performance.now(); const b = cur[0]; caption(o.indice(Math.abs(P.x - b.x) + Math.abs(P.y - b.y)), 1500); }
      const b = window.FAST || dt > 150000 ? cur[0] : !P.moving && cur.find(b => Math.abs(P.x - b.x) + Math.abs(P.y - b.y) <= (b.r ?? 1)); if (!b) continue;
      await busy(async () => { b.fait = 1; await b.run(S); }); t0 = performance.now();
    }
    lock = 1; if (o.fin) await o.fin(S);
  } finally {
    await fade(() => { Object.assign(save, base); Object.assign(P, pp, { moving: false, prog: 0, path: null, goal: null, tx: pp.x, ty: pp.y }); delete MAPS[id]; delete NPCS[id]; Q.play = null; lock = lk; Object.assign(CS, { cam: cs.cam, tint: null, stars: false, mons: [], props: [], emotes: [], glow: null }); document.body.classList.remove('souvenir'); if (MAPS[save.map]) { drawMini(true); music(mapMusic()); } });
  }
}
const papa = (x, y, dir = 'down') => { const n = actor('Aldric', pereSkin(), x, y, dir); NPCS[save.map].push(n); return n; };
const byePapa = n => { const l = NPCS[save.map], i = l.indexOf(n); if (i >= 0) l.splice(i, 1); };
const seeMe = n => { qFace(n); P.dir = OPP[n.dir]; };

const QF = {
  // l'été, au village : trouver Aldric trois fois, en écoutant s'il pouffe de près ou de loin
  async cachecache() {
    const coin = (x, y, lines) => ({ x, y, cache: 1, r: 1, run: async () => { const s = qNear(x, y), n = papa(...s); seeMe(n); emote(n, '!', 900); sfx('hop.ogg', .3); await sleep(500); for (const l of lines) await say(l.replace('{k}', kidName())); emote(n, 'heart', 1400); await sleep(700); byePapa(n); } });
    await jouable({ src: 'bourg', at: [12, 9], tint: ['#ffd890', .12], ordre: 1,
      debut: async () => { await caption("Un après-midi d'été. Tu as compté jusqu'à dix, presque sans tricher.", 3000); await say("Aldric, quelque part : Tu ne me trouveras JAMAIS !"); await say("Il pouffe. Il n'a jamais su se cacher sans rire. Marche, et écoute."); },
      indice: d => d <= 3 ? 'Ça pouffe, tout près.' : d <= 6 ? 'Un petit rire étouffé.' : d <= 10 ? 'Tu entends quelque chose. Par là ?' : 'Il n\'y a que les grillons.',
      buts: [coin(8, 14, ["Aldric : Comment tu as fait ?! J'étais un roseau ! J'étais un EXCELLENT roseau !", "{k} : Les roseaux portent pas d'écharpe."]), coin(21, 7, ["Aldric : Bon. Derrière la maison, c'était facile. Je voulais te mettre en confiance."]), coin(2, 4, ["Aldric : Chut ! Baisse-toi ! ...Ah non, c'est toi que je devais fuir.", "{k} : T'es nul, papa.", "Aldric : Je suis très nul. Encore une ?"])],
      fin: async () => { await say("Vous avez joué jusqu'à ce que Maman appelle pour le dîner. Trois fois."); } });
  },
  // le soir où la brume était descendue : allumer les quatre lanternes pour qu'il retrouve le chemin
  async lanternes() {
    const L = [[7, 8], [14, 8], [10, 13], [13, 3]], T = ["Et d'une ! La flamme a failli s'éteindre, tu as mis ta main autour.", "Et de deux ! Tu t'es brûlé le pouce. Tu ne le diras pas à Maman.", "Et de trois ! Maintenant, on voit presque la rivière.", "Et de quatre ! C'est la dernière, au bord du chemin de la tour."]; let k = 0;
    await jouable({ src: 'bourg', at: [12, 9], tint: ['#0a1030', .55], stars: false, music: 'donjon2',
      debut: async () => { await caption('Un soir, la brume était descendue avant l\'heure du dîner.', 3000); await say("Ton père n'est pas rentré et Maman reste sur le pas de la porte, sans mettre son châle. Tu prends la boîte d'allumettes."); },
      buts: L.map(([x, y]) => ({ x, y, run: async S => { S.lamps.push([x, y]); sfx('flamey.ogg', .25); await say(T[k++], 1500); } })),
      fin: async () => {
        const n = papa(11, 1), s = [P.x, P.y]; CS.cam = [...s]; await pan(11.5, 3, 60); await walk(n, [[11, 4]], .6); emote(n, '!', 900); await sleep(600);
        await say("Aldric : Ça faisait une heure que je tournais en rond ! Je suis passé trois fois devant le même arbre. Et là, j'ai vu quatre petites lumières, toutes de travers."); emote(n, 'heart', 2000);
        await say("Aldric : C'est toi qui les as allumées ? Montre ton pouce. ...Ça pique, hein ? Moi aussi je me brûle à chaque fois. On ne dit rien à ta mère.");
      } });
  },
  // la veille du départ : faire son sac
  async sac() {
    const ob = (x, y, lines) => ({ x, y, run: async () => { sfx('ok.ogg', .3); for (const l of lines) await say(l); } });
    await jouable({ src: 'maison', at: [5, 7], tint: ['#ffb070', .12],
      debut: async S => { S.n = papa(8, 5, 'left'); await caption('La veille de son départ.', 2400); await say("Aldric : Tu veux m'aider ? Il me faut trois choses. Mes chaussettes, du bois sec, et quelque chose que j'oublie toujours."); },
      buts: [ob(4, 2, ["Les chaussettes de ton père sont dans l'armoire, et elles ont toutes des trous. Tu prends les moins pires."]), ob(6, 3, ["Tu choisis trois bûches près de la cheminée. Tu prends les plus jolies, pour qu'il pense à toi en les brûlant."]), ob(2, 4, ["Sous ton oreiller, il y a ton doudou, un Écho en tissu avec un bouton à la place de l'œil.", "Tu le glisses tout au fond du sac, sous les chaussettes. Tu ne le dis pas."])],
      fin: async S => { seeMe(S.n); await say("Aldric : Il est lourd, ce sac. Qu'est-ce que tu as mis là-dedans ?"); await say(`${kidName()} : Rien.`); emote(S.n, 'heart', 2200); await say("Il ouvre le sac, il soulève les chaussettes, et il reste penché dessus un bon moment. Puis il remet les chaussettes par-dessus."); await say('Aldric : Rien que des chaussettes. C\'est parfait. ...J\'ai une poussière dans l\'œil, moi. Va voir si la soupe est prête.'); } });
  },
  // une nuit dans le pré : six lucioles qui bougent
  async lucioles() {
    const free = () => { for (let i = 0; i < 60; i++) { const x = rand(3, 20), y = rand(8, 16); if (walkable(x, y)) return [x, y]; } return [12, 10]; }; let k = 0;
    const T = ['Et d\'une ! Elle chatouille !', "Aldric : Doucement ! Ferme les mains comme si tu tenais un œuf. Voilà, deux.", "Et de trois ! Tu es tombé dans les fleurs, mais tu ne l'as pas lâchée.", "Aldric : Quatre ! Celle-là a ralenti exprès, je l'ai vue !", 'Et de cinq ! Le bocal t\'éclaire le menton.', 'Six.'];
    const b = [[8, 11], [15, 11], [18, 14], [9, 10], [14, 14], [20, 11]].map(([x, y]) => ({ x, y, col: '255,236,140', at: 0, run: async () => { sfx('shiney.ogg', .3); await say(T[k++].replace(/^(.*?)\. Aldric : /, (m, a) => a + '. '), 1300); } }));
    await jouable({ src: 'bourg', at: [12, 12], tint: ['#0a0a40', .5], stars: true, buts: b,
      tick: (S, cur) => { for (const c of cur) if (performance.now() > c.at) { c.at = performance.now() + 1500 + Math.random() * 900; const d = pick(Object.values(DIRS)), x = c.x + d[0], y = c.y + d[1]; if (walkable(x, y) && x > 1 && x < 22 && y > 7) { c.x = x; c.y = y; } } },
      debut: async S => { const s = free(); S.n = papa(13, 12, 'left'); await caption("Tu avais cinq ans. C'était la première fois que tu veillais.", 3000); await say("Aldric : On en prend six, pas plus. On les emprunte, hein ? On les rend avant d'aller au lit."); },
      fin: async S => { const n = S.n; seeMe(n); await say('Aldric : Six ! Regarde-les bien. Maintenant, c\'est toi qui ouvres. Moi, j\'ai les mains pleines de clou.'); await say('Tu ouvres le bocal.'); spawnFlies(P.x, P.y, 40, '255,236,140'); emote(n, 'heart', 2400); emote(P, 'heart', 2400); await sleep(1800); await say("Aldric : Tu vois, elles sont restées au-dessus de nous. Tu veux les compter ? Vas-y, commence, je te dirai si tu en sautes une."); } });
  },
  // le glacier joue, on répond
  async chant() {
    const N = [['Bleu', 392], ['Vert', 494], ['Rose', 587], ['Or', 784]], play = async i => { tone(N[i][1], .5, 'triangle', .09); caption(N[i][0], 420); await sleep(760); }; let ok = true, essais = 1;
    const seq = []; for (const len of [3, 4, 5]) {
      while (seq.length < len) { const n = rand(0, 3); if (n !== seq[seq.length - 1]) seq.push(n); }
      for (let again = true; again;) {
        again = false; await say(len === 3 ? 'Le glacier joue trois notes. Écoute, et regarde les couleurs.' : 'Il recommence, avec une note de plus.', 1300); for (const i of seq) await play(i);
        for (const [j, n] of seq.entries()) { const c = await menu(N.map(([a], i) => ({ label: a, value: i, cls: 'center' })), { cols: 2, title: `Note ${j + 1} sur ${len}` }); tone(N[c]?.[1] || 200, .4, 'triangle', .09); if (c === n) continue; if (essais-- > 0) { await say('Fausse note ! La glace rejoue la mélodie depuis le début.'); again = true; } else ok = false; break; }
        if (!ok) break;
      }
      if (!ok) break;
    }
    Q.flags.add(ok ? 'juste' : 'faux');
  },
  // le puits rend les choix déjà faits
  async puits() {
    const E = { 'honorine:jouer': "« Je m'en occupe, promis. » C'est ce que tu avais dit à Honorine, en te faisant passer pour lui.", 'honorine:vrai': '« Je suis son enfant. » C\'est ce que tu avais dit à Honorine. Ta voix tremblait plus que tu ne croyais.', 'douze:partir': 'Un bruit de chaîne. Et tes pas, qui accélèrent.', 'douze:payer': 'Cent cinquante pièces qui tombent une à une.', 'douze:battre': 'Une chaîne qui casse. Puis une course, très rapide, de quelqu\'un qui ne savait pas courir.', 'gaspard:rire': 'Tu t\'entends rire avec Gaspard, et son Écho rire plus fort que vous deux.', 'basile:assis': 'Tu entends Basile se moucher.', 'basile:boire': 'Une toux. « C\'est infect. » Encore une toux.', 'basile:garder': '« Pour son retour. »', 'milo:village': '« Rentre au village. » Et des petits pas qui ne rentrent pas.', 'milo:plume': '« Elle est ÉNORME ! »', 'candide:manger': 'Un bruit de mastication. Et quelqu\'un qui te regarde manger, sans respirer.', 'lettres:lue': 'Un cachet qu\'on décolle. Le puits a l\'air déçu.', 'sacha:blague': 'Une blague nulle. Le puits ne rit pas non plus.' };
    const l = Object.keys(E).filter(k => qHas(...k.split(':'))).slice(0, 5); if (!l.length) await say('Tu entends tes pas, et c\'est tout. Tu as traversé beaucoup d\'étages sans parler à personne.'); for (const k of l) await say(E[k]);
  },
  // les assiettes portent les noms de ceux qu'on a aidés
  async tablee() { const l = qMet().slice(0, 6); for (const n of l) await say(`Petite Aube : Et celle-là, c'est pour ${n}.`, 1500); if (l.length) await say('Elle continue avec les noms de tous ceux que tu as aidés. Tu ne lui en avais donné aucun.'); },
  async source() { const st = save.story || {}; if (st.nell === 'morte') await say("L'une d'elles dessine des lignes dans l'air. Une carte. Fausse à moitié."); if (qs().vt.includes('radeau')) await say('Une autre chante faux.'); await say("Au milieu, il y a un creux, de la taille d'un homme. Un bout de laine rouge flotte dedans."); spawnFlies(P.x, P.y, 50); await sleep(1200); },
  async voix() {
    const L = [['basile', "« Basile. Je la raconte encore, ta blague. Je la raconte mal. »"], ['honorine', "« Madame Honorine, je vous dois un toit. Et quarante-deux poires. Je les ai comptées aussi. »"], ['seraphin', "« Séraphin. Je connais toutes les paroles, maintenant. Tu les avais inventées, hein ? »"], ['ulysse', "« Armand. Je me suis tu toute la journée. Tu serais fier. »"]].filter(([a]) => qStarted(ARC[a]));
    for (const [, l] of L) await say(l.replaceAll(' : ', '\u00a0: ')); await say("« Ysolde. J'ai rêvé que tu criais son nom par la fenêtre. Je me suis levé pour rentrer dîner. »");
  },
  async retour() {
    const L = [['gaspard', 'Gaspard est là. Il est tombé de la chaise. Il te fait signe depuis le sol.'], ['milo', 'Milo a fabriqué une banderole. Il y a une faute à ton nom. Renaud la tient droite.'], ['honorine', "Honorine a apporté des poires. Elle ne sait pas bien qui on attend. Elle t'a gardé la plus grosse."], ['lettres', 'Iris et Côme se tiennent la main. Côme a trouvé une marche. Il l\'a trouvée avec son pied.'], ['douze', 'Des petits Échos sans chaîne courent autour de tout le monde, juste parce qu\'ils peuvent.'], ['ulysse', 'Gertrude occupe à elle seule la moitié du chemin. Ulysse fait comme si c\'était voulu.'], ['tamsin', 'Tamsin regarde sa main, puis toi, puis sa main. Elle hurle ton nom de joie.'], ['basile', 'Basile a mis son beau manteau et il n\'a pas préparé de blague. Il te serre l\'épaule, trop fort.']].filter(([a]) => qDone(ARC[a]) && !(a === 'douze' && !Q.free && qHas('douze', 'partir')));
    for (const [, l] of L.slice(0, 6)) await say(l); if (!L.length) await say('Lou est là, toute seule. Elle a monté tous les étages en une nuit, dit-elle. Elle ment. Elle est venue quand même.'); else await say("Elle te tend un sandwich à moitié mangé. « J'avais faim en route. »");
  },
};
const qMet = () => [['gaspard', 'Gaspard'], ['milo', 'Milo'], ['honorine', 'Honorine'], ['lettres', 'Iris'], ['tilio2', 'Tilio'], ['basile', 'Basile'], ['sacha', 'Sacha'], ['tamsin', 'Tamsin']].filter(([a]) => (qs().s[a] || 0) >= 2).map(x => x[1]);

// ======================================================================
// carnet du père : principal, personnes, secrets, terminé
// ======================================================================
let qTab = 'main';
const Q_OLD = [ // rencontres d'avant, racontées par vie.js
  { nom: 'Tilio, le rival', on: () => hapDone('rival1'), fin: () => hapDone('rival5') || (save.q?.s?.tilio2 || 0) > 0, t: () => "Il monte aussi. Le premier en haut a gagné, il dit.", f: 'Une course, quatre combats, une promesse.' },
  { nom: 'Nell, cartographe', on: () => !!vst().nell, fin: () => vst().nell === 'morte', t: () => 'Elle marche avec toi. Elle dessine tout. La moitié est juste.', f: "Quarante-sept étages. Sa stèle est près de l'étang." },
  { nom: 'Bastien, perdu dans le marais', on: () => !!vst().bastien, fin: () => true, f: "Il est rentré. Armand en parle encore." },
  { nom: 'Pia et Bouton', on: () => hapDone('enfant'), fin: () => true, f: 'Ils se sont retrouvés.' },
  { nom: 'Le secret de Corvin', on: () => !!vst().corvin, fin: () => hapDone('veilleur2'), t: () => vst().corvin === 'garde' ? "Tu as promis de te taire. Il s'en souviendra." : 'Tu as parlé. La Cité sait, maintenant.', f: 'La porte, la réserve, et ce que tu en as fait.' },
];
const qLabel = (a, k) => { for (const s of a.etapes) for (const l of qLines(s.t)) if (l[0] === '=') { const p = l.slice(1).split('|').map(x => x.trim()); if (p[0] === k) return p[1]; } return ''; };
function qWhere(st) { return st.fl && (save.best || 0) >= st.fl + 10 && st.fl <= 49 ? ` (${worldOf(st.fl).name})` : ''; }
const _openQuestsQ = openQuests;
openQuests = function () {
  _openQuestsQ(); const b = $('#win .wbody'), box = b.querySelector('.quests'); if (!box) return; const q = qs(), row = (ic, t, s = '', c = 'cur') => `<div class="qrow ${c}"><i class="qi">${ico(ic)}</i><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></div>`;
  const tabs = document.createElement('div'); tabs.className = 'qtabs'; tabs.setAttribute('role', 'tablist');
  const pers = ARCS.filter(a => !a.cat && qStarted(a) && !qDone(a)), old = Q_OLD.filter(o => o.on() && !o.fin()), done = ARCS.filter(qDone), oldD = Q_OLD.filter(o => o.on() && o.fin());
  tabs.innerHTML = [['main', 'Principal', 0], ['gens', 'Personnes', pers.length + old.length], ['sec', 'Secrets', 0], ['fin', 'Terminé', done.length + oldD.length]].map(([k, l, n]) => `<button type="button" role="tab" aria-selected="${k === qTab}" data-q="${k}" class="${k === qTab ? 'on' : ''}">${l}${n ? ` <b>${n}</b>` : ''}</button>`).join('');
  b.prepend(tabs); tabs.querySelectorAll('button').forEach(x => x.onclick = () => { qTab = x.dataset.q; sfx('menu.ogg', .2); openQuests(); });
  if (qTab === 'gens') {
    box.innerHTML = (pers.length || old.length ? '' : `<p class="qvide">Tu ne suis personne pour l'instant. Dans la tour, parle à ceux qui ont une luciole au-dessus de la tête.</p>`)
      + pers.map(a => { const st = a.etapes[qNext(a)]; return row('lamp', a.nom, (st.ind || 'Son histoire continue plus haut.') + qWhere(st)); }).join('') + old.map(o => row('lamp', o.nom, o.t())).join('');
  } else if (qTab === 'sec') {
    const tr = Object.keys(TRACES), nt = tr.filter(n => save.story?.['t' + n]).length, mm = CFG.memories, nm2 = mm.filter(n => save.story?.['m' + n]).length, op = Object.keys(SECRETS).filter(k => q.o[k]);
    box.innerHTML = `<h3>Passages</h3>` + (op.length ? op.map(k => { const s = SECRETS[k], v = s.choses.every((c, i) => q.d[`s_${k}_${i}`]); return row(v ? 'ok' : 'lamp', v ? s.nom : s.ind, v ? '' : "Une trappe, quelque part sur l'étage.", v ? 'ok' : 'cur'); }).join('') : `<p class="qvide">Aucun pour l'instant.</p>`)
      + `<h3>Ce que tu sais de ton père</h3>` + (q.vt.length ? q.vt.filter(k => VERITES[k]).map(k => row('lamp', VERITES[k])).join('') : `<p class="qvide">Presque rien pour l'instant. Demande à ceux qui l'ont connu, dans la tour et au village.</p>`)
      + row(nt === tr.length ? 'ok' : 'todo', `Traces trouvées : ${nt} sur ${tr.length}`, '', nt === tr.length ? 'ok' : 'cur') + (!nm2 ? '' : row(nm2 === mm.length ? 'ok' : 'todo', `Clairières du souvenir : ${nm2} sur ${mm.length}`, '', nm2 === mm.length ? 'ok' : 'cur'))
      + (!q.p.length ? '' : `<h3>Gardé en souvenir, ${q.p.length} sur ${Object.keys(PIECES).length}</h3>` + q.p.filter(k => PIECES[k]).map(k => row('lamp', PIECES[k][0], PIECES[k][1])).join(''));
  } else if (qTab === 'fin') {
    box.innerHTML = (done.length + oldD.length ? '' : `<p class="qvide">Aucune histoire terminée. Ces gens montent aussi, tu les recroiseras plus haut.</p>`)
      + done.map(a => { const c = (q.c[a.id] || []).map(k => qLabel(a, k)).filter(Boolean); return row('ok', a.nom, a.fin + (c.length ? ` Tes choix : ${c.join(', ')}.` : ''), 'ok'); }).join('') + oldD.map(o => row('ok', o.nom, o.f, 'ok')).join('');
  }
};
Object.assign(window, { Q, ARCS, SECRETS, QF, qs, qNext, qDone, qFloor, qScene, qTown, qSpawn });

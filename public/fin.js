// Échos d'Aubrume : étages 51 à 100, fausse fin du 50, deuil, Réconforter, vrai final, mécaniques des mondes 6 à 10.
// Réglages dans TOWER (mondes.js).

const STY = () => (save.story ||= {});
const inDeuil = () => !!save?.story?.fake50 && !save.story.ending;
const deuilNow = () => { if (!inDeuil()) return 0; if (save.map === 'donjon' && DG) return deuilK(DG.fl); const b = save.best || 0; return b >= TOWER.deuil.hope ? deuilK(b) : 1; };

// ---------- style des grands titres et du générique
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#bigt{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:60;font-family:${FONT};font-size:32px;color:#fff4c0;text-shadow:0 3px 0 #2a1850,0 0 18px #ffd27a;opacity:0;transition:opacity 1s;text-align:center;padding:0 24px}
#bigt.show{opacity:1}
#fcred{position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:55;overflow:hidden;font-family:${FONT};font-size:16px;color:#fff;text-align:center;text-shadow:0 2px 0 #000}
#fcred div{position:absolute;left:0;right:0;top:100%;line-height:2.2;transition:transform 40s linear}
#fcred.broken div{animation:crk 1.4s forwards;color:#c9a0ff}
@keyframes crk{20%{transform:translate(-6px,-40vh) skewX(8deg)}40%{transform:translate(6px,-40vh) skewX(-12deg);filter:blur(1px)}100%{transform:translate(0,-10vh) skewX(30deg);opacity:0;filter:blur(6px)}}
body.deuil #cv{filter:saturate(.72) brightness(.94)}
` }));
async function bigTitle(t, ms = 3200) { const el = $('#bigt') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bigt' })); el.textContent = t; el.className = 'show'; await sleep(ms); el.className = ''; await sleep(900); }
function credits(lines) { $('#fcred')?.remove(); const el = Object.assign(document.createElement('div'), { id: 'fcred' }), d = document.createElement('div'); d.innerHTML = lines.map(l => `<p>${esc(l)}</p>`).join(''); el.append(d); document.body.append(el); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = `translateY(-${d.scrollHeight + innerHeight}px)`; })); return el; }
const CREDITS = ["Échos d'Aubrume", '', 'Une histoire de brume et de lucioles', '', 'Échos et décors : Tuxemon (CC BY-SA)', 'Musiques : JRPG Collection, Yubatake', 'Meubles : Pixemith (CC0)', 'Bruitages : Tuxemon, Kelvin Shadewing, wubitog', '', 'Merci à Ysolde, Lina, Aubin, Maëlle', 'et à tous les Échos de Cendrebourg', '', 'Et à toi, qui es monté jusqu\'ici.'];

// ---------- effets plein écran (lucioles, ciel, fissures)
const FXL = { flies: [], sky: 0, skyCol: '255,190,110', cracks: 0, lamps: [], festFlies: 0, festOut: 0 };
function spawnFlies(x, y, n, col = '120,255,220') { for (let i = 0; i < n; i++) FXL.flies.push({ x: x * 16 + 8, y: y * 16, vx: (Math.random() - .5) * 1.6, vy: -Math.random() * 1.4 - .3, life: 160 + Math.random() * 120, col: Math.random() < .5 ? col : '255,226,120' }); }
function fxlDraw() {
  const W = cv.width, H = cv.height, sx = x => x * Z - cam.x, sy = y => y * Z - cam.y;
  if (FXL.sky) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(${FXL.skyCol},${.55 * FXL.sky})`); gr.addColorStop(.6, `rgba(${FXL.skyCol},${.12 * FXL.sky})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  for (const [x, y] of FXL.lamps) { const X = sx(x * 16 + 7), Y = sy(y * 16 - 14); g.drawImage(halo('255,190,100', .35), X - 40 * Z, Y - 40 * Z, 80 * Z, 80 * Z); g.fillStyle = '#2a2230'; g.fillRect(X, Y + 4 * Z, 2 * Z, 14 * Z); g.fillStyle = '#ffd27a'; g.fillRect(X - Z, Y, 4 * Z, 4 * Z); }
  for (let i = 0; i < FXL.festFlies; i++) { if (i < FXL.festOut) continue; const a = ((i * 7919) % 1000) / 1000, b = ((i * 104729) % 1000) / 1000, x = (a * W + Math.sin(tick / 80 + i) * 40 * Z) % W, y = (b * H * .8 + Math.cos(tick / 90 + i) * 30 * Z) % H; g.drawImage(halo('255,235,140', .8), x - 6 * Z, y - 6 * Z, 12 * Z, 12 * Z); }
  for (let i = FXL.flies.length; i--;) { const f = FXL.flies[i]; f.x += f.vx; f.y += f.vy; f.vx += (Math.random() - .5) * .1; if (--f.life <= 0) { FXL.flies.splice(i, 1); continue; } const a = Math.min(1, f.life / 60); g.drawImage(halo(f.col, a), sx(f.x) - 5 * Z, sy(f.y) - 5 * Z, 10 * Z, 10 * Z); g.fillStyle = `rgba(255,255,230,${a})`; g.fillRect(sx(f.x), sy(f.y), Z, Z); }
  if (FXL.cracks) { g.strokeStyle = `rgba(190,120,255,${.85 * FXL.cracks})`; g.lineWidth = 2 * Z; g.beginPath(); for (let c = 0; c < 5; c++) { let x = W * (.12 + c * .19), y = 0; g.moveTo(x, y); for (let s = 0; s < 9 * FXL.cracks; s++) { x += Math.sin(c * 7 + s * 3) * 22 * Z; y += 18 * Z; g.lineTo(x, y); } } g.stroke(); }
}
const tween = async (set, n) => { for (let i = 1; i <= n; i++) { set(i / n); await frame(); } };

// ---------- migration des anciennes sauvegardes (tour de 50 étages)
function migrate100() {
  if (!save || save.v100) return; save.v100 = 1; const st = STY();
  if ((save.cycle || 0) >= 1 || st.fin) { st.oldBest = save.best || 0; save.cycle = 0; save.ckpt = Math.max(save.ckpt || 0, 50); save.best = 50; st.fakePending = 1; delete st.fin; }
  store(); if (save.best && typeof netRecord === 'function') netRecord();
}

// ---------- FAUSSE FIN, ÉTAGE 50 : la scène jouable est dans fete.js
let fakeEnding = async () => {};

// ---------- VRAI FINAL, ÉTAGE 100
const ENDINGS = {
  detruire: ['Détruire la brume', 'La brume disparaît pour de bon. Ceux qui sont dedans aussi.'],
  liberer: ['Libérer les souvenirs', 'Laisser partir tous ceux que la brume retient, ton père aussi.'],
  gardien: ['Devenir le gardien', 'Prendre la place de Brumâtre et t\'occuper d\'eux.'],
};
async function trueEnding() {
  const st = STY();
  cine(true); sfx('shiney.ogg', .5);
  await say('Brumâtre arrête de se battre. Elle vient s\'asseoir devant toi. De près, elle n\'est pas plus grande que Lou.');
  await say("Brumâtre : Ton père est ici, avec les autres. Il m'a demandé si la porte restait ouverte. Ta mère est venue avant lui, il y a longtemps. Elle cherchait son frère, et elle est repartie sans lui.");
  await say('Brumâtre : Je ne sais plus très bien comment on s\'arrête. Dis-moi ce que je dois faire.');
  let c = null; while (!c) c = await menu(Object.entries(ENDINGS).map(([k, [l, d]]) => ({ html: `<span>${l}<small>${d}</small></span>`, value: k, cls: 'center' })), { cols: 1, title: 'Le choix' });
  st.ending = c; cine(false);
  if (c === 'liberer') { await say("Brumâtre ouvre les mains. Les lucioles sortent par milliers et descendent vers les maisons, en bas. L'une d'elles fait deux fois le tour de ta tête avant de partir."); }
  else if (c === 'detruire') await say("Tu lèves ta lanterne, et la brume prend feu comme du papier. Quand c'est fini, tu cherches le prénom de ton père, et il te faut un moment pour le retrouver.");
  else await say("Tu t'assieds à la place de Brumâtre. Elle te montre comment on remplit les lanternes, puis elle enfile un manteau et prend l'escalier.");
  await victory(100);
  const me = actor(save.name || 'Toi', save.skin || 'childactor', 13, 10, 'up'), ys = actor('Ysolde', qSkin('sage'), 12, 9, 'down');
  const cast = [me, ys]; let pere = null;
  if (c === 'liberer') { pere = actor('Aldric', pereSkin(), 13, 6, 'down'); cast.push(pere); }
  await scene(souvMap('bourg'), cast, async () => {
    CS.mons = save.team.slice(0, 3).map((m, i) => ({ sp: m.id, x: 12 + i, y: 11, fx: 12 + i, fy: 11, t: 0, face: 'left', nolabel: true }));
    if (c === 'liberer') {
      FXL.festFlies = 40; await walk(pere, [[13, 8]], .5); emote(pere, 'heart', 3000);
      await say(`Aldric : J'avais dit demain. Je suis en retard, hein ? ...Regarde-toi. Tu es plus grand que moi.`);
      await say("Aldric : Je ne peux pas rester, mon grand. Mais je te devais quelque chose. Onze, douze. Voilà. Maintenant tu peux dormir.");
      await say('Ysolde : Vas-y, Aldric. On a mangé sans toi ce soir, et ça s\'est bien passé.'); await walk(pere, [[13, 5]], .4); pere.hide = 1;
    } else if (c === 'detruire') { CS.tint = ['#fff6e0', .1]; await say("Ysolde : On voit jusqu'à la mer, ce soir. J'ai mis trois assiettes, et je ne sais pas pourquoi. On n'est que deux, non ?"); }
    else { CS.tint = ['#2a1850', .35]; CS.glow = { x: 13, y: 2, t0: performance.now() }; await say("Ysolde : Il y a une lanterne en haut de la tour, tous les soirs. Je lui fais signe avec la mienne, trois fois. Et elle me répond trois fois."); }
    for (const m of CS.mons) emote(m, c === 'detruire' ? 'dots' : 'heart', 2000);
    const cr = credits([...CREDITS, '', 'Fin : ' + ENDINGS[c][0]]); music('maison'); await sleep(14000); cr.remove();
    await bigTitle('Fin', 2600);
  }, { music: 'maison' });
  FXL.festFlies = 0; store(); updateHUD(true);
}
finalTrace = async () => {}; // l'ancien sommet n'existe plus : la suite est racontée par la fausse fin

// ---------- combats : fausse fin, final, tristesse, Réconforter, copie, duo, Titan des éléments
const _mobFightF = mobFight;
mobFight = async o => {
  if (o.sad && !o.comforted) {
    const c = await menu([{ label: 'Réconforter', value: 'c', cls: 'c-grn center' }, { label: 'Combattre', value: 'f', cls: 'c-red center' }, { label: 'Laisser', value: 0, cls: 'center' }], { cols: 3, title: `${SP[o.sp].name} pleure` });
    if (!c) return;
    if (c === 'c') {
      o.comforted = 1; emote(o, 'heart', 1800); hop(o);
      for (const m of save.team) if (m.hp > 0) m.hp = Math.min(stat(m, 'hp'), m.hp + Math.ceil(stat(m, 'hp') * TOWER.comfort.heal));
      await say(`Tu t'assieds à côté de ${SP[o.sp].name} et tu attends avec lui. Il finit par se moucher dans ta manche. Tes Échos se sentent un peu mieux.`);
      const j = await menu([{ label: "L'inviter à venir", value: 1, cls: 'c-grn center' }, { label: 'Le laisser en paix', value: 0, cls: 'center' }], { cols: 2 });
      if (!j) { const i = DG.mobs.indexOf(o); if (i >= 0) DG.mobs.splice(i, 1); save.dun.gone.push(o.id); return say(`${SP[o.sp].name} repart dans la brume. Il se retourne une fois pour voir si tu es toujours là.`); }
    }
  }
  const boss = o.boss, fl = DG?.fl;
  await _mobFightF(o);
  if (!boss || !DG || DG.mobs.includes(o)) return;
  if (fl % 10 === 0 && fl !== TOWER.fake && fl !== TOWER.floors) await bossVictoryFx(fl);
  if (fl === TOWER.fake && !STY().fake50) return fakeEnding(false);
  if (fl === TOWER.floors && !STY().endSeen) { STY().endSeen = 1; return trueEnding(); }
};
const _battleF = battle;
battle = async o => {
  if (o.floor && o.wild && CURMOB) {
    if (CURMOB.sad) { o.wild.sad = 1; o.sadFoe = 1; }
    if (CURMOB.grief) { o.wild.grief = 1; boost(o.wild, 'atk', Math.round(stat(o.wild, 'atk') * .08)); }
    o.comforted = CURMOB.comforted;
  }
  return _battleF(o);
};
const _openBattleF = openBattle;
openBattle = (...a) => { const r = _openBattleF(...a); if (B && B.foe?.sad) { B.calm = B.foe && CURMOB?.comforted ? 99 : 1; B.catchBoost = CURMOB?.comforted ? TOWER.comfort.catch : 1; } return r; };
const _doMoveF = doMove;
doMove = async (side, key) => {
  if (side === 'foe' && B?.calm > 0) { B.calm--; await say(`${nm(B.foe)} tremble, mais n'attaque pas.`, 900); return; }
  if (side === 'foe' && B?.copyNext) { B.copyNext = 0; await say(`${nm(B.foe)} imite ta dernière attaque !`, 900); }
  return _doMoveF(side, key);
};
const _aiF = aiPick;
aiPick = () => { const w = B?.floor ? worldOf(B.floor) : null; if (w?.mech.includes('copie') && B.lastMe && MOVES[B.lastMe][2] && Math.random() < .45) { B.copyNext = 1; return B.lastMe; } return _aiF(); };
const _catchF = catchChance;
catchChance = (f, mult) => clamp(_catchF(f, mult) * (B?.catchBoost || 1), CFG.capture.min, CFG.capture.max);
const _sayF = say;
say = async (text, auto) => {
  if (B?.foe?.sad) { if (/s'est échappé tout de suite|Raté/.test(text)) text += " Il est trop effrayé pour rester dedans."; else if (/est capturé/.test(text)) text += ' Il tremble encore un peu, puis il se couche contre toi.'; }
  return _sayF(text, auto);
};
// Réconforter : un usage par rencontre, dans la tour après la fausse fin
const _chooseF = chooseAction;
chooseAction = async () => {
  const can = B?.floor && inDeuil() && !B.comfortUsed && (B.wild || B.boss);
  if (!can) return _chooseF();
  const m0 = menu; let picked = false;
  menu = (list, o) => { menu = m0; if (list.length === 4 && list[3].value === 'run') list.push({ label: 'Réconforter', value: 'comfort', cls: 'c-grn center' }); const p = m0(list, o); p.then(v => { if (v === 'comfort') picked = true; }); return p; };
  try { const r = await _chooseF(); if (picked) return { kind: 'comfort' }; return r; } finally { menu = m0; }
};
const _runTurnF = runTurn;
runTurn = async act => {
  if (!B) return _runTurnF(act);
  const k = B.floor ? deuilNow() : 0;
  if (act.kind === 'move') B.lastMe = act.move;
  if (act.kind === 'comfort') {
    B.comfortUsed = 1; B.comforted = 1; if (DG) DG.morale = 1;
    const f = B.foe;
    if (f.sad) { B.calm = Math.max(B.calm || 0, 3); B.catchBoost = TOWER.comfort.catch; await say(`Tu parles à ${nm(f)} tout bas. Il arrête de pleurer et il t'écoute.`); }
    else if (f.grief || B.boss) { B.st.foe.atk = Math.max(-6, B.st.foe.atk - 1); B.catchBoost = 1.5; B.soothe = 1; await say(`Tu tends la main vers ${nm(f)}. Sa colère faiblit un peu.`); }
    else await say(`Tu poses la main sur ${nm(B.me)}. Il se redresse.`);
    B.me.hp = Math.min(stat(B.me, 'hp'), B.me.hp + Math.ceil(stat(B.me, 'hp') * TOWER.comfort.heal)); emote(P, 'heart', 1000);
    const r = await doMove('foe', aiPick()); store(); return r === 'next' ? undefined : r;
  }
  // tristesse : au premier tour, un Écho peut hésiter. L'adversaire hésite aussi, aucun coup gratuit.
  if (k && act.kind === 'move' && !B.refTried && !B.boss && !B.comforted && !DG?.morale) {
    B.refTried = 1; B.disT = (B.turns || 0) + 1;
    if (Math.random() < TOWER.deuil.refuse * k) { await say(`${nm(B.me)} se tourne vers la tour et n'écoute pas. Il n'attaque pas ce tour-ci.`, 1300); await say(`En face, ${nm(B.foe)} hésite aussi. Personne ne frappe.`, 1100); return; }
  }
  // monde 9 : les Veilleurs se battent en duo, annoncé dès le premier tour
  if (B.floor && B.wild && !B.boss && B.duo === undefined && worldOf(B.floor).mech.includes('duo')) B.duo = Math.random() < .35 ? 1 : 0; // un seul tirage par combat
  if (B.duo === 1) {
    B.duo = 2; const m = towerMon(pick(THEMES[B.floor].pool), Math.max(2, B.foe.lvl - 1)); adapt(m, B.floor, 'wild'); m.mp ??= maxMp(m); await loadMon(m.id);
    B.foeTeam.push(m); B.multi = 1; await say(`Un second Veilleur se place derrière ${nm(B.foe)}. Il entrera quand le premier tombera : ${nm(m)}.`, 1500);
  }
  const r = await _runTurnF(act);
  if (r || !B?.foe || B.foe.hp <= 0) return r;
  // Titan des éléments : change d'élément à 66 % et 33 %, annoncé
  if (B.boss && B.floor === 80) {
    const p = B.foe.hp / stat(B.foe, 'hp'), step = p < .34 ? 2 : p < .67 ? 1 : 0;
    if (step > (B.elemStep || 0)) {
      B.elemStep = step; const cur = SP[B.foe.id].types[0], ids = Object.keys(SP).filter(id => !SP[id].noWild && ['feu', 'eau', 'glace', 'foudre', 'plante'].includes(SP[id].types[0]) && SP[id].types[0] !== cur).sort((a, b) => total(b) - total(a));
      const nid = ids[step * 3 % ids.length]; if (nid) { await loadMon(nid); const ratio = B.foe.hp / stat(B.foe, 'hp'); B.foe.id = nid; B.foe.moves = mkMon(nid, B.foe.lvl).moves; B.foe.hp = Math.max(1, Math.round(stat(B.foe, 'hp') * ratio)); B.dh.foe = B.foe.hp; flash = tick; await say(`Le Titan change d'élément : il devient ${TYPES[SP[nid].types[0]][0]} !`, 1500); }
    }
  }
  // final : apaisement si on a réconforté pendant la tristesse et protégé ses Échos
  if (B.boss && B.floor === TOWER.floors && B.phase2 && B.soothe && save.team.every(m => m.hp > 0) && B.foe.hp < stat(B.foe, 'hp') * .35) {
    STY().apaise = 1; await say('Brumâtre ferme les yeux et laisse tomber ses bras.', 1600); B.foe.hp = 0; B.dh.foe = 0; return 'win';
  }
  return r;
};
// expérience : ~2 combats par niveau à niveau égal dans la tour, bien moins si on est au-dessus
const _xpF = gainXp;
gainXp = async () => {
  if (!B?.floor) return _xpF();
  const s = SP[B.foe.id], x0 = s.xp, L = B.me.lvl, X = TOWER.xp, need = 3 * L * L + 3 * L + 1;
  let k = Math.max(1, need / (X.fights * x0 * L / 5)); if (L > B.foe.lvl) k *= Math.max(X.min, 1 - X.over * (L - B.foe.lvl));
  s.xp = x0 * k; try { return await _xpF(); } finally { s.xp = x0; }
};

// ---------- tristesse des Échos : désaturés, affaissés
const _monDrawF = monDraw;
monDraw = (id, back, x, y, k, side) => {
  const d = side === 'me' && B?.floor ? deuilNow() : 0, foeSad = side === 'foe' && (B?.foe?.sad || B?.foe?.grief);
  if (!d && !foeSad) return _monDrawF(id, back, x, y, k, side);
  bg.save(); bg.filter = foeSad ? (B.foe.sad ? 'grayscale(.6) brightness(.9)' : 'hue-rotate(220deg) saturate(.7) brightness(.7)') : `saturate(${1 - .6 * d}) brightness(${1 - .1 * d})`;
  try { _monDrawF(id, back, x, y + (side === 'me' ? 6 * d : 0), k, side); } finally { bg.restore(); }
};
const _drawMobF = drawMob;
drawMob = (o, labels, T) => {
  const top = save?.team?.length ? Math.max(...save.team.map(m => m.lvl)) : 0, elite = DG && !o.boss && !o.gate && !o.nolabel && o.lvl > top + 2;
  if (!(o.sad || o.grief || o.ghostA)) { _drawMobF(o, labels, T); }
  else { g.save(); if (o.ghostA) g.globalAlpha = o.ghostA + Math.sin(tick / 10) * .1; if (GFX.glow) g.filter = o.sad ? 'grayscale(.7) brightness(.85)' : o.grief ? 'hue-rotate(220deg) saturate(.6) brightness(.6)' : 'none'; try { _drawMobF(o, labels, T); } finally { g.restore(); } }
  const [px, py] = mobPos(o), X = px * Z - cam.x + T / 2, Y = py * Z - cam.y;
  if (o.sad && !o.amb) { const k = (tick + o.x * 7) % 60; g.fillStyle = '#8fd0ff'; g.fillRect(X - 4 * Z, Y - 6 * Z + k * .3 * Z, Z, 2 * Z); }
  if (elite && !o.amb) { const a = tick / 18; g.fillStyle = '#ff4a3a'; g.fillRect(X + Math.cos(a) * 10 * Z, Y - 10 * Z + Math.sin(a) * 5 * Z, 2 * Z, 2 * Z); g.fillStyle = '#ffd75a'; g.fillRect(X - 3 * Z, Y - 14 * Z, 6 * Z, Z); g.fillRect(X - 3 * Z, Y - 16 * Z, Z, 2 * Z); g.fillRect(X, Y - 16 * Z, Z, 2 * Z); g.fillRect(X + 2 * Z, Y - 16 * Z, Z, 2 * Z); }
};
// coffres-miroirs : ils tremblent un peu, et se brisent à l'ouverture
const _drawChestF = drawChest;
drawChest = (c, T) => { if (!c.mirror) return _drawChestF(c, T); g.save(); g.globalAlpha = .6 + Math.sin(tick / 7 + c.x) * .25; g.translate(Math.sin(tick / 3) * Z * .6, 0); try { _drawChestF(c, T); } finally { g.restore(); } };
const _openChestF = openChest;
openChest = async ch => {
  if (!ch.mirror) return _openChestF(ch);
  DG.chests.splice(DG.chests.indexOf(ch), 1); save.dun.gone.push(ch.id); sfx('crumble.ogg', .4); flash = tick;
  return say("Ta main passe à travers le coffre. C'était un reflet, et le vrai miroir était derrière toi.");
};

// ---------- mécaniques des mondes 6 à 10 (tick et dessin)
const _buildF = buildFloor;
buildFloor = () => {
  _buildF();
  const f = LASTF || genFloor(save.dun.fl, save.dun.seed);
  DG.fakes = (f.fakes || []).filter(p => !save.dun.gone.includes('fk' + p)); DG.tidal = new Set(f.tidal || []); DG.tideUp = false; DG.nextTide = tick + TOWER.tide.every;
  DG.elem = -1; DG.nextElem = tick + TOWER.elem.every; DG.zc = null; DG.zname = null; DG.alarm = 0;
  if (worldOf(DG.fl).mech.includes('elements')) { DG.elem = 0; const e = TOWER.elem.kinds[0]; DG.zc = e[2]; DG.zname = 'Sol ' + e[1]; }
};
function finTick() {
  migrate100();
  { const h = MAPS.bourg.objs.find(o => o.act === 'home'); if (h && save?.name && h.label !== 'Chez ' + save.name) h.label = 'Chez ' + save.name; }
  const st = save?.story;
  if (st?.fakePending && save.map === 'bourg' && !lock && mode === 'world') { script(() => fakeEnding(true)); return; }
  const d = deuilNow(); if (document.body.classList.contains('deuil') !== d > .3) document.body.classList.toggle('deuil', d > .3);
  if (save?.map !== 'donjon' || !DG || mode !== 'world') return;
  const th = THEMES[DG.fl];
  if (th.snd === 'bells' && tick % 700 === 200) { tone(196, 1.4, 'sine', .04); setTimeout(() => tone(147, 1.6, 'sine', .03), 500); }
  if (lock) return;
  // fausses portes
  for (const p of DG.fakes || []) if (!P.moving && P.x === p[0] && P.y === p[1]) { DG.fakes.splice(DG.fakes.indexOf(p), 1); save.dun.gone.push('fk' + p); sfx('crumble.ogg', .4); flash = tick; script(() => say('Ce portail était faux, il se casse comme une vitre. Cherche celui dont la lumière ne tremble pas.')); return; }
  // marées
  if (DG.tidal?.size) {
    if (tick >= DG.nextTide - TOWER.tide.warn && !DG.tideWarn) { DG.tideWarn = 1; caption(DG.tideUp ? 'La marée descend...' : 'La marée monte ! Les passages humides vont se fermer.', 1600); }
    if (tick >= DG.nextTide) { DG.tideUp = !DG.tideUp; DG.tideWarn = 0; DG.nextTide = tick + TOWER.tide.every; }
    const blk = map().block, here = P.x + ',' + P.y;
    for (const k of DG.tidal) { if (DG.tideUp && k !== here && k !== P.tx + ',' + P.ty) blk.add(k); else blk.delete(k); }
  }
  // éléments : le sol change, annoncé 2 s avant
  if (DG.elem >= 0) {
    const K = TOWER.elem.kinds, nx = (DG.elem + 1) % K.length;
    if (tick >= DG.nextElem - TOWER.elem.warn && !DG.elemWarn) { DG.elemWarn = 1; caption(`Attention : le sol va devenir ${K[nx][1]} !`, 1600); }
    if (tick >= DG.nextElem) { DG.elem = nx; DG.elemWarn = 0; DG.nextElem = tick + TOWER.elem.every; DG.zc = K[nx][2]; DG.zname = 'Sol ' + K[nx][1]; }
  }
  // alarme : un Veilleur qui te voit prévient les autres autour
  if (worldOf(DG.fl).mech.includes('alarme')) for (const o of DG.mobs) if (o.seen && !o.alarmed && !o.sad) {
    o.alarmed = 1; let n = 0;
    for (const p of DG.mobs) if (p !== o && !p.seen && !p.gate && !p.boss && !p.sad && !p.amb && Math.abs(p.x - o.x) + Math.abs(p.y - o.y) <= 6) { p.seen = 1; p.alarmed = 1; p.alert = tick; p.last = tick; p.cd = CFG.ai.spot; n++; }
    if (n && DG.alarm < 2) { DG.alarm++; caption('Alarme ! Les Veilleurs t\'ont repéré.', 1400); }
  }
}
function finDraw() {
  if (save?.map === 'donjon' && DG) {
    const T = 16 * Z, sx = x => Math.round(x * Z - cam.x), sy = y => Math.round(y * Z - cam.y), w = worldOf(DG.fl);
    for (const [x, y] of DG.fakes || []) { const k = (Math.sin(tick / 9 + x) + 1) / 2, cx = sx(x * 16 + 8), cy = sy(y * 16 + 8), el = (r, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, r, r * .7, 0, 0, 7); g.fill(); }; el(T * .62, `rgba(150,110,255,${.2 + k * .35})`); el(T * .46, '#2a1850'); el(T * (.12 + k * .22), '#b9a0ff'); if (tick % 50 < 6) { g.strokeStyle = '#fff8'; g.lineWidth = Z; g.beginPath(); g.moveTo(cx - T * .3, cy - T * .2); g.lineTo(cx + T * .2, cy + T * .25); g.stroke(); } }
    if (DG.tidal?.size) for (const k of DG.tidal) { const [x, y] = k.split(',').map(Number), X = sx(x * 16), Y = sy(y * 16); g.fillStyle = DG.tideUp ? `rgba(40,110,170,${.75 + Math.sin(tick / 15 + x) * .08})` : 'rgba(40,60,70,.28)'; g.fillRect(X, Y, T, T); if (DG.tideUp && (tick + x * 9) % 40 < 20) { g.fillStyle = '#cfefff88'; g.fillRect(X + 3 * Z, Y + 6 * Z, 6 * Z, Z); } }
    if (w.mech.includes('bulles')) for (const o of DG.mobs) if (o.amb) for (let i = 0; i < 3; i++) { const t = (tick + i * 23 + o.x * 5) % 70, X = sx(o.x * 16 + 5 + i * 3), Y = sy(o.y * 16 + 14 - t * .25); g.strokeStyle = `rgba(200,240,255,${1 - t / 70})`; g.lineWidth = Z * .7; g.strokeRect(X, Y, 2 * Z, 2 * Z); }
    if (deuilNow() && worldOf(DG.fl).n < 10 && tick % 2 === 0) {} // la pluie vient de fx2
  } else if (save && !map()?.inside && !save.map.startsWith('souv') && deuilNow()) { // dehors seulement : il ne pleut pas dans une maison
    g.fillStyle = 'rgba(20,10,40,.22)'; g.fillRect(0, 0, cv.width, cv.height); drawFx('rain', .5); }
  else if (save?.story?.ending && ['bourg', 'route', 'tour'].includes(save.map)) { const c = save.story.ending; if (c === 'liberer') drawFx('fireflies2', .6); else if (c === 'gardien') { g.fillStyle = 'rgba(40,20,80,.15)'; g.fillRect(0, 0, cv.width, cv.height); } }
  fxlDraw();
}
const _storyDrawF = storyDraw;
storyDraw = () => { _storyDrawF(); finDraw(); };
const _storyTickF = storyTick;
storyTick = () => { _storyTickF(); finTick(); };

// ---------- nouvelles particules (pluie qui tombe jusqu'au sol, bulles, pétales, poussière...)
function drawFx(fx, amt = 1) {
  const W = cv.width, H = cv.height, t = tick, z = Z, P2 = (n, f) => { n = Math.max(1, Math.round(n * GFX.part * amt)); for (let i = 0; i < n; i++) f(i, ((i * 7919) % 1000) / 1000, ((i * 104729) % 1000) / 1000); };
  if (fx === 'rain') { // gouttes lentes, chacune finit sa chute par une éclaboussure au sol
    g.strokeStyle = 'rgba(170,200,255,.45)'; g.lineWidth = z * .6; g.beginPath();
    P2(70, (i, a, b) => { const life = 90 + b * 60, p = ((t + i * 37) % life) / life, x = a * W + Math.sin(i) * 30 * z - p * 18 * z, y0 = b * H * .5, y = y0 + p * (H * .55); if (p < .92) { g.moveTo(x, y); g.lineTo(x - 1.5 * z, y + 7 * z); } });
    g.stroke(); g.strokeStyle = 'rgba(190,215,255,.5)'; g.beginPath();
    P2(70, (i, a, b) => { const life = 90 + b * 60, p = ((t + i * 37) % life) / life; if (p >= .92) { const x = a * W + Math.sin(i) * 30 * z - 18 * z * .92, y = b * H * .5 + .92 * H * .55 + 7 * z, r = (p - .92) / .08 * 4 * z; g.moveTo(x + r + z, y); g.ellipse(x, y, r + z, r * .4 + z * .3, 0, 0, 7); } });
    g.stroke(); g.fillStyle = 'rgba(160,180,210,.06)'; g.fillRect(0, 0, W, H);
  }
  if (fx === 'bubbles') P2(26, (i, a, b) => { const y = H - (b * H + t * (.3 + a * .4) * z) % H, x = a * W + Math.sin(t / 30 + i) * 8 * z; g.strokeStyle = 'rgba(200,240,255,.5)'; g.lineWidth = z * .6; g.strokeRect(x, y, (2 + i % 3) * z, (2 + i % 3) * z); });
  if (fx === 'petals' || fx === 'seasons') P2(34, (i, a, b) => { const y = (b * H + t * .5 * z * (1 + a)) % H, x = (a * W + Math.sin(t / 35 + i) * 20 * z + t * .25 * z) % W; g.fillStyle = fx === 'seasons' ? ['#ffffffc0', '#e0a040c0', '#ffb0d0c0', '#90d070c0'][i % 4] : i % 2 ? '#ffc0d8c0' : '#fff0f4b0'; g.fillRect(x, y, 2 * z, z); });
  if (fx === 'dust') P2(40, (i, a, b) => { const x = (a * W + t * .15 * z * (i % 2 ? 1 : -1) + W) % W, y = (b * H + Math.sin(t / 60 + i) * 10 * z), k = (Math.sin(t / 30 + i) + 1) / 2; g.fillStyle = `rgba(230,210,170,${.15 + k * .3})`; g.fillRect(x, y, z, z); });
  if (fx === 'sparks') P2(30, (i, a, b) => { const k = Math.max(0, Math.sin(t / 14 + i * 2.3)); if (k > .7) { g.fillStyle = `rgba(220,240,255,${k})`; const X = a * W, Y = b * H; g.fillRect(X - z, Y, 3 * z, z); g.fillRect(X, Y - z, z, 3 * z); } });
  if (fx === 'leavesUp') P2(34, (i, a, b) => { const y = H - (b * H + t * .5 * z * (1 + a)) % H, x = (a * W + Math.sin(t / 40 + i) * 14 * z) % W; g.fillStyle = i % 2 ? '#7cc06cc0' : '#4a8a50c0'; g.fillRect(x, y, 2 * z, z); });
  if (fx === 'rocks') P2(12, (i, a, b) => { const x = a * W, y = b * H + Math.sin(t / 50 + i) * 12 * z, s = (3 + i % 4) * z; g.fillStyle = '#3a2a50c0'; g.fillRect(x, y, s * 2, s); g.fillStyle = '#6a5a8080'; g.fillRect(x, y, s * 2, z); });
  if (fx === 'turquoise' || fx === 'fireflies2' || fx === 'onefly' || fx === 'lanterns' || fx === 'bluefire') {
    const n = fx === 'onefly' ? 1 : fx === 'lanterns' ? 14 : fx === 'bluefire' ? 18 : 26, col = fx === 'lanterns' ? '255,190,100' : fx === 'bluefire' ? '110,170,255' : fx === 'onefly' ? '255,245,180' : '110,240,220';
    for (let i = 0; i < Math.max(1, Math.round(n * (fx === 'onefly' ? 1 : GFX.part) * amt)); i++) { const a = ((i * 7919) % 1000) / 1000, b = ((i * 104729) % 1000) / 1000, x = fx === 'onefly' ? W / 2 + Math.sin(t / 50) * 40 * z : (a * W + Math.sin(t / 90 + i) * 50 * z) % W, y = fx === 'onefly' ? H * .42 + Math.cos(t / 40) * 20 * z : fx === 'bluefire' ? b * H - ((t * .4 + i * 13) % 30) * z : (b * H + Math.cos(t / 110 + i * 2) * 30 * z) % H, k = (Math.sin(t / 20 + i * 3) + 1) / 2, r = (fx === 'lanterns' ? 14 : 8) * z; g.drawImage(halo(col, .35 + k * .5), x - r, y - r, r * 2, r * 2); g.fillStyle = `rgba(${col},1)`; g.fillRect(x, y, z * (fx === 'lanterns' ? 2 : 1), z * (fx === 'lanterns' ? 2 : 1)); }
  }
  if (fx === 'mist') for (let i = 0; i < Math.min(3, GFX.fog); i++) { const x = ((i * 300 + t * .3) % (W + 400 * z)) - 200 * z, y = (i * 0.37 % 1) * H; g.drawImage(halo('150,140,180', .14), x - 160 * z, y - 160 * z, 320 * z, 320 * z); }
}
const _moodF = drawMood;
drawMood = th => {
  _moodF(th);
  if (!['fireflies', 'leaves', 'fog', 'autumn', 'redmoon', 'ash', 'snow', 'wisps', 'blood', 'mist', 'storm', 'eclipse', 'embers', 'stars'].includes(th.fx)) drawFx(th.fx);
  if (th.fx2) drawFx(th.fx2, .6);
};
// musique plus lente et vide pendant le deuil, thème d'espoir au monde 10
const _musicF = music;
music = n => { _musicF(n); const d = deuilNow(); if (AUD.cur && d > .2) { AUD.cur.preservesPitch = false; AUD.cur.playbackRate = 1 - .16 * d; AUD.cur.volume *= 1 - .3 * d; } };

// ---------- village : PNJ qui remarquent ton état, et la fin choisie
const SADL = {
  vieux: ["Vieil Armand : Ton père est revenu du trentième avec cette tête-là. Il s'est assis à côté de moi et il a pêché sans appât jusqu'au soir. La place est libre, si tu veux.", "Vieil Armand : Une fête ? Quelle fête ? Je me suis couché à huit heures, moi, j'avais mal aux genoux."],
  enfant: ["Lou : Ysolde m'a dit de pas te poser de questions. Alors j'en pose pas. Mais si tu veux m'en poser une, t'as le droit.", "Lou : J'ai rêvé que t'étais pas rentré. Du coup je suis venue vérifier. C'est bon, je peux aller jouer."],
  mira: ["Mira : Le portail s'est rallumé cette nuit, en violet et à l'envers. J'ai mis une colonne de plus dans mon cahier, pour les étages après cinquante."],
};
const ENDL = {
  detruire: { vieux: ['Vieil Armand : Je voulais te dire quelque chose sur ton père, et je ne sais plus quoi. Je ne sais plus son nom non plus. Excuse-moi, c\'est l\'âge.'], enfant: ['Lou : J\'ai cherché des Échos dans les herbes toute la matinée, et y en a plus un seul. J\'avais gardé du pain pour eux.'], mira: ['Mira : Plus personne ne monte. J\'ai rangé mon cahier. Hier, des gens pique-niquaient sur les marches.'] },
  liberer: { vieux: ["Vieil Armand : Une luciole est entrée dans la cuisine hier soir. Elle s'est posée sur la chaise de ma femme, et elle est restée jusqu'à la fin de la soupe. Merci, petit."], enfant: ['Lou : Les lucioles sont revenues ! Y en a une qui me suit partout, même aux toilettes !'], mira: ['Mira : Vingt-deux montées cette semaine et vingt-deux retours. Les gens y vont avec un panier, ils rentrent pour le dîner.'] },
  gardien: { vieux: ['Vieil Armand : Alors, ils t\'ont donné ta journée ? Je regarde ta lanterne tous les soirs, depuis mon banc. Elle éclaire mieux que celle d\'Aubin.'], enfant: ['Lou : C\'est vrai que t\'habites tout en haut ? T\'as une chambre ? Tu manges quoi ?'], mira: ['Mira : Je te laisse du courrier chaque lundi au pied de l\'escalier. Aubin dit que les lettres disparaissent, alors j\'imagine que tu les as.'] },
};
for (const list of [NPCS.bourg, NPCS.tour]) for (const n of list) if (SADL[n.id] && n.lines) { const o = n.lines; n.lines = () => { const e = save.story?.ending; if (e && ENDL[e][n.id]) return ENDL[e][n.id]; if (inDeuil()) return SADL[n.id]; return typeof o === 'function' ? o() : o; }; }
const ysF = NPCS.bourg.find(n => n.id === 'ysolde'), _ysF = ysF.talk;
ysF.talk = async () => {
  const st = save.story || {};
  if (st.ending && !st.ysEnd) { st.ysEnd = 1; healAll(); return say({ detruire: "Ysolde : Tu es rentré. J'ai sorti deux tasses, et je n'arrive pas à me rappeler pour qui est la deuxième. Assieds-toi, prends-la.", liberer: "Ysolde : Il est passé cette nuit. Il a réparé la charnière de la porte, celle que je lui demandais depuis des années. Après, il a dit au revoir. Merci, mon grand.", gardien: "Ysolde : Tu as la journée, c'est ça ? Alors on commence par manger. J'ai fait du pain, et j'ai gardé le croûton." }[st.ending]); }
  if (inDeuil() && !st.deuilTalk) { st.deuilTalk = 1; healAll(); await say(`Ysolde : ${save.name}, tu n'as pas touché à ton assiette depuis la fête. Je ne vais pas te demander ce que tu as vu là-haut.`); return say("Ysolde : J'y suis montée, moi aussi, quand j'étais jeune. J'avais emporté deux gamelles. J'en ai redescendu une pleine, et ma mère l'a lavée sans rien me demander. Toi, quand tu rentres, tu me racontes. D'accord ?"); }
  return _ysF();
};
// titres et quêtes jusqu'à 100
if (typeof RANKS !== 'undefined') RANKS.push([60, 'Sauveur d\'Aubrume', '#b9a0ff'], [80, 'Veilleur des souvenirs', '#7ff0ff'], [100, "Cœur d'Aubrume", '#fff6d0']);

// ---------- Lune Rouge et Éclipse vivantes : la lune suit un peu la caméra, sa lumière respire, des reflets et des ombres glissent au sol
const _moonF = drawMoon;
drawMoon = (kind, W, H) => {
  const t = tick, red = kind !== 'eclipse', col = red ? '255,60,70' : '255,236,190', br = (Math.sin(t / 110) + 1) / 2;
  g.save(); g.translate(Math.round(-((cam.x * .03) % (W * .3))), Math.round(Math.sin(t / 160) * 3 * Z - cam.y * .01)); g.globalAlpha = .85 + br * .15; _moonF(kind, W, H); g.restore(); g.globalAlpha = 1;
  g.fillStyle = `rgba(${col},${.03 + br * .05})`; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const x = ((i * W * .33 + t * (.18 + i * .05) * Z - cam.x * .5) % (W + 400 * Z) + W + 400 * Z) % (W + 400 * Z) - 200 * Z, y = H * (.45 + i * .14) - cam.y * .05 % 40, r = (90 + i * 30) * Z; g.drawImage(halo(i % 2 ? col : '0,0,0', i % 2 ? .12 + br * .06 : .18), x - r, y - r * .5, r * 2, r); }
  for (let i = 0; i < Math.round(24 * GFX.part); i++) { const a = ((i * 7919) % 1000) / 1000, b = ((i * 104729) % 1000) / 1000, y = H - (b * H + t * (.2 + a * .3) * Z) % H, x = (a * W + Math.sin(t / 50 + i) * 12 * Z) % W, k = (Math.sin(t / 15 + i) + 1) / 2; g.fillStyle = `rgba(${col},${.25 + k * .5})`; g.fillRect(x, y, Z, Z); }
};

// ---------- victoire contre un gardien : une petite scène propre au monde
const VICT = {
  1: ['120,255,160', 'Les lucioles reviennent dans la forêt. Trois d\'entre elles se posent sur tes Échos, et plus personne n\'ose bouger.', 660],
  2: ['200,230,255', 'La pluie du marais s\'arrête. Les grenouilles sortent la tête et regardent en l\'air, l\'une après l\'autre.', 520],
  3: ['190,220,255', 'Les cristaux se mettent à chanter tous ensemble, une seule note. Tes Échos essaient de la faire aussi.', 880],
  4: ['255,220,140', 'Les nuages s\'écartent. On voit les toits de Cendrebourg tout en bas, et quelqu\'un a étendu du linge.', 740],
  6: ['110,240,220', "Un homme passe derrière la porte avec une lanterne. Il boite de la jambe gauche. Le temps que tu arrives, le couloir est vide.", 440],
  7: ['120,200,255', "La mer se calme. Des bulles remontent, et quand elles éclatent on entend rire des enfants.", 590],
  8: ['255,170,90', 'Le feu s\'éteint, la glace fond, et tu peux enfin poser les deux pieds sur le même sol.', 500],
  9: ['230,210,160', 'Toutes les cloches de la cité sonnent une fois. Derrière une fenêtre, un Veilleur enlève son casque et se gratte la tête.', 392],
};
async function bossVictoryFx(fl) {
  const v = VICT[worldOf(fl).n]; if (!v || !DG) return;
  const [col, txt, note] = v, [x, y] = DG.stairs;
  cine(true); FXL.skyCol = col; sfx('shiney.ogg', .4);
  for (let k = 0; k < 4; k++) { spawnFlies(x, y + 1, 30, col); spawnFlies(P.x, P.y, 12, col); tone(note * (1 + k * .25), .5, 'sine', .04); await sleep(300); }
  await tween(k => { FXL.sky = k * .7; }, 70);
  if (worldOf(fl).n === 6) { CS.phantom = { x: x + 2, y: y - 1, until: tick + 140 }; }
  await say(txt, 2200);
  await tween(k => { FXL.sky = .7 * (1 - k); }, 50); FXL.sky = 0; FXL.skyCol = '255,190,110'; cine(false);
}

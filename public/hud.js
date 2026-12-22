// Échos d'Aubrume : HUD (carte de chasseur, menu latéral, quêtes, réglages)
// chargé en dernier, partage les variables globales des autres scripts

// ---------- icônes en pixel (10x10, une lettre par couleur)
const PIXCOL = { k: '#241d12', b: '#d9b878', d: '#b08a4f', p: '#ece0c4', l: '#6fe3c1', r: '#c4503f', v: '#9a6fe0', V: '#c4a8ff', n: '#2a3a5c', y: '#f3c64a' };
const ICONS = {
  quest: ['.kkkkkkkk.', 'kbbbbbbbbk', '.kppppppk.', '.kpkkkkpk.', '.kppppppk.', '.kpkkkppk.', '.kppppppk.', '.kpkkkkpk.', 'kbbbbbbbbk', '.kkkkkkkk.'],
  team: ['.k......k.', 'klk....klk', 'kllkkkkllk', 'kllllllllk', 'klkllllklk', 'kllllllllk', 'kllkkkkllk', '.kllllllk.', '..kkkkkk..', '..........'],
  bag: ['...kkkk...', '..kd..dk..', '.kkkkkkkk.', 'kbbbbbbbbk', 'kbbbkkbbbk', 'kbbbkpkbbk', 'kbbbbbbbbk', 'kddddddddk', '.kkkkkkkk.', '..........'],
  rec: ['kkkkkkkkkk', 'kbkbbbbkbk', 'kbkpbbbkbk', '.kkbbbbkk.', '..kbbbbk..', '...kbbk...', '....kk....', '...kddk...', '..kddddk..', '..kkkkkk..'],
  set: ['....kk....', '.kk.dd.kk.', '.kddddddk.', '..ddkkdd..', 'kddk..kddk', 'kddk..kddk', '..ddkkdd..', '.kddddddk.', '.kk.dd.kk.', '....kk....'],
  sword: ['........kk', '.......kpk', '......kpk.', '.....kpk..', '.k..kpk...', '.kkkpk....', '..kdk.....', '.kdkkk....', 'kdk..k....', 'kk........'],
  boot: ['..kkkk....', '..kbbk....', '..kbbk....', '..kbbk....', '..kbbkkk..', '.kbbbbbbk.', '.kbbbbbbbk', '.kkkkkkkkk', '..........', '..........'],
  chest: ['..........', '.kkkkkkkk.', 'kbbbbbbbbk', 'kddddddddk', 'kkkkppkkkk', 'kdddkkdddk', 'kddddddddk', 'kddddddddk', 'kkkkkkkkkk', '..........'],
  portal: ['...kkkk...', '..kvvvvk..', '.kvVVVVvk.', '.kvVppVvk.', '.kvVppVvk.', '.kvVVVVvk.', '.kvvvvvvk.', '..kvvvvk..', '...kkkk...', '..........'],
  crown: ['..........', 'k...kk...k', 'kk.kcck.kk', 'kckkcckkck', 'kcccccccck', 'kcccccccck', 'kcpccccpck', 'kkkkkkkkkk', '..........', '..........'],
  star: ['....kk....', '...kyyk...', 'kkkkyykkkk', 'kyyyyyyyyk', '.kyyyyyyk.', '..kyyyyk..', '.kyykkyyk.', '.kyk..kyk.', '.kk....kk.', '..........'],
  stare: ['....kk....', '...knnk...', 'kkkknnkkkk', 'knnnnnnnnk', '.knnnnnnk.', '..knnnnk..', '.knnkknnk.', '.knk..knk.', '.kk....kk.', '..........'],
  heart: ['.kk...kk..', 'krrk.krrk.', 'krrrkrrrk.', 'krrrrrrrk.', '.krrrrrk..', '..krrrk...', '...krk....', '....k.....', '..........', '..........'],
  potion: ['...kkkk...', '...kddk...', '....kk....', '...kppk...', '..kllllk..', '.kllpllllk', '.kllllllk.', '.kllllllk.', '..kkkkkk..', '..........'],
  lantern: ['....kk....', '...k..k...', '..kkkkkk..', '..kyyyyk..', '..kyppyk..', '..kyppyk..', '..kyyyyk..', '..kkkkkk..', '...kddk...', '..........'],
  bed: ['..........', 'k.........', 'k.........', 'kpp.......', 'kppkkkkkkk', 'kbbbbbbbbk', 'kkkkkkkkkk', 'k........k', '..........', '..........'],
  coin: ['...kkkk...', '..kyyyyk..', '.kyypyyyk.', '.kypyyydk.', '.kyyyyydk.', '.kyyyyddk.', '..kyddddk.', '...kkkk...', '..........', '..........'],
  shield: ['kkkkkkkkkk', 'kcccccccck', 'kccchhccck', 'kcchhhhcck', 'kccchhccck', 'kcccccccck', '.kcccccck.', '..kcccck..', '...kcck...', '....kk....'],
};
function pixSvg(rows, cols = {}) {
  let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { const c = cols[ch] || PIXCOL[ch]; if (c) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`; }));
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}

// icônes des cartes, dessinées à l'échelle entière pour rester nettes
const MAPIC = {
  portal: ICONS.portal, chest: ICONS.chest,
  gate: ['kkkkkkkkkk', 'krrrkkrrrk', 'krrrpprrrk', 'krrrpprrrk', 'krpppppprk', 'krrrpprrrk', 'krrrpprrrk', '.krrpprrk.', '..krrrrk..', '...kkkk...'],
  door: ['..kkkkkk..', '.kyyyyyyk.', '.kyddddyk.', '.kyddddyk.', '.kyddddyk.', '.kyddpdyk.', '.kyddddyk.', '.kyddddyk.', '.kyddddyk.', '.kkkkkkkk.'],
  echo: ['.k......k.', 'krk....krk', 'krrkkkkrrk', 'krrrrrrrrk', 'krpkrrpkrk', 'krrrrrrrrk', 'krrkkkkrrk', '.krrrrrrk.', '..kkkkkk..', '..........'],
  boss: ['k...kk...k', 'kykkyykkyk', 'kyyyyyyyyk', 'kkkkkkkkkk', 'krrrrrrrrk', 'kpkrrrrkpk', 'krrrrrrrrk', 'krkpkkpkrk', '.krrrrrrk.', '..kkkkkk..'],
  npc: ['..........', '...kkkk...', '..kddddk..', '..kppppk..', '..kppppk..', '...kkkk...', '..kbbbbk..', '.kbbbbbbk.', '.kbbbbbbk.', '.kkkkkkkk.'],
};
const MAPICC = {};
function mapIcon(x, k, cx, cy, s = 1) {
  const c = MAPICC[k] ||= (() => { const c = mkCanvas(10, 10); drawGrid(c.getContext('2d'), MAPIC[k], 0, 0); return c; })();
  x.imageSmoothingEnabled = false; x.drawImage(c, Math.round(cx - 5 * s), Math.round(cy - 5 * s), 10 * s, 10 * s);
}
const mobIcon = o => o.boss ? 'boss' : o.gate ? 'gate' : 'echo';

// ---------- réglages (son, vitesse du texte, touches)
const SET_KEY = 'echos_reglages';
const DEFBINDS = { up: 'z', down: 's', left: 'q', right: 'd', a: ' ', b: 'x', run: 'Shift', w_quest: 'j', w_team: 'e', w_bag: 'i', w_rec: 'r', w_set: 'o', w_son: 'm' };
const BINDNAMES = { up: 'Haut', down: 'Bas', left: 'Gauche', right: 'Droite', a: 'Parler, valider', b: 'Retour', run: 'Courir', w_quest: 'Quêtes', w_team: 'Équipe', w_bag: 'Sac', w_rec: 'Classement', w_set: 'Réglages', w_son: 'Couper le son' };
const BASEKEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'enter', Escape: 'b', Backspace: 'b', w: 'up', a: 'left' };
const SPEEDS = [['Lente', .7], ['Normale', 1.4], ['Rapide', 2.8], ['Instantanée', 999]];
const SET = Object.assign({ vm: 80, vs: 80, speed: 1.4, binds: {} }, (() => { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch { return {}; } })());
SET.binds = Object.assign({}, DEFBINDS, SET.binds);
SET.v0 ??= 100; SET.vi ??= SET.vs; SET.va ??= SET.vs; SET.part ??= 100; // volume général, menus, ambiance (avant : suivaient les effets), lucioles et météo
const keyName = k => ({ ' ': 'Espace', ArrowUp: 'Haut', ArrowDown: 'Bas', ArrowLeft: 'Gauche', ArrowRight: 'Droite', Shift: 'Maj', Enter: 'Entrée', Escape: 'Échap', Control: 'Ctrl', Tab: 'Tab', Backspace: 'Retour arr.' })[k] || (k.length === 1 ? k.toUpperCase() : k);
function applySettings() {
  for (const k in KEYMAP) delete KEYMAP[k];
  Object.assign(KEYMAP, BASEKEYS);
  for (const [act, key] of Object.entries(SET.binds)) KEYMAP[key] = act;
  AUD.v0 = SET.v0 / 100; for (const k of ['vm', 'vs', 'vi', 'va']) AUD[k] = SET[k] / 100 * AUD.v0;
  GFX.eff = SET.part / 100; if (GFX.key) GFX.part = GFX_LV[GFX.key].part * GFX.eff; if (typeof ISND !== 'undefined' && ISND.master) ISND.master.gain.value = AUD.on ? AUD.vm : 0; if (typeof CAFE !== 'undefined' && CAFE.ctx && save?.map === 'cafe') cafeAudio(true);
  document.body.classList.toggle('sansflash', SET.flash === false); window.TXT_SPD = SET.speed; document.body.classList.toggle('calme', SET.calme === true); hudTaille(true);
  if (AUD.cur) AUD.cur.volume = musVol(AUD.cur);
  localStorage.setItem(SET_KEY, JSON.stringify(SET));
  renderSide();
}
function onSound() { if ($('#win .setw')) openSettings(); }

// ---------- langue : la page est rechargée dans l'autre version, la partie est la même
const langue = () => /\/en\//.test(location.pathname) ? 'en' : 'fr';
function changeLangue(l) { if (l === langue()) return; SET.lang = l; const b = SET.binds, q = l === 'en' ? [['z', 'w'], ['q', 'a']] : [['w', 'z'], ['a', 'q']]; if (b.up === q[0][0] && b.left === q[1][0]) { b.up = q[0][1]; b.left = q[1][1]; } localStorage.setItem(SET_KEY, JSON.stringify(SET)); if (mode !== 'title') store(); location.replace((l === 'en' ? 'en/' : '../') + location.search); }

{ const x = Object.assign(document.createElement('button'), { type: 'button', id: 'tlang', className: 'btn pierre', lang: langue() === 'en' ? 'fr' : 'en', textContent: langue() === 'en' ? 'Français' : 'English' }); x.onclick = () => changeLangue(x.lang); $('#title').append(x); }

// ---------- taille du texte et HUD serré
const TAILLES = { petit: 1, moyen: 1.25, gros: 1.5 }, HT = { z: 1, cle: '', mq: null };
// L'interface suit l'écran comme le monde : la mise en page de 1280 par 720 grandit d'un bloc, par quarts. Le réglage du joueur s'y ajoute,
// jamais au point de sortir de l'écran : il reste toujours au moins 960 par 540 pour la mise en page
function hudTaille(force) {
  const ecran = Math.max(1, Math.min(3, Math.floor(Math.min(innerWidth / 1280, innerHeight / 720) * 4) / 4)), z = Math.max(1, Math.min((TAILLES[SET.txt] || 1) * ecran, innerWidth / 960, innerHeight / 540));
  if (z !== HT.z) {
    HT.z = z; document.documentElement.style.setProperty('--zt', z);
    // les paliers de mise en page suivent la taille du texte, comme avec le zoom du navigateur
    HT.mq ||= [...document.styleSheets].filter(s => /\/(style|carnet|cartes|ecrans|villes|coop|carte-monde|pause|reglages|menus)\.css/.test(s.href || '')).flatMap(s => [...s.cssRules].filter(r => r.media && /px/.test(r.media.mediaText)).map(r => [r, r.media.mediaText]));
    for (const [r, t] of HT.mq) r.media.mediaText = t.replace(/([\d.]+)px/g, (_, n) => n * z + 'px');
  }
  const L = $('#lcol'), R = $('#rcol'), C = $('#chat'), S = $('#side .prim'), b = document.body.classList; if (!L?.offsetHeight) return;
  const cle = () => [innerWidth, innerHeight, z, L.offsetHeight, R.offsetHeight, C.offsetHeight, C.offsetTop, S?.offsetTop].join(); if (!force && cle() === HT.cle) return;
  b.remove('lserre', 'rserre'); if (innerWidth / z > 760) { const r = e => e.getBoundingClientRect(); b.toggle('lserre', r(L).bottom > r(C).top - 4); b.toggle('rserre', r(R).bottom > r(S || C).top - 6); } HT.cle = cle();
}
addEventListener('resize', () => hudTaille()); setInterval(() => { if (mode === 'world') hudTaille(); }, 300);

// ---------- combat : ce qui a été renforcé ou affaibli, à côté des PV
const ETATN = { atk: 'ATQ', def: 'DÉF' };
const _platesH = plates; plates = function () {
  _platesH(); for (const s of ['foe', 'me']) {
    const el = plateEl[s], t = Object.entries(B.st?.[s] || {}).filter(([k, v]) => v && ETATN[k]).map(([k, v]) => `<b class="${v > 0 ? '' : 'bas'}">${ETATN[k]} ${v > 0 ? '+' : '-'}${Math.abs(v)}</b>`).join('');
    if (el.dataset.e === t) continue; el.dataset.e = t; let d = el.querySelector('.etats'); if (!d) { d = document.createElement('div'); d.className = 'etats'; el.append(d); } d.innerHTML = t;
  }
};

// ---------- quêtes
function questList() {
  const fl = save.flags || {}, st = save.story || {}, best = save.best || 0;
  const main = [
    ['Choisir ton premier Écho', save.team.length > 0],
    ['Attraper un Écho sur la Route 1', save.team.length + (save.box || []).length >= 2 || fl.lina],
    ['Battre la pêcheuse Lina', !!fl.lina],
    ['Entrer dans la Tour de Brume', best >= 1],
    ...[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(n => [`Vaincre le gardien de l'étage ${n}`, !!st['pal' + n] || best > n]),
  ];
  const tr = Object.keys(TRACES), found = tr.filter(n => st['t' + n]).length;
  return { main, found, total: tr.length };
}
function openQuests() {
  const b = openWin('Quêtes', true, true), q = questList(), but = goalText() || "Rien pour l'instant.", cur = q.main.find(x => !x[1]), fait = q.main.filter(x => x[1]), [, ou, quoi] = /^([^:]{3,40}?)\s?:\s(.+)$/s.exec(but) || [0, '', but];
  const pas = q.main.map(([t, ok]) => [/étage (\d+)$/.exec(t)?.[1], ok, t]).filter(x => x[0]);
  $('#win').dataset.mat = 'papier'; b.innerHTML = `<div class="qtop"><canvas width="172" height="56" aria-hidden="true"></canvas><div class="qnow"><small>${ou ? esc(ou) : 'À faire maintenant'}</small><p>${esc(quoi.replace(/^./, c => c.toUpperCase()))}</p></div><button type="button" class="btn papier center" data-carte>${ico('map')}<span>Voir la carte</span></button></div>
    <div class="quests"><section class="hist"><h3>L'histoire</h3><p>${cur ? esc(cur[0]) : 'Tout ce qui est ouvert est fait.'}</p>${(save.best || 0) < 1 ? '' : `<ol class="chemin">${pas.map(([n, ok, t]) => `<li class="${ok ? 'ok' : cur && cur[0] === t ? 'cur' : ''}" title="${esc(t)}">${n}</li>`).join('')}</ol>`}</section>
    ${(save.best || 0) < 1 ? '' : `<section class="hist"><h3>Les traces de ton père</h3><p>${q.found} trouvée${q.found > 1 ? 's' : ''} sur ${q.total}, cachées dans les étages</p><div class="traces" aria-hidden="true">${Array.from({ length: q.total }, (_, i) => `<i class="${i < q.found ? 'ok' : ''}"></i>`).join('')}</div></section>`}
    ${fait.length ? `<details class="qfini" open><summary>Déjà fait, ${fait.length}</summary>${fait.map(([t]) => `<div class="qrow ok"><i class="qi">${ico('ok')}</i><span>${esc(t)}</span></div>`).join('')}</details>` : ''}</div>`;
  const c = b.querySelector('.qtop canvas'), S = ctPeint('quetes', {}, 172); if (S) ctAnime(S, c); b.querySelector('[data-carte]').onclick = () => { sfx('menu.ogg', .3); openInfo('map'); };
}

// ---------- barre du bas : quatre fenêtres toujours là avec leur nom et leur touche, le reste sous « Plus »
const SIDE = [['quest', 'Quêtes'], ['team', 'Équipe'], ['bag', 'Sac'], ['map', 'Carte'], ['rec', 'Classement'], ['set', 'Réglages']], SIDE1 = ['quest', 'team', 'bag', 'map'];
const sidePlus = on => { const c = document.body.classList; if (c.contains('sideplus') === !!on) return; c.toggle('sideplus', !!on); $('#side .plus')?.setAttribute('aria-expanded', !!on); };
function renderSide() {
  const n = $('#side'); if (!n) return; const on = document.body.classList.contains('sideplus');
  const bt = ([w, l]) => { const t = SET.binds['w_' + w], k = t ? keyName(t) : ''; return `<button class="btn" data-w="${w}" type="button" aria-label="${l}${k ? ', ' + esc(k) : ''}"><i class="ic">${ico(w)}</i><span class="lb">${l}</span><kbd>${esc(k)}</kbd></button>`; };
  n.innerHTML = `<div class="tous" id="sidetous">${SIDE.filter(s => !SIDE1.includes(s[0])).map(bt).join('')}</div><div class="prim">${SIDE1.map(w => bt(SIDE.find(s => s[0] === w))).join('')}<button class="btn plus" type="button" aria-expanded="${on}" aria-controls="sidetous"><i class="ic">${ico('plus')}</i><span class="lb">Plus</span></button></div>`;
  n.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { b.blur(); if (mode === 'world' && !lock) { sidePlus(false); openInfo(b.dataset.w); } });
  n.querySelector('.plus').onclick = e => { e.currentTarget.blur(); sidePlus(!document.body.classList.contains('sideplus')); };
  lastGoal = '';
}
addEventListener('pointerdown', e => { if (!e.target.closest?.('#side')) sidePlus(false); }, true);
let lastGoal = '';
setInterval(() => { const q = $('#goal .t'), t = save?.team?.length ? goalText() : ''; if (q && t !== lastGoal) { lastGoal = t; q.textContent = t; } }, 500);

const _openInfoH = openInfo;
openInfo = w => w === 'quest' ? openQuests() : w === 'set' ? openSettings() : _openInfoH(w);

// ---------- carte de chasseur
const RANKS = [[0, 'Recrue', '#7d7766'], [1, 'Éclaireur', '#5f9a64'], [10, 'Traqueur', '#4f7fc0'], [20, 'Pisteur de brume', '#9a6fe0'], [30, 'Veilleur', '#c4503f'], [40, "Chasseur d'aube", '#d9a84a'], [50, 'Légende', '#f3e2a0']];
const rankOf = best => RANKS.filter(r => best >= r[0]).pop();
updateHUD = function (force) {
  if (!save?.team.length) return;
  const k = JSON.stringify([save.team.map(m => [m.id, m.lvl, m.hp, m.xp, m.nick]), save.name, save.best, save.run, save.coins, SET.gfx]);
  if (k === hudKey && !force) return; hudKey = k;
  const [, rank, col] = rankOf(save.best || 0), perks = Object.entries(save.run || {}).map(([k, n]) => PERKS[k][0] + (n > 1 ? ' x' + n : '')).join(', ');
  const p = $('#party'), pv = (m, r) => `<div class="bar"><i style="width:${r * 100}%;background:${hpCol(r)}"></i></div>`;
  // en tête : tout est écrit. Les autres : une vignette, une barre, « K.O. » en toutes lettres, le reste dans l'infobulle
  const un = (m, i) => { const mx = stat(m, 'hp'), r = m.hp / mx, xp = m.lvl >= 100 ? 1 : clamp((m.xp - xpFor(m.lvl)) / (xpFor(m.lvl + 1) - xpFor(m.lvl)), 0, 1), et = m.hp ? `${m.hp}/${mx} PV` : 'K.O.';
    return i ? `<button type="button" class="mon ${m.hp ? '' : 'ko'}" data-i="${i}" title="${esc(nm(m))}, N.${m.lvl}, ${et}. ${m.hp ? 'Mettre en tête' : "Plume d'aube, ou soins au village et à la Halte"}"><img src="${icon(m.id)}" alt="">${m.hp ? pv(m, r) : '<b>K.O.</b>'}</button>`
      : `<div class="mon lead ${m.hp ? '' : 'ko'}" data-i="0"><img src="${icon(m.id)}" alt=""><div class="g"><div class="l"><b>${esc(nm(m))}</b><span>N.${m.lvl}</span></div>${pv(m, r)}<div class="l"><span>${et}</span></div><div class="xpb"><i style="width:${xp * 100}%"></i></div></div></div>`; };
  p.innerHTML = `<div class="hcard" style="--rk:${col}"><canvas class="face" width="16" height="16"></canvas><div class="cn"><b>${esc(save.name)}</b><small>${rank}</small></div><span class="co"><img class="coin" src="img/items/good_penny.png" alt="Pièces">${save.coins || 0}</span></div>${un(save.team[0], 0)}${save.team.length > 1 ? `<div class="rang">${save.team.slice(1).map((m, i) => un(m, i + 1)).join('')}</div>` : ''}${perks ? `<div class="perk"><i>${ico('bless')}</i><span>${esc(perks)}</span></div>` : ''}`;
  const fc = p.querySelector('.face').getContext('2d'); fc.imageSmoothingEnabled = false; drawChar(fc, cosMoi(), 'down', 1, 0, -9, 1);
  p.querySelectorAll('.mon').forEach(el => el.onclick = () => { el.blur(); const i = +el.dataset.i; if (i && !lock && mode === 'world') { save.team.unshift(save.team.splice(i, 1)[0]); store(); updateHUD(true); } });
};

applySettings();

// icône devant certains choix de menu, d'après leur libellé
const LABEL_ICONS = [[/^(Attaque|Combattre)/, 'sword'], [/^Sac$/, 'bag'], [/^Échos$/, 'team'], [/^Fuite|chasser/i, 'boot'], [/^Dormir/, 'bed'], [/^(Acheter|Vendre)/, 'coin'], [/[Ss]oign|[Rr]epos/, 'heart'], [/[ÉE]chang/, 'team'], [/^Ouvrir|coffre/i, 'chest'], [/[Pp]ortail|[ÉE]tage suivant|Monter/, 'portal']];
const iconFor = label => { const m = LABEL_ICONS.find(([r]) => r.test(label || '')); return m ? `<i class="mic">${ico(m[1])}</i>` : ''; };
// légende de la minicarte en icônes
const mapLegend = () => `<span><i class="dot" style="background:#7fe7d2"></i>Toi</span>` + [['portal', 'Portail'], ['chest', 'Coffre'], ['door', 'Porte'], ['echo', 'Écho'], ['gate', 'Passage'], ['boss', 'Gardien']].map(([k, t]) => `<span>${pixSvg(MAPIC[k])}${t}</span>`).join('');
{ const l = $('#mini .legend'); if (l) l.innerHTML = mapLegend(); }

// portail du monde : arche de pierre en pixel, cœur de brume qui tourne, lucioles qui montent
function drawPortalPx(cx, cyBottom, T) {
  const s = T / 11, W = 16, H = 18, x0 = cx - W * s / 2, y0 = cyBottom - H * s, t = tick;
  const sw = ['#2a1850', '#5a3aa0', '#9a6fe0', '#c4a8ff'];
  g.fillStyle = 'rgba(16,24,43,.45)'; g.beginPath(); g.ellipse(cx, cyBottom - s, 8 * s, 2.5 * s, 0, 0, 7); g.fill();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + .5 - 8) / 8, dy = (y + .5 - 10) / 10, din = ((x + .5 - 8) / 5.6) ** 2 + ((y + .5 - 10.5) / 8) ** 2, d = dx * dx + dy * dy;
    if (y > 16 || d > 1) continue;
    let c;
    if (din > 1) c = y === 16 ? '#3c3446' : (x + y) % 3 ? '#6b6478' : '#8a8296';
    else { const a = Math.atan2(y - 10.5, x - 8), r = Math.sqrt(din); c = sw[(Math.floor(a / 1.05 + t / 14 - r * 3) % 4 + 4) % 4]; if (r < .25) c = t % 40 < 20 ? '#ece0c4' : '#c4a8ff'; }
    g.fillStyle = c; g.fillRect(Math.round(x0 + x * s), Math.round(y0 + y * s), Math.ceil(s), Math.ceil(s));
  }
  for (let i = 0; i < 6; i++) { const k = ((t + i * 37) % 120) / 120, px = 3 + ((i * 5) % 11), py = 17 - k * 22; g.fillStyle = `rgba(111,227,193,${1 - k})`; g.fillRect(Math.round(x0 + px * s), Math.round(y0 + py * s), Math.ceil(s), Math.ceil(s)); }
}

// ---------- scènes des lieux : décor pixel, PNJ agrandi, réplique, au-dessus des boutons du menu
const SW = 160, SH = 56;
const SCENES = [
  [/^Boutique|^Vendre, tu as/, { kind: 'shop', who: 'Marchand Gus', skin: 'miner', line: 'Potions, lanternes, tout est rangé. Prends ton temps.' }],
  [/^Marchand/, { kind: 'stall', who: 'Marchand ambulant', skin: 'rogue', line: "Je repars dans une minute. Ou dans un étage." }],
  [/^Entraînement/, { kind: 'gym', who: 'Coach Théo', skin: 'postboy', line: 'On tape dans le mannequin, pas dans le coach.' }],
  [/^Salle de repos/, { kind: 'rest', line: 'Un lit de camp, une lanterne. Assez pour souffler.' }],
  [/[ÉE]chang|^Contre |^Quel Écho proposer|^Combien \?|^Quel objet/, { kind: 'trade', who: 'Troqueuse Maëlle', skin: 'heroine', line: "Un Écho contre un Écho. Tu ne pourras pas le reprendre." }],
  [/^Tour de Brume/, { kind: 'tower', who: 'Veilleur Aubin', skin: 'knight', line: 'La porte est ouverte. Elle ne referme que derrière toi.' }],
  [/hutte de Dame Brindille/, { kind: 'hut', who: 'Dame Brindille', skin: 'florist', line: 'Assieds-toi, petit. Les herbes font le reste.' }],
  [/^Tailleur|Garde-robe/, { kind: 'tailor', who: 'Tailleur', skin: 'childactor', line: 'Les cintres sont rangés par couleur. Il y a un miroir au fond.' }],
  [/Carnet de la maison|Carnet de projets|Nourrir un Écho/, { kind: 'home', line: 'Chez toi. La lanterne de ton père est toujours au mur.' }],
  [/Autel de brume|Puits aux vœux|Pierre des runes|^Portail/, { kind: 'shrine', line: 'La pierre est tiède sous ta main. Il y a des traces de griffes sur le bord.' }],
];
const IMGC = {};
const imgOf = src => IMGC[src] ||= Object.assign(new Image(), { src });
function drawGrid(c, rows, x, y, cols = {}) { rows.forEach((r, j) => [...r].forEach((ch, i) => { const col = cols[ch] || PIXCOL[ch]; if (col) { c.fillStyle = col; c.fillRect(x + i, y + j, 1, 1); } })); }
// meubles et sols : pack « RPG Town & World » de Pixemith (CC0), voir CREDITS.md
const DECO = {"bed_red":[0,0,16,32],"bed_blue":[16,0,16,32],"bed_green":[32,0,16,32],"bookshelf":[48,0,16,32],"potion_shelf":[64,0,32,32],"cupboard":[96,0,16,32],"plant_pot":[112,0,16,32],"weapon_rack":[128,0,32,32],"armor_stand":[160,0,16,32],"stall_red":[176,0,32,32],"stall_blue":[208,0,32,32],"wine_rack":[0,32,32,32],"notice_board":[32,32,32,32],"fireplace":[64,32,32,32,4],"candle_stand":[192,32,16,32,4],"lamp_post":[0,64,16,32,4],"bush":[64,64,16,16],"bush_flowers":[80,64,16,16],"bush_berries":[96,64,16,16],"counter_l":[112,64,16,16],"counter_c":[128,64,16,16],"counter_r":[144,64,16,16],"crate":[160,64,16,16],"barrel":[176,64,16,16],"sack":[192,64,16,16],"dresser":[208,64,32,16],"flower_pot_pink":[240,64,16,16],"flower_pot_yellow":[0,96,16,16],"table_round":[16,96,16,16],"table_long":[32,96,32,16],"chair_down":[64,96,16,16],"chair_left":[80,96,16,16],"chair_right":[96,96,16,16],"stool":[112,96,16,16],"chest":[128,96,16,16],"mug":[144,96,16,16],"food_plate":[160,96,16,16],"anvil":[176,96,16,16],"hay_bale":[192,96,16,16],"cauldron":[0,112,16,16,4],"cat_sleeping":[64,112,16,16,4],"campfire":[128,112,16,16,4],"plank":[192,112,16,16],"plank2":[208,112,16,16],"stone":[224,112,16,16],"checker":[240,112,16,16],"wtop":[0,128,16,16],"wall":[16,128,16,16],"wall2":[32,128,16,16],"window":[48,128,16,16],"painting":[64,128,16,16],"wshelf":[80,128,16,16],"banner":[96,128,16,16],"rugr_tl":[112,128,16,16],"rugb_tl":[128,128,16,16],"rugr_tc":[144,128,16,16],"rugb_tc":[160,128,16,16],"rugr_tr":[176,128,16,16],"rugb_tr":[192,128,16,16],"rugr_cl":[208,128,16,16],"rugb_cl":[224,128,16,16],"rugr_cc":[240,128,16,16],"rugb_cc":[0,144,16,16],"rugr_cr":[16,144,16,16],"rugb_cr":[32,144,16,16],"rugr_bl":[48,144,16,16],"rugb_bl":[64,144,16,16],"rugr_bc":[80,144,16,16],"rugb_bc":[96,144,16,16],"rugr_br":[112,144,16,16],"rugb_br":[128,144,16,16]}, DECO_IMG = imgOf('img/deco.png');
// buissons d'une case pour les arbres seuls entre deux passages, teintés comme les arbres de l'étage
const BUSH = {};
function bushSheet() { if (!DECO_IMG.complete || !DECO_IMG.naturalWidth) return null; const f = curTheme()?.filter || 'none'; if (BUSH[f]) return BUSH[f]; const c = mkCanvas(DECO_IMG.width, DECO_IMG.height), x = c.getContext('2d'); x.filter = f; x.drawImage(DECO_IMG, 0, 0); return BUSH[f] = c; }
function sceneDraw(c, sc, t) {
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const ok = DECO_IMG.complete && DECO_IMG.naturalWidth, fr = Math.floor(t / 9) % 4;
  const D = (n, x, y, f = fr) => { const p = DECO[n]; if (ok && p) c.drawImage(DECO_IMG, p[0] + (p[4] ? (f % p[4]) * p[2] : 0), p[1], p[2], p[3], x, y, p[2], p[3]); };
  const room = (floor, deco = {}) => { for (let x = 0; x < SW; x += 16) { D('wtop', x, -8); D(deco[x] || (x % 32 ? 'wall2' : 'wall'), x, 8); for (let y = 24; y < SH; y += 16) D(floor, x, y); } R(0, 24, SW, 1, '#0004'); };
  const npc = (x, y = 10) => { if (!sc.skin) return; const f = Math.floor(t / 40) % 8 === 0 ? 0 : 1; c.fillStyle = '#0005'; c.fillRect(x + 2, y + 31, 12, 2); drawChar(c, sc.skin, 'down', f, x, y, 1); };
  const zz = (x, y, i) => { const z = (t / 3 + i * 9) % 30; c.globalAlpha = 1 - z / 30; drawGrid(c, ['ppp', '..p', '.p.', 'ppp'], x + (z > 15 ? 1 : 0), y - z / 3); c.globalAlpha = 1; };
  if (!ok) { R(0, 0, SW, SH, '#1a2440'); return; }
  if (sc.kind === 'shop') {
    room('plank', { 32: 'window', 112: 'wshelf' }); D('potion_shelf', 4, 4); D('bookshelf', 40, 4); D('crate', 4, 38); D('barrel', 20, 40); D('sack', 56, 40);
    npc(104, 4); for (let x = 80; x < 152; x += 16) D(x === 80 ? 'counter_l' : x === 144 ? 'counter_r' : 'counter_c', x, 38); drawGrid(c, ICONS.coin, 86, 32); drawGrid(c, ICONS.potion, 130, 31);
  } else if (sc.kind === 'stall') {
    for (let x = 0; x < SW; x += 16) for (let y = 0; y < SH; y += 16) D('stone', x, y); R(0, 0, SW, SH, '#0d1b2255');
    D('lamp_post', 4, 8); D('stall_blue', 22, 6); npc(64, 8); D('stall_red', 90, 6); D('crate', 128, 36); D('sack', 142, 38); D('barrel', 128, 20);
  } else if (sc.kind === 'rest' || sc.kind === 'heal') {
    room('plank', { 0: 'window', 144: 'painting' }); D('candle_stand', 4, 14); D('cat_sleeping', 140, 40);
    const team = save.team.slice(0, 6), x0 = sc.skin ? 34 : 24, bw = 18;
    if (sc.skin) npc(14);
    team.forEach((m, i) => {
      const x = x0 + i * bw, y = 14; D(['bed_red', 'bed_blue', 'bed_green'][i % 3], x, y);
      const im = imgOf(icon(m.id)); if (im.complete && im.naturalWidth) c.drawImage(im, x, y + 3, 16, 16);
      zz(x + 11, y - 2, i);
      const r = m.hp / stat(m, 'hp'); R(x, y + 34, 16, 3, '#241d12'); R(x + 1, y + 35, Math.round(14 * r), 1, hpCol(r));
    });
  } else if (sc.kind === 'trade') {
    room('checker', { 48: 'banner', 96: 'window' }); npc(12); D('plant_pot', 144, 6); D('wine_rack', 112, 0);
    D('chair_right', 48, 32); D('table_long', 64, 32); D('chair_left', 96, 32); drawGrid(c, ICONS.team, 66, 26); drawGrid(c, ICONS.team, 84, 26, { l: '#c5b184' }); D('chest', 128, 38);
  } else if (sc.kind === 'tower') {
    for (let i = 0; i < 18; i++) R((i * 37) % SW, (i * 13) % 30, 1, 1, '#ece0c4');
    R(96, 0, 64, 38, '#3c3446'); for (let y = 2; y < 38; y += 5) for (let x = 96 + (y % 10 ? 0 : 4); x < SW; x += 9) R(x, y, 7, 4, '#4a4256');
    R(0, 38, SW, SH - 38, '#3c3446'); R(0, 38, SW, 1, '#241d12');
    const k = (Math.sin(t / 15) + 1) / 2; R(114, 12, 22, 26, '#241d12'); R(116, 14, 18, 24, k > .5 ? '#9a6fe0' : '#5a3aa0'); R(122, 20, 6, 10, '#c4a8ff');
    D('lamp_post', 40, 8); npc(70); D('lamp_post', 144, 8);
  } else if (sc.kind === 'hut') {
    room('plank', { 16: 'wshelf', 80: 'window' }); D('bookshelf', 0, 4); D('cauldron', 40, 34); D('flower_pot_pink', 60, 10); D('flower_pot_yellow', 76, 10); D('plant_pot', 120, 6);
    npc(96, 12); D('hay_bale', 140, 38); drawGrid(c, ICONS.heart, 44, 22);
  } else if (sc.kind === 'gym') {
    for (let x = 0; x < SW; x += 16) { D('wtop', x, -8); D(x === 48 ? 'banner' : 'wall', x, 8); for (let y = 24; y < SH; y += 16) D('stone', x, y); }
    D('weapon_rack', 4, 0); npc(48, 12); D('armor_stand', 96, 12); D('anvil', 118, 38); D('barrel', 140, 36);
  } else if (sc.kind === 'tailor') {
    room('plank2', { 48: 'painting' }); D('cupboard', 0, 4); D('dresser', 16, 12); npc(122, 12);
    R(56, 2, 60, 1, '#241d12'); ['#c4503f', '#4f7fc0', '#6fe3c1', '#d9b878'].forEach((col, i) => { R(60 + i * 14, 3, 1, 3, '#241d12'); R(56 + i * 14, 6, 10, 14, col); R(56 + i * 14, 6, 10, 1, '#241d12'); });
    for (const [x, y, n] of [[48, 32, 'tl'], [64, 32, 'tc'], [80, 32, 'tc'], [96, 32, 'tr']]) D('rugr_' + n, x, y); for (const x of [48, 64, 80, 96]) D('rugr_' + (x === 48 ? 'bl' : x === 96 ? 'br' : 'bc'), x, 48);
  } else if (sc.kind === 'home') {
    room('plank', { 64: 'window' }); D('fireplace', 16, 0); D('bookshelf', 48, 4); drawGrid(c, ICONS.lantern, 100, 10); D('bed_blue', 132, 12); D('plant_pot', 116, 6);
    D('table_round', 64, 36); D('chair_left', 80, 36); if (save.skin) drawChar(c, save.skin, 'down', 1, 96, 14, 1);
  } else if (sc.kind === 'shrine') {
    R(0, 0, SW, SH, '#1a1430'); for (let x = 0; x < SW; x += 16) for (let y = 32; y < SH; y += 16) D('stone', x, y); R(0, 32, SW, SH - 32, '#1a143088');
    const k = (Math.sin(t / 20) + 1) / 2; R(64, 26, 32, 14, '#4a4256'); R(64, 26, 32, 2, '#6b6478'); c.globalAlpha = .4 + k * .4; R(72, 8, 16, 18, '#9a6fe0'); c.globalAlpha = 1; drawGrid(c, ICONS.portal, 75, 12);
    D('candle_stand', 36, 10); D('candle_stand', 108, 10);
    for (let i = 0; i < 6; i++) { const z = ((t + i * 23) % 90) / 90; c.globalAlpha = 1 - z; R(60 + i * 8, 36 - z * 34, 1, 1, '#6fe3c1'); } c.globalAlpha = 1;
  }
  c.fillStyle = '#0d1b2222'; c.fillRect(0, 0, SW, SH);
}
function mountScene(host, sc) {
  const w = document.createElement('div'); w.className = 'scene-pix';
  w.innerHTML = `<canvas width="${SW}" height="${SH}"></canvas>${sc.line ? `<div class="sline">${sc.who ? `<b>${esc(sc.who)}</b>` : ''}${esc(sc.line)}</div>` : ''}`;
  host.prepend(w);
  const c = w.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false;
  const t0 = tick, step = () => { if (!w.isConnected) return; c.clearRect(0, 0, SW, SH); sceneDraw(c, sc, tick - t0); requestAnimationFrame(step); }; step();
}
function sceneFor(title, host) { const m = SCENES.find(([r]) => r.test(title || '')); if (m) mountScene(host, m[1]); }


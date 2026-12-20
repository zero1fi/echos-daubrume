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
const keyName = k => ({ ' ': 'Espace', ArrowUp: 'Haut', ArrowDown: 'Bas', ArrowLeft: 'Gauche', ArrowRight: 'Droite', Shift: 'Maj', Enter: 'Entrée', Escape: 'Échap', Control: 'Ctrl', Tab: 'Tab', Backspace: 'Retour arr.' })[k] || (k.length === 1 ? k.toUpperCase() : k);
function applySettings() {
  for (const k in KEYMAP) delete KEYMAP[k];
  Object.assign(KEYMAP, BASEKEYS);
  for (const [act, key] of Object.entries(SET.binds)) KEYMAP[key] = act;
  AUD.vm = SET.vm / 100; AUD.vs = SET.vs / 100; window.TXT_SPD = SET.speed; document.body.classList.toggle('calme', SET.calme === true);
  if (AUD.cur) AUD.cur.volume = .32 * AUD.vm * AUD.bas;
  localStorage.setItem(SET_KEY, JSON.stringify(SET));
  renderSide();
}
function onSound() { if ($('#win .setw')) openSettings(); }

// ---------- langue : la page est rechargée dans l'autre version, la partie est la même
const langue = () => /\/en\//.test(location.pathname) ? 'en' : 'fr';
function changeLangue(l) { if (l === langue()) return; SET.lang = l; const b = SET.binds, q = l === 'en' ? [['z', 'w'], ['q', 'a']] : [['w', 'z'], ['a', 'q']]; if (b.up === q[0][0] && b.left === q[1][0]) { b.up = q[0][1]; b.left = q[1][1]; } localStorage.setItem(SET_KEY, JSON.stringify(SET)); if (mode !== 'title') store(); location.replace((l === 'en' ? 'en/' : '../') + location.search); }

{ const x = Object.assign(document.createElement('button'), { type: 'button', id: 'tlang', lang: langue() === 'en' ? 'fr' : 'en', textContent: langue() === 'en' ? 'Français' : 'English' }); x.onclick = () => changeLangue(x.lang); $('#title').append(x); }

function openSettings() {
  const y = $('#win .setw') && !$('#win').classList.contains('hidden') ? $('#win .wbody').scrollTop : 0, b = openWin('Réglages', true, true);
  const slider = (id, label, v) => `<label class="srow"><span>${label}</span><input type="range" min="0" max="100" step="5" value="${v}" data-s="${id}"><b>${v}</b></label>`;
  b.innerHTML = `<div class="setw">
    <section><h3>Langue</h3>
      <div class="speeds">${[['fr', 'Français'], ['en', 'English']].map(([v, n]) => `<button class="btn ${langue() === v ? 'sel' : ''}" data-lang="${v}" lang="${v}">${n}</button>`).join('')}</div>
      <h3>Confort</h3>
      <div class="srow"><span>Flashs, secousses et caméra qui glisse</span><button class="btn" data-a="calme">${SET.calme ? 'Coupés' : 'Activés'}</button><b></b></div>
      <p class="hint">Coupe-les si tu es sensible aux lumières qui clignotent ou si le mouvement te donne la nausée.</p>
      <h3>Au lancement</h3>
      <div class="srow"><span>Casque, avertissement et auteur</span><button class="btn" data-a="accueil">${SET.accueil ? 'À chaque fois' : 'Une seule fois'}</button><b></b></div>
      <div class="speeds"><button class="btn" data-a="revoir">Revoir maintenant</button></div>
      <h3>Son</h3>
      ${slider('vm', 'Musique', SET.vm)}${slider('vs', 'Effets', SET.vs)}
      <div class="srow"><span>Son</span><button class="btn" data-a="mute">${AUD.on ? 'Activé' : 'Coupé'}</button><b></b></div>
      <h3>Texte</h3>
      <div class="speeds">${SPEEDS.map(([n, v]) => `<button class="btn ${SET.speed === v ? 'sel' : ''}" data-sp="${v}">${n}</button>`).join('')}</div>
      <h3>Graphismes</h3>
      <div class="speeds">${[['auto', 'Auto'], ['low', 'Petit PC'], ['mid', 'Moyen'], ['high', 'Gros PC']].map(([v, n]) => `<button class="btn ${GFX.pick === v ? 'sel' : ''}" data-gfx="${v}">${n}</button>`).join('')}</div>
      <p class="hint">${esc(NAV)} détecté, ${/swiftshader|llvmpipe|software|basic render|aucun/i.test(GPU) ? 'sans carte graphique active' : 'carte graphique active'}. Réglage utilisé : ${{ low: 'Petit PC', mid: 'Moyen', high: 'Gros PC' }[GFX.key]}.${{ low: ' Lumière et météo simples, sans reflets, 30 images par seconde.', mid: ' Lumière, ombres et reflets simples.', high: ' Tout est activé : reflets complets, premier plan, grain.' }[GFX.key]}</p>
      <h3>Tour</h3>
      <div class="srow"><span>Voir les autres joueurs dans les étages</span><button class="btn" data-a="coop">${SET.coop !== false ? 'Oui' : 'Non'}</button><b></b></div>
      <p class="hint">Vous partagez le plan de l'étage, pas les monstres ni les coffres. Prend effet au prochain étage.</p>
      <h3>Autre</h3>
      <div class="speeds"><button class="btn" data-a="credits">Crédits</button><button class="btn" data-a="reset">Touches par défaut</button></div>
    </section>
    <section><h3>Touches</h3><p class="hint">Clique sur une touche, puis appuie sur la nouvelle. Les flèches, Entrée et Échap marchent toujours.</p>
      <div class="binds">${Object.keys(DEFBINDS).map(a => `<div class="brow"><span>${BINDNAMES[a]}</span><button class="btn key" data-k="${a}">${esc(keyName(SET.binds[a]))}</button></div>`).join('')}</div>
    </section></div>`; b.scrollTop = y;
  b.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { SET[i.dataset.s] = +i.value; i.nextElementSibling.textContent = i.value; applySettings(); if (i.dataset.s === 'vs') tone(660, .08); });
  b.querySelectorAll('[data-sp]').forEach(x => x.onclick = () => { SET.speed = +x.dataset.sp; applySettings(); openSettings(); });
  b.querySelectorAll('[data-gfx]').forEach(x => x.onclick = () => { SET.gfx = x.dataset.gfx; GFX.down = null; setGfx(SET.gfx); applySettings(); openSettings(); });
  b.querySelectorAll('[data-lang]').forEach(x => x.onclick = () => changeLangue(x.dataset.lang));
  b.querySelector('[data-a=coop]').onclick = () => { SET.coop = SET.coop === false; applySettings(); openSettings(); };
  b.querySelector('[data-a=calme]').onclick = () => { SET.calme = !SET.calme; applySettings(); openSettings(); };
  b.querySelector('[data-a=accueil]').onclick = () => { SET.accueil = !SET.accueil; applySettings(); openSettings(); };
  b.querySelector('[data-a=revoir]').onclick = () => revoirEntree();
  b.querySelector('[data-a=mute]').onclick = () => toggleSound();
  b.querySelector('[data-a=credits]').onclick = () => openInfo('credits');
  b.querySelector('[data-a=reset]').onclick = () => { SET.binds = { ...DEFBINDS }; applySettings(); openSettings(); };
  b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => {
    x.textContent = 'Appuie...'; x.classList.add('sel');
    const grab = e => {
      e.preventDefault(); e.stopImmediatePropagation(); removeEventListener('keydown', grab, true);
      if (e.key !== 'Escape') {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, act = x.dataset.k, other = Object.keys(SET.binds).find(a => SET.binds[a] === k);
        if (other && other !== act) SET.binds[other] = SET.binds[act];
        SET.binds[act] = k; applySettings();
      }
      openSettings();
    };
    addEventListener('keydown', grab, true);
  });
}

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
  const b = openWin('Quêtes'), q = questList(), cur = q.main.findIndex(x => !x[1]);
  b.innerHTML = `<div class="quests"><div class="qnow"><small>En cours</small><p>${esc(goalText() || 'Rien pour l\'instant.')}</p></div>
    ${cur < 0 ? '' : `<h3>L'histoire</h3><div class="qrow cur"><i class="qi">${ico('lamp')}</i><span>${esc(q.main[cur][0])}</span></div>`}
    ${(save.best || 0) < 1 ? '' : `<h3>Les traces de ton père</h3><div class="qrow ${q.found === q.total ? 'ok' : 'cur'}"><i class="qi">${ico('lamp')}</i><span>${q.found} trouvée${q.found > 1 ? 's' : ''} sur ${q.total}, cachées dans les étages</span></div>`}
    ${q.main.some(x => x[1]) ? `<details class="qfini"><summary>Déjà fait, ${q.main.filter(x => x[1]).length}</summary>${q.main.filter(x => x[1]).map(([t]) => `<div class="qrow ok"><i class="qi">${ico('ok')}</i><span>${esc(t)}</span></div>`).join('')}</details>` : ''}</div>`;
}

// ---------- menu latéral
const SIDE = [['quest', 'Quêtes'], ['team', 'Équipe'], ['bag', 'Sac'], ['rec', 'Classement'], ['set', 'Réglages']];
function renderSide() {
  const n = $('#side'); if (!n) return;
  n.innerHTML = SIDE.map(([w, l]) => `<button class="btn ${w === 'quest' ? 'sq' : ''}" data-w="${w}" type="button"><i class="ic">${ico(w)}</i><span class="lb">${l}</span><kbd>${esc(keyName(SET.binds['w_' + w]))}</kbd></button>`).join('');
  n.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { b.blur(); if (mode === 'world' && !lock) openInfo(b.dataset.w); });
  lastGoal = '';
}
let lastGoal = '';
setInterval(() => { const q = $('#goal .t'), t = save?.team?.length ? goalText() : ''; if (q && t !== lastGoal) { lastGoal = t; q.textContent = t; } }, 500);

const _openInfoH = openInfo;
openInfo = w => w === 'quest' ? openQuests() : w === 'set' ? openSettings() : _openInfoH(w);

// ---------- carte de chasseur
const RANKS = [[0, 'Recrue', '#7d7766'], [1, 'Éclaireur', '#5f9a64'], [10, 'Traqueur', '#4f7fc0'], [20, 'Pisteur de brume', '#9a6fe0'], [30, 'Veilleur', '#c4503f'], [40, "Chasseur d'aube", '#d9a84a'], [50, 'Légende', '#f3e2a0']];
const rankOf = best => RANKS.filter(r => best >= r[0]).pop();
const cardNo = name => String([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7)).padStart(4, '0');
updateHUD = function (force) {
  if (!save?.team.length) return;
  const k = JSON.stringify([save.team.map(m => [m.id, m.lvl, m.hp]), save.name, save.best, save.dun?.fl, save.run, save.coins, save.map, Object.keys(save.dex || {}).length]);
  if (k === hudKey && !force) return; hudKey = k;
  const best = save.best || 0, [, rank, col] = rankOf(best), caught = Object.values(save.dex || {}).filter(v => v >= 3).length;
  const where = save.map === 'halte' ? 'Halte des Dresseurs' : save.dun ? `Étage ${save.dun.fl} : ${THEMES[save.dun.fl].name}` : '';
  const perks = Object.entries(save.run || {}).map(([k, n]) => PERKS[k][0] + (n > 1 ? ' x' + n : '')).join(', ');
  const p = $('#party');
  p.innerHTML = `<div class="hcard" style="--rk:${col}">
      <div class="cb"><canvas class="face" width="16" height="16"></canvas><div class="cn"><b>${esc(save.name)}</b><small>${rank}, n° ${cardNo(save.name)}</small></div></div>
      <div class="cs"><div><small>Record</small><b>${best}</b></div><div><small>Capturés</small><b>${caught}</b></div><div><small>Pièces</small><b><img class="coin" src="img/items/good_penny.png" alt="">${save.coins || 0}</b></div></div>
      ${where ? `<div class="cw">${esc(where)}</div>` : ''}${perks ? `<div class="cw perk">${esc(perks)}</div>` : ''}
    </div>` +
    save.team.map((m, i) => { const r = m.hp / stat(m, 'hp'); return `<div class="mon ${i ? '' : 'lead'} ${m.hp ? '' : 'ko'}" data-i="${i}" title="${m.hp ? 'Mettre en tête' : "K.O. : Plume d'aube, ou Soins (village, Veilleur, Halte)"}"><img src="${icon(m.id)}" alt=""><div class="g"><div class="l"><span>${esc(nm(m))}</span><span>N.${m.lvl}</span></div><div class="pv"><div class="bar"><i style="width:${r * 100}%;background:${hpCol(r)}"></i></div><span>${m.hp ? `${m.hp}/${stat(m, 'hp')}` : 'K.O.'}</span></div></div></div>`; }).join('');
  const fc = p.querySelector('.face').getContext('2d'); fc.imageSmoothingEnabled = false; drawChar(fc, cosMoi(), 'down', 1, 0, -9, 1);
  p.querySelectorAll('.mon').forEach(el => el.onclick = () => { const i = +el.dataset.i; if (i && !lock && mode === 'world') { save.team.unshift(save.team.splice(i, 1)[0]); store(); updateHUD(true); } });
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


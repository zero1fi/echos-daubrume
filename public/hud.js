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

// ---------- réglages (son, vitesse du texte, touches)
const SET_KEY = 'echos_reglages';
const DEFBINDS = { up: 'z', down: 's', left: 'q', right: 'd', a: ' ', b: 'x', run: 'Shift', w_quest: 'j', w_team: 'e', w_bag: 'i', w_rec: 'r', w_set: 'o', w_son: 'm' };
const BINDNAMES = { up: 'Haut', down: 'Bas', left: 'Gauche', right: 'Droite', a: 'Parler, valider', b: 'Retour', run: 'Courir', w_quest: 'Quêtes', w_team: 'Équipe', w_bag: 'Sac', w_rec: 'Classement', w_set: 'Réglages', w_son: 'Couper le son' };
const BASEKEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'enter', Escape: 'b', Backspace: 'b', w: 'up', a: 'left' };
const SPEEDS = [['Lente', .7], ['Normale', 1.4], ['Rapide', 2.8], ['Instantanée', 999]];
const SET = Object.assign({ vm: 80, vs: 80, speed: 1.4, binds: {} }, (() => { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch { return {}; } })());
SET.binds = Object.assign({}, DEFBINDS, SET.binds);
const keyName = k => ({ ' ': 'Espace', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Shift: 'Maj', Enter: 'Entrée', Escape: 'Échap', Control: 'Ctrl', Tab: 'Tab', Backspace: 'Retour arr.' })[k] || (k.length === 1 ? k.toUpperCase() : k);
function applySettings() {
  for (const k in KEYMAP) delete KEYMAP[k];
  Object.assign(KEYMAP, BASEKEYS);
  for (const [act, key] of Object.entries(SET.binds)) KEYMAP[key] = act;
  AUD.vm = SET.vm / 100; AUD.vs = SET.vs / 100; window.TXT_SPD = SET.speed;
  if (AUD.cur) AUD.cur.volume = .32 * AUD.vm;
  localStorage.setItem(SET_KEY, JSON.stringify(SET));
  renderSide();
}
function onSound() { if ($('#win .setw')) openSettings(); }

function openSettings() {
  const b = openWin('Réglages', true, true);
  const slider = (id, label, v) => `<label class="srow"><span>${label}</span><input type="range" min="0" max="100" step="5" value="${v}" data-s="${id}"><b>${v}</b></label>`;
  b.innerHTML = `<div class="setw">
    <section><h3>Son</h3>
      ${slider('vm', 'Musique', SET.vm)}${slider('vs', 'Effets', SET.vs)}
      <div class="srow"><span>Son</span><button class="btn" data-a="mute">${AUD.on ? 'Activé' : 'Coupé'}</button><b></b></div>
      <h3>Texte</h3>
      <div class="speeds">${SPEEDS.map(([n, v]) => `<button class="btn ${SET.speed === v ? 'sel' : ''}" data-sp="${v}">${n}</button>`).join('')}</div>
      <h3>Autre</h3>
      <div class="speeds"><button class="btn" data-a="credits">Crédits</button><button class="btn" data-a="reset">Touches par défaut</button></div>
    </section>
    <section><h3>Touches</h3><p class="hint">Clique sur une touche, puis appuie sur la nouvelle. Les flèches, Entrée et Échap marchent toujours.</p>
      <div class="binds">${Object.keys(DEFBINDS).map(a => `<div class="brow"><span>${BINDNAMES[a]}</span><button class="btn key" data-k="${a}">${esc(keyName(SET.binds[a]))}</button></div>`).join('')}</div>
    </section></div>`;
  b.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { SET[i.dataset.s] = +i.value; i.nextElementSibling.textContent = i.value; applySettings(); if (i.dataset.s === 'vs') tone(660, .08); });
  b.querySelectorAll('[data-sp]').forEach(x => x.onclick = () => { SET.speed = +x.dataset.sp; applySettings(); openSettings(); });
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
    ...[10, 20, 30, 40, 50].map(n => [`Vaincre le gardien de l'étage ${n}`, !!st['pal' + n] || best > n]),
  ];
  const tr = Object.keys(TRACES), found = tr.filter(n => st['t' + n]).length;
  return { main, found, total: tr.length };
}
function openQuests() {
  const b = openWin('Quêtes'), q = questList(), cur = q.main.findIndex(x => !x[1]);
  b.innerHTML = `<div class="quests"><div class="qnow"><small>En cours</small><p>${esc(goalText() || 'Rien pour l\'instant.')}</p></div>
    <h3>L'histoire</h3>${q.main.map(([t, ok], i) => `<div class="qrow ${ok ? 'ok' : i === cur ? 'cur' : 'todo'}"><i class="qi">${pixSvg(ok ? ICONS.star : ICONS.stare)}</i><span>${i > cur && cur >= 0 && i > cur + 1 ? '???' : esc(t)}</span></div>`).join('')}
    <h3>Les traces de ton père</h3><div class="qrow ${q.found === q.total ? 'ok' : 'cur'}"><i class="qi">${pixSvg(ICONS.lantern)}</i><span>${q.found} trouvée${q.found > 1 ? 's' : ''} sur ${q.total}, cachées dans les étages</span></div></div>`;
}

// ---------- menu latéral
const SIDE = [['quest', 'Quêtes'], ['team', 'Équipe'], ['bag', 'Sac'], ['rec', 'Classement'], ['set', 'Réglages']];
function renderSide() {
  const n = $('#side'); if (!n) return;
  n.innerHTML = SIDE.map(([w, l]) => `<button class="btn ${w === 'quest' ? 'sq' : ''}" data-w="${w}" type="button"><i class="ic">${pixSvg(ICONS[w])}</i><span class="lb">${l}</span><kbd>${esc(keyName(SET.binds['w_' + w]))}</kbd>${w === 'quest' ? '<small class="qt"></small>' : ''}</button>`).join('');
  n.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { b.blur(); if (mode === 'world' && !lock) openInfo(b.dataset.w); });
  lastGoal = '';
}
let lastGoal = '';
setInterval(() => { const q = $('#side .qt'), t = save?.team?.length ? goalText() : ''; if (q && t !== lastGoal) { lastGoal = t; q.textContent = t; } }, 500);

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
      <div class="ch"><span>Carte de chasseur</span><span class="no">N° ${cardNo(save.name)}</span></div>
      <div class="cb"><canvas class="face" width="16" height="16"></canvas><div class="cn"><b>${esc(save.name)}</b><small>${rank}</small></div></div>
      <div class="cs"><div><small>Record</small><b>${best}</b></div><div><small>Capturés</small><b>${caught}</b></div><div><small>Pièces</small><b><img class="coin" src="img/items/good_penny.png" alt="">${save.coins || 0}</b></div></div>
      ${where ? `<div class="cw">${esc(where)}</div>` : ''}${perks ? `<div class="cw perk">${esc(perks)}</div>` : ''}
    </div>` +
    save.team.map((m, i) => { const r = m.hp / stat(m, 'hp'); return `<div class="mon ${i ? '' : 'lead'} ${m.hp ? '' : 'ko'}" data-i="${i}" title="Mettre en tête"><img src="${icon(m.id)}" alt=""><div class="g"><div class="l"><span>${esc(nm(m))}</span><span>N.${m.lvl}</span></div><div class="bar"><i style="width:${r * 100}%;background:${hpCol(r)}"></i></div></div></div>`; }).join('');
  const fc = p.querySelector('.face').getContext('2d'); fc.imageSmoothingEnabled = false; drawChar(fc, save.skin, 'down', 1, 0, -9, 1);
  p.querySelectorAll('.mon').forEach(el => el.onclick = () => { const i = +el.dataset.i; if (i && !lock && mode === 'world') { save.team.unshift(save.team.splice(i, 1)[0]); store(); updateHUD(true); } });
};

applySettings();

// icône devant certains choix de menu, d'après leur libellé
const LABEL_ICONS = [[/^(Attaque|Combattre)/, 'sword'], [/^Sac$/, 'bag'], [/^Échos$/, 'team'], [/^Fuite|chasser/i, 'boot'], [/^Dormir/, 'bed'], [/^(Acheter|Vendre)/, 'coin'], [/[Ss]oign|[Rr]epos/, 'heart'], [/[ÉE]chang/, 'team'], [/^Ouvrir|coffre/i, 'chest'], [/[Pp]ortail|[ÉE]tage suivant|Monter/, 'portal']];
const iconFor = label => { const m = LABEL_ICONS.find(([r]) => r.test(label || '')); return m ? `<i class="mic">${pixSvg(ICONS[m[1]])}</i>` : ''; };
// légende de la minicarte en icônes
(() => { const l = $('#mini .legend'); if (l) l.innerHTML = `<span><i class="dot" style="background:#6fe3c1"></i>Toi</span><span>${pixSvg(ICONS.portal)}Portail</span><span>${pixSvg(ICONS.chest)}Coffre</span><span><i class="dot" style="background:#c4503f"></i>Écho</span>`; })();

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
  [/^Marchand ambulant/, { kind: 'shop', who: 'Marchand ambulant', skin: 'rogue', line: "Je repars dans une minute. Ou dans un étage." }],
  [/^Entraînement/, { kind: 'gym', who: 'Coach Théo', skin: 'postboy', line: 'On tape dans le mannequin, pas dans le coach.' }],
  [/^Salle de repos/, { kind: 'rest', line: 'Un lit de camp, une lanterne. Assez pour souffler.' }],
  [/[ÉE]chang|^Contre |^Quel Écho proposer|^Combien \?|^Quel objet/, { kind: 'trade', who: 'Troqueuse Maëlle', skin: 'heroine', line: "Un Écho contre un Écho. C'est honnête, non ?" }],
  [/^Tour de Brume/, { kind: 'tower', who: 'Veilleur Aubin', skin: 'knight', line: 'La porte est ouverte. Elle ne referme que derrière toi.' }],
  [/hutte de Dame Brindille/, { kind: 'hut', who: 'Dame Brindille', skin: 'florist', line: 'Assieds-toi, petit. Les herbes font le reste.' }],
  [/^Tailleur|Garde-robe/, { kind: 'tailor', who: 'Tailleur', skin: 'childactor', line: 'Une tenue neuve, et la brume te regarde autrement.' }],
  [/Carnet de la maison|Carnet de projets|Nourrir un Écho/, { kind: 'home', line: 'Chez toi. La lanterne de ton père est toujours au mur.' }],
  [/Autel de brume|Puits aux vœux|Pierre des runes|^Portail/, { kind: 'shrine', line: 'La pierre est tiède. Quelque chose écoute.' }],
];
const IMGC = {};
const imgOf = src => IMGC[src] ||= Object.assign(new Image(), { src });
function drawGrid(c, rows, x, y, cols = {}) { rows.forEach((r, j) => [...r].forEach((ch, i) => { const col = cols[ch] || PIXCOL[ch]; if (col) { c.fillStyle = col; c.fillRect(x + i, y + j, 1, 1); } })); }
function sceneDraw(c, sc, t) {
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const pal = { shop: ['#5a3e2a', '#7a5a3c', '#8a6a48'], gym: ['#3c4a5c', '#2a3446', '#7a5f45'], rest: ['#2a3a5c', '#22304c', '#1e2a44'], heal: ['#e6dcc4', '#d4c8ac', '#9ab8a8'],
    trade: ['#4a2f4a', '#5a3a5a', '#6b4a3a'], tower: ['#10182b', '#1a2440', '#3c3446'], hut: ['#4a5a32', '#5a6a3a', '#7a5f45'], tailor: ['#5a3a3a', '#6a4646', '#8a6a48'], home: ['#6b5040', '#7a5e4c', '#8a6a48'], shrine: ['#1a1430', '#241c40', '#2c2440'] }[sc.kind];
  R(0, 0, SW, 38, pal[0]); for (let x = 0; x < SW; x += 8) R(x, 0, 1, 38, pal[1]); R(0, 38, SW, SH - 38, pal[2]); R(0, 38, SW, 1, '#241d12');
  const npc = (x, y = 14) => { if (!sc.skin) return; const f = Math.floor(t / 40) % 8 === 0 ? 0 : 1; c.fillStyle = '#0005'; c.fillRect(x + 2, y + 31, 12, 2); drawChar(c, sc.skin, 'down', f, x, y, 1); };
  if (sc.kind === 'shop') {
    for (const y of [10, 24]) { R(6, y + 10, 52, 2, '#3a2818'); for (let i = 0; i < 4; i++) drawGrid(c, ICONS[['potion', 'lantern', 'potion', 'coin'][(i + y) % 4]], 8 + i * 12, y); }
    npc(96, 2); R(70, 34, 64, 14, '#6b4424'); R(70, 34, 64, 2, '#a8754a'); R(70, 47, 64, 1, '#241d12'); drawGrid(c, ICONS.coin, 76, 25); drawGrid(c, ICONS.potion, 118, 25);
  } else if (sc.kind === 'rest' || sc.kind === 'heal') {
    const team = save.team.slice(0, 6), bw = Math.min(26, Math.floor((SW - (sc.skin ? 30 : 8)) / Math.max(1, team.length)));
    if (sc.skin) npc(6);
    team.forEach((m, i) => {
      const x = (sc.skin ? 30 : 8) + i * bw, y = 36;
      R(x, y, bw - 4, 8, '#5a3a24'); R(x + 1, y - 2, 6, 4, '#ece0c4'); R(x + 6, y - 1, bw - 11, 5, sc.kind === 'heal' ? '#c4503f' : '#2f6b55');
      const im = imgOf(icon(m.id)); if (im.complete && im.naturalWidth) { c.save(); c.translate(x + 9, y - 3); c.rotate(-Math.PI / 2); c.drawImage(im, -8, -8, 16, 16); c.restore(); }
      const z = (t / 3 + i * 9) % 30; c.globalAlpha = 1 - z / 30; drawGrid(c, sc.kind === 'heal' && i % 2 ? ['.rr.rr.', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'] : ['ppp', '..p', '.p.', 'ppp'], x + 10 + (z > 15 ? 1 : 0), y - 12 - z / 3); c.globalAlpha = 1;
      const r0 = sc.from ? sc.from[i] ?? 1 : m.hp / stat(m, 'hp'), r = sc.kind === 'heal' ? Math.min(1, r0 + (1 - r0) * Math.min(1, t / 110)) : r0;
      R(x, y + 10, bw - 4, 3, '#241d12'); R(x + 1, y + 11, Math.round((bw - 6) * r), 1, hpCol(r));
    });
  } else if (sc.kind === 'trade') {
    npc(20); R(52, 32, 56, 4, '#8a5a30'); R(56, 36, 4, 10, '#5a3a24'); R(100, 36, 4, 10, '#5a3a24'); drawGrid(c, ICONS.team, 62, 22); drawGrid(c, ICONS.team, 88, 22, { l: '#d9b878' }); drawGrid(c, ['..k..', '.kpk.', 'kpppk', '.kpk.', '..k..'], 77, 24);
    drawGrid(c, ICONS.lantern, 128, 26);
  } else if (sc.kind === 'tower') {
    for (let i = 0; i < 18; i++) R((i * 37) % SW, (i * 13) % 30, 1, 1, '#ece0c4');
    R(96, 0, 64, 38, '#3c3446'); for (let y = 2; y < 38; y += 5) for (let x = 96 + (y % 10 ? 0 : 4); x < SW; x += 9) R(x, y, 7, 4, '#4a4256');
    const k = (Math.sin(t / 15) + 1) / 2; R(114, 12, 22, 26, '#241d12'); R(116, 14, 18, 24, k > .5 ? '#9a6fe0' : '#5a3aa0'); R(122, 20, 6, 10, '#c4a8ff');
    npc(70);
  } else if (sc.kind === 'hut') {
    npc(100); for (let i = 0; i < 5; i++) { R(8 + i * 16, 30, 10, 8, '#8a5a30'); drawGrid(c, ['.l.l.', 'lllll', '.lll.', '..l..'], 10 + i * 16, 25 - (i % 2) * 2, { l: '#5f9a64' }); } drawGrid(c, ICONS.heart, 132, 26);
  } else if (sc.kind === 'gym') {
    npc(30); R(90, 16, 3, 30, '#8a5a30'); R(84, 16, 15, 14, '#c99a5c'); R(86, 20, 3, 3, '#c4503f'); R(80, 46, 70, 4, '#c4503f'); drawGrid(c, ICONS.sword, 120, 26);
  } else if (sc.kind === 'tailor') {
    npc(110); R(10, 12, 80, 2, '#241d12'); ['#c4503f', '#4f7fc0', '#6fe3c1', '#d9b878', '#9a6fe0'].forEach((col, i) => { R(14 + i * 15, 14, 1, 3, '#241d12'); R(10 + i * 15, 17, 10, 14, col); R(10 + i * 15, 17, 10, 1, '#241d12'); });
  } else if (sc.kind === 'home') {
    R(20, 8, 24, 18, '#241d12'); R(22, 10, 20, 14, '#4f7fc0'); R(31, 10, 2, 14, '#241d12'); drawGrid(c, ICONS.lantern, 70, 8); drawGrid(c, ICONS.bed, 110, 28);
    if (save.skin) drawChar(c, save.skin, 'down', 1, 86, 14, 1);
  } else if (sc.kind === 'shrine') {
    const k = (Math.sin(t / 20) + 1) / 2; R(64, 26, 32, 14, '#4a4256'); R(64, 26, 32, 2, '#6b6478'); c.globalAlpha = .4 + k * .4; R(72, 8, 16, 18, '#9a6fe0'); c.globalAlpha = 1; drawGrid(c, ICONS.portal, 75, 12);
    for (let i = 0; i < 6; i++) { const z = ((t + i * 23) % 90) / 90; c.globalAlpha = 1 - z; R(60 + i * 8, 36 - z * 34, 1, 1, '#6fe3c1'); } c.globalAlpha = 1;
  }
}
function mountScene(host, sc) {
  const w = document.createElement('div'); w.className = 'scene-pix';
  w.innerHTML = `<canvas width="${SW}" height="${SH}"></canvas>${sc.line ? `<div class="sline">${sc.who ? `<b>${esc(sc.who)}</b>` : ''}${esc(sc.line)}</div>` : ''}`;
  host.prepend(w);
  const c = w.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false;
  const t0 = tick, step = () => { if (!w.isConnected) return; c.clearRect(0, 0, SW, SH); sceneDraw(c, sc, tick - t0); requestAnimationFrame(step); }; step();
}
function sceneFor(title, host) { const m = SCENES.find(([r]) => r.test(title || '')); if (m) mountScene(host, m[1]); }

// soins d'Ida et d'Aubin : les Échos se reposent, les barres de PV remontent
async function healScene(n) {
  const from = save.team.map(m => m.hp / stat(m, 'hp'));
  const b = openWin(n.name === 'Veilleuse Ida' ? 'Salle de soins' : 'Le poste du veilleur');
  b.innerHTML = ''; mountScene(b, { kind: 'heal', who: n.name, skin: n.skin, from, line: 'Allonge-les là. Je m\'occupe du reste.' });
  sfx('niveau.ogg', .3); await sleep(2300); closeWin();
}
for (const list of Object.values(NPCS)) for (const n of list) if (n.id === 'veil' || n.id === 'veilleur') { const t = n.talk; n.talk = async () => { await healScene(n); return t(); }; }

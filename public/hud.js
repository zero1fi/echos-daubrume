// Échos d'Aubrume : HUD (carte de chasseur, menu latéral, quêtes, réglages)
// chargé en dernier, partage les variables globales des autres scripts

// ---------- icônes en pixel (10x10, une lettre par couleur)
const PIXCOL = { k: '#241d12', b: '#d9b878', d: '#b08a4f', p: '#ece0c4', l: '#6fe3c1', r: '#c4503f', v: '#9a6fe0', n: '#2a3a5c' };
const ICONS = {
  quest: ['.kkkkkkkk.', 'kbbbbbbbbk', '.kppppppk.', '.kpkkkkpk.', '.kppppppk.', '.kpkkkppk.', '.kppppppk.', '.kpkkkkpk.', 'kbbbbbbbbk', '.kkkkkkkk.'],
  team: ['.k......k.', 'klk....klk', 'kllkkkkllk', 'kllllllllk', 'klkllllklk', 'kllllllllk', 'kllkkkkllk', '.kllllllk.', '..kkkkkk..', '..........'],
  bag: ['...kkkk...', '..kd..dk..', '.kkkkkkkk.', 'kbbbbbbbbk', 'kbbbkkbbbk', 'kbbbkpkbbk', 'kbbbbbbbbk', 'kddddddddk', '.kkkkkkkk.', '..........'],
  rec: ['kkkkkkkkkk', 'kbkbbbbkbk', 'kbkpbbbkbk', '.kkbbbbkk.', '..kbbbbk..', '...kbbk...', '....kk....', '...kddk...', '..kddddk..', '..kkkkkk..'],
  set: ['....kk....', '.kk.dd.kk.', '.kddddddk.', '..ddkkdd..', 'kddk..kddk', 'kddk..kddk', '..ddkkdd..', '.kddddddk.', '.kk.dd.kk.', '....kk....'],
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
    <h3>L'histoire</h3>${q.main.map(([t, ok], i) => `<div class="qrow ${ok ? 'ok' : i === cur ? 'cur' : 'todo'}"><i></i><span>${i > cur && cur >= 0 && i > cur + 1 ? '???' : esc(t)}</span></div>`).join('')}
    <h3>Les traces de ton père</h3><div class="qrow ${q.found === q.total ? 'ok' : 'cur'}"><i></i><span>${q.found} trouvée${q.found > 1 ? 's' : ''} sur ${q.total}, cachées dans les étages</span></div></div>`;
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

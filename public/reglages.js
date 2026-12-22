// Échos d'Aubrume : fenêtre des Réglages, un onglet par sujet. Les valeurs sont dans SET (hud.js), appliquées tout de suite par applySettings().
// Un réglage affiché agit vraiment dans le jeu : rien n'est montré « pour plus tard ».
const REG = { tab: 'audio', dem: 0, vise: '', grab: null, son: 0 };
const REGTABS = [['audio', 'Son'], ['video', 'Affichage'], ['touches', 'Contrôles'], ['jeu', 'Jeu et confort'], ['compte', 'Sauvegarde']];
const regTabs = () => REGTABS.filter(([k]) => k !== 'compte' || !DEV); // en mode debug, la partie de test n'a pas de copie
const regVu = () => infoOpen() ? $('#win .setw') : null;
const regOnglet = t => { REG.tab = t; REG.dem = 0; openSettings(); };
// valeurs d'origine de chaque onglet
const REGDEF = {
  audio: () => { Object.assign(SET, { v0: 100, vm: 80, vs: 80, vi: 80, va: 80 }); if (!AUD.on) toggleSound(); },
  video: () => { delete SET.calme; SET.part = 100; SET.gfx = 'auto'; GFX.down = null; setGfx('auto'); },
  touches: () => { SET.binds = { w_box: '', w_bless: '', ...DEFBINDS }; }, // ZQSD, ou WASD dans la version anglaise
  jeu: () => { SET.txt = 'petit'; SET.speed = 1.4; for (const k of ['flash', 'secousse', 'coop', 'accueil']) delete SET[k]; },
};
const pleinPeut = () => !!NATIF || !!document.fullscreenEnabled, pleinOn = () => NATIF ? !!NATIF.estPlein : !!document.fullscreenElement;
async function pleinChange() {
  if (NATIF) await NATIF.plein(!NATIF.estPlein); else if (document.fullscreenElement) await document.exitFullscreen();
  else { await document.documentElement.requestFullscreen(); navigator.keyboard?.lock?.(['Escape']).catch(() => {}); } // Échap reste au jeu là où le navigateur le permet
}
document.addEventListener('fullscreenchange', () => { if (regVu() && REG.tab === 'video') openSettings(); });

const regGl = (id, nom, min = 0) => `<label class="srow"><span>${nom}</span><input type="range" min="${min}" max="100" step="5" value="${SET[id]}" data-s="${id}"><b>${SET[id]} %</b></label>`;
const regBt = (a, nom, txt, on, off) => `<div class="srow"><span>${nom}</span><button type="button" class="btn ${on === undefined ? '' : 'inter'} ${on ? 'sel' : ''}" data-a="${a}" ${on === undefined ? '' : `aria-pressed="${!!on}"`} ${off ? 'disabled' : ''}>${txt}</button></div>`;
const regCh = (nom, att, l, v) => `<h3>${nom}</h3><div class="speeds" role="group" aria-label="${nom}">${l.map(([k, n]) => `<button type="button" class="btn ${k === v ? 'sel' : ''}" aria-pressed="${k === v}" data-${att}="${k}">${n}</button>`).join('')}</div>`;
const REGPAGE = {
  audio: () => `<section>${regGl('v0', 'Volume général')}${regGl('vm', 'Musique')}${regGl('vs', 'Effets')}</section>
    <section>${regGl('va', 'Ambiance')}${regGl('vi', 'Menus')}${regBt('mute', 'Tout le son', AUD.on ? 'Activé' : 'Coupé', AUD.on)}<p class="hint">Ambiance : pluie, vent, cloches, rires au loin. La touche ${esc(keyName(SET.binds.w_son))} coupe tout le son.</p></section>`,
  video: () => `<section><h3>Écran</h3>${pleinPeut() ? regBt('plein', 'Plein écran', pleinOn() ? 'Activé' : 'Désactivé', pleinOn()) + (NATIF ? '<p class="hint">F11 ou Alt + Entrée change aussi l\'affichage.</p>' : '<p class="hint">Le navigateur revient en fenêtre quand la page se recharge.</p>') : '<p class="hint">Plein écran non disponible dans ce navigateur.</p>'}
      ${regCh('Graphismes', 'gfx', [['auto', 'Auto'], ['low', 'Petit PC'], ['mid', 'Moyen'], ['high', 'Gros PC']], GFX.pick)}
      <p class="hint">${esc(NAV)} détecté, ${/swiftshader|llvmpipe|software|basic render|aucun/i.test(GPU) ? 'sans carte graphique active' : 'carte graphique active'}. Réglage utilisé : ${{ low: 'Petit PC', mid: 'Moyen', high: 'Gros PC' }[GFX.key]}.${{ low: ' Lumière et météo simples, sans reflets, 30 images par seconde.', mid: ' Lumière, ombres et reflets simples.', high: ' Tout est activé : reflets complets, premier plan, grain.' }[GFX.key]}</p></section>
    <section><h3>Effets</h3>${regGl('part', 'Lucioles et météo', 10)}<p class="hint">Moins de lucioles, de pluie et de feuilles : l'image est plus calme et le jeu plus léger.</p>
      ${regBt('calme', 'Animations réduites', SET.calme ? 'Oui' : 'Non', !!SET.calme)}<p class="hint">Coupe les flashs, les secousses, la caméra qui glisse et les fenêtres animées. Pour couper seulement les flashs ou les secousses, va dans Jeu et confort.</p></section>`,
  touches: () => `<section><h3>Souris</h3><dl class="fixe">${[['Clic sur le sol', "Marcher jusque-là"], ['Clic sur une porte', 'Entrer'], ['Clic sur une personne', 'Aller lui parler'], ['Clic sur la minicarte', 'Ouvrir la grande carte'], ['Clic à côté', 'Fermer la fenêtre']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <h3>Toujours actives</h3><dl class="fixe">${[['Flèches', 'Marcher, choisir'], ['Entrée', 'Valider'], ['Échap', 'Fermer, revenir, pause']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section><h3>Touches</h3><p class="hint">Choisis une ligne, puis appuie sur la nouvelle touche. Si elle sert déjà, les deux sont échangées. Échap annule.</p>
      <div class="binds">${Object.keys(DEFBINDS).map(a => `<div class="brow"><span>${BINDNAMES[a]}</span><button type="button" class="btn key" data-k="${a}" aria-label="${BINDNAMES[a]}">${esc(keyName(SET.binds[a]))}</button></div>`).join('')}</div></section>`,
  jeu: () => `<section>${regCh('Taille du texte', 'txt', [['petit', 'Petit'], ['moyen', 'Moyen'], ['gros', 'Gros']], SET.txt || 'petit')}<p class="hint">Agrandit l'écran de jeu et les fenêtres, sans jamais dépasser la place disponible.</p>
      ${regCh('Vitesse du texte', 'sp', SPEEDS.map(([n, v]) => [v, n]), SET.speed)}
      <h3>Confort</h3>${regBt('flash', "Flashs à l'écran", SET.calme || SET.flash === false ? 'Coupés' : 'Activés', !SET.calme && SET.flash !== false, SET.calme)}${regBt('secousse', "Secousses de l'écran", SET.calme || SET.secousse === false ? 'Coupées' : 'Activées', !SET.calme && SET.secousse !== false, SET.calme)}
      <p class="hint">${SET.calme ? 'Animations réduites, dans Affichage, les coupe déjà.' : 'Coupe-les si tu es sensible aux lumières qui clignotent ou si le mouvement te donne la nausée.'}</p></section>
    <section>${regCh('Langue', 'lang', [['fr', 'Français'], ['en', 'English']], langue())}
      <h3>Tour</h3>${regBt('coop', 'Voir les autres joueurs dans les étages', SET.coop !== false ? 'Oui' : 'Non', SET.coop !== false)}<p class="hint">Vous partagez le plan de l'étage, pas les monstres ni les coffres. Prend effet au prochain étage.</p>
      <h3>Au lancement</h3>${regBt('accueil', 'Casque, avertissement et auteur', SET.accueil ? 'À chaque fois' : 'Une seule fois', !!SET.accueil)}
      <h3>Revoir</h3><div class="speeds rejoue"><button type="button" class="btn" data-a="revoir">Les écrans du lancement</button><button type="button" class="btn" data-a="credits">Crédits</button></div></section>`,
  compte: () => '<section class="svici"></section>',
};
const regFoc = () => [...document.querySelectorAll('#win .setw :is(button, input, summary):not(:disabled)')].filter(e => e.offsetParent);

function openSettings() {
  const vieux = regVu(), y = vieux?.dataset.tab === REG.tab ? $('#win .wbody').scrollTop : 0, n = vieux ? regFoc().indexOf(document.activeElement) : -1, clav = typeof ENT !== 'undefined' && ENT.clavier;
  if (!vieux) REG.dem = 0; if (!regTabs().some(t => t[0] === REG.tab)) REG.tab = 'audio'; regLache();
  const b = openWin('Réglages', true, true), t = REG.tab, def = REGDEF[t];
  b.innerHTML = `<div class="setw" data-tab="${t}"><div class="stabs" role="tablist">${regTabs().map(([k, l]) => `<button type="button" role="tab" class="btn ${k === t ? 'sel' : ''}" aria-selected="${k === t}" data-t="${k}">${l}</button>`).join('')}</div>
    <div class="spage">${REGPAGE[t]()}</div>
    ${def ? `<div class="spied">${REG.dem ? '<span>Remettre cet onglet comme au début ?</span><button type="button" class="btn" data-r="oui">Réinitialiser</button><button type="button" class="btn" data-r="non">Annuler</button>' : '<button type="button" class="btn" data-r="dem">Réinitialiser cet onglet</button>'}</div>` : ''}</div>`;
  b.scrollTop = y; const v = REG.vise; REG.vise = '';
  // le focus reste sur le même bouton ; au clavier, une fenêtre neuve commence sur son onglet
  queueMicrotask(() => { if (!b.querySelector('.setw')) return; const e = v ? b.querySelector(v) : n >= 0 ? regFoc()[n] : clav && !vieux ? b.querySelector('.stabs .sel') : null; e?.focus({ preventScroll: !v }); });
  const fait = () => { sonT('va'); applySettings(); openSettings(); }, clic = (s, f) => b.querySelectorAll(s).forEach(x => x.onclick = () => f(x)), bas = (a, f) => clic(`[data-a=${a}]`, f);
  clic('[data-t]', x => { sonT('va'); REG.tab = x.dataset.t; REG.dem = 0; REG.vise = '.stabs .sel'; openSettings(); });
  clic('[data-r]', x => { const r = x.dataset.r; REG.dem = r === 'dem' ? 1 : 0; REG.vise = r === 'dem' ? '[data-r=non]' : '[data-r=dem]'; if (r === 'oui') { def(); applySettings(); } sonT('va'); openSettings(); });
  b.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { const s = i.dataset.s; SET[s] = +i.value; i.nextElementSibling.textContent = i.value + ' %'; applySettings(); regEssai(s); });
  clic('[data-txt]', x => { SET.txt = x.dataset.txt; fait(); });
  clic('[data-sp]', x => { SET.speed = +x.dataset.sp; fait(); });
  clic('[data-gfx]', x => { SET.gfx = x.dataset.gfx; GFX.down = null; setGfx(SET.gfx); fait(); });
  clic('[data-lang]', x => changeLangue(x.dataset.lang));
  for (const k of ['flash', 'secousse', 'coop']) bas(k, () => { SET[k] = SET[k] === false; fait(); });
  for (const k of ['calme', 'accueil']) bas(k, () => { SET[k] = !SET[k]; fait(); });
  bas('plein', () => { sonT('va'); pleinChange().then(() => NATIF && regVu() && openSettings()).catch(() => {}); });
  bas('mute', () => { toggleSound(); sonT('va'); if (regVu()) openSettings(); }); bas('revoir', () => revoirEntree()); bas('credits', () => openInfo('credits'));
  clic('[data-k]', x => {
    regLache(); x.textContent = 'Appuie...'; x.classList.add('sel');
    REG.grab = e => {
      if (!x.isConnected || !regVu()) return regLache(); // fenêtre fermée entre-temps : la touche revient au jeu
      e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; regLache();
      if (e.key !== 'Escape') {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, act = x.dataset.k, other = Object.keys(SET.binds).find(a => SET.binds[a] === k);
        if (other && other !== act) SET.binds[other] = SET.binds[act];
        SET.binds[act] = k; applySettings();
      }
      REG.vise = `[data-k=${x.dataset.k}]`; openSettings();
    };
    addEventListener('keydown', REG.grab, true);
  });
}
function regLache() { if (REG.grab) removeEventListener('keydown', REG.grab, true); REG.grab = null; }
// un petit son du bon genre quand on bouge un volume (la musique s'entend déjà)
function regEssai(s) { const t = performance.now(); if (t - REG.son < 220) return; REG.son = t; if (s === 'vs' || s === 'v0') tone(660, .08); else if (s === 'vi') sonT('va'); else if (s === 'va') amb('clochette'); }

// clavier : gauche et droite changent d'onglet, de choix ou de volume, haut et bas changent de ligne
addEventListener('keydown', e => {
  const w = regVu(); if (!w || REG.grab || e.ctrlKey || e.altKey || e.metaKey || /text|search/.test(e.target.type || '') && e.target.tagName === 'INPUT') return;
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation();
  const L = regFoc(), a = document.activeElement, i = L.indexOf(a); if (i < 0) return void w.querySelector('.stabs .sel').focus();
  if (d[0] && a.type === 'range') { a.value = +a.value + d[0] * 5; return void a.dispatchEvent(new Event('input')); }
  if (d[0] && a.dataset.t) { const T = regTabs(), j = T.findIndex(t => t[0] === a.dataset.t); return void w.querySelector(`[data-t=${T[(j + d[0] + T.length) % T.length][0]}]`).click(); }
  if (d[1] > 0 && a.dataset.t) { const x = L.find(x => !x.dataset.t); x?.focus(); return; } // sous les onglets : la première ligne
  const o = a.getBoundingClientRect(), cx = o.x + o.width / 2, cy = o.y + o.height / 2; let m = null, bd = 1e9;
  if (d[1] < 0 && a.closest('.spage > section:nth-child(2)') && !L.some(x => x !== a && a.closest('section').contains(x) && x.getBoundingClientRect().bottom <= o.top + 4)) return void w.querySelector('.stabs .sel').focus();
  for (const x of L) { if (x === a) continue; const r = x.getBoundingClientRect(), dx = r.x + r.width / 2 - cx, dy = r.y + r.height / 2 - cy, av = dx * d[0] + dy * d[1]; if (av < 6 || d[0] && Math.abs(dy) > o.height) continue; const cote = d[1] ? Math.max(0, Math.max(r.left - o.right, o.left - r.right)) : Math.abs(dy), s = av + cote * 4 + (d[1] ? Math.abs(dx) * .02 : 0); if (s < bd) { bd = s; m = x; } }
  if (!m && d[1]) m = L[i + d[1]]; if (m) { m = m.dataset.t && d[1] < 0 ? w.querySelector('.stabs .sel') : m; m.focus(); m.scrollIntoView({ block: 'nearest' }); }
}, true);

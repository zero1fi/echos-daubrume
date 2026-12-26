// Échos d'Aubrume : fenêtre des Réglages, un onglet par sujet. Les valeurs sont dans SET (hud.js), appliquées tout de suite par applySettings().
// Un réglage affiché agit vraiment dans le jeu : rien n'est montré « pour plus tard ».
const REG = { tab: 'audio', dem: 0, vise: '', grab: null, son: 0 };
const REGTABS = [['audio', 'Son'], ['video', 'Affichage'], ['touches', 'Contrôles'], ['jeu', 'Jeu'], ['compte', 'Sauvegarde']];
const regTabs = () => REGTABS.filter(([k]) => k !== 'compte' || !DEV); // en mode debug, la partie de test n'a pas de copie
const regVu = () => infoOpen() ? $('#win .setw') : null;
const regOnglet = t => { REG.tab = t; REG.dem = 0; openSettings(); };
// valeurs d'origine de chaque onglet
const REGDEF = {
  audio: () => { Object.assign(SET, { v0: 100, vm: 80, vs: 80, vi: 80, va: 80 }); if (!AUD.on) toggleSound(); },
  video: () => { for (const k of ['calme', 'flash', 'secousse', 'camera', 'zoom', 'plans']) delete SET[k]; SET.txt = 'petit'; SET.part = 100; SET.gfx = 'auto'; GFX.down = null; setGfx('auto'); },
  touches: () => { SET.binds = { w_box: '', w_bless: '', ...DEFBINDS }; }, // ZQSD, ou WASD dans la version anglaise
  jeu: () => { SET.speed = 1.4; for (const k of ['coop', 'accueil']) delete SET[k]; },
};
const pleinPeut = () => !!NATIF || !!document.fullscreenEnabled, pleinOn = () => NATIF ? !!NATIF.estPlein : !!document.fullscreenElement;
async function pleinChange() {
  if (NATIF) await NATIF.plein(!NATIF.estPlein); else if (document.fullscreenElement) await document.exitFullscreen();
  else { await document.documentElement.requestFullscreen(); navigator.keyboard?.lock?.(['Escape']).catch(() => {}); } // Échap reste au jeu là où le navigateur le permet
}
document.addEventListener('fullscreenchange', () => { if (regVu() && REG.tab === 'video') openSettings(); });

// une ligne par réglage : le nom et ce qu'il fait à gauche, le bouton à droite
const regLi = (nom, ctl, aide = '', tag = 'div') => `<${tag} class="srow"><span class="sl">${nom}${aide ? `<small>${aide}</small>` : ''}</span><span class="sc">${ctl}</span></${tag}>`;
const regGl = (id, nom, aide, min = 0) => regLi(nom, `<input type="range" min="${min}" max="100" step="5" value="${SET[id]}" data-s="${id}" style="--p:${(SET[id] - min) / (100 - min) * 100}%"><b>${SET[id]} %</b>`, aide, 'label');
const regBt = (a, nom, txt, on, off, aide) => regLi(nom, `<button type="button" class="btn inter ${on ? 'sel' : ''}" data-a="${a}" aria-pressed="${!!on}" ${off ? 'disabled' : ''}>${txt}</button>`, aide);
const regCh = (nom, att, l, v, aide) => regLi(nom, `<span class="speeds" role="group" aria-label="${nom}">${l.map(([k, n]) => `<button type="button" class="btn ${k === v ? 'sel' : ''}" aria-pressed="${k === v}" data-${att}="${k}">${n}</button>`).join('')}</span>`, aide);
const regTouche = l => `<dl class="fixe">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const regCam = () => !!SET.calme || SET.camera === 'fixe';
const REGPAGE = {
  audio: () => `<section>${regBt('mute', 'Tout le son', AUD.on ? 'Activé' : 'Coupé', AUD.on, 0, `La touche ${esc(keyName(SET.binds.w_son))} fait la même chose en jeu.`)}${regGl('v0', 'Volume général')}${regGl('vm', 'Musique')}${regGl('vs', 'Effets', 'Coups, pas, objets, portes.')}${regGl('va', 'Ambiance', 'Pluie, vent, cloches, rires au loin.')}${regGl('vi', 'Menus')}</section>`,
  video: () => `<section>${pleinPeut() ? regBt('plein', 'Plein écran', pleinOn() ? 'Activé' : 'Désactivé', pleinOn(), 0, NATIF ? "F11 ou Alt + Entrée change aussi l'affichage." : 'Le navigateur revient en fenêtre quand la page se recharge.') : regLi('Plein écran', '<em>Non disponible dans ce navigateur</em>')}
    ${regCh("Taille de l'interface", 'txt', [['petit', 'Petit'], ['moyen', 'Moyen'], ['gros', 'Gros']], SET.txt || 'petit', "Le texte, les fenêtres et l'écran de jeu. Petit suit déjà la taille de ton écran.")}
    ${regCh('Graphismes', 'gfx', [['auto', 'Auto'], ['low', 'Petit PC'], ['mid', 'Moyen'], ['high', 'Gros PC']], GFX.pick, `${/swiftshader|llvmpipe|software|basic render|aucun/i.test(GPU) ? 'Sans carte graphique active. ' : ''}Utilisé : ${{ low: 'Petit PC', mid: 'Moyen', high: 'Gros PC' }[GFX.key]}.${{ low: ' Lumière et météo simples, sans reflets, 30 images par seconde.', mid: ' Lumière, ombres et reflets simples.', high: ' Tout est activé : reflets complets, premier plan, grain.' }[GFX.key]}`)}
    ${regGl('part', 'Lucioles et météo', "Moins de lucioles, de pluie et de feuilles : l'image est plus calme et le jeu plus léger.", 10)}
    ${regBt('calme', 'Animations réduites', SET.calme ? 'Oui' : 'Non', !!SET.calme, 0, 'Coupe les flashs, les secousses, la caméra qui glisse et les fenêtres animées.')}
    ${regBt('flash', "Flashs à l'écran", SET.calme || SET.flash === false ? 'Coupés' : 'Activés', !SET.calme && SET.flash !== false, SET.calme, SET.calme ? 'Déjà coupés par les animations réduites.' : 'Coupe-les si tu es sensible aux lumières qui clignotent.')}
    ${regCh("Secousses de l'écran", 'secousse', [['non', 'Coupées'], ['douce', 'Légères'], ['oui', 'Normales']], SET.calme || SET.secousse === false ? 'non' : SET.secousse === 'douce' ? 'douce' : 'oui', SET.calme ? 'Déjà coupées par les animations réduites.' : 'Coupe-les si le mouvement te donne la nausée.')}
    ${regCh('Caméra', 'camera', [['fixe', 'Fixe'], ['douce', 'Douce'], ['normale', 'Normale'], ['vive', 'Vive']], SET.camera || 'normale', 'Fixe : elle reste centrée sur toi, sans glisser ni zoomer.')}
    ${regBt('zoom', 'Zoom automatique', regCam() ? 'Coupé' : SET.zoom === false ? 'Non' : 'Oui', !regCam() && SET.zoom !== false, regCam(), "Un cran plus loin à vélo, un cran plus près dans les petites pièces et quand tu parles à quelqu'un.")}
    ${regBt('plans', 'Gros plans dans les dialogues', regCam() || SET.zoom === false ? 'Coupés' : SET.plans === false ? 'Non' : 'Oui', !regCam() && SET.zoom !== false && SET.plans !== false, regCam() || SET.zoom === false, '')}</section>`,
  touches: () => `<section class="deux"><div><h3>Souris</h3>${regTouche([['Clic sur le sol', 'Marcher jusque-là'], ['Clic sur une porte', 'Entrer'], ['Clic sur une personne', 'Aller lui parler'], ['Clic sur la minicarte', 'Ouvrir la grande carte'], ['Clic à côté', 'Fermer la fenêtre']])}</div>
    <div><h3>Toujours actives</h3>${regTouche([['<kbd>Flèches</kbd>', 'Marcher, choisir'], ['<kbd>Entrée</kbd>', 'Valider'], ['<kbd>Échap</kbd>', 'Fermer, revenir, pause']])}</div></section>
    <section><h3>Touches</h3><p class="hint">Choisis une ligne, puis appuie sur la nouvelle touche. Si elle sert déjà, les deux sont échangées. Échap annule.</p>
      <div class="binds">${Object.keys(DEFBINDS).map(a => `<div class="brow"><span>${BINDNAMES[a]}</span><button type="button" class="btn key" data-k="${a}" aria-label="${BINDNAMES[a]}">${esc(keyName(SET.binds[a]))}</button></div>`).join('')}</div></section>`,
  jeu: () => `<section>${regCh('Vitesse du texte', 'sp', SPEEDS.map(([n, v]) => [v, n]), SET.speed)}${regCh('Langue', 'lang', [['fr', 'Français'], ['en', 'English']], langue(), 'La page se recharge, ta partie ne bouge pas.')}
    ${regBt('coop', 'Voir les autres joueurs dans les étages', SET.coop !== false ? 'Oui' : 'Non', SET.coop !== false, 0, "Vous partagez le plan de l'étage, pas les monstres ni les coffres. Prend effet au prochain étage.")}
    ${regBt('accueil', 'Écrans du lancement', SET.accueil ? 'À chaque fois' : 'Une seule fois', !!SET.accueil, 0, 'Casque, avertissement et auteur.')}
    ${regLi('Revoir', '<span class="speeds rejoue"><button type="button" class="btn" data-a="revoir">Le lancement</button><button type="button" class="btn" data-a="credits">Crédits</button></span>')}</section>`,
  compte: () => '<section class="svici"></section>',
};
const regFoc = () => [...document.querySelectorAll('#win .setw :is(button, input, summary):not(:disabled)')].filter(e => e.offsetParent);

function openSettings() {
  const vieux = regVu(), y = vieux?.dataset.tab === REG.tab ? vieux.querySelector('.spage').scrollTop : 0, n = vieux ? regFoc().indexOf(document.activeElement) : -1, clav = typeof ENT !== 'undefined' && ENT.clavier;
  if (!vieux) REG.dem = 0; if (!regTabs().some(t => t[0] === REG.tab)) REG.tab = 'audio'; regLache();
  const b = openWin('Réglages', true, true), t = REG.tab, def = REGDEF[t];
  b.innerHTML = `<div class="setw" data-tab="${t}"><div class="stabs" role="tablist">${regTabs().map(([k, l]) => `<button type="button" role="tab" class="btn ${k === t ? 'sel' : ''}" aria-selected="${k === t}" data-t="${k}">${l}</button>`).join('')}</div>
    <div class="spage">${REGPAGE[t]()}</div>
    ${def ? `<div class="spied">${REG.dem ? '<span>Remettre cet onglet comme au début ?</span><button type="button" class="btn" data-r="oui">Réinitialiser</button><button type="button" class="btn" data-r="non">Annuler</button>' : '<button type="button" class="btn" data-r="dem">Réinitialiser cet onglet</button>'}</div>` : ''}</div>`;
  b.querySelector('.spage').scrollTop = y; const v = REG.vise; REG.vise = '';
  // le focus reste sur le même bouton ; au clavier, une fenêtre neuve commence sur son onglet
  queueMicrotask(() => { if (!b.querySelector('.setw')) return; const e = v ? b.querySelector(v) : n >= 0 ? regFoc()[n] : clav && !vieux ? b.querySelector('.stabs .sel') : null; e?.focus({ preventScroll: !v }); });
  const fait = () => { sonT('va'); applySettings(); openSettings(); }, clic = (s, f) => b.querySelectorAll(s).forEach(x => x.onclick = () => f(x)), bas = (a, f) => clic(`[data-a=${a}]`, f);
  clic('[data-t]', x => { sonT('va'); REG.tab = x.dataset.t; REG.dem = 0; REG.vise = '.stabs .sel'; openSettings(); });
  clic('[data-r]', x => { const r = x.dataset.r; REG.dem = r === 'dem' ? 1 : 0; REG.vise = r === 'dem' ? '[data-r=non]' : '[data-r=dem]'; if (r === 'oui') { def(); applySettings(); } sonT('va'); openSettings(); });
  b.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { const s = i.dataset.s; SET[s] = +i.value; i.style.setProperty('--p', (i.value - i.min) / (100 - i.min) * 100 + '%'); i.nextElementSibling.textContent = i.value + ' %'; applySettings(); regEssai(s); });
  clic('[data-camera]', x => { SET.camera = x.dataset.camera; fait(); });
  clic('[data-txt]', x => { SET.txt = x.dataset.txt; fait(); });
  clic('[data-sp]', x => { SET.speed = +x.dataset.sp; fait(); });
  clic('[data-gfx]', x => { SET.gfx = x.dataset.gfx; GFX.down = null; setGfx(SET.gfx); fait(); });
  clic('[data-lang]', x => changeLangue(x.dataset.lang));
  clic('[data-secousse]', x => { if (SET.calme) return; const v = x.dataset.secousse; if (v === 'oui') delete SET.secousse; else SET.secousse = v === 'douce' ? v : false; fait(); });
  for (const k of ['flash', 'coop', 'zoom', 'plans']) bas(k, () => { SET[k] = SET[k] === false; fait(); });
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
  // gauche et droite restent sur la ligne ; haut et bas parcourent toute la page, même ce qui est caché par le défilement, puis le bas de la fenêtre
  const page = w.querySelector('.spage'), dans = page.contains(a), ligne = a.closest('.srow, .spied, .binds, .speeds'), C = L.filter(x => x !== a && (d[0] ? ligne?.contains(x) : page.contains(x)));
  const o = a.getBoundingClientRect(), cx = o.x + o.width / 2, cy = o.y + o.height / 2; let m = null, bd = 1e9;
  if (d[1] && !dans) m = d[1] < 0 ? C.at(-1) : null;
  else for (const x of C) { const r = x.getBoundingClientRect(), dx = r.x + r.width / 2 - cx, dy = r.y + r.height / 2 - cy, av = dx * d[0] + dy * d[1]; if (av < 6 || d[0] && Math.abs(dy) > o.height) continue; const cote = d[1] ? Math.max(0, Math.max(r.left - o.right, o.left - r.right)) : Math.abs(dy), s = av + cote * 4 + (d[1] ? Math.abs(dx) * .02 : 0); if (s < bd) { bd = s; m = x; } }
  if (!m && d[1] && dans) m = d[1] < 0 ? w.querySelector('.stabs .sel') : w.querySelector('.spied .btn');
  if (d[1]) m = m?.closest('.speeds:not(.rejoue)')?.querySelector('.sel') || m; // on arrive sur le choix en cours
  m?.focus({ preventScroll: true }); if (m && page.contains(m)) (m.closest('.srow') || m).scrollIntoView({ block: 'nearest' });
}, true);

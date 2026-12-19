// Échos d'Aubrume : branchement des cartes illustrées sur les fenêtres, les menus, certains textes et le coffre. Ne change aucune règle du jeu.
const ctDanger = t => /^(Abandonner|Oui, abandonner|Oublier |Oui, oublier|Quitter (le groupe|la guilde)|Dissoudre|Relâcher|Toucher l'autel|Donner un souvenir|Effacer)/.test(t);
const ctNom = t => /^(.+?) (?:te (?:défie|propose)|t'invite|t'appelle)/.exec(t)?.[1] || /^(?:Contre|Échange avec|Mise contre) ([^,?]+)/.exec(t)?.[1]?.trim();
function ctOpts(titre, plus = {}) {
  const n = ctNom(titre), o = { titre, ...plus }; if (n) { o.nom = n; const x = Object.values(net?.others || {}).find(v => v.name === n); if (x) o.sk = cosSkinOf(x); }
  const id = Object.keys(SP).filter(k => titre.includes(SP[k].name)).sort((a, b) => SP[b].name.length - SP[a].name.length)[0]; if (id && !o.id) o.id = id; return o;
}
// chaque fenêtre repart d'une fente vide ; la matière vient de la liste des cartes
const _openWinK = openWin;
openWin = function (title, ...a) {
  const b = _openWinK(title, ...a), w = $('#win'), l = ctCherche(title); window.CARTE = null; CT.titre = title; if (DG) CT.fl = DG.fl; w.querySelector('.carte')?.remove(); w.classList.remove('illus');
  if (l) w.dataset.mat = l[1];
  const so = /^(.+)(, tu as .+)$/.exec(title); if (so) w.querySelector('.wtitle span').innerHTML = `${esc(so[1])}<em>${esc(so[2])}</em>`;
  const bd = BANDEAUX.find(([r]) => r.test(title)); if (bd && save) queueMicrotask(() => { if (w.dataset.kind === 'info' && CT.titre === title && !w.querySelector('.carte') && b.childElementCount) { w.classList.add('illus'); ctMonte(bd[1], { ...ctOpts(title, bd[2]), ligne: bd[2]?.ligne ?? '' }, bd[3] || 56); } });
  return b;
};
sceneFor = function (title, host) {
  if (!save) return; title ||= 'Choix';
  queueMicrotask(() => { // les boutons sont posés juste après
    if (CT.titre !== title && title !== 'Choix' || $('#win').dataset.kind !== 'menu') return;
    let l = ctCherche(title), o = l?.[3] || {}, k = l?.[2]; if (typeof k === 'function') k = k(title);
    if (!l && [...host.querySelectorAll('.btn')].some(b => SOIGNE.test(b.textContent))) { k = 'soins'; o = { qui: title, ligne: 'Pose-les ici. Doucement, celui-là a froid.' }; }
    if (!k) k = ctCherche2(host) || 'rencontre';
    $('#win').classList.add('illus'); $('#win').dataset.mat ||= 'papier'; ctBoutons(host); ctMonte(k, { ...ctOpts(title), ...o, ...(/étage (\d+)/.test(title) && /^Portail/.test(title) ? { fl: ctBiome(title) } : {}), ...(k === 'renfort' && /Étage (\d+)/.exec(host.textContent) ? { fl: +/Étage (\d+)/.exec(host.textContent)[1] } : {}) });
  });
};
// certains menus n'ont pour titre qu'un nom : on les reconnaît à leurs choix
const ctCherche2 = h => { const t = h.textContent; return /Le nourrir|Le caresser|Lui donner/.test(t) ? 'ami' : /mission/i.test(t) ? 'guilde' : 0; };
mountScene = function (host, sc) { const k = { home: 'reserve' }[sc.kind] || (PEINT[sc.kind] ? sc.kind : 'rencontre'); $('#win').classList.add('illus'); ctMonte(k, { ...ctOpts(CT.titre || ''), ligne: sc.line, qui: sc.who }); };
// une action principale, un danger sobre, des chiffres pour le clavier
function ctBoutons(host) {
  const g = host.querySelector('.grid'); if (!g) return; const bs = [...g.children], n2 = +/repeat\((\d)/.exec(g.style.gridTemplateColumns)?.[1] || 1; let prin = bs.some(b => b.classList.contains('gold'));
  bs.forEach((b, i) => {
    const t = b.textContent.trim(); if (ctDanger(t)) { b.classList.remove('c-red', 'gold'); b.classList.add('perte'); } else if (b.classList.contains('c-red')) { b.classList.remove('c-red'); if (!prin && !i) { b.classList.add('gold'); prin = true; } }
    if (i < 9 && bs.length <= 9) { const k = document.createElement('kbd'); k.className = 'tk'; k.textContent = i + 1; k.setAttribute('aria-hidden', 'true'); b.append(k); }
  });
  if (n2 === 2 && bs.length > 7) { $('#win').classList.add('wide'); g.style.gridTemplateColumns = 'repeat(3,1fr)'; } // longue liste : trois colonnes
  else if (n2 === 2) { const seul = b => b?.classList.add('large'); if (bs.length > 2 && bs.length < 6 && bs[0].classList.contains('gold') && !bs[0].querySelector('img')) seul(bs[0]); const r = bs.filter(b => !b.classList.contains('large')); if (r.length % 2) seul(r[r.length - 1]); }
  const bk = host.querySelector('.back'); if (bk) { const k = document.createElement('kbd'); k.className = 'tk'; k.textContent = 'Échap'; bk.append(k); }
}
// chiffres : seulement dans un menu ouvert, avant les emotes
addEventListener('keydown', e => {
  const w = $('#win'); if (w.classList.contains('hidden') || w.dataset.kind !== 'menu' || battleOpen() || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (!m) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  const b = w.querySelectorAll('.grid > .btn')[m[1] - 1]; if (b && b.querySelector('.tk') && !b.disabled) b.click();
}, true);

// ---------- textes qui méritent une image : tomber, sauvegarder, tout laisser, le gardien
const CTTEXTES = [[/^La brume te recrache/, 'mort'], [/Partie sauvegardée/, 'sauvegarde'], [/^Tu redescends les mains vides/, 'perte'], [/^Le gardien de l'étage te barre/, 'gardien']];
{
  const s = say; say = function (t, ...a) {
    const l = typeof t === 'string' && save && !battleOpen() && CTTEXTES.find(([r]) => r.test(t)), p = s(t, ...a); if (!l) return p;
    const d = $('#dialog'), i = document.createElement('div'), fl = +/étage (\d+)/.exec(t)?.[1] || DG?.fl || CT.fl; i.className = 'illus'; i.innerHTML = '<canvas width="296" height="104" aria-hidden="true"></canvas>'; d.querySelector('.illus')?.remove(); d.append(i); ctAnime(ctPeint(l[1], { titre: t, fl }, 296), i.firstChild);
    return Promise.resolve(p).finally(() => i.remove());
  };
}

// ---------- le coffre : il s'ouvre là où il était, dans le décor de l'étage
{
  const s = chestAnim; chestAnim = async function (...a) {
    const el = $('#chest'), v = document.createElement('div'); v.className = 'cof'; v.innerHTML = '<canvas width="296" height="104" aria-hidden="true"></canvas>'; el.querySelector('.cof')?.remove(); el.insertBefore(v, el.querySelector('.loot')); const p = s(...a);
    ctAnime(ctPeint('coffre', {}, 296), v.firstChild); try { return await p; } finally { v.remove(); }
  };
}

// Échos d'Aubrume : notifications (une seule pile pour tout le jeu), derniers messages dans Quêtes, infobulles. Chargé en dernier.
// notif('erreur', "Texte") ; gain() et gainPere() de ambiance.js, sysChat() et coDit() passent par ici.

// titre, icône, importante (reste plus longtemps, avec une croix, et passe même pendant un combat)
const NTYPE = {
  info: ['À savoir', 'info'], ok: ["C'est fait", 'ok'], quete: ['Quête', 'quest'], item: ['Reçu', 'bag'], pieces: ['Reçu', 'coin'], depense: ['Dépensé', 'coin'], capture: ['Nouvel Écho', 'team'], soin: ['Soins', 'heart'],
  ko: ['Combat gagné', 'sword'], pere: ['Ton père', 'lamp'], coeur: ['En ligne', 'heart'], multi: ['En ligne', 'gens'], sauve: ['Sauvegarde', 'sauve'], alerte: ['Attention', 'alerte', 1], erreur: ['Problème', 'stop', 1],
}, NALIAS = { aide: 'ok', succes: 'ok', objet: 'item' };
const NMAX = 3;
function notif(type, texte, item) {
  type = NALIAS[type] || type; if (!NTYPE[type]) type = 'info'; const n = { type, texte: String(texte), item, t: Date.now(), n: 1 };
  // le même texte deux fois : on compte, on n'empile pas. Le chat et le groupe annoncent parfois la même chose au même moment
  const m = GNOTE.q.find(x => x.texte === n.texte) || [...GNOTE.el?.children || []].find(d => !d.fini && d.n.length === 1 && d.n[0].texte === n.texte)?.n[0];
  if (m) { if (n.t - m.t > 400) { m.n++; m.t = n.t; if (m.el) { nTexte(m.el); nDuree(m.el); } } return; }
  GNOTE.q.push(n); if (GNOTE.q.length > 24) GNOTE.q.splice(GNOTE.q.findIndex(x => !NTYPE[x.type][2]), 1); GNOTE.log.push(n); if (GNOTE.log.length > 40) GNOTE.log.shift();
}
const nIcone = n => n.item && ITEM_ICON[n.item] ? `<img src="img/items/${ITEM_ICON[n.item]}.png" alt="">` : ico(NTYPE[n.type][1]);
function nTexte(d) { d.querySelector('p').innerHTML = `<b>${NTYPE[d.n[0].type][0]}</b>` + d.n.map(n => `<span>${esc(n.texte).replace(/ (?=[!?:;»])/g, '\u00a0')}${n.n > 1 ? ` <em>x${n.n}</em>` : ''}</span>`).join(''); }
function nDuree(d) { clearTimeout(d.iv); const c = d.n.reduce((s, n) => s + n.texte.length, 0), t = d.n[0].type; d.iv = setTimeout(() => nFerme(d), Math.min(NTYPE[t][2] ? 12000 : 7500, (NTYPE[t][2] ? 7000 : t === 'pere' ? 4200 : 2200) + c * 55)); }
function nFerme(d) { if (d.fini) return; d.fini = 1; clearTimeout(d.iv); d.classList.add('out'); setTimeout(() => d.remove(), 220); }
// où la pile se pose : sous les billets du groupe et le guide, à gauche de la minicarte ; en bas sous une fenêtre ; sous la plaque adverse en combat
function nPlace() {
  const e = GNOTE.el, z = HT.z || 1, fen = !$('#win').classList.contains('hidden'), bat = battleOpen(), W = innerWidth / z, H = innerHeight / z, r = q => { const b = $(q)?.getBoundingClientRect(); return b?.width && b.height ? { l: b.left / z, r: b.right / z, h: b.top / z, b: b.bottom / z } : null; };
  e.className = fen ? 'bas' : bat ? 'haut' : ''; const w = e.offsetWidth, s = e.style;
  if (fen) { s.left = Math.round((W - w) / 2) + 'px'; s.top = 'auto'; s.bottom = '8px'; return; }
  s.bottom = 'auto'; if (bat) { const f = r('#battle .plate.foe') || r('#battle .scene') || { l: 8, b: 8 }; s.left = Math.round(f.l) + 'px'; s.top = Math.round(f.b + 6) + 'px'; return; } // sous la plaque adverse
  const R = r('#rcol'), L = r('#lcol'), x = Math.max(6, Math.min(W - w - 6, (R && W > 760 ? R.l : W) - w - 8)); let y = W > 760 ? 12 : Math.max(R?.b || 0, L?.b || 0) + 8;
  for (const q of ['#cobox', '#guide.on', '#iskip']) { const b = r(q); if (b && b.r > x && b.l < x + w && b.h < H / 2) y = Math.max(y, b.b + 8); } s.left = Math.round(x) + 'px'; s.top = Math.round(y) + 'px';
}
function nTick() {
  const fini = !save?.team?.length || mode === 'title' || INTRO.on || window.FAST; if (fini) { if (GNOTE.q.length) GNOTE.q = []; GNOTE.el?.replaceChildren(); return; }
  const E = GNOTE.el, la = E ? [...E.children].filter(d => !d.fini) : [], bat = battleOpen(), fen = !$('#win').classList.contains('hidden'); if (la.length) nPlace(); if (!GNOTE.q.length) return;
  if (!$('#chest').classList.contains('hidden') || FF.on || $('#caption.show')) return; // une scène se joue : on attend
  const max = fen || bat ? 1 : innerHeight / (HT.z || 1) < 640 ? 2 : NMAX, i = bat || document.body.classList.contains('enpause') ? GNOTE.q.findIndex(n => NTYPE[n.type][2]) : 0; if (i < 0 || la.length >= max) return;
  const n = GNOTE.q.splice(i, 1)[0], l = [n], obj = x => x.type === 'item' || x.type === 'pieces'; if (obj(n)) while (l.length < 4 && GNOTE.q[0] && obj(GNOTE.q[0])) l.push(GNOTE.q.shift()); // un coffre : un seul billet
  if (!E) { GNOTE.el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'gains' })); GNOTE.el.setAttribute('aria-live', 'polite'); }
  const d = document.createElement('div'), T = NTYPE[n.type]; d.className = 'gn ' + n.type; d.n = l; for (const x of l) x.el = d; if (T[2]) d.setAttribute('role', 'alert'); d.innerHTML = `<i>${nIcone(l.find(x => x.item) || n)}</i><p></p>${T[2] ? `<button type="button" class="fx" aria-label="Fermer">${$('#win .x').innerHTML}</button>` : ''}`; nTexte(d);
  const f = d.querySelector('.fx'); if (f) f.onclick = () => { f.blur(); nFerme(d); }; GNOTE.el.append(d); nPlace(); nDuree(d);
  if (n.type === 'pere') amb('berceuse', .09); else if (n.type === 'erreur') son('erreur'); else if (/^(coeur|ok|capture)$/.test(n.type)) amb('coeurs');
}
setInterval(nTick, 200);

// ---------- disque plein : la partie ne s'enregistre plus. On le dit, une fois par minute au plus, puis quand ça remarche
const NSAUVE = { mal: 0, t: 0 };
{ const _store = store; store = function () {
  try { const r = _store(); if (NSAUVE.mal) { NSAUVE.mal = 0; NSAUVE.t = 0; notif('sauve', 'Ta partie est de nouveau enregistrée.'); } return r; }
  catch (e) { console.warn('sauvegarde', e.message); NSAUVE.mal = 1; if (Date.now() - NSAUVE.t > 60000) { NSAUVE.t = Date.now(); notif('erreur', "Ta partie ne s'enregistre plus. Libère de la place sur le disque."); } }
}; }

// ---------- derniers messages : dans Quêtes, premier onglet
{ const _q = openQuests; openQuests = function () {
  _q(); const box = $('#win .quests'); if (!box || qTab !== 'main' || !GNOTE.log.length) return;
  const l = GNOTE.log.slice(-12).reverse(), h = t => new Date(t).toLocaleTimeString(langue(), { hour: '2-digit', minute: '2-digit' });
  box.insertAdjacentHTML('beforeend', `<details class="qfini nlog"><summary>Derniers messages, ${l.length}</summary>${l.map(n => `<div class="qrow"><i class="qi">${ico(NTYPE[n.type][1])}</i><span>${h(n.t)}, ${esc(n.texte)}${n.n > 1 ? ` x${n.n}` : ''}</span></div>`).join('')}</details>`);
}; }

// ---------- infobulles : le title du navigateur, redessiné. Rendu à l'élément dès qu'on le quitte
{ const B = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bulle' })); B.setAttribute('role', 'tooltip'); let el = null, t = 0;
  const quitte = () => { clearTimeout(t); B.textContent = ''; if (el) { if (!el.title) el.title = el.bulle; el = null; } };
  const vient = e => { const x = e.target.closest?.('[title]:not(iframe)'); if (x === el || el?.contains(e.target)) return; quitte(); if (!x?.title) return; el = x; x.bulle = x.title; x.title = ''; if (!x.textContent.trim() && !x.getAttribute('aria-label')) x.setAttribute('aria-label', x.bulle);
    t = setTimeout(() => { if (!x.isConnected || x.textContent.trim() === x.bulle && x.scrollWidth <= x.clientWidth) return; const z = HT.z || 1, r = x.getBoundingClientRect(); B.textContent = x.bulle; const w = B.offsetWidth, h = B.offsetHeight, W = innerWidth / z, haut = r.top / z - h - 4; B.style.left = Math.round(Math.max(4, Math.min(W - w - 4, (r.left + r.width / 2) / z - w / 2))) + 'px'; B.style.top = Math.round(haut > 4 ? haut : r.bottom / z + 4) + 'px'; }, 380); };
  addEventListener('pointerover', vient, true); addEventListener('pointerdown', quitte, true); addEventListener('scroll', quitte, true); setInterval(() => { if (el && !el.isConnected) quitte(); }, 400);
}
Object.assign(window, { notif, NTYPE });

// Contrôle général du jeu (outil de test, non chargé par le jeu). Dans la console : await import('./audit.js') puis auDonnees(), auVilles(), await auFenetres(), await auLieux()
const AU_TXT = /undefined|NaN|\[object|\{nom|null /;
const auCalme = t => new Promise(r => setTimeout(r, t));
// chaque objet, Écho, étage et boutique a ce qu'il lui faut
async function auDonnees() {
  const out = [], S = (...a) => out.push(a.join(' ')), ok = async u => (await fetch(u)).ok, ic = {};
  for (const k in ITEMS) { if (!ITEM_ICON[k]) S('sans icône', k); else if (!await ok(`img/items/${ITEM_ICON[k]}.png`)) S('icône absente', k); (ic[ITEM_ICON[k]] ||= []).push(k); if (!ITEMS[k][1]) S('sans description', k); if (!POCKETS.some(p => p[1].includes(k))) S('dans aucune poche', k); }
  for (const i in ic) if (ic[i].length > 1) S('même icône', i, ic[i]);
  const noms = {}; for (const id in SP) { const s = SP[id]; if (noms[s.name]) S('nom double', s.name); noms[s.name] = 1; if (s.evo && !SP[s.evo[0]]) S('évolution', id); for (const [, m] of s.learn || []) if (!MOVES[m]) S('attaque', id, m); if (!await ok(`img/mon/${s.art}.png`)) S('image', id, s.art); }
  const n2 = {}; for (let f = 1; f <= 100; f++) { const t = THEMES[f]; if (n2[t.name]) S('étage en double', t.name, n2[t.name], f); n2[t.name] = f; if (f % 10 === 0 && !t.boss) S('sans gardien', f); for (const p of [...t.pool, t.boss].filter(Boolean)) if (!SP[p]) S('Écho inconnu', f, p); }
  return out;
}
// portes, panneaux, toits, habitants
function auVilles() {
  const out = {}; for (const k of Object.keys(VILLES)) {
    const id = vId(k), m = MAPS[id] || (vArbres(k), vBuild(id), MAPS[id]), vu = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.vu[y * m.w + x], pres = s => { const [x, y] = s.split(',').map(Number); return Object.values(DIRS).some(([a, b]) => vu(x + a, y + b)); }, S = (...a) => (out[k] ||= []).push(a.join(' '));
    for (const b of m.all.filter(o => o.bat)) { const c = (b.x + b.door[0]) + ',' + (b.y + b.door[1]); if (!pres(c) || !m.doors[c]) S('porte', b.label || b.k, c); for (let y = 1; y < b.h; y++) for (let x = 0; x < b.w; x++) if (vu(b.x + x, b.y + y)) S('toit', b.label || b.k, x, y); }
    for (const a of new Set(Object.values(m.doors))) { if (!BUILD_ACT[a]) S('porte sans suite', a); else if (!Object.keys(m.doors).some(d => m.doors[d] === a && pres(d))) S('lieu inaccessible', a); }
    for (const s in m.signs) if (!pres(s)) S('panneau', s); for (const n of NPCS[id] || []) if (!n.cit && !pres(n.x + ',' + n.y)) S('personne', n.name);
    for (const s of m.sorties) if (!s.cases.some(c => pres(c + ''))) S('sortie', s.dest); out[k] ||= [];
  } return out;
}
// textes coupés, qui débordent ou vides dans ce qui est affiché
function auVue(w, out, rac = document.body) {
  for (const e of rac.querySelectorAll('*')) {
    const r = e.getBoundingClientRect(), st = getComputedStyle(e); if (!r.width || !r.height || st.visibility === 'hidden' || +st.opacity === 0 || ['CANVAS', 'IMG', 'rect', 'svg', 'INPUT'].includes(e.tagName)) continue;
    const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(), nom = `${w} : <${e.tagName.toLowerCase()} ${e.className}> ${e.textContent.trim().slice(0, 50)}`;
    if (t) { if (AU_TXT.test(t)) out.add('valeur ' + nom); if (/ · |—/.test(t)) out.add('signe ' + nom); if (e.scrollWidth > e.clientWidth + 2 && st.display !== 'inline' && /hidden|clip/.test(st.overflowX)) out.add('coupé ' + nom); if (r.right > innerWidth + 2 || r.left < -2) out.add('hors écran ' + nom);
      const p = e.parentElement.closest('button, .btn'); if (p) { const q = p.getBoundingClientRect(); if (r.right > q.right + 2 || r.bottom > q.bottom + 2 || r.top < q.top - 2) out.add('déborde ' + nom); } }
    if (e.tagName === 'BUTTON' && !e.textContent.trim() && !e.getAttribute('aria-label') && !e.title && !e.querySelector('img, svg, canvas')) out.add('bouton vide ' + nom);
  }
}
async function auFenetres() {
  const out = new Set(), l = ['quest', 'team', 'bag', 'rec', 'set', 'dex', 'box', 'bless', 'map', 'voy', 'guilde'];
  auVue('monde', out); for (const w of l) { openInfo(w); await auCalme(350); const W = $('#win'); if (W.classList.contains('hidden')) { out.add('ne s\'ouvre pas ' + w); continue; } auVue(w, out, W); for (let i = 0; i < 12; i++) { const t = W.querySelectorAll('.tabs button, [data-tab], [data-q], [data-t]')[i]; if (!t) break; t.click(); await auCalme(120); auVue(w + ' ' + i, out, W); } if (curMenu && curMenu.key) curMenu.key('b'); closeWin(); await auCalme(150); }
  return [...out];
}
// toutes les portes et tous les étals : les dialogues défilent seuls, les menus sont dessinés puis refermés
async function auLieux(ids = Object.keys(BUILD_ACT)) {
  const out = new Set(), vus = [], keep = { say, menu, fade, sfx, music, store }; let w = '', n = 0;
  say = async t => { vus.push(w + ' | ' + t); if (AU_TXT.test(t)) out.add(w + ' texte ' + t); if (/ · |—|  /.test(t)) out.add(w + ' signe ' + t.slice(0, 90)); if (t.length > 330) out.add(w + ' trop long ' + t.length); };
  fade = async f => { await f(); }; sfx = music = store = () => {};
  menu = (it, o = {}) => { if (++n > 6) throw 'boucle'; if (!it.length) out.add(w + ' menu vide'); const p = keep.menu(it, o); auVue(w, out, $('#win')); closeWin(); curMenu = null; return Promise.resolve(o.cancel ? null : it.at(-1).value); };
  const s0 = JSON.stringify(save); for (w of ids) { n = 0; try { await Promise.race([BUILD_ACT[w](), auCalme(4000).then(() => { throw 'sans fin'; })]); } catch (e) { out.add(w + ' ' + (e.stack || e).toString().slice(0, 220)); } save = JSON.parse(s0); closeWin(); curMenu = null; if (mode !== 'world') { out.add(w + ' mode ' + mode); mode = 'world'; } }
  ({ say, menu, fade, sfx, music, store } = keep); place(save.map, save.x, save.y, 'down'); return { out: [...out], vus };
}
Object.assign(window, { auDonnees, auVilles, auFenetres, auLieux, auVue });

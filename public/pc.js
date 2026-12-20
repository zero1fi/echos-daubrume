// Échos d'Aubrume : le PC de la maison. Un vieil écran bombé, un bureau, des programmes : Bestiaire, casino (casino.js), Ma partie.
// Puis la bibliothèque de la maison : un livre par grand projet et par amélioration. Les prix et les effets viennent de PROJECTS et UPGRADES.
Object.assign(ICO, {
  pcbete: ['.gggggggggg.', 'gggggggggggg', 'ggpppppppgGg', 'ggpippipggGg'.slice(0, 12), 'ggpppppppgGg', 'ggppiippggGg'.slice(0, 12), 'ggpppppppgGg', 'gggggggggGGg', 'gggccggggGgg', '.GGGGGGGGGG.'],
  pcstat: ['pppppppppp', 'pppppppppp', 'pppppppccp', 'pppppppccp', 'ppppccpccp', 'ppppccpccp', 'pccpccpccp', 'pccpccpccp', 'pppppppppp', 'PPPPPPPPPP'],
  pcoff: ['.....rr.....', '.....rr.....', '..rr.rr.rr..', '.rr..rr..rr.', 'rr...rr...rr', 'rr........rr', 'rr........rr', '.rr......rr.', '..rrr..rrr..', '....RRRR....'],
});
const PCO = { on: 0, fin: null, app: '', sel: null, q: '', f: 0, vu: 0 };
// vrai bombé : chaque pixel est lu un peu plus loin du centre, les coins s'arrondissent tout seuls
function pcBombe() {
  const e = $('#pcos .ecran'), W = e.offsetWidth, H = e.offsetHeight; if (!W) return; const w = 160, h = Math.max(40, Math.round(w * H / W)), c = mkCanvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), KX = W * .02, KY = H * .026, S = 2 * Math.max(KX, KY);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + .5) / w * 2 - 1, v = (j + .5) / h * 2 - 1, k = (j * w + i) * 4; d.data[k] = 127.5 + 255 * u * v * v * KX / S; d.data[k + 1] = 127.5 + 255 * v * u * u * KY / S; d.data[k + 2] = 0; d.data[k + 3] = 255; }
  x.putImageData(d, 0, 0); $('#pcflt').innerHTML = `<filter id="bombe" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${S}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
}
// fond d'écran : la Tour de nuit au bord du lac, tramée
let PCFOND; function pcFond() {
  if (PCFOND) return PCFOND; const W = 320, H = 190, c = mkCanvas(W, H), x = c.getContext('2d'), C = ['#0c1a26', '#12283a', '#1a3a4e', '#265264', '#37707c'].map(hx), d = x.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const l = j < 128 ? j / 128 : 1 - (j - 128) / 62 * .8, n = ecN(i / 34, j / 9) * .35, p = C[Math.max(0, Math.min(4, Math.round((l * .9 + n - .12) * 4 + tr(i & 3, j & 3) * .8)))], k = (j * W + i) * 4; d.data[k] = p[0]; d.data[k + 1] = p[1]; d.data[k + 2] = p[2]; d.data[k + 3] = 255; } x.putImageData(d, 0, 0);
  for (let i = 0; i < 60; i++) rc(x, ecH(i, 1) * W, ecH(i, 2) * 80, 1, 1, i % 4 ? '#4c7c8a' : '#cfe8e4'); for (let i = 0; i < W; i++) { const h = 10 + ecN(i / 22, 3) * 22; rc(x, i, 128 - h, 1, h, '#0f2430'); const a = 5 + ecN(i / 5, 8) * 10; rc(x, i, 129 - a, 1, a, '#0a1820'); }
  for (let j = 0; j < 112; j++) { const w = 13 + (j > 96 ? 6 : 0) + (j % 18 < 3 ? 3 : 0); rc(x, 226 - w, 16 + j, w * 2, 1, '#0a161e'); rc(x, 226 - w + 1, 16 + j, 3, 1, '#1e3d4a'); if (j % 18 > 7 && j % 18 < 13) for (const X of [-6, 3]) rc(x, 226 + X, 16 + j, 3, 1, '#7fe7d2'); } for (let i = 0; i < 3; i++) rc(x, 214 + i * 10, 10, 5, 8, '#0a161e');
  for (let j = 0; j < 50; j += 2) { const w = 10 - j / 8; rc(x, 226 - w + Math.sin(j) * 3, 132 + j, w * 2, 1, '#0d1f2a'); if (j % 6 === 0) rc(x, 222 + Math.sin(j * 2) * 5, 133 + j, 6, 1, '#4fa79c'); }
  for (let i = 0; i < 26; i++) { const X = ecH(i, 5) * W, Y = 92 + ecH(i, 6) * 80; rc(x, X - 1, Y, 3, 1, '#5c8a5a'); rc(x, X, Y - 1, 1, 3, '#5c8a5a'); rc(x, X, Y, 1, 1, '#eaffb8'); } return PCFOND = `url(${c.toDataURL()})`;
}
const PCAPP = { bete: ['Bestiaire', 'pcbete'], cas: ["La Luciole d'Or", 'jeton'], stat: ['Ma partie', 'pcstat'] };
openPC = function (sel) {
  if (PCO.on) return PCO.p; for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false; P.path = P.goal = null; closeWin(); PCO.on = 1; PCO.app = ''; PCO.q = ''; PCO.f = 0;
  const e = document.createElement('div'); e.id = 'pcos'; e.innerHTML = `<svg class="flt"><defs id="pcflt"></defs></svg><div class="moniteur"><div class="vitre"><div class="ecran" style="--fond:${pcFond()}"><div class="bureau"></div><div class="barre"><button type="button" data-pc="bureau">${ico('lamp')}Bureau</button><span class="pctitre"></span><b class="pcheure"></b><button type="button" data-pc="off" aria-label="Éteindre le PC">${ico('pcoff')}</button></div></div><i class="trame"></i><i class="reflet"></i></div><div class="menton"><span>AUBRUME 88</span><i></i><button type="button" data-pc="off" aria-label="Éteindre le PC"></button></div></div>`;
  document.body.append(e); document.body.classList.add('pcon'); pcBombe(); PCO.r = new ResizeObserver(pcBombe); PCO.r.observe(e.querySelector('.ecran'));
  e.addEventListener('click', ev => { const b = ev.target.closest('[data-pc]'); if (!b) return; const a = b.dataset.pc; if (a === 'off') return pcEteint(); sfx('menu.ogg', .3); pcVa(a === 'bureau' ? '' : a); });
  PCO.h = setInterval(() => { if (curMenu || msg || mode !== 'world') return pcEteint(1); const d = new Date(); $('#pcos .pcheure').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }, 300);
  PCO.p = new Promise(r => PCO.fin = r); tone(90, .5, 'sawtooth', .02, 160); setTimeout(() => tone(1200, .08, 'sine', .03), 350);
  if (sel) pcVa('bete', sel); else pcVa(''); return PCO.p;
};
function pcEteint(vite) {
  if (!PCO.on) return; caQuitte(); PCO.on = 0; clearInterval(PCO.h); PCO.r.disconnect(); const e = $('#pcos'), f = PCO.fin; e.classList.add('off'); tone(300, .22, 'sine', .03, 60); store(); updateHUD(true);
  setTimeout(() => { e.remove(); document.body.classList.remove('pcon'); f(); }, vite || SET.calme ? 0 : 240);
}
function pcVa(a, sel) {
  if (PCO.app === 'cas' && a !== 'cas') caQuitte(); PCO.app = a; const z = $('#pcos .bureau'); $('#pcos .pctitre').textContent = a ? PCAPP[a][0] : '';
  if (!a) { z.className = 'bureau'; z.innerHTML = `<div class="icones">${Object.entries(PCAPP).map(([k, [n, i]]) => `<button type="button" data-pc="${k}">${ico(i)}<span>${n}</span></button>`).join('')}</div>`; return; }
  z.className = 'bureau app ' + a; if (a === 'cas') return caMonte(z); if (a === 'stat') return pcStats(z); pcBete(z, sel);
}
// ---------- bestiaire
const PCF = ['Tous', 'Vus', 'Battus', 'Capturés'];
async function pcBete(z, sel) {
  const dex = save.dex || {}, ids = Object.keys(SP); PCO.sel = sel || PCO.sel || ids.find(i => dex[i]) || ids[0]; const n = l => ids.filter(i => (dex[i] || 0) >= l).length;
  z.innerHTML = `<div class="pbete"><div class="pbl"><div class="pbo"><input type="text" placeholder="Chercher un Écho" aria-label="Chercher un Écho" value="${esc(PCO.q)}">${PCF.map((t, i) => `<button type="button" data-f="${i}">${t}</button>`).join('')}</div><div class="pbg"></div><p>${n(1)} connus, ${n(3)} capturés, sur ${ids.length}</p></div><div class="pbf"></div></div>`;
  await Promise.all(Object.keys(dex).filter(i => SP[i]).map(loadMon)); if (PCO.app !== 'bete' || !z.isConnected) return;
  const g = z.querySelector('.pbg'), plie = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const liste = () => { const q = plie(PCO.q.trim()), l = ids.filter(i => (!PCO.f || (dex[i] || 0) >= PCO.f) && (!q || dex[i] && (plie(SP[i].name).includes(q) || SP[i].types.some(t => plie(TYPES[t][0]).includes(q))))); g.innerHTML = l.map(i => `<button type="button" data-id="${i}" class="${i === PCO.sel ? 'on' : ''} ${dex[i] === 3 ? 'pris' : ''}" aria-label="${dex[i] ? esc(SP[i].name) : 'Écho inconnu'}">${dex[i] ? `<img src="${icon(i)}" alt="">` : '<i></i>'}</button>`).join('') || '<p>Aucun Écho ne répond à ce nom.</p>'; z.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === PCO.f)); };
  const fiche = () => { const i = PCO.sel, s = SP[i], st = dex[i] || 0, f = z.querySelector('.pbf'); if (!st) { f.innerHTML = `<div class="pim vide"></div><h3>Écho inconnu</h3><p>Il rôde quelque part dans la tour. Croise-le et sa fiche se remplira.</p>`; return; }
    f.innerHTML = `<div class="pim"><img src="${icon(i)}" alt=""></div><h3>${esc(s.name)}</h3><div class="ptags">${s.types.map(t => ecPuce(t)).join('')}${rarTag(i)}<em>${['', 'Vu', 'Battu', 'Capturé'][st]}</em></div>${s.desc ? `<p>${esc(s.desc)}</p>` : ''}${['PV', 'Attaque', 'Défense', 'Vitesse'].map((n, k) => `<div class="pst"><span>${n}</span><i><em style="width:${Math.min(100, s.st[k] / 1.2)}%"></em></i><b>${s.st[k]}</b></div>`).join('')}<dl><dt>Faible contre</dt><dd>${weakTo(s.types).map(t => ecPuce(t)).join('') || 'rien'}</dd><dt>Résiste à</dt><dd>${resists(s.types).map(t => ecPuce(t)).join('') || 'rien'}</dd><dt>Fort contre</dt><dd>${goodVs(s.types).map(t => ecPuce(t)).join('') || 'rien'}</dd></dl>`; f.scrollTop = 0; };
  liste(); fiche(); g.querySelector('.on')?.scrollIntoView({ block: 'center' }); z.querySelector('input').oninput = e => { PCO.q = e.target.value; liste(); };
  z.firstElementChild.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f) { PCO.f = +b.dataset.f; liste(); } if (b.dataset.id) { PCO.sel = b.dataset.id; g.querySelector('.on')?.classList.remove('on'); b.classList.add('on'); fiche(); } sfx('menu.ogg', .2); };
}
// ---------- ma partie
function pcStats(z) {
  const c = cas(), d = Object.values(save.dex || {}), v = save.v || {}, L = [['Étage le plus haut', save.best || 0], ['Pièces', caP(save.coins || 0)], ["Échos dans l'équipe et la réserve", allMons().length], ['Échos connus', d.length], ['Échos capturés', d.filter(x => x === 3).length], ['Villes ouvertes', Object.keys(VILLES).filter(k => vOuv(k)).length + ' sur 5'], ['Parties de casino', caP(c.n)], ['Pièces misées', caP(c.m)], ['Plus gros gain', caP(c.max)], ['Bilan du casino', (c.net < 0 ? '−' : '+') + caP(Math.abs(c.net))]];
  z.innerHTML = `<div class="pstat"><h3>${esc(save.name)}</h3><dl>${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="pequ">${save.team.map(m => `<span><img src="${icon(m.id)}" alt="">${esc(nm(m))}<small>N.${m.lvl}</small></span>`).join('')}</div></div>`;
}
// clavier : tout reste dans le PC. Échap revient au bureau, puis éteint
addEventListener('keydown', e => {
  if (!PCO.on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); return PCO.app ? pcVa('') : pcEteint(); } if (e.target.tagName === 'INPUT') return;
  if (/^(Arrow|Page)/.test(e.key) && !e.target.closest?.('#pcos input')) { const l = [...document.querySelectorAll('#pcos .pbg [data-id]')]; if (PCO.app === 'bete' && l.length && e.key.startsWith('Arrow')) { e.preventDefault(); const i = l.findIndex(b => b.dataset.id === PCO.sel), co = getComputedStyle(l[0].parentNode).gridTemplateColumns.split(' ').length, b = l[i + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -co, ArrowDown: co })[e.key]]; if (b) { b.click(); b.scrollIntoView({ block: 'nearest' }); } } }
  if ((e.key === ' ' || e.key === 'Enter') && PCO.app === 'cas' && CAG[CA.g] && !e.ctrlKey && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) caLance(); }
}, true);

// ======================================================================
// LA BIBLIOTHÈQUE DE LA MAISON
// ======================================================================
const BIB = { sel: 'ferme' }, BIBI = { ferme: 'baie', pc: 'ordi', atelier: 'set', dojo: 'bouclier', reserve: 'box', garde: 'potion', lit: 'bed', serre: 't_plante', talisman: 'star', coffrefort: 'chest' };
PROJECTS.pc[1] = 'Le bestiaire, tes statistiques, et un casino où jouer tes pièces';
const BIBC = [['#4a1f1c', '#7c332a', '#a8503c'], ['#1c3a44', '#2c5c68', '#48838c'], ['#263a20', '#3f5c34', '#62814c'], ['#3a2850', '#5a4076', '#80629c'], ['#54391c', '#80592c', '#ac8044'], ['#20304e', '#344c78', '#5472a0'], ['#4c2038', '#763456', '#a0547a']];
const bibDos = {}; function bibLivre(i, w, h, fait) { const k = [i, w, h, fait].join(); return bibDos[k] ||= ecUrl(w, h, c => { const C = BIBC[i % 7]; ecPeint(c, 1, 1, w - 2, h - 2, (x, y) => ecArr(w - 2, h - 2, 2)(x, y) ? .95 - Math.abs(x - (w - 2) * .36) / (w - 2) * 1.2 + (ecH(x, y) - .5) * .12 - (fait ? 0 : .22) : null, ['#120c0c', ...C]); for (const y of [5, 8, h - 10, h - 7]) rc(c, 2, y, w - 4, 1, fait ? '#e0bd74' : '#00000066'); }); }
const bibMats = k => { const h = save.home ||= {}, p = k in PROJECTS; if (p) return h[k] ? [] : [['yellow-key', 'Clé de maison', h.cles || 0, 1]]; const [, , pf, mats, max] = UPGRADES[k]; if ((h[k] || 0) >= max) return []; return [['good_penny', 'Pièces', save.coins || 0, pf(h)], ...Object.entries(mats).map(([m, q]) => [null, ITEMS[m][0], save.bag[m] || 0, q]), ...(k === 'serre' ? [[null, 'La ferme', h.ferme ? 1 : 0, 1]] : [])]; };
projects = function () {
  const b = openWin('Bibliothèque', true, true); $('#win').dataset.mat = 'bois'; $('#win .wi').innerHTML = ico('quest'); const h = save.home ||= {};
  const livre = (k, i, w, H) => { const n = h[k] || 0, max = k in PROJECTS ? 1 : UPGRADES[k][4], prix = bibMats(k), ok = prix.length && prix.every(m => m[2] >= m[3]); return `<button type="button" data-l="${k}" class="${n ? 'fait' : ''} ${ok ? 'pret' : ''}" style="width:${w * 3}px;height:${H * 3}px;background-image:${bibLivre(i, w, H, n ? 1 : 0)}" title="${(PROJECTS[k] || UPGRADES[k])[0]}" aria-label="${(PROJECTS[k] || UPGRADES[k])[0]}">${ico(BIBI[k] || 'quest')}${max > 1 ? `<i>${n}/${max}</i>` : ''}</button>`; };
  const vieux = n => Array.from({ length: n }, (_, i) => `<s style="height:${(38 + ecH(i, n) * 16 | 0) * 3}px;width:${(5 + ecH(n, i) * 4 | 0) * 3}px;background:${BIBC[(i * 3 + n) % 7][0]}"></s>`).join('');
  b.innerHTML = `<div class="bib"><div class="meuble"><h4>Grands projets</h4><div class="rayon">${Object.keys(PROJECTS).map((k, i) => livre(k, i, 22, 56 - i % 2 * 5)).join('')}${vieux(3)}<span class="lampe">${ico('lamp')}</span></div><h4>Améliorations</h4><div class="rayon">${Object.keys(UPGRADES).map((k, i) => livre(k, i + 4, 18, 50 + i * 7 % 4 * 2)).join('')}${vieux(1)}</div></div><div class="pagel"></div></div>`;
  const page = t => { const k = BIB.sel, p = k in PROJECTS, [n, d] = p ? PROJECTS[k] : UPGRADES[k], lv = h[k] || 0, max = p ? 1 : UPGRADES[k][4], prix = bibMats(k), ok = prix.every(m => m[2] >= m[3]), fini = lv >= max;
    b.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x.dataset.l === k)); b.querySelector('.pagel').innerHTML = `<div class="grav">${ico(BIBI[k] || 'quest')}</div><h3>${n}</h3><p class="etat">${fini ? p ? 'Construit' : 'Terminé' : max > 1 ? `Niveau ${lv} sur ${max}` : p ? 'Grand projet' : 'Amélioration'}</p><p>${d}.</p>${fini ? '' : `<ul>${prix.map(([im, t, a, q]) => `<li class="${a >= q ? 'ok' : ''}"><span>${im ? `<img src="img/items/${im}.png" alt="">` : ico(a >= q ? 'ok' : 'todo')}${t}</span><b>${a >= q && t !== 'Pièces' ? q : a} / ${q}</b></li>`).join('')}</ul><button class="btnp" data-faire ${ok ? '' : 'disabled'}>${p ? 'Construire' : lv ? 'Agrandir encore' : 'Améliorer'}</button>`}<small>${t || (fini || ok ? '' : p ? 'Une clé de maison se gagne à chaque sauvegarde de la Tour, tous les dix étages.' : 'Les matériaux se trouvent dans les coffres de la Tour.')}</small>`; };
  page(); b.querySelector('.bib').onclick = e => { const l = e.target.closest('[data-l]'); if (l) { BIB.sel = l.dataset.l; sfx('menu.ogg', .3); return page(); } if (!e.target.closest('[data-faire]')) return;
    const k = BIB.sel, prix = bibMats(k); if (!prix.length || !prix.every(m => m[2] >= m[3])) return; if (k in PROJECTS) { h.cles--; h[k] = 1; if (k === 'ferme') refreshFarm(); } else { const [, , pf, mats] = UPGRADES[k]; save.coins -= pf(h); for (const [m, q] of Object.entries(mats)) save.bag[m] -= q; h[k] = (h[k] || 0) + 1; }
    sfx('tresor.ogg', .45); store(); updateHUD(true); BIB.dit = k === 'ferme' ? 'Elle est juste à côté de ta maison.' : k === 'pc' ? 'Il est allumé, contre le mur. Le casino est installé dessus.' : "C'est fait."; projects(); $('#win .pagel small').textContent = BIB.dit; };
};
addEventListener('keydown', e => { const z = ecWin('bib'); if (!z || PCO.on) return; const l = [...z.querySelectorAll('[data-l]')], i = l.findIndex(b => b.dataset.l === BIB.sel), k = keyOf(e), n = Object.keys(PROJECTS).length, j = { left: i - 1, right: i + 1, down: i < n ? n + i : i, up: i >= n ? Math.min(n - 1, i - n) : i }[k]; if (j !== undefined) { e.preventDefault(); e.stopImmediatePropagation(); l[j]?.click(); } else if ((k === 'a' || k === 'enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) z.querySelector('[data-faire]:not(:disabled)')?.click(); } }, true);

// Échos d'Aubrume : la grande carte et la minicarte. Le plan vient de carte-peinte.js ; ici, les repères, les noms, le zoom et la fenêtre.
// Noms : jamais deux l'un sur l'autre. Une épingle par lieu, les épingles trop proches se regroupent, le nom s'affiche dès qu'il a la place.

// ---------- icônes 10x10, en plus de celles du HUD
Object.assign(MAPIC, {
  chest: ['..........', '.kkkkkkkk.', 'kyyyyyyyyk', 'kbbbbbbbbk', 'kkkkppkkkk', 'kyyykkyyyk', 'kyyyyyyyyk', 'kbbbbbbbbk', 'kkkkkkkkkk', '..........'],
  quete: ['...kkkk...', '...kyyk...', '...kyyk...', '...kyyk...', '...kyyk...', '...kbbk...', '...kkkk...', '...kyyk...', '...kyyk...', '...kkkk...'],
  guilde: ['kkkkkkkkkk', 'krrrpprrrk', 'krrpppprrk', 'krppyypprk', 'krppyypprk', 'krrpppprrk', 'krrrpprrrk', '.krrrrrrk.', '..krrrrk..', '...kkkk...'],
  cafe: ['..k..k....', '...k..k...', '..k..k....', 'kkkkkkkk..', 'kpppppkkk.', 'kpppppk.k.', 'kppppdkkk.', 'kpppddk...', '.kkkkk....', 'kkkkkkkk..'],
  magasin: ['...kkkk...', '..k....k..', '.kkkkkkkk.', '.kllllllk.', '.klkllklk.', '.kllllllk.', '.kllyyllk.', '.kllyyllk.', '.kllllllk.', '.kkkkkkkk.'],
  soins: ['..........', '.kkk..kkk.', 'krrrkkrrrk', 'krprrrrrrk', 'krrrrrrrrk', '.krrrrrrk.', '..krrrrk..', '...krrk...', '....kk....', '..........'],
  velo: ['..........', '..kk...kk.', '...k...k..', '...kkkkk..', '..kk..kkk.', '.kkrkkrrkk', 'krkkrkkrkr', 'kr.rkkr.rk', '.krrk.krrk', '..kk...kk.'],
  maison: ['....kk....', '...krrk...', '..krrrrk..', '.krrrrrrk.', 'kkkkkkkkkk', '.kppppppk.', '.kpyppkkk.', '.kpyppkdk.', '.kppppkdk.', '.kkkkkkkk.'],
  phare: ['...kkkk...', '..kyyyyk..', '..kyppyk..', '..kkkkkk..', '...kppk...', '...krrk...', '..kppppk..', '..krrrrk..', '..kppppk..', '.kkkkkkkk.'],
  fontaine: ['....kk....', '..l.kk.l..', '.l.kllk.l.', '.l..kk..l.', '...kppk...', 'kkkkkkkkkk', 'kllllllllk', '.kppppppk.', '..kkkkkk..', '..........'],
  livre: ['..........', '.kkkkkkkk.', 'kpppkkpppk', 'kpkpkkpkpk', 'kpppkkpppk', 'kpkpkkpkpk', 'kpppkkpppk', 'kkkkkkkkkk', '..........', '..........'],
  arbre: ['...kkkk...', '..kggggk..', '.kgggGggk.', 'kggGgggggk', 'kggggggGgk', '.kgGggggk.', '..kkddkk..', '...kddk...', '...kddk...', '..kkkkkk..'],
  scene: ['kkkkkkkkkk', 'krvrvrvrvk', 'krvppppvrk', 'krpppppprk', 'krpkppkprk', 'krpppppprk', 'krpkkkkprk', 'kkkkkkkkkk', 'kbbbbbbbbk', 'kkkkkkkkkk'],
  bateau: ['....kk....', '....kpk...', '...kkppk..', '..kpkppk..', '.kppkpppk.', '.kkkkkkkk.', 'kkkkkkkkkk', '.kddddddk.', '..kkkkkk..', '..........'],
  sortie: ['..........', '....kk....', '....kykk..', 'kkkkkyyykk', 'kyyyyyyyyk', 'kyyyyyyyyk', 'kkkkkyyykk', '....kykk..', '....kk....', '..........'],
  barriere: ['..........', 'kk......kk', 'kbkkkkkkbk', 'kbprrpprbk', 'kbkkkkkkbk', 'kb......bk', 'kbkkkkkkbk', 'kbprrpprbk', 'kbkkkkkkbk', 'kk......kk'],
  lieu: ['...kkkk...', '..kvvvvk..', '.kvvppvvk.', '.kvppppvk.', '.kvvppvvk.', '..kvvvvk..', '..kvvvvk..', '...kvvk...', '....kk....', '..........'],
  ami: ['..........', '...kkkk...', '..kllllk..', '..kppppk..', '..kppppk..', '...kkkk...', '..kllllk..', '.kllllllk.', '.kllllllk.', '.kkkkkkkk.'],
  brume: ['..........', '..kkk.....', '.kpppkkk..', 'kppppppppk', 'kkkkkkkkkk', '..........', '...kkkkk..', 'kkkpppppk.', 'kppppppppk', 'kkkkkkkkkk'],
});
delete MAPICC.chest; Object.assign(PIXCOL, { g: '#5f9a64', G: '#8fc486' });
// chaque icône cernée de papier clair : elle se voit sur l'eau, la neige ou la lave
// la flèche des sorties, tournée dans les quatre sens : elle montre par où on part
{ const d = MAPIC.sortie, l = d.map(r => [...r].reverse().join('')), b = d.map((_, i) => d.map(r => r[i]).join('')); Object.assign(MAPIC, { sortie_right: d, sortie_left: l, sortie_down: b, sortie_up: [...b].reverse() }); }
const CMICO = {};
function cmIco(k, halo = '#fff6dc') {
  return CMICO[k + halo] ||= (() => { const b = mkCanvas(12, 12), x = b.getContext('2d'), s = mkCanvas(10, 10); drawGrid(s.getContext('2d'), MAPIC[k] || MAPIC.lieu, 0, 0); for (const [i, j] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(s, i, j); x.globalCompositeOperation = 'source-in'; x.fillStyle = halo; x.fillRect(0, 0, 12, 12); x.globalCompositeOperation = 'source-over'; x.drawImage(s, 1, 1); return b; })();
}
const cmPose = (x, k, X, Y, s, halo) => x.drawImage(cmIco(k, halo), Math.round(X - 6 * s), Math.round(Y - 6 * s), 12 * s, 12 * s);
{ const l = $('#mini .legend'); if (l) l.innerHTML = mapLegend(); }

// ---------- la légende, qui sert aussi de filtres : [catégorie, texte, icône]
const CMCAT = [['quete', 'Quête'], ['portail', 'Portail', 'portal'], ['coffre', 'Coffre', 'chest'], ['echo', 'Écho', 'echo'], ['passage', 'Passage', 'gate'], ['gardien', 'Gardien', 'boss'], ['guilde', 'Guilde'], ['cafe', 'Café'], ['magasin', 'Magasins'], ['soins', 'Soins'], ['velo', 'Vélo'], ['lieu', 'Autres lieux'], ['sortie', 'Sorties'], ['porte', 'Maisons ouvertes', 'door'], ['pnj', 'Habitants', 'npc'], ['ami', 'Joueurs'], ['noms', 'Noms', 'livre'], ['brume', 'Brume']];
const cmVoit = k => !(SET.carteOff || []).includes(k);

// ---------- les lieux d'une carte : où, quelle icône, quel nom
const CMGENRE = [[/^v_gate/, 'barriere'], [/guild|chantier/i, 'guilde'], [/cafe|café/i, 'cafe'], [/velo|vélo/i, 'velo'], [/fontaine|source/i, 'fontaine'], [/etal|galerie|epicerie|pain$|criee|boutique|taille|loge|serre|marchand/i, 'magasin'], [/soin|ysolde|infirm|refuge|auberge|repos|veillee/i, 'soins'], [/^home|maison$|^help$/i, 'maison'], [/phare/i, 'phare'], [/archiv|obs$|rune/i, 'livre'], [/souche|champignon|bolet/i, 'arbre'], [/scene|jeu|peche|voyante|arene/i, 'scene']];
const CMNOMS = { vb_fontaine: 'La fontaine', vb_lanterne: 'La Première Lanterne', tower: 'Tour de Brume', v_statue: 'La statue', bar: 'Comptoir', lit: 'Lit', garderobe: 'Garde-robe', pc: 'Réserve', altar: 'Autel' };
const CMPLUS = { v_valombre: [[23, 60, 'arbre', 'Parc des Murmures'], [106, 56, 'bateau', 'Canal des Dormeuses']], v_ondee: [[53, 76, 'bateau', 'Les quais']] };
const CMPARENT = { maison: 'lieu', phare: 'lieu', fontaine: 'lieu', livre: 'lieu', arbre: 'lieu', scene: 'lieu', bateau: 'lieu', barriere: 'sortie', sortie_up: 'sortie', sortie_down: 'sortie', sortie_left: 'sortie', sortie_right: 'sortie' };
const CMVERS = { tour: 'le pied de la Tour', route: 'la Route 1', donjon: 'la Tour' };
const cmNomCarte = id => CMVERS[id] || (cityOf(id) ? VILLES[cityOf(id)].nom : MAPS[id]?.name || '');
// une sortie part vers le bord qu'elle touche ; loin des bords, dans le sens où on arrive de l'autre côté
const cmCote = (m, c, dest) => { const t = f => c.every(f); return [dest[0], t(p => p[1] <= 1) ? 'up' : t(p => p[1] >= m.h - 2) ? 'down' : t(p => p[0] <= 1) ? 'left' : t(p => p[0] >= m.w - 2) ? 'right' : dest[3]]; };
function cmLieux(m) {
  const l = [], vus = new Set(), pose = (x, y, k, n, p) => l.push({ x, y, k, n, p, cat: CMPARENT[k] || k });
  for (const o of m.all || m.objs) {
    if (!o.act && !o.label) continue; if (/^vi_[a-z]+\d$/.test(o.act || '') && o.door) { l.push({ x: o.x + o.door[0] + .5, y: o.y + o.h - .6, k: 'door', cat: 'porte', mini: 1 }); continue; }
    const g = /^v_gate/.test(o.act || ''), n = g ? 'Barrière' : o.label || CMNOMS[o.act]; if (!n || vus.has(o.act + n)) continue; vus.add(o.act + n);
    const k = CMGENRE.find(([r]) => r.test(o.act || '') || r.test(n))?.[1] || 'lieu', gr = o.w >= 4 && o.h >= 4;
    pose(o.x + o.w / 2, o.y + (gr ? o.h * .42 : o.h / 2), k, n, g ? 5 : k === 'guilde' ? 9 : o.act === 'tower' ? 10 : /etal/.test(o.act || '') ? 2 : k === 'cafe' || k === 'soins' ? 8 : gr ? 7 : 3);
  }
  for (const [x, y, k, n] of CMPLUS[save.map] || []) pose(x, y, k, n, 4);
  // sorties : les bords qui mènent ailleurs
  const S = new Map(), voir = (x, y, id, d) => { if (!S.has(id)) S.set(id, []); const c = S.get(id); c.push([x, y]); if (DIRS[d]) c.d = d; };
  if (m.sorties) for (const s of m.sorties) for (const [x, y] of s.cases) voir(x, y, ...cmCote(m, s.cases, s.dest));
  else {
    const v = Object.entries(VSORTIES).filter(([, q]) => q[0] === save.map); for (const [k, [, x, y]] of v) for (const j of [0, 1]) voir(x, y + j, vId(k), x ? 'right' : 'left');
    for (const y of [0, m.h - 1]) for (let x = 0; x < m.w; x++) if (WALK.includes(m.rows[y][x]) && !v.some(([, q]) => q[1] === x && (q[2] === y || q[2] + 1 === y))) { let d = null; try { d = m.warp?.(x, y); } catch {} if (d) voir(x, y, d[0], y ? 'down' : 'up'); }
  }
  for (const [id, c] of S) { const n = cmNomCarte(id), g = l.find(q => q.k === 'barriere' && c.some(p => Math.abs(p[0] - q.x) < 5 && Math.abs(p[1] - q.y) < 6)); if (!n) continue; if (g) { g.n = `Vers ${n}, fermé`; continue; } pose(c.reduce((a, p) => a + p[0], 0) / c.length + .5, c.reduce((a, p) => a + p[1], 0) / c.length + .5, 'sortie_' + (c.d || 'right'), `Vers ${n}`, 6); }
  return l;
}
// ce qui bouge ou se vide : Échos, coffres, portail, gens. Dans les étages à brouillard, on ne voit que ce qui est proche
const CMMARQ = { chest: 'coffre', portal: 'portail', door: 'porte', echo: 'echo' };
function cmVivants() {
  const l = [], w = curW?.(), pres = o => !w?.fog || Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= w.fog, add = (cat, k, o, n, p = {}) => l.push({ x: (o.px ?? o.x * 16) / 16 + .5, y: (o.py ?? o.y * 16) / 16 + .5, cat, k, n, ...p });
  V.tout = 1; try {
    for (const n of npcs()) {
      if (n.dedans || n.x < 0) continue; const q = n.quete && n.quete(), foe = n.trainer && !save.flags?.[n.id];
      if (foe) add('passage', 'gate', n, n.name); else add('pnj', 'npc', n, n.name, { cit: n.cit && !q }); if (q) add('quete', 'quete', n, n.name);
    }
  } finally { V.tout = 0; }
  if (DG && save.map === 'donjon') {
    for (const c of DG.chests) if (pres(c)) add('coffre', 'chest', c, 'Coffre');
    for (const o of DG.mobs) if (!o.amb && pres(o)) { const k = mobIcon(o); add(k === 'boss' ? 'gardien' : k === 'gate' ? 'passage' : 'echo', k, { x: o.x, y: o.y }, SP[o.sp]?.name || 'Écho', { or: o.shiny }); }
    add('portail', 'portal', { x: DG.stairs[0], y: DG.stairs[1] }, 'Portail', { loin: 1 });
  } else if (save.map === 'halte') add('portail', 'portal', { x: HALTE_PORTAL[0], y: HALTE_PORTAL[1] }, 'Portail', { loin: 1 });
  if (INTRO.on) for (const m of INTRO.marks) if (!m.off) add(CMMARQ[m.k] || 'lieu', m.k, { x: m.x, y: m.y }, '', { but: m.goal });
  for (const o of Object.values(net.others)) if (o.map === netMap()) add('ami', 'ami', o, o.name);
  return l;
}

// ---------- ce qu'on a déjà parcouru dans l'étage : le reste est voilé, jamais caché
function cmVu(m) {
  if (save.map !== 'donjon' || !DG || INTRO.on) return null;
  if (!m.cmV || m.cmV.r !== m.rows) { const c = mkCanvas(m.w, m.h), x = c.getContext('2d'); x.fillStyle = '#d9d2bd'; x.fillRect(0, 0, m.w, m.h); m.cmV = { r: m.rows, a: new Uint8Array(m.w * m.h), c, x, k: '', n: 0 }; }
  const v = m.cmV, k = P.x + ',' + P.y; if (v.k === k) return v; v.k = k; v.n++;
  for (let j = -7; j <= 7; j++) for (let i = -10; i <= 10; i++) { const x = P.x + i, y = P.y + j, d = Math.hypot(i / 10.5, j / 7.5); if (d > 1 || x < 0 || y < 0 || x >= m.w || y >= m.h) continue; const a = Math.round(Math.min(1, (1 - d) * 3.2) * 255), q = y * m.w + x; if (a > v.a[q]) { v.a[q] = a; v.x.clearRect(x, y, 1, 1); v.x.globalAlpha = 1 - a / 255; v.x.fillRect(x, y, 1, 1); v.x.globalAlpha = 1; } }
  return v;
}

// ---------- la fenêtre. cx, cy : la case au centre de la vue ; z : pixels par case ; zt : zoom visé
const CM = { z: 0, zt: 0, cx: 0, cy: 0, but: null, anc: null, hits: [], pos: [], cle: '', id: 0 }, CMARGE = 1.5;
openBigMap = function () {
  const m = map(), b = openWin('Carte : ' + (save.map === 'donjon' && DG ? `étage ${DG.fl}, ${THEMES[DG.fl].name}` : m.name), true, true);
  $('#win').dataset.mat = 'parchemin'; $('#win .wi').innerHTML = ico('map'); // le titre change avec la langue, pas la matière
  b.innerHTML = `<div class="cm"><div class="cmc"><canvas class="bigmap"></canvas>
    <div class="cmz"><button class="btn" data-z="1" type="button" title="Zoomer" aria-label="Zoomer">+</button><button class="btn" data-z="-1" type="button" title="Dézoomer" aria-label="Dézoomer">-</button></div></div>
    <div class="cml"><h3>Légende</h3><div class="cmf"></div><button class="btn" data-a="moi" type="button">Centrer sur moi</button><button class="btn" data-a="tout" type="button">Tout voir</button><p class="hint">Molette pour zoomer, glisse pour déplacer. Clique une ligne pour la cacher.</p></div></div>`;
  const c = b.querySelector('canvas'), id = ++CM.id; Object.assign(CM, { c, m, map: save.map, lieux: cmLieux(m), but: null, anc: null, sur: null, cle: '', acc: 0, lt: 0, zt: 0, touches: null });
  cmTaille(); CM.z = CM.zt = CM.niv[0]; CM.cx = P.x + .5; CM.cy = P.y + .5; cmBorne(); cmLegende(b);
  const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  b.querySelectorAll('[data-z]').forEach(x => x.onclick = () => { x.blur(); cmPas(+x.dataset.z); });
  b.querySelector('[data-a=moi]').onclick = e => { e.target.blur(); cmMoi(); }; b.querySelector('[data-a=tout]').onclick = e => { e.target.blur(); cmZoom(CM.niv[0], c.width / 2, c.height / 2); };
  c.onwheel = e => { e.preventDefault(); const d = e.deltaMode ? e.deltaY * 40 : e.deltaY; if (d * CM.acc < 0) CM.acc = 0; CM.acc += d; if (Math.abs(CM.acc) < 40) return; cmPas(CM.acc < 0 ? 1 : -1, ...pt(e)); CM.acc = 0; };
  let g = null;
  c.onpointerdown = e => { if (e.button) return; const [x, y] = pt(e); g = { x, y, dx: 0, dy: 0, b: 0 }; c.setPointerCapture(e.pointerId); e.stopPropagation(); };
  c.onpointermove = e => { const [x, y] = pt(e); if (!g) { CM.sur = [x, y]; return; } if (!g.b) { if (Math.hypot(x - g.x, y - g.y) < 5 * CM.u) return; g.b = 1; CM.but = CM.anc = CM.sur = null; c.style.cursor = 'var(--c-tient)'; } CM.cx -= (x - g.x) / CM.z; CM.cy -= (y - g.y) / CM.z; g.x = x; g.y = y; cmBorne(); };
  c.onpointerup = e => { const [x, y] = pt(e), h = g && !g.b && cmSous(x, y); g = null; c.style.cursor = ''; if (h?.gr) cmPas(1, x, y); }; c.onpointercancel = () => g = null; c.onpointerleave = () => CM.sur = null;
  c.ondblclick = e => { const [x, y] = pt(e); if (cmSous(x, y)?.gr) return; if (CM.zt >= CM.niv.at(-1)) cmZoom(CM.niv[0], x, y); else cmPas(1, x, y); };
  const f = t => {
    if (CM.id !== id || !c.isConnected || $('#win').classList.contains('hidden')) return; requestAnimationFrame(f); if (save.map !== CM.map) return;
    const vif = CM.z !== CM.zt || CM.but || CM.touches || g?.b; if (!vif && t - CM.lt < (GFX.key === 'low' ? 60 : 30)) return; const dt = Math.max(1, Math.min(60, t - CM.lt)); CM.lt = t; cmBouge(dt); cmDessine(t);
  };
  cmDessine(performance.now()); requestAnimationFrame(f);
};
// la partie utile d'un étage : les salles et un peu de bois autour, pas tout le blanc de la feuille
function cmCadre(m) {
  if (m.cmB?.r === m.rows) return m.cmB; let a = m.w, b = m.h, c = 0, d = 0; m.rows.forEach((l, y) => { for (let x = 0; x < m.w; x++) if (l[x] !== 'T' && l[x] !== 'H') { a = Math.min(a, x); c = Math.max(c, x + 1); b = Math.min(b, y); d = Math.max(d, y + 1); } });
  const g = m.inside ? 1 : 3; return m.cmB = { r: m.rows, x0: Math.max(0, a - g), y0: Math.max(0, b - g), x1: Math.min(m.w, c + g), y1: Math.min(m.h, d + g) };
}
// taille de la toile et crans de zoom : le lieu entier, puis des agrandissements entiers pour garder des pixels nets
function cmTaille() {
  const c = CM.c, r = c.parentElement, d = (devicePixelRatio || 1) * (HT.z || 1), w = Math.max(200, Math.round(r.clientWidth * d)), h = Math.max(160, Math.round(r.clientHeight * d)); if (c.width === w && c.height === h && CM.zt) return; c.width = w; c.height = h;
  const m = CM.m, S = cmPlan(m).S, q = CM.bb = cmCadre(m), tot = Math.min(w / (q.x1 - q.x0 + 1), h / (q.y1 - q.y0 + 1)); CM.u = Math.max(1, Math.round(d)); CM.ui = Math.max(2, Math.round(2 * d), Math.round(h / 440));
  const fit = tot < S ? tot : tot / S > 1.5 && tot / S < 2 ? S * 1.5 : Math.floor(tot / S) * S, max = Math.max(fit, 48 * CM.u); CM.niv = [fit]; for (let k = 1; k * S <= max; k++) if (k * S > fit * 1.22) CM.niv.push(k * S); if (CM.niv.length < 2) CM.niv.push(Math.ceil(fit / S + 1) * S);
  if (CM.zt) { CM.z = CM.zt = CM.niv.reduce((a, b) => Math.abs(b - CM.zt) < Math.abs(a - CM.zt) ? b : a); CM.anc = null; cmBorne(); } CM.cle = '';
}
function cmBorne() { const { c, bb: b, z } = CM, un = (v, a, n, L) => { const t = L / 2 / z; return (n - a + 2 * CMARGE) * z <= L ? (a + n) / 2 : Math.max(a + t - CMARGE, Math.min(n + CMARGE - t, v)); }; CM.cx = un(CM.cx, b.x0, b.x1, c.width); CM.cy = un(CM.cy, b.y0, b.y1, c.height); }
const cmEcran = (x, y) => [CM.c.width / 2 + (x - CM.cx) * CM.z, CM.c.height / 2 + (y - CM.cy) * CM.z];
function cmZoom(z, sx, sy) { if (z === CM.zt) return; CM.but = null; CM.zt = z; CM.anc = [sx, sy, CM.cx + (sx - CM.c.width / 2) / CM.z, CM.cy + (sy - CM.c.height / 2) / CM.z]; }
function cmPas(d, sx, sy) {
  const i = Math.max(0, Math.min(CM.niv.length - 1, CM.niv.indexOf(CM.zt) + d));
  if (sx == null) { [sx, sy] = cmEcran(P.x + .5, P.y + .5); if (sx < 0 || sy < 0 || sx > CM.c.width || sy > CM.c.height) { sx = CM.c.width / 2; sy = CM.c.height / 2; } } cmZoom(CM.niv[i], sx, sy);
}
function cmMoi() { CM.anc = null; if (CM.zt <= CM.niv[0]) CM.zt = CM.niv[1]; CM.but = [P.x + .5, P.y + .5]; }
function cmBouge(dt) {
  cmTaille(); const k = SET.calme ? 1 : 1 - Math.exp(-dt / 75);
  if (CM.z !== CM.zt) { CM.z *= Math.pow(CM.zt / CM.z, k); if (Math.abs(CM.z / CM.zt - 1) < .004) CM.z = CM.zt; if (CM.anc) { const [sx, sy, mx, my] = CM.anc; CM.cx = mx - (sx - CM.c.width / 2) / CM.z; CM.cy = my - (sy - CM.c.height / 2) / CM.z; } cmBorne(); }
  const t = CM.touches || {}, vx = (t.right || 0) - (t.left || 0), vy = (t.down || 0) - (t.up || 0); if (vx || vy) { CM.but = CM.anc = null; CM.cx += vx * dt * .7 * CM.u / CM.z; CM.cy += vy * dt * .7 * CM.u / CM.z; cmBorne(); }
  if (CM.but) { const a = CM.cx, b = CM.cy; CM.cx += (CM.but[0] - a) * k; CM.cy += (CM.but[1] - b) * k; cmBorne(); if (Math.hypot(CM.cx - a, CM.cy - b) * CM.z < .4 && CM.z === CM.zt) { [CM.cx, CM.cy] = CM.but; CM.but = null; cmBorne(); } }
}
// clavier : + et - pour zoomer, flèches pour se déplacer, 0 pour tout voir, la touche de la carte pour fermer
{
  const ouvert = () => CM.c?.isConnected && CM.c.offsetParent, FL = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }, sens = e => FL[e.key] || (['up', 'down', 'left', 'right'].includes(keyOf(e)) ? keyOf(e) : 0);
  addEventListener('keydown', e => {
    if (!ouvert() || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const d = sens(e);
    if (d) (CM.touches ||= {})[d] = 1; else if (e.key === '+' || e.key === '=') cmPas(1); else if (e.key === '-') cmPas(-1); else if (e.key === '0') cmZoom(CM.niv[0], CM.c.width / 2, CM.c.height / 2); else if (keyOf(e) === 'w_map') { if (!e.repeat) closeWin(); } else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  addEventListener('keyup', e => { if (!CM.touches) return; delete CM.touches[sens(e)]; if (!Object.keys(CM.touches).length) CM.touches = null; }, true); addEventListener('blur', () => CM.touches = null);
}
function cmLegende(b) {
  const n = {}; for (const l of [...CM.lieux, ...cmVivants()]) n[l.cat] = (n[l.cat] || 0) + 1; n.noms = CM.lieux.some(l => l.n) ? -1 : 0; n.brume = cmVu(CM.m) ? -1 : 0;
  const h = b.querySelector('.cmf'); h.innerHTML = `<div class="cmm"><i></i>Toi</div>` + CMCAT.filter(([k]) => n[k]).map(([k, t, i]) => `<button type="button" data-k="${k}" aria-pressed="${cmVoit(k)}">${pixSvg(MAPIC[i || k])}<span>${t}</span>${n[k] > 0 ? `<b>${n[k]}</b>` : ''}</button>`).join('');
  h.querySelectorAll('button').forEach(x => x.onclick = () => { const k = x.dataset.k, o = new Set(SET.carteOff || []); if (!o.delete(k)) o.add(k); SET.carteOff = [...o]; applySettings(); x.setAttribute('aria-pressed', !o.has(k)); x.blur(); CM.cle = ''; });
}

// ---------- la place de chaque nom, calculée une fois par cran de zoom : rien ne bouge quand on glisse la carte
const cmPolice = () => pxT(8 * CM.ui);
function cmRange(x) {
  const z = CM.zt, u = CM.ui, cle = [z, CM.c.width, CM.c.height, SET.carteOff, CM.map, P.x, P.y].join('|'); if (CM.cle === cle) return; CM.cle = cle;
  const fs = cmPolice(), e = 8 * u, pos = [], pr = [], W = CM.c.width, H = CM.c.height, b = CM.bb, bd = 12 * CM.u, gx = ((b.x0 + b.x1) * z - W) / 2, gy = ((b.y0 + b.y1) * z - H) / 2, x0 = Math.min((b.x0 - CMARGE) * z, gx) + bd, x1 = (b.x0 + b.x1) * z - x0, y0 = Math.min((b.y0 - CMARGE) * z, gy) + bd, y1 = (b.y0 + b.y1) * z - y0;
  x.font = `${fs}px ${FONT}`; const choc = (a, b, g) => a[0] - g < b[2] && a[2] + g > b[0] && a[1] - g < b[3] && a[3] + g > b[1];
  for (const l of CM.lieux.filter(l => !l.mini && cmVoit(l.cat)).sort((a, b) => b.p - a.p)) { // épingles, regroupées si elles se touchent
    const X = Math.max(x0 + e, Math.min(x1 - e, l.x * z)), Y = Math.max(y0 + e, Math.min(y1 - e, l.y * z)), g = pos.find(q => Math.abs(q.X - X) < e * 2.1 && Math.abs(q.Y - Y) < e * 2.1); if (g) { g.l.push(l); continue; } pos.push({ X, Y, l: [l] });
  }
  for (const q of pos) pr.push(q.b = [q.X - e, q.Y - e, q.X + e, q.Y + e]);
  // le coin des boutons et celui de la rose des vents restent libres quand tout le lieu est affiché
  if (DG && save.map === 'donjon') for (const o of [...DG.chests, ...DG.mobs.filter(o => !o.amb), { x: DG.stairs[0], y: DG.stairs[1] }]) pr.push([(o.x + .5) * z - 5 * u, (o.y + .5) * z - 5 * u, (o.x + .5) * z + 5 * u, (o.y + .5) * z + 5 * u]);
  if (CM.map === save.map) pr.push([(P.x + .5) * z - 6 * u, (P.y + .5) * z - 12 * u, (P.x + .5) * z + 6 * u, (P.y + .5) * z + 4 * u]); // le joueur ne cache pas un nom
  if (z === CM.niv[0]) pr.push([gx, gy + H - 116 * CM.u, gx + 66 * CM.u, gy + H], [gx + W - 48 * u, gy, gx + W, gy + 56 * u]);
  if (cmVoit('noms')) for (const q of pos) { // noms : à droite, à gauche, dessous, dessus, puis en biais
    const l = q.l[0], n = q.l.length > 1 ? `${l.n} +${q.l.length - 1}` : l.n, w = Math.ceil(x.measureText(n).width) + 6 * u, h = fs + 4 * u, d = e + u;
    for (const [a, b] of [[d, -h / 2], [-d - w, -h / 2], [-w / 2, d], [-w / 2, -d - h], [-e, d], [e - w, d], [-e, -d - h], [e - w, -d - h]]) { const r = [q.X + a, q.Y + b, q.X + a + w, q.Y + b + h]; if (r[0] < x0 || r[2] > x1 || r[1] < y0 || r[3] > y1 || pr.some(p => p !== q.b && choc(r, p, u))) continue; q.r = [a, b, w, h]; q.n = n; pr.push(r); break; }
  }
  CM.pos = pos;
}
function cmPlaque(x, X, Y, w, h, n, v, fonce) {
  X = Math.round(X); Y = Math.round(Y); w = Math.round(w); h = Math.round(h); const R = (a, b, c, d, f) => { x.fillStyle = f; x.fillRect(a, b, c, d); }, k = fonce ? '#0d1b22' : '#3a2a1e';
  R(X + v, Y, w - 2 * v, h, k); R(X, Y + v, w, h - 2 * v, k); R(X + v, Y + v, w - 2 * v, h - 2 * v, fonce ? '#17303a' : '#f1e6c8'); R(X + v, Y + h - 2 * v, w - 2 * v, v, fonce ? '#2d5560' : '#d3bd8c'); x.fillStyle = fonce ? '#efe4c8' : '#2a2018'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, X + Math.round(w / 2), Y + Math.round(h / 2));
}
const cmSous = (x, y) => CM.hits.findLast(h => Math.abs(x - h.X) < h.r && Math.abs(y - h.Y) < h.r);

// ---------- la brume : au bord de la feuille et sur ce qu'on n'a pas parcouru. Gros pixels, quelques tons
function cmBrume(x, t, W, H) {
  const F = 5 * CM.u, w = Math.ceil(W / F), h = Math.ceil(H / F), m = CM.m, v = cmVoit('brume') ? cmVu(m) : null; let o = CM.br; if (!o || o.w !== w || o.h !== h) { const c = mkCanvas(w, h); o = CM.br = { w, h, c, x: c.getContext('2d'), im: new ImageData(w, h), k: '' }; }
  const s = SET.calme || GFX.key === 'low' ? 0 : Math.floor(t / 210) / 2, k = [CM.cx.toFixed(2), CM.cy.toFixed(2), CM.z.toFixed(2), v?.n, s].join();
  if (o.k !== k) {
    o.k = k; const p = o.im.data, a0 = Math.round(CM.cx * CM.z / F - w / 2), b0 = Math.round(CM.cy * CM.z / F - h / 2), q = F / CM.z, A = v?.a, mw = m.w;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const e = Math.min(i, j * 1.2, w - 1 - i, (h - 1 - j) * 1.2) / 15, n = e < 1 || v ? nAt(N32, a0 + i + s | 0, b0 + j) * .55 + nAt(N16, a0 + i - s * .6 | 0, b0 + j + 40) * .3 + nAt(N8, a0 + i, b0 + j) * .15 : 0; let d = e < 1 ? (1 - e) * .42 + (n - .5) * 1.1 * (1 - e) : 0;
      if (v) { const fx = (a0 + i + .5) * q, fy = (b0 + j + .5) * q; let z = 0; if (fx > 0 && fy > 0 && fx < mw && fy < m.h) { const gx = Math.max(0, fx - .5), gy = Math.max(0, fy - .5), X = gx | 0, Y = gy | 0, a = gx - X, b = gy - Y, I = Y * mw + X; z = (A[I] * (1 - a) + (A[I + 1] || 0) * a) * (1 - b) + ((A[I + mw] || 0) * (1 - a) + (A[I + mw + 1] || 0) * a) * b; } const f = 1 - z / 255; if (f > 0) d = Math.max(d, f * (.4 + (n - .5) * .6)); }
      const l = (j * w + i) * 4, g = Math.max(0, Math.min(4, Math.round(d * 5))); p[l] = 226 + g * 4; p[l + 1] = 222 + g * 4; p[l + 2] = 208 + g * 4; p[l + 3] = g * 46;
    }
    o.x.putImageData(o.im, 0, 0);
  }
  x.imageSmoothingEnabled = false; x.drawImage(o.c, 0, 0, w * F, h * F);
}
// rose des vents, à l'encre
function cmRose(x, X, Y, u) {
  const R = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(X + a * u, Y + b * u, w * u, h * u); };
  for (let d = 2; d < 13; d++) { const w = Math.max(1, Math.round(d < 4 ? d : (13 - d) * .42)); for (const s of [-1, 1]) { const q = s > 0 ? d : -d - 1; R(-w, q, w, 1, '#3a2a1e'); R(0, q, w, 1, s > 0 ? '#9a7a50' : '#b8473a'); R(q, -w, 1, w, '#9a7a50'); R(q, 0, 1, w, '#3a2a1e'); } }
  R(-2, -2, 4, 4, '#3a2a1e'); R(-1, -1, 2, 2, '#f1e6c8'); x.font = `${8 * u}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#3a2a1e'; x.fillText('N', X, Y - 15 * u);
}
// pointe de flèche en pixels, sur huit directions
function cmFleche(x, X, Y, r, u, col) { x.save(); x.translate(X, Y); x.rotate(Math.round(r / (Math.PI / 4)) * Math.PI / 4); const d = 9 * u; x.fillStyle = '#0d1b22'; for (let i = 0; i < 6; i++) x.fillRect(d + (i - 1) * u, (i - 6) * u, u, (12 - 2 * i) * u); x.fillStyle = col; for (let i = 0; i < 4; i++) x.fillRect(d + i * u, (i - 4) * u, u, (8 - 2 * i) * u); x.restore(); }
function cmLuciole(x, X, Y, u, t) { const k = SET.calme ? .5 : .5 + .5 * Math.sin(t / 280); x.fillStyle = '#7fe7d2'; for (const [r, a] of [[10, .16], [8, .22], [6, .34]]) { x.globalAlpha = a + k * .12; const q = r * u, p = Math.round(q * .6); x.fillRect(X - q, Y - p, 2 * q, 2 * p); x.fillRect(X - p, Y - q, 2 * p, 2 * q); } x.globalAlpha = 1; }
const CMPIED = { soins: '#e0776a', cafe: '#c08a54', magasin: '#6fb9a6', guilde: '#c4503f', velo: '#7a94b8', sortie: '#d9b04a', barriere: '#b07a48' }, CMRANG = { pnj: 0, porte: 0, lieu: 0, echo: 1, coffre: 2, passage: 3, gardien: 4, portail: 5, ami: 6, quete: 7 };

function cmDessine(t) {
  const { c, m, z } = CM, x = c.getContext('2d'), W = c.width, H = c.height, p = cmPlan(m), u = CM.ui, v1 = Math.max(1, Math.round(u / 2)), [ox, oy] = cmEcran(0, 0).map(Math.round), net_ = z === CM.zt && Number.isInteger(z / p.S), bl = t % 900 < 450;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  const ks = Math.max(CM.u, Math.round(z / p.S)); x.imageSmoothingEnabled = false; x.fillStyle = x.createPattern(cmPapier(p.pap), 'repeat'); x.setTransform(ks, 0, 0, ks, ox, oy); x.fillRect(-ox / ks, -oy / ks, W / ks + 1, H / ks + 1); x.setTransform(1, 0, 0, 1, 0, 0);
  x.imageSmoothingEnabled = !net_; x.imageSmoothingQuality = 'high'; if (!m.inside && save.map !== 'donjon') { const a = cmAutour(m, CM.lieux.filter(l => l.cat === 'sortie')); x.drawImage(a.c, Math.round(ox - a.g * z), Math.round(oy - a.g * z), Math.round((m.w + 2 * a.g) * z), Math.round((m.h + 2 * a.g) * z)); } x.drawImage(p.c, ox, oy, Math.round(m.w * z), Math.round(m.h * z)); cmBrume(x, t, W, H);
  // double filet et rose des vents, tracés sur la feuille
  const f = 5 * CM.u; x.fillStyle = 'rgba(58,42,30,.6)'; for (const [a, b] of [[f, 2 * CM.u], [f + 4 * CM.u, CM.u]]) { x.fillRect(a, a, W - 2 * a, b); x.fillRect(a, H - a - b, W - 2 * a, b); x.fillRect(a, a + b, b, H - 2 * a - 2 * b); x.fillRect(W - a - b, a + b, b, H - 2 * a - 2 * b); }
  cmRose(x, W - 20 * u - f, 30 * u + f, u);
  x.imageSmoothingEnabled = false; cmRange(x); CM.hits = []; const mg = 12 * u + f, dans = (X, Y, g = 0) => X > -g && Y > -g && X < W + g && Y < H + g, s1 = Math.max(1, u - 1), bord = (X, Y) => { const a = Math.round(Math.max(mg, Math.min(W - mg, X))), b = Math.round(Math.max(mg, Math.min(H - mg, Y))); return [a < 76 * CM.u && b > H - 124 * CM.u && (a !== Math.round(X) || b !== Math.round(Y)) ? 76 * CM.u : a, b]; }; // jamais sous les boutons de zoom
  for (const l of CM.lieux) if (l.mini && cmVoit('porte')) { const [X, Y] = cmEcran(l.x, l.y); if (dans(X, Y, 20)) cmPose(x, 'door', X, Y, s1); }
  // gens, Échos, coffres : les plus importants au-dessus
  const haut = [];
  for (const v of cmVivants().filter(v => cmVoit(v.cat)).sort((a, b) => CMRANG[a.cat] - CMRANG[b.cat])) {
    const [X, Y] = cmEcran(v.x, v.y); if (v.cat === 'quete' || v.loin || v.but) { haut.push([v, X, Y]); continue; } if (!dans(X, Y, 30)) continue;
    if (v.cit && z < 14 * CM.u) { const a = Math.round(X) - u, b = Math.round(Y) - u; x.fillStyle = '#3a2a1e'; x.fillRect(a - v1, b, 2 * u + 2 * v1, 2 * u); x.fillRect(a, b - v1, 2 * u, 2 * u + 2 * v1); x.fillStyle = '#ffe2a8'; x.fillRect(a, b, 2 * u, 2 * u); CM.hits.push({ X, Y, r: 3 * u, n: v.n }); continue; }
    cmPose(x, v.k, X, Y, v.cat === 'gardien' ? u + 1 : v.cit && z < 24 * CM.u ? s1 : u, v.or && bl ? '#ffd75a' : undefined); CM.hits.push({ X, Y, r: 6 * u, n: v.n });
  }
  // lieux : le nom d'abord, l'épingle par-dessus
  const al = z === CM.zt ? 1 : Math.max(0, 1 - Math.abs(Math.log(z / CM.zt)) * 4), e = 8 * u, po = `${cmPolice()}px ${FONT}`; x.font = po;
  const vus = CM.pos.map(q => [q, Math.round(ox + q.X * z / CM.zt), Math.round(oy + q.Y * z / CM.zt)]).filter(([, X, Y]) => dans(X, Y, 420 * CM.u));
  if (al > 0) { x.globalAlpha = al * .92; for (const [q, X, Y] of vus) if (q.r) cmPlaque(x, X + q.r[0], Y + q.r[1], q.r[2], q.r[3], q.n, v1); x.globalAlpha = 1; }
  for (const [q, X, Y] of vus) {
    const k = q.l[0].k, R = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(X + a * u, Y + b * u, w * u, h * u); }; R(-7, -8, 14, 16, '#3a2a1e'); R(-8, -7, 16, 14, '#3a2a1e'); R(-7, -7, 14, 14, '#fbf3dd'); R(-7, 5, 14, 2, CMPIED[k] || CMPIED[q.l[0].cat] || '#b9a3d8'); x.drawImage(cmIco(k), 1, 1, 10, 10, X - 5 * u, Y - 6 * u, 10 * u, 10 * u);
    if (q.l.length > 1) { const a = X + 4 * u, b = Y - 11 * u, n = q.l.length; x.font = `${8 * Math.max(1, Math.floor(u * .9))}px ${FONT}`; x.fillStyle = '#0d1b22'; x.fillRect(a, b, 8 * u, 8 * u); x.fillStyle = '#7fe7d2'; x.fillRect(a + v1, b + v1, 8 * u - 2 * v1, 8 * u - 2 * v1); x.fillStyle = '#0d1b22'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, a + 4 * u, b + 4 * u); x.font = po; }
    CM.hits.push({ X, Y, r: e, gr: q.l.length > 1, n: q.r && q.l.length < 2 ? '' : q.l.map(l => l.n) });
  }
  // portail, quêtes et buts : toujours visibles, collés au bord s'ils sont hors champ
  for (const [v, X0, Y0] of haut) {
    const [X, Y] = bord(X0, Y0), hors = Math.abs(X - X0) > 1 || Math.abs(Y - Y0) > 1, q = v.cat === 'quete', dy = q && !hors ? -10 * u - Math.round(Math.abs(Math.sin(t / 260)) * 3) * v1 : 0;
    if (v.cat === 'portail' || v.but) { x.globalAlpha = .3 + (SET.calme ? 0 : .15 * Math.sin(t / 300)); x.fillStyle = v.but ? '#7fe7d2' : '#b48cff'; for (const [w, h] of [[10, 6], [6, 10], [9, 9]]) x.fillRect(X - w * u, Y - h * u, 2 * w * u, 2 * h * u); x.globalAlpha = 1; }
    cmPose(x, v.k, X, Y + dy, u, q ? '#7a3b12' : undefined); if (hors) cmFleche(x, X, Y, Math.atan2(Y0 - Y, X0 - X), v1, q ? '#ffd75e' : '#b48cff'); CM.hits.push({ X, Y: Y + dy, r: 8 * u, n: v.n });
  }
  // l'allié du donjon à deux et ses signaux
  const a = CO.s && coVoit(); if (a) { const [X, Y] = cmEcran(a.px / 16 + .5, a.py / 16 + .5); x.strokeStyle = coAmi().terre ? '#f0998a' : '#7fe7d2'; x.lineWidth = u; x.strokeRect(Math.round(X - 8 * u), Math.round(Y - 8 * u), 16 * u, 16 * u); } if (CO.s) for (const q of CO.pings) if ((performance.now() - q.t) % 600 < 350) cmPose(x, 'quete', ...cmEcran(q.x + .5, q.y + .5), u, '#7fe7d2');
  // toi : une luciole, ton visage, et le sens de ta marche
  const [X0, Y0] = cmEcran(P.x + (P.tx - P.x) * P.prog / 16 + .5, P.y + (P.ty - P.y) * P.prog / 16 + .5), [X, Y] = bord(X0, Y0);
  cmLuciole(x, X, Y, u, t); if (Math.abs(X - X0) > 1 || Math.abs(Y - Y0) > 1) cmFleche(x, X, Y, Math.atan2(Y0 - Y, X0 - X), u, '#7fe7d2'); else { const d = DIRS[P.dir]; cmFleche(x, X, Y, Math.atan2(d[1], d[0]), v1, '#e9fff8'); }
  const pe = z < 14 * CM.u || Math.abs(X - X0) > 1 || Math.abs(Y - Y0) > 1 ? v1 : Math.max(u, Math.min(2 * u, Math.round(z / 16))); drawChar(x, cosMoi(), P.dir, 1, X - 8 * pe, Y - 22 * pe, pe);
  // bulle : le nom de ce qu'on survole, ou la liste d'un groupe
  if (CM.sur) { const h = cmSous(...CM.sur), l = h && [].concat(h.n || []).filter(Boolean); c.style.cursor = h?.gr ? 'var(--c-loupe)' : ''; if (l?.length) { const w = Math.max(...l.map(n => x.measureText(n).width)) + 8 * u, hh = cmPolice() + 5 * u, a = Math.max(f, Math.min(W - w - f, h.X - w / 2)); let b = h.Y - h.r - hh * l.length - 2 * u; if (b < f) b = h.Y + h.r + 2 * u; b = Math.max(f, Math.min(H - f - hh * l.length, b)); l.forEach((n, i) => cmPlaque(x, a, b + i * (hh - v1), w, hh, n, v1, 1)); } }
}

// ---------- la minicarte : le même plan en petit, fondu dans la brume, toi en flèche de luciole
const CMI = { g: new WeakMap() };
drawMini = function (force) {
  if (!save?.team.length || (!force && tick % (GFX.fps > 30 ? 2 : 4))) return; const c = $('#mini canvas'), x = c.getContext('2d'), m = map(), W = c.width, H = c.height; if (!m?.w) return; const p = cmPlan(m);
  const k = Math.max(1, Math.min(3, Math.round(Math.min(W / m.w, H / m.h) / 4))), S = MINI.s = 4 * k; let pl = CMI.g.get(p.c);
  if (!pl || pl.s !== S) { const q = mkCanvas(m.w * S, m.h * S), y = q.getContext('2d'); y.imageSmoothingEnabled = S !== p.S; y.imageSmoothingQuality = 'high'; y.filter = S < p.S ? 'contrast(1.12) saturate(1.2) brightness(1.06)' : 'none'; y.drawImage(p.c, 0, 0, q.width, q.height); pl = { c: q, s: S }; CMI.g.set(p.c, pl); }
  const fx = P.x + (P.tx - P.x) * P.prog / 16, fy = P.y + (P.ty - P.y) * P.prog / 16, fit = (n, v, q) => n <= v ? Math.round((v - n) / 2) : Math.round(Math.min(0, Math.max(v - n, v / 2 - q * S - S / 2))), ox = MINI.ox = fit(m.w * S, W, fx), oy = MINI.oy = fit(m.h * S, H, fy), bl = tick % 50 < 25;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.imageSmoothingEnabled = false; x.fillStyle = x.createPattern(cmPapier(p.pap), 'repeat'); x.setTransform(1, 0, 0, 1, ox, oy); x.fillRect(-ox, -oy, W, H); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(pl.c, ox, oy);
  const v = cmVu(m); if (v && cmVoit('brume')) { x.imageSmoothingEnabled = true; x.globalAlpha = .5; x.drawImage(v.c, ox, oy, m.w * S, m.h * S); x.globalAlpha = 1; x.imageSmoothingEnabled = false; }
  CMI.b ||= (() => { const b = mkCanvas(W, H), y = b.getContext('2d'), id = y.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const e = Math.min(i, j, W - 1 - i, H - 1 - j), n = nAt(N16, i & ~1, j & ~1) * .7 + nAt(N8, i & ~1, j & ~1) * .3, d = Math.max(0, 1 - (e - n * 8) / 9), q = (j * W + i) * 4; id.data[q] = 228; id.data[q + 1] = 222; id.data[q + 2] = 204; id.data[q + 3] = Math.min(3, Math.round(d * 3)) * 62; } y.putImageData(id, 0, 0); return b; })(); x.drawImage(CMI.b, 0, 0); // bords brumeux
  const at = (a, b) => [ox + a * S, oy + b * S], dans = (X, Y) => X > -6 && Y > -6 && X < W + 6 && Y < H + 6, bord = (X, Y) => [Math.round(Math.max(9, Math.min(W - 9, X))), Math.round(Math.max(9, Math.min(H - 9, Y)))];
  if (CMI.m !== p.c || tick % 120 === 0) { CMI.m = p.c; CMI.l = m.inside ? [] : cmLieux(m).filter(l => ['guilde', 'cafe', 'soins', 'sortie', 'velo'].includes(l.cat) || (l.p || 0) >= 7); }
  if (!INTRO.on) for (const l of CMI.l) if (cmVoit(l.cat)) { const [X, Y] = at(l.x, l.y); if (dans(X, Y)) cmPose(x, l.k, ...bord(X, Y), 1); }
  const haut = [];
  for (const o of cmVivants()) { if (!cmVoit(o.cat)) continue; const [X, Y] = at(o.x, o.y); if (o.loin || o.but || o.cat === 'quete') { haut.push([o, X, Y]); continue; } if (!dans(X, Y)) continue; if (o.cat === 'pnj' && (o.cit || S < 8)) { x.fillStyle = '#3a2a1e'; x.fillRect(Math.round(X) - 2, Math.round(Y) - 2, 4, 4); x.fillStyle = '#ffe2a8'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 2, 2); } else cmPose(x, o.k, X, Y, 1, o.or && bl ? '#ffd75a' : undefined); }
  let nq = 0; haut.sort((a, b) => Math.hypot(a[1] - W / 2, a[2] - H / 2) - Math.hypot(b[1] - W / 2, b[2] - H / 2));
  for (const [o, X0, Y0] of haut) { if (o.cat === 'quete' && !dans(X0, Y0) && ++nq > 2) continue; const [X, Y] = bord(X0, Y0), q = o.cat === 'quete', h = X === Math.round(X0) && Y === Math.round(Y0); cmPose(x, o.k, X, Y - (q && h ? 7 : 0) - (bl && (q || o.but) ? 1 : 0), 1, q ? '#7a3b12' : o.but && bl ? '#7fe7d2' : undefined); }
  if (CO.s) { const pt = (X, Y, col, n) => { [X, Y] = bord(X, Y); x.fillStyle = '#0d1b22'; x.fillRect(X - n - 1, Y - n - 1, n * 2 + 2, n * 2 + 2); x.fillStyle = col; x.fillRect(X - n, Y - n, n * 2, n * 2); }, a = coVoit(); if (a) pt(...at(a.px / 16 + .5, a.py / 16 + .5), coAmi().terre ? (bl ? '#f0998a' : '#fff') : '#7fe7d2', 3); for (const q of CO.pings) if ((performance.now() - q.t) % 600 < 350) pt(...at(q.x + .5, q.y + .5), '#7fe7d2', 2); }
  // toi
  const [X, Y] = at(fx + .5, fy + .5).map(Math.round), d = DIRS[P.dir]; x.fillStyle = '#7fe7d2'; for (const [r, a] of [[9, .22], [7, .32]]) { x.globalAlpha = a + (bl && !SET.calme ? .12 : 0); x.fillRect(X - r, Y - r + 3, 2 * r, 2 * r - 6); x.fillRect(X - r + 3, Y - r, 2 * r - 6, 2 * r); } x.globalAlpha = 1;
  x.save(); x.translate(X, Y); x.rotate(Math.atan2(d[1], d[0])); for (const [g, col] of [[1, '#0d1b22'], [0, '#e9fff8']]) { x.fillStyle = col; for (let i = -4 - g; i < 5 + g; i++) { const h = Math.max(1, Math.round((5 - i) / 2)) + g; x.fillRect(i, -h, 1, 2 * h); } } x.restore();
};

// Échos d'Aubrume : le Sac à dos, le Classement de la Tour et le Guide des Échos. Cuir et toile, pierre gravée, pages du carnet.
// Tout est peint en code. Les règles (objets, types, raretés, PM, fuite, classement) sont lues ailleurs, jamais changées ici.

const EC = { tab: 0, sel: null, tri: 0, q: '', gt: '', gq: '', tex: 0 };
const ecWin = c => !$('#win').classList.contains('hidden') && $('#win .wbody > .' + c);

// ---------- icônes : a clair, b moyen, d sombre, le contour d'encre vient de ico()
Object.assign(ICO, {
  t_normal: ['...bb..bb...', '...bb..bb...', 'bb.bb..bb.bb', 'bb........bb', 'bb..bbbb..bb', '...baabbb...', '..baabbbbb..', '..bbbbbbbd..', '..bbbbbbdd..', '...bd..dd...'],
  t_feu: ['.....b......', '.....bb.....', '....bbb..b..', '..b.bbbb.bb.', '..bbbbbbbbb.', '.bbbbabbbbb.', '.bbbaaabbbb.', '.bbaaaaabbb.', '.bbaaaaabbd.', '..bbaaabbd..', '...bbbbdd...'],
  t_eau: ['....bb....', '....bb....', '...bbbb...', '...bbbb...', '..bbbbbb..', '.babbbbbb.', '.babbbbbb.', 'baabbbbbbd', 'bbabbbbbbd', '.bbbbbbbd.', '..bddddd..'],
  t_plante: ['.........bb.', '......bbbbb.', '....bbbbbab.', '...bbbbbabb.', '..bbbbbabbb.', '..bbbbabbbd.', '..bbbabbbd..', '..bbabbbdd..', '..babbddd...', '..a.........', '.d..........'],
  t_foudre: ['......bbbb..', '.....bbbb...', '....bbab....', '...bbab.....', '..bbaabbbb..', '..bbbbaab...', '.....bab....', '....bab.....', '...bbb......', '...bb.......', '..d.........'],
  t_roche: ['....bbbb....', '...baaabb...', '..baabbbbd..', '.baabbdbbbd.', '.babbbbdbbd.', 'bbbbbbbbddbd', 'bbbdbbbbbbdd', 'bbdbbbbdbbdd', '.ddbbbddddd.'],
  t_vent: ['.....bbb....', '....b...b...', '........b...', 'bbbbbbbb....', '............', 'aaaaaaaaaa..', '..........a.', '.......a..a.', '.bbbbb..aa..', '......b.....', '....bb......'],
  t_ombre: ['....bbbbb...', '..bbbbd.....', '.bbbbd......', '.bbbd...a...', 'bbbbd..aaa..', 'bbbbd...a...', 'bbbbbd......', '.bbbbbd...b.', '.bbbbbbbbbb.', '..bbbbbbbd..', '....dddd....'],
  t_glace: ['.....b.....', '..a.bbb.a..', '...b.b.b...', '.b..bab..b.', 'bb.baaab.bb', 'bbbaaaaabbb', 'bb.baaab.bb', '.b..bab..b.', '...b.b.b...', '..a.bbb.a..', '.....b.....'],
  t_metal: ['bbbbbbbbbbb.', '.baaaaaabbbb', '..bbbbbbbb..', '...dbbbd....', '....bbb.....', '....bbb.....', '..bbbbbbb...', '.baaaabbbd..', '.ddddddddd..'],
  t_poison: ['...bbbbbb...', '..baabbbbb..', '.baabbbbbbb.', '.bddbbbddbb.', '.bddbbbddbb.', '.bbbbdbbbbb.', '..bbbbbbbb..', '...bdbdbb...', '...bdbdbb...'],
  t_astral: ['.....a......', '.....b......', '....bab.....', '....bab.....', '..bbaaabb...', 'abbaaaaabba.', '..bbaaabb...', '....bab.....', '....bab..a..', '.....b..aba.', '.....a...a..'],
  gem0: ['....bbbb....', '..bbaabbbb..', '.bbaabbbbbd.', '.bbbbbbbbdd.', '..bbbbbddd..', '....dddd....'],
  gem1: ['..bbbbbb..', '.baaaabbd.', '.babbbbbd.', '.babbbbbd.', '.babbbbbd.', '.bbbbbbdd.', '..dddddd..'],
  gem2: ['..aabbbb..', '.aabbbbbd.', 'aabbbbbbbd', 'bbbbbbbbbd', '.bbbbbbdd.', '..bbbbdd..', '...bbdd...', '....bd....'],
  gem3: ['....ab....', '...aabb...', '..aaabbb..', '.aaaabbbb.', 'aaaabbbbbd', '.bbbbbddd.', '..bbbddd..', '...bbdd...', '....bd....'],
  gem4: ['.....aa.....', '.....ab.....', '....aabb....', 'bbbbaabbbbbb', '.baaaabbbbd.', '..baaabbbd..', '...baabbd...', '..baabbbbd..', '..bab..dbd..', '.bb......dd.'],
  baie: ['......g..gg.', '.....g.gg...', '....ggg.....', '...g...g....', '.rrr...g....', 'rwrrr.rrr...', 'rrrrrrwrrr..', 'rrrrRrrrrr..', '.rrR.rrrrR..', '......rRR...'],
  page: ['pppppppp..', 'piiiipppp.', 'pppppppppP', 'piiiiiiippP', 'ppppppppppP'.slice(0, 10), 'piiiiippppP'.slice(0, 10), 'pppppppppP', 'piiiiiippP', 'pppppcpppP', 'PPPPPPPPPP'].map(l => l.slice(0, 10)),
  bouclier: ['bbbbbbbbbb', 'baaabbbbbd', 'baabbbbbbd', 'babbbbbbbd', 'bbbbbbbbbd', '.bbbbbbbd.', '.bbbbbbdd.', '..bbbbdd..', '....dd....'],
  fele: ['.rrr..rrr.', 'rrrrr.irrr', 'rwwrr.irrr', 'rwrrri.rrr', 'rrrri.rrrr', '.rrrri.rR.', '..rrr.iR..', '...rri....', '....R.....'],
  loupe: ['..ssss....', '.scccCs...', 'sccCCCCs..', 'scCCCCCs..', 'sCCCCCCs..', '.sCCCCs...', '..ssssgg..', '......ggg.', '.......ggg'],
  poche: ['.gggggggg.', 'gggggggggg', 'gGGGccGGGg', 'ggggccgggg', 'gpgpgpgpgg', 'gggggggggg', 'gggggggggg', '.GGGGGGGG.'],
});
// tons de carnet : clair, moyen, sombre, papier teinté
const ECTON = {
  normal: ['#ece2c0', '#a89a70', '#6d6142', '#e2d6b0'], feu: ['#ffd98a', '#c8562e', '#7c2c1c', '#edcaa6'], eau: ['#bfe6f0', '#3f7d9c', '#24506c', '#c2d6d0'], plante: ['#cfe29a', '#568a48', '#2f5a34', '#cfd9a8'],
  foudre: ['#fff3b0', '#c89a2c', '#80601c', '#ecdb9c'], roche: ['#dcc49a', '#8c7050', '#574430', '#dac6a0'], vent: ['#d6f2e6', '#5c9c94', '#386a68', '#cbdcc8'], ombre: ['#c8b4e0', '#5e4a7c', '#382c50', '#cfc0c4'],
  glace: ['#f2fcff', '#7fb4c6', '#4c8096', '#d2e2dc'], metal: ['#e8eeee', '#7e8e92', '#4c5a60', '#cfd2c4'], poison: ['#e6b8dc', '#8c5286', '#5a3058', '#dcc2bc'], astral: ['#ffe0ea', '#b0688c', '#703c60', '#e6c8bc'],
};
const ECGEM = [['#d8d0bc', '#a0967e', '#6a624e'], ['#c4e6a8', '#5c9a62', '#34643e'], ['#c0e2f4', '#4c84b4', '#2c5480'], ['#e2c4f4', '#8a60b4', '#543878'], ['#fff0b4', '#d8a444', '#8c5c20']];
const ecCols = a => ({ a: a[0], b: a[1], d: a[2] }), ecType = t => ico('t_' + t, ecCols(ECTON[t])), ecGem = r => ico('gem' + r, ecCols(ECGEM[r]));
const ecPuce = (t, b = 'span') => `<${b} class="puce" ${b === 'button' ? `type="button" data-type="${t}"` : ''} style="--t:${ECTON[t][3]};--td:${ECTON[t][2]}">${ecType(t)}${TYPES[t][0]}</${b}>`;

// ---------- peinture : une forme, une lumière de 0 à 1, une gamme de couleurs tramée, un trait d'encre autour
function ecPeint(c, X, Y, w, h, f, gamme, encre = '#1a120c') {
  const m = mkCanvas(w + 2, h + 2), q = m.getContext('2d'), d = q.createImageData(w + 2, h + 2), C = gamme.map(hx), n = C.length - 1, v = [], E = encre && hx(encre), W = w + 2, at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? null : v[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v.push(f(x, y));
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const e = at(x, y), p = e != null ? C[Math.max(0, Math.min(n, Math.round(e * n + tr(x & 3, y & 3) * .7)))] : E && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) != null) ? E : 0; if (!p) continue;
    const i = ((y + 1) * W + x + 1) * 4; d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255;
  }
  q.putImageData(d, 0, 0); c.drawImage(m, Math.round(X) - 1, Math.round(Y) - 1);
}
const ecH = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const ecN = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = t => t * t * (3 - 2 * t), l = (p, q, k) => p + (q - p) * k; return l(l(ecH(a, b), ecH(a + 1, b), s(u)), l(ecH(a, b + 1), ecH(a + 1, b + 1), s(u)), s(v)); };
const ecArr = (w, h, r) => (x, y) => { const a = Math.max(r - x, x - (w - 1 - r), 0), b = Math.max(r - y, y - (h - 1 - r), 0); return a * a + b * b <= r * r + r * .6; }; // rectangle aux coins ronds
const CUIR = ['#2c1a14', '#432a1f', '#5b3a2a', '#744c36', '#8e6146', '#a97a58'], TOILE = ['#101f26', '#152a32', '#1b343c', '#234149', '#2d4f57'], PIERRE = ['#1c272d', '#2a383f', '#3a4b52', '#4e6168', '#687c82', '#8a9ca0'];
const ecUrl = (w, h, f) => { const c = mkCanvas(w, h); f(c.getContext('2d')); return `url(${c.toDataURL()})`; };
// point de couture le long d'un rectangle
function ecCouture(c, x, y, w, h, col, omb) { for (let i = 0; i < w; i++) if (i % 5 < 3) for (const Y of [y, y + h - 1]) { if (omb) rc(c, x + i, Y + 1, 1, 1, omb); rc(c, x + i, Y, 1, 1, col); } for (let j = 2; j < h - 2; j++) if (j % 5 < 3) for (const X of [x, x + w - 1]) rc(c, X, y + j, 1, 1, col); }
function ecPoche(c, on, vide) {
  const f = ecArr(46, 46, 6), g = on ? ['#1d4a48', '#2a625c', '#387a70', '#4a9484'] : vide ? ['#142730', '#192f38', '#1f3941', '#25434b'] : ['#1c3a42', '#264a50', '#315b60', '#3e6e70'];
  ecPeint(c, 1, 1, 46, 46, (x, y) => f(x, y) ? .62 - y / 110 + ecN(x / 5, y / 5) * .22 + ((x + y) & 1 ? .04 : -.04) - (y < 5 && !vide ? .4 : 0) : null, g, on ? '#7fe7d2' : '#0b161b');
  ecCouture(c, 4, 4, 40, 40, on ? '#a9f3e4' : vide ? '#3a5a60' : '#c9a876', '#0d1b22');
  if (vide) { ecPeint(c, 2, 2, 44, 16, (x, y) => y < 9 + 6 * (1 - Math.abs(x - 21.5) / 22) ? .7 - y / 24 + ecN(x / 4, y / 4) * .2 : null, ['#16292f', '#1d363d', '#264249', '#2e4d54'], '#0b161b'); rc(c, 22, 12, 4, 4, '#0b161b'); rc(c, 23, 13, 2, 2, '#6a5a3c'); }
}
function ecMatieres() {
  if (EC.tex) return; EC.tex = 1; const S = document.documentElement.style;
  S.setProperty('--cuir', ecUrl(96, 96, c => ecPeint(c, 0, 0, 96, 96, (x, y) => { const t = (a, b, s) => ecN(a / s, b / s) * (1 - x / 96) + ecN((a - 96) / s, b / s) * x / 96; return .3 + t(x, y + 40, 9) * .26 + t(x, y + 9, 3) * .14 - (ecH(x, y) > .97 ? .22 : 0); }, CUIR.slice(0, 5), 0)));
  S.setProperty('--cuir-b', ecUrl(30, 30, c => { const f = ecArr(28, 28, 4); ecPeint(c, 1, 1, 28, 28, (x, y) => { const b = Math.min(x, y, 27 - x, 27 - y); return f(x, y) ? b < 1 ? .95 : b < 2 ? .75 : b > 8 ? .2 : .55 + ecH(x, y) * .1 - (y > 20 ? .22 : 0) : null; }, CUIR, '#140c08'); for (const i of [10, 11, 12, 16, 17, 18]) for (const [x, y] of [[i, 5], [i, 24], [5, i], [24, i]]) rc(c, x, y, 1, 1, '#d9b98a'); }));
  S.setProperty('--toile', ecUrl(64, 64, c => ecPeint(c, 0, 0, 64, 64, (x, y) => .34 + ((x >> 1) + (y >> 1) & 1 ? .1 : -.06) + (ecH(x >> 1, y) - .5) * .2, TOILE, 0)));
  S.setProperty('--poche', ecUrl(48, 48, c => ecPoche(c))); S.setProperty('--poche-on', ecUrl(48, 48, c => ecPoche(c, 1))); S.setProperty('--poche-vide', ecUrl(48, 48, c => ecPoche(c, 0, 1)));
  S.setProperty('--dalle', ecUrl(64, 64, c => ecPeint(c, 0, 0, 64, 64, (x, y) => { const t = k => ecN((x + k) / 9, y / 9) * (1 - x / 64) + ecN((x + k - 64) / 9, y / 9) * x / 64; return .4 + t(0) * .12 + (ecH(x, y) > .985 ? -.2 : ecH(x, y) < .01 ? .15 : 0); }, PIERRE, 0)));
}
// petite boucle d'animation : s'arrête seule quand l'image quitte la page
function ecAnime(cv, f) { const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; let der = -99; const pas = t => { if (!cv.isConnected || $('#win').classList.contains('hidden')) return; if (t - der > 70) { der = t; f(c, t / 1000); } requestAnimationFrame(pas); }; f(c, 0); requestAnimationFrame(pas); }
const ecLuciole = (c, x, y, k = 1, col = '#7fe7d2', r = 7) => { c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * .8; c.drawImage(ctLueur(col, r), Math.round(x) - r, Math.round(y) - r); c.globalCompositeOperation = 'source-over'; c.globalAlpha = k; rc(c, x, y, 1, 1, '#f2fffb'); c.globalAlpha = 1; };

// ====================================================================== le sac
const ECRAR = { super: 1, plume: 1, the_brume: 1, grande: 1, cloche: 1, pierre: 1, ether: 0, mega: 2, grand_ether: 2, lant_argent: 2, eclat: 2, gemme: 2, baie_pv: 1, baie_atk: 1, baie_def: 1, baie_spd: 1, vigueur: 2, force: 2, armure: 2, vif: 2, perle: 3, imperial: 3, elixir: 3, lant_aube: 3, eclat_grand: 3, etoile: 3, lant_ancienne: 4, cristal: 4, bottes: 3, page_aldric: 4, carnet_50: 4 };
const ECTRI = ['rangé', 'rareté', 'quantité', 'nom'], ECPOICO = ['heart', 'lamp', 'star', 'gem3', 'baie', 'page'];
const ECVIDE = [["Le sac est vide.", 'Un coffre, un portail, et il pèsera de nouveau.'], ['Plus rien pour soigner.', "Perrine vend des potions, à l'épicerie."], ['Aucune lanterne.', 'Sans lumière, les Échos ne te suivront pas.'], ['Rien qui rende plus fort.', 'Les beaux coffres de la Tour en cachent.'], ['Pas un bout de bois.', 'Les matériaux se ramassent étage après étage.'], ['Pas de baie.', 'Elles poussent à la ferme, derrière ta maison.'], ["Aucun souvenir pour l'instant.", "Garde la place. Tu en auras besoin."]];
const ecUtil = k => k.startsWith('baie') || (ITEM_FX[k] && !ITEM_FX[k].ball && !ITEM_FX[k].mat), ecPlat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ecCat = k => POCKETS.findIndex(p => p[1].includes(k)), ecImg = k => `<img src="img/items/${ITEM_ICON[k]}.png" alt="" draggable="false">`;
function ecListe() {
  const q = ecPlat(EC.q.trim()), l = (q || !EC.tab ? POCKETS.flatMap(p => p[1]) : POCKETS[EC.tab - 1][1]).filter(k => save.bag[k] > 0 && (!q || ecPlat(ITEMS[k][0] + ' ' + ITEMS[k][1]).includes(q)));
  return EC.tri ? l.map((k, i) => [k, i]).sort(([a, i], [b, j]) => (EC.tri === 1 ? (ECRAR[b] || 0) - (ECRAR[a] || 0) : EC.tri === 2 ? save.bag[b] - save.bag[a] : ITEMS[a][0].localeCompare(ITEMS[b][0])) || i - j).map(x => x[0]) : l;
}
// le sac ouvert contre une pierre, la lanterne allumée, et ce que tu portes qui dépasse
function ecSacFond() {
  const m = mkCanvas(120, 290), c = m.getContext('2d'), w = 120; ctTrame(c, 0, 0, w, 262, ['#081318', '#0a171d', '#0d1b22', '#11262d', '#173239', '#20444a', '#2c5a5c']); for (let i = 0; i < 60; i++) rc(c, ecH(i, 1) * w, ecH(i, 2) * 190, 1, 1, i % 4 ? '#3f6068' : '#c8e8e0');
  c.translate(0, 140); ecPeint(c, 84, -86, 20, 174, (x, y) => Math.abs(x - 9.5) < 5 + y / 40 + (y % 34 < 3 ? 1 : 0) ? .8 - Math.abs(x - 6) / 14 - (y % 5 ? 0 : .15) : null, ['#122a32', '#17343c', '#1e4048', '#2a5056'], '#0c1d24'); for (let i = 0; i < 12; i++) rc(c, 92 + i % 3 * 2, -76 + i * 13, 1, 2, '#ffd98a');
  for (let y = 10; y < 118; y += 1) for (let x = y & 1; x < w; x += 2) if (ecH(x, y) < (y - 10) / 260) rc(c, x, y, 1, 1, '#2c5a5c');
  for (const [b, a, col, s] of [[78, 16, '#15303a', 3], [92, 12, '#10262e', 9]]) for (let x = 0; x < w; x++) { const y = b - ecN(x / 11 + s, s) * a; rc(c, x, y, 1, 118 - y, col); if (ecH(x, s) > .72) { const h = 6 + ecH(x, s + 1) * 12; for (let j = 0; j < h; j++) rc(c, x - j * .28, y - h + j, 1 + j * .56, 1, col); } }
  ecPeint(c, 0, 112, w, 38, (x, y) => .36 + ecN(x / 7, y / 3) * .34 - y / 90 + (Math.abs(x - 60) < 44 && y < 10 ? -.25 : 0), ['#0c1a18', '#142a24', '#1e3c30', '#2c5240', '#3f6c50'], 0);
  for (let i = 0; i < 70; i++) { const x = ecH(i, 3) * w, y = 116 + ecH(i, 5) * 32; rc(c, x, y - 3, 1, 3, ['#3f6c50', '#2c5240', '#56885c'][i % 3]); }
  return m;
}
function ecSacArriere(c) {
  for (const s of [-1, 1]) for (let i = 0; i < 60; i++) { const a = i / 59 * Math.PI; rc(c, 60 + s * (17 + Math.sin(a) * 9) - 2, 22 + i * .6, 4, 2, i % 6 < 3 ? '#5b3a2a' : '#4a2f22'); }
  ecPeint(c, 24, 20, 72, 38, (x, y) => { const e = Math.hypot((x - 35.5) / 36, (y - 38) / 38); return e < 1 ? .5 - e * .3 + ecN(x / 5, y / 4) * .2 : null; }, CUIR); for (let i = 0; i < 50; i++) if (i % 4 < 2) { const a = Math.PI + i / 49 * Math.PI; rc(c, 60 + Math.cos(a) * 31, 57 + Math.sin(a) * 32, 1, 1, '#d9b98a'); }
  ecPeint(c, 24, 46, 72, 18, (x, y) => Math.hypot((x - 35.5) / 36, (y - 8.5) / 9) < 1 ? .1 + y / 40 : null, ['#0a0f12', '#12100e', '#22160f', '#33211a']);
}
function ecSacAvant(c) {
  const b = ecArr(78, 72, 13);
  ecPeint(c, 21, 56, 78, 74, (x, y) => { const h = 5 * Math.sqrt(Math.max(0, 1 - ((x - 38.5) / 37) ** 2)); return y > h && y < 72 && (y < 40 ? x > 2 && x < 75 || y > 8 : b(x, y)) ? .86 - Math.hypot((x - 24) / 76, (y - 18) / 78) * .74 + ecN(x / 6, y / 6) * .2 - (ecH(x, y) > .97 ? .15 : 0) - (y < h + 2 ? -.2 : 0) : null; }, CUIR);
  for (let x = 4; x < 74; x++) if (x % 5 < 3) rc(c, 21 + x, 61 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 38.5) / 37) ** 2)), 1, 1, '#d9b98a');
  for (const x of [35, 79]) { ecPeint(c, x, 60, 6, 64, (i, j) => .42 + (i < 1 ? .3 : i > 4 ? -.2 : 0) + ecH(i, j) * .1, CUIR.slice(0, 5)); ecPeint(c, x - 2, 78, 10, 9, (i, j) => i > 1 && i < 8 && j > 1 && j < 7 ? null : 1 - j / 10, ['#6a4c20', '#a88040', '#e0b864', '#fbe6a8']); rc(c, x + 2, 82, 5, 1, '#fbe6a8'); for (const j of [94, 100, 106]) rc(c, x + 2, j, 2, 1, '#1a120c'); }
  const p = ecArr(34, 30, 5); ecPeint(c, 43, 92, 34, 30, (x, y) => p(x, y) ? .8 - y / 46 + ecN(x / 4, y / 4) * .2 : null, CUIR); ecCouture(c, 46, 95, 28, 24, '#d9b98a', '#3a241a'); ecPeint(c, 43, 90, 34, 12, (x, y) => y < 7 + 4 * (1 - Math.abs(x - 16.5) / 17) ? .9 - y / 18 : null, CUIR);
  rc(c, 58, 98, 4, 4, '#14100c'); rc(c, 59, 99, 2, 2, '#7fe7d2');
  // carte roulée, à gauche
  ecPeint(c, 12, 74, 8, 44, (x, y) => .9 - Math.abs(x - 2.5) / 8 - (y > 41 || y < 2 ? .3 : 0), ['#7c6236', '#b59a62', '#dcc692', '#f4e8c8']); rc(c, 12, 92, 8, 3, '#8f3324'); rc(c, 12, 92, 8, 1, '#d8452f');
  // lanterne, à droite
  rc(c, 103, 66, 1, 9, '#1a120c'); rc(c, 98, 65, 6, 1, '#1a120c'); ecPeint(c, 97, 75, 13, 4, (x, y) => x >= 2 - y && x <= 10 + y ? .9 - x / 14 : null, ['#4a3218', '#8a6430', '#c9a45c', '#f0d898']); ecPeint(c, 97, 79, 13, 15, (x, y) => x === 0 || x === 12 || x === 6 && y < 2 ? .4 : 1 - Math.hypot((x - 6) / 8, (y - 8) / 9) * .7, ['#3fa596', '#7fe7d2', '#c8fff2', '#ffffff']); ecPeint(c, 96, 94, 15, 4, (x, y) => .8 - x / 16, ['#4a3218', '#8a6430', '#c9a45c', '#f0d898']);
}
function ecSacPeint(cv) {
  const F = EC.fond ||= ecSacFond(), A = EC.arr ||= (m => (ecSacArriere(m.getContext('2d')), m))(mkCanvas(120, 150)), V = EC.av ||= (m => (ecSacAvant(m.getContext('2d')), m))(mkCanvas(120, 150));
  ecAnime(cv, (c, t) => {
    const l = ecListe(), s = EC.sel && l.includes(EC.sel) ? [EC.sel] : [], o = [...s, ...l.filter(k => k !== EC.sel)].slice(0, 4), P = [[47, 23 + Math.sin(t * 2) * 1.5], [26, 32], [68, 32], [47, 37]];
    c.drawImage(F, 0, 0); c.save(); c.translate(0, 140); c.drawImage(A, 0, 0); [3, 1, 2, 0].forEach(i => { const im = o[i] && itemImg(ITEM_ICON[o[i]]); if (im?.width) c.drawImage(im, P[i][0], Math.round(P[i][1]), 24, 24); }); c.drawImage(V, 0, 0);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8 + Math.sin(t * 7) * .06 + Math.sin(t * 2.3) * .1; c.drawImage(ctLueur('#7fe7d2', 34), 69, 52); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.restore();
    for (let i = 0; i < 12; i++) ecLuciole(c, 60 + Math.sin(t * (.21 + i * .03) + i * 2.4) * 54, 165 + Math.cos(t * (.17 + i * .02) + i * 1.7) * 110, .35 + .6 * Math.max(0, Math.sin(t * 1.1 + i * 1.9)), i % 3 ? '#7fe7d2' : '#ffd98a', 5);
  });
}
function openBag() {
  ecMatieres(); const b = openWin('Sac à dos', true, true), w = $('#win'); w.dataset.mat = 'cuir'; EC.q = '';
  b.innerHTML = `<div class="sac"><aside><canvas class="scene" width="120" height="290" aria-hidden="true"></canvas><div class="bourse"></div></aside>
    <section><div class="onglets" role="tablist">${[['Tout'], ...POCKETS].map((p, i) => `<button type="button" role="tab" data-tab="${i}" title="${p[0]}" aria-label="${p[0]}">${ico(i ? ECPOICO[i - 1] : 'bag', i === 4 ? ecCols(ECGEM[2]) : {})}<span>${p[0]}</span></button>`).join('')}</div>
    <div class="outils"><label class="cherche">${ico('loupe')}<input type="text" maxlength="24" placeholder="Chercher un objet" aria-label="Chercher un objet" autocomplete="off" spellcheck="false"></label><button type="button" class="btn" data-tri></button></div>
    <div class="poches"></div><div class="fiche"></div></section></div>`;
  ecSacPeint(b.querySelector('.scene'));
  b.querySelectorAll('[data-tab]').forEach(x => x.onclick = () => ecOnglet(+x.dataset.tab));
  b.querySelector('[data-tri]').onclick = () => { EC.tri = (EC.tri + 1) % ECTRI.length; sfx('menu.ogg', .3); ecSac(); };
  b.querySelector('.sac').addEventListener('click', e => { if (e.detail && e.target.closest('button')) document.activeElement?.blur(); }); // à la souris, Entrée garde son rôle : utiliser
  const inp = b.querySelector('input'); inp.oninput = () => { EC.q = inp.value; ecSac(); };
  ecSac();
}
function ecOnglet(i) { EC.tab = i; EC.sel = null; EC.q = ''; const n = $('#win .cherche input'); if (n) n.value = ''; sfx('menu.ogg', .3); ecSac(); $('#win .poches').scrollTop = 0; }
function ecSac() {
  const b = ecWin('sac'); if (!b) return; const l = ecListe(), g = b.querySelector('.poches'), q = EC.q.trim(); if (!l.includes(EC.sel)) EC.sel = l[0] || null;
  const n = k => k.reduce((s, x) => s + (save.bag[x] > 0 ? 1 : 0), 0);
  b.querySelectorAll('[data-tab]').forEach(x => { const i = +x.dataset.tab, on = i === EC.tab && !q; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); x.classList.toggle('rien', !n(i ? POCKETS[i - 1][1] : POCKETS.flatMap(p => p[1]))); });
  b.querySelector('[data-tri]').innerHTML = `<span>Tri : ${ECTRI[EC.tri]}</span>`;
  const h = save.home?.cles || 0; b.querySelector('.bourse').innerHTML = `<div><img src="img/items/good_penny.png" alt=""><b>${save.coins || 0}</b> pièces</div>${h ? `<div><img src="img/items/yellow-key.png" alt=""><b>${h}</b> ${h > 1 ? 'clés' : 'clé'}</div>` : ''}`;
  g.innerHTML = l.map(k => `<button type="button" data-k="${k}" aria-label="${esc(ITEMS[k][0])}, ${save.bag[k]}" title="${esc(ITEMS[k][0])}">${ecImg(k)}<i class="gm">${ecGem(ECRAR[k] || 0)}</i><b>${save.bag[k]}</b></button>`).join('');
  g.classList.toggle('vide', !l.length);
  if (!l.length) { const [a, c] = q ? ['Rien de ce nom.', 'Essaie un autre mot, ou le début du mot.'] : ECVIDE[EC.tab]; g.innerHTML = `<p>${ico('poche')}<b>${a}</b><span>${c}</span></p>`; }
  else { const co = Math.max(1, getComputedStyle(g).gridTemplateColumns.split(' ').length), li = Math.max(Math.floor((g.clientHeight - 8) / 100) || 3, Math.ceil(l.length / co)); g.insertAdjacentHTML('beforeend', '<i class="pv"></i>'.repeat(li * co - l.length)); }
  g.querySelectorAll('[data-k]').forEach(x => { x.onclick = () => ecPrend(x.dataset.k); x.ondblclick = ecUtilise; });
  ecFiche();
}
function ecPrend(k) { if (k !== EC.sel) sfx('menu.ogg', .3); EC.sel = k; ecFiche(); }
function ecFiche() {
  const b = ecWin('sac'), k = EC.sel, f = b.querySelector('.fiche'); b.querySelectorAll('[data-k]').forEach(x => { const on = x.dataset.k === k; x.classList.toggle('on', on); if (on) x.scrollIntoView({ block: 'nearest' }); });
  if (!k) { f.innerHTML = `<p class="rien">Choisis une pochette, son étiquette apparaîtra ici.</p>`; return; }
  const r = ECRAR[k] || 0, x = ITEM_FX[k], note = x?.ball ? "S'allume en combat." : x?.mat ? `Se vend ${x.mat} pièces.` : k === 'cloche' ? 'Se sonne en combat.' : !ecUtil(k) ? 'Tu le gardes avec toi.' : '';
  f.innerHTML = `<div class="med" style="--g:${ECGEM[r][1]}">${ecImg(k)}</div><div class="txt"><h3>${ITEMS[k][0]}</h3><p>${ITEMS[k][1]}${/[.!?»"]$/.test(ITEMS[k][1]) ? '' : '.'} ${note}</p><div class="inf"><span>${ecGem(r)}${CFG.rarity.names[r]}</span><span>${POCKETS[ecCat(k)]?.[0] || ''}</span><span>Tu en as <b>${save.bag[k]}</b></span></div></div>${ecUtil(k) ? '<button type="button" class="btnp" data-use>Utiliser</button>' : ''}`;
  f.querySelector('[data-use]')?.addEventListener('click', ecUtilise);
}
function ecUtilise() { const k = EC.sel; if (!k || !ecUtil(k) || mode !== 'world' || lock) return; closeWin(); script(() => k.startsWith('baie') ? feedOne(k) : useOutside(k)); }

// ====================================================================== le classement
const ecOr = [['#f4d88c', '#a87c34'], ['#dfe8ea', '#86979e'], ['#d8a27c', '#7e4e34']], ecCour = i => ico('crown', { c: ecOr[i][0], C: ecOr[i][1], w: ['#d8452f', '#4c84b4', '#5c9a62'][i] });
const ecLa = r => r.name === save?.name ? { moi: 1 } : Object.values(net.others).find(o => o.name === r.name);
const ecOu = o => /^d\d+_/.test(o.map) ? `Tour, étage ${o.map.slice(1).split('_')[0]}` : MAPS[o.map]?.name || '';
// personnage en pied ; un vieux record sans tenue connue reste une ombre
function ecPerso(r, el) {
  const o = ecLa(r), q = o && !o.moi ? o : r; let s = null; try { s = r.name === save?.name ? cosMoi() : q.c ? cosSkinOf({ c: q.c, cs: q.cs || '' }) : null; } catch {}
  const c = el.getContext('2d'); c.clearRect(0, 0, el.width, el.height); c.imageSmoothingEnabled = false; const ok = s && IMG['walk/' + s]?.width; if (IMG['walk/' + (ok ? s : 'adventurer')]?.width) drawChar(c, ok ? s : 'adventurer', 'down', 1, 0, el.height === 16 ? -9 : 0, 1);
  if (!ok) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1c272d'; c.fillRect(0, 0, 32, 32); c.globalCompositeOperation = 'source-over'; }
}
const ecGuilde = r => { const t = r.name === save?.name ? gTitre() || r.gt : ecLa(r)?.gt || r.gt; return t ? String(t).split('~') : null; };
const ecCap = r => r.name === save?.name ? Object.values(save.dex || {}).filter(v => v >= 3).length : r.cap;
const ecBest = () => save?.best || (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY))?.best; } catch {} })() || 0;
function ecEtat(r, court) { const o = ecLa(r); return o ? `<span class="la on">${ico('lamp')}${o.moi ? 'Ici' : court ? 'En ligne' : esc(ecOu(o)) || 'En ligne'}</span>` : `<span class="la">${ico('lamp', { c: '#3a4b52', w: '#4e6168', g: '#4e6168', G: '#3a4b52', s: '#4e6168' })}Absent</span>`; }
const ecSous = r => { const g = ecGuilde(r), n = ecCap(r); return `${g ? `<canvas class="bl" width="10" height="11" data-b="${+g[1] || 0},${+g[2] || 0}"></canvas>${esc(g[0])}` : 'Sans guilde'}${n ? `<span class="cap">${n} ${n > 1 ? 'capturés' : 'capturé'}</span>` : ''}`; };
const ecLigne = (r, i) => `<div class="dal ${r.name === save?.name ? 'moi' : ''}" data-f="${r.floor}" data-n="${esc(r.name)}"><b class="rg">${i + 1}</b><canvas class="tete" width="16" height="16"></canvas><div class="qui"><b>${esc(r.name)}${r.name === save?.name ? ' (toi)' : ''}</b><small>${ecSous(r)}</small></div>${ecEtat(r)}<span class="et">étage <b>${r.floor}</b></span></div>`;
// la Tour en petit : ses fenêtres s'allument jusqu'à ton record, une luciole par grimpeur
function ecTour(m) {
  const W = 120, H = 300, c = m.getContext('2d'); ctTrame(c, 0, 0, W, H, ['#0a151c', '#0d1d25', '#122a32', '#1a3c42', '#275357', '#3a6e6c']);
  for (let i = 0; i < 46; i++) rc(c, ecH(i, 1) * W, ecH(i, 2) * 170, 1, 1, i % 4 ? '#4a6a70' : '#c8e8e0');
  for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) { const y = 262 - k * 13 - ecN(x / (12 + k * 5) + k * 7, k) * (14 + k * 9); rc(c, x, y, 1, H - y, ['#0e2228', '#133038', '#1a3f46'][k]); if (k < 1 && ecH(x, 9) > .7) { const h = 5 + ecH(x, 8) * 9; for (let j = 0; j < h; j++) rc(c, x - j * .3, y - h + j, 1 + j * .6, 1, '#0e2228'); } }
  const la = y => 17 + (y / 268) * 12 + (y > 246 ? (y - 246) * .4 : 0) + (y % 54 < 4 ? 2 : 0);
  ecPeint(c, 10, 14, 100, 274, (x, y) => { const l = la(y), d = (x - 49.5) / l; if (Math.abs(d) > 1) return null; const by = Math.floor(y / 6), bx = Math.floor((x + (by & 1) * 5) / 10), j = y % 6 === 0 || (x + (by & 1) * 5) % 10 === 0; return .78 - Math.abs(d + .38) * .56 + (ecH(bx, by) - .5) * .16 - (j ? .14 : 0) - (y % 54 === 4 ? .25 : 0) + (y % 54 < 1 ? .2 : 0); }, PIERRE, '#0a1216');
  for (let i = 0; i < 7; i++) ecPeint(c, 41 + i * 6, 6, 3, 9, () => .55 - i * .06, PIERRE, '#0a1216'); ecPeint(c, 52, 270, 15, 18, (x, y) => y > 6 - 7 * Math.sqrt(Math.max(0, 1 - ((x - 7) / 8) ** 2)) ? y / 30 : null, ['#ffd98a', '#e0a850', '#8a5a2c']);
  for (let i = 0; i < 60; i++) { const y = 150 + ecH(i, 4) * 130, l = la(y - 14); rc(c, 60 + (ecH(i, 6) > .5 ? 1 : -1) * (l - 3 - ecH(i, 7) * 6), y, 2, 1, ['#2f5a44', '#3f7052'][i % 2]); }
  for (let x = 0; x < W; x++) { const y = 284 - ecN(x / 9, 5) * 6; rc(c, x, y, 1, H, '#0b1a1c'); }
}
const ecHaut = f => 270 - Math.min(100, f) / 100 * 254;
function ecTourVit(cv, l, moi) {
  const F = EC.tour ||= (m => (ecTour(m), m))(mkCanvas(120, 300)), best = ecBest();
  ecAnime(cv, (c, t) => {
    c.drawImage(F, 0, 0); for (let f = 4; f < 98; f += 4) { const y = Math.round(ecHaut(f)), on = f <= best; for (const x of f % 8 ? [60] : [48, 72]) { rc(c, x - 1, y - 2, 3, 5, '#0a1216'); rc(c, x, y - 1, 1, 3, on ? '#ffd98a' : '#22323a'); if (on) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + Math.sin(t * 1.3 + f) * .08; c.drawImage(ctLueur('#e0a850', 7), x - 7, y - 7); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } } }
    for (let k = 0; k < 3; k++) { c.globalAlpha = .16; for (let x = 0; x < 120; x += 2) { const y = 238 + k * 17 + Math.sin(x / 17 + t * (.3 + k * .1) + k * 2) * 4; rc(c, x, y, 2, 9, '#9fc8c0'); } } c.globalAlpha = 1;
    l.forEach((r, i) => { const m = r.name === moi, a = t * .5 + i * 2.2, y = ecHaut(r.floor), v = EC.vise === r.name, x = 60 + Math.sin(a) * (37 + i % 3 * 4), k = Math.cos(a) < -.2 ? .45 : 1; ecLuciole(c, x, y + Math.sin(t * 1.7 + i) * 2, v || m ? 1 : k, m ? '#7fe7d2' : i < 3 ? ecOr[i][0] : '#a8c8b0', v ? 13 : m ? 11 : i < 3 ? 8 : 5); });
  });
}
function openRank() {
  ecMatieres(); const b = openWin('Classement de la Tour', true, true); $('#win').dataset.mat = 'pierre'; EC.vise = '';
  if (save?.best && save.name && !net.records.some(r => r.name === save.name)) { net.records.push({ name: save.name, floor: save.best }); net.records.sort((a, b) => b.floor - a.floor); }
  if (save?.best) netRecord(); b.innerHTML = '<div class="cla"></div>'; EC.cle = ''; ecClasse(); clearInterval(EC.maj); EC.maj = setInterval(() => ecWin('cla') ? ecClasse() : clearInterval(EC.maj), 1500);
}
function ecClasse() {
  const b = ecWin('cla'); if (!b) return; const R = net.records, moi = save?.name, best = ecBest(), os = Object.values(net.others), cle = JSON.stringify([R, best, net.on, os.map(o => [o.name, o.map, o.gt])]); if (cle === EC.cle) return; EC.cle = cle;
  const i = R.findIndex(r => r.name === moi), y = b.querySelector('.dalles')?.scrollTop || 0, dev = i > 0 ? R.slice(0, i).reverse().find(r => r.floor > R[i].floor) : null, hors = os.filter(o => !R.some(r => r.name === o.name)), libres = Math.max(0, (hors.length ? 1 : innerHeight > 1199 ? 8 : 5) - Math.max(0, R.length - 3));
  const mot = i < 0 ? "Passe un premier portail et ton nom sera gravé." : dev ? `Encore ${dev.floor - R[i].floor} pour rejoindre ${esc(dev.name)}.` : R.length > 1 && i > 0 ? "À égalité tout en haut." : 'Personne au-dessus de toi. Il fait froid, là-haut.';
  b.innerHTML = `<aside><div class="tour"><canvas width="120" height="300" aria-hidden="true"></canvas><span class="rep" style="top:${ecHaut(best) / 3}%" ${best ? '' : 'hidden'}>${best}</span></div><p>${net.on ? `${os.length + 1} ${os.length ? 'grimpeurs' : 'grimpeur'} en ligne` : 'Classement en ligne indisponible : lance le serveur.'}</p></aside><section>
    <div class="tien"><canvas class="tete" width="16" height="16"></canvas><div><small>Ton record</small><b>étage ${best}</b></div><div><small>Ta place</small><b>${i < 0 ? 'Aucune' : `${i + 1} sur ${R.length}`}</b></div><p>${mot}</p></div>
    <div class="podium">${[1, 0, 2].map(k => { const r = R[k]; return r ? `<div class="p${k + 1} ${r.name === moi ? 'moi' : ''}" data-f="${r.floor}" data-n="${esc(r.name)}"><span class="cour">${ecCour(k)}</span><canvas class="pied" width="16" height="32"></canvas><div class="socle"><b>${esc(r.name)}</b><div class="duo"><span class="et">étage <b>${r.floor}</b></span>${ecEtat(r, 1)}</div><small>${ecSous(r)}</small></div></div>` : `<div class="p${k + 1} libre"><span class="cour">${ico('crown', { c: '#4e6168', C: '#3a4b52', w: '#3a4b52' })}</span><div class="socle"><b>${k + 1}</b><small>Place libre</small></div></div>`; }).join('')}</div>
    <div class="dalles">${R.slice(3, 15).map((r, j) => ecLigne(r, j + 3)).join('')}${libres ? `<div class="lisse"><p>Ici, la pierre est encore lisse.</p><small>${best ? `Ton prochain gardien : étage ${Math.min(CFG.histoire, (Math.floor(best / 10) + 1) * 10)}` : 'Les prochains noms gravés iront là.'}</small></div>` : ''}${hors.length ? `<h4>Au pied de la Tour</h4>${hors.map(o => `<div class="dal"><b class="rg"></b><canvas class="tete" width="16" height="16" data-o="${esc(o.name)}"></canvas><div class="qui"><b>${esc(o.name)}</b><small>${ecSous(o)}</small></div>${ecEtat(o)}<span class="et">Sans record</span></div>`).join('')}<p>Clique sur un joueur près de toi pour échanger ou lui donner un objet. Pour battre un gardien à deux, il faut être de la même guilde et monter ensemble.</p>` : ''}</div>
    ${i >= 15 ? `<div class="bas">${ecLigne(R[i], i)}</div>` : ''}</section>`;
  ecPerso({ name: moi }, b.querySelector('.tien .tete')); b.querySelectorAll('[data-n]').forEach(d => { const r = R.find(q => q.name === d.dataset.n); ecPerso(r, d.querySelector('.tete, .pied')); d.onpointerenter = () => EC.vise = r.name; d.onpointerleave = () => EC.vise = ''; });
  b.querySelectorAll('[data-o]').forEach(x => ecPerso(hors.find(o => o.name === x.dataset.o), x)); b.querySelectorAll('[data-b]').forEach(x => { const [e, c] = x.dataset.b.split(','); gBlason(x.getContext('2d'), 0, 0, 1, +e, +c); });
  b.querySelector('.dalles').scrollTop = y; ecTourVit(b.querySelector('aside canvas'), R.slice(0, 40), moi);
}

// ====================================================================== le guide des Échos
const ECCHAP = ['Types', 'Raretés', 'Mana et PM', 'Fuite'], ecNom = id => save?.dex?.[id] ? SP[id].name : '?';
const ecEchos = (t, q) => Object.keys(SP).filter(id => SP[id].types.includes(t) && !isBoss(id) && (!q || save?.dex?.[id] && ecPlat(SP[id].name).includes(q))).sort((a, b) => (save?.dex?.[b] ? 1 : 0) - (save?.dex?.[a] ? 1 : 0) || (SP[a].rar || 0) - (SP[b].rar || 0) || (SP[a].fl || 99) - (SP[b].fl || 99));
const ecEcho = (id, vu = save?.dex?.[id]) => `<figure class="${vu ? '' : 'inc'}" data-e="${id}"><canvas width="64" height="64"></canvas><figcaption>${vu ? esc(SP[id].name) : 'Pas croisé'}</figcaption></figure>`;
// un paysage à l'encre et à l'eau, aux couleurs du type
function ecBande(cv, t) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height, [a, b, d, p] = ECTON[t], s = Object.keys(TYPES).indexOf(t) * 13 + 3; ctTrame(c, 0, 0, w, h, [p, mxh(p, a, .6), mxh(p, b, .32)]);
  const soleil = w * (.62 + ecH(s, 1) * .2); ctEllipse(c, soleil, h * .36, 8, 8, mxh(p, a, .9));
  [[.5, .34, 15], [.66, .56, 9], [.86, .85, 22]].forEach(([y0, k, f], n) => { const col = mxh(p, n > 1 ? d : b, k); for (let x = 0; x < w; x++) { let y = h * y0 - (ecN(x / f + s, n + s) - .3) * h * .4; if (t === 'roche' || t === 'metal') y = Math.round(y / 4) * 4; if (t === 'glace' || t === 'foudre') y -= Math.abs((x + s) % 14 - 7) * .7 * (n < 2 ? 1 : .2); rc(c, x, y, 1, h, col); if (n < 2) rc(c, x, y, 1, 1, mxh(col, d, .4)); if (n === 1 && (t === 'plante' || t === 'normal' || t === 'ombre' || t === 'poison') && x % 6 === 0) { const g = 5 + ecH(x, s) * 8; for (let j = 0; j < g; j++) rc(c, x - j * .25, y - g + j, 1 + j * .5, 1, mxh(p, d, .55)); } } });
  for (let i = 0; i < 26; i++) { const x = ecH(i, s) * w, y = ecH(i, s + 1) * h * .7; t === 'eau' ? rc(c, x, h * .7 + y * .3, 5, 1, a) : t === 'vent' ? rc(c, x, y, 9, 1, mxh(p, b, .5)) : rc(c, x, y, i % 5 ? 1 : 2, 1, i % 2 ? a : mxh(p, b, .7)); }
}
const ecJauge = (v, col) => `<i class="jg"><em style="width:${v}%;background:${col}"></em></i>`;
function typeGuide() {
  ecMatieres(); const b = openWin('Guide des Échos', true, true), R = CFG.rarity, F = CFG.flee, c = CFG.mana.cost, pc = v => Math.round(v * 100), tete = save?.team?.[0]; $('#win').dataset.mat = 'papier'; EC.gt = EC.gq = '';
  const note = (a, t) => `<li><b>${a}</b><span>${t}</span></li>`;
  b.innerHTML = `<div class="gui"><aside><nav>${ECCHAP.map((n, i) => `<button type="button" data-ch="${i}">${ico(['team', 'gem4', 't_eau', 'boot'][i], ecCols(i === 1 ? ECGEM[4] : ECTON.eau))}<span>${n}</span></button>`).join('')}</nav>${tete ? `<div class="lead"><canvas width="98" height="44"></canvas><div class="ex">${ecEcho(tete.id, 1)}</div><p>${esc(nm(tete))} ouvre la marche. Il craint :</p><div class="pu">${weakTo(SP[tete.id].types).map(t => ecPuce(t, 'button')).join('') || 'rien'}</div></div>` : ''}<blockquote>« Regarde d'abord ce qu'il craint. Ensuite seulement, lève ta lanterne. »<cite>Papa</cite></blockquote></aside>
  <section><div class="outils"><label class="cherche">${ico('loupe')}<input type="text" maxlength="20" placeholder="Type ou Écho croisé" aria-label="Type ou Écho croisé" autocomplete="off" spellcheck="false"></label><div class="filtre">${Object.keys(TYPES).map(t => `<button type="button" data-ft="${t}" title="${TYPES[t][0]}" aria-label="${TYPES[t][0]}">${ecType(t)}</button>`).join('')}</div></div>
  <div class="pages" tabindex="-1">
    <article data-c="0"><h3>Les types</h3><div class="trois"><p>${ico('sword')}<b>Fort contre</b><span>Le coup fait deux fois plus mal.</span>${ecJauge(100, '#c8562e')}</p><p>${ico('t_normal', ecCols(ECTON.normal))}<b>Normal</b><span>Le coup fait ce qu'il doit faire.</span>${ecJauge(50, '#a89a70')}</p><p>${ico('bouclier', ecCols(ECTON.metal))}<b>Résiste</b><span>Le coup fait moitié moins mal.</span>${ecJauge(25, '#7e8e92')}</p></div><div class="cartes-t"></div></article>
    <article data-c="1"><h3>Les raretés</h3><p>Plus un Écho est rare, plus il est fort, plus il se cache, et plus il est dur à capturer.</p><div class="gemmes">${R.names.map((n, i) => { const id = Object.keys(SP).filter(k => (SP[k].rar || 0) === i && !isBoss(k)).sort((x, y) => (save?.dex?.[y] ? 1 : 0) - (save?.dex?.[x] ? 1 : 0))[0]; return `<div style="--g:${ECGEM[i][1]}"><span class="gr">${ecGem(i)}</span><b>${n}</b>${id ? ecEcho(id) : ''}<small>Capture ${pc(R.catch[i])} %</small>${ecJauge(pc(R.catch[i]), ECGEM[i][1])}</div>`; }).join('')}</div><p class="nb">Un Légendaire se capture environ cinq fois moins bien qu'un Commun. Fatigue-le d'abord, et sors une meilleure lanterne.</p></article>
    <article data-c="2"><h3>Mana et PM</h3><p>Les petits coups sont gratuits. Les gros puisent dans les PM de ton Écho.</p><div class="pm"><div class="fiole"><canvas width="44" height="64"></canvas></div><ul class="couts">${[[40, 'Petit coup'], [70, 'Gros coup'], [95, 'Très gros coup']].map(([p, n]) => `<li><b>${n}</b>${ecJauge(Math.max(3, c(p) / 16 * 100), '#3f7d9c')}<span>${c(p) ? `${c(p)} PM` : 'gratuit'}</span></li>`).join('')}<li><b>Attaque à effet</b>${ecJauge(CFG.mana.status / 16 * 100, '#8c5286')}<span>${CFG.mana.status} PM</span></li></ul><ul class="notes">${note(`+${CFG.mana.regen} PM`, 'à chaque tour de combat')}${note('Plein', 'après un vrai repos')}${note('Éther', 'à boire quand la Tour est encore haute')}</ul></div></article>
    <article data-c="3"><h3>La fuite</h3><p>Fuir fait disparaître un Écho sauvage, sans expérience ni butin.</p><div class="pas">${[['De ton niveau', 100, '#568a48', 'Tu passes toujours.'], [`${F.freeGap} niveaux de plus`, pc(F.first), '#c89a2c', 'Il te surveille.'], ['Après une fuite', pc(F.first - F.drop), '#c87a2c', `Chaque fuite récente enlève ${pc(F.drop)} %, oubliée en une minute.`], ['Au pire', pc(F.min), '#c8562e', 'Jamais moins.']].map(([n, v, col, s]) => `<div><b>${n}</b><strong>${v} %</strong>${ecJauge(v, col)}<small>${s}</small></div>`).join('')}</div><ul class="notes">${note('Raté', "l'ennemi frappe une fois, et tu ne peux plus fuir pendant ce combat")}${note('Impossible', 'face à un gardien de la Tour ou à un dresseur')}${note('Il reste là', "s'il garde un coffre ou un passage")}</ul></article></div></section></div>`;
  const pg = b.querySelector('.pages'), arts = [...b.querySelectorAll('article')], nav = [...b.querySelectorAll('[data-ch]')], inp = b.querySelector('input');
  const suit = () => { const y = pg.scrollTop + pg.clientHeight * .4; let k = 0; arts.forEach((a, i) => { if (a.offsetTop <= y) k = i; }); if (pg.scrollTop + pg.clientHeight >= pg.scrollHeight - 4) k = 3; if (EC.gt || EC.gq) k = 0; nav.forEach((n, i) => n.classList.toggle('on', i === k)); EC.ch = k; };
  EC.va = i => { i = Math.max(0, Math.min(3, i)); if (i !== 0 || EC.gt || EC.gq) { EC.gt = EC.gq = inp.value = ''; ecTypes(); } sfx('menu.ogg', .3); pg.scrollTo({ top: i ? arts[i].offsetTop + 8 : 0, behavior: SET.calme ? 'auto' : 'smooth' }); };
  pg.onscroll = EC.suit = suit; nav.forEach((n, i) => n.onclick = () => EC.va(i)); inp.oninput = () => { EC.gq = inp.value; EC.gt = ''; ecTypes(); };
  b.querySelector('.gui').addEventListener('click', e => { const x = e.target.closest('[data-ft], [data-type]'); if (!x) return; const t = x.dataset.ft || x.dataset.type; EC.gt = EC.gt === t ? '' : t; EC.gq = inp.value = ''; sfx('menu.ogg', .3); ecTypes(); });
  const f = b.querySelector('.fiole canvas').getContext('2d'), dans = (x, y) => y < 14 ? Math.abs(x - 19.5) < 6 : Math.hypot((x - 19.5) / 19, (y - 38) / 21) < 1; // fiole de mana
  ecPeint(f, 2, 4, 40, 58, (x, y) => dans(x, y) ? y < 5 ? .95 : y < 26 ? .78 + ecN(x / 4, y / 4) * .1 : .62 - (y - 26) / 70 + (x < 12 ? .18 : 0) - (y < 28 ? -.2 : 0) : null, ['#24506c', '#336a88', '#3f7d9c', '#7fb8cc', '#dcecdf', '#f6f2dc'], '#2a2018'); for (const [x, y] of [[14, 44], [26, 38], [20, 52], [30, 48]]) rc(f, x, y, 2, 2, '#bfe6f0'); rc(f, 15, 1, 14, 5, '#2a2018'); rc(f, 16, 2, 12, 3, '#a9764e');
  if (tete) ecBande(b.querySelector('.lead canvas'), SP[tete.id].types[0]); ecTypes();
}
function ecTypes() {
  const b = ecWin('gui'); if (!b) return; const q = ecPlat(EC.gq.trim()), T = Object.keys(TYPES).filter(t => EC.gt ? t === EC.gt : !q || ecPlat(TYPES[t][0]).includes(q) || ecEchos(t, q).length), h = b.querySelector('.cartes-t'), seul = T.length === 1; b.classList.toggle('tri', !!(EC.gt || q));
  b.querySelectorAll('[data-ft]').forEach(x => x.classList.toggle('on', x.dataset.ft === EC.gt));
  const li = (ic, n, l) => `<div class="li">${ic}<b>${n}</b><span>${l.length ? l.map(t => ecPuce(t, 'button')).join('') : '<em>rien</em>'}</span></div>`;
  h.classList.toggle('seul', seul); const carte = (t, gros) => { const trouve = q && !ecPlat(TYPES[t][0]).includes(q) ? ecEchos(t, q) : ecEchos(t); return `<div class="ct ${gros ? 'prin' : ''}" style="--t:${ECTON[t][3]};--td:${ECTON[t][2]}"><div class="ban"><canvas width="${gros ? 440 : 180}" height="44" data-ban="${t}"></canvas><span class="md">${ecType(t)}</span><h4>${TYPES[t][0]}</h4></div><div class="ex">${trouve.slice(0, gros ? 8 : 3).map(ecEcho).join('')}</div>${li(ico('sword'), 'Fort contre', STRONG[t])}${li(ico('fele'), 'Craint', weakTo([t]))}${li(ico('bouclier', ecCols(ECTON.metal)), 'Résiste à', resists([t]))}</div>`; }, peur = seul ? weakTo(T) : [];
  h.innerHTML = T.map(t => carte(t, seul)).join('') + (peur.length ? `<h3>Ce qu'il craint</h3>${peur.map(t => carte(t)).join('')}` : '') || `<p class="aucun">${ico('page')}<b>Cette page n'existe pas encore.</b><span>Cherche un type, ou le nom d'un Écho que tu as déjà croisé.</span></p>`;
  h.querySelectorAll('[data-ban]').forEach(x => ecBande(x, x.dataset.ban)); if (EC.gt || q) b.querySelector('.pages').scrollTop = 0; EC.suit();
  b.querySelectorAll('[data-e]').forEach(async f => { const id = f.dataset.e, cv = f.querySelector('canvas'); if (cv.dataset.ok) return; cv.dataset.ok = 1; await loadMon(id); if (!cv.isConnected) return; const c = cv.getContext('2d'); c.drawImage(monSheet(id), 0, 0, 64, 64, 0, 0, 64, 64); if (f.classList.contains('inc')) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#8a7650'; c.fillRect(0, 0, 64, 64); } });
}

// ---------- branchement et clavier
const _openInfoE = openInfo;
openInfo = w => w === 'rec' ? openRank() : w === 'guide' ? typeGuide() : _openInfoE(w); ICONS.guide ||= ICONS.page;
addEventListener('keydown', e => {
  const s = ecWin('sac'), r = ecWin('cla'), u = ecWin('gui'); if (!s && !r && !u || e.ctrlKey || e.altKey || e.metaKey) return; const k = keyOf(e), fin = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.target.tagName === 'INPUT') { if (!e.target.closest('#win')) return; if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'Enter') { if (e.key === 'Escape' && !e.target.value) { fin(); return closeWin(); } if (e.key === 'Escape') { e.target.value = ''; e.target.oninput(); } e.target.blur(); return fin(); } return e.stopImmediatePropagation(); }
  const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1], dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k];
  if (s) {
    if (n && n <= POCKETS.length + 1) { ecOnglet(n - 1); return fin(); } if (k === 'w_bag') { if (!e.repeat) closeWin(); return fin(); }
    if (dir) { const l = [...s.querySelectorAll('[data-k]')], i = l.findIndex(x => x.dataset.k === EC.sel), co = getComputedStyle(s.querySelector('.poches')).gridTemplateColumns.split(' ').length; if (l.length) { const j = i + dir[0] + dir[1] * co; if (l[j]) ecPrend(l[j].dataset.k); else if (dir[1] > 0 && Math.floor(i / co) < Math.floor((l.length - 1) / co)) ecPrend(l.at(-1).dataset.k); } return fin(); }
    if ((k === 'enter' || k === 'a') && (e.target.tagName !== 'BUTTON' || e.target.dataset.k === EC.sel)) { if (!e.repeat) ecUtilise(); return fin(); }
  } else {
    const z = s || (r ? r.querySelector('.dalles') : u.querySelector('.pages')); if (r && k === 'w_rec') { if (!e.repeat) closeWin(); return fin(); }
    if (u && n && n < 5) { EC.va(n - 1); return fin(); } if (u && dir?.[0]) { EC.va((EC.ch || 0) + dir[0]); return fin(); }
    if (dir || e.key === 'PageDown' || e.key === 'PageUp') { z.scrollBy({ top: dir ? dir[1] * 90 : (e.key === 'PageDown' ? 1 : -1) * z.clientHeight * .85, behavior: SET.calme ? 'auto' : 'smooth' }); return fin(); }
  }
}, true);

// ---------- fenêtres sans clavier à elles (équipe, réserve, quêtes, bénédictions, guilde, crédits) : les flèches vont au bouton le plus proche, sinon la page défile
const ecBoutons = () => [...document.querySelectorAll('#win .panel :is(button, a[href], summary)')].filter(b => b.offsetParent && !b.disabled);
addEventListener('keydown', e => {
  const w = $('#win'); if (w.classList.contains('hidden') || w.dataset.kind !== 'info' || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || w.querySelector('.sac, .cla, .gui, .cm, .setw, .bib')) return;
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[keyOf(e)]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation();
  const l = ecBoutons(), a = l.includes(document.activeElement) ? document.activeElement : null, r = a?.getBoundingClientRect(), b0 = w.querySelector('.wbody'); let v = null, m = 1e9;
  if (!a) v = l.find(b => b.matches('.on, [aria-selected=true]')) || l.find(b => !b.matches('.x')); else for (const b of l) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = (q.left + q.right - r.left - r.right) / 2, dy = (q.top + q.bottom - r.top - r.bottom) / 2, av = dx * d[0] + dy * d[1], c = d[0] ? Math.max(0, Math.max(q.top - r.bottom, r.top - q.bottom)) + Math.abs(dy) * .3 : Math.max(0, Math.max(q.left - r.right, r.left - q.right)) + Math.abs(dx) * .3; if (av < 8 || d[0] && c > 60 + Math.abs(dy) * .3) continue; if (av + c * 2 < m) { m = av + c * 2; v = b; } }
  if (v) { v.focus(); v.scrollIntoView({ block: 'nearest' }); sfx('menu.ogg', .15); } else if (d[1]) { const z = [...w.querySelectorAll('.quests, .wbody')].find(x => x.scrollHeight > x.clientHeight + 2) || b0; z.scrollBy({ top: d[1] * 90, behavior: SET.calme ? 'auto' : 'smooth' }); }
}, true);

// Échos d'Aubrume : interface « carnet du père ». Icônes 16x16, matière de chaque fenêtre, écran titre.
// Chargé avant hud.js. Les styles sont dans carnet.css, les cadres dans img/ui (tools/ui.py).

// ---------- icônes : on dessine les couleurs, le contour d'encre est ajouté tout seul
const ICOL = { p: '#efe4c8', P: '#c5b184', i: '#2a2018', c: '#7fe7d2', C: '#3fa596', g: '#a9764e', G: '#6b4630', s: '#a3b3b7', S: '#61757d', o: '#c9a45c', r: '#d8452f', R: '#8f3324', v: '#8a62cc', V: '#c9b0ff', w: '#fffaf0' };
const ICO = {
  quest: ['.ggggggggggg', 'oggggggggggg', '.gpppppppppg', 'ogpiiiiiippg', '.gpppppppppg', 'ogpiiiippppg', '.gpppppppppg', 'oggggggggggg', '.ggggggggggg', 'oggggccggggg', '.GGGGGGGGGGG'],
  team: ['c..........c', 'cc........cc', 'ccc.cccc.ccc', 'cccccccccccc', 'cccccccccccc', 'cciicccciicc', 'cciicccciicc', 'cccccccccccc', 'ccccciiccccc', '.cccccccccc.', '..CCCCCCCC..'],
  bag: ['....gggg....', '...g....g...', '.gggggggggg.', 'gggggggggggg', 'gGGGGGGGGGGg', 'gggggccggggg', 'gggggccggggg', 'gppppppppppg', 'gpPPPPPPPPpg', 'gppppppppppg', '.GGGGGGGGGG.'],
  box: ['.....gg.....', '....gggg....', '...gggggg...', '..gggggggg..', '.gggggggggg.', 'gggggggggggg', '.pppppppppp.', '.pccppppGGp.', '.pccppppGGp.', '.pppppppGGp.', '.PPPPPPPGGP.'],
  bless: ['pppppppppp', 'pppppppppp', 'ppppCCpppp', 'ppppCCpppp', 'pCCCCCCCCp', 'ppCCCCCCpp', 'pppCCCCppp', 'ppCCCCCCpp', 'ppCCppCCpp', 'pppppppppp', 'PPPPPPPPPP'],
  rec: ['..s.ss.s..', '..ssssss..', '..SSSSSS..', '...ssss...', '...sccs...', '...sccs...', '...ssss...', '..ssssss..', '..ssccss..', '..ssccss..', '.ssssssss.', 'SSSSSSSSSS'],
  voy: ['...ssssss...', '..sppppppS..', '.sppppppppS.', 'sppppCCppppS', 'sppppCCppppS', 'spppCCCCpppS', 'spppiiiipppS', 'sppppiippppS', 'sppppiippppS', '.sppppppppS.', '..sppppppS..', '...SSSSSS...'],
  set: ['....ssss....', '.ss.ssss.ss.', '.ssssssssss.', '..ssssssss..', 'sssss..sssss', 'ssss....ssss', 'ssss....ssss', 'sssss..sssss', '..ssssssss..', '.ssssssssss.', '.SS.SSSS.SS.', '....SSSS....'],
  map: ['pppPppppPppp', 'pppPppppPppp', 'pCpPpiipPppp', 'pCCPppppPpsp', 'ppCPCpppPsss', 'pppPCCppPpsp', 'pppPpCppPppp', 'pppPppppPppp', 'PPPPPPPPPPPP'],
  sword: ['..........ss', '.........sss', '........sss.', '.......sss..', '......sss...', 'g....sss....', 'gg..sss.....', '.ggsss......', '..ggs.......', '.GGgg.......', 'GGG.gg......', 'GG..........'],
  boot: ['.gggg.......', '.gggg.......', '.GGGG.......', '.gggg.......', '.gggg.......', '.ggggg......', '.gggggggg...', '.gggggggggg.', '.GGGGGGGGGG.'],
  chest: ['.gggggggggg.', 'gggggggggggg', 'gggggggggggg', 'GGGGccccGGGG', 'gggggccggggg', 'gggggccggggg', 'gggggggggggg', 'gggggggggggg', 'GGGGGGGGGGGG'],
  portal: ['...ssssss...', '..ssvvvvss..', '.ssvVVVVvss.', '.svVVppVVvs.', '.svVppppVvs.', '.svVppppVvs.', '.svVVppVVvs.', '.svvVVVVvvs.', '.svvvvvvvvs.', '.ssvvvvvvss.', 'SSSSSSSSSSSS'],
  heart: ['.rrr..rrr.', 'rrrrrrrrrr', 'rwwrrrrrrr', 'rwrrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....RR....'],
  potion: ['...gggg...', '...gggg...', '....pp....', '....pp....', '...pppp...', '..pccccp..', '.pccwcccp.', '.pcwccccp.', '.pccccccp.', '.pCCCCCCp.', '..pppppp..'],
  bed: ['g...........', 'g...........', 'gpppp.......', 'gpppcccccccc', 'gccccccccccc', 'gCCCCCCCCCCC', 'gggggggggggg', 'g..........g', 'g..........g'],
  coin: ['..oooooo..', '.owwooooo.', 'owwooooooo', 'owoooGGooo', 'oooooGGooo', 'oooooGGooo', 'oooooGGooo', 'oooooooooo', '.oooooooo.', '..oooooo..'],
  crown: ['c...cc...c', 'cc.cccc.cc', 'cccccccccc', 'cccccccccc', 'cwccwwccwc', 'cccccccccc', 'CCCCCCCCCC'],
  star: ['.....cc.....', '.....cc.....', '....cccc....', 'cccccccccccc', '.cccccccccc.', '..cccccccc..', '...cccccc...', '..cccccccc..', '..ccc..ccc..', '.cc......cc.'],
  todo: ['PPPPPPPP', 'PppppppP', 'PppppppP', 'PppppppP', 'PppppppP', 'PppppppP', 'PppppppP', 'PPPPPPPP'],
  ok: ['.........C', '........CC', '.......CCC', 'C.....CCC.', 'CC...CCC..', 'CCC.CCC...', '.CCCCC....', '..CCC.....', '...C......'],
  plume: ['.........pp.', '.......pppp.', '......ppppP.', '.....ppPpP..', '....ppPppP..', '...ppPppP...', '...pPppP....', '..iPppP.....', '..iPPP......', '.ii.........', 'ii..........'],
  porte: ['.SSSSSSSS.', '.SGggggGS.', '.SGggggGS.', '.SGggggGS.', '.SGggggGS.', '.SGgggcGS.', '.SGgggcGS.', '.SGggggGS.', '.SGggggGS.', '.SGggggGS.', 'SSSSSSSSSS'],
  casque: ['...pppppp...', '..pP....Pp..', '.pP......Pp.', '.p........p.', '.p........p.', 'Scc......ccS', 'Scc......ccS', 'Scc......ccS', 'SCC......CCS', '.CC......CC.'],
  info: ['...cccc...', '..cccccc..', '.ccc..ccc.', 'cccccccccc', 'cccc..cccc', 'cccc..cccc', 'cccc..cccc', '.ccc..ccc.', '..cccccc..', '...CCCC...'],
  sauve: ['ggggggggggg.', 'gGppppppGgg.', 'gGpiiiipGgg.', 'gGppppppGgg.', 'gGpiiippGgg.', 'gGppppppGgg.', 'ggggggggggg.', 'gggcccccggg.', 'gggcCCCcggg.', 'GGGGGGGGGGG.'],
  stop: ['..rrrrrr..', '.rrrrrrrr.', 'rrwwrrwwrr', 'rrwwwwwwrr', 'rrrwwwwrrr', 'rrrwwwwrrr', 'rrwwwwwwrr', 'rrwwrrwwrr', '.rrrrrrrr.', '..RRRRRR..'],
  alerte: ['.....rr.....', '....rrrr....', '....rwwr....', '...rrwwrr...', '...rrwwrr...', '..rrrwwrrr..', '..rrrrrrrr..', '.rrrrwwrrrr.', '.rrrrrrrrrr.', 'RRRRRRRRRRRR'],
  gens: ['..pp........', '.pppp..ss...', '.pppp.ssss..', '..pp..ssss..', '.cccc..ss...', 'cccccc.SSS..', 'cccccc.SSSS.', 'cccccc.SSSS.', 'CCCCCC.SSSS.'],
  plus: ['.CCC..CCC..CCC.', '.ccc..ccc..ccc.', '.ccc..ccc..ccc.', '.ccc..ccc..ccc.'].map(r => r.slice(1, 14)),
  lamp: ['....ss....', '...s..s...', '..gggggg..', '..gccccg..', '..gcwwcg..', '..gcwwcg..', '..gccccg..', '..gggggg..', '...GGGG...'],
};
const ICOX = ['ff....ff', 'fff..fff', '.ffffff.', '..ffff..', '..ffff..', '.ffffff.', 'fff..fff', 'ff....ff'];
function ico(name, cols = {}) {
  const r = ICO[name] || ICO.star, w = r[0].length, ox = (16 - w) >> 1, oy = (16 - r.length) >> 1, at = (x, y) => { const k = r[y]?.[x]; return k && k !== '.' ? k : ''; };
  let s = '';
  for (let y = -1; y <= r.length; y++) for (let x = -1, run = 0; x <= w; x += run) { // un rectangle par suite de pixels de même couleur
    const col = x => { const k = at(x, y); return k ? cols[k] || ICOL[k] : x <= w && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) ? '#14100c' : ''; }, c = col(x);
    run = 1; while (x + run <= w && col(x + run) === c) run++;
    if (c) s += `<rect x="${x + ox}" y="${y + oy}" width="${run}" height="1" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}

// ---------- matière et icône de chaque fenêtre, d'après son titre
const MATS_WIN = [
  [/^Quêtes/, 'papier', 'quest'], [/^Équipe/, 'papier', 'team'], [/^Bestiaire|^Guide/, 'papier', 'quest'], [/^Crédits|^Ton dresseur|^Ton premier/, 'papier', ''],
  [/^Carte/, 'parchemin', 'map'], [/^Voyager|^Quitter la tour|^Sortir de la tour/, 'parchemin', 'voy'],
  [/^Classement/, 'pierre', 'rec'], [/gardien|^Tour|palier|^Et maintenant|^Le choix|Autel|runes/i, 'pierre', ''],
  [/^Sac/, 'bois', 'bag'], [/^Réserve/, 'bois', 'box'], [/^Réglages/, 'brume', 'set'], [/^Boutique|^Marchand|^Vendre|^Garde-robe|^Tailleur|^Carnet de|repos|hutte|^Maison/i, 'bois', ''],
  [/^Bénédictions/, 'brume', 'bless'],
];
const _openWinC = openWin;
openWin = function (title, ...a) {
  const b = _openWinC(title, ...a), w = $('#win'), m = MATS_WIN.find(([r]) => r.test(title)) || [0, 'brume', ''];
  w.dataset.mat = m[1]; w.querySelector('.wi').innerHTML = m[2] ? ico(m[2]) : ''; b.scrollTop = 0; b.className = 'wbody';
  return b;
};
$('#win .x').innerHTML = `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${ICOX.map((r, y) => [...r].map((k, x) => k === 'f' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="currentColor"/>` : '').join('')).join('')}</svg>`;

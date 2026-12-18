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
  [/^Sac/, 'bois', 'bag'], [/^Réserve/, 'bois', 'box'], [/^Réglages/, 'bois', 'set'], [/^Boutique|^Marchand|^Vendre|^Garde-robe|^Tailleur|^Carnet de|repos|hutte|^Maison/i, 'bois', ''],
  [/^Bénédictions/, 'brume', 'bless'],
];
const _openWinC = openWin;
openWin = function (title, ...a) {
  const b = _openWinC(title, ...a), w = $('#win'), m = MATS_WIN.find(([r]) => r.test(title)) || [0, 'brume', ''];
  w.dataset.mat = m[1]; w.querySelector('.wi').innerHTML = m[2] ? ico(m[2]) : ''; b.scrollTop = 0; b.className = 'wbody';
  return b;
};
$('#win .x').innerHTML = `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${ICOX.map((r, y) => [...r].map((k, x) => k === 'f' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="currentColor"/>` : '').join('')).join('')}</svg>`;

// ---------- écran titre : la Tour sort du village et se perd dans la brume, au-delà du haut de l'écran
(() => {
  const cvT = $('#tcv'), x = cvT.getContext('2d'); let W = 0, H = 0, back = null, wins = [], mist = [];
  const R = (c, X, Y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h)); };
  function build() {
    const S = Math.max(2, Math.round(innerWidth / 480)); W = cvT.width = Math.ceil(innerWidth / S); H = cvT.height = Math.ceil(innerHeight / S);
    const rnd = rng(41); back = mkCanvas(W, H); const c = back.getContext('2d'), sky = ['#0d1b22', '#10242c', '#142f37', '#1a3c44', '#224c53', '#2d5f64'], hb = H * .84 / sky.length;
    sky.forEach((col, i) => { R(c, 0, i * hb, W, H, col); if (i) for (let y = 0; y < 8; y++) for (let X = y % 2; X < W; X += y < 3 ? 2 : y < 6 ? 4 : 8) R(c, X, i * hb - y - 1, 1, 1, col); });
    for (let i = 0; i < 60; i++) R(c, rnd() * W, rnd() * H * .45, 1, 1, i % 5 ? '#4f7077' : '#b9d6d3');
    const hill = (y0, amp, k, col) => { for (let X = 0; X < W; X++) R(c, X, y0 + Math.sin(X / k) * amp + Math.sin(X / k * 2.7 + 1) * amp * .4, 1, H, col); };
    hill(H * .74, 9, 60, '#1d444a'); hill(H * .8, 6, 37, '#173840');
    // la Tour
    const cx = Math.round(W * (W < H ? .68 : .73)), base = Math.round(H * .88); wins = [];
    for (let y = base, f = 0; y > -10; f++) {
      const h = 25, w = Math.round(Math.max(17, 34 - f * 1.5)), top = y - h;
      R(c, cx - w, top, w * 2, h, '#31464e'); R(c, cx - w, top, 3, h, '#4b656d'); R(c, cx - w + 3, top, 2, h, '#3c545c'); R(c, cx + w - 7, top, 7, h, '#233840');
      R(c, cx - w - 2, top, w * 2 + 4, 3, '#4b656d'); R(c, cx - w - 2, top + 3, w * 2 + 4, 1, '#14262d');
      for (let i = 0; i < 16; i++) R(c, cx - w + 6 + rnd() * (w * 2 - 18), top + 5 + Math.floor(rnd() * 5) * 4, 4, 1, rnd() < .5 ? '#283d45' : '#3b525a');
      if (f) for (const d of f % 2 ? [-.45, .35] : [-.05]) { const X = Math.round(cx + d * w) - 2; R(c, X - 1, top + 8, 6, 11, '#14262d'); wins.push([X, top + 9, f, rnd()]); }
      y = top;
    }
    R(c, cx - 9, base - 20, 18, 20, '#14262d'); R(c, cx - 7, base - 18, 14, 18, '#3fa596'); R(c, cx - 4, base - 14, 8, 14, '#7fe7d2');
    hill(H * .87, 3, 45, '#102a31');
    // le village : toits de bois, une seule fenêtre encore allumée
    const house = (X, w, h, lit) => { const y = H * .885; R(c, X, y - h, w, h + 6, '#0a1a20'); for (let i = 0; i < w / 2 + 3; i++) R(c, X - 3 + i, y - h - i * .8, w + 6 - i * 2, 1, i % 3 ? '#2b5158' : '#1f4047'); if (lit) { R(c, X + w / 2 - 2, y - h + 4, 4, 5, '#efe4c8'); R(c, X + w / 2, y - h + 4, 1, 5, '#0e2228'); } };
    house(cx - 118, 24, 15); house(cx - 82, 20, 12, 1); house(cx + 66, 26, 14); house(cx + 104, 18, 12);
    hill(H * .9, 2, 30, '#0a171c');
    // quelqu'un regarde, lanterne à la main
    const px = cx - 48, py = Math.round(H * .895); R(c, px, py - 10, 4, 4, '#0a171c'); R(c, px - 1, py - 6, 6, 7, '#0a171c'); R(c, px + 5, py - 5, 3, 1, '#0a171c'); wins.push([px + 7, py - 4, -1, 0]);
    mist = [0, 1, 2, 3, 4].map(i => { const m = mkCanvas(220, 30), q = m.getContext('2d'); for (let k = 0; k < 9; k++) { const ex = 30 + rnd() * 160, ew = 24 + rnd() * 34, ey = 13 + rnd() * 10; for (let y = -6; y <= 6; y++) { const w = ew * Math.sqrt(1 - (y / 7) ** 2); R(q, ex - w, ey + y, w * 2, 1, '#8fbcb8'); } } return { m, x: rnd() * W * 1.4, y: H * [.02, .2, .58, .74, .84][i], v: .05 + rnd() * .07, a: [.3, .14, .12, .18, .12][i], k: i ? 1 : 2 }; });
  }
  function step() {
    setTimeout(() => requestAnimationFrame(step), 40); if ($('#title').classList.contains('hidden')) return;
    const S = Math.max(2, Math.round(innerWidth / 480)); if (!back || W !== Math.ceil(innerWidth / S) || H !== Math.ceil(innerHeight / S)) build();
    const t = performance.now() / 1000; x.globalAlpha = 1; x.drawImage(back, 0, 0);
    for (const [X, Y, f, r] of wins) {
      if (f < 0) { const k = .7 + Math.sin(t * 2.2) * .3; for (const [q, a] of [[9, .08], [6, .12], [3, .25]]) { x.globalAlpha = a * k; R(x, X - q + 1, Y - q + 1, q * 2, q * 2, '#7fe7d2'); } x.globalAlpha = 1; R(x, X, Y, 2, 3, '#dcfff7'); continue; }
      const on = Math.sin(t * .35 + r * 20 + f) > -.35; if (!on) { R(x, X, Y, 4, 9, '#1d3a42'); continue; }
      x.globalAlpha = .12; R(x, X - 3, Y - 3, 10, 15, '#7fe7d2'); x.globalAlpha = 1; R(x, X, Y, 4, 9, '#7fe7d2'); R(x, X, Y, 1, 9, '#3fa596'); R(x, X + 1, Y + 4, 3, 1, '#3fa596');
    }
    for (const m of mist) { const w = 220 * m.k, span = W + w; x.globalAlpha = m.a; for (let i = 0; i < 3; i++) x.drawImage(m.m, Math.round((m.x + t * m.v * 25 + i * span / 3) % span - w), Math.round(m.y - (m.k - 1) * 20), w, 30 * m.k); }
    for (let i = 0; i < 34; i++) {
      const a = (i * 7919 % 997) / 997, b = (i * 6151 % 991) / 991, X = a * W + Math.sin(t * .4 + i) * 14, Y = H * (.35 + b * .55) + Math.cos(t * .5 + i * 2) * 8, k = Math.sin(t * 1.3 + i * 1.9); if (k < -.2) continue;
      x.globalAlpha = .14; R(x, X - 2, Y - 2, 5, 5, '#7fe7d2'); x.globalAlpha = Math.min(1, .5 + k); R(x, X, Y, 1, 1, '#dcfff7');
    }
    x.globalAlpha = 1;
  }
  step();
})();

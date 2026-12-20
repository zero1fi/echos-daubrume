// Échos d'Aubrume : le casino du PC. Il se joue avec les pièces du jeu, jamais avec de l'argent réel.
// CAR : les règles et les chances, sans affichage (tests/cas/casino.js les vérifie). CAG : un objet par jeu. Le cadre et les fenêtres sont dans pc.js.

// ---------- règles : la maison garde 2 % en moyenne, un peu plus à la roulette et aux rouleaux
const CAR = (() => {
  const R = { rtp: .98, gainMax: 25000, min: 10, u: () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } };
  const f2 = v => Math.floor(v * 100 + 1e-9) / 100, n = k => Math.floor(R.u() * k), C = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = r * (a - b + i) / i; return b < 0 || b > a ? 0 : r; };
  R.n = n; R.mise = best => 100 + 10 * (best || 0); // mise la plus haute, elle suit le record dans la Tour
  R.gain = (m, x) => Math.min(R.gainMax, Math.floor(m * x + 1e-9));
  R.des = chance => f2(100 * R.rtp / chance);
  R.saut = () => Math.max(1, f2(R.rtp / (1 - R.u()))); // limbo et envol : une chance de rtp / x d'atteindre x
  R.mines = (m, k) => { let x = R.rtp; for (let i = 0; i < k; i++) x *= (25 - i) / (25 - m - i); return f2(x); };
  R.TOURS = [[4, 3], [3, 2], [2, 1]]; R.tour = (d, k) => f2(R.rtp * (R.TOURS[d][0] / R.TOURS[d][1]) ** k);
  // plinko : la case du bord est fixée, la pente est cherchée pour rendre 98 %
  const PL = {}, HAUT = { 8: [5, 12, 26], 12: [9, 30, 150], 16: [15, 100, 900] };
  R.plinko = (l, r) => PL[l + '/' + r] ||= (() => {
    const D = l / 2, bas = [.5, .4, .2][r], ha = HAUT[l][r], P = Array.from({ length: l + 1 }, (_, i) => C(l, i) / 2 ** l); let mieux = null, ec = 9;
    for (let p = .5; p < 16; p += .01) { const t = P.map((_, i) => { const x = bas + (ha - bas) * (Math.abs(i - D) / D) ** p; return x >= 10 ? Math.round(x) : Math.round(x * 10) / 10; }), e = t.reduce((s, x, i) => s + x * P[i], 0); if (e <= .985 && .985 - e < ec) { ec = .985 - e; mieux = t; } }
    return mieux; })();
  R.ROUES = [[0, 1.2, 1.2, 2, 1.2, 0, 1.2, 1.2, 1.2, 0, 1.2, 1.2, 2, 1.2, 0, 1.2, 1.2, 1.2, 0, 1.2], [0, 1.5, 0, 2, 0, 1.5, 0, 2, 0, 5.6, 0, 1.5, 0, 2, 0, 1.5, 0, 2, 0, 0], [19.6, ...Array(19).fill(0)]]; // chaque roue : 20 cases, total 19,6
  // keno : 10 boules sur 40. Le rendement est partagé entre les bons comptes, le plus petit prend ce qui reste
  const KE = {}; R.kenoP = (c, h) => C(c, h) * C(40 - c, 10 - h) / C(40, 10);
  R.keno = c => KE[c] ||= (() => { const b = Math.max(1, Math.ceil(c / 4 + .6)), t = Array(c + 1).fill(0), S = Array.from({ length: c - b + 1 }, (_, i) => .6 ** i), s = S.reduce((a, x) => a + x, 0); let reste = R.rtp; for (let h = c; h > b; h--) { t[h] = Math.min(2000, f2(R.rtp * S[h - b] / s / R.kenoP(c, h))); if (t[h] >= 10) t[h] = Math.floor(t[h]); reste -= t[h] * R.kenoP(c, h); } t[b] = f2(reste / R.kenoP(c, b)); return t; })();
  // roulette à un seul zéro
  R.ROUGE = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]); R.ORDRE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  R.paie = (k, x) => /^n\d/.test(k) ? (+k.slice(1) === x ? 36 : 0) : !x ? 0 : k[0] === 'd' ? (Math.ceil(x / 12) === +k[1] ? 3 : 0) : k[0] === 'c' ? ((x - 1) % 3 + 1 === +k[1] ? 3 : 0) : ({ rouge: R.ROUGE.has(x), noir: !R.ROUGE.has(x), pair: x % 2 === 0, impair: x % 2 === 1, manque: x < 19, passe: x > 18 })[k] ? 2 : 0;
  // cartes : { v: 1 à 13, c: couleur }, tirées d'un sabot sans fin
  R.carte = () => ({ v: 1 + n(13), c: n(4) });
  R.main = l => { let s = 0, a = 0; for (const { v } of l) { s += Math.min(10, v); if (v === 1) a = 1; } return a && s <= 11 ? [s + 10, 1] : [s, 0]; };
  R.bj = l => l.length === 2 && R.main(l)[0] === 21;
  R.hilo = (v, haut) => haut ? (v === 1 ? 12 : 14 - v) / 13 : (v === 13 ? 12 : v) / 13; // chance de « plus haut ou égal » et de « plus bas ou égal » ; strict sur l'as et le roi
  R.hiloBon = (v, w, haut) => haut ? (v === 1 ? w > 1 : w >= v) : (v === 13 ? w < 13 : w <= v);
  // rouleaux : 5 colonnes, 3 rangées, 10 lignes. La lanterne remplace tout. Les gains sont mis à l'échelle pour rendre 96 %
  R.SYM = ['lamp', 'crown', 'star', 'gem3', 'heart', 'coin', 'gem1', 'baie']; const PO = [3, 4, 6, 8, 11, 14, 17, 19], PT = PO.reduce((a, b) => a + b), BA = [[60, 250, 1500], [40, 150, 800], [25, 90, 400], [15, 50, 200], [8, 25, 100], [5, 15, 60], [3, 10, 40], [2, 8, 25]];
  R.LIGNES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1]];
  R.tireSym = () => { let x = R.u() * PT; return PO.findIndex(w => (x -= w) < 0); };
  const ligne = (l, T) => { let b = 0; const s = l.find(x => x) ?? 0; let k = 0; while (k < 5 && (l[k] === s || l[k] === 0)) k++; if (k > 2) b = T[s][k - 3]; let w = 0; while (w < 5 && l[w] === 0) w++; if (w > 2) b = Math.max(b, T[0][w - 3]); return b; };
  let TA; R.gains = () => TA ||= (() => { let e = 0; const l = [0, 0, 0, 0, 0], va = (i, p) => { if (i === 5) { e += p * ligne(l, BA); return; } for (let s = 0; s < 8; s++) { l[i] = s; va(i + 1, p * PO[s] / PT); } }; va(0, 1); const k = .96 / e; R.slotE = v => { let z = 0; const g = (i, p) => { if (i === 5) { z += p * ligne(l, v); return; } for (let s = 0; s < 8; s++) { l[i] = s; g(i + 1, p * PO[s] / PT); } }; g(0, 1); return z; }; return BA.map(r => r.map(x => x * k >= 100 ? Math.round(x * k / 10) * 10 : Math.round(x * k))); })();
  R.rouleaux = () => Array.from({ length: 5 }, () => [R.tireSym(), R.tireSym(), R.tireSym()]);
  R.lit = g => { const T = R.gains(), o = []; R.LIGNES.forEach((L, i) => { const x = ligne(L.map((r, c) => g[c][r]), T); if (x) { const s = L.map((r, c) => g[c][r]); const b = s.find(v => v) ?? 0; let k = 0; while (k < 5 && (s[k] === b || s[k] === 0)) k++; o.push([i, x, k]); } }); return o; }; // x : en mises de ligne, une ligne vaut un dixième de la mise
  // rangs : total misé, part de la marge rendue au joueur
  R.RANGS = [['Étincelle', 0, .05], ['Lueur', 2000, .1], ['Lanterne', 10000, .15], ['Fanal', 40000, .2], ['Phare', 150000, .25], ['Aube', 500000, .3]];
  R.rang = m => R.RANGS.findLastIndex(r => m >= r[1]);
  return R;
})();

Object.assign(ICO, {
  ordi: ['ssssssssssss', 'sCCCCCCCCCCs', 'sCcCCCCCCCCs', 'sCCCcCCCCCCs', 'sCCCCCCCcCCs', 'sCCCCCCCCCCs', 'ssssssssssss', '.SSSSSSSScS.', '....SSSS....', '..ssssssss..'],
  jeton: ['...rrrrrr...', '..rwwrrwwr..', '.rwrrrrrrwr.', 'rwrrppppprwr'.slice(0, 12), 'rrrpprrpprrr', 'rrrprrrrprrr', 'rrrprrrrprrr', 'rrrpprrpprrr', 'rwrrppppprwr'.slice(0, 12), '.rwrrrrrrwr.', '..RwwRRwwR..', '...RRRRRR...'],
  ca_des: ['pppppppppp', 'pppppppppp', 'piipppppPp', 'piippppiPp'.replace('P', 'p'), 'ppppiipppp', 'ppppiipppp', 'ppppppppii'.slice(0, 10), 'pppppppiip', 'pppppppppp', 'PPPPPPPPPP'],
  ca_limbo: ['.....c......', '....ccc.....', '...ccccc....', '..ccccccc...', '.ccc.c.ccc..', '.cc..c..cc..', '.....c......', '....CCC.....', '.....C......', '............', '.....C......'],
  ca_envol: ['..........cc', '.........ccc', '........cc.c', '.......cc...', '......cc....', '.....cc.....', '...ccc......', 'cccc........', '............', 'SSSSSSSSSSSS'],
  ca_mines: ['.....o.ww...', '......o.w...', '.....S......', '...SSSSS....', '..SssSSSS...', '.SsSSSSSSS..', '.SsSSSSSSS..', '.SSSSSSSSS..', '..SSSSSSS...', '...SSSSS....'],
  ca_tour: ['s.ss.s', 'ssssss', '.siis.', '.ssss.', '.scCs.', '.ssss.', '.ssss.', '.scCs.', '.ssss.', 'ssssss', 'SSSSSS'],
  ca_plinko: ['.....r......', '....rrr.....', '.....r......', '............', '....s..s....', '............', '..s..s..s...', '............', 's..s..s..s..', '............', 'cooo..oooc..'],
  ca_roulette: ['...gggggg...', '..grriirrg..', '.grriirriig.', 'gririssriirg'.slice(0, 12), 'giissSSssiig', 'grisSooSsirg', 'grisSooSsirg', 'giissSSssiig', 'gririssriirg'.slice(0, 12), '.griirriirg.', '..giirriig..', '...GGGGGG...'],
  ca_bj: ['pppppp......', 'piippp......', 'pipppprrrrrr', 'pppppprwwwwr', 'ppiipprwrrwr', 'piiiiprwrrwr', 'piiiiprwwwwr', 'ppiipprwrrwr', 'pppppprwwwwr', '......rrrrrr'],
  ca_hilo: ['...cc.......', '..cccc......', '.cccccc.....', '...cc.......', '...cc...rr..', '...cc...rr..', '........rr..', '......rrrrrr', '.......rrrr.', '........rr..'],
  ca_keno: ['ppp.ppp.ppp', 'ppp.pip.ppp', 'ppp.ppp.ppp', '...........', 'ppp.ccc.ppp', 'pip.cic.ppp', 'ppp.ccc.ppp', '...........', 'ppp.ppp.ccc', 'ppp.ppp.cic', 'ppp.ppp.ccc'],
  ca_roue: ['.....ii.....', '....ccii....', '..ccccrrrr..', '.vcccccrrrr.', '.vvccccrrrr.', 'vvvvccrrrppp', 'vvvvoorppppp', '.vvvooccppp.', '.vvooocccpp.', '..oooocccc..', '....oocc....'],
  ca_slots: ['gggggggggg.r', 'gppgppgppg.r', 'gprgpcgprg.s', 'gprgpcgprg.s', 'gppgppgppgss', 'gggggggggg..', 'gGGGGGGGGg..', 'gGGGooGGGg..', 'gggggggggg..'],
  c_0: ['.....ii.....', '....iiii....', '...iiiiii...', '..iiiiiiii..', '.iiiiiiiiii.', '.iiiiiiiiii.', '.iii.ii.iii.', '.....ii.....', '....iiii....'], c_1: ['.rrr..rrr.', 'rrrrrrrrrr', 'rrrrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....'],
  c_2: ['....iiii....', '....iiii....', '....iiii....', '.iii.ii.iii.', 'iiiiiiiiiiii', 'iiiiiiiiiiii', '.iii.ii.iii.', '.....ii.....', '....iiii....'], c_3: ['.....r.....', '....rrr....', '...rrrrr...', '..rrrrrrr..', '.rrrrrrrrr.', '..rrrrrrr..', '...rrrrr...', '....rrr....', '.....r.....'],
});

// ---------- caisse. Le solde est celui des pièces du joueur ; CA.att garde les gains déjà payés mais pas encore montrés
const CA = { g: 'accueil', mise: 10, occ: 0, auto: 0, att: 0, hist: [], o: { des: 50, sens: 1, limbo: 2, envol: 0, mines: 3, tour: 0, lignes: 12, risque: 0, rr: 0 }, S: {} };
const cas = () => { const c = save.cas ||= {}; c.m ||= 0; c.n ||= 0; c.net ||= 0; c.rb ||= 0; c.max ||= 0; return c; };
const caEl = s => document.querySelector('#pcos ' + s), caP = v => Math.round(v).toLocaleString(langue() === 'en' ? 'en-US' : 'fr-FR'), caX = v => '×' + (v >= 1000 ? caP(v) : v.toFixed(2)), caMax = () => CAR.mise(save.best);
const caVis = g => CA.g === g && !!caEl('.cas');
function caSolde() {
  const s = caEl('.csolde b'); if (!s) return; s.textContent = caP((save.coins || 0) - CA.att); const c = cas(), r = CAR.rang(c.m), n = CAR.RANGS[r + 1], a = CAR.RANGS[r];
  caEl('.crang b').textContent = a[0]; caEl('.crang i em').style.width = (n ? (c.m - a[1]) / (n[1] - a[1]) * 100 : 100) + '%'; caEl('.crang').title = n ? `${caP(c.m)} misées, prochain rang à ${caP(n[1])}` : `${caP(c.m)} misées, dernier rang`;
}
const caDit = (t, k = '') => { const e = caEl('.cmsg'); if (e) { e.textContent = t; e.className = 'cmsg ' + k; } };
// prend la mise. Renvoie faux si elle ne passe pas
function caMise(m, jeu, suite) {
  if (!Number.isFinite(m) || m < CAR.min) return caDit(`La mise la plus basse est de ${CAR.min} pièces.`, 'non'), false;
  if (!suite && m > caMax()) return caDit(`Ta mise la plus haute est de ${caP(caMax())} pièces. Elle monte avec ton record dans la Tour.`, 'non'), false;
  if ((save.coins || 0) - CA.att < m) return caDit("Il te manque des pièces pour cette mise.", 'non'), false;
  const c = cas(), b = c.bo; save.coins -= m; c.m += m; c.net -= m; if (!suite) c.n++; c.rb += m * CAG[jeu].bord * CAR.RANGS[CAR.rang(c.m)][2];
  if (b?.r > 0) { b.r -= m; if (b.r <= 0) { save.coins += b.b; c.net += b.b; c.bo = null; setTimeout(() => { caDit('Bonus du jour débloqué, il est sur ton solde.', 'oui'); caSolde(); }, 900); } }
  store(); caSolde(); return true;
}
// paie tout de suite, montre plus tard avec caFin
function caPaie(m, x) { const g = CAR.gain(m, x), c = cas(); save.coins += g; c.net += g; CA.att += g; if (g > c.max) c.max = g; store(); return g; }
function caFin(jeu, m, x, g) {
  CA.att -= g; CA.hist.unshift([jeu, m, x, g]); CA.hist.length = Math.min(14, CA.hist.length); caSolde(); caHist(); const oui = g > m;
  if (g) { tone(oui ? 660 : 330, .08, 'triangle', .05); if (oui) { tone(880, .12, 'triangle', .05); if (x >= 10) sfx('tresor.ogg', .35); else sfx('coinecho.wav', .22); } } else tone(170, .12, 'triangle', .05, 110);
  if (CA.g === jeu) caDit(g ? `${caX(x)} : ${caP(g)} pièces${g === CAR.gainMax ? ', le gain le plus haut de la maison' : ''}` : 'Perdu.', oui ? 'oui' : g === m ? '' : 'non');
}
function caHist() { const h = caEl('.chist'); if (h) h.innerHTML = CA.hist.map(([j, m, x, g]) => `<span class="${g > m ? 'oui' : g === m ? '' : 'non'}" title="${CAG[j].nom}">${ico(CAG[j].ic)}${caX(x)}</span>`).join(''); }
const caLitMise = () => { const i = caEl('[data-mise]'); if (i) CA.mise = Math.floor(+i.value.replace(/\D/g, '')) || 0; return CA.mise; };
const caCanvas = (w, h) => { const c = caEl('.cpl canvas'); if (!c) return null; const r = c.parentNode.getBoundingClientRect(); c.width = w || Math.max(280, Math.round(r.width) - 24); c.height = h || Math.max(200, Math.round(r.height) - 24); return c; };
const caChoix = (cle, l, cur) => `<div class="cseg" data-o="${cle}">${l.map(([v, t]) => `<button type="button" data-v="${v}" class="${v === cur ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const CARIS = [[0, 'Calme'], [1, 'Moyen'], [2, 'Risqué']], CAV = ['', 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'V', 'D', 'R'];
const caCarte = (c, cls = '') => c ? `<div class="carte52 ${c.c % 2 ? 'rg' : ''} ${cls}"><b>${CAV[c.v]}</b>${ico('c_' + c.c)}</div>` : `<div class="carte52 dos ${cls}">${ico('lamp')}</div>`;
const caBruit = () => tone(300 + CAR.n(200), .03, 'square', .02);

// ---------- les douze jeux. bord : part gardée par la maison. libre : on peut relancer sans attendre la fin du dessin
const CAG = {
  des: { nom: 'Dés', ic: 'ca_des', bord: .02, dit: 'Le dé tombe entre 0 et 100. Choisis de quel côté.',
    opts: () => `<label>Sens</label>${caChoix('sens', [[1, 'Au-dessus'], [0, 'En dessous']], CA.o.sens)}<dl><dt>Chance</dt><dd data-ch></dd><dt>Multiplicateur</dt><dd data-mu></dd><dt>Gain possible</dt><dd data-ga></dd></dl>`,
    vue: () => `<div class="vdes"><div class="vnum">50.00</div><div class="vrail"><i></i><u></u><input type="range" min="4" max="96" value="${CA.o.des}" data-des aria-label="Seuil"></div><div class="vech"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div></div>`,
    maj() { const s = CA.o.des, o = CA.o.sens, ch = o ? 100 - s : s, x = CAR.des(ch); caEl('[data-ch]').textContent = ch + ' %'; caEl('[data-mu]').textContent = caX(x); caEl('[data-ga]').textContent = caP(CAR.gain(caLitMise(), x)); const r = caEl('.vrail i'); r.style.left = o ? s + '%' : 0; r.style.right = o ? 0 : 100 - s + '%'; },
    async joue(m) { const s = CA.o.des, o = CA.o.sens, v = Math.floor(CAR.u() * 10000) / 100, ok = o ? v >= s : v < s, x = ok ? CAR.des(o ? 100 - s : s) : 0, g = caPaie(m, x), e = caEl('.vnum'), u = caEl('.vrail u'); u.style.left = v + '%'; u.className = ok ? 'oui' : 'non'; for (let i = 0; i < 7; i++) { e.textContent = (CAR.u() * 100).toFixed(2); caBruit(); await sleep(35); } e.textContent = v.toFixed(2); e.className = 'vnum ' + (ok ? 'oui' : 'non'); caFin('des', m, x, g); } },
  limbo: { nom: 'Limbo', ic: 'ca_limbo', bord: .02, dit: 'Annonce un multiplicateur. Si le compteur le dépasse, tu le touches.',
    opts: () => `<label>Ton objectif</label><input data-num="limbo" inputmode="decimal" value="${CA.o.limbo.toFixed(2)}"><dl><dt>Chance</dt><dd data-ch></dd><dt>Gain possible</dt><dd data-ga></dd></dl>`,
    vue: () => `<div class="vlim"><div class="vnum">×1.00</div><p></p></div>`, maj() { caEl('[data-ch]').textContent = (98 / CA.o.limbo).toFixed(2) + ' %'; caEl('[data-ga]').textContent = caP(CAR.gain(caLitMise(), CA.o.limbo)); },
    async joue(m) { const t = CA.o.limbo, v = CAR.saut(), x = v >= t ? t : 0, g = caPaie(m, x), e = caEl('.vnum'); e.className = 'vnum'; for (let i = 1; i <= 10; i++) { e.textContent = caX(1 + (v - 1) * (i / 10) ** 3); caBruit(); await sleep(34); } e.textContent = caX(v); e.className = 'vnum ' + (x ? 'oui' : 'non'); caFin('limbo', m, x, g); } },
  envol: { nom: 'Envol', ic: 'ca_envol', bord: .02, dit: "La luciole monte et le multiplicateur avec. Encaisse avant qu'elle s'éteigne.",
    opts: () => `<label>Encaisser tout seul à</label><input data-num="envol" inputmode="decimal" placeholder="jamais" value="${CA.o.envol ? CA.o.envol.toFixed(2) : ''}"><dl><dt>À encaisser</dt><dd data-ga>0</dd></dl>`, vue: () => `<canvas></canvas><div class="vsur">×1.00</div>`,
    monte() { caCanvas(); this.dessine(1, 0); }, bouton: () => CA.S.envol ? ['Encaisser', 1] : null,
    agit() { const s = CA.S.envol; if (s && !s.fin) { const x = Math.floor(Math.exp(.12 * (performance.now() - s.t0) / 1000) * 100) / 100; if (x < s.v || x === 1 && s.v > 1) s.pris = x; } },
    async joue(m) {
      const s = CA.S.envol = { v: CAR.saut(), t0: performance.now() }, au = CA.o.envol; caBoutons(); let x = 1, der = 0;
      while (true) { x = Math.exp(.12 * (performance.now() - s.t0) / 1000); if (au && au < s.v && x >= au && !s.pris) s.pris = au; if (s.pris || x >= s.v) break; if (!caVis('envol')) { this.agit(); break; } const e = caEl('.vsur'); e.textContent = caX(x); e.className = 'vsur'; caEl('[data-ga]').textContent = caP(CAR.gain(m, x)); this.dessine(x, 0); if (x - der > der * .12) { der = x; tone(260 + Math.min(900, x * 60), .03, 'sine', .025); } await frame(); }
      s.fin = 1; CA.S.envol = null; const p = s.pris || 0, g = caPaie(m, p); if (caVis('envol')) { const e = caEl('.vsur'); e.textContent = caX(p || s.v); e.className = 'vsur ' + (p ? 'oui' : 'non'); this.dessine(p || s.v, p ? 2 : 1); caEl('[data-ga]').textContent = '0'; } caFin('envol', m, p, g); if (p && caVis('envol')) caDit(`${caX(p)} : ${caP(g)} pièces. Elle se serait éteinte à ${caX(s.v)}.`, 'oui'); await sleep(350);
    },
    dessine(x, et) { const c = caEl('.cpl canvas'); if (!c) return; const q = c.getContext('2d'), W = c.width, H = c.height, t = Math.log(x) / .12, T = Math.max(8, t * 1.15), M = Math.max(2, x * 1.2), P = a => [30 + a / T * (W - 60), H - 24 - (Math.exp(.12 * a) - 1) / (M - 1) * (H - 60)]; q.fillStyle = '#0b1820'; q.fillRect(0, 0, W, H);
      q.fillStyle = '#1b3440'; for (let i = 0; i < 6; i++) q.fillRect(30, Math.round(H - 24 - i * (H - 60) / 5), W - 60, 2); for (let i = 0; i < 26; i++) { q.fillStyle = i % 3 ? '#1d3a48' : '#2c5563'; q.fillRect(Math.round((ecH(i, 4) * W - t * 14 * (1 + i % 3) % W + W * 9) % W), Math.round(ecH(i, 9) * H * .8), 3, 3); }
      const col = et === 1 ? '#d86a5c' : '#7fe7d2'; for (let a = 0; a <= t; a += T / 260) { const [X, Y] = P(a); q.fillStyle = et === 1 ? '#3a2228' : '#14343a'; q.fillRect(Math.round(X), Math.round(Y), 4, H - 24 - Y); q.fillStyle = col; q.fillRect(Math.round(X) - 1, Math.round(Y) - 2, 5, 5); }
      const [X, Y] = P(t); if (et !== 1) { q.globalAlpha = .5; q.drawImage(glowC('190,255,200'), X - 34, Y - 34, 68, 68); q.globalAlpha = 1; q.fillStyle = '#f4ffd8'; q.fillRect(X - 5, Y - 5, 11, 11); q.fillStyle = '#b8f0a0'; const w = Math.floor(performance.now() / 60) % 2 ? 6 : 12; q.fillRect(X - 9, Y - 5 - w / 2, 6, w); q.fillRect(X + 4, Y - 5 - w / 2, 6, w); } else { q.fillStyle = '#6a4a4a'; q.fillRect(X - 4, Y - 4, 9, 9); } } },
  mines: { nom: 'Mines', ic: 'ca_mines', bord: .02, dit: 'Soulève les pierres une à une. Chaque luciole fait monter le gain, une mine prend tout.',
    opts: () => `<label>Mines cachées</label><div class="cseg" data-o="mines">${[1, 3, 5, 10, 20].map(n => `<button type="button" data-v="${n}" class="${CA.o.mines === n ? 'on' : ''}">${n}</button>`).join('')}</div><dl><dt>Prochaine pierre</dt><dd data-mu></dd><dt>À encaisser</dt><dd data-ga>0</dd></dl>`,
    vue: () => `<div class="vmin">${Array.from({ length: 25 }, (_, i) => `<button type="button" data-c="${i}" aria-label="Pierre ${i + 1}"></button>`).join('')}</div>`, garde: 1, bouton: () => CA.S.mines ? ['Encaisser', CA.S.mines.p.length > 0] : null,
    maj() { const s = CA.S.mines, k = s ? s.p.length : 0, mi = s ? s.n : CA.o.mines; caEl('[data-mu]').textContent = caX(CAR.mines(mi, k + 1)); caEl('[data-ga]').textContent = s && k ? caP(CAR.gain(s.m, CAR.mines(mi, k))) : '0'; if (s) this.peint(s); },
    peint(s, tout) { caEl('.vmin').querySelectorAll('button').forEach((b, i) => { const mi = s.l.includes(i), vu = s.p.includes(i); b.className = vu ? mi ? 'mine ici' : 'bon' : tout ? mi ? 'mine' : 'bon pale' : ''; b.innerHTML = vu || tout ? ico(mi ? 'ca_mines' : 'lamp') : ''; }); },
    joue(m) { const l = []; while (l.length < CA.o.mines) { const i = CAR.n(25); if (!l.includes(i)) l.push(i); } CA.S.mines = { m, n: CA.o.mines, l, p: [] }; this.peint(CA.S.mines); this.maj(); },
    clic(i) { const s = CA.S.mines; if (!s || s.p.includes(i)) return; s.p.push(i); if (s.l.includes(i)) return this.ferme(0); tone(420 + s.p.length * 45, .08, 'triangle', .05); this.maj(); caBoutons(); if (s.p.length === 25 - s.n) this.ferme(CAR.mines(s.n, s.p.length)); },
    agit() { const s = CA.S.mines; if (s?.p.length) this.ferme(CAR.mines(s.n, s.p.length)); }, ferme(x) { const s = CA.S.mines; CA.S.mines = null; const g = caPaie(s.m, x); this.peint(s, 1); if (!x) sfx('kick.ogg', .3); caFin('mines', s.m, x, g); caBoutons(); caEl('[data-ga]').textContent = '0'; } },
  tour: { nom: 'La Tour', ic: 'ca_tour', bord: .02, dit: 'Une porte par étage. Les bonnes font monter, la mauvaise te renvoie en bas sans ta mise.',
    opts: () => `<label>Portes par étage</label>${caChoix('tour', [[0, '4, une mauvaise'], [1, '3, une mauvaise'], [2, '2, une mauvaise']], CA.o.tour)}<dl><dt>Prochain étage</dt><dd data-mu></dd><dt>À encaisser</dt><dd data-ga>0</dd></dl>`,
    vue() { const s = CA.S.tour, d = s ? s.d : CA.o.tour; return `<div class="vtour">${Array.from({ length: 8 }, (_, i) => 7 - i).map(e => `<div data-e="${e}"><span>${caX(CAR.tour(d, e + 1))}</span>${Array.from({ length: CAR.TOURS[d][0] }, (_, p) => `<button type="button" data-c="${p}" data-f="${e}" aria-label="Porte ${p + 1}"></button>`).join('')}</div>`).join('')}</div>`; }, garde: 1, refait: 1, bouton: () => CA.S.tour ? ['Encaisser', CA.S.tour.p.length > 0] : null,
    maj() { const s = CA.S.tour, d = s ? s.d : CA.o.tour, k = s ? s.p.length : 0; caEl('[data-mu]').textContent = caX(CAR.tour(d, Math.min(8, k + 1))); caEl('[data-ga]').textContent = k ? caP(CAR.gain(s.m, CAR.tour(d, k))) : '0'; this.peint(s); },
    peint(s, tout) { caEl('.vtour').querySelectorAll('[data-e]').forEach(r => { const e = +r.dataset.e, k = s ? s.p.length : -1; r.className = s && !tout && e === k ? 'ici' : ''; r.querySelectorAll('button').forEach((b, p) => { const vu = s && s.p[e] === p, ko = s && s.l[e] === p; b.className = vu ? ko ? 'non' : 'oui' : tout || s && e < k ? ko ? 'non pale' : 'pale' : ''; b.innerHTML = vu || ko && (tout || s && e < k) ? ico(ko ? 'ca_mines' : 'lamp') : ''; }); }); },
    joue(m) { const d = CA.o.tour; CA.S.tour = { m, d, l: Array.from({ length: 8 }, () => CAR.n(CAR.TOURS[d][0])), p: [] }; this.maj(); },
    clic(p, e) { const s = CA.S.tour; if (!s || e !== s.p.length) return; s.p.push(p); if (s.l[e] === p) return this.ferme(0); tone(330 + s.p.length * 70, .08, 'triangle', .05); this.maj(); caBoutons(); if (s.p.length === 8) this.ferme(CAR.tour(s.d, 8)); },
    agit() { const s = CA.S.tour; if (s?.p.length) this.ferme(CAR.tour(s.d, s.p.length)); }, ferme(x) { const s = CA.S.tour; CA.S.tour = null; const g = caPaie(s.m, x); this.peint(s, 1); if (!x) sfx('kick.ogg', .3); caFin('tour', s.m, x, g); caBoutons(); caEl('[data-ga]').textContent = '0'; } },
  plinko: { nom: 'Plinko', ic: 'ca_plinko', bord: .02, libre: 1, dit: 'La bille rebondit jusqu\'en bas. Les bords paient gros, et elle préfère le milieu.',
    opts: () => `<label>Risque</label>${caChoix('risque', CARIS, CA.o.risque)}<label>Rangées</label>${caChoix('lignes', [[8, '8'], [12, '12'], [16, '16']], CA.o.lignes)}`, vue: () => '<canvas></canvas>', b: [], bloque: () => CAG.plinko.b.length > 0,
    monte() { caCanvas(); this.dessine(); }, geo(c) { const n = CA.o.lignes, dy = (c.height - 70) / n, dx = Math.min(dy * (n === 16 ? 1.9 : 1.6), (c.width - 10) / (n + 1)); return { n, dx, dy, X: (l, k) => c.width / 2 + (k - l / 2) * dx, Y: l => 22 + l * dy }; },
    async joue(m) { const n = CA.o.lignes, t = CAR.plinko(n, CA.o.risque), ch = Array.from({ length: n }, () => CAR.u() < .5 ? 0 : 1), k = ch.reduce((a, b) => a + b, 0), x = t[k], g = caPaie(m, x); this.b.push({ ch, k, m, x, g, t0: performance.now(), l: -1 }); caBoutons(); if (this.b.length === 1) this.roule(); await sleep(170); },
    async roule() { while (this.b.length) { const now = performance.now(); for (const b of [...this.b]) { const l = Math.floor((now - b.t0) / 95); if (l !== b.l) { b.l = l; if (caVis('plinko') && l <= b.ch.length) tone(500 + l * 24, .02, 'triangle', .02); } if (l >= b.ch.length + 1 || !caVis('plinko')) { this.b.splice(this.b.indexOf(b), 1); this.flash = [b.k, now]; caFin('plinko', b.m, b.x, b.g); } } if (caVis('plinko')) this.dessine(); await frame(); } caBoutons(); for (let i = 0; i < 20 && !this.b.length; i++) { if (caVis('plinko')) this.dessine(); await frame(); } },
    dessine() { const c = caEl('.cpl canvas'); if (!c) return; const q = c.getContext('2d'), G = this.geo(c), now = performance.now(), t = CAR.plinko(G.n, CA.o.risque), rc2 = (x, y, w, h, f) => { q.fillStyle = f; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }; rc2(0, 0, c.width, c.height, '#0b1820');
      for (let l = 1; l <= G.n; l++) for (let k = 0; k <= l; k++) { rc2(G.X(l, k) - 2, G.Y(l) - 2, 5, 5, '#8fa9b0'); rc2(G.X(l, k) - 2, G.Y(l) - 2, 3, 2, '#dfe8e6'); }
      const w = G.dx - 3, y = c.height - 34, fs = G.n === 16 ? 8 : 16; q.textAlign = 'center'; q.textBaseline = 'middle'; t.forEach((x, k) => { const e = Math.abs(k - G.n / 2) / (G.n / 2), on = this.flash?.[0] === k && now - this.flash[1] < 260; rc2(G.X(G.n, k) - w / 2, y + (on ? 5 : 0), w, 28, e > .74 ? '#b23f58' : e > .4 ? '#7a5aa8' : '#2c6a70'); rc2(G.X(G.n, k) - w / 2, y + (on ? 5 : 0), w, 3, '#ffffff44'); q.fillStyle = '#f6efe0'; const s = x >= 10 ? '' + x : x.toFixed(1); q.font = `${s.length * 8 * (fs / 8) > w + 6 ? 8 : fs}px ${FONT}`; q.fillText(s, Math.round(G.X(G.n, k)), y + 15 + (on ? 5 : 0)); });
      for (const b of this.b) { const a = (now - b.t0) / 95, l = Math.min(b.ch.length, Math.floor(a)), f = Math.min(1, a - l), k = b.ch.slice(0, l).reduce((s, v) => s + v, 0), nk = k + (b.ch[l] || 0), X0 = G.X(l, k), X1 = l < b.ch.length ? G.X(l + 1, nk) : X0, X = X0 + (X1 - X0) * f, Y = G.Y(l) - 8 + f * G.dy - Math.sin(f * Math.PI) * G.dy * .35, r = G.n === 16 ? 5 : 7; rc2(X - r, Y - r + 2, r * 2, r * 2 - 4, '#7fe7d2'); rc2(X - r + 2, Y - r, r * 2 - 4, r * 2, '#7fe7d2'); rc2(X - r + 3, Y - r + 3, 3, 3, '#ffffff'); } } },
  roulette: { nom: 'Roulette', ic: 'ca_roulette', bord: .027, dit: 'Pose tes jetons sur le tapis. Chaque clic pose une mise, un clic droit la retire.',
    opts: () => `<dl><dt>Sur le tapis</dt><dd data-ga>0</dd></dl><button type="button" class="cb" data-vide>Vider le tapis</button>`, t: {}, total() { return Object.values(this.t).reduce((a, b) => a + b, 0); },
    vue() { const b = (k, t, c = '') => `<button type="button" data-r="${k}" class="${c}">${t}</button>`; return `<div class="vroul"><div class="vbande"><div>${[...CAR.ORDRE, ...CAR.ORDRE, ...CAR.ORDRE].map(n => `<i class="${!n ? 'z' : CAR.ROUGE.has(n) ? 'rg' : 'nr'}">${n}</i>`).join('')}</div><u></u></div><div class="vtapis">${b('n0', '0', 'z zero')}${[3, 2, 1].map(r => Array.from({ length: 12 }, (_, c) => { const n = c * 3 + r; return b('n' + n, n, CAR.ROUGE.has(n) ? 'rg' : 'nr'); }).join('') + b('c' + r, '×3')).join('')}${[['d1', '1 à 12'], ['d2', '13 à 24'], ['d3', '25 à 36']].map(([k, t]) => b(k, t, 'dz')).join('')}${[['manque', '1 à 18'], ['pair', 'Pair'], ['rouge', 'Rouge', 'rg'], ['noir', 'Noir', 'nr'], ['impair', 'Impair'], ['passe', '19 à 36']].map(([k, t, c]) => b(k, t, 'si ' + (c || ''))).join('')}</div></div>`; },
    maj() { caEl('.vtapis').querySelectorAll('[data-r]').forEach(b => { const v = this.t[b.dataset.r]; b.querySelector('em')?.remove(); if (v) { const e = document.createElement('em'); e.textContent = v > 999 ? Math.floor(v / 1000) + 'k' : v; b.append(e); } }); caEl('[data-ga]').textContent = caP(this.total()); },
    pose(k, moins) { if (CA.occ) return; const m = caLitMise(); if (moins) delete this.t[k]; else { if (m < CAR.min) return caDit(`La mise la plus basse est de ${CAR.min} pièces.`, 'non'); if (this.total() + m > caMax()) return caDit(`Le tapis prend ${caP(caMax())} pièces au plus.`, 'non'); this.t[k] = (this.t[k] || 0) + m; caBruit(); } this.maj(); }, mise() { return this.total(); }, vide: 'Pose au moins un jeton sur le tapis.',
    async joue(m) { const v = CAR.n(37), g0 = Object.entries(this.t).reduce((s, [k, a]) => s + a * CAR.paie(k, v), 0), x = g0 / m, g = caPaie(m, x), d = caEl('.vbande > div'), w = d.firstElementChild.offsetWidth, L = d.parentNode.clientWidth, pos = i => -(i * w + w / 2 - L / 2), i = 74 + CAR.ORDRE.indexOf(v); d.style.transition = 'none'; d.style.transform = `translateX(${pos(CA.S.rpos ?? 4)}px)`; caEl('.vtapis .sort')?.classList.remove('sort'); void d.offsetWidth; d.style.transition = 'transform 2.6s cubic-bezier(.12,.7,.15,1)'; d.style.transform = `translateX(${pos(i)}px)`; for (let k = 0; k < 14 && caVis('roulette'); k++) { caBruit(); await sleep(40 + k * k * 1.5); } const t0 = performance.now(); while (caVis('roulette') && performance.now() - t0 < 1150) await sleep(50); CA.S.rpos = i - 74; caEl(`.vtapis [data-r=n${v}]`)?.classList.add('sort'); caFin('roulette', m, x, g); } },
  bj: { nom: 'Blackjack', ic: 'ca_bj', bord: .006, dit: 'Approche-toi de 21 sans dépasser. La banque s\'arrête à 17, un blackjack paie 3 pour 2.',
    opts: () => `<div class="cact"><button type="button" class="cb" data-bj="tire">Tirer</button><button type="button" class="cb" data-bj="reste">Rester</button><button type="button" class="cb" data-bj="double">Doubler</button></div>`, vue: () => `<div class="vbj"><div><span>Banque <b></b></span><p></p></div><div><span>Toi <b></b></span><p></p></div></div>`, garde: 1, bouton: () => CA.S.bj ? ['Partie en cours', 0] : null,
    maj() { const s = CA.S.bj || this.der, [B, T] = caEl('.vbj').children, en = !!CA.S.bj && !CA.S.bj.banque; const n = l => { const [v, a] = CAR.main(l); return a && v < 21 ? `${v - 10} / ${v}` : '' + v; }; if (s) { B.querySelector('p').innerHTML = s.b.map((c, i) => caCarte(en && i === 1 ? null : c)).join(''); T.querySelector('p').innerHTML = s.t.map(c => caCarte(c)).join(''); B.querySelector('b').textContent = en ? n(s.b.slice(0, 1)) : n(s.b); T.querySelector('b').textContent = n(s.t); } else for (const z of [B, T]) z.querySelector('p').innerHTML = caCarte(null) + caCarte(null); caEl('.cact').querySelectorAll('button').forEach(b => b.disabled = !en || b.dataset.bj === 'double' && (s.t.length > 2 || (save.coins || 0) - CA.att < s.m)); },
    async joue(m) { const s = CA.S.bj = { m, m0: m, t: [CAR.carte(), CAR.carte()], b: [CAR.carte(), CAR.carte()] }; tone(500, .04, 'square', .02); this.maj(); if (CAR.bj(s.t) || CAR.bj(s.b)) { await sleep(500); await this.ferme(); } },
    async act(a) { const s = CA.S.bj; if (!s || CA.occ || s.banque) return; if (a === 'double') { if (s.t.length > 2 || !caMise(s.m, 'bj', 1)) return; s.m *= 2; } if (a !== 'reste') { s.t.push(CAR.carte()); tone(540, .04, 'square', .02); } const v = CAR.main(s.t)[0]; if (a === 'tire' && v < 21) return this.maj(); CA.occ = 1; try { await this.ferme(); } finally { CA.occ = 0; caBoutons(); } },
    async ferme() { const s = CA.S.bj; s.banque = 1; const v = CAR.main(s.t)[0], nat = CAR.bj(s.t); const vis = async () => { if (caVis('bj')) { this.maj(); await sleep(420); } }; await vis(); if (v <= 21 && !nat) while (CAR.main(s.b)[0] < 17) { s.b.push(CAR.carte()); tone(440, .04, 'square', .02); await vis(); } const b = CAR.main(s.b)[0], x = v > 21 ? 0 : nat ? CAR.bj(s.b) ? 1 : 2.5 : CAR.bj(s.b) ? 0 : b > 21 || v > b ? 2 : v === b ? 1 : 0; CA.S.bj = null; this.der = { ...s }; const g = caPaie(s.m, x); caFin('bj', s.m, x, g); if (caVis('bj')) { this.maj(); caDit(v > 21 ? `${v}, tu dépasses. Perdu.` : x === 2.5 ? `Blackjack : ${caP(g)} pièces` : x === 2 ? `${v} contre ${b} : ${caP(g)} pièces` : x === 1 ? `Égalité à ${v}, ta mise revient.` : `${v} contre ${b}. Perdu.`, x > 1 ? 'oui' : x ? '' : 'non'); } } },
  hilo: { nom: 'Plus ou moins', ic: 'ca_hilo', bord: .02, dit: 'La carte suivante sera plus haute, ou plus basse ? Encaisse quand tu veux.',
    opts: () => `<div class="cact"><button type="button" class="cb" data-hl="1"></button><button type="button" class="cb" data-hl="0"></button><button type="button" class="cb" data-hl="passe">Passer la carte</button></div><dl><dt>À encaisser</dt><dd data-ga>0</dd></dl>`, vue: () => `<div class="vhilo"><div></div><p></p></div>`, garde: 1, bouton: () => CA.S.hilo ? ['Encaisser', CA.S.hilo.k > 0] : null, c: null, suite: [],
    maj() { this.c ||= CAR.carte(); const s = CA.S.hilo, v = this.c.v; caEl('.vhilo div').innerHTML = caCarte(this.c, 'gr'); caEl('.vhilo p').innerHTML = this.suite.slice(-9).map(c => caCarte(c, 'pt')).join(''); for (const h of [1, 0]) { const p = CAR.hilo(v, h), b = caEl(`[data-hl="${h}"]`); b.textContent = `${h ? (v === 1 ? 'Plus haut' : v === 13 ? 'Encore un roi' : 'Plus haut ou égal') : (v === 13 ? 'Plus bas' : v === 1 ? 'Encore un as' : 'Plus bas ou égal')}, ${Math.round(p * 100)} %`; b.disabled = !s; } caEl('[data-hl=passe]').disabled = !s || s.pa > 20; caEl('[data-ga]').textContent = s?.k ? caP(CAR.gain(s.m, this.x(s))) : '0'; }, x: s => Math.floor(CAR.rtp * s.x * 100 + 1e-9) / 100,
    joue(m) { CA.S.hilo = { m, k: 0, x: 1, pa: 0 }; this.suite = []; this.c = CAR.carte(); this.maj(); }, // nouvelle carte à chaque partie : on ne choisit pas sa première carte avant de miser
    act(a) { const s = CA.S.hilo; if (!s || CA.occ) return; const v = this.c, w = CAR.carte(); this.suite.push(v); this.c = w; if (a === 'passe') { s.pa++; caBruit(); return this.maj(); } const h = a === '1', ok = CAR.hiloBon(v.v, w.v, h); if (!ok) { this.ferme(0); return; } s.x /= CAR.hilo(v.v, h); s.k++; tone(380 + s.k * 50, .08, 'triangle', .05); this.maj(); caBoutons(); if (CAR.gain(s.m, this.x(s)) >= CAR.gainMax) this.ferme(this.x(s)); },
    agit() { const s = CA.S.hilo; if (s?.k) this.ferme(this.x(s)); }, ferme(x) { const s = CA.S.hilo; CA.S.hilo = null; const g = caPaie(s.m, x); this.maj(); caFin('hilo', s.m, x, g); caBoutons(); } },
  keno: { nom: 'Keno', ic: 'ca_keno', bord: .02, dit: 'Choisis jusqu\'à dix numéros sur quarante. La maison en tire dix.', ch: [], vide: 'Choisis au moins un numéro.',
    opts: () => `<div class="cact"><button type="button" class="cb" data-kh>Au hasard</button><button type="button" class="cb" data-vide>Effacer</button></div><label>Gains</label><ul class="vpaie"></ul>`, vue: () => `<div class="vkeno">${Array.from({ length: 40 }, (_, i) => `<button type="button" data-k="${i + 1}">${i + 1}</button>`).join('')}</div>`,
    maj(t) { caEl('.vkeno').querySelectorAll('button').forEach(b => { const n = +b.dataset.k; b.className = (this.ch.includes(n) ? 'on ' : '') + (t?.includes(n) ? 'tir' : ''); }); const l = this.ch.length ? CAR.keno(this.ch.length) : []; caEl('.vpaie').innerHTML = l.map((x, h) => x ? `<li data-h="${h}"><span>${h} sur ${this.ch.length}</span><b>${caX(x)}</b></li>` : '').join('') || '<li><span>Choisis tes numéros</span></li>'; },
    pose(n) { if (CA.occ) return; const i = this.ch.indexOf(n); if (i >= 0) this.ch.splice(i, 1); else if (this.ch.length < 10) this.ch.push(n); else return caDit('Dix numéros au plus.', 'non'); caBruit(); this.maj(); }, hasard() { if (CA.occ) return; this.ch = []; while (this.ch.length < 8) { const n = 1 + CAR.n(40); if (!this.ch.includes(n)) this.ch.push(n); } this.maj(); }, mise() { return this.ch.length ? caLitMise() : 0; },
    async joue(m) { const t = []; while (t.length < 10) { const n = 1 + CAR.n(40); if (!t.includes(n)) t.push(n); } const h = t.filter(n => this.ch.includes(n)).length, x = CAR.keno(this.ch.length)[h], g = caPaie(m, x); for (let i = 1; i <= 10 && caVis('keno'); i++) { this.maj(t.slice(0, i)); tone(this.ch.includes(t[i - 1]) ? 720 : 300, .04, 'triangle', .035); await sleep(85); } if (caVis('keno')) caEl(`.vpaie [data-h="${h}"]`)?.classList.add('on'); caFin('keno', m, x, g); } },
  roue: { nom: 'La Roue', ic: 'ca_roue', bord: .02, dit: 'Vingt cases, une flèche. Plus la roue est risquée, plus elle a de cases vides.', a: 0,
    opts: () => `<label>Risque</label>${caChoix('rr', CARIS, CA.o.rr)}<label>Cases</label><ul class="vpaie"></ul>`, vue: () => '<canvas></canvas><div class="vsur petit"></div>', COL: { 0: '#22353e', 1.2: '#2c7a80', 1.5: '#3f7db0', 2: '#7a5ab8', 5.6: '#c05a8a', 19.6: '#d8c46a' }, monte() { caCanvas(); this.dessine(); },
    maj() { const R = CAR.ROUES[CA.o.rr]; caEl('.vpaie').innerHTML = [...new Set(R)].sort((a, b) => a - b).map(x => `<li><span><i style="background:${this.COL[x]}"></i>${x ? caX(x) : 'Rien'}</span><b>${R.filter(y => y === x).length} sur 20</b></li>`).join(''); this.dessine(); },
    dessine() { const c = caEl('.cpl canvas'); if (!c) return; const q = c.getContext('2d'), R = CAR.ROUES[CA.o.rr], X = c.width / 2, Y = c.height / 2 + 6, r = Math.min(X, Y) - 16, A = Math.PI * 2 / 20; q.fillStyle = '#0b1820'; q.fillRect(0, 0, c.width, c.height); R.forEach((x, i) => { const a = this.a + i * A - Math.PI / 2; q.fillStyle = this.COL[x]; q.beginPath(); q.moveTo(X, Y); q.arc(X, Y, r, a, a + A - .02); q.fill(); }); q.fillStyle = '#0b1820'; q.beginPath(); q.arc(X, Y, r * .72, 0, 7); q.fill(); q.strokeStyle = '#5f7f88'; q.lineWidth = 4; q.beginPath(); q.arc(X, Y, r + 3, 0, 7); q.stroke(); q.fillStyle = '#f4efe0'; for (let i = 0; i < 6; i++) q.fillRect(Math.round(X) - 11 + i * 2, Math.round(Y - r - 10) + i * 4, 22 - i * 4, 4); },
    async joue(m) { const i = CAR.n(20), x = CAR.ROUES[CA.o.rr][i], g = caPaie(m, x), A = Math.PI * 2 / 20, a0 = this.a % (Math.PI * 2), but = -(i + .2 + CAR.u() * .6) * A, d = but - a0 + Math.PI * 2 * (5 + (a0 > but ? 1 : 0)), t0 = performance.now(); let der = 0; caEl('.vsur').textContent = ''; while (caVis('roue')) { const k = Math.min(1, (performance.now() - t0) / 2300), e = 1 - (1 - k) ** 3; this.a = a0 + d * e; const n = Math.floor(this.a / A); if (n !== der) { der = n; caBruit(); } this.dessine(); if (k === 1) break; await frame(); } this.a = but; if (caVis('roue')) { const e = caEl('.vsur'); e.textContent = caX(x); e.className = 'vsur petit ' + (x > 1 ? 'oui' : 'non'); } caFin('roue', m, x, g); } },
  slots: { nom: 'Rouleaux', ic: 'ca_slots', bord: .04, dit: 'Dix lignes, de gauche à droite. La lanterne remplace tous les dessins.', g: null,
    ic2: i => ico(CAR.SYM[i], i === 3 ? ecCols(ECGEM[3]) : i === 6 ? ecCols(ECGEM[1]) : {}), opts: () => `<label>Mise multipliée, pour 3, 4 ou 5</label><ul class="vpaie sl">${CAR.gains().map((t, i) => `<li><span>${CAG.slots.ic2(i)}</span>${t.map(x => `<b>${x / 10}</b>`).join('')}</li>`).join('')}</ul>`,
    vue() { this.g ||= CAR.rouleaux(); return `<div class="vslot">${this.g.map((c, i) => `<div data-col="${i}">${c.map(s => `<i>${this.ic2(s)}</i>`).join('')}</div>`).join('')}</div>`; },
    async joue(m) { const G = CAR.rouleaux(), l = CAR.lit(G), x = Math.round(l.reduce((s, y) => s + y[1], 0) * 10) / 100, g = caPaie(m, x); this.g = G; const col = [...caEl('.vslot').children]; col.forEach(c => { c.className = 'tourne'; for (const i of c.children) i.className = ''; });
      for (let k = 0; k < 15 && caVis('slots'); k++) { col.forEach((c, i) => { const fin = 4 + i * 2; if (k > fin) return; if (k === fin) { c.className = ''; tone(240 + i * 40, .05, 'square', .03); } [...c.children].forEach((e, r) => e.innerHTML = this.ic2(k === fin ? G[i][r] : CAR.tireSym())); }); await sleep(62); }
      if (caVis('slots')) for (const [i, , k] of l) for (let c = 0; c < k; c++) col[c].children[CAR.LIGNES[i][c]].className = 'on'; caFin('slots', m, x, g); } },
};

// ---------- écran
function caBoutons() {
  const j = CAG[CA.g], b = caEl('.cgo'); if (!b || !j) return; const s = j.bouton?.(), bl = CA.occ && !s || j.bloque?.(); b.textContent = s ? s[0] : CA.auto ? 'Arrêter' : 'Miser'; b.disabled = s ? !s[1] : CA.occ && !CA.auto && !j.libre; b.classList.toggle('enc', !!s && s[0] === 'Encaisser');
  const pris = bl || !!s || CA.auto; caEl('.cpan').querySelectorAll('[data-o] button, [data-num], [data-des], [data-vide], [data-kh], [data-mise], [data-mm]').forEach(e => e.disabled = !!pris); const d = caEl('[data-des]'); if (d) d.disabled = !!pris; const a = caEl('[data-auto]'); if (a) a.disabled = !!s || CA.occ && !CA.auto;
}
async function caLance() {
  const j = CAG[CA.g], id = CA.g; if (j.bouton?.()) { j.agit?.(); return; } if (CA.auto) { CA.auto = 0; return caBoutons(); } if (CA.occ && !j.libre) return;
  await caUn(j, id);
}
async function caUn(j, id) {
  const m = j.mise ? j.mise() : caLitMise(); if (!m && j.vide) { caDit(j.vide, 'non'); return false; } if (!caMise(m, id)) return false; caDit(''); CA.occ++; caBoutons();
  try { await j.joue(m); } catch (e) { console.error(e); } finally { CA.occ--; caBoutons(); } return true;
}
async function caAuto() { const id = CA.g, j = CAG[id]; if (CA.auto) { CA.auto = 0; return caBoutons(); } if (CA.occ) return; CA.auto = 1; caBoutons(); while (CA.auto && caVis(id)) { if (!await caUn(j, id)) break; await sleep(j.libre ? 160 : 520); } CA.auto = 0; caBoutons(); }
function caOuvre(g) { CA.auto = 0; CA.g = g; caVue(); }
function caVue() {
  const el = caEl('.cas'); if (!el) return; const j = CAG[CA.g], z = el.querySelector('.ccorps'); el.querySelectorAll('[data-jeu]').forEach(b => b.classList.toggle('on', b.dataset.jeu === CA.g));
  if (!j) { z.innerHTML = caAccueil(); caSolde(); return; }
  z.innerHTML = `<div class="cjeu"><form class="cpan" autocomplete="off"><h3>${ico(j.ic)}${j.nom}</h3><label>Mise</label><div class="cmise"><input data-mise inputmode="numeric" value="${CA.mise}" aria-label="Mise"><button type="button" data-mm="d">½</button><button type="button" data-mm="x">×2</button><button type="button" data-mm="m">Max</button></div>${j.opts()}<div class="cbas"><button type="submit" class="cgo">Miser</button>${j.garde || CA.g === 'envol' ? '' : `<button type="button" class="cb" data-auto>Auto</button>`}</div></form><section class="cpl j-${CA.g}">${j.vue()}</section><p class="cmsg">${j.dit}</p></div>`;
  j.monte?.(); j.maj?.(); caBoutons(); caSolde(); caHist();
}
const caJour = () => { const d = new Date(); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
function caAccueil() {
  const c = cas(), r = CAR.rang(c.m), n = CAR.RANGS[r + 1], b = 25 * (r + 1), rb = Math.floor(c.rb);
  return `<div class="cacc"><div class="ccar"><h3>${ico('crown')}${CAR.RANGS[r][0]}</h3><p>${n ? `Encore ${caP(n[1] - c.m)} pièces à miser pour le rang ${n[0]}.` : 'Il n\'y a pas de rang au-dessus.'}</p><i class="cbar"><em style="width:${n ? (c.m - CAR.RANGS[r][1]) / (n[1] - CAR.RANGS[r][1]) * 100 : 100}%"></em></i></div>
  <div class="ccar"><h3>${ico('coin')}Retour de mise</h3><p>${CAR.RANGS[r][2] * 100} % de la part de la maison te revient à chaque mise.</p><button type="button" class="cb" data-rb ${rb ? '' : 'disabled'}>Prendre ${caP(rb)}</button></div>
  <div class="ccar"><h3>${ico('chest')}Bonus du jour</h3><p>${c.bo ? `${c.bo.b} pièces bloquées. Encore ${caP(c.bo.r)} à miser pour les toucher.` : c.j === caJour() ? 'Déjà pris. Reviens demain.' : `${b} pièces, à débloquer en misant ${b * 10}.`}</p><button type="button" class="cb" data-bonus ${c.bo || c.j === caJour() ? 'disabled' : ''}>Prendre</button></div></div>
  <div class="ctuiles">${Object.entries(CAG).map(([k, j]) => `<button type="button" data-jeu="${k}"><span>${ico(j.ic)}</span><b>${j.nom}</b></button>`).join('')}</div>
  <p class="cbilan">${c.n ? `${caP(c.n)} parties, ${caP(c.m)} pièces misées, bilan ${c.net < 0 ? '−' : '+'}${caP(Math.abs(c.net))}. ` : ''}Plus tu joues, plus la maison gagne. Quitter le jeu en pleine partie perd la mise.</p>`;
}
function caMonte(h) {
  h.innerHTML = `<div class="cas"><header><b class="clogo">${ico('jeton')}La Luciole d'Or</b><span class="crang"><small>Rang</small><b></b><i><em></em></i></span><span class="csolde">${ico('coin')}<b></b></span></header><nav><button type="button" data-jeu="accueil">${ico('crown')}<span>Accueil</span></button>${Object.entries(CAG).map(([k, j]) => `<button type="button" data-jeu="${k}">${ico(j.ic)}<span>${j.nom}</span></button>`).join('')}</nav><div class="ccorps"></div><footer class="chist"></footer></div>`;
  const el = h.firstElementChild, J = () => CAG[CA.g];
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.jeu) { sfx('menu.ogg', .25); return caOuvre(d.jeu); }
    if (d.mm) { const m = caLitMise(), s = (save.coins || 0) - CA.att; CA.mise = Math.max(CAR.min, Math.min(caMax(), s, d.mm === 'd' ? Math.floor(m / 2) : d.mm === 'x' ? m * 2 : caMax())); caEl('[data-mise]').value = CA.mise; return J().maj?.(); }
    if (b.parentNode.dataset.o) { CA.o[b.parentNode.dataset.o] = +d.v; return caVue(); }
    if (d.auto !== undefined) return caAuto(); if (d.c !== undefined) return J().clic(+d.c, +d.f); if (d.k) return J().pose(+d.k); if (d.r) return J().pose(d.r); if (d.bj || d.hl) return J().act(d.bj || d.hl);
    if (d.kh !== undefined) return J().hasard(); if (d.vide !== undefined) { if (CA.occ) return; CAG.keno.ch = CA.g === 'keno' ? [] : CAG.keno.ch; if (CA.g === 'roulette') CAG.roulette.t = {}; return J().maj(); }
    const c = cas(); if (d.rb !== undefined) { const v = Math.floor(c.rb); c.rb -= v; save.coins = (save.coins || 0) + v; c.net += v; sfx('coinecho.wav', .3); store(); return caVue(); }
    if (d.bonus !== undefined) { const v = 25 * (CAR.rang(c.m) + 1); c.j = caJour(); c.bo = { b: v, r: v * 10 }; sfx('ok.ogg', .3); store(); return caVue(); }
  });
  el.addEventListener('contextmenu', e => { const b = e.target.closest('[data-r]'); if (b) { e.preventDefault(); CAG.roulette.pose(b.dataset.r, 1); } });
  el.addEventListener('submit', e => { e.preventDefault(); const n = caEl('[data-num]'); if (n === document.activeElement) n.blur(); caLance(); });
  el.addEventListener('input', e => { const d = e.target.dataset; if (d.des !== undefined) { CA.o.des = +e.target.value; J().maj(); } if (d.mise !== undefined) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 7); caLitMise(); if (CA.g !== 'roulette' && CA.g !== 'keno' && !J().garde) J().maj?.(); } });
  el.addEventListener('change', e => { const k = e.target.dataset.num; if (!k) return; const v = parseFloat(e.target.value.replace(',', '.')); CA.o[k] = Number.isFinite(v) && v > 1 ? Math.min(1000, Math.max(1.01, Math.floor(v * 100 + 1e-6) / 100)) : k === 'envol' ? 0 : 1.01; e.target.value = CA.o[k] ? CA.o[k].toFixed(2) : ''; J().maj?.(); });
  caVue(); caHist();
}
// le PC se ferme : un envol en cours s'encaisse, les autres parties attendent
function caQuitte() { CA.auto = 0; if (CA.S.envol) CAG.envol.agit(); }

// Échos d'Aubrume : entrée du jeu. Cartes avant le menu (casque, avertissement, auteur, crédits), logo, écran titre, musique du titre.
// Le décor est dans entree-scene.js. Les cartes ne passent qu'une fois, sauf réglage « Au lancement ».

const VERSION = '0.9.4', VU_KEY = 'echos_accueil_vu2'; // changer la fin quand l'avertissement change : tout le monde le revoit une fois
const attendsE = ms => new Promise(r => setTimeout(r, ms));
const aGeste = () => navigator.userActivation?.hasBeenActive !== false; // avant le premier geste, le navigateur refuse le son

// ---------- dessins des cartes : chaque pixel est une luciole qui vient se poser
const CARTON = {
  casque: () => tsPix(52, 42, (x, y) => {
    const dx = x - 25.5, dy = y - 22, r = Math.hypot(dx, dy), ax = Math.abs(dx); // arceau, coussin, puis les deux oreillettes
    if (ax > 14 && ax < 23 && y > 20 && y < 39 && !(ax > 21 && (y < 23 || y > 36))) return ax > 20 ? '#8fb9b4' : ax > 17 ? (y > 26 && y < 33 && ax < 20 ? '#7fe7d2' : y < 23 || y > 36 ? '#8a7d60' : '#efe4c8') : y < 23 || y > 36 ? '#1d3d47' : '#3f6b72';
    if (y <= 22 && r < 21 && r > 17.6) return r > 20 ? '#fffaf0' : r > 18.6 ? '#efe4c8' : '#a99a78'; if (y < 14 && r <= 17.6 && r > 15.4) return '#3f6b72';
  }),
  brume: () => tsPix(52, 42, (x, y) => { // la lanterne du père dans la brume
    const dx = x - 25.5, ax = Math.abs(dx), v = 1.1 - Math.hypot(dx / 27, (y - 36) / 6) + (nAt(N16, x, y * 6) - .5) * .9 + tr(x, y) * .2; if (y > 28 && v > .42) return v > .95 ? '#c3ddd2' : v > .68 ? '#8fb9b4' : '#5f8e90';
    if (y < 7) { const r = Math.hypot(dx, y - 6); return r < 6.5 && r > 4.6 ? '#c9a45c' : 0; } if (y < 11) return ax < 3 + (y - 7) * 2 ? (y === 7 || dx > 5 ? '#f1d9a0' : '#a97f45') : 0;
    if (y < 30) { if (ax > 9) return; if (ax > 7.6) return dx > 0 ? '#c9a45c' : '#7d5c34'; const e = Math.hypot(dx / 6.4, (y - 21) / 8.5); return e < .3 ? '#ffffff' : e < .55 ? '#dcfff7' : e < .85 ? '#7fe7d2' : '#257a74'; } if (y < 33) return ax < 11 ? (y === 30 ? '#f1d9a0' : '#a97f45') : 0;
  }),
  lumiere: () => tsPix(52, 42, (x, y) => { // une luciole, grande ouverte
    const dx = Math.abs(x - 25.5), dy = Math.abs(y - 20.5), r = Math.hypot(dx, dy); if (r < 4) return '#ffffff'; if (r < 7) return '#dcfff7'; if (r < 10) return '#7fe7d2'; if (r < 12) return '#257a74';
    const a = Math.min(dx, dy), b = Math.max(dx, dy); if (a < 1 && b > 14 && b < 20 || Math.abs(dx - dy) < 1 && r > 15 && r < 20) return b > 17 ? '#3fa596' : '#aef3e4';
  }),
  zero: () => { const { g } = motGrille('zero', true), w = g[0].length; return tsPix(w, 42, (x, y) => g[y - 1]?.[x] ? (g[y - 2]?.[x] ? (tr(x, y) + (y - 14) / 26 > .62 ? '#3fa596' : '#7fe7d2') : '#dcfff7') : 0); },
  carnet: () => tsPix(56, 42, (x, y) => { // le carnet ouvert, une luciole au-dessus
    const ax = Math.abs(x - 27.5), h = 9 + Math.round(Math.sin(Math.min(1, ax / 26) * Math.PI) * -3), b = 36 + h - 9; if (Math.abs(x - 41) < 2 && y < 5) return y === 2 ? '#ffffff' : '#7fe7d2'; if (ax > 26.5 || y < h || y > b) return; if (y > b - 3 || ax > 25) return y > b - 2 ? '#5f3f2a' : '#8a6344'; if (ax < 1) return '#8a7d60'; if (y === h) return '#fffaf0';
    const l = y - h; if (l > 4 && l < 22 && l % 4 === 1 && ax > 4 && ax < 22 - hsh(y, x > 27 ? 1 : 2) % 9) return x > 27 && l > 12 ? 0 || '#1c6b60' : '#66543a'; return ax < 4 ? '#cdbd94' : '#efe4c8';
  }),
};

// ---------- les cartes
const ENT = { on: false, forme: null, t: 0, h: 0 }; ENT.charge = new Promise(r => ENT.pret = r); ENT.debut = new Promise(r => ENT.ouvre = r); // h : horloge des cartes, elle ne saute pas si le navigateur se fige
// mouvement réduit à l'entrée : le choix fait dans le jeu, sinon celui du système. En jeu, seul le réglage Confort compte (CALM)
const RMOUV = matchMedia('(prefers-reduced-motion: reduce)');
function entDoux() { return SET.calme ?? RMOUV.matches; }
// les images qui arrivent : montré seulement si ça dure
{
  const e = $('#echarge'); let fini = false; document.body.classList.add('charge'); e.innerHTML = `Chargement<span>${'<i></i>'.repeat(12)}</span>`;
  const iv = setInterval(() => { if (fini) return; if (performance.now() > 900) e.classList.add('la'); const n = Math.floor(CHARGE.fait / Math.max(1, CHARGE.n) * 12); e.querySelectorAll('i').forEach((x, i) => x.classList.toggle('on', i < n)); }, 120);
  ENT.charge.then(() => { fini = true; clearInterval(iv); document.body.classList.remove('charge'); e.classList.remove('la'); setTimeout(() => e.remove(), 400); });
}
const THEMES_DURS = ['Mort d\'un proche, deuil', 'Disparition d\'un parent', 'Abandon, solitude', 'Maladie, adieux', 'Enfants en détresse', 'Mémoire qui s\'efface', 'Culpabilité, regrets', 'Angoisse, scènes troublantes'];
function entSuite() {
  const l = [
    { k: 'casque', dur: 4300, txt: '<p>Ce jeu est mieux avec un casque.</p>' },
    { k: 'brume', dur: 11000, txt: `<p>Cette histoire est triste, et parfois dure.</p><ul>${THEMES_DURS.map(t => `<li>${t}</li>`).join('')}</ul><small>Fais une pause quand tu en as besoin.<br>Si un sujet te touche de trop près, parles-en à quelqu'un de confiance.</small>` },
    { k: 'lumiere', dur: 5000, txt: `<p>Des lumières clignotent dans la brume.<br>L'image peut trembler et glisser.</p><button type="button" class="ecalme btn pierre" aria-pressed="${entDoux()}">${entDoux() ? 'Effets réduits' : 'Réduire les effets'}</button><small>À activer en cas d'épilepsie photosensible, de migraine ou de nausée. Se change dans les Réglages, partie Confort.</small>` },
    { k: 'zero', dur: 4000, av: '<p>Un jeu de</p>', txt: '' },
    { k: 'carnet', dur: 4500, txt: `<p>Monstres et personnages : Tuxemon, CC BY-SA 4.0 et CC BY.<br>Musiques : Yubatake, CC BY 3.0. Meubles : Arslan Eren, CC0.</p><small>Version ${VERSION}. Tous les noms sont dans les crédits.</small>` }];
  return l;
}
const entY = k => k === 'brume' || k === 'lumiere' ? innerHeight < 620 ? .2 : .25 : .42; // les mêmes hauteurs sont dans entree.css
function entTaille() { const S = Math.max(2, Math.round(Math.min(innerWidth / 300, innerHeight / 180))); ENT.W = Math.ceil(innerWidth / S); ENT.H = Math.ceil(innerHeight / S); const c = $('#entree canvas'); if (c.width === ENT.W && c.height === ENT.H) return; c.width = ENT.W; c.height = ENT.H; if (ENT.forme) entForme(ENT.forme.k); }
function entForme(k) { // les pixels du dessin, et les lucioles qui partent les remplir
  const m = CARTON[k](), d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data, W = ENT.W, H = ENT.H, ox = Math.round((W - m.width) / 2), oy = Math.round(H * entY(k) - m.height / 2), px = [], now = ENT.h;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) px.push([ox + (i / 4) % m.width, oy + Math.floor(i / 4 / m.width), `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`]);
  ENT.forme = { k, t: now, fin: 0, px: px.map(([x, y, c]) => { const a = Math.random() * 6.28, r = 26 + Math.random() * 60; return [x, y, c, x + Math.cos(a) * r, y + Math.sin(a) * r * .7, Math.random() * 1100, Math.random()]; }) };
}
function entDessine() {
  if (!ENT.on) return; requestAnimationFrame(entDessine); const reel = performance.now(), dt = reel - ENT.t; if (dt < 15) return; ENT.t = reel; const now = ENT.h += Math.min(dt, 40); entTaille(); const doux = entDoux(), { W, H } = ENT, x = $('#entree canvas').getContext('2d'), t = doux ? 40 : now / 1000;
  x.clearRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const a = (i * 7919 % 997) / 997, b = (i * 6151 % 991) / 991, k = Math.sin(t * (.35 + a * .4) + i * 1.9); if (k < -.1) continue; const X = a * W + Math.sin(t * .13 + i) * 16, Y = b * H + Math.cos(t * .16 + i * 2) * 10; x.globalAlpha = k * .35; x.drawImage(ctLueur('#3fa596', 6), Math.round(X - 6), Math.round(Y - 6)); x.globalAlpha = Math.min(1, k + .1); rc(x, X, Y, 1, 1, '#a9f3e4'); } x.globalAlpha = 1;
  const f = ENT.forme; if (!f) return; const fin = f.fin ? (now - f.fin) / (f.vite ? 450 : 1300) : 0; if (fin >= 1) return void (ENT.forme = null);
  if (f.k !== 'carnet') { x.globalAlpha = Math.max(0, Math.min(1, (now - f.t - 900) / 1400) * (1 - fin)) * .5; const m = ctLueur('#1f6a66', 62, 40); x.drawImage(m, Math.round(W / 2 - 62), Math.round(H * entY(f.k) - 40)); x.globalAlpha = 1; }
  if (doux) { x.globalAlpha = Math.min(1, (now - f.t) / 500) * (1 - fin); for (const [a, b, c] of f.px) rc(x, a, b, 1, 1, c); x.globalAlpha = 1; return; } // le dessin apparaît sur place
  for (const [a, b, c, u, v, ret, r] of f.px) {
    const k = Math.max(0, Math.min(1, (now - f.t - ret) / 1700)), e = k * k * (3 - 2 * k); if (!k) continue;
    if (fin) { if (r < fin) continue; rc(x, a + Math.sin(r * 40 + fin * 2) * fin * 6, b - fin * (4 + r * 15), 1, 1, r < fin + .3 ? '#7fe7d2' : c); continue; }
    rc(x, u + (a - u) * e, v + (b - v) * e, 1, 1, k < 1 ? '#7fe7d2' : c);
  }
  if (f.k === 'casque' && !fin && now - f.t > 2400) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { // le son qui sort
    const a = ((now - f.t) / 3000 + i / 3) % 1; x.globalAlpha = 1 - a; const r = 5 + a * 15; for (let q = -7; q <= 7; q++) { const g = q / 10; rc(x, W / 2 + s * (23 + Math.cos(g) * r), H * .42 + 9 + Math.sin(g) * r, 1, 1, '#7fe7d2'); } } x.globalAlpha = 1;
}
async function motifDoux() { // les 4 notes d'Aldric, dès que le navigateur laisse passer le son
  const A = introAudio(); if (!A) return; await Promise.race([A.resume().catch(() => {}), attendsE(200)]); if (A.state === 'running' && !ENT.joue) { ENT.joue = 1; aldricMotif(.85, .12); }
}
async function cartesEntree(revoir) { // clic ou touche : carte suivante. Échap ou « Passer » : tout de suite au menu
  const E = $('#entree'), z = E.querySelector('.etxt'), ps = E.querySelector('.epas'), L = entSuite(); let tout = false, avance = null, pause = 0; ENT.joue = 0; ENT.on = true; E.className = 'cartes'; E.classList.toggle('doux', entDoux()); ps.textContent = 'Passer'; E.querySelector('.esui').textContent = 'Une touche ou un clic pour continuer'; requestAnimationFrame(entDessine);
  const touche = e => { if (e.ctrlKey || e.altKey || e.metaKey || /^(F\d+|Shift|Control|Alt|Meta|CapsLock|AudioVolume.*|Dead|Unidentified)$/.test(e.key)) return; e.stopImmediatePropagation(); if (e.key === 'Tab' || (e.key === 'Enter' || e.key === ' ') && document.activeElement?.closest?.('#entree button')) return; e.preventDefault(); if (e.repeat) return; if (e.key === 'Escape') tout = true; motifSiCasque(); avance?.(); };
  const clic = e => { if (!e.target.closest('#entree')) return; motifSiCasque(); if (e.target.closest('.ecalme')) { SET.calme = !entDoux(); applySettings(); E.classList.toggle('doux', SET.calme); const b = e.target.closest('.ecalme'); b.textContent = SET.calme ? 'Effets réduits' : 'Réduire les effets'; b.setAttribute('aria-pressed', !!SET.calme); pause = performance.now() + 1500; return; } if (e.target.closest('.epas')) tout = true; avance?.(); };
  const motifSiCasque = () => { if (ENT.forme?.k === 'casque' && !ENT.joue) setTimeout(motifDoux, 0); };
  addEventListener('keydown', touche, true); E.addEventListener('click', clic);
  try {
    await Promise.race([Promise.all([ENT.charge, attendsE(400)]), attendsE(1200)]); ENT.ouvre(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, revoir ? 0 : 250))); entTaille(); // les images d'abord : pendant le chargement, l'écran se figeait sur la première carte
    for (const [i, c] of L.entries()) {
      if (tout) break; entForme(c.k); ENT.carte = c.k; z.innerHTML = `<div class="av">${c.av || ''}</div><div class="ap">${c.txt}</div>`; z.className = 'etxt ' + c.k; void z.offsetWidth; z.classList.add('la'); E.querySelector('.epts').innerHTML = L.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join(''); if (c.k === 'casque') motifDoux();
      const t0 = performance.now(); let va = false; avance = () => { va = true; }; while (!va && (performance.now() - t0 < c.dur + 400 || performance.now() < pause)) await attendsE(40); avance = null; z.classList.remove('la'); if (ENT.forme) Object.assign(ENT.forme, { fin: ENT.h, vite: va || tout }); await attendsE(tout ? 120 : va ? 480 : 1350);
    }
  } finally { removeEventListener('keydown', touche, true); E.removeEventListener('click', clic); try { localStorage.setItem(VU_KEY, VERSION); } catch {} ENT.forme = null; ENT.carte = ''; z.innerHTML = ''; E.className = 'attend'; }
}
async function revoirEntree() { closeWin(); if (mode === 'title') tmStop(.3); await cartesEntree(true); $('#entree').className = 'fini'; ENT.on = false; if (mode === 'title') tmStart(); }
// première fois seulement ; pendant ce temps les images se chargent derrière
const ENTREE = (async () => { try { const retour = sessionStorage.getItem('echos_retour'); sessionStorage.removeItem('echos_retour'); if (!localStorage.getItem(VU_KEY) || SET.accueil && !retour) { try { await document.fonts.load('16px "Echos Pixel"', 'Aé'); } catch {} await cartesEntree(); } } catch (e) { console.error(e); } })();

// ---------- logo : Échos en papier crème, d'Aubrume en luciole, ombre dure. Les lettres se posent une par une
const LOGO = { t0: 0, im: null, bord: [], px: [] };
function logoPeint() {
  const a = motGrille('Echos', true), b = motGrille("d'Aubrume"), P = 14, HA = 12, W = 138 + P * 2, H = P + HA + 40 + 6 + 20 + 8 + P; LOGO.P = P; LOGO.b = [];
  const g = Array.from({ length: H }, () => new Uint8Array(W)), met = (m, y0) => m.g.forEach((r, j) => r.forEach((v, i) => { if (v) g[y0 + j][P + i] = y0 > 50 ? 2 : 1; })); met(a, P + HA); met(b, P + HA + 46);
  for (const [x0, x1] of a.boites) LOGO.b.push([x0 + P, x1 + P, 0, P + HA + 45]); for (const [x0, x1] of b.boites) LOGO.b.push([x0 + P, x1 + P, P + HA + 45, H]);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4 + (i >> 1); j++) g[P + HA - 4 - i][P + 10 + i + j] = 3; // l'accent : un trait de lumière
  const at = (x, y) => g[y]?.[x] || 0, ya = P + HA, yb = ya + 46; LOGO.bord = []; LOGO.px = [];
  LOGO.im = tsPix(W, H, (x, y) => {
    const v = at(x, y); if (v) { if (!at(x, y - 1) && v < 3) LOGO.bord.push([x, y]); if ((x * 7 + y * 13) % 11 === 0) LOGO.px.push([x, y]); }
    if (v === 3) return '#dcfff7'; if (v === 1) { const k = (y - ya) / 40 + tr(x, y) * .16; return !at(x, y - 1) ? '#ffffff' : !at(x + 1, y) && at(x - 1, y) ? '#c9b88c' : k < .34 ? '#fff6e0' : k < .72 ? '#efe4c8' : '#dccb9f'; }
    if (v === 2) { const k = (y - yb) / 20 + tr(x, y) * .2; return !at(x, y - 1) ? '#f0fff9' : k < .4 ? '#aef3e4' : k < .78 ? '#7fe7d2' : '#4fc0ae'; }
    for (let i = 1; i <= 3; i++) if (at(x, y - i) === 1) return i < 3 ? '#6b5a3c' : '#3a3020'; if (at(x, y - 1) === 2) return '#1c5f58'; // épaisseur
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, -2], [0, -3], [0, -4], [0, -5], [1, -3], [-1, -3], [1, -4], [-1, -4]]) if (at(x + i, y + j)) return '#050d11'; // contour et ombre dure
  });
  const L = $('#logo'); L.width = W; L.height = H; LOGO.vol = LOGO.px.map(([x, y]) => [x, y, x + (Math.random() - .5) * 130, y + 20 + Math.random() * 70, Math.random()]); LOGO.net = 0;
}
function logoDessine(now) {
  const L = $('#logo'), x = L.getContext('2d'), e = now - LOGO.t0 - 1000, n = LOGO.b.length, pas = 170, doux = entDoux(); if (doux) { x.clearRect(0, 0, L.width, L.height); x.drawImage(LOGO.im, 0, 0); return; } if (e > n * pas + 1500 && now - (LOGO.ec || 0) > 1500) LOGO.ec = now, LOGO.pt = LOGO.bord[Math.floor(Math.random() * LOGO.bord.length)];
  x.clearRect(0, 0, L.width, L.height);
  LOGO.b.forEach(([x0, x1, y0, y1], i) => { const k = Math.floor(Math.max(0, Math.min(1, (e - i * pas) / 420)) * 5) / 5; if (!k) return; x.globalAlpha = k; x.drawImage(LOGO.im, x0 - 1, y0, x1 - x0 + 2, y1 - y0, x0 - 1, y0 + Math.round((1 - k) * 3), x1 - x0 + 2, y1 - y0); }); x.globalAlpha = 1;
  if (e < n * pas + 900) for (const [a, b, u, v, r] of LOGO.vol) { const i = LOGO.b.findIndex(([x0, x1, y0, y1]) => a >= x0 && a < x1 && b >= y0 && b < y1), k = (e - i * pas + 900 - r * 300) / 900; if (k < 0 || k > 1.5) continue; const q = 1 - (1 - Math.min(1, k)) ** 3; x.globalAlpha = k > 1 ? 1 - (k - 1) * 2 : 1; rc(x, u + (a - u) * q, v + (b - v) * q, 1, 1, k > .8 ? '#ffffff' : '#7fe7d2'); } x.globalAlpha = 1;
  if (LOGO.pt && LOGO.ec && now - LOGO.ec < 520) { const [a, b] = LOGO.pt, r = now - LOGO.ec < 130 || now - LOGO.ec > 390 ? 1 : 3; rc(x, a - r, b, r * 2 + 1, 1, '#ffffff'); rc(x, a, b - r, 1, r * 2 + 1, '#ffffff'); } // un éclat de temps en temps
  if (e > n * pas) { const k = .35 + Math.sin(now / 900) * .15; x.globalCompositeOperation = 'lighter'; x.globalAlpha = k; x.drawImage(ctLueur('#3fa596', 12), LOGO.P + 4, LOGO.P - 7); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  if (e > n * pas && TS.p) { // le titre est dans la scène : la brume passe devant le bas des lettres, trois lucioles les éclairent en passant
    const s = now / 1000, W = L.width, m = TS.p.brume; x.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 3; i++) { const a = W * (.5 + .46 * Math.sin(s * (.17 + i * .06) + i * 2.1)), b = LOGO.P + 34 + i * 16 + Math.sin(s * .5 + i) * 7; x.globalAlpha = .5; x.drawImage(ctLueur('#7fe7d2', 15), Math.round(a - 15), Math.round(b - 15)); }
    x.globalAlpha = .22; for (let k = Math.round(s * 5 % m.width) - m.width; k < W; k += m.width) { x.drawImage(m, k, 50); x.drawImage(m, k + 40, L.height - 34); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) { const a = W * (.5 + .46 * Math.sin(s * (.17 + i * .06) + i * 2.1)), b = LOGO.P + 34 + i * 16 + Math.sin(s * .5 + i) * 7, k = .6 + Math.sin(s * 1.6 + i * 2) * .4; x.globalAlpha = k; rc(x, a, b, 1, 1, '#ffffff'); x.globalAlpha = k * .6; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) rc(x, a + u, b + v, 1, 1, '#a9f3e4'); } x.globalAlpha = 1;
  }
}

// ---------- musique du titre : boîte à musique autour du motif d'Aldric, nappes, vent et eau. Rien n'est téléchargé
const TM = { iv: 0, bus: null, at: 0, m: 0, veut: false };
const TM_AC = [[45, 52, 60, 64], [41, 48, 57, 60], [48, 55, 60, 64], [43, 50, 59, 62], [45, 52, 60, 64], [41, 48, 57, 60], [38, 50, 57, 65], [40, 52, 59, 64]]; // la mineur, fa, do, sol, la mineur, fa, ré mineur, mi
const TM_BM = [[[0, 69], [1, 72], [2, 76], [3, 74]], [[1, 72], [3, 69]], [[0, 67], [1, 72], [2, 76], [3, 79]], [[0, 74], [2, 71]], [[0, 81], [1, 84], [2, 88], [3, 86]], [[0, 84], [2, 81]], [[0, 77], [1, 76], [2, 74], [3, 69]], [[0, 71], [2, 68]]];
async function tmStart() {
  TM.veut = true; if (TM.iv || !AUD.on) return; const A = introAudio(); if (!A) return; await Promise.race([A.resume().catch(() => {}), attendsE(150)]); if (A.state !== 'running' || TM.iv || !TM.veut) return; // bloqué : relancé au premier geste
  const bus = TM.bus = A.createGain(), d = A.createDelay(1), r = A.createGain(); bus.gain.setValueAtTime(0, A.currentTime); bus.gain.linearRampToValueAtTime(.75, A.currentTime + 2.5); d.delayTime.value = .42; r.gain.value = .34; bus.connect(ISND.master); bus.connect(d); d.connect(r); r.connect(d); r.connect(ISND.master); TM.echo = r; TM.at = A.currentTime + .25; TM.m = 0; introAmbience(true);
  const note = (m, t, dur, v, boite) => { const f = 440 * 2 ** ((m - 69) / 12); for (const [k, a] of boite ? [[1, 1], [2.01, .3], [4.02, .1]] : [[1, 1], [1.004, .7]]) { const o = A.createOscillator(), g = A.createGain(); o.type = boite ? 'sine' : 'triangle'; o.frequency.value = f * k; g.gain.setValueAtTime(0, t); if (boite) { g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + dur); } else { g.gain.linearRampToValueAtTime(v * a, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur); } o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .05); } };
  const tic = () => { if (!AUD.on || mode !== 'title') return tmStop(.6); introAudio(); while (TM.at < A.currentTime + 1.2) { const i = TM.m % 8; for (const [j, m] of TM_AC[i].entries()) note(m, TM.at, 4.1, j ? .022 : .05); for (const [b, m] of TM_BM[i]) note(m, TM.at + b * .8 + Math.random() * .012, 2.4, .13 - (m > 80 ? .05 : 0), 1); TM.m++; TM.at += 3.2; } }; tic(); if (TM.veut) TM.iv = setInterval(tic, 300);
}
function tmStop(s = 1.2) { TM.veut = false; clearInterval(TM.iv); TM.iv = 0; const A = ISND.ac; if (TM.bus && A) { const b = TM.bus, r = TM.echo; b.gain.cancelScheduledValues(A.currentTime); b.gain.setTargetAtTime(0, A.currentTime, s / 3); setTimeout(() => { b.disconnect(); r.disconnect(); }, s * 1500 + 900); introAmbience(false); } TM.bus = null; }
const _toggleSoundE = toggleSound; toggleSound = function () { if (mode !== 'title') return _toggleSoundE(); AUD.on = !AUD.on; localStorage.setItem('echos_son', AUD.on ? '1' : '0'); if (AUD.on) tmStart(); else { tmStop(.2); if (ISND.master) ISND.master.gain.value = 0; } onSound(); };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (mode === 'title' && !TM.iv && !ENT.carte && !$('#title').classList.contains('hidden')) setTimeout(tmStart, 0); });

// ---------- l'écran titre
const APPLI = !!(window.__TAURI__ || window.__TAURI_INTERNALS__ || /Electron/i.test(navigator.userAgent) || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
const sonT = k => { if (!aGeste() || !uiLibre(k === 'va' ? 90 : 0)) return; canal('vi', () => { if (k === 'va') an(523, 0, .09, .035, 'sine', 587); else { an(659, 0, .25, .05); an(988, .07, .5, .04); } }); };
function titreTaille() { const k = Math.max(2, Math.floor(Math.min(innerWidth / (innerWidth < 760 ? 172 : 300), innerHeight / 180))); document.documentElement.style.setProperty('--lk', k + 'px'); $('#title').classList.toggle('grand', innerHeight >= 940 && innerWidth >= 1500); $('#title').classList.toggle('geant', innerHeight >= 1300 && innerWidth >= 2100); menuTitre.pose?.(); }
const tRangs = L => { const r = []; for (const [j, b] of L.entries()) { const y = b.closest('.tuiles') || b; (r.at(-1)?.y === y ? r.at(-1) : r[r.push({ y, l: [] }) - 1]).l.push(j); } return r.map(x => x.l); }; // boutons posés côte à côte : une rangée
function titreBoucle(now) {
  if ($('#title').classList.contains('hidden')) { TS.on = false; return; } requestAnimationFrame(titreBoucle); titreFocus(); if (document.hidden || ENT.carte || now - (TS.der || 0) < 1000 / 30 - 4) return; TS.der = now;
  tsPeint(); tsDessine(now); if (now - LOGO.t0 < 6500 || now - (LOGO.l || 0) > 60) { LOGO.l = now; logoDessine(now); }
}
addEventListener('pointermove', e => { TS.mx = e.clientX / innerWidth * 2 - 1; }); addEventListener('resize', titreTaille);
// un menu du titre : flèches ou ZQSD, Entrée, souris. La luciole suit le choix. Rend la valeur du bouton
function menuTitre(html, { def = 0, suite = {}, retour } = {}) {
  const tb = $('#title .tbody'); tb.innerHTML = html; const L = [...tb.querySelectorAll('button')], luc = document.createElement('i'); luc.className = 'luc'; tb.append(luc); let i = def;
  const pose = (n, son) => { if (n === i && son) return; i = n; L.forEach((b, j) => b.classList.toggle('sel', j === i)); if (son && L.includes(document.activeElement)) L[i].focus({ preventScroll: true }); luc.classList.toggle('haut', !!L[i].closest('.tuiles')); { const z = tb.currentCSSZoom || 1, T = tb.getBoundingClientRect(), b = L[i], h = b.closest('.tuiles') || b, r = h.getBoundingClientRect(); luc.style.top = (r.top - T.top) / z + (h === b ? b.offsetHeight / 2 : -2) + 'px'; luc.style.left = h === b ? '' : (r.left - T.left) / z + b.offsetLeft + b.offsetWidth / 2 - 8 + 'px'; } TS.appel = /^(cont|new|1)$/.test(L[i].dataset.v); if (son) sonT('va'); };
  return new Promise(res => {
    const prend = b => { sonT('ok'); const v = b.dataset.v; if (suite[v]) { suite[v](); if (ENT.clavier && infoOpen()) $('#win .x').focus(); return; } curMenu = null; res(v); };
    L.forEach((b, j) => { b.onmouseenter = () => pose(j, 1); b.onfocus = () => pose(j, 1); b.onclick = () => { pose(j); prend(b); }; });
    curMenu = { key: k => { if (infoOpen() || ENT.carte) return; if (k === 'w_son') return toggleSound(); const R = tRangs(L), q = R.findIndex(l => l.includes(i)), va = d => { const l = R[(q + d + R.length) % R.length]; return l[Math.min(l.length - 1, R[q].indexOf(i))]; }, n = { up: va(-1), left: i + L.length - 1, down: va(1), right: i + 1, debut: 0, fin: L.length - 1 }[k]; if (n !== undefined) { pose(n % L.length, 1); L[i].focus({ preventScroll: true }); } if (k === 'a') prend(L[i]); if (k === 'b' && retour !== undefined) { sonT('va'); curMenu = null; res(retour); } } };
    pose(def); document.fonts?.ready.then(() => L[i].isConnected && pose(i)); menuTitre.pose = () => L[i].isConnected && pose(i); menuTitre.focus = () => L[i].isConnected && L[i].focus({ preventScroll: true }); if (ENT.clavier) menuTitre.focus();
  });
}
// clavier : le focus suit la luciole, entre dans la fenêtre ouverte et revient au menu quand elle se ferme
function titreFocus() { const T = $('#title'), o = !$('#win').classList.contains('hidden'); if (T.inert === o) return; T.inert = o; if (!o && ENT.clavier) menuTitre.focus?.(); }
addEventListener('pointerdown', () => { ENT.clavier = 0; }, true);
addEventListener('keydown', e => {
  ENT.clavier = 1; if (e.ctrlKey || e.altKey || e.metaKey || ENT.carte) return; const b = document.activeElement?.closest?.('button, a[href], select, summary'), titre = mode === 'title' && !$('#title').classList.contains('hidden');
  if (titre && !infoOpen() && (e.key === 'Home' || e.key === 'End')) { e.preventDefault(); return void curMenu?.key(e.key === 'Home' ? 'debut' : 'fin'); }
  // Entrée et Espace appuient sur le bouton qui a le focus. Le jeu prenait ces touches pour lui : réglages, langue et création du dresseur restaient bloqués au clavier
  if ((e.key === 'Enter' || e.key === ' ') && b && !b.matches('[data-k].sel') && (b.closest('#win .form') || infoOpen() && b.closest('#win') || titre && b.closest('#title') && !b.closest('.tbody'))) { e.stopImmediatePropagation(); if (e.repeat) e.preventDefault(); }
}, true);
// les Réglages se redessinent à chaque choix : le focus reste sur le même bouton
$('#win').addEventListener('click', e => { const b = e.target.closest('.setw button'); if (!b || !ENT.clavier || mode !== 'title') return; const n = [...document.querySelectorAll('#win .setw button')].indexOf(b); setTimeout(() => { if (!$('#win').contains(document.activeElement)) document.querySelectorAll('#win .setw button')[n]?.focus(); }, 0); }, true);
function titreEnLigne() { const n = net.on ? Object.keys(net.others).length : 0, e = $('#tligne'); e.textContent = n ? n > 1 ? `${n} joueurs en ligne` : '1 joueur en ligne' : lienTexte(); }
async function title() {
  mode = 'title'; save = { map: 'bourg', team: [], flags: {} }; $('#hud').classList.add('hidden'); titreTaille(); tsPeint(); ENT.pret(); await ENTREE;
  const T = $('#title'), premier = !LOGO.im; T.classList.remove('hidden'); tsPeint(); if (premier) logoPeint(); TS.t0 = LOGO.t0 = performance.now(); T.classList.toggle('doux', entDoux()); T.classList.remove('la'); void T.offsetWidth; T.classList.add('la'); clearTimeout(title.fl); title.fl = setTimeout(() => T.classList.remove('la'), 2300); // arrivée finie : le menu est repeint net, sans calque resté de l'animation
  $('#entree').className = 'fini'; ENT.on = false; $('#tver').textContent = `Version ${VERSION}`; T.querySelector('.credit').innerHTML = `<i>${ico('casque')}</i><span>Mieux avec un casque</span>`; titreEnLigne(); clearInterval(title.iv); title.iv = setInterval(titreEnLigne, 1500); if (!TS.on) { TS.on = true; requestAnimationFrame(titreBoucle); } tmStart();
  const B = (v, t, c = 'pierre', ic = '') => `<button type="button" class="btn ${c}" data-v="${v}">${ic ? `<i class="ic">${ico(ic)}</i>` : ''}<span>${t}</span></button>`, fin = () => { clearInterval(title.iv); tmStop(); };
  const part0 = async suite => { fin(); if (!entDoux()) { TS.part = performance.now(); await attendsE(520); } await fade(() => { T.classList.add('hidden'); TS.part = 0; suite?.(); }); }; // la brume se referme, puis le jeu
  const ou = s => s.map === 'donjon' && s.dun?.fl ? `Étage ${s.dun.fl}` : MAPS[s.map]?.name || 'Cendrebourg', quand = () => { try { return SV.m.t ? svJour(SV.m.t) : ''; } catch { return ''; } };
  const resume = s => `<small class="ou">${esc(s.name)}, ${esc(ou(s))}</small><small class="rec">Record étage ${s.best || 0}</small>`;
  let choix, def = 0;
  while (true) {
    const old = loadSave(), tete = old && headURL(old.skin);
    choix = await menuTitre((old ? `<button type="button" class="btn papier cont" data-v="cont">${tete ? `<img class="por" src="${tete}" alt="">` : ''}<span class="cinf"><b>Continuer</b>${resume(old)}${quand() ? `<small class="ici">${quand()}</small>` : ''}</span><span class="eq">${(old.team || []).slice(0, 6).filter(m => SP[m.id]).map(m => `<img src="${icon(m.id)}" alt="">`).join('')}</span></button>` + B('new', 'Nouvelle partie', 'pierre', 'lamp')
      : `<button type="button" class="btn papier cont neuf" data-v="new"><i class="por">${ico('lamp')}</i><span class="cinf"><b>Nouvelle partie</b><small>L'histoire commence avec ton père.</small></span></button>`)
      + `<div class="tuiles">${B('rec', 'Classement', 'pierre', 'rec')}${B('set', 'Réglages', 'pierre', 'set')}${B('cre', 'Crédits', 'pierre', 'plume')}${APPLI ? B('quit', 'Quitter', 'pierre', 'porte') : ''}</div>`,
      { def, suite: { rec: () => openInfo('rec'), set: () => openSettings(), cre: () => openInfo('credits'), quit: () => NATIF ? NATIF.quitte() : window.close() } });
    if (choix === 'cont') { await part0(() => { save = old; save.box ||= []; startWorld(); }); return; }
    if (!old) break;
    const ok = await menuTitre(`<div class="garde boite" role="alertdialog" aria-label="Nouvelle partie">${tete ? `<img src="${tete}" alt="">` : ''}<p>${resume(old)}</p><p>Recommencer efface cette partie. On ne peut pas revenir en arrière.</p></div>` + B('0', 'Garder ma partie', 'papier') + B('1', 'Effacer et recommencer', 'c-red'), { retour: '0' });
    if (ok === '1') { window.svEfface?.(); localStorage.removeItem(SAVE_KEY); break; } def = 1;
  }
  await part0(); await intro();
}

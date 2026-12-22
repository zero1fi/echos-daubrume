// Échos d'Aubrume : entrée du jeu. Cartes avant le menu (casque, avertissement, auteur, crédits), logo, écran titre, musique du titre.
// Le décor est dans entree-scene.js. Les cartes ne passent qu'une fois, sauf réglage « Au lancement ».

const VERSION = '0.9.6', VU_KEY = 'echos_accueil_vu2'; // changer la fin quand l'avertissement change : tout le monde le revoit une fois
const attendsE = ms => new Promise(r => setTimeout(r, ms));
const aGeste = () => navigator.userActivation?.hasBeenActive !== false; // avant le premier geste, le navigateur refuse le son

// ---------- le nom de l'auteur : chaque pixel est une luciole qui vient se poser
const CARTON = {
  zero: () => { const { g } = motGrille('zero', true), w = g[0].length; return tsPix(w, 42, (x, y) => g[y - 1]?.[x] ? (g[y - 2]?.[x] ? (tr(x, y) + (y - 14) / 26 > .62 ? '#3fa596' : '#7fe7d2') : '#dcfff7') : 0); },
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
  return [
    { k: 'zero', dur: 2500, txt: '<p>Un jeu de</p>' },
    { k: 'avis', dur: 24000, txt: `<div class="avant boite"><h2>Avant d'entrer</h2><p>Cette histoire est triste, et parfois dure.</p><ul>${THEMES_DURS.map(t => `<li>${t}</li>`).join('')}</ul><p class="doux">Si un sujet te touche de trop près, fais une pause et parles-en à quelqu'un de confiance.</p><div class="lum"><p><b>Lumières et mouvements</b>Des lumières clignotent, l'image peut trembler. À réduire en cas d'épilepsie photosensible, de migraine ou de nausée.</p><button type="button" class="ecalme btn inter ${entDoux() ? 'sel' : ''}" aria-pressed="${!!entDoux()}">${entDoux() ? 'Effets réduits' : 'Réduire les effets'}</button></div><button type="button" class="eva btn gold">Continuer</button></div>` }];
}
const entY = () => .46;
function entTaille() { const S = Math.max(2, Math.round(Math.min(innerWidth / 300, innerHeight / 180))); ENT.W = Math.ceil(innerWidth / S); ENT.H = Math.ceil(innerHeight / S); const c = $('#entree canvas'); if (c.width === ENT.W && c.height === ENT.H) return; c.width = ENT.W; c.height = ENT.H; if (ENT.forme) entForme(ENT.forme.k); }
function entForme(k) { // les pixels du dessin, et les lucioles qui partent les remplir
  const m = CARTON[k](), d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data, W = ENT.W, H = ENT.H, ox = Math.round((W - m.width) / 2), oy = Math.round(H * entY(k) - m.height / 2), px = [], now = ENT.h;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) px.push([ox + (i / 4) % m.width, oy + Math.floor(i / 4 / m.width), `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`]);
  ENT.forme = { k, t: now, fin: 0, px: px.map(([x, y, c]) => { const a = Math.random() * 6.28, r = 26 + Math.random() * 60; return [x, y, c, x + Math.cos(a) * r, y + Math.sin(a) * r * .7, Math.random() * 520, Math.random()]; }) };
}
function entDessine() {
  if (!ENT.on) return; requestAnimationFrame(entDessine); const reel = performance.now(), dt = reel - ENT.t; if (dt < 15) return; ENT.t = reel; const now = ENT.h += Math.min(dt, 40); entTaille(); const doux = entDoux(), { W, H } = ENT, x = $('#entree canvas').getContext('2d'), t = doux ? 40 : now / 1000;
  x.clearRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const a = (i * 7919 % 997) / 997, b = (i * 6151 % 991) / 991, k = Math.sin(t * (.35 + a * .4) + i * 1.9); if (k < -.1) continue; const X = a * W + Math.sin(t * .13 + i) * 16, Y = b * H + Math.cos(t * .16 + i * 2) * 10; x.globalAlpha = k * .35; x.drawImage(ctLueur('#3fa596', 6), Math.round(X - 6), Math.round(Y - 6)); x.globalAlpha = Math.min(1, k + .1); rc(x, X, Y, 1, 1, '#a9f3e4'); } x.globalAlpha = 1;
  const f = ENT.forme; if (!f) return; const fin = f.fin ? (now - f.fin) / (f.vite ? 320 : 700) : 0; if (fin >= 1) return void (ENT.forme = null);
  { x.globalAlpha = Math.max(0, Math.min(1, (now - f.t - 900) / 1400) * (1 - fin)) * .5; const m = ctLueur('#1f6a66', 62, 40); x.drawImage(m, Math.round(W / 2 - 62), Math.round(H * entY(f.k) - 40)); x.globalAlpha = 1; }
  if (doux) { x.globalAlpha = Math.min(1, (now - f.t) / 500) * (1 - fin); for (const [a, b, c] of f.px) rc(x, a, b, 1, 1, c); x.globalAlpha = 1; return; } // le dessin apparaît sur place
  for (const [a, b, c, u, v, ret, r] of f.px) {
    const k = Math.max(0, Math.min(1, (now - f.t - ret) / 950)), e = k * k * (3 - 2 * k); if (!k) continue;
    if (fin) { if (r < fin) continue; rc(x, a + Math.sin(r * 40 + fin * 2) * fin * 6, b - fin * (4 + r * 15), 1, 1, r < fin + .3 ? '#7fe7d2' : c); continue; }
    rc(x, u + (a - u) * e, v + (b - v) * e, 1, 1, k < 1 ? '#7fe7d2' : c);
  }
  x.globalAlpha = 1;
}
async function motifDoux() { // les 4 notes d'Aldric, dès que le navigateur laisse passer le son
  const A = introAudio(); if (!A) return; await Promise.race([A.resume().catch(() => {}), attendsE(200)]); if (A.state === 'running' && !ENT.joue) { ENT.joue = 1; aldricMotif(.85, .12); }
}
// derrière les cartes, le vrai décor, la tête levée vers les nuages : le jeu est déjà là
function fondEntree() { const T = $('#title'); titreTaille(); tsPeint(); TS.t0 = performance.now() - 2400; tsCam(1); T.classList.remove('hidden', 'la'); T.classList.add('fond'); if (!TS.on) { TS.on = true; requestAnimationFrame(titreBoucle); } }
const TOUCHE_MUETTE = /^(F\d+|Shift|Control|Alt|Meta|CapsLock|AudioVolume.*|Dead|Unidentified)$/;
async function cartesEntree(revoir) { // l'auteur, puis l'avertissement. Clic ou touche : suite. Échap ou « Passer » : tout de suite au menu
  const E = $('#entree'), z = E.querySelector('.etxt'), ps = E.querySelector('.epas'), L = entSuite(); let tout = false, avance = null; ENT.joue = 0; ps.textContent = 'Passer';
  const touche = e => { if (e.ctrlKey || e.altKey || e.metaKey || TOUCHE_MUETTE.test(e.key)) return; e.stopImmediatePropagation(); const b = document.activeElement?.closest?.('#entree button'); if (e.key === 'Tab' || (e.key === 'Enter' || e.key === ' ') && b) return; e.preventDefault(); if (e.repeat) return; motif(); if (e.key === 'Escape') tout = true; else if (ENT.carte === 'avis' && e.key !== 'Enter' && e.key !== ' ') return; avance?.(); };
  const clic = e => { if (!e.target.closest('#entree')) return; motif(); const b = e.target.closest('.ecalme'); if (b) { SET.calme = !entDoux(); applySettings(); E.classList.toggle('doux', SET.calme); b.textContent = SET.calme ? 'Effets réduits' : 'Réduire les effets'; b.classList.toggle('sel', !!SET.calme); b.setAttribute('aria-pressed', !!SET.calme); return; } if (e.target.closest('.epas')) tout = true; else if (ENT.carte === 'avis' && !e.target.closest('.eva')) return; avance?.(); };
  const motif = () => { ENT.geste = 1; if (!ENT.joue) setTimeout(motifDoux, 0); };
  addEventListener('keydown', touche, true); E.addEventListener('click', clic);
  try {
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); fondEntree(); ENT.on = true; E.className = 'cartes'; E.classList.toggle('doux', entDoux()); requestAnimationFrame(entDessine);
    await Promise.race([Promise.all([ENT.charge, attendsE(300)]), attendsE(900)]); ENT.ouvre(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, revoir ? 0 : 150))); entTaille(); // les images d'abord : pendant le chargement, l'écran se figeait sur la première carte
    for (const c of L) {
      if (tout) break; if (CARTON[c.k]) entForme(c.k); ENT.carte = c.k; z.innerHTML = c.txt; z.className = 'etxt ' + c.k; E.dataset.carte = c.k; void z.offsetWidth; z.classList.add('la'); if (c.k === 'zero') motifDoux(); z.querySelector('.eva')?.focus({ preventScroll: true });
      const t0 = performance.now(); let va = false; avance = () => { va = true; }; while (!va && performance.now() - t0 < c.dur + 400) await attendsE(40); avance = null; z.classList.remove('la'); if (ENT.forme) Object.assign(ENT.forme, { fin: ENT.h, vite: va || tout }); await attendsE(tout ? 120 : va || !ENT.forme ? 340 : 700);
    }
  } finally { removeEventListener('keydown', touche, true); E.removeEventListener('click', clic); try { localStorage.setItem(VU_KEY, VERSION); } catch {} ENT.forme = null; ENT.carte = ''; ENT.vues = 1; z.innerHTML = ''; E.className = 'attend'; }
}
async function revoirEntree() { closeWin(); if (mode === 'title') tmStop(.3); const dedans = mode !== 'title'; await cartesEntree(true); $('#entree').className = 'fini'; ENT.on = false; $('#title').classList.remove('fond'); if (dedans) $('#title').classList.add('hidden'); else { tsCam(0, 1600); tmStart(); } }
// première fois seulement ; pendant ce temps les images se chargent derrière
const ENTREE = (async () => { try { const retour = ENT.retour = sessionStorage.getItem('echos_retour'); sessionStorage.removeItem('echos_retour'); if (!localStorage.getItem(VU_KEY) || SET.accueil && !retour) { try { await Promise.all([document.fonts.load('16px "Aubrume Texte"', 'Aé'), document.fonts.load('24px "Aubrume Titre"', 'Aé')]); } catch {} await cartesEntree(); } } catch (e) { console.error(e); } })();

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
  const L = $('#logo'), x = L.getContext('2d'), e = now - LOGO.t0 - 450, n = LOGO.b.length, pas = 95, doux = entDoux(); if (doux) { x.clearRect(0, 0, L.width, L.height); x.drawImage(LOGO.im, 0, 0); return; } if (e > n * pas + 1500 && now - (LOGO.ec || 0) > 1500) LOGO.ec = now, LOGO.pt = LOGO.bord[Math.floor(Math.random() * LOGO.bord.length)];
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
function titreTaille() { // le nom du jeu le plus grand possible, sans jamais toucher le menu
  const T = $('#title'), max = Math.max(2, Math.floor(Math.min(innerWidth / (innerWidth < 760 ? 172 : 300), innerHeight / 180))); T.classList.toggle('grand', innerHeight >= 940 && innerWidth >= 1500); T.classList.toggle('geant', innerHeight >= 1300 && innerWidth >= 2100);
  let k = max; if (T.querySelector('.lignes')) { const y = T.querySelector('.tbody').getBoundingClientRect().top; while (k > 2 && innerHeight * .025 + 10 + 92 * k > y - 6) k--; TS.lk = [max, k]; } else if (TS.lk?.[0] === max) k = TS.lk[1]; document.documentElement.style.setProperty('--lk', k + 'px'); menuTitre.pose?.();
}
const tRangs = L => { const r = []; for (const [j, b] of L.entries()) { const y = b.offsetTop; (r.at(-1)?.y === y ? r.at(-1) : r[r.push({ y, l: [] }) - 1]).l.push(j); } return r.map(x => x.l); }; // boutons posés côte à côte : une rangée
function titreBoucle(now) {
  if ($('#title').classList.contains('hidden')) { TS.on = false; return; } requestAnimationFrame(titreBoucle); titreFocus(); if (document.hidden || now - (TS.der || 0) < 1000 / 30 - 4) return; TS.der = now;
  tsPeint(); tsDessine(now); if (LOGO.im && !$('#title').classList.contains('fond')) if (now - LOGO.t0 < 6500 || now - (LOGO.l || 0) > 60) { LOGO.l = now; logoDessine(now); }
}
addEventListener('pointermove', e => { TS.mx = e.clientX / innerWidth * 2 - 1; }); addEventListener('resize', titreTaille);
// un menu du titre : flèches ou ZQSD, Entrée, souris. La luciole suit le choix. Rend la valeur du bouton
function menuTitre(html, { def = 0, suite = {}, retour } = {}) {
  const tb = $('#title .tbody'); tb.innerHTML = html; const L = [...tb.querySelectorAll('button')], luc = document.createElement('i'); luc.className = 'luc'; tb.append(luc); let i = def;
  const pose = (n, son) => { if (n === i && son) return; i = n; L.forEach((b, j) => b.classList.toggle('sel', j === i)); if (son && L.includes(document.activeElement)) L[i].focus({ preventScroll: true }); { const b = L[i]; luc.style.top = b.offsetTop + b.offsetHeight / 2 + 'px'; luc.style.left = b.offsetLeft - 22 + 'px'; } TS.appel = /^(cont|new|1)$/.test(L[i].dataset.v); if (son) sonT('va'); };
  return new Promise(res => {
    const prend = b => { sonT('ok'); const v = b.dataset.v; if (suite[v]) { suite[v](); if (ENT.clavier && infoOpen()) $('#win .x').focus(); return; } curMenu = null; res(v); };
    L.forEach((b, j) => { b.onmouseenter = () => pose(j, 1); b.onfocus = () => pose(j, 1); b.onclick = () => { pose(j); prend(b); }; });
    curMenu = { key: k => { if (infoOpen() || ENT.carte) return; if (k === 'w_son') return toggleSound(); const R = tRangs(L), q = R.findIndex(l => l.includes(i)), va = d => { const l = R[(q + d + R.length) % R.length]; return l[Math.min(l.length - 1, R[q].indexOf(i))]; }, n = { up: va(-1), left: i + L.length - 1, down: va(1), right: i + 1, debut: 0, fin: L.length - 1 }[k]; if (n !== undefined) { pose(n % L.length, 1); L[i].focus({ preventScroll: true }); } if (k === 'a') prend(L[i]); if (k === 'b' && retour !== undefined) { sonT('va'); curMenu = null; res(retour); } } };
    pose(def); document.fonts?.ready.then(() => L[i].isConnected && pose(i)); menuTitre.pose = () => L[i].isConnected && pose(i); menuTitre.focus = () => L[i].isConnected && L[i].focus({ preventScroll: true }); if (ENT.clavier) menuTitre.focus(); titreTaille();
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
// « une touche » : le navigateur refuse le son avant le premier geste, et l'écran laisse voir la Tour. Une fois par visite, jamais au retour d'une partie
function seuilTitre(T) {
  T.classList.add('seuil'); $('#title .tbody').innerHTML = '<p class="appel"><i></i><span>Appuie sur une touche</span></p>';
  return new Promise(res => {
    const fin = e => { if ($('#maj')) return; if (e.type === 'keydown') { if (e.ctrlKey || e.altKey || e.metaKey || e.key === 'Tab' || TOUCHE_MUETTE.test(e.key) || document.activeElement?.id === 'tlang') return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; } else if (e.target.closest?.('#tlang, #svavis, #majavis')) return; removeEventListener('keydown', fin, true); removeEventListener('click', fin, true); setTimeout(() => { sonT('ok'); tmStart(); }, 0); T.classList.remove('seuil'); $('#title .tbody').innerHTML = ''; res(); };
    addEventListener('keydown', fin, true); addEventListener('click', fin, true);
  });
}
// entre le titre et le jeu : le nom du lieu et un conseil vrai, le temps que le sol se peigne. Une touche ou un clic passe
const CONSEILS = ["Clique une case : ton dresseur y va tout seul.", "Sur la petite carte, le violet est un portail et le jaune un coffre.", "Un Écho K.O. se relève chez Ysolde, dans une Halte ou avec une Plume d'aube.", "Fuir peut rater. Après un échec, il faut finir le combat.", "Un point d'exclamation au-dessus de quelqu'un : il a une quête pour toi.", "Tous les dix étages, un gardien ferme le passage.", "Regarde d'abord ce qu'il craint. Ensuite seulement, lève ta lanterne."];
function passage(lieu, tete) {
  const e = document.createElement('div'); e.id = 'passage'; e.innerHTML = `<div>${tete ? `<img src="${icon(tete)}" alt="">` : ''}<b>${esc(lieu)}</b><p>${CONSEILS[Math.floor(Math.random() * CONSEILS.length)]}</p><span>${'<i></i>'.repeat(3)}</span></div>`; document.body.append(e); const t0 = performance.now(); let vite; const v = new Promise(r => vite = r);
  const touche = x => { if (x.ctrlKey || x.altKey || x.metaKey || TOUCHE_MUETTE.test(x.key)) return; x.preventDefault(); x.stopImmediatePropagation(); if (!x.repeat) vite(); }; addEventListener('keydown', touche, true); e.onclick = () => vite();
  return async () => { await Promise.race([v, attendsE(Math.max(0, 2200 - (performance.now() - t0)))]); removeEventListener('keydown', touche, true); document.body.classList.add('arrive'); e.classList.add('part'); setTimeout(() => e.remove(), 600); setTimeout(() => document.body.classList.remove('arrive'), 1400); };
}
async function title() {
  mode = 'title'; save = { map: 'bourg', team: [], flags: {} }; $('#hud').classList.add('hidden'); titreTaille(); tsPeint(); ENT.pret(); await ENTREE;
  const T = $('#title'), premier = !LOGO.im, arrive = premier && !ENT.retour; let vu; try { vu = localStorage.getItem(VU_KEY); } catch {} T.classList.remove('hidden', 'fond'); tsPeint(); if (premier) logoPeint(); LOGO.t0 = performance.now(); if (!ENT.vues) TS.t0 = LOGO.t0; tsCam(arrive ? 1 : 0); $('#title .tbody').innerHTML = '';
  const attend = arrive && !ENT.geste && !aGeste() && !DEV && vu !== 'test'; /* 'test' : posé par tests/lancer.js */ T.classList.toggle('doux', entDoux()); const entre = () => { T.classList.remove('la'); void T.offsetWidth; T.classList.add('la'); clearTimeout(title.fl); title.fl = setTimeout(() => T.classList.remove('la'), 2900); }; // arrivée finie : le menu est repeint net, sans calque resté de l'animation
  $('#entree').className = 'fini'; ENT.on = false; $('#tver').textContent = `Version ${VERSION}`; T.querySelector('.credit').innerHTML = `<i>${ico('casque')}</i><span>Mieux avec un casque</span>`; titreEnLigne(); clearInterval(title.iv); title.iv = setInterval(titreEnLigne, 1500); if (!TS.on) { TS.on = true; requestAnimationFrame(titreBoucle); }
  window.majTitre?.(); if (attend) await seuilTitre(T); else tmStart(); T.classList.toggle('suite', attend); entre(); if (arrive) tsCam(0, attend ? 1500 : 2100);
  const M = (v, t, ic) => `<button type="button" class="btn lig" data-v="${v}"><i class="ic">${ico(ic)}</i><span>${t}</span></button>`, B = (v, t, c = 'pierre', ic = '') => `<button type="button" class="btn ${c}" data-v="${v}">${ic ? `<i class="ic">${ico(ic)}</i>` : ''}<span>${t}</span></button>`, fin = () => { clearInterval(title.iv); tmStop(); };
  const part0 = async (suite, lieu, tete) => { fin(); T.classList.add('va'); if (!entDoux()) { TS.part = performance.now(); await attendsE(520); } const p = lieu && passage(lieu, tete); await fade(() => { T.classList.add('hidden'); T.classList.remove('va'); TS.part = 0; suite?.(); }); await p?.(); }; // la brume se referme, puis le jeu
  const ou = s => s.map === 'donjon' && s.dun?.fl ? `Étage ${s.dun.fl}` : MAPS[s.map]?.name || 'Cendrebourg', quand = () => { try { return SV.m.t ? svJour(SV.m.t) : ''; } catch { return ''; } };
  const resume = s => `<small class="ou">${esc(s.name)}, ${esc(ou(s))}</small><small class="rec">Record étage ${s.best || 0}</small>`;
  let choix, def = 0;
  while (true) {
    const old = loadSave(), tete = old && headURL(old.skin);
    choix = await menuTitre((old ? `<button type="button" class="btn papier cont" data-v="cont">${tete ? `<img class="por" src="${tete}" alt="">` : ''}<span class="cinf"><b>Continuer</b>${resume(old)}${quand() ? `<small class="ici">${quand()}</small>` : ''}</span><span class="eq">${(old.team || []).slice(0, 6).filter(m => SP[m.id]).map(m => `<img src="${icon(m.id)}" alt="">`).join('')}</span></button>` 
      : `<button type="button" class="btn papier cont neuf" data-v="new"><i class="por">${ico('lamp')}</i><span class="cinf"><b>Nouvelle partie</b><small>L'histoire commence avec ton père.</small></span></button>`)
      + `<div class="lignes">${old ? M('new', 'Nouvelle partie', 'lamp') : ''}${M('rec', 'Classement', 'rec')}${M('set', 'Réglages', 'set')}${M('cre', 'Crédits', 'plume')}${APPLI ? M('quit', 'Quitter', 'porte') : ''}</div>`,
      { def, suite: { rec: () => openInfo('rec'), set: () => openSettings(), cre: () => openInfo('credits'), quit: () => NATIF ? NATIF.quitte() : window.close() } });
    if (choix === 'cont') { await part0(() => { save = old; save.box ||= []; startWorld(); }, ou(old), old.team?.find(m => SP[m.id])?.id); return; }
    if (!old) break;
    const ok = await menuTitre(`<div class="garde boite" role="alertdialog" aria-label="Nouvelle partie">${tete ? `<img src="${tete}" alt="">` : ''}<p>${resume(old)}</p><p>Recommencer efface cette partie. On ne peut pas revenir en arrière.</p></div>` + B('0', 'Garder ma partie', 'papier') + B('1', 'Effacer et recommencer', 'c-red'), { retour: '0' });
    if (ok === '1') { window.svEfface?.(); localStorage.removeItem(SAVE_KEY); break; } def = 1;
  }
  await part0(); await intro();
}

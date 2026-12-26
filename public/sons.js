// Échos d'Aubrume : sons fabriqués (fenêtres, quêtes, soin, portail, combat, pas selon le sol), nappes continues (pluie, vent, eau, grillons)
// et mixage vivant : la musique baisse quand quelqu'un parle ou en pause, tout se tait quand l'onglet est caché. Aucun fichier. Chargé en dernier.
// Le volume général, les fondus et le limiteur sont dans extra.js (sortie, music, sfx).

// notes : la mineur pentatonique, comme le motif d'Aldric, pour que tout s'accorde avec les musiques
const SONS = {
  // menus, au volume « Menus »
  ouvre: () => { nz(1500, 0, .13, .11, .8, 2800); an(440, .02, .13, .022, 'triangle', 523); },
  ferme: () => { nz(2400, 0, .11, .08, .8, 1200); an(523, 0, .11, .018, 'triangle', 415); },
  erreur: () => { an(233, 0, .11, .05, 'triangle', 220); an(196, .1, .17, .05, 'triangle', 185); },
  parle: () => { an(587, 0, .07, .035, 'triangle', 659); },
  // le reste, au volume « Effets »
  quete: () => { for (const [i, f] of [440, 659, 587].entries()) { an(f, i * .11, .5, .06, 'triangle'); an(f * 2, i * .11, .3, .014); } nz(1900, 0, .16, .06, .7, 3000); },
  quetefin: () => { for (const [i, f] of [440, 523, 659, 880].entries()) { an(f, i * .1, i === 3 ? 1.1 : .4, .06, 'triangle'); an(f * 2.01, i * .1, i === 3 ? .8 : .25, .015); } an(330, .3, 1, .03); },
  soin: () => { for (const [i, f] of [523, 659, 784, 1047].entries()) an(f, i * .09, .7, .045); nz(3200, .05, .9, .02, 1.5, 5200); an(262, 0, 1, .035); },
  portail: () => { an(165, 0, 1.1, .07, 'sine', 330); an(247, .1, 1, .035, 'triangle', 494); nz(500, 0, 1.1, .08, 1.5, 2200); an(1319, .55, .6, .018); },
  etage: () => { nz(320, 0, 1.3, .1, 1.2, 1500); for (const [i, f] of [220, 330, 440].entries()) an(f, .15 + i * .16, 1.1, .045, 'triangle'); },
  porte: () => { nz(420, 0, .09, .22, 1.5, 200, 'lowpass'); an(130, 0, .12, .05, 'triangle', 90); },
  secoue: () => { an(740, 0, .05, .05, 'triangle', 620); an(620, .09, .06, .045, 'triangle', 700); },
  rate: () => { nz(1400, 0, .22, .1, 1, 3200); an(587, 0, .22, .05, 'triangle', 294); },
  monte: () => { an(392, 0, .1, .045, 'triangle'); an(523, .08, .1, .045, 'triangle'); an(659, .16, .22, .045, 'triangle'); },
  baisse: () => { an(523, 0, .1, .045, 'triangle'); an(415, .08, .1, .045, 'triangle'); an(330, .16, .24, .045, 'triangle'); },
  fuite: () => { for (let i = 0; i < 5; i++) nz(520 - i * 30, i * .075, .06, .2 - i * .03, 1.4); nz(900, .05, .5, .07, .9, 2600); },
  gagne: () => { for (const [i, f] of [523, 659, 784].entries()) an(f, i * .09, i === 2 ? .7 : .25, .05, 'triangle'); an(1568, .2, .5, .012); },
  bossin: () => { an(73, 0, 2.2, .16, 'sine', 55); an(110, 0, 1.6, .06, 'triangle', 98); nz(160, 0, 1.8, .22, 1, 70, 'lowpass'); an(311, .25, 1.4, .02, 'sine', 294); },
  bossfin: () => { for (const [i, f] of [220, 330, 440, 523, 659].entries()) { an(f, i * .14, 1.8 - i * .1, .05, 'triangle'); an(f * 2.01, i * .14, 1, .012); } an(110, 0, 2, .07); },
  clochette: () => { for (const [d, v] of [[0, .05], [.11, .035], [.24, .02]]) { an(1865, d, .5, v, 'triangle'); an(3136, d, .35, v * .4); } },
  sonnette: () => { for (const d of [0, .13]) { an(2093, d, .5, .035, 'triangle'); an(2794, d, .4, .02); an(4186, d, .2, .008); } },
  roue: () => { nz(3400, 0, .03, .16, 3); },
};
const SONUI = ['ouvre', 'ferme', 'erreur', 'parle'], SONT = {}, SONLOG = [];
function son(k) {
  if (window.FAST || !SONS[k] || document.hidden) return; const t = performance.now(), ui = SONUI.includes(k);
  if (t - (SONT[k] ?? -1e9) < 90 || (ui && !uiLibre())) return; SONT[k] = t; SONLOG.push(k); if (SONLOG.length > 60) SONLOG.shift();
  canal(ui ? 'vi' : 'vs', SONS[k]);
}

// ---------- pas : une foulée toutes les deux cases, jamais en vélo ni pendant l'intro et la fête, qui ont les leurs
// [fréquence, durée, volume, étroitesse, fréquence d'arrivée]
const PASSOL = { herbe: [900, .09, .14, .8, 600], hautes: [2600, .13, .11, .8, 1700], terre: [420, .08, .36, 1, 260], pierre: [1100, .05, .34, 1.6, 700], bois: [260, .07, .8, 1.8, 170], neige: [1700, .13, .1, .6, 1100], sable: [1300, .12, .1, .5, 800], eau: [800, .15, .16, 1.2, 1700],
  gue: [800, .15, .16, 1.2, 1700], gadoue: [520, .13, .3, 1.4, 210], boue: [380, .17, .42, 1.8, 130], glace: [3600, .06, .1, 4, 2600], cristal: [2900, .05, .12, 6, 3300], feuilles: [3100, .12, .12, .7, 1500], cendre: [900, .13, .13, .5, 420], chair: [240, .16, .4, 2, 110], pont: [210, .09, .9, 2.2, 130], marche: [1000, .05, .34, 1.6, 620] };
function solIci() {
  const m = map(), s = solDe(P.x, P.y); return s === 'gue' || (s !== 'glace' && tileAt(P.x, P.y) === '~') || (ATMO.rain && ATMO.B && !m.inside && (m.gc || m.wetAt) && s !== 'hautes' && puddle(m, P.x * 16 + 8, P.y * 16 + 14)) ? 'eau' : s;
}
let pasN = 0;
function pasSon() {
  if (window.FAST || INTRO.on || FF.on || mode !== 'world') return; if (veloOn()) return void canal('vs', SONS.roue); if (++pasN % 2) return;
  const k = solIci(), [f, d, v, q, f2] = PASSOL[k], r = .9 + Math.random() * .2; SONT.sol = k; const loin = save.map === 'donjon' && ['pierre', 'cristal'].includes(k); canal('vs', () => {
    nz(f * r, 0, d, v, q, f2 * r); if (loin) nz(f * r * .8, .17, d * 1.6, v * .28, q, f2 * r * .8); // la salle répond
    if (k === 'cristal' || k === 'glace') an((k === 'glace' ? 1760 : 1319) * r, 0, .16, .012); if (k === 'pont' && Math.random() < .3) an(150 * r, .02, .14, .03, 'sawtooth', 118); if (k === 'boue') nz(240, .09, .09, .2, 2, 620);
  });
}
const _arrivedS = arrived; arrived = () => { let w = 0; try { w = map().warp(P.x, P.y); } catch {} if (w) son('porte'); else pasSon(); return _arrivedS(); };

// ---------- fenêtres, pause, interactions
const winVu = () => !$('#win').classList.contains('hidden');
const _openWinS = openWin; openWin = (...a) => { const v = winVu(), r = _openWinS(...a); if (!v && !battleOpen()) son('ouvre'); return r; };
const _closeWinS = closeWin; closeWin = (...a) => { const v = winVu(), r = _closeWinS(...a); if (v) son('ferme'); return r; };
const _paOuvreS = paOuvre; paOuvre = (...a) => { son('ouvre'); return _paOuvreS(...a); };
const _paFermeS = paFerme; paFerme = (...a) => { if (PA.on) son('ferme'); return _paFermeS(...a); };
const _interactS = interact; interact = (...a) => { const l = lock, r = _interactS(...a); if (lock > l) son('parle'); return r; };
const _battleS = battle; battle = async o => { if (o?.boss) son('bossin'); const r = await _battleS(o); if (r === 'win') son(o?.boss ? 'bossfin' : 'gagne'); return r; };

// ---------- nappes : un seul souffle en boucle par contexte, seuls les volumes bougent. Rien n'est relancé, rien ne s'empile
const NAP = { ac: null, g: {}, v: {} };
function napPose(ac) {
  const n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = b; s.loop = true; NAP.ac = ac; NAP.g = {}; NAP.v = {};
  for (const [k, type, f, q, lent, large] of [['pluie', 'bandpass', 3600, .5], ['toit', 'lowpass', 700, .3], ['vent', 'bandpass', 340, .9, .06, 150], ['grotte', 'lowpass', 150, .8, .04, 40], ['eau', 'bandpass', 950, .8, .31, 300]]) {
    const F = ac.createBiquadFilter(), G = ac.createGain(); F.type = type; F.frequency.value = f; F.Q.value = q; G.gain.value = 0; s.connect(F).connect(G).connect(AMBI.out); NAP.g[k] = G;
    if (lent) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = lent; a.gain.value = large; o.connect(a).connect(F.frequency); o.start(); }
  }
  s.start();
}
// l'eau la plus proche, à huit cases au plus : rivière, étang, fontaine. Pas la lave ni la chair des étages qui en ont
function eauPres() {
  const m = map(), B = ATMO.B; if (['brise', 'chair', 'miroir'].includes(B?.mat)) return 0; let d = 9;
  for (let y = P.y - 7; y <= P.y + 7; y++) for (let x = P.x - 7; x <= P.x + 7; x++) if (m.rows[y]?.[x] === '~') d = Math.min(d, Math.hypot(x - P.x, y - P.y));
  for (const o of m.objs || []) if (/^fontaine/.test(o.k)) d = Math.min(d, Math.max(0, Math.hypot(o.x + 1.5 - P.x, o.y + 1.5 - P.y) - 2));
  return Math.max(0, 1 - d / 8) ** 1.5;
}
function napTick() {
  const la = AUD.on && !document.hidden && !window.FAST && save?.team?.length && mode !== 'title' && !INTRO.on && !FF.on, B = la && ATMO.B, V = { pluie: 0, toit: 0, vent: 0, grotte: 0, eau: 0 };
  if (la) {
    const k = battleOpen() ? .35 : 1, m = map(), dedans = m.inside; if (ATMO.rain && !dedans) { V.pluie = .05 * ATMO.rain * k; V.toit = .03 * ATMO.rain * k; }
    if (B && !dedans) V[B.cave ? 'grotte' : 'vent'] = (ATMO.rain ? .5 : 1) * (B.cave ? .09 : .045) * k; if (!dedans) V.eau = .055 * eauPres() * k;
  }
  if (!NAP.ac || NAP.ac !== AUD.ac) { if (!Object.values(V).some(Boolean)) return; const ac = ambAc(); if (!ac) return; napPose(ac); }
  for (const k in V) { const v = +(V[k] * AUD.va * (PA.on ? .5 : 1)).toFixed(4); if (v !== NAP.v[k]) { NAP.v[k] = v; NAP.g[k].gain.setTargetAtTime(v, NAP.ac.currentTime, .5); } }
}
// dehors, hors de la Tour : grillons la nuit à Trentième, quelques oiseaux le jour au village et sur la route
const FAUNE = { at: 0 };
function fauneTick() {
  const t = performance.now(); if (t < FAUNE.at) return; const nuit = save?.map === 'nuit', jour = ['bourg', 'route'].includes(save?.map) && !ATMO.rain && !deuilNow();
  FAUNE.at = t + (nuit ? 2600 + Math.random() * 3000 : 9000 + Math.random() * 14000); if (!(nuit || jour) || mode !== 'world' || INTRO.on || FF.on || PA.on || window.FAST || !AUD.on) return;
  canal('va', () => { if (nuit) for (let i = 0; i < 4; i++) an(4100 + Math.random() * 60, i * .075, .045, .007, 'triangle'); else { const f = 2100 + Math.random() * 900; for (let i = 0; i < 2 + Math.random() * 3; i++) an(f * (1 + (i % 2) * .12), i * .13, .09, .011, 'sine', f * (1.15 - (i % 2) * .2)); } });
}

// ---------- la musique s'efface : pause, quelqu'un qui parle, scène. Pas dans les Réglages, où l'on règle justement son volume
const baisseVoulue = () => regVu() ? 1 : PA.on ? .4 : INTRO.on || FF.on || battleOpen() ? 1 : msg?.who ? .6 : document.body.classList.contains('cine') ? .8 : 1;
let markVu = null;
setInterval(() => {
  const v = baisseVoulue(); AUD.duck += (v - AUD.duck) * (v < AUD.duck ? .3 : .13); if (Math.abs(v - AUD.duck) < .01) AUD.duck = v;
  if (CAFE.on && CAFE.ctx && !document.hidden) { const c = CAFE.mute || !AUD.on ? 0 : CAFE.vol * .9 * AUD.v0 * AUD.duck; if (Math.abs(c - (CAFE.cible ?? -1)) > .005) { CAFE.cible = c; CAFE.gain.gain.setTargetAtTime(c, CAFE.ctx.currentTime, .15); } }
  if (marker !== markVu) { markVu = marker; if (marker?.bad && mode === 'world') son('erreur'); }
  napTick(); fauneTick();
}, 100);

// ---------- muet tout de suite, silence quand l'onglet est caché, reprise au même endroit
const _toggleSoundS = toggleSound; toggleSound = () => { _toggleSoundS(); sortieMaj(); };
document.addEventListener('visibilitychange', () => {
  const l = [AUD.ac, ISND.ac, CAFE.ctx].filter(Boolean); sortieMaj();
  if (document.hidden) { AUD.cur?.pause(); for (const a of AUD.vifs) a.pause(); AUD.vifs.clear(); for (const a of l) a.suspend().catch(() => {}); }
  else if (AUD.on && aSon()) { for (const a of l) a.resume().catch(() => {}); if (AUD.cur && !AUD.cur.ended) AUD.cur.play().catch(() => {}); }
});

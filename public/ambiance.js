// Échos d'Aubrume : sons d'ambiance, étage 35, emotes, notifications de gains, petits événements par biome.

// ---------- sons fabriqués par le navigateur (aucun fichier)
const AMBI = { out: null, nb: null, last: [], drone: null };
function ambAc() {
  if (window.FAST || !AUD.on) return null;
  try {
    const ac = AUD.ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (!AMBI.out) {
      AMBI.out = ac.createGain(); AMBI.out.connect(ac.destination);
      AMBI.nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = AMBI.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  } catch { return null; }
}
// note simple : fréquence, départ, durée, volume, forme, fréquence d'arrivée
function an(f, at, d, v, type = 'sine', f2) {
  const ac = ambAc(); if (!ac || !AUD.vs) return;
  const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v * AUD.vs, t + Math.min(.02, d / 4)); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(AMBI.out); o.start(t); o.stop(t + d + .05);
}
// souffle filtré : vent, pas, chuchotement, grésillement
function nz(f, at, d, v, q = 1, f2, type = 'bandpass') {
  const ac = ambAc(); if (!ac || !AUD.vs) return;
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(), t = ac.currentTime + at; s.buffer = AMBI.nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v * AUD.vs, t + d * .35); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(a).connect(AMBI.out); s.start(t, Math.random()); s.stop(t + d + .05);
}
const SND = {
  cloche: (at = 0, v = .22) => { for (const [k, w, d] of [[.5, .5, 3.4], [1, 1, 2.6], [1.19, .5, 2], [1.5, .35, 1.6], [2.02, .45, 1.3], [2.74, .2, .8]]) an(220 * k, at, d, v * w); nz(1800, at, .06, v * .5); },
  cloche3: () => { for (let i = 0; i < 3; i++) SND.cloche(i * 1.5); },
  clochette: () => { for (const t of [0, .16, .32]) { an(1560, t, .5, .09); an(2350, t, .35, .05); } },
  rire: (v = .1) => { for (let i = 0; i < 5; i++) an(640 - i * 28 + (i % 2) * 70, i * .13, .1, v, 'triangle', 470 - i * 20); },
  pleur: (v = .1) => { an(520, 0, .5, v, 'triangle', 330); an(470, .55, .22, v * .8, 'triangle', 400); an(440, .85, .6, v, 'triangle', 270); },
  bisou: (v = .16) => { nz(2600, 0, .07, v, 3, 900); an(420, .05, .09, v, 'sine', 1300); an(1320, .2, .25, v * .4); },
  coeurs: (v = .1) => { an(660, 0, .16, v, 'triangle'); an(880, .12, .3, v, 'triangle'); },
  vent: () => { nz(300, 0, 2.6, .2, 1.2, 700); nz(900, .5, 1.8, .05, 3, 1500); },
  pas: () => { for (let i = 0; i < 4; i++) { nz(170, i * .48, .13, .5, 1.2); nz(1200, i * .48 + .02, .07, .07, 1); } },
  murmure: () => { for (let i = 0; i < 5; i++) nz([1500, 2300, 1100, 2700, 1400][i], i * .17, .17, .3, 5, [1900, 1700, 1500, 1800, 900][i]); },
  grince: () => { an(170, 0, .9, .1, 'sawtooth', 290); an(260, .7, .6, .07, 'sawtooth', 190); },
  cristal: () => { for (const [i, f] of [880, 1318, 1760, 2217].entries()) an(f, i * .18, 2.2, .06); },
  berceuse: (v = .1, k = 1) => { for (const [i, f] of [440, 261.6, 329.6, 293.7].entries()) an(f * k, i * .55, i === 3 ? 1.8 : .7, v, 'triangle'); },
  bulles: () => { for (let i = 0; i < 6; i++) an(260 + i * 60, i * .12 + (i % 2) * .05, .1, .09, 'sine', 560 + i * 80); },
  vague: () => { nz(420, 0, 2.2, .45, .7, 1300); nz(700, 1.4, 2.4, .35, .7, 260); },
  grogne: () => { an(88, 0, 1, .12, 'sawtooth', 54); nz(160, 0, 1, .3, 2, 90); },
  pluie: () => { nz(3800, 0, 2.4, .07, .6); for (let i = 0; i < 8; i++) an(1200 + (i * 331) % 900, .2 + i * .24, .05, .03); },
  tonnerre: () => { nz(420, 0, 2.4, .8, .8, 90, 'lowpass'); nz(260, .4, 2.6, .8, .8, 70, 'lowpass'); an(62, 0, 2, .2, 'sine', 38); an(120, .1, 1.2, .07, 'triangle', 60); },
  eternue: () => { nz(1200, 0, .25, .06, 2, 2600); nz(2600, .3, .16, .25, 1, 900); an(700, .3, .14, .06, 'triangle', 300); },
  feuilles: () => { for (let i = 0; i < 5; i++) nz(3200 + i * 250, i * .15, .16, .24, 1.2); },
  cailloux: () => { for (let i = 0; i < 5; i++) an(700 - i * 70, i * .13 + i * i * .015, .05, .09, 'triangle', 300); nz(500, 0, .8, .06, 1); },
  metal: () => { an(310, 0, 1, .07, 'square', 300); an(497, 0, .8, .05, 'triangle'); an(1130, .01, .5, .035); },
  braise: () => { for (let i = 0; i < 9; i++) nz(2200 + (i * 613) % 2000, (i * .17) % 1.3, .035, .4, 2); },
  poison: () => { for (let i = 0; i < 4; i++) an(150 + i * 25, i * .3, .2, .13, 'sine', 320); },
  gresille: () => { nz(3400, 0, .4, .07, .6, 2100); nz(900, .08, .18, .07, 2); },
  coeur: (v = .4) => { for (const [at, k] of [[0, 1], [.19, .7]]) { an(74, at, .17, v * k, 'sine', 42); an(128, at, .09, v * k * .55, 'triangle', 70); nz(190, at, .05, v * k * .5, 1); } },
};
function amb(n, ...a) { if (!SND[n] || window.FAST) return; AMBI.last.push(n); if (AMBI.last.length > 40) AMBI.last.shift(); SND[n](...a); }

// ---------- un texte de narration qui parle d'un son joue ce son
const TXTSND = [
  [/cloches?[^.]*trois coups/i, 'cloche3'], [/agites la cloche/i, 'clochette'], [/cloches?[^.]*(sonn|tint)/i, 'cloche'],
  [/(entends? rire|un rire|rires? d'enfant)/i, 'rire'], [/pleurent|sanglot/i, 'pleur'], [/marche derrière|bruits? de pas/i, 'pas'],
  [/entendu ton nom|murmure|chuchot|La voix se tait|C'est moi\.\.\. Viens/i, 'murmure'], [/grince/i, 'grince'], [/mettent à chanter/i, 'cristal'], [/fredonne|berceuse/i, 'berceuse'],
  [/bulles/i, 'bulles'], [/entend la mer|vagues/i, 'vague'], [/pierre hurle|gronde|grogne|rugit|de lourd respire/i, 'grogne'], [/tonnerre/i, 'tonnerre'], [/la pluie du|il pleut/i, 'pluie'],
  [/vent (passe|souffle|se lève)|juste le vent|rafale/i, 'vent'], [/éternue/i, 'eternue'], [/pierre roule/i, 'cailloux'], [/tapes du pied/i, 'pas'], [/crépite|mèche brûle/i, 'braise'], [/sol tremble/i, 'tonnerre'], [/cœur cogne/i, 'coeur'],
];
const TXTNOT = /n'entend|sans bruit/i;
function textSound(t) {
  if (typeof t !== 'string' || INTRO.on || window.FAST || /^[^«.!?]{2,24} : /.test(t) || TXTNOT.test(t)) return;
  const h = TXTSND.find(([re]) => re.test(t)); if (h) amb(h[1]);
}
const _sayA = say; say = (t, ...r) => { textSound(t); return _sayA(t, ...r); };
// dans la tour, rien ne s'écrit en haut de l'écran pendant qu'on marche. Les vrais dangers (marée, sol, alarme) passent dans « À faire ».
const AVIS = { t: '', fin: 0 };
const _capA = caption; caption = (t, ...r) => {
  textSound(t); if (save?.map !== 'donjon' || lock || CS.cam || document.body.classList.contains('cine')) return _capA(t, ...r);
  if (/marée|sol va devenir|Alarme/.test(t)) Object.assign(AVIS, { t, fin: performance.now() + 6000 }); return Promise.resolve();
};

// ---------- étage 35 : musique angoissante, cœur, cloche, grésillement, paupières, reflet
const HOR = { t: 0, dg: null, bpm: 58, next: 0, beat: 0, stat: 0, blink: 0, refl: null, seen: 0, dim: 0 };
// les animations jouent toujours à fond, même coupées dans le système ou le navigateur. Seul le réglage du jeu (Réglages, Confort) coupe flashs, secousses et glissements de caméra
const CALM = { get matches() { return SET.calme === true; } };
const inHor = () => !!(DG && save?.map === 'donjon' && DG.fl === CFG.special.horreur && !INTRO.on);
THEMES[CFG.special.horreur].music = 'angoisse';
function drone(on) {
  const D = AMBI.drone;
  if (!on) { if (D) { AMBI.drone = null; clearInterval(D.iv); const t = AUD.ac.currentTime; D.g.gain.cancelScheduledValues(t); D.g.gain.setTargetAtTime(0, t, .4); setTimeout(() => D.n.forEach(o => { try { o.stop(); } catch {} }), 2500); } return; }
  if (D) return; const ac = ambAc(); if (!ac) return;
  const G = ac.createGain(), f = ac.createBiquadFilter(), n = [], t = ac.currentTime; G.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 340; f.Q.value = 4; f.connect(G).connect(AMBI.out);
  for (const [fr, ty, v] of [[55, 'sawtooth', .2], [58.3, 'sawtooth', .15], [110.6, 'triangle', .22], [155.6, 'sine', .12]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = ty; o.frequency.value = fr; a.gain.value = v; o.connect(a).connect(f); o.start(); n.push(o); }
  const l = ac.createOscillator(), la = ac.createGain(); l.frequency.value = .07; la.gain.value = 170; l.connect(la).connect(f.frequency); l.start(); n.push(l);
  G.gain.setTargetAtTime(.5 * AUD.vm, t, 2);
  // les quatre notes d'Aldric, trop lentes et un peu fausses, reviennent de loin
  let k = 0; const one = () => {
    if (document.hidden || !AUD.vs) return; const m = [440, 261.6, 329.6, 293.7], i = k++ % 7;
    if (i < 4) { an(m[i] * .985, 0, 3, .05 * AUD.vm + .0001); an(m[i] * 1.006, .03, 3, .04 * AUD.vm + .0001); } else if (i === 5) { an(932, 0, 4, .016 * AUD.vm + .0001); an(988, .1, 4, .016 * AUD.vm + .0001); }
  };
  AMBI.drone = { g: G, n, iv: setInterval(() => { G.gain.setTargetAtTime(document.hidden ? 0 : .5 * AUD.vm, ac.currentTime, .3); one(); }, 2600) };
}
const _musicA = music;
music = function (n) { if (n === 'angoisse') { if (AUD.cur || AUD.name !== 'angoisse') _musicA(null); AUD.name = n; return drone(AUD.on); } drone(false); return _musicA(n); };
const gresil = (ms = 450) => { HOR.stat = performance.now() + ms; amb('gresille'); };
const cligne = async (mid, ms = 900) => { HOR.blink = performance.now(); HOR.blinkMs = ms; await sleep(ms / 2); mid?.(); await sleep(ms / 2); };
async function reflet() {
  HOR.seen = 1; pereSkin(); P.dir = 'down';
  HOR.refl = { skin: save.skin, t0: performance.now(), dir: 'down' };
  try {
    await sleep(700); await say('Il y a une flaque noire à tes pieds. Tu te penches dessus.');
    await cligne(() => { HOR.refl.skin = pereSkin(); HOR.refl.t0 = performance.now(); }); amb('berceuse', .07, .97);
    await sleep(1500); await say(`${save.name} : Papa ??`);
    P.dir = 'left'; await sleep(900); P.dir = 'right'; await sleep(900); P.dir = 'down';
    await say("Ce n'est pas toi, dans l'eau. Il a l'écharpe rouge et une barbe de plusieurs jours. Aldric remue les lèvres, il te dit quelque chose, et tu n'entends rien.");
    HOR.refl.dir = 'up'; await sleep(1300); gresil(600); await cligne(() => { HOR.refl = null; }, 1300);
  } finally { HOR.refl = null; }
  await say("Tu mets la main dedans pour l'attraper. Le sol est sec.");
}
function horTick() {
  if (!inHor()) { if (HOR.dg) Object.assign(HOR, { dg: null, refl: null, stat: 0, blink: 0, t: 0 }); return; }
  if (HOR.dg !== DG) Object.assign(HOR, { dg: DG, t: 0, seen: 0, bpm: 58, refl: null });
  if (mode !== 'world') return;
  const now = performance.now();
  let near = 99; for (const o of DG.mobs) if (!o.tame && !o.caged) near = Math.min(near, Math.abs(o.x - P.x) + Math.abs(o.y - P.y)); if (CS.phantom) near = Math.min(near, Math.abs(CS.phantom.x - P.x) + Math.abs(CS.phantom.y - P.y) + 1);
  const dgr = clamp((9 - near) / 7, 0, 1), want = HOR.refl ? 132 : 58 + dgr * 70 + Math.min(22, HOR.t / 500);
  HOR.bpm += (want - HOR.bpm) * .012; HOR.dgr = dgr;
  if (now > HOR.next && !document.hidden) { HOR.next = now + 60000 / HOR.bpm; HOR.beat = now; amb('coeur', .34 + dgr * .3 + (HOR.refl ? .15 : 0)); }
  if (lock || msg || curMenu) return;
  const t = ++HOR.t;
  if (t === 600 || (t > 600 && (t - 600) % 5400 === 0)) { HOR.dim = now; caption('Une cloche sonne trois coups.', 3600); return; }
  if (t === 1100) { cligne(); return; }
  if (t === 1500) return gresil();
  if (t >= 1900 && !HOR.seen && near > 3 && !P.moving) { script(reflet); return; }
  if (t > 2600 && t % 60 === 0) { const r = Math.random(); if (r < .035) gresil(350 + Math.random() * 300); else if (r < .06) cligne(); }
}
function horDraw() {
  if (!inHor()) return; const now = performance.now(), W = cv.width, H = cv.height, T = 16 * Z;
  if (HOR.refl) {
    const R = HOR.refl, k = Math.min(1, (now - R.t0) / 700), px = P.x * 16 * Z - cam.x, fy = Math.round(P.y * 16 * Z - cam.y + T * .95), im = IMG['walk/' + R.skin];
    g.fillStyle = 'rgba(4,6,14,.78)'; g.beginPath(); g.ellipse(px + T / 2, fy + T * .95, T * 1.25, T * .95, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(150,170,210,.28)'; g.lineWidth = Math.max(1, Z / 2); g.beginPath(); g.ellipse(px + T / 2, fy + T * .95, T * (.85 + (now / 2600 % 1) * .4), T * (.6 + (now / 2600 % 1) * .35), 0, 0, 7); g.stroke();
    if (im) { g.save(); g.globalAlpha = .85 * k; g.translate(0, 2 * fy); g.scale(1, -1); drawChar(g, R.skin, R.dir, 1, Math.round(px + Math.sin(now / 420) * Z * .4), fy - 2 * T, Z); if (R.skin !== save.skin) { g.fillStyle = '#c8323c'; g.fillRect(Math.round(px + 4 * Z), fy - 10 * Z, 8 * Z, 2 * Z); g.fillRect(Math.round(px + 10 * Z), fy - 8 * Z, 2 * Z, 4 * Z); } g.restore(); }
  }
  // le bord de l'écran se resserre à chaque battement
  const b = CALM.matches ? 0 : Math.max(0, 1 - (now - HOR.beat) / 420), a = .3 + (HOR.dgr || 0) * .2 + b * .16, v = g.createRadialGradient(W / 2, H / 2, H * .28, W / 2, H / 2, H * .85); v.addColorStop(0, 'rgba(10,0,6,0)'); v.addColorStop(1, `rgba(16,0,8,${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const dt = now - HOR.dim; if (HOR.dim && dt < 4600 && !CALM.matches) { const q = Math.max(0, 1 - (dt % 1500) / 1200); g.fillStyle = `rgba(2,2,10,${.42 * q})`; g.fillRect(0, 0, W, H); }
  if (now < HOR.stat) {
    if (!CALM.matches) for (let i = 0; i < 4; i++) { const y = Math.random() * H | 0, h = Z * (2 + Math.random() * 5) | 0; g.drawImage(cv, 0, y, W, h, (Math.random() - .5) * 8 * Z | 0, y, W, h); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 3 ? '205,210,220' : '20,18,30'},${.08 + Math.random() * .2})`; g.fillRect(Math.random() * W | 0, Math.random() * H | 0, Z * (1 + i % 4), Z); }
  }
  const bk = (now - HOR.blink) / (HOR.blinkMs || 900); if (HOR.blink && bk < 1) { const c = Math.pow(Math.sin(Math.PI * bk), .55), h = H * .52 * c; g.fillStyle = '#020104'; g.fillRect(0, 0, W, h); g.fillRect(0, H - h, W, h); }
}

// ---------- emotes : 1 cœur, 2 rire, 3 pleurs, 4 bisou
const EMOPAL = { X: '#e0667a', D: '#8f2f4a', Y: '#9fe3d4', K: '#14262d', W: '#fff6e0', B: '#5b9ad0', O: '#c9a45c' };
const EMOBM = {
  coeur: ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  rire: ['Y.......Y', 'YYY.Y.YYY', 'YYKYYYKYY', 'YKYKYKYKY', 'YYYYYYYYY', 'YKKKKKKKY', 'YYKWWWKYY', '.YYKKKYY.', '..YYYYY..'],
  pleur: ['Y.......Y', 'YYY.Y.YYY', 'YKKYYYKKY', 'YYBYYYBYY', 'YYBYYYBYY', 'YBBKKKBBY', 'YBKYYYKBY', '.YYYYYYY.', '..YYYYY..'],
  bisou: ['..XX.XX..', '.XXXXXXX.', 'XXXXXXXXX', 'DDDDDDDDD', 'XXWXXXXXX', '.XXXXXXX.', '...XXX...'],
};
const EMONAME = { coeur: 'Cœur', rire: 'Rire', pleur: 'Pleurs', bisou: 'Bisou' }, EMOKEYS = Object.keys(EMOBM), EMOSND = { coeur: 'coeurs', rire: 'rire', pleur: 'pleur', bisou: 'bisou' };
const EMO = { k: '', n: 0, to: '', at: -9e9, list: [] };
function pixC(c, bm, x, y, s) {
  c.fillStyle = '#0b0912'; for (let r = 0; r < bm.length; r++) for (let i = 0; i < bm[r].length; i++) if (bm[r][i] !== '.') c.fillRect(x + (i - 1) * s, y + (r - 1) * s, s * 3, s * 3);
  for (let r = 0; r < bm.length; r++) for (let i = 0; i < bm[r].length; i++) if (bm[r][i] !== '.') { c.fillStyle = EMOPAL[bm[r][i]]; c.fillRect(x + i * s, y + r * s, s, s); }
}
function emoShow(who, k, to) { if (!EMOBM[k]) return; EMO.list = EMO.list.filter(e => e.who !== who); EMO.list.push({ who, k, to, t0: performance.now() }); amb(EMOSND[k], who === P ? undefined : .07); }
function emoSend(k) {
  if (!save?.team.length || mode !== 'world' || INTRO.on || msg || curMenu || performance.now() - EMO.at < 900) return;
  EMO.at = performance.now(); let to = null;
  if (k === 'bisou') to = Object.values(net.others).filter(o => o.map === netMap()).map(o => [o, Math.abs(o.px / 16 - P.x) + Math.abs(o.py / 16 - P.y)]).filter(a => a[1] <= 5).sort((a, b) => a[1] - b[1])[0]?.[0];
  Object.assign(EMO, { k, n: EMO.n % 1e6 + 1, to: to?.id || '' }); emoShow(P, k, to); netSend(true);
}
function emoNet() {
  for (const o of Object.values(net.others)) {
    if (o.enS === undefined) { o.enS = o.en || 0; continue; }
    if ((o.en || 0) === o.enS) continue; o.enS = o.en || 0; if (!o.en || !save || o.map !== netMap() || INTRO.on) continue;
    const me = o.et === net.id; emoShow(o, o.em, me ? P : net.others[o.et]); if (me && o.em === 'bisou') gain(`${o.name} t'envoie un bisou`, 'coeur');
  }
}
const whoXY = w => w === P ? [P.x * 16 + (P.tx - P.x) * P.prog, P.y * 16 + (P.ty - P.y) * P.prog] : [w.px, w.py];
function emoDraw() {
  const now = performance.now(), s = Math.max(1, Math.round(Z * .7)); EMO.list = EMO.list.filter(e => now - e.t0 < 2400 && (e.who === P || e.who.map === netMap()));
  for (const e of EMO.list) {
    const t = now - e.t0, bm = EMOBM[e.k], [wx, wy] = whoXY(e.who), pop = t < 140 ? t / 140 : 1, bob = Math.round(Math.sin(t / (e.k === 'rire' ? 60 : 170)) * (e.k === 'rire' ? 1.2 : .9)) * Z, X = (wx + 8) * Z - cam.x, Y = (wy - 38) * Z - cam.y + bob + (1 - pop) * 10 * Z;
    g.globalAlpha = t > 2000 ? Math.max(0, 1 - (t - 2000) / 400) : 1; pixC(g, bm, Math.round(X - bm[0].length * s / 2), Math.round(Y), s);
    if (e.k === 'bisou' || e.k === 'coeur') for (let i = 0; i < 3; i++) { const q = (t - 250 - i * 260) / 1100; if (q < 0 || q > 1) continue; const [tx, ty] = e.to && e.k === 'bisou' ? whoXY(e.to) : [wx + (i - 1) * 14, wy - 34]; pixC(g, EMOBM.coeur, Math.round((wx + (tx - wx) * q + 8) * Z - cam.x - 3 * s), Math.round((wy - 18 + (ty - wy) * q) * Z - cam.y - Math.sin(q * Math.PI) * 14 * Z), Math.max(1, s - 1)); }
    if (e.k === 'pleur') for (let i = 0; i < 4; i++) { const q = ((t / 600 + i * .25) % 1); g.fillStyle = '#6ab8ff'; g.fillRect(Math.round(X + (i % 2 ? 1 : -1) * (3 + q * 5) * s), Math.round(Y + (5 + q * 9) * s), s, s * 2); }
    g.globalAlpha = 1;
  }
}
function pixImg(bm, s = 2) { const c = mkCanvas((bm[0].length + 2) * s, (bm.length + 2) * s); pixC(c.getContext('2d'), bm, s, s, s); return c; }
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (m) emoSend(EMOKEYS[m[1] - 1]); // par position : marche en AZERTY sans Maj
});
(() => {
  const b = Object.assign(document.createElement('div'), { id: 'emobar' });
  EMOKEYS.forEach((k, i) => { const x = document.createElement('button'); x.type = 'button'; x.title = `${EMONAME[k]} (touche ${i + 1})`; x.setAttribute('aria-label', EMONAME[k]); x.append(pixImg(EMOBM[k]), Object.assign(document.createElement('kbd'), { textContent: i + 1 })); x.onclick = () => { x.blur(); emoSend(k); }; b.append(x); });
  $('#hud').append(b);
})();

// ---------- notifications de gains : au centre, en bas, bien visibles
const GBM = {
  pieces: ['..OOOO..', '.OWOOOO.', 'OWOKKOOO', 'OOOKOOOO', 'OOOKOOOO', 'OOOKKOOO', '.OOOOOO.', '..OOOO..'],
  ko: ['W.....W', '.W...W.', '..W.W..', '...W...', '..W.W..', 'YY...YY', 'Y.....Y'],
  aide: ['...W...', '.W.W.W.', '.WWWWW.', 'WWWWWW.', '.WWWWW.', '..WWW..', '..XXX..'],
  coeur: EMOBM.coeur,
};
const GNOTE = { q: [], el: null, base: null, obj: null, log: [] };
function gain(text, kind = 'item', item) { if (window.FAST || INTRO.on) return; GNOTE.q.push({ text, kind, item }); GNOTE.log.push(text); if (GNOTE.log.length > 40) GNOTE.log.shift(); }
const gainPere = (text, item) => gain(text, 'pere', item);
function gainTick() {
  if (!save?.team?.length || mode === 'title') { GNOTE.base = null; return; }
  if (INTRO.on || window.FAST) return;
  if (GNOTE.obj !== save || !GNOTE.base) { GNOTE.obj = save; GNOTE.base = { c: save.coins || 0, b: { ...save.bag } }; }
  if (battleOpen() || !$('#chest').classList.contains('hidden')) return;
  const B0 = GNOTE.base, dc = (save.coins || 0) - B0.c; if (dc > 0 && !PCO.on) gain(`+${dc} pièce${dc > 1 ? 's' : ''}`, 'pieces'); B0.c = save.coins || 0;
  for (const k of Object.keys(save.bag)) { const d = (save.bag[k] || 0) - (B0.b[k] || 0); if (d > 0 && ITEMS[k]) k === 'page_aldric' || k === 'carnet_50' ? gainPere(`${k === 'carnet_50' ? 'Carnet' : 'Cadeau'} de ton père : ${ITEMS[k][0]}`, k) : gain(`+${d} ${ITEMS[k][0]}`, 'item', k); B0.b[k] = save.bag[k]; }
  if (!GNOTE.q.length) return;
  GNOTE.el ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'gains' })); GNOTE.el.setAttribute('aria-live', 'polite');
  if (GNOTE.el.childElementCount >= 3) return;
  const n = GNOTE.q.shift(), d = document.createElement('div'); d.className = 'gn ' + n.kind;
  const ic = n.item && ITEM_ICON[n.item] ? Object.assign(new Image(), { src: `img/items/${ITEM_ICON[n.item]}.png`, alt: '' }) : pixImg(GBM[n.kind === 'pere' ? 'coeur' : n.kind] || GBM.pieces, 3);
  d.append(ic, Object.assign(document.createElement('span'), { textContent: n.text })); GNOTE.el.append(d); if (n.kind === 'pere') amb('berceuse', .09); else if (n.kind === 'aide') amb('coeurs');
  const ms = n.kind === 'pere' ? 4600 : 3000; setTimeout(() => d.classList.add('out'), ms); setTimeout(() => d.remove(), ms + 400);
}
setInterval(gainTick, 220);
gainCoins = async n => { save.coins = (save.coins || 0) + n; sfx('coinecho.wav', .35); };
const _restoreA = restoreSnap; restoreSnap = () => { _restoreA(); GNOTE.base = { c: save.coins || 0, b: { ...save.bag } }; }; // une défaite rend l'ancien sac : ce n'est pas un gain
const _battleA = battle;
battle = async o => {
  const w = o?.wild, tr = o?.trainer, r = await _battleA(o); if (INTRO.on || window.FAST) return r;
  if (r === 'win') gain(tr ? `${tr.name} battu` : w && SP[w.id] ? `${o.boss ? 'Gardien ' : ''}${SP[w.id].name} vaincu` : 'Combat gagné', 'ko');
  else if (r === 'caught' && w) gain(`${SP[w.id].name} capturé`, 'aide');
  return r;
};

// ---------- noms des lieux et des biomes
const bioName = fl => (THEMES[fl].types || []).map(t => TYPES[t]?.[0] || t).join(' et ').toLowerCase();
floorTitle = fl => { const el = $('#floortitle'); el.innerHTML = `<small>Étage ${fl}</small><b>${esc(THEMES[fl].name)}</b><small class="bio">Biome ${esc(bioName(fl))}</small>`; el.className = ''; void el.offsetWidth; el.className = 'show'; };
const _placeA = place;
place = (id, ...r) => {
  const old = save.map; _placeA(id, ...r);
  if (id === old || id === 'donjon' || INTRO.on || FF.on || mode === 'title' || !save.team?.length) return;
  const el = $('#floortitle'); el.innerHTML = `<b>${esc(MAPS[id].name)}</b>`; el.className = ''; void el.offsetWidth; el.className = 'show';
};

// ---------- petits événements par biome : une phrase, un son, puis une vraie pause
// [phrase, son, condition] : la phrase ne s'affiche que si ce qu'elle dit est vraiment à l'écran, sinon rien du tout
const voitCase = ch => { for (let y = -4; y <= 4; y++) for (let x = -7; x <= 7; x++) if (tileAt(P.x + x, P.y + y) === ch) return true; return false; };
const meteo = k => !!ATMO.B?.wx.some(a => a[0] === k);
const BIOEV = {
  feu: [['Des braises tombent autour de toi.', 'braise', () => meteo('ember')]], eau: [["Des bulles remontent à la surface de l'eau.", 'bulles', () => voitCase('~')]], plante: [['Les hautes herbes bougent.', 'feuilles', () => voitCase(',')]],
  foudre: [['Le tonnerre roule au-dessus de toi.', 'tonnerre', () => ATMO.rain > 0 || !!ATMO.B?.storm]], vent: [['Le vent emporte les feuilles.', 'vent', () => meteo('leaf') || meteo('autumn')]], glace: [['La neige tombe sans un bruit.', 'cristal', () => meteo('snow')]],
  poison: [['La mare fait de grosses cloques.', 'poison', () => voitCase('~')]], roche: [], ombre: [], normal: [], metal: [], astral: [],
};
const LOST = {
  eau: 'Elle est où, ma mare ?', feu: "J'ai froid... Où suis-je ?", plante: "C'est pas mon buisson, ça !", glace: 'Ça fond ! Où suis-je ?', ombre: 'Il fait tout noir... Où suis-je ?', foudre: 'Trop de bruit ! Où suis-je ?',
  roche: 'Toutes les pierres se ressemblent !', vent: "Le vent m'a emporté... Où suis-je ?", metal: 'Ça résonne partout ! Où suis-je ?', poison: 'Ça pique le nez... Où suis-je ?', astral: 'Le ciel est en bas ? Où suis-je ?',
};
const LOSTCD = 5 * 60e3, quiet = fl => [CFG.special.horreur, CFG.special.ville, CFG.special.paradis].includes(fl) || !!THEMES[fl]?.boss;
// on ne pose personne là où ça couperait un passage : tout ce qui était accessible doit le rester
function reach() { const seen = new Set([P.x + ',' + P.y]), q = [[P.x, P.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of Object.values(DIRS)) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && walkable(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } } return seen.size; }
function safeSpot(put, off) { const n = reach(); for (let i = 0; i < 20; i++) { const s = spotFar(i < 12 ? 5 : 2, 13); if (!s) continue; const o = put(s); if (reach() >= n - 1) return o; off(o); } return null; }
async function lostTalk(o) {
  o.face = P.x > o.x ? 'right' : 'left'; const n = SP[o.sp].name;
  await say(`Un ${n} tout seul. Il tremble, il regarde partout et n'ose plus faire un pas.`);
  const c = await menu([{ html: "<span>Le rassurer<small>Tu t'assieds un moment près de lui</small></span>", value: 1 }, { html: '<span>Lui montrer le portail<small>Il saura où aller</small></span>', value: 2 }, { label: 'Le laisser', value: 0, cls: 'center' }], { cols: 1, title: 'Un Écho perdu' });
  if (!c) { o.bub = tick + 240; return; }
  o.calm = 1; emote(o, 'heart', 2200); for (let i = 0; i < 3; i++) { hop(o); await sleep(300); }
  await say(c === 1 ? `Sa respiration ralentit. ${n} pose le front contre ta main.` : `Tu tends le doigt vers la lueur violette. ${n} la voit et se redresse d'un coup.`);
  gain(`Tu as aidé ${n}`, 'aide'); give(pick(['baie_pv', 'potion', 'lanterne'])); vst().perduN = (vst().perduN || 0) + 1;
  for (let i = 0; i < 4; i++) { hop(o); await sleep(160); } const i = DG.mobs.indexOf(o); if (i >= 0) DG.mobs.splice(i, 1);
  await say(`${n} file dans la brume. Il a laissé quelque chose pour toi.`, 1500);
}
async function lostSpawn(force) {
  const st = vst(), fl = DG.fl; if (!force && (quiet(fl) || Date.now() - (st.perduT || 0) < LOSTCD || Math.random() > .4)) return null;
  const sp = pick(THEMES[fl].pool), dg = DG; await loadMon(sp); if (DG !== dg) return null;
  const o = safeSpot(([x, y]) => { const m = { id: 'perdu', sp, lvl: lvlAt(fl), x, y, fx: x, fy: y, t: 1, cd: 60, face: 'left', tame: true, still: true, nolabel: true, lost: 1, n: 0, bub: tick + 120 }; DG.mobs.push(m); return m; }, m => DG.mobs.splice(DG.mobs.indexOf(m), 1));
  if (o) { o.talk = () => lostTalk(o); st.perduT = Date.now(); } return o;
}
const _drawMobA = drawMob;
drawMob = (o, l, T) => { if (!o.lost || o.calm) return _drawMobA(o, l, T); g.save(); g.translate(Math.round(Math.sin(tick * 1.1 + o.x)) * Math.max(1, Math.round(Z / 3)), 0); _drawMobA(o, l, T); g.restore(); };
function lostDraw() {
  if (!DG || save.map !== 'donjon') return;
  for (const o of DG.mobs) if (o.lost && !o.calm && o.txt && Date.now() < o.txt.until) { const [x, y] = mobPos(o); drawBubble(o.txt, x * Z - cam.x + 8 * Z, (y - 22) * Z - cam.y, 8 * Math.max(1, Math.round(4 * Z / 8))); }
}
const BIODIT = { l: '' }; // jamais deux fois la même phrase de suite, ni deux fois sur le même étage
function bioTick() {
  if (!DG || save?.map !== 'donjon' || INTRO.on || mode !== 'world') return;
  if (DG.bio !== DG.fl) { DG.bio = DG.fl; DG.bioAt = tick + 2000 + Math.random() * 1500; lostSpawn(); }
  for (const o of DG.mobs) if (o.lost && !o.calm) {
    if (tick % 26 === 0) o.face = o.face === 'left' ? 'right' : 'left';
    if (tick > o.bub && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) < 9) { o.bub = tick + 520; const l = LOST[THEMES[DG.fl].types?.[0]]; o.txt = { text: o.n++ % 2 && l ? l : 'Où suis-je ??', until: Date.now() + 3200 }; an(780, 0, .12, .06, 'triangle', 980); an(980, .16, .14, .05, 'triangle', 720); }
  }
  if (lock || msg || curMenu || quiet(DG.fl) || tick < DG.bioAt) return;
  DG.bioAt = tick + 4500 + Math.random() * 3900; const l = pick((THEMES[DG.fl].types || ['normal']).flatMap(t => BIOEV[t] || []).filter(l => l[2]() && l[0] !== DG.bioDit && l[0] !== BIODIT.l)); if (!l) return; DG.bioDit = BIODIT.l = l[0];
  _capA(l[0], 2600); amb(l[1]);
}

// ---------- branchements
const _storyTickA = storyTick; storyTick = () => { _storyTickA(); horTick(); emoNet(); bioTick(); };
const _storyDrawA = storyDraw; storyDraw = () => { _storyDrawA(); lostDraw(); horDraw(); emoDraw(); };
const ASTY = document.createElement('style');
ASTY.textContent = `#gains{position:fixed;left:50%;bottom:72px;transition:bottom .2s;translate:-50% 0;z-index:8;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;max-width:94vw}
body:has(#dialog:not(.hidden)) #gains{bottom:232px}
.gn{display:flex;align-items:center;gap:12px;animation:gnin .28s cubic-bezier(.2,.9,.3,1)}
.gn img{width:32px;height:32px;image-rendering:pixelated}.gn canvas{flex:none;image-rendering:pixelated}
.gn.out{opacity:0;transition:opacity .35s}@keyframes gnin{from{opacity:0;transform:translateY(18px)}}
@media(max-width:700px){#gains{bottom:112px}body:has(#dialog:not(.hidden)) #gains{bottom:300px}}`;
document.head.append(ASTY);

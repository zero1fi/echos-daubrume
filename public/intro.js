// Échos d'Aubrume : intro jouable dans le moteur (rituel de la lanterne, carte et coffre, combat avec Aldric, son départ, dix ans plus tard).
// Tout passe par les cartes, sprites, dialogues et la caméra du jeu. Rien n'est sauvegardé ni envoyé au réseau pendant l'intro.

const INTRO = { on: false, skip: false, replay: false, lights: [], flies: [], season: null, hint: null, gift: false, silence: false, marks: [], tut: null, fight: null };
const INTRO_SKIP = { skip: true };

// ---------- son : motif d'Aldric (4 notes de boîte à musique) et ambiance, tout en Web Audio
const ISND = { ac: null, master: null, amb: [] };
function introAudio() {
  if (!AUD.on || document.hidden || !aSon()) return null;
  try {
    if (!ISND.ac) { ISND.ac = new AudioContext(); ISND.master = ISND.ac.createGain(); ISND.master.connect(sortie(ISND.ac)); }
    ISND.ac.resume?.(); ISND.master.gain.value = AUD.vm ?? 1;
    return ISND.ac;
  } catch { return null; }
}
// les 4 notes d'Aldric : à réutiliser pour ses lettres, la fausse fin et la vraie fin
function aldricMotif(slow = 1, vol = .22, off = []) { // off : fausses notes, en demi-tons
  const A = introAudio(); if (!A) return 0;
  const notes = [69, 72, 76, 74], step = .55 * slow;
  notes.forEach((m, i) => {
    const t = A.currentTime + .05 + i * step, f = 440 * 2 ** ((m + (off[i] || 0) - 69) / 12);
    for (const [mul, v] of [[1, 1], [2.01, .35], [4.02, .12]]) {
      const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + 1.6 * slow);
      o.connect(g).connect(ISND.master); o.start(t); o.stop(t + 1.7 * slow);
    }
  });
  return (notes.length * step + 1) * 1000;
}
function introAmbience(on) {
  const A = introAudio();
  if (!on || !A) { for (const n of ISND.amb) try { n.g.gain.setTargetAtTime(0, ISND.ac.currentTime, .5); n.s.stop(ISND.ac.currentTime + 2); } catch {} ISND.amb = []; return; }
  if (ISND.amb.length) return;
  const sr = A.sampleRate, b = A.createBuffer(1, sr * 3, sr), d = b.getChannelData(0);
  for (let i = 0, v = 0; i < d.length; i++) d[i] = v = v * .985 + (Math.random() * 2 - 1) * .06;
  const layer = (type, freq, q, vol, lfo) => {
    const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = .7 + Math.random() * .2;
    f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(vol, A.currentTime, 1.5);
    if (lfo) { const o = A.createOscillator(), og = A.createGain(); o.frequency.value = lfo; og.gain.value = freq * .35; o.connect(og).connect(f.frequency); o.start(); }
    s.connect(f).connect(g).connect(ISND.master); s.start(); ISND.amb.push({ s, g });
  };
  layer('bandpass', 700, .9, .16, .23); // l'eau qui clapote
  layer('lowpass', 260, .3, .12, .07); // le vent léger
}
function introBlip(kind) {
  const A = introAudio(); if (!A || INTRO.silence) return;
  const t = A.currentTime, o = A.createOscillator(), g = A.createGain();
  if (kind === 'fly') { o.type = 'sine'; o.frequency.setValueAtTime(2600 + Math.random() * 1400, t); g.gain.setValueAtTime(.018, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); }
  else if (kind === 'click') { o.type = 'square'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(400, t + .03); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); }
  else { o.type = 'triangle'; o.frequency.setValueAtTime(120 + Math.random() * 40, t); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .07); } // pas dans l'herbe
  o.connect(g).connect(ISND.master); o.start(t); o.stop(t + .25);
}

// ---------- outils : tout ce qui attend peut être coupé par « Passer »
const iwait = async p => { const v = await Promise.race([p, INTRO.skipP]); if (INTRO.skip) throw INTRO_SKIP; return v; };
const isay = t => iwait(say(t));
const isleep = ms => iwait(sleep(ms));
const iwalk = (a, pts, spd) => iwait(walk(a, pts, spd));
const ipan = (x, y, n) => iwait(pan(x, y, n));
async function ifade(fn) { await iwait(fade(fn)); }
async function untilOr(cond, ms) { const t0 = performance.now(); while (!cond() && performance.now() - t0 < ms) await isleep(80); return cond(); }
function ihint(t) {
  INTRO.hint ||= Object.assign(document.createElement('div'), { id: 'ihint' }); document.body.append(INTRO.hint);
  if (t) INTRO.hint.textContent = t; INTRO.hint.classList.toggle('show', !!t); // le texte reste pendant le fondu, sinon un cadre vide traînait à l'écran
}
// chemin case par case d'un personnage de l'intro : il contourne l'eau, les maisons, les repères et l'enfant, jamais en diagonale
function iroute(a, tx, ty, adj) {
  const m = map(), k = (x, y) => x + ',' + y, s = [Math.round(a.px / 16), Math.round(a.py / 16)], from = new Map([[k(...s), null]]), q = [s];
  const ok = (x, y) => WALK.includes(m.rows[y]?.[x] || 'T') && !m.block.has(k(x, y)) && !introAt(x, y) && !(x === P.x && y === P.y) && !(x === P.tx && y === P.ty);
  for (const [x, y] of q) {
    if (adj ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty) { const r = []; for (let c = [x, y]; c; c = from.get(k(...c))) r.unshift(c); return r.slice(1); }
    for (const [dx, dy] of Object.values(DIRS)) { const X = x + dx, Y = y + dy; if (!from.has(k(X, Y)) && ok(X, Y)) { from.set(k(X, Y), [x, y]); q.push([X, Y]); } }
  }
  return [];
}
const near1 = (a, x, y) => Math.abs(a.x - x) + Math.abs(a.y - y) <= 1;

// ---------- musique de l'intro : composée ici, elle remplace toutes les musiques du jeu tant que INTRO.on
// ch = accord par mesure, mel = 8 croches par mesure (0 = silence). Tout tourne autour des 4 notes d'Aldric : la do mi ré.
const ISCORE = {
  etang: { bpm: 66, pad: .05, arp: 0, box: .11, ch: [[45, 60, 64], [41, 57, 60], [48, 55, 64], [43, 59, 62]], mel: [[69, 0, 72, 0, 76, 0, 74, 0], [72, 0, 0, 0, 69, 0, 0, 0], [67, 0, 72, 0, 76, 0, 79, 0], [74, 0, 0, 0, 71, 0, 0, 0]] },
  jeu: { bpm: 104, pad: .025, arp: .05, box: .09, bass: .09, ch: [[41, 57, 60], [48, 55, 64], [50, 57, 65], [43, 59, 62]], mel: [[69, 72, 76, 74, 0, 72, 69, 0], [67, 0, 72, 0, 76, 0, 0, 0], [77, 76, 74, 72, 0, 74, 69, 0], [71, 0, 74, 0, 67, 0, 0, 0]] },
  lutte: { bpm: 132, pad: .02, arp: .045, box: .08, bass: .13, drum: 1, ch: [[45, 60, 64], [45, 60, 64], [41, 57, 60], [43, 59, 62]], mel: [[69, 0, 72, 76, 0, 74, 72, 0], [69, 69, 0, 72, 74, 0, 76, 0], [77, 0, 76, 74, 0, 72, 69, 0], [71, 0, 74, 0, 79, 0, 74, 0]] },
  ombre: { bpm: 54, pad: .11, arp: 0, box: .03, ch: [[33, 40, 46], [33, 41, 45]], mel: [[0, 0, 0, 0, 57, 0, 0, 0], [0, 0, 58, 0, 0, 0, 0, 0]] },
  foyer: { bpm: 72, pad: .05, arp: .03, box: .09, ch: [[41, 57, 60], [43, 59, 62], [45, 60, 64], [48, 55, 64]], mel: [[69, 0, 72, 0, 76, 0, 74, 0], [74, 0, 0, 71, 67, 0, 0, 0], [72, 0, 76, 0, 81, 0, 79, 0], [76, 0, 0, 0, 72, 0, 0, 0]] },
  depart: { bpm: 50, pad: .06, arp: 0, box: .1, ch: [[45, 60, 64], [41, 57, 60], [38, 57, 65], [40, 59, 64]], mel: [[69, 0, 0, 0, 72, 0, 0, 0], [76, 0, 0, 0, 74, 0, 0, 0], [72, 0, 0, 0, 69, 0, 0, 0], [71, 0, 0, 0, 0, 0, 0, 0]] },
};
const IM = { n: null, iv: 0, bus: null, step: 0, at: 0 };
function introMusic(n, out = .6) {
  if (IM.n === n) return; IM.n = n; clearInterval(IM.iv);
  const old = IM.bus; IM.bus = null;
  if (old) { try { old.gain.setTargetAtTime(0, ISND.ac.currentTime, out); } catch {} setTimeout(() => old.disconnect(), out * 6000); }
  if (!n) return;
  IM.step = 0; IM.at = 0; IM.iv = setInterval(introTick, 90); introTick();
}
function inote(t, m, d, v, kind) {
  const A = ISND.ac; m += (Math.random() - .5) * 1.5 * (IM.warp || 0); // fausse fin : la musique se désaccorde
  for (const [mul, a] of kind === 'box' ? [[1, 1], [2.01, .3], [4.02, .1]] : [[1, 1]]) {
    const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = kind === 'box' ? 'sine' : 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12) * mul * (IM.bend || 1);
    f.type = 'lowpass'; f.frequency.value = kind === 'pad' ? 800 : 3200; g.gain.setValueAtTime(0, t);
    if (kind === 'pad') { g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d * 1.15); d *= 1.15; }
    else { g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.0003, t + d); }
    o.connect(f).connect(g).connect(IM.bus); o.start(t); o.stop(t + d + .03);
  }
}
function introTick() {
  if (!AUD.on) { if (IM.bus) { IM.bus.disconnect(); IM.bus = null; } return; }
  const A = introAudio(), S = ISCORE[IM.n]; if (!A || !S || A.state !== 'running') return;
  if (!IM.bus) { IM.bus = A.createGain(); IM.bus.gain.value = 0; IM.bus.gain.setTargetAtTime(1, A.currentTime, .5); IM.bus.connect(ISND.master); }
  const q = 30 / S.bpm / (IM.slow || 1); if (IM.at < A.currentTime) IM.at = A.currentTime + .06;
  while (IM.at < A.currentTime + .3) {
    const s = IM.step % 8, bar = Math.floor(IM.step / 8), ch = S.ch[bar % S.ch.length], t = IM.at, n = S.mel[bar % S.mel.length][s];
    if (s === 0) ch.forEach((m, i) => inote(t, m, q * 8, S.pad * (i ? .7 : 1), 'pad'));
    if (S.arp) inote(t, ch[[0, 1, 2, 1, 0, 2, 1, 2][s]] + 12, q * 2, S.arp, 'arp');
    if (S.bass && s % 2 === 0) inote(t, ch[0] + (s === 6 ? 7 : 0), q * 1.6, S.bass, 'arp');
    if (S.drum && s % 2) inote(t, 31, .09, .12, 'arp');
    if (n && bar > 0) inote(t, n, q * 5, S.box, 'box'); // une mesure d'accords seuls, puis la boîte à musique
    IM.step++; IM.at += q;
  }
}
// aucune musique du jeu pendant l'intro (le combat et les changements de carte en demandent une)
const _musicI = music; music = n => INTRO.on ? _musicI(null) : _musicI(n);

// ---------- touches affichées : celles du joueur, ou le doigt sur téléphone
const ITOUCH = () => matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;
const iKey = k => keyName(SET.binds[k]);
const iMove = () => ITOUCH() ? 'touche une case' : `${['up', 'left', 'down', 'right'].map(iKey).join('')}, flèches, ou clique sur une case`;

// ---------- repères de l'intro : coffre jaune, Écho rouge, portail violet, porte. Visibles sur les cartes comme dans la tour.
const introAt = (x, y) => INTRO.marks.find(m => m.x === x && m.y === y && m.solid);
const _dunAtI = dunAt; dunAt = (x, y) => INTRO.on ? introAt(x, y) : _dunAtI(x, y);
const _interactI = interact; interact = () => { if (!INTRO.on) return _interactI(); };
function introMarks() {
  const T = 16 * Z, labels = [];
  for (const m of INTRO.marks) {
    if (m.off) continue;
    const cx = m.x * T - cam.x + T / 2, by = m.y * T - cam.y + T;
    if (m.goal) { const k = tick % 50 / 50; g.strokeStyle = `rgba(243,198,74,${1 - k})`; g.lineWidth = Z; g.beginPath(); g.ellipse(cx, by - T * .25, T * (.4 + k * .5), T * (.2 + k * .25), 0, 0, 7); g.stroke(); }
    if (m.k === 'chest') drawChest(m, T); else if (m.k === 'portal') drawPortalPx(cx, by, T); else if (m.sp) { m.t = Math.min(2, m.t + .06); drawMob(m, labels, T); }
    if (m.goal) { const y = by - T * (m.k === 'portal' ? 1.9 : m.k === 'door' ? 1.2 : m.sp ? 2.4 : 1.7) + Math.sin(tick / 10) * 2 * Z; g.fillStyle = '#0d1b22'; g.beginPath(); g.moveTo(cx - 6 * Z, y - 5 * Z); g.lineTo(cx + 6 * Z, y - 5 * Z); g.lineTo(cx, y + 3 * Z); g.fill(); g.fillStyle = '#f3c64a'; g.beginPath(); g.moveTo(cx - 4 * Z, y - 4 * Z); g.lineTo(cx + 4 * Z, y - 4 * Z); g.lineTo(cx, y + Z); g.fill(); }
  }
}
const introMob = (sp, x, y, lvl) => ({ k: 'echo', sp, x, y, fx: x, fy: y, t: 1, face: 'left', lvl, nolabel: true, solid: 1 });

// ---------- combat guidé : le vrai moteur, avec seulement le bon bouton allumé
// chaque étape : say = ce que dit Aldric, allow = choix possibles dans l'ordre des menus
const ITUTO = {
  pierre: [
    { say: ["Aldric : La barre verte, c'est sa vie, ses PV. Quand elle est vide, il tombe et le combat est fini.", "Aldric : La bleue, ce sont ses PM. Les grosses attaques en coûtent, et il en récupère un peu à chaque tour.", 'Aldric : Essaie donc une attaque avec Braisille. On va voir ce que ça donne.'], allow: ['fight', 'flammeche'] },
    { say: ["Aldric : Tu vois, ça ne lui a presque rien fait. Une pierre, ça ne brûle pas, c'est pour ça.", "Aldric : L'eau, par contre, il déteste. Change d'Écho et envoie Ondelin. Ça prend ton tour, alors il va taper une fois."], allow: ['mons', 1] },
    { say: ["Aldric : Regarde ce qui est écrit sur l'attaque : super efficace. Prends l'habitude de lire avant de taper."], allow: ['fight', 'bulle'] },
    { say: ['Aldric : Ondelin a pris un coup. Ouvre le Sac et donne-lui une Potion, on ne le laisse pas comme ça.'], allow: ['bag', 'potion', 1] },
    { say: ["Aldric : Maintenant qu'il est fatigué, lance une Lanterne. Quand ils sont en pleine forme, ils en ressortent."], allow: ['bag', 'lanterne'] },
  ],
  ombre: [{ say: ['Aldric : Non, pas celui-là. Il est trop fort pour toi, et il est trop fort pour moi aussi.', "Aldric : Appuie sur Fuite. On a le droit de partir, mon grand. On rentre, et puis c'est tout."], allow: ['run'] }],
};
const introTut = () => INTRO.on && B && INTRO.tut;
const _sayI = say; say = (t, a) => INTRO.on && INTRO.skip ? Promise.resolve() : _sayI(introTut() ? t.replace(/ ! C'est un Écho.*$/, ' !') : t, a);
const _menuI = menu; menu = (items, o) => _menuI(introTut() ? items.map(i => INTRO.tut.allow.includes(i.value) ? { ...i, cls: (i.cls || '') + ' ituto' } : { ...i, disabled: true }) : items, o);
const _chooseI = chooseAction; chooseAction = async () => {
  const T = introTut(); if (!T) return _chooseI();
  const st = T.steps[Math.min(T.i, T.steps.length - 1)]; T.allow = st.allow;
  if (!st.said) { for (const l of st.say) await isay(l); st.said = 1; }
  return iwait(_chooseI());
};
const _turnI = runTurn; runTurn = async act => {
  const T = introTut(); if (!T) return _turnI(act);
  if (INTRO.skip) throw INTRO_SKIP;
  if (act.kind === 'run') { await say('Tu prends la fuite !', 900); return 'run'; }
  const r = await _turnI(act); T.i++; return r;
};
const _aiI = aiPick; aiPick = () => introTut() ? 'charge' : _aiI();
const _catchI = catchChance; catchChance = (f, m) => introTut() ? 1 : _catchI(f, m);
// personne ne tombe K.O. dans le tuto : un coup enlève un quart des PV, et l'Écho d'en face garde un peu de vie
const _hitI = hitDmg; hitDmg = (d, side, type) => introTut() ? side === 'foe' ? Math.min(B.me.hp - 1, Math.round(stat(B.me, 'hp') * .28)) : Math.max(1, Math.min(Math.floor(d), B.foe.hp - Math.ceil(stat(B.foe, 'hp') * .25))) : _hitI(d, side, type);
// Aldric et l'enfant restent debout à côté de l'Écho
const _fxI = battleFx; battleFx = c => {
  if (introTut()) { const t = tick - B.t0, x = Math.min(0, t * 5 - 160); drawChar(c, pereSkin(), 'right', 1, 4 + x, 178, 4); drawChar(c, save.skin, B.turns || t > 90 ? 'right' : 'up', 1, 58 + x, 212, 3); }
  return _fxI(c);
};
async function introFight(id, lvl, kind, bgk) {
  INTRO.tut = { i: 0, steps: ITUTO[kind].map(s => ({ ...s })), allow: [] }; ihint(''); document.body.classList.remove('imap');
  INTRO.fight = battle({ wild: mkMon(id, lvl), bg: bgk }); INTRO.fight.catch(() => {});
  await iwait(INTRO.fight); closeBattle(); INTRO.tut = INTRO.fight = null;
}

// ---------- la carte de l'intro : Cendrebourg sans panneaux ni portes, ni Échos sauvages
function introMap() {
  const s = MAPS.bourg; MAPS.intro = { ...s, name: 'Cendrebourg', objs: s.objs.filter(o => o.k !== 'farm').map(o => ({ k: o.k, x: o.x, y: o.y })), warp: () => null, signs: {}, wild: null };
  prepMap(MAPS.intro); return MAPS.intro;
}
function youngSkin(src, id, filter) {
  if (!IMG['walk/' + id] && IMG['walk/' + src]) { const im = IMG['walk/' + src], c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.filter = filter; x.drawImage(im, 0, 0); IMG['walk/' + id] = c; }
  return IMG['walk/' + id] ? id : src;
}

// ---------- dessins : lanternes, lucioles, saisons, voile du soir
function lantern(x, y, lit, r = 1) {
  const s = Z; g.fillStyle = '#1a1620'; g.fillRect(x - 2 * s, y - 6 * s, 4 * s, s); g.fillRect(x - 3 * s, y - 5 * s, 6 * s, 7 * s);
  g.fillStyle = lit ? '#ffd27a' : '#4a4252'; g.fillRect(x - 2 * s, y - 4 * s, 4 * s, 5 * s); if (lit) { g.fillStyle = '#fff4c8'; g.fillRect(x - s, y - 3 * s, 2 * s, 2 * s); }
  if (lit && r > 0) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y - 2 * s, 0, x, y - 2 * s, 16 * Z * 2.6 * r); gr.addColorStop(0, `rgba(255,190,100,${.38 * r})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(x - 16 * Z * 3 * r, y - 16 * Z * 3 * r, 16 * Z * 6 * r, 16 * Z * 6 * r); g.globalCompositeOperation = 'source-over'; }
}
function introDraw() {
  if (!INTRO.on) return;
  introMarks();
  const T = 16 * Z, sx = px => px * Z - cam.x, sy = py => py * Z - cam.y, W = cv.width, H = cv.height;
  const se = INTRO.season;
  if (se) {
    const tints = { pluie: ['#203858', .38], neige: ['#dfe8ff', .3], printemps: ['#ffd0e0', .12], ete: ['#ffc070', .16] };
    const [c, a] = tints[se.k]; g.globalAlpha = a * se.a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalAlpha = se.a;
    for (let i = 0; i < 90; i++) {
      const h = ((i * 7919) % 997) / 997, v = ((i * 104729) % 991) / 991;
      if (se.k === 'pluie') { const x = (h * W + tick * 3) % W, y = (v * H + tick * 14) % H; g.fillStyle = 'rgba(170,200,255,.55)'; g.fillRect(x, y, Z, 5 * Z); }
      else if (se.k === 'neige') { const x = (h * W + Math.sin(tick / 30 + i) * 12 * Z) % W, y = (v * H + tick * 1.2) % H; g.fillStyle = '#ffffff'; g.fillRect(x, y, Z * (i % 3 ? 1 : 2), Z * (i % 3 ? 1 : 2)); }
      else if (se.k === 'printemps' && i < 40) { const x = (h * W + tick * .9 + Math.sin(tick / 25 + i) * 20) % W, y = (v * H + tick * .8) % H; g.fillStyle = i % 2 ? '#ffb8d0' : '#fff0f4'; g.fillRect(x, y, 2 * Z, Z); }
      else if (se.k === 'ete' && i < 30) { const x = (h * W + Math.sin(tick / 40 + i) * 14 * Z) % W, y = (v * H * .8 + Math.cos(tick / 50 + i) * 10 * Z) % H; g.fillStyle = `rgba(255,240,170,${.4 + Math.sin(tick / 9 + i) * .3})`; g.fillRect(x, y, Z, Z); }
    }
    g.globalAlpha = 1;
  }
  // lucioles : petites lumières qui flottent, qui rentrent vers la maison
  for (const f of INTRO.flies) {
    f.t += .016; if (f.goal) { f.x += (f.goal[0] - f.x) * .006; f.y += (f.goal[1] - f.y) * .006; }
    const x = sx(f.x * 16 + Math.sin(f.t * 1.3 + f.s) * 10), y = sy(f.y * 16 + Math.cos(f.t * .9 + f.s) * 8), k = (Math.sin(f.t * 3 + f.s) + 1) / 2;
    f.sx = x; f.sy = y;
    g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, 5 * Z); gr.addColorStop(0, `rgba(230,255,150,${.35 + k * .4})`); gr.addColorStop(1, 'rgba(230,255,150,0)'); g.fillStyle = gr; g.fillRect(x - 5 * Z, y - 5 * Z, 10 * Z, 10 * Z); g.globalCompositeOperation = 'source-over';
    g.fillStyle = f.big ? '#fffbd0' : '#f6ffb0'; g.fillRect(x - Z / 2, y - Z / 2, Z * (f.big ? 2 : 1), Z * (f.big ? 2 : 1));
    if (Math.random() < .002) introBlip('fly');
  }
  // lanternes : celle de l'enfant suit ses mains, celle d'Aldric la sienne
  for (const l of INTRO.lights) {
    const w = l.who, [wx, wy] = w === P ? [P.x * 16 + (P.tx - P.x) * P.prog, P.y * 16 + (P.ty - P.y) * P.prog] : w ? [w.px, w.py] : [l.x * 16, l.y * 16];
    if (w === P && P.hide) continue;
    lantern(Math.round(sx(wx + (w ? 12 : 8))), Math.round(sy(wy + (w ? 6 : 12))), l.lit, l.r ?? 1);
  }
}
const _storyDrawI = storyDraw;
storyDraw = function () { _storyDrawI(); introDraw(); };
setInterval(() => { if (INTRO.on && P.moving && !INTRO.silence && Math.floor(P.prog) % 8 === 0) introBlip('step'); }, 90);

// ---------- pendant l'intro : pas de sauvegarde, pas de réseau, pas de fenêtres ni de chat
const _storeI = store; store = function () { if (INTRO.on) return; return _storeI(); };
const _netSendI = netSend; netSend = function (f) { if (INTRO.on) return; return _netSendI(f); };
const _pressI = press; press = function (k) { if (INTRO.on && k === 'w_map' && INTRO.mapOk) return _pressI(k); if (INTRO.on && (k === 'enter' || k.startsWith('w_'))) { if (k !== 'enter') return; k = 'a'; } return _pressI(k); };
// une luciole qu'on attrape au clic (ou avec Espace quand elle passe tout près)
addEventListener('pointerdown', e => {
  const f = INTRO.catch; if (!f) return;
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.width / r.width, y = (e.clientY - r.top) * cv.height / r.height;
  if (Math.hypot(x - f.sx, y - f.sy) < 16 * Z * 1.2) { INTRO.caught = 1; e.stopPropagation(); e.preventDefault(); }
}, true);
addEventListener('keydown', e => {
  const f = INTRO.catch; if (!f || e.key !== ' ') return;
  if (Math.hypot(f.sx - (P.x * 16 + 8) * Z + cam.x, f.sy - (P.y * 16) * Z + cam.y) < 16 * Z * 1.6) INTRO.caught = 1;
}, true);

// ---------- passer : on demande tant que l'intro n'a jamais été vue en entier
const INTRO_VUE = 'echos_intro_vue';
function introDemande(oui) {
  if ($('#ipasse')) return; for (const k in keys) keys[k] = false;
  const d = document.createElement('div'); d.id = 'ipasse'; d.innerHTML = `<div class="boite" role="alertdialog" aria-modal="true" aria-label="Passer l'intro ?"><p><b>Passer l'intro ?</b></p><p>Elle montre le départ de ton père et les commandes du jeu. Tu pourras la revoir dans les Réglages.</p><div class="duo"><button type="button" class="btn papier" data-p="0">Continuer l'intro</button><button type="button" class="btn pierre" data-p="1">Passer l'intro</button></div></div>`;
  const L = [...d.querySelectorAll('button')], choisit = n => { L.forEach((b, i) => b.classList.toggle('sel', i === n)); L[n].focus(); }, ou = () => Math.max(0, L.findIndex(b => b.classList.contains('sel')));
  const ferme = INTRO.ferme = () => { INTRO.ferme = null; removeEventListener('keydown', touche, true); d.remove(); };
  const touche = e => {
    if (e.ctrlKey || e.altKey || e.metaKey || /^F\d+$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const k = keyOf(e);
    if (k === 'b') ferme(); else if (k === 'a' || k === 'enter') L[ou()].click(); else if (e.key === 'Tab' || ['up', 'down', 'left', 'right'].includes(k)) choisit(1 - ou());
  };
  L.forEach((b, i) => { b.onmouseenter = () => choisit(i); b.onclick = () => { ferme(); if (i) oui(); }; }); addEventListener('keydown', touche, true); document.body.append(d); choisit(0);
}
// Échap pendant une scène : la même demande. Si un texte, la carte ou un combat est ouvert, Échap garde son rôle
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.repeat || !INTRO.on || INTRO.skip || msg || curMenu || battleOpen() || !$('#win').classList.contains('hidden')) return; const b = $('#iskip'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); b.click();
}, true);

// ---------- la séquence
async function introScene() {
  const prev = { mode, save, P: { ...P }, tint: CS.tint, lock }; lock = 0;
  INTRO.on = true; INTRO.skip = false; INTRO.lights = []; INTRO.flies = []; INTRO.season = null; INTRO.silence = false; INTRO.catch = null; INTRO.marks = []; INTRO.tut = INTRO.fight = null; INTRO.mapOk = 0; INTRO.suit = 0;
  INTRO.skipP = new Promise(r => INTRO.skipRes = r);
  const btn = Object.assign(document.createElement('button'), { id: 'iskip', type: 'button', className: 'btn pierre', textContent: 'Passer' });
  btn.onclick = () => {
    btn.blur();
    const passe = () => { INTRO.skip = true; INTRO.skipRes(); if (msg) finishMsg(); };
    if (INTRO.replay || localStorage.getItem(INTRO_VUE)) passe(); else introDemande(passe);
  };
  document.body.append(btn);
  const map0 = introMap(), kidSkin = 'childactor';
  const pere = actor('Aldric', pereSkin(), 12, 11, 'left'), ysolde = actor('Ysolde', youngSkin(qSkin('sage'), 'ysolde_j', 'saturate(1.25) brightness(1.12)'), 6, 8, 'down');
  NPCS.intro = [pere]; ysolde.hidden = 1;
  save = { name: '', skin: kidSkin, team: [mkMon('braisille', 6), mkMon('ondelin', 6)], box: [], bag: { potion: 2, lanterne: 3 }, flags: { doorTip: 1 }, map: 'intro', x: 7, y: 14, dir: 'left', story: {}, home: {}, dex: {} };
  mode = 'world'; $('#hud').classList.add('hidden'); cine(true); music(null);
  try {
    // suivre l'enfant, montrer un repère, attendre qu'il y arrive. Au bout d'un moment, Aldric lui prend la main.
    const quest = async (hint, done, goal) => {
      lock--; ihint(hint); let idle = performance.now(), last = P.x + ',' + P.y; const loin = () => Math.abs(P.x - pere.x) + Math.abs(P.y - pere.y);
      // Aldric suit à deux cases, une case après l'autre, à peine plus vite que l'enfant quand il est en retard
      const suivre = min => { if (pere.walking || !INTRO.suit || loin() <= min) return; const r = iroute(pere, P.x, P.y, true); if (!r.length) return; pere.walking = 1; walk(pere, [r[0]], loin() > 4 ? 1.9 : 1.45).then(() => pere.walking = 0); };
      while (P.moving || !done()) {
        await isleep(16);
        const k = P.x + ',' + P.y; if (k !== last) { last = k; idle = performance.now(); }
        suivre(2);
        if (performance.now() - idle > 20000 && !P.path?.length && !infoOpen()) { idle = performance.now(); P.path = findPath(...goal, true); }
      }
      lock++; ihint(''); P.path = P.goal = null; await untilOr(() => { suivre(1); return !pere.walking && (!INTRO.suit || loin() <= 1); }, 6000);
      pere.dir = dirTo(Math.sign(P.x - pere.x), 0) || dirTo(0, Math.sign(P.y - pere.y)) || 'down';
    };
    const mark = m => { INTRO.marks.push(m); return m; }, next = m => { for (const q of INTRO.marks) q.goal = q === m; };
    await Promise.all(['caillouche', 'musaraille', 'nocturne', 'braisille', 'ondelin'].map(loadMon));

    // 1. noir, l'eau, les lucioles, les 4 notes. L'étang au crépuscule.
    $('#fade').classList.add('on');
    place('intro', 7, 14, 'left'); music(null); lock++;
    CS.cam = [5, 13.5]; CS.tint = ['#2a1848', .42];
    INTRO.flies = Array.from({ length: 14 }, (_, i) => ({ x: 2 + Math.random() * 9, y: 11 + Math.random() * 5, t: Math.random() * 9, s: i * 2.3 }));
    introAmbience(true); await isleep(1300);
    await isleep(aldricMotif(1.15) * .7);
    $('#fade').classList.remove('on'); introMusic('etang'); await isleep(1600);
    INTRO.lights.push({ who: pere, lit: false });
    await iwalk(pere, [[9, 11]], .9); pere.dir = 'left';

    // 2. se déplacer : l'enfant va jusqu'à Aldric
    emote(pere, 'note', 1800);
    await quest(`Va voir ton père : ${iMove()}.`, () => near1(P, pere.x, pere.y), [9, 11]);
    pere.dir = dirTo(P.x - pere.x, P.y - pere.y) || 'down'; P.dir = dirTo(pere.x - P.x, pere.y - P.y) || 'up';
    await isay("Aldric : Ta lanterne est encore éteinte. Tu as couru avec, hein ?");
    await isay("Enfant : Non ! J'ai marché très vite.");

    // 3. le rituel du soir : une luciole, une phrase, une promesse
    await isay('Aldric : Bon, alors on fait comme tous les soirs. Tu ouvres le petit volet, et tu attends qu\'une luciole vienne voir.');
    CS.cam = [P.x + .5, P.y + 1];
    const f = { x: P.x + 2.2, y: P.y - 2.2, t: 0, s: 1, big: true, goal: [P.x + .3, P.y - .9] }; INTRO.flies.push(f);
    INTRO.catch = f; INTRO.caught = 0; ihint(ITOUCH() ? 'Touche la grosse luciole.' : `Clique sur la grosse luciole, ou ${iKey('a')} quand elle est tout près.`);
    const ok = await untilOr(() => INTRO.caught, 12000); INTRO.catch = null; ihint('');
    f.goal = null; f.x = P.x + .3; f.y = P.y - .3; introBlip('fly'); await isleep(500);
    introBlip('click'); INTRO.lights.push({ who: P, lit: true }); INTRO.lights[0].lit = true; sfx('menu.ogg', .2); emote(P, 'heart', 1500);
    if (!ok) await isay("Enfant : Elle est venue toute seule ! J'ai même pas bougé !");
    await isay('Aldric : Et quand elle est allumée, on dit quoi ?');
    CS.cam = [P.x + .5, P.y + 3.5]; // l'enfant reste visible au-dessus du choix
    const c = await iwait(menu([{ label: "Tant qu'elle brille, on rentre.", value: 1, cls: 'center' }, { label: 'Dis-le avec moi.', value: 2, cls: 'center' }], { cols: 1, title: 'La promesse' }));
    CS.cam = [P.x + .5, P.y + 1];
    if (c === 2) await isay("Aldric et toi : Tant qu'elle brille, on rentre."); else await isay('Aldric : Voilà. Et ça marche pour moi aussi, quand je rentre tard.');
    await isay("Aldric : Et maintenant, on compte celles de l'étang. Neuf, dix, onze, treize...");
    await isay("Enfant : T'as oublié douze !");
    await isay('Aldric : Ah bon ? Zut. Il va falloir tout recommencer demain, alors.');
    await isay('Enfant : Tu le fais exprès tous les soirs.');
    f.goal = [18, 5]; introBlip('fly');
    await isay("Aldric : Allez, rouvre le volet et laisse-la partir. La mèche a pris, on n'a plus besoin d'elle.");
    CS.cam = null; INTRO.suit = 1; // à partir d'ici, Aldric marche avec l'enfant

    // 4. la carte : jaune, rouge, violet
    introMusic('jeu');
    const chest = mark({ k: 'chest', x: 17, y: 13, sz: 0, solid: 1 }), rat = mark(introMob('musaraille', 16, 13, 2)), rock = mark(introMob('caillouche', 14, 11, 3)), gate = mark({ k: 'portal', x: 12, y: 1, solid: 1 }), door = mark({ k: 'door', x: 18, y: 7 });
    document.body.classList.add('imap'); drawMini(true);
    await isay('Aldric : Tu vois la petite carte en haut à droite ? Le jaune, c\'est un coffre. Le rouge, c\'est un Écho. Et le violet, c\'est un portail.');
    INTRO.mapOk = 1; lock--; ihint(ITOUCH() ? 'Touche la petite carte pour voir la grande.' : `Appuie sur ${iKey('w_map')} ou clique sur la petite carte pour voir la grande.`);
    if (!await untilOr(infoOpen, 15000)) openBigMap();
    lock++; ihint(ITOUCH() ? 'Ferme avec la croix quand tu as repéré le coffre.' : `Repère le coffre, puis ferme avec ${iKey('b')} ou la croix.`);
    if (!await untilOr(() => !infoOpen(), 25000)) closeWin();
    ihint(''); // sinon la consigne de la carte restait sous le dialogue d'Aldric
    next(chest); await isay("Aldric : Il y a un coffre en jaune, là-bas. Je ne sais pas du tout ce qu'il y a dedans, et surtout je n'y ai rien mis.");
    await quest('Objectif : le coffre jaune. La flèche le montre.', () => near1(P, 16, 13) || near1(P, 17, 13), [16, 13]);

    // 5. chasser un Écho, ouvrir un coffre
    rat.alert = tick; await isay('Aldric : Une Musaraille s\'est installée devant. Tape du pied, elle va décamper.');
    await iwait(menu([{ label: 'Taper du pied', value: 1, cls: 'gold center' }], { cols: 1, title: 'Une Musaraille garde le coffre' }));
    sfx('kick.ogg', .4); emote(P, '!', 700); await isleep(250);
    for (const [x, y] of iroute({ px: rat.x * 16, py: rat.y * 16 }, 22, 15)) { hop(rat); if (x !== rat.x) rat.face = x > rat.x ? 'right' : 'left'; rat.x = x; rat.y = y; await isleep(190); } // une case par bond
    rat.off = 1; rat.solid = 0;
    await isay("Aldric : Ha ! Tu m'as fait peur à moi aussi.");
    if (!near1(P, 17, 13)) { lock--; P.path = findPath(17, 13, true); await untilOr(() => near1(P, 17, 13) && !P.moving, 4000); lock++; P.path = null; }
    P.dir = dirTo(17 - P.x, 13 - P.y) || P.dir; sfx('menu.ogg', .35); chest.off = 1; chest.solid = 0; emote(P, '!', 900);
    await isay('Dans le coffre, il y a deux Potions, trois Lanternes vides et un bonbon au miel un peu collant.');
    await isay("Enfant : C'est toi qui as tout mis ! Les bonbons au miel, c'est toujours toi !");
    await isay("Aldric : Moi ? Pas du tout. Garde-m'en la moitié quand même.");

    // 6. premier combat, Aldric à côté
    next(rock); await isay("Aldric : Maintenant, le point rouge. C'est un petit Écho de pierre, il n'est pas méchant. On y va ensemble.");
    await quest("Objectif : l'Écho rouge.", () => near1(P, rock.x, rock.y), [rock.x, rock.y]);
    P.dir = dirTo(rock.x - P.x, rock.y - P.y) || P.dir; rock.alert = tick;
    await isay('Enfant : Il a des dents ?');
    await isay("Aldric : C'est un caillou, mon grand. Tiens, prends Braisille et Ondelin, ils te connaissent bien.");
    introMusic('lutte'); await introFight('caillouche', 3, 'pierre', 'grass');
    rock.off = 1; rock.solid = 0; introMusic('jeu'); emote(P, 'heart', 1800); await isleep(700);
    await isay('Aldric : Ton premier ! Attends que je raconte ça à la maison.');
    await isay("Aldric : On le relâchera en repassant. Il a sûrement un coin à lui, et il y sera mieux que sur ton étagère.");

    // 7. quelque chose sort de la brume. Il faut fuir, et Aldric fait semblant de rien.
    introMusic(null, .2); CS.tint = ['#120c28', .6]; INTRO.flies.forEach(q => q.goal = [18, 5]); await isleep(900);
    introMusic('ombre'); const big = mark(introMob('nocturne', P.x, P.y - 3, 40)); big.solid = 0; big.alert = tick; P.dir = 'up'; pere.dir = 'up'; emote(P, '!', 1000); sfx('Growl1.wav', .35); await isleep(900);
    await introFight('nocturne', 40, 'ombre', 'night_forest');
    big.off = 1; CS.tint = ['#2a1848', .42]; introMusic('foyer'); emote(pere, 'note', 1500); await isleep(500);
    await isay('Aldric : Ha ha ! Tu as vu ses oreilles ? On aurait dit deux chaussettes !');
    await isay('Il rit très fort. Il te tient la main, et il serre tellement que ça fait un peu mal.');
    await isay("Enfant : Papa, t'as les mains toutes froides.");
    await isay("Aldric : C'est l'étang, il fait toujours frais au bord de l'étang. Allez, on rentre, la soupe doit être prête.");

    // 8. la porte
    next(door); await quest('Objectif : la porte de la maison, sous la flèche.', () => P.x === 18 && P.y === 8, [18, 7]);
    if (pere.x !== P.x - 1 || pere.y !== P.y) { pere.walking = 1; await iwalk(pere, iroute(pere, P.x - 1, P.y), 1.2); pere.walking = 0; }
    next(null); document.body.classList.remove('imap'); INTRO.mapOk = 0;
    pere.dir = 'right'; P.dir = 'left';
    ysolde.hidden = 0; NPCS.intro.push(ysolde); await isleep(300);
    await isay("Ysolde : Aldric ! La soupe refroidit, et il devrait être au lit depuis une heure !");
    await isay("Aldric : J'arrive !");
    await isay("Aldric : Tiens, c'est une page de mon carnet. Tu la mets dans ta poche et tu l'ouvriras quand tu seras grand. Pas ce soir. Je te connais.");
    INTRO.gift = true; emote(P, 'heart', 1500); sfx('menu.ogg', .25); await isleep(700);
    const d = await iwait(menu([{ label: 'Tu seras là demain ?', value: 1, cls: 'center' }, { label: 'Je peux venir avec toi ?', value: 2, cls: 'center' }], { cols: 1, title: 'Dire quelque chose' }));
    emote(pere, 'dots', 900); await isleep(900);
    if (d === 2) await isay("Aldric : Pas cette fois. Il me faut quelqu'un ici pour garder la lumière, sinon je ne vais jamais retrouver la porte.");
    await isay('Enfant : Et les lucioles ? On recommence demain ?');
    emote(pere, 'dots', 900); await isleep(700);
    await isay('Aldric : Demain, promis. Je te dois la douzième.');
    await isay("Aldric : Allez, file. Mange ta soupe tant qu'elle est chaude.");

    // 9. il part vers le portail violet, sa lanterne s'éloigne
    introMusic('depart');
    const pl = { who: pere, lit: true, r: 1 }; INTRO.lights[0] = pl;
    for (let y = 0; y <= 16; y++) map0.block.add('14,' + y); // l'enfant le suit de quelques pas, puis s'arrête
    lock--; pere.walking = 1; const away = walk(pere, iroute(pere, 12, 2), .75); INTRO.suit = 0;
    await untilOr(() => pere.py <= 7 * 16, 20000);
    lock++; P.path = null; CS.cam = [P.x, P.y]; await ipan(13, 4, 70); P.dir = 'up';
    await untilOr(() => pere.py <= 2 * 16, 20000); away.catch(() => {});
    await isleep(500); pere.dir = 'down'; emote(pere, 'note', 1200); await isleep(1500); pere.dir = 'up'; await isleep(500);
    pere.walking = 1; walk(pere, [[12, 1]], .4);
    for (let i = 0; i < 24; i++) { pl.r = Math.max(0, 1 - i / 24); await isleep(50); }
    NPCS.intro = NPCS.intro.filter(n => n !== pere); INTRO.lights = INTRO.lights.filter(l => l.who !== pere); sfx('menu.ogg', .12);
    introMusic(null, .5); await isleep(900);
    await isleep(aldricMotif(1.7, .16) * .95);
    gate.off = 1; INTRO.silence = true; introAmbience(false); INTRO.flies = []; await isleep(2000);
    // 10. les saisons passent sur la maison, sans un bruit. La lanterne de l'enfant reste allumée à la porte.
    await ifade(() => { P.hide = true; NPCS.intro = []; INTRO.lights = [{ x: 19.3, y: 7.4, lit: true, r: .7 }]; CS.cam = [17.5, 6.5]; CS.tint = ['#1a1838', .25]; });
    await iwait(caption("Le lendemain soir, tu as compté tout seul jusqu'à douze.", 3200)); await isleep(700);
    for (const k of ['pluie', 'neige', 'printemps', 'ete']) {
      INTRO.season = { k, a: 0 };
      for (let i = 0; i <= 20; i++) { INTRO.season.a = i / 20; await isleep(40); }
      await isleep(1300);
      for (let i = 20; i >= 0; i--) { INTRO.season.a = i / 20; await isleep(30); }
    }
    INTRO.season = null; await isleep(1200);
    await iwait(caption('Dix ans plus tard...', 2600)); localStorage.setItem(INTRO_VUE, '1');
  } catch (e) { if (e !== INTRO_SKIP) console.error(e); }
  finally {
    INTRO.ferme?.(); btn.remove(); ihint(''); INTRO.catch = null; introAmbience(false); introMusic(null, .3); $('#fade').classList.add('on');
    // passé en plein combat : on le laisse se terminer en accéléré, sans rien afficher, puis on le ferme
    if (INTRO.fight) { INTRO.skip = true; window.FAST = 1; await Promise.race([INTRO.fight.catch(() => {}), new Promise(r => setTimeout(r, 2500))]); window.FAST = 0; }
    if (B || battleOpen()) closeBattle(); INTRO.tut = INTRO.fight = null; INTRO.marks = []; INTRO.mapOk = 0; document.body.classList.remove('imap');
    if (msg) finishMsg(); if (curMenu && !$('#win').classList.contains('hidden')) closeWin(); curMenu = null; $('#bact').innerHTML = '';
    lock = Math.min(prev.lock, scripts); P.hide = false; INTRO.lights = []; INTRO.flies = []; INTRO.season = null; delete NPCS.intro;
    Object.assign(CS, { cam: null, tint: null, mons: [], props: [], emotes: [], glow: null });
    $('#fade').classList.add('on'); await sleep(300);
    save = prev.save; mode = prev.mode; INTRO.on = false; INTRO.silence = false;
    if (INTRO.replay) { Object.assign(P, prev.P); place(save.map, save.x, save.y, save.dir || 'down'); cine(false); $('#hud').classList.remove('hidden'); updateHUD(true); }
    else { INTRO.gift = true; place('bourg', 6, 9, 'up'); P.hide = true; CS.cam = [save.x ?? 6, save.y ?? 8]; CS.tint = ['#24324a', .3]; } // retour au village, couleurs plus froides, Ysolde plus âgée parle
    $('#fade').classList.remove('on');
  }
}
// la page d'Aldric reste dans le sac de la nouvelle partie
Object.assign(ITEMS, { page_aldric: ['Page pliée', "Une page du carnet d'Aldric. Il a dit de l'ouvrir quand tu serais grand."] });
if (typeof ITEM_ICON !== 'undefined') ITEM_ICON.page_aldric = 'page';
const _startWorldI = startWorld;
startWorld = function () {
  if (INTRO.gift && save?.bag && !save.flags?.pageAldric) { save.bag.page_aldric = 1; (save.flags ||= {}).pageAldric = 1; }
  INTRO.gift = false; CS.tint = null; CS.cam = null; P.hide = false;
  return _startWorldI();
};
// rejouer l'intro depuis les Réglages, sans rien toucher à la partie
const _openSettingsI = openSettings;
openSettings = function () {
  const r = _openSettingsI(); const b = $('#win .wbody');
  if (b?.querySelector('.rejoue') && save?.team?.length && mode === 'world' && !battleOpen() && !b.querySelector('[data-intro]')) {
    const x = Object.assign(document.createElement('button'), { className: 'btn center', type: 'button', textContent: "Revoir l'intro" }); x.dataset.intro = 1;
    x.onclick = () => { closeWin(); if (lock) return; INTRO.replay = true; script(async () => { await introScene(); INTRO.replay = false; }); };
    b.querySelector('.rejoue').append(x);
  }
  return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
#iskip{position:fixed;top:calc(9vh + 10px);right:14px;z-index:40}
#ihint{position:fixed;left:50%;bottom:calc(9vh + 14px);transform:translateX(-50%);z-index:40;opacity:0;visibility:hidden;transition:opacity .35s steps(5),visibility 0s .35s;pointer-events:none;max-width:90vw;text-align:center}
#ihint.show{opacity:1;visibility:visible;transition:opacity .35s steps(5)}
body:has(#dialog:not(.hidden)) #ihint{opacity:0;visibility:hidden}
#ihint{width:max-content}
body.imap #hud{display:block!important;opacity:1!important}
body.imap #lcol,body.imap #goal,body.imap #side,body.imap #chat,body.imap #mini .online{display:none!important}
body.imap #mini{pointer-events:auto}
body.imap #rcol{top:calc(9vh + 62px)}
#bact .btn.ituto{outline:2px solid #7fe7d2;outline-offset:2px;animation:ituto 1s steps(4) infinite}
@keyframes ituto{50%{outline-color:#7fe7d244}}
</style>`);
// le motif d'Aldric revient : ses lettres et traces dans la tour, la fausse fin, la vraie fin
const _traceSceneI = traceScene;
traceScene = async fl => { if (TRACES[fl]?.[1]?.some(l => /lettre|écriture|papier/i.test(l))) aldricMotif(1.3, .14); return _traceSceneI(fl); };
const _fakeEndingI = fakeEnding; fakeEnding = async (...a) => { aldricMotif(1.6, .16); return _fakeEndingI(...a); };
const _trueEndingI = trueEnding; trueEnding = async (...a) => { aldricMotif(1, .2); return _trueEndingI(...a); };

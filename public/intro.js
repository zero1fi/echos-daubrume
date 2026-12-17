// Échos d'Aubrume : intro jouable dans le moteur (l'étang, la lanterne, les lucioles, le départ d'Aldric, dix ans plus tard).
// Tout passe par les cartes, sprites, dialogues et la caméra du jeu. Rien n'est sauvegardé ni envoyé au réseau pendant l'intro.

const INTRO = { on: false, skip: false, replay: false, lights: [], flies: [], season: null, hint: null, gift: false, silence: false };
const INTRO_SKIP = { skip: true };

// ---------- son : motif d'Aldric (4 notes de boîte à musique) et ambiance, tout en Web Audio
const ISND = { ac: null, master: null, amb: [] };
function introAudio() {
  if (!AUD.on) return null;
  try {
    if (!ISND.ac) { ISND.ac = new AudioContext(); ISND.master = ISND.ac.createGain(); ISND.master.connect(ISND.ac.destination); }
    ISND.ac.resume?.(); ISND.master.gain.value = Math.max(.05, AUD.vm ?? 1);
    return ISND.ac;
  } catch { return null; }
}
// les 4 notes d'Aldric : à réutiliser pour ses lettres, la fausse fin et la vraie fin
function aldricMotif(slow = 1, vol = .22) {
  const A = introAudio(); if (!A) return 0;
  const notes = [69, 72, 76, 74], step = .55 * slow;
  notes.forEach((m, i) => {
    const t = A.currentTime + .05 + i * step, f = 440 * 2 ** ((m - 69) / 12);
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
const iwait = async p => { await Promise.race([p, INTRO.skipP]); if (INTRO.skip) throw INTRO_SKIP; };
const isay = t => iwait(say(t));
const isleep = ms => iwait(sleep(ms));
const iwalk = (a, pts, spd) => iwait(walk(a, pts, spd));
const ipan = (x, y, n) => iwait(pan(x, y, n));
async function ifade(fn) { await iwait(fade(fn)); }
async function untilOr(cond, ms) { const t0 = performance.now(); while (!cond() && performance.now() - t0 < ms) await isleep(80); return cond(); }
function ihint(t) {
  INTRO.hint ||= Object.assign(document.createElement('div'), { id: 'ihint' }); document.body.append(INTRO.hint);
  INTRO.hint.textContent = t || ''; INTRO.hint.classList.toggle('show', !!t);
}
const near1 = (a, x, y) => Math.abs(a.x - x) + Math.abs(a.y - y) <= 1;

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
const _pressI = press; press = function (k) { if (INTRO.on && (k === 'enter' || k.startsWith('w_'))) { if (k !== 'enter') return; k = 'a'; } return _pressI(k); };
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

// ---------- la séquence
async function introScene() {
  const prev = { mode, save, P: { ...P }, tint: CS.tint, lock }; lock = 0;
  INTRO.on = true; INTRO.skip = false; INTRO.lights = []; INTRO.flies = []; INTRO.season = null; INTRO.silence = false; INTRO.catch = null;
  INTRO.skipP = new Promise(r => INTRO.skipRes = r);
  const btn = Object.assign(document.createElement('button'), { id: 'iskip', type: 'button', className: 'btn', textContent: 'Passer' });
  btn.onclick = () => {
    btn.blur();
    if (!INTRO.replay && !btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = "Passer l'intro ? Oui"; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.sure; btn.textContent = 'Passer'; } }, 3000); return; }
    INTRO.skip = true; INTRO.skipRes(); if (msg) finishMsg();
  };
  document.body.append(btn);
  const map0 = introMap(), kidSkin = 'childactor';
  const pere = actor('Aldric', pereSkin(), 12, 11, 'left'), ysolde = actor('Ysolde', youngSkin('magician', 'ysolde_j', 'saturate(1.25) brightness(1.12)'), 6, 8, 'down');
  NPCS.intro = [pere]; ysolde.hidden = 1;
  save = { name: '', skin: kidSkin, team: [mkMon(STARTERS[0], 1)], box: [], bag: {}, flags: {}, map: 'intro', x: 7, y: 14, dir: 'left', story: {}, home: {}, dex: {} };
  mode = 'world'; $('#hud').classList.add('hidden'); cine(true); music(null);
  try {
    // 1. noir, l'eau, les lucioles, les 4 notes. L'étang au crépuscule.
    $('#fade').classList.add('on');
    place('intro', 7, 14, 'left'); music(null); lock++;
    CS.cam = [5, 13.5]; CS.tint = ['#2a1848', .42];
    INTRO.flies = Array.from({ length: 14 }, (_, i) => ({ x: 2 + Math.random() * 9, y: 11 + Math.random() * 5, t: Math.random() * 9, s: i * 2.3 }));
    introAmbience(true); await isleep(1800);
    await isleep(aldricMotif(1.15) * .6);
    $('#fade').classList.remove('on'); await isleep(2400);
    INTRO.lights.push({ who: pere, lit: false });
    await iwalk(pere, [[9, 11]], .7); pere.dir = 'left'; await isleep(600);
    // 2. l'enfant va jusqu'à Aldric
    lock--; ihint('');
    const t0 = performance.now(); let hinted = 0, came = 0;
    while (!near1(P, pere.x, pere.y) || P.moving) {
      await isleep(100);
      if (!hinted && performance.now() - t0 > 5000) { hinted = 1; ihint('Va retrouver ton père : ZQSD, flèches ou clic.'); emote(pere, 'note', 1800); }
      if (!came && performance.now() - t0 > 22000 && !P.moving) { came = 1; ihint(''); emote(pere, 'heart', 1400); P.path = findPath(pere.x, pere.y, true); } // il te fait signe et tu y vas, sans gronder
    }
    lock++; ihint(''); P.path = null;
    pere.dir = dirTo(P.x - pere.x, P.y - pere.y) || 'down'; P.dir = dirTo(pere.x - P.x, pere.y - P.y) || 'up';
    await isleep(400);
    await isay("Aldric : Tu l'as encore éteinte en courant, hein ?");
    await isay('Enfant : Elle aime pas le vent, c\'est tout.');
    emote(pere, 'note', 1200); await isleep(700);
    introBlip('click'); INTRO.lights.push({ who: P, lit: true }); INTRO.lights[0].lit = true; sfx('menu.ogg', .2); await isleep(900);
    // 3. marche côte à côte jusqu'à la maison, l'enfant tient la lanterne
    await isay('Aldric : Allez. On rentre.');
    lock--; CS.cam = null; ihint('Rentre à la maison, à droite du village.');
    const homeX = 18, homeY = 8, trail = [[P.x, P.y]]; let said = 0, flyDone = 0, idle = performance.now(), lastPos = P.x + ',' + P.y;
    INTRO.flies.forEach(f => f.goal = [homeX + (Math.random() - .5) * 3, homeY - 1 + Math.random()]);
    while (!(P.x === homeX && P.y === homeY + 1) && !(Math.abs(P.x - homeX) <= 1 && P.y === homeY)) {
      await isleep(60);
      const k = P.x + ',' + P.y; if (k !== lastPos) { lastPos = k; idle = performance.now(); trail.push([P.x, P.y]); }
      if (!pere.walking && trail.length > 2) { const [tx, ty] = trail.splice(0, trail.length - 2).pop(); pere.walking = 1; walk(pere, [[tx, ty]], 1.5).then(() => pere.walking = 0); }
      if (!said && P.x >= 11) { said = 1; lock++; await isay('Aldric : Si un jour tu te perds, suis les lucioles.'); await isay('Aldric : Elles rentrent toujours à la maison.'); lock--; }
      // 4. une luciole se pose presque dans tes mains
      if (said && !flyDone && P.x >= 13) {
        flyDone = 1; lock++; ihint('');
        const f = { x: P.x + 1.6, y: P.y - 1.8, t: 0, s: 1, big: true, goal: [P.x + .3, P.y - .9] }; INTRO.flies.push(f);
        emote(pere, '!', 900); await isay("Aldric : Regarde, celle-là. Essaie, doucement."); INTRO.catch = f; INTRO.caught = 0;
        ihint('Clique sur la luciole quand elle passe près de toi (ou Espace).');
        const ok = await untilOr(() => INTRO.caught, 12000); INTRO.catch = null; ihint('');
        f.goal = null; f.x = P.x + .1; f.y = P.y - .6; introBlip('fly');
        if (!ok) await isay("Enfant : Oh... elle s'est posée toute seule.");
        CS.cam = [P.x + .5, P.y + 3.5]; // l'enfant reste visible au-dessus du choix
        const c = await iwait(menu([{ label: 'La relâcher', value: 1, cls: 'center' }, { label: 'La garder un peu', value: 2, cls: 'center' }], { cols: 2, title: 'La luciole' }));
        if (c === 2) { emote(P, 'heart', 2600); await isleep(3000); }
        f.goal = [homeX, homeY - 2]; introBlip('fly');
        await isay("Aldric : On garde pas ce qui éclaire. On le remercie, et on le laisse partir.");
        CS.cam = null;
        lock--; ihint('');
      }
      if (performance.now() - idle > 25000 && !P.path) { idle = performance.now(); ihint(''); P.path = findPath(homeX, homeY + 1, false); } // il te prend la main
      else if (performance.now() - idle > 6000 && !INTRO.hint?.textContent && !P.path) ihint('La maison est à droite, après le chemin.');
    }
    // 5. devant la maison, Ysolde appelle depuis sa porte
    lock++; ihint(''); P.path = null; await untilOr(() => !P.moving && !pere.walking, 4000); // une seule marche à la fois pour Aldric
    if (!near1(pere, P.x, P.y)) { pere.walking = 1; await iwalk(pere, [[P.x - 1, P.y]], 1.2); pere.walking = 0; }
    pere.dir = dirTo(P.x - pere.x, P.y - pere.y) || 'right'; P.dir = dirTo(pere.x - P.x, pere.y - P.y) || 'left';
    ysolde.hidden = 0; NPCS.intro.push(ysolde); await isleep(300);
    await isay('Ysolde : Aldric ! Tu le couches, ou c\'est moi qui viens ?');
    await isay('Aldric : J\'arrive !');
    await isleep(500);
    await isay("Aldric : Tiens. Une page de mon carnet. Tu la déplieras quand tu seras grand.");
    INTRO.gift = true; emote(P, 'heart', 1500); sfx('menu.ogg', .25); await isleep(800);
    await iwait(menu([{ label: 'Tu reviens demain ?', value: 1, cls: 'center' }, { label: 'Je peux venir avec toi ?', value: 2, cls: 'center' }], { cols: 1, title: 'Dire quelque chose' }));
    emote(pere, 'dots', 700); await isleep(600);
    await isay('Aldric : Demain. Promis.');
    emote(pere, 'note', 600); await isleep(500);
    // 6. il part vers la brume, sa lanterne s'éloigne
    const pl = { who: pere, lit: true, r: 1 }; INTRO.lights[0] = pl;
    for (let y = 0; y <= 16; y++) map0.block.add('14,' + y); // l'enfant le suit de quelques pas, puis s'arrête
    lock--; ihint('');
    pere.walking = 1; const away = walk(pere, [[12, 9], [12, 3], [12, 0]], .55);
    await untilOr(() => pere.y <= 3, 30000);
    for (let i = 0; i < 40; i++) { pl.r = Math.max(0, 1 - i / 40); await isleep(60); }
    lock++; P.path = null;
    await isleep(aldricMotif(1.7, .16) * .9);
    NPCS.intro = NPCS.intro.filter(n => n !== pere); INTRO.lights = INTRO.lights.filter(l => l.who !== pere);
    INTRO.silence = true; introAmbience(false); INTRO.flies = []; await isleep(2000); away.catch(() => {});
    // 7. les saisons passent sur la maison. La lanterne de l'enfant reste à la porte.
    await ifade(() => { P.hide = true; NPCS.intro = []; INTRO.lights = [{ x: 19.3, y: 7.4, lit: true, r: .7 }]; CS.cam = [17.5, 6.5]; CS.tint = ['#1a1838', .25]; });
    for (const k of ['pluie', 'neige', 'printemps', 'ete']) {
      INTRO.season = { k, a: 0 };
      for (let i = 0; i <= 20; i++) { INTRO.season.a = i / 20; await isleep(40); }
      await isleep(1700);
      for (let i = 20; i >= 0; i--) { INTRO.season.a = i / 20; await isleep(30); }
    }
    INTRO.season = null;
    await iwait(caption('Dix ans plus tard...', 2600));
  } catch (e) { if (e !== INTRO_SKIP) console.error(e); }
  finally {
    btn.remove(); ihint(''); INTRO.catch = null; introAmbience(false);
    if (msg) finishMsg(); if (curMenu && !$('#win').classList.contains('hidden')) closeWin(); curMenu = null; $('#bact').innerHTML = '';
    lock = prev.lock; P.hide = false; INTRO.lights = []; INTRO.flies = []; INTRO.season = null; delete NPCS.intro;
    Object.assign(CS, { cam: null, tint: null, mons: [], props: [], emotes: [], glow: null });
    $('#fade').classList.add('on'); await sleep(300);
    save = prev.save; mode = prev.mode; INTRO.on = false; INTRO.silence = false;
    if (INTRO.replay) { Object.assign(P, prev.P); place(save.map, save.x, save.y, save.dir || 'down'); cine(false); $('#hud').classList.remove('hidden'); updateHUD(true); }
    else { INTRO.gift = true; place('bourg', 6, 9, 'up'); P.hide = true; CS.cam = [6, 7]; CS.tint = ['#24324a', .3]; } // retour au village, couleurs plus froides, Ysolde plus âgée parle
    $('#fade').classList.remove('on');
  }
}
// la page d'Aldric reste dans le sac de la nouvelle partie
Object.assign(ITEMS, { page_aldric: ['Page pliée', "Une page du carnet d'Aldric. Il a dit de la déplier quand tu serais grand."] });
if (typeof ITEM_ICON !== 'undefined') ITEM_ICON.page_aldric = ITEM_ICON.cloche || 'feather';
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
  if (b && save?.team?.length && mode === 'world' && !b.querySelector('[data-intro]')) {
    const x = Object.assign(document.createElement('button'), { className: 'btn center', type: 'button', textContent: "Revoir l'intro" }); x.dataset.intro = 1;
    x.onclick = () => { closeWin(); if (lock) return; INTRO.replay = true; script(async () => { await introScene(); INTRO.replay = false; }); };
    b.append(x);
  }
  return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
#iskip{position:fixed;top:calc(9vh + 10px);right:14px;z-index:40;font-size:12px;padding:6px 12px}
#ihint{position:fixed;left:50%;bottom:calc(9vh + 14px);transform:translateX(-50%);z-index:40;color:#fff3d0;font-size:13px;text-shadow:0 2px 0 #000,0 0 6px #000;opacity:0;transition:opacity .8s;pointer-events:none;max-width:90vw;text-align:center}
#ihint.show{opacity:.9}
</style>`);
// le motif d'Aldric revient : ses lettres et traces dans la tour, la fausse fin, la vraie fin
const _traceSceneI = traceScene;
traceScene = async fl => { if (TRACES[fl]?.[1]?.some(l => /lettre|écriture|papier/i.test(l))) aldricMotif(1.3, .14); return _traceSceneI(fl); };
const _fakeEndingI = fakeEnding; fakeEnding = async (...a) => { aldricMotif(1.6, .16); return _fakeEndingI(...a); };
const _trueEndingI = trueEnding; trueEnding = async (...a) => { aldricMotif(1, .2); return _trueEndingI(...a); };

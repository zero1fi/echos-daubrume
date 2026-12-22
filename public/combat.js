// Échos d'Aubrume : difficulté des combats de la tour (adaptation, plafonds, phases des gardiens, musiques, animations)
// Tout l'équilibrage est ici. Pour mesurer après un changement : sim.js
const FIGHT = {
  // [T, X] : T = coups d'un Écho moyen pour le battre, X = part des PV d'un Écho moyen que son meilleur coup enlève, avant plafond
  // gardiens : valeurs trouvées par simTune (sim.js) pour ~14 tours et ~50 % de victoires avec une équipe normale, un peu usée
  boss: { 10: [4.6, .66], 20: [5.2, 1.46], 30: [3.6, .71], 40: [3.9, .99], 50: [2.3, .98], 60: [3.4, .81], 70: [3, .51], 80: [3.3, .57], 90: [4.6, .6], 100: [2.8, .6] },
  wild: fl => fl <= 3 ? [2.4, .12] : [3.2, .13 + fl * .0004],
  guard: fl => [4.2, .17 + fl * .0004],  // gardiens de passage et de coffre
  up: [.3, .6], down: .15,               // part de ta force que l'ennemi rattrape : [ses PV, ses dégâts] si tu es au-dessus du niveau attendu, down si tu es en dessous
  cap: { wild: .3, boss: .4, gros: .65, combo: .8 }, // plafond d'un coup, en part des PV max : jamais un Écho en pleine forme en un coup
  big: { gros: 1.7, combo: 2.4 },
  take: .14, takeWeak: .19, min: .015,   // un coup sur un gardien enlève entre 1,5 % et 14 % de ses PV, 19 % dans la fissure
  every: 4,                              // un gros coup annoncé tous les 4 tours
  weak: 1.6, heal: .15, cut: .08,        // faiblesse ; soin de 15 %, annulé si tu enlèves 8 % dans le tour
  help: { turns: 3, dmg: .09, cut: .09 }, // Écho appelé : 3 coups de 9 %, il fuit si tu enlèves 9 %
};
// Écho moyen de l'étage : sert de référence pour juger ton équipe
const REFM = {};
function refMon(fl) {
  const L = lvlAt(fl), key = fl + '_' + L; if (REFM[key]) return REFM[key];
  const from = fl - (fl - 1) % 10, ids = [...new Set(THEMES.slice(from, fl + 1).flatMap(t => t.pool).map(id => evoId(id, L)))], ms = ids.map(id => mkMon(id, L));
  const av = f => ms.reduce((s, m) => s + f(m), 0) / ms.length;
  return REFM[key] = { lvl: L, hp: av(m => stat(m, 'hp')), atk: av(m => stat(m, 'atk')), def: av(m => stat(m, 'def')), pow: av(m => Math.max(...m.moves.map(k => MOVES[k][2] * (SP[m.id].types.includes(MOVES[k][1]) ? 1.5 : 1) * MOVES[k][3] / 100))) };
}
const bestHit = (a, d) => Math.max(1, ...a.moves.filter(k => MOVES[k][2]).map(k => rawHit(a, d, k) * MOVES[k][3] / 100));
// force de ton équipe : niveaux, meilleur Écho, bonus permanents, bénédictions, objets de soin, Échos encore debout
function teamPower(foe, fl) {
  const R = refMon(fl), alive = save.team.filter(m => m.hp > 0); if (!alive.length) return { atk: 1, def: 1 };
  const dRef = (2 * R.lvl / 5 + 2) * R.pow * R.atk / stat(foe, 'def') / 50 + 2, ds = alive.map(m => bestHit(m, foe));
  const fp = Math.max(...foe.moves.map(k => MOVES[k][2] * (SP[foe.id].types.includes(MOVES[k][1]) ? 1.5 : 1) * MOVES[k][3] / 100), 30);
  const rRef = (2 * foe.lvl / 5 + 2) * fp * stat(foe, 'atk') / R.def / 50 + 2, life = alive.reduce((s, m) => s + m.hp / bestHit(foe, m), 0);
  const avHp = alive.reduce((s, m) => s + stat(m, 'hp'), 0) / alive.length, bag = save.bag || {};
  let heals = 0, n = 0; for (const k of ['elixir', 'imperial', 'mega', 'super', 'potion']) for (let i = 0; i < (bag[k] || 0) && n < 8; i++, n++) heals += k === 'elixir' ? alive.length : Math.min(1, (ITEM_FX[k].heal || 0) / avHp);
  heals += Math.min(3, bag.plume || 0) * .5;
  const bless = 1 + .03 * Object.values(save.run || {}).reduce((s, v) => s + (+v || 0), 0), lf = R.hp / rRef;
  return { dRef, rRef, R, atk: (.6 * ds.reduce((a, b) => a + b, 0) / ds.length + .4 * Math.max(...ds)) / dRef * bless, def: (life + heals * life / alive.length) / (7 * lf) * bless };
}
const soft = (v, i) => clamp(v, .3, 4) ** (v > 1 ? FIGHT.up[i] : FIGHT.down);
function adapt(foe, fl, kind) {
  const p = teamPower(foe, fl); if (!p.R) return;
  const [T, X] = kind === 'boss' ? FIGHT.boss[fl] || FIGHT.boss[10] : FIGHT[kind](fl), ratio = foe.hp / stat(foe, 'hp');
  foe.bon ||= {}; if (kind === 'boss') { foe.bon.pm = PM_CAP; foe.mp = maxMp(foe); } foe.bon.hp = 0; foe.bon.hp = Math.round(T * p.dRef * soft(p.atk, 0)) - stat(foe, 'hp');
  foe.hp = Math.max(1, Math.round(stat(foe, 'hp') * ratio)); foe.kd = X * p.R.hp / p.rRef * soft(p.def, 1);
}
const _battleC = battle;
battle = async o => {
  if (o.floor && o.wild && !o.wild.kd) adapt(o.wild, o.floor, o.boss ? 'boss' : CURMOB?.gate || CURMOB?.guard ? 'guard' : 'wild');
  return _battleC(o);
};
// dégâts réels d'un coup : faiblesse, adaptation, plafonds. Toujours au moins un peu de PV en moins.
function hitDmg(d, side, type) {
  if (!B?.floor) return Math.max(1, Math.floor(d));
  if (side === 'me') {
    if (!B.boss) return Math.max(1, Math.floor(d));
    const mx = stat(B.foe, 'hp'), w = type === B.weak; if (w) d *= FIGHT.weak;
    return Math.max(1, Math.ceil(mx * FIGHT.min), Math.floor(Math.min(d, mx * (w ? FIGHT.takeWeak : FIGHT.take))));
  }
  const mx = stat(B.me, 'hp'), cap = B.big ? FIGHT.cap[B.big] : B.boss ? FIGHT.cap.boss : FIGHT.cap.wild;
  return Math.max(1, Math.floor(Math.min(d * (B.foe.kd || worldOf(B.floor).dmg) * (B.big ? FIGHT.big[B.big] : 1), cap * mx)));
}

// ---------- gardiens : gros coups annoncés, paliers à 75, 50 et 25 %
const pct = v => Math.round(v * 100) + ' %';
const _runTurnC = runTurn;
runTurn = async act => {
  if (!B?.boss) return _runTurnC(act);
  const foe = B.foe, hp0 = foe.hp; B.big = B.charged || null; B.charged = null;
  const r = await _runTurnC(act); if (!B) return r;
  B.big = null;
  if (r || B.foe !== foe || foe.hp <= 0) return r;
  return bossAfter(foe, hp0 - foe.hp);
};
async function bossAfter(foe, dealt) {
  const mx = stat(foe, 'hp'), p = foe.hp / mx, n = nm(foe);
  if (B.healing) {
    B.healing = 0;
    if (dealt >= mx * FIGHT.cut) await say(`Ton coup brise sa concentration. ${n} ne se soigne pas !`, 1500);
    else { const h = Math.min(mx - foe.hp, Math.round(mx * FIGHT.heal)); foe.hp += h; B.dh.foe = foe.hp; hitNum('foe', '+' + h, '#8ff08a'); await say(`${n} récupère ${h} PV. Il ne pourra plus le refaire.`, 1500); }
  }
  if (B.help) {
    const h = B.help;
    if (dealt >= mx * FIGHT.help.cut) { B.help = null; await say(`Ton coup fait fuir ${nm(h.m)} !`, 1000); }
    else if (B.me.hp > 0) {
      const d = Math.min(B.me.hp - 1, Math.ceil(stat(B.me, 'hp') * FIGHT.help.dmg));
      if (d > 0) { B.anim.hit = { side: 'me', t: tick, type: SP[h.m.id].types[0] }; B.me.hp -= d; hitNum('me', '-' + d); await until(() => !B || B.dh.me === B.me.hp); await say(`${nm(h.m)} aide ${n} : ${d} PV en moins.`, 900); }
      if (--h.n <= 0) { B.help = null; await say(`${nm(h.m)} repart dans la brume.`, 800); }
    }
  }
  if (p < .75 && !B.ph75) {
    B.ph75 = 1; B.st.foe.def += 1;
    const own = save.team.filter(m => m.hp > 0).flatMap(m => m.moves).filter(k => MOVES[k][2]).map(k => MOVES[k][1]).filter(t => eff(t, SP[foe.id].types) <= 1);
    B.weak = pick(own.length ? own : Object.keys(TYPES)); B.anim.stat = { side: 'foe', up: true, t: tick };
    await say(`${n} durcit sa garde : sa défense monte. Mais une fissure ${TYPES[B.weak][0]} s'ouvre, frappe-le avec ce type !`, 2000);
  } else if (p < .5 && !B.phase2) {
    B.phase2 = 1; B.st.foe.def = Math.max(0, B.st.foe.def - 1); B.charged = 'combo'; B.bigT = B.turns;
    const w = worldOf(B.floor); if (w.boss.fl === B.floor && w.boss.phase) await say(w.boss.phase, 1800);
    const pool = THEMES[B.floor]?.pool; if (pool?.length) { const m = towerMon(pick(pool), Math.max(2, foe.lvl - 4)); await loadMon(m.id); B.help = { m, n: FIGHT.help.turns }; await say(`${n} appelle ${nm(m)} à l'aide. Un coup de plus de ${pct(FIGHT.help.cut)} de ses PV le ferait fuir.`, 1700); }
    await say(`${n} prépare deux coups d'affilée : jusqu'à ${pct(FIGHT.cap.combo)} de tes PV. Soigne-toi ou change d'Écho !`, 2000);
  } else if (p < .25 && !B.ph25) {
    B.ph25 = 1; B.healing = 1;
    await say(`${n} rassemble sa brume pour se soigner. Enlève-lui ${pct(FIGHT.cut)} de ses PV ce tour-ci pour l'en empêcher !`, 2000);
  } else if (!B.charged && B.turns - (B.bigT || 0) >= FIGHT.every - 1) {
    B.charged = 'gros'; B.bigT = B.turns + 1;
    await say(`${n} prend son élan. Prochain coup : jusqu'à ${pct(FIGHT.cap.gros)} de tes PV. Soigne-toi ou change d'Écho.`, 1600);
  }
}

// ---------- dessin : dégâts chiffrés, Écho appelé, lanternes
const hitNum = (side, txt, col = '#fff') => { if (B) (B.nums ||= []).push({ side, txt, col, t: tick }); };
function battleFx(c) {
  if (B.help) { const m = B.help.m, s = 96; c.globalAlpha = .9; c.drawImage(monSheet(m.id), 0, 0, 64, 64, 640, 92 + Math.round(Math.sin(tick / 20) * 2), s, s); c.globalAlpha = 1; }
  if (B.charged && !B.hideFoe) { c.strokeStyle = B.charged === 'combo' ? '#ff5a4a' : '#ffb03a'; c.lineWidth = 4; for (let i = 0; i < 2; i++) { const k = (tick / 40 + i / 2) % 1; c.globalAlpha = k; c.beginPath(); c.ellipse(560, 130, 130 * (1 - k) + 20, 90 * (1 - k) + 14, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; }
  if (!B.nums) return;
  B.nums = B.nums.filter(n => tick - n.t < 55); c.font = '24px "Press Start 2P", monospace'; c.textAlign = 'center'; c.lineJoin = 'round';
  for (const n of B.nums) { const k = (tick - n.t) / 55, x = n.side === 'foe' ? 560 : 200, y = (n.side === 'foe' ? 70 : 150) - 34 * Math.min(1, k * 2); c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.lineWidth = 7; c.strokeStyle = '#1c1428'; c.strokeText(n.txt, x, y); c.fillStyle = n.col; c.fillText(n.txt, x, y); }
  c.globalAlpha = 1; c.textAlign = 'left';
}
// [monture, verre, cœur, éclats]
const LANT = { lanterne: ['#2a2433', '#f8c040', '#fff8d8', '#ffd75a'], grande: ['#7a2e24', '#ff8a3a', '#ffe8b0', '#ffa860'], lant_argent: ['#8f9db5', '#d8ecff', '#ffffff', '#e8f4ff'], lant_aube: ['#b8862a', '#ff9ec4', '#fff0c8', '#ffc0d8'], lant_ancienne: ['#2f5a50', '#6af0c8', '#e8fff4', '#a0ffe0'] };
function battleLantern(x, y) {
  const c = bg, a = B.anim, [fr, gl, co, sp] = LANT[B.lk] || LANT.lanterne, fly = !B.lant && a.throw ? (tick - a.throw) / 34 : 0, s = B.lk === 'lanterne' || !B.lk ? 3 : 4;
  const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a * s, b * s, w * s, h * s); };
  if (fly) for (let i = 1; i < 7; i++) { const p = fly - i * .045; if (p < 0) break; c.globalAlpha = .7 - i * .1; c.fillStyle = sp; c.fillRect(170 + 390 * p - 4, 258 - 70 * p - Math.sin(p * Math.PI) * 140 + Math.sin(i * 9) * 8, 9 - i, 9 - i); }
  const r = 26 * s / 3 + Math.sin(tick / 8) * 4, h = c.createRadialGradient(x, y - 16, 2, x, y - 16, r * 1.6); h.addColorStop(0, sp); h.addColorStop(1, '#0000'); c.globalAlpha = .6; c.fillStyle = h; c.fillRect(x - r * 2, y - 16 - r * 2, r * 4, r * 4); c.globalAlpha = 1;
  c.save(); c.translate(x, y - 6 * s); c.rotate(fly ? fly * Math.PI * 4 : a.shake && tick - a.shake < 24 ? Math.sin((tick - a.shake) / 3) * .3 : 0); c.translate(0, 6 * s);
  R(-1, -15, 2, 3, fr); R(-4, -12, 8, 2, fr); R(-5, -10, 10, 11, fr); R(-4, -9, 8, 9, B.lantDone ? '#fff6b0' : gl); R(-2, -7, 4, 4, co);
  if (B.lk === 'grande') { R(-6, -10, 1, 11, '#ffcf5a'); R(5, -10, 1, 11, '#ffcf5a'); }
  if (B.lk === 'lant_argent') { R(-5, -4, 10, 1, fr); R(-1, -9, 1, 9, fr); R(-4, -9, 1, 3, '#ffffff'); }
  if (B.lk === 'lant_aube') { R(-6, -13, 2, 2, '#ffd75a'); R(4, -13, 2, 2, '#ffd75a'); R(-1, -17, 2, 2, '#ffd75a'); }
  if (B.lk === 'lant_ancienne') { R(-3, -3, 1, 2, fr); R(2, -8, 1, 3, fr); R(-6, 0, 12, 1, fr); }
  c.restore();
  if (B.lant) for (let i = 0; i < 6; i++) { const k = (tick / 45 + i / 6) % 1, g0 = B.lantDone ? -1 : 1, d = 70 * (g0 > 0 ? 1 - k : k), w = i * 1.05 + tick / 60; c.globalAlpha = 1 - Math.abs(k - .5) * 1.6; c.fillStyle = sp; c.fillRect(x + Math.cos(w) * d, y - 18 + Math.sin(w) * d * .7, 5, 5); }
  c.globalAlpha = 1;
};

// ---------- une musique par gardien, jouée en direct (Web Audio, sans fichier)
// bpm, tonique (midi), accords par mesure (demi-tons), gamme, mélodie (degrés, . = silence), basse, onde mélodie, onde basse, batterie (k grosse caisse, s caisse claire, h charleston)
const MIN = [0, 2, 3, 5, 7, 8, 10], PHR = [0, 1, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11];
const BMUS = {
  boss10: [132, 45, [0, 0, 8, 10], MIN, '0..2..4...3.2...', 'x..x..x.x..x..x.', 'square', 'triangle', 'k..hs..hk.khs..h'],
  boss20: [100, 41, [0, 1, 0, 10], PHR, '4...3...1.0.....', 'x.....x...x.....', 'sine', 'sawtooth', 'k.....h.s.....h.'],
  boss30: [118, 48, [0, 8, 3, 7], HAR, '0.4.7.4.6.4.2.4.', 'x...x...x...x...', 'triangle', 'triangle', 'k.h.s.h.k.h.s.hh'],
  boss40: [160, 50, [0, 10, 8, 10], DOR, '0.2.4.5.7..5.4.2', 'x.x.x.x.x.x.x.x.', 'square', 'sawtooth', 'k.hks.h.k.hks.hs'],
  boss50: [88, 43, [0, 8, 5, 7], HAR, '7.......6...4...', 'x.......x.......', 'sine', 'triangle', 'k.......s.......'],
  boss60: [124, 40, [0, 6, 5, 1], PHR, '0.0.3.0.4.0.1.0.', 'xx..xx..xx..xx..', 'sawtooth', 'square', 'k.k.s...k.k.s.s.'],
  boss70: [108, 46, [0, 9, 5, 7], LYD, '4..6..8..7..4...', 'x..x..x..x..x...', 'triangle', 'sine', 'k..h..s..h..k.h.'],
  boss80: [172, 45, [0, 3, 1, 8], PHR, '0.07.06.04.03.01', 'x.xx.xx.x.xx.xx.', 'sawtooth', 'sawtooth', 'k.sk.sk.k.sk.sss'],
  boss90: [96, 38, [0, 0, 1, 1], HAR, '0...0...4..5..4.', 'x...x...x.x.x.x.', 'square', 'square', 'k...k...k...s.ss'],
  boss100: [140, 42, [0, 8, 3, 10], MIN, '4.5.7...9.7.5.4.', 'x..xx..xx..xx.x.', 'triangle', 'sawtooth', 'k..ks..hk.hks.hh'],
};
const BM = { name: '', iv: 0 };
function bossStop() { if (!BM.name) return; BM.name = ''; clearInterval(BM.iv); const g0 = BM.bus; try { g0.gain.setTargetAtTime(0, AUD.ac.currentTime, .15); } catch {} setTimeout(() => g0.disconnect(), 900); }
function bossPlay(n) {
  if (BM.name === n) return; bossStop(); if (!AUD.on || !BMUS[n]) return;
  try { const A = AUD.ac ||= new AudioContext(); if (!document.hidden) A.resume?.(); BM.name = n; BM.bus = A.createGain(); BM.bus.connect(sortie(A)); BM.step = 0; BM.at = A.currentTime + .1; BM.iv = setInterval(bossTick, 80); } catch { BM.name = ''; }
}
function bossNote(t, midi, d, v, type) {
  const A = AUD.ac, o = A.createOscillator(), f = A.createBiquadFilter(), g0 = A.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); f.type = 'lowpass'; f.frequency.value = 2400;
  g0.gain.setValueAtTime(0, t); g0.gain.linearRampToValueAtTime(v, t + .012); g0.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(f).connect(g0).connect(BM.bus); o.start(t); o.stop(t + d + .02);
}
function bossDrum(t, k) {
  const A = AUD.ac, g0 = A.createGain(); g0.connect(BM.bus);
  if (k === 'k') { const o = A.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + .16); g0.gain.setValueAtTime(.3, t); g0.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g0); o.start(t); o.stop(t + .24); return; }
  if (!BM.noise) { const b = BM.noise = A.createBuffer(1, A.sampleRate * .3, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = A.createBufferSource(), f = A.createBiquadFilter(), d = k === 's' ? .16 : .04; s.buffer = BM.noise; f.type = k === 's' ? 'bandpass' : 'highpass'; f.frequency.value = k === 's' ? 1800 : 7000;
  g0.gain.setValueAtTime(k === 's' ? .16 : .05, t); g0.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g0); s.start(t); s.stop(t + d + .02);
}
function bossTick() {
  const A = AUD.ac; if (!AUD.on) return bossStop(); if (document.hidden) return; if (A.state !== 'running') return void A.resume?.();
  const [bpm, root, prog, scale, mel, bass, lw, bw, dr] = BMUS[BM.name], hot = B?.phase2, q = 15 / (bpm * (hot ? 1.06 : 1)), deg = (d, o) => scale[d % 7] + 12 * Math.floor(d / 7) + o;
  BM.bus.gain.setTargetAtTime(.55 * AUD.vm * AUD.duck, A.currentTime, .06); if (BM.at < A.currentTime) BM.at = A.currentTime + .05;
  while (BM.at < A.currentTime + .25) {
    const s = BM.step % 16, bar = Math.floor(BM.step / 16), ch = prog[bar % prog.length], t = BM.at;
    if (bass[s] === 'x') bossNote(t, root - 12 + ch + (s % 8 === 6 ? 12 : 0), q * 1.8, .17, bw);
    if (s === 0) for (const d of [0, 2, 4]) bossNote(t, root + 12 + ch % 12 + (d === 0 ? 0 : d === 2 ? (scale[2]) : 7), q * 15, .028, 'triangle');
    const m = mel[(s + (bar % 4 === 3 ? 4 : 0)) % 16]; // la 4e mesure varie un peu
    if (m !== '.' && bar % 8 > 1) { const no = root + 24 + deg(+m + (bar % 8 > 5 ? 2 : 0), 0); bossNote(t, no, q * 2.6, lw === 'sawtooth' ? .035 : lw === 'square' ? .032 : .075, lw); if (hot) bossNote(t, no + 12, q * 1.2, .016, 'square'); }
    if (dr[s] !== '.') bossDrum(t, dr[s]); if (hot && s % 4 === 2) bossDrum(t, 'h');
    BM.step++; BM.at += q;
  }
}
const _musicC = music;
music = n => { if (BMUS[n]) { _musicC(null); AUD.name = n; return bossPlay(n); } bossStop(); return _musicC(n); };

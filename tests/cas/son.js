// Son : rien avant le premier geste, pas de pic, fondus sans doublon, muet et onglet caché immédiats, musique qui baisse, pas selon le sol, nappes, boucles comptées.
exports.limite = 75;
exports.essai = async ({ joueur, vrai, attends, infos }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  // chaque sortie passe aussi par un appareil de mesure ; chaque musique, chaque boucle et chaque contexte sont comptés
  const espion = () => {
    window.ES = { ac: [], au: [], tot: [], an: [], loops: 0 }; const act = () => navigator.userActivation.hasBeenActive;
    const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(...a) { super(...a); if (!act()) ES.tot.push('contexte'); ES.ac.push(this); } };
    const c0 = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (d instanceof AudioDestinationNode && this.context instanceof AC) { const a = this.context.createAnalyser(); a.fftSize = 2048; c0.call(this, a); ES.an.push(a); } return c0.call(this, d, ...r); };
    const s0 = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.loop && this.buffer.duration > 4) ES.loops++; return s0.apply(this, a); };
    const p0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!act()) ES.tot.push('lecture ' + this.src); if (!ES.au.includes(this)) ES.au.push(this); return p0.call(this); };
    ES.joue = () => ES.au.filter(a => !a.paused && a.loop).map(a => a.nom); ES.pic = () => { let m = 0; const b = new Float32Array(2048); for (const a of ES.an) { a.getFloatTimeDomainData(b); for (const x of b) m = Math.max(m, Math.abs(x)); } return m; };
  };
  const neuf = async partie => { const p = await joueur(null, { debug: !!partie }); await p.context().addInitScript(espion); await p.reload(); return p; };
  const geste = async () => {
    const p = await neuf(); await attends(3500); ko(!(await p.evaluate(() => ES.tot)).length, 'son avant le premier geste : ' + await p.evaluate(() => ES.tot.join()));
    // la carte d'accueil est passée, le menu joue sa musique dès le premier clic
    await p.waitForFunction(() => mode === 'title' && document.querySelector('#title [data-v]')?.offsetParent, null, { timeout: 15000 }); await p.mouse.click(5, 5); await p.waitForFunction(() => TM.iv && ISND.ac?.state === 'running' && ES.pic() > .002, null, { timeout: 8000 });
    const n = await p.evaluate(async () => { let n = 0; const s = SONS.ouvre, a = an; an = (...x) => { n++; return a(...x); }; for (let i = 0; i < 20; i++) { sonT('va'); await sleep(15); } an = a; return n; }); ko(n >= 2 && n <= 5, 'survol rapide : ' + n + ' sons');
  };
  const jeu = async () => {
    const p = await neuf(1); await p.waitForFunction(() => mode === 'title' && window.__aubrumeDebug, null, { timeout: 15000 }); await p.mouse.click(5, 5); await p.evaluate(() => __aubrumeDebug.partie({ niveau: 20, best: 34 })); await p.waitForFunction(() => { if (msg) finishMsg(); return paLibre() && AUD.cur?.f === 1; }, null, { timeout: 12000 });
    // fondu : l'ancienne descend, la nouvelle monte, jamais trois à la fois, puis une seule
    const z = await p.evaluate(async () => {
      AUD.cur.currentTime = 40; await sleep(300); const v0 = AUD.cur.volume, o = []; let max = 0; place('maison', 5, 8, 'up'); const vieux = [...MUS.vieux][0]; for (let i = 0; i < 6; i++) { await sleep(100); o.push([+vieux.volume.toFixed(3), +AUD.cur.volume.toFixed(3)]); }
      for (const [m, x, y] of [['bourg', 18, 8], ['maison', 5, 8], ['route', 10, 10], ['maison', 5, 8], ['bourg', 18, 8], ['nuit', 10, 10], ['bourg', 18, 8], ['maison', 5, 8], ['bourg', 18, 8]]) { place(m, x, y, 'down'); await sleep(70); max = Math.max(max, ES.joue().length); }
      await sleep(1500); return { v0, o, max, joue: ES.joue(), vieux: MUS.vieux.size, nom: AUD.name, t: AUD.cur.currentTime, pos: Object.keys(MUS.pos) }; });
    infos.push('zones ' + JSON.stringify(z)); ko(z.o.every(([a], i) => !i || a <= z.o[i - 1][0]) && z.o[2][0] > 0 && z.o[5][1] > z.o[0][1], 'pas de fondu'); ko(z.joue.join() === 'village' && !z.vieux && z.max <= 5, 'musiques en double ' + z.joue + ' max ' + z.max); ko(z.t > 40, 'la musique du village repart du début ' + z.t);
    // la musique baisse quand on parle et en pause, pas dans les Réglages, puis remonte
    const b = await p.evaluate(async () => { const o = {}; const s = say('Ysolde : Il va pleuvoir.'); await sleep(1200); o.parle = AUD.duck; finishMsg(); await s; const s2 = say('Un panneau.'); await sleep(2600); o.panneau = AUD.duck; finishMsg(); await s2; paOuvre(); await sleep(1200); o.pause = AUD.duck; openSettings(); await sleep(3000); o.regl = AUD.duck; closeWin(); await sleep(900); paFerme(); await sleep(3000); o.fin = AUD.duck; return o; });
    infos.push('baisse ' + JSON.stringify(b)); ko(b.parle < .7 && b.panneau > .9 && b.pause < .5 && b.regl > .9 && b.fin > .95, 'baisse de la musique');
    // curseurs à 0, 50, 100
    const c = await p.evaluate(async () => { const o = []; for (const v of [0, 50, 100]) { SET.vm = SET.vs = SET.vi = SET.va = v; applySettings(); await sleep(120); const n = ES.au.length; sfx('kick.ogg', .5); o.push([v, +AUD.cur.volume.toFixed(2), ES.au.length - n]); await sleep(80); } SET.vm = SET.vs = SET.vi = SET.va = 80; applySettings(); return o; }); infos.push('curseurs ' + JSON.stringify(c)); ko(c.every(([v, x, n]) => Math.abs(x - .0032 * v) < .015 && n === (v ? 1 : 0)), 'curseurs ' + JSON.stringify(c));
    // muet pendant un gros son : silence tout de suite ; puis retour
    const m = await p.evaluate(async () => { SND.tonnerre(); sfx('temple_bell.mp3', .5); await sleep(500); const av = ES.pic(); toggleSound(); await sleep(110); const ap = ES.pic(), joue = ES.au.filter(a => !a.paused).length; await sleep(300); toggleSound(); await sleep(300); return { av, ap, joue, re: ES.joue() }; });
    infos.push('muet ' + JSON.stringify(m)); ko(m.av > .01 && m.ap < .001 && !m.joue && m.re.join() === 'village', 'muet');
    // onglet caché puis revu
    const h = await p.evaluate(async () => { const cache = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }; await sleep(300); const cur = AUD.cur; cache(true); await sleep(250); const t = cur.currentTime, o = { joue: ES.au.filter(a => !a.paused).length, ac: ES.ac.map(a => a.state).join(), n: ES.au.length }; sfx('ding.wav'); amb('cloche'); son('quete'); await sleep(300); o.bouge = cur.currentTime - t; o.n = ES.au.length - o.n; o.ac2 = ES.ac.map(a => a.state).join(); cache(false); await sleep(400); o.re = ES.joue(); o.meme = AUD.cur === cur && cur.currentTime > t; o.ac3 = AUD.ac.state; return o; });
    infos.push('caché ' + JSON.stringify(h)); ko(!h.joue && !h.bouge && !h.n && !/running/.test(h.ac + h.ac2) && h.re.join() === 'village' && h.meme && h.ac3 === 'running', 'onglet caché');
    // pas et nappes
    const s = await p.evaluate(async () => { const D = __aubrumeDebug, o = {}, sol = async (m, x, y) => { place(m, x, y, 'down'); await sleep(700); return solIci(); }; o.maison = await sol('maison', 5, 8); o.sec = NAP.v.eau || 0; o.bourg = await sol('bourg', 9, 24); await sleep(400); o.eau = NAP.v.eau; o.vent = NAP.v.vent; o.ondee = await sol('v_ondee', ...MAPS.v_ondee.porte || [40, 40]); await sleep(400); o.pluie = [ATMO.rain, NAP.v.pluie]; await sol('maison', 5, 8); await sleep(300); o.fin = Object.values(NAP.v); pasN = 1; delete SONT.sol; const n = nz; let k = 0; nz = (...a) => { k++; return n(...a); }; for (let i = 0; i < 6; i++) pasSon(); nz = n; o.foulees = k; o.loops = ES.loops; return o; });
    infos.push('sols ' + JSON.stringify(s)); ko(s.maison === 'bois' && s.bourg !== 'bois' && s.foulees === 3, 'pas'); ko(!s.sec && s.eau > 0 && s.vent > 0 && s.fin.every(v => !v) && s.loops === 1, 'nappes');
    // gardien : sa musique s'arrête avec le combat, et le souffle des nappes n'est jamais relancé
    const g = await p.evaluate(async () => { music('boss10'); await sleep(900); const o = { boss: BM.name, pic: ES.pic(), joue: ES.joue().length }; music('village'); await sleep(1300); o.apres = BM.name; o.joue2 = ES.joue().join(); music('angoisse'); await sleep(600); o.drone = !!AMBI.drone; music('village'); await sleep(300); o.drone2 = !!AMBI.drone; o.loops = ES.loops; return o; }); infos.push('gardien ' + JSON.stringify(g)); ko(g.boss === 'boss10' && g.pic > .005 && !g.apres && g.joue2 === 'village' && g.drone && !g.drone2 && g.loops === 1, 'boucles de gardien');
    // muet gardé après rechargement
    await p.evaluate(() => toggleSound()); await p.reload(); await p.waitForFunction(() => mode === 'title'); await p.mouse.click(5, 5); await attends(900); ko(await p.evaluate(() => !AUD.on && !ES.pic() && !ES.au.length), 'muet perdu au rechargement');
  };
  // chaque son fabriqué, rendu seul puis dix à la fois, à travers le limiteur
  const niveaux = async () => {
    const p = await joueur({}); const r = await p.evaluate(async () => {
      const vrai = AUD.ac, out = AMBI.out, nb = AMBI.nb, o = {}, V = { vs: AUD.vs, va: AUD.va, vi: AUD.vi }; Object.assign(AUD, { vs: 1, va: 1, vi: 1 });
      const rend = async f => { const ac = new OfflineAudioContext(1, 44100 * 3, 44100); AUD.ac = ac; AMBI.out = null; f(); const pr = ac.startRendering(); AUD.ac = vrai; AMBI.out = out; AMBI.nb = nb; const d = (await pr).getChannelData(0); let pk = 0, best = 0; for (let i = 0; i < d.length; i += 2205) { let s = 0; for (let j = i; j < Math.min(d.length, i + 2205); j++) { s += d[j] ** 2; pk = Math.max(pk, Math.abs(d[j])); } best = Math.max(best, Math.sqrt(s / 2205)); } return [+pk.toFixed(3), +best.toFixed(3)]; };
      for (const k in SONS) o[k] = await rend(SONS[k]); for (const k in SND) o['a.' + k] = await rend(() => SND[k]()); for (const k in PASSOL) o['pas.' + k] = await rend(() => { const [f, d, v, q, f2] = PASSOL[k]; nz(f, 0, d, v, q, f2); });
      for (const [k, v] of [['pluie', .05], ['toit', .03], ['vent', .045], ['grotte', .09], ['eau', .055]]) o['n.' + k] = await rend(() => { ambAc(); const g = NAP.g, a = NAP.ac, w = NAP.v; napPose(AUD.ac); NAP.g[k].gain.value = v; Object.assign(NAP, { g, ac: a, v: w }); });
      o.gain = await rend(() => { const ac = AUD.ac, x = ac.createOscillator(), g = ac.createGain(); g.gain.value = .05; x.connect(g).connect(sortie(ac)); x.start(); });
      o.tout = await rend(() => { for (let i = 0; i < 4; i++) for (const k in SONS) SONS[k](); SND.tonnerre(); SND.cloche(); }); Object.assign(AUD, V); return o; });
    infos.push('niveaux [pic, fort] ' + JSON.stringify(r).replace(/"/g, '')); for (const [k, [pk, f]] of Object.entries(r)) { ko(pk < .75, k + ' trop fort ' + pk); ko(f > .0009, k + ' inaudible ' + f); }
  };
  const l = await Promise.allSettled([geste(), jeu(), niveaux()]); for (const x of l) if (x.status === 'rejected') maux.push(String(x.reason.message).split('\n').slice(0, 3).join(' '));
  vrai(!maux.length, maux.join('\n     '));
};

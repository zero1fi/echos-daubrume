// Échos d'Aubrume : outils de debug. Chargé seulement en local avec ?debug dans l'adresse (voir index.html).
// La partie de debug a sa propre sauvegarde (echos_save_debug) : la vraie partie n'est jamais touchée.
// Tout passe par window.__aubrumeDebug. Chaque fonction longue a une limite de temps et rend la main.
(() => {
  if (!DEV) return;
  const logs = [], note = (k, t) => { logs.push({ k, t: String(t).slice(0, 600), tick }); if (logs.length > 200) logs.shift(); };
  addEventListener('error', e => note('erreur', e.message ? `${e.message} ${e.filename}:${e.lineno}` : 'ressource ' + (e.target?.src || e.target?.href)), true);
  addEventListener('unhandledrejection', e => note('rejet', e.reason?.stack || e.reason));
  for (const k of ['error', 'warn']) { const f = console[k]; console[k] = (...a) => { note(k, a.map(x => x?.stack || x).join(' ')); f.apply(console, a); }; }
  const attends = ms => new Promise(r => setTimeout(r, ms));
  // graine fixe : tous les tirages deviennent identiques d'un essai à l'autre
  const hasard = Math.random; let graine = null;
  const D = window.__aubrumeDebug = {
    logs, attends,
    erreurs: () => logs.filter(l => l.k !== 'warn'),
    graine(n) { graine = n; Math.random = n == null ? hasard : (() => { let s = n >>> 0; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(); return graine; },
    // partie toute prête : D.partie({ niveau, best, map, x, y, equipe, deuil })
    partie({ nom = 'Debug', peau = 'heroine_red', niveau = 20, best = 20, map = 'bourg', x = 11, y = 8, equipe = ['brasilard', 'ondoral', 'ronceroi', 'rocalpin', 'nocturne', 'rafaleau'], deuil = best >= 50, histoire = {} } = {}) {
      if (mode === 'title') { curMenu = null; $('#title').classList.add('hidden'); } D.fermer(); const story = {}; for (let p = 10; p <= best; p += 10) story['pal' + p] = 1; if (deuil) story.fake50 = 1; const scenesVues = deuil;
      save = { name: nom, skin: peau, starter: 'braisille', team: equipe.map(id => mkMon(id, niveau)), box: [], bag: { potion: 9, super: 9, mega: 5, plume: 5, lanterne: 20, grande: 5, ether: 5, eclat: 2 }, coins: 5000, flags: { lina: 1, vasco: 1, doorTip: 1 }, best, ckpt: Math.floor(best / 10) * 10, story: { ...story, ...histoire }, home: {}, dex: {}, run: {}, heal: { map: 'bourg', x: 6, y: 8 }, map, x, y, dir: 'down' };
      vs(); CAFE.seen = 1; if (scenesVues) hapSet('pleurs'); startWorld(); return D.etat();
    },
    lieu(id, x, y, dir = 'down') { D.fermer(); const m = MAPS[id]; if (!m) throw new Error('carte inconnue : ' + id); if (x == null) [x, y] = m.start || (m.vu ? vPres(m, m.w >> 1, m.h >> 1) : D.libre(m)); place(id, x, y, dir); return D.etat(); },
    libre(m) { for (let r = 0; r < 60; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = (m.w >> 1) + i, y = (m.h >> 1) + j; if (Math.max(Math.abs(i), Math.abs(j)) === r && WALK.includes(m.rows[y]?.[x] || 'T') && !m.block.has(x + ',' + y)) return [x, y]; } return [1, 1]; },
    // étage sans passer par le portail ni les scènes d'arrivée ; scenes = true les joue
    etage(fl, seed = 1000 + fl, scenes = false) { D.fermer(); if (scenes) return script(() => goFloor(fl)); save.run ||= {}; save.snap ||= JSON.stringify({ team: save.team, box: save.box, bag: save.bag, coins: save.coins || 0 }); save.dun = { fl, seed, gone: [] }; buildFloor(); place('donjon', DG.start[0], DG.start[1], 'down'); return D.etat(); },
    niveau(n) { save.team = save.team.map(m => { const q = mkMon(m.id, n); return q; }); updateHUD(true); return save.team.map(m => m.id + ' ' + m.lvl); },
    donner(objets) { for (const [k, n] of Object.entries(objets)) if (k === 'pieces') save.coins += n; else save.bag[k] = (save.bag[k] || 0) + n; updateHUD(true); return save.bag; },
    soigner() { healAll(); updateHUD(true); },
    // ferme ce qui est ouvert : message, menu, fenêtre
    fermer() { if (msg) finishMsg(); if (infoOpen() || !$('#win').classList.contains('hidden')) closeWin(); if (B || battleOpen()) closeBattle(); P.path = P.goal = null; },
    // passe les dialogues ; choix(liste de menu) rend la valeur à prendre, ou undefined pour laisser le menu ouvert
    async passer(ms = 8000, choix = () => undefined) {
      const t0 = performance.now(), vus = [];
      while (performance.now() - t0 < ms) {
        if (msg) { const t = msg.text || $('#dialog')?.textContent || ''; if (vus.at(-1) !== t) vus.push(t); finishMsg(); await attends(30); continue; }
        if (curMenu) { if (document.querySelector('#win .arming, #bact.arming')) { await attends(40); continue; } const b = [...document.querySelectorAll('#win .btn, #bact .btn')].filter(b => !b.disabled && b.offsetParent), i = choix(b.map(b => b.innerText.replace(/\n+/g, ' ')), b); if (i == null) break; (typeof i === 'number' ? b[i] : b.find(x => x.innerText.includes(i)))?.click(); await attends(60); continue; }
        if (!lock && mode === 'world' && !P.moving) { await attends(120); if (!lock && !msg && !curMenu) break; continue; }
        await attends(50);
      }
      return { textes: vus, ...D.etat() };
    },
    // lance un vrai combat contre un Écho de l'étage : genre = sauvage, passage, coffre, boss. Ne l'attend pas.
    combat(genre = 'sauvage') {
      const ok = { sauvage: o => !o.gate && !o.guard && !o.boss && !o.tame && !o.ghost && !o.amb && !o.sad, passage: o => o.gate, coffre: o => o.guard, boss: o => o.boss }[genre], o = DG?.mobs.find(ok);
      if (!o) return null; D.cible = o; script(() => mobFight(o)); return { id: o.id, sp: o.sp, lvl: o.lvl, x: o.x, y: o.y };
    },
    marcher(x, y, ms = 8000) { P.path = findPath(x, y, !walkable(x, y)); const t0 = performance.now(); return new Promise(r => { const f = () => (!P.moving && !P.path?.length) || performance.now() - t0 > ms ? r([P.x, P.y]) : setTimeout(f, 40); setTimeout(f, 60); }); },
    // cases atteignables à pied avec les vraies collisions ; sans = Échos retirés ('passage' pour les gardiens)
    atteint(sans) { const garde = DG?.mobs; if (sans === 'passage') DG.mobs = garde.filter(o => !o.gate); try { const vu = new Set([P.x + ',' + P.y]), q = [[P.x, P.y]]; for (const [x, y] of q) for (const [a, b] of Object.values(DIRS)) { const k = (x + a) + ',' + (y + b); if (!vu.has(k) && walkable(x + a, y + b)) { vu.add(k); q.push([x + a, y + b]); } } return vu; } finally { if (garde) DG.mobs = garde; } },
    etat() {
      return { mode, lock, map: save?.map, pos: [P.x, P.y], etage: save?.map === 'donjon' ? DG?.fl : null, record: save?.best, msg: msg ? (msg.text || $('#dialog')?.textContent) : null, menu: !!curMenu, intro: INTRO.on,
        equipe: save?.team?.map(m => `${m.id} ${m.lvl} ${m.hp}/${stat(m, 'hp')}`), combat: B ? { moi: B.me?.id, pv: B.me?.hp, lui: B.foe?.id, pvLui: B.foe?.hp, tour: B.turns || 0, boss: !!B.boss } : null, quete: save?.story, pluie: ATMO.rain && ATMO.B ? ATMO.rain : 0, erreurs: D.erreurs().length };
    },
    // position à l'écran (pixels CSS) d'une case ou d'un Écho, pour cliquer dessus pour de vrai
    ecran(x, y) { const r = cv.getBoundingClientRect(), k = r.width / cv.width; return [r.left + ((x * 16 + 8) * Z - cam.x) * k, r.top + ((y * 16 + 8) * Z - cam.y) * k]; },
  };
  console.info('Debug Aubrume : window.__aubrumeDebug, partie séparée.');
})();

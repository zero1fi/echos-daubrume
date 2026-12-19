// Intro complète, création du personnage, premier pas au village. Relève la position d'Aldric et de l'enfant 60 fois par seconde :
// jamais plus de 4 pixels d'un coup, jamais de saut de case. écran lent ou 144 Hz : même vitesse (horloge du jeu).
exports.limite = 150;
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const p = await joueur(null);
  await p.evaluate(() => { localStorage.removeItem(SAVE_KEY); window.TXT_SPD = 40; window.__sauts = []; window.__max = {}; const av = new Map(); let tk = tick;
    setInterval(() => { if (!INTRO.on) { av.clear(); return; } const dt = Math.max(1, tick - tk); tk = tick; const l = [...(NPCS.intro || []).filter(n => !n.hidden).map(n => [n.name, n.px, n.py]), ...(P.hide ? [] : [['Enfant', P.x * 16 + (P.tx - P.x) * P.prog, P.y * 16 + (P.ty - P.y) * P.prog]])];
      for (const [n, x, y] of l) { const a = av.get(n); if (a) { const d = Math.hypot(x - a[0], y - a[1]) / dt; __max[n] = Math.max(__max[n] || 0, +d.toFixed(2)); if (d > 3.2) __sauts.push(`${n} ${a.map(Math.round)} vers ${[x, y].map(Math.round)}`); } av.set(n, [x, y]); } }, 8); });
  await p.locator('#title [data-v=new]').click(); const t0 = Date.now(); let nom = 0, ph = 0, der = '';
  while (Date.now() - t0 < 140000) {
    const s = await p.evaluate(() => { const D = __aubrumeDebug; if (msg && document.querySelector('#ihint.show')?.textContent.includes('Repère le coffre')) window.__fantome = 1; if (msg) { finishMsg(); return 'msg'; }
      if (INTRO.catch) INTRO.caught = 1; if (document.querySelector('.form input')) return 'nom'; if (curMenu) { if (document.querySelector('.arming')) return ''; const b = [...document.querySelectorAll('#win .btn, #bact .btn')].filter(b => !b.disabled && b.offsetParent); (b.find(x => x.classList.contains('ituto')) || b[0])?.click(); return 'menu'; }
      if (infoOpen() && INTRO.on) { closeWin(); return 'carte'; }
      if (INTRO.on && !lock && !P.moving && !P.path?.length) { const g = INTRO.marks.find(m => m.goal), pe = NPCS.intro?.[0]; const c = g ? [g.x, g.y] : pe && !INTRO.suit ? [pe.x, pe.y] : null; if (c) P.path = findPath(...c, true); if (g?.k === 'door') P.path = findPath(18, 8); }
      return !INTRO.on && mode === 'world' && save?.team?.length && !lock ? 'fini' : (INTRO.on ? 'intro' : ''); });
    if (s === 'nom' && !nom) { nom = 1; await p.locator('.form input').fill('Essai'); await p.locator('.form .gold').click(); }
    if (s === 'fini') { await attends(300); if (await p.evaluate(() => !lock && !msg)) break; } if (!ph && s === 'intro' && Date.now() - t0 > 15000) { ph = 1; await photo(p, 'dbg-intro'); } await attends(40);
  }
  const r = await p.evaluate(() => ({ s: __sauts, m: __max, e: __aubrumeDebug.etat() })); await photo(p, 'dbg-depart'); infos.push(`intro et création en ${Math.round((Date.now() - t0) / 1000)} s, vitesse max ${JSON.stringify(r.m)} px par pas`, ...r.s.slice(0, 5));
  vrai(nom, 'écran du nom jamais atteint'); vrai(!await p.evaluate(() => window.__fantome), 'la consigne de la carte reste sous le dialogue du père'); vrai(!r.s.length, r.s.length + ' saut(s) de position'); vrai(r.e.mode === 'world' && r.e.map === 'bourg' && !r.e.lock, 'pas rendu la main au village : ' + JSON.stringify(r.e).slice(0, 300));
};

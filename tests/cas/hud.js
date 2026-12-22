// HUD en jeu et fenêtres : chaque fenêtre s'ouvre seule, rien n'est coupé, Échap, le bouton et un clic à côté la ferment.
// Zoom du navigateur 100, 125 et 150 %, fenêtre réduite, taille du texte Petit, Moyen et Gros, combat et gardien.
exports.limite = 75;
const FEN = exports.FEN = { sac: 'openBag()', equipe: 'openTeam()', reserve: 'openReserve()', quetes: 'openQuests()', classement: 'openRank()', guide: 'typeGuide()', benedictions: 'openBless()', carte: 'openBigMap()', guilde: 'openGuilde()', reglages: "regOnglet('jeu')", 'reglages-son': "regOnglet('audio')", 'reglages-ecran': "regOnglet('video')", 'reglages-touches': "regOnglet('touches')", credits: "openInfo('credits')" };
const MENU = { portail: `void menu([{ html: "<span>Monter à l'étage 8<small>Champs de Cendre</small></span>", value: 'go', cls: 'c-red center' }, { label: 'Utiliser un objet', value: 'o', cls: 'center' }, { label: 'Rester ici', value: 0, cls: 'center' }], { title: 'Portail, étage 7', cancel: true })` };
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const ZOOMS = [[1366, 768, '100'], [1093, 614, '125'], [911, 512, '150'], [1024, 600, 'reduit']], maux = [];
  const taille = (p, t) => p.evaluate(t => { SET.txt = t; applySettings(); }, t);
  const deborde = (p, q) => p.evaluate(q => {
    const o = [], vu = e => { const b = e.getBoundingClientRect(); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden'; };
    for (const e of document.querySelectorAll(q)) if (vu(e)) { const b = e.getBoundingClientRect(), n = (e.id || e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 18); if (b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1) o.push('sort ' + n); }
    for (const z of document.querySelectorAll('#win:not(.hidden) .wbody, #lcol, #rcol, #chat, #dialog, #bact, #bmsg')) { if (!vu(z)) continue; const Z = z.getBoundingClientRect(); for (const e of z.querySelectorAll('button, span, small, b, p, h3, h4')) { if (!vu(e) || e.closest('.log') || e.matches('#bact .back, #bact .back *')) continue; /* Retour : posé sous le message */ const b = e.getBoundingClientRect(); if (b.right > Z.right + 3 || b.left < Z.left - 3) o.push('dépasse ' + (e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 18)); else if (e.clientWidth && e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflowX !== 'visible') o.push('coupé ' + (e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 18)); } }
    return [...new Set(o)].slice(0, 4);
  }, q);
  const fenetres = async (noms, tailles) => {
    const p = await joueur({ niveau: 40, best: 47 }); await p.evaluate(async () => { await __aubrumeDebug.attends(500); await __aubrumeDebug.passer(2500); save.team[1].hp = 0; save.box = ['ondelin', 'braisille', 'nocturne'].map(i => mkMon(i, 12)); updateHUD(true); await __aubrumeDebug.attends(900); await __aubrumeDebug.passer(1500); });
    await p.evaluate(() => { save.run = Object.fromEntries(Object.keys(PERKS).slice(0, 3).map(k => [k, 2])); updateHUD(true); });
    for (const n of noms) {
      const code = FEN[n] || MENU[n], ferme = () => p.evaluate(() => document.querySelector('#win').classList.contains('hidden'));
      const ouvre = async () => { await p.evaluate(c => { (0, eval)(c); }, code); await p.waitForFunction(() => !document.querySelector('#win').classList.contains('hidden')); await attends(500); };
      for (const [i, [w, h, z]] of ZOOMS.entries()) for (const t of tailles) {
        await p.setViewportSize({ width: w, height: h }); await taille(p, t); await ouvre(); const d = await deborde(p, '#win .panel'); if (d.length) maux.push(`${n} ${z} texte ${t} : ${d.join(' ; ')}`); if (!i || z === '150') await photo(p, `hud-${n}-${z}-${t}`);
        if (!i) { const e = await p.evaluate(() => { const x = document.querySelector('#hud'), w = document.querySelector('#win .wbody'); return { o: +getComputedStyle(x).opacity, n: [...document.querySelectorAll('body > [role=dialog]')].length }; }); if (e.o > .5) maux.push(n + ' : HUD pas estompé ' + e.o); }
        if (i % 3 === 0) await p.keyboard.press('Escape'); else if (i % 3 === 1) await p.click('#win .x'); else await p.mouse.click(4, h - 4); await attends(120);
        if (!await ferme()) { maux.push(`${n} : ne se ferme pas par ${['Échap', 'le bouton', 'un clic à côté'][i % 3]}`); await p.evaluate(() => { curMenu?.key('b'); closeWin(); }); }
        await p.evaluate(() => { curMenu = null; closeWin(); });
      }
    }
  };
  const HUD = '#lcol, #rcol, #goal, #side, #chat, #emobar, #gains, #lcol .mon, #side .btn, #battle .bframe, #battle .plate, #bact .btn, #dialog';
  // rien du HUD n'en recouvre un autre morceau
  const croise = p => p.evaluate(() => { const l = ['#lcol', '#rcol', '#chat', '#emobar', '#side'].map(q => [q, document.querySelector(q)?.getBoundingClientRect()]).filter(x => x[1]?.width), o = []; l.forEach(([a, x], i) => l.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right - 2 && y.left < x.right - 2 && x.top < y.bottom - 2 && y.top < x.bottom - 2) o.push(a + ' sur ' + b); })); return o; });
  const jeu = async tailles => {
    const p = await joueur({ niveau: 40, best: 47 }); await p.evaluate(async () => { await __aubrumeDebug.attends(500); await __aubrumeDebug.passer(2500); save.team[1].hp = 0; save.team[2].hp = 3; updateHUD(true); await __aubrumeDebug.attends(900); await __aubrumeDebug.passer(1500); document.querySelector('#chat.min .ctog')?.click(); });
    for (const lieu of ['village', 'tour']) {
      if (lieu === 'tour') await p.evaluate(async () => { __aubrumeDebug.etage(12); await __aubrumeDebug.attends(2800); await __aubrumeDebug.passer(1500); });
      for (const [w, h, z] of ZOOMS) for (const t of tailles) { await p.setViewportSize({ width: w, height: h }); await taille(p, t); await attends(250); const d = [...await deborde(p, HUD), ...await croise(p)]; if (d.length) maux.push(`${lieu} ${z} texte ${t} : ${d.join(' ; ')}`); if (z !== '125') await photo(p, `hud-${lieu}-${z}-${t}`); }
    }
  };
  const combat = async (genre, tailles) => {
    const p = await joueur({ niveau: 40, best: 47 }); await p.evaluate(async () => { await __aubrumeDebug.attends(500); await __aubrumeDebug.passer(2000); }); await p.evaluate(g => { if (g === 'boss') save.ckpt = 0; __aubrumeDebug.etage(g === 'boss' ? 10 : 12); void __aubrumeDebug.combat(g); }, genre);
    const pret = () => p.waitForFunction(() => { if (msg) { finishMsg(); return false; } const w = [...document.querySelectorAll('#win:not(.hidden) .btn')].find(b => /^(Combattre|Affronter)/.test(b.textContent.trim())); if (w) { w.click(); return false; } return curMenu && document.querySelector('#bact .btn') && !document.querySelector('#bact.arming'); }, null, { timeout: 20000, polling: 60 }); await pret();
    await p.evaluate(() => { B.st.me.atk = 2; B.st.foe.def = -1; });
    for (const [w, h, z] of ZOOMS) for (const t of tailles) { await p.setViewportSize({ width: w, height: h }); await taille(p, t); await attends(250); const d = await deborde(p, HUD); if (d.length) maux.push(`${genre} ${z} texte ${t} : ${d.join(' ; ')}`); if (z !== '125') await photo(p, `hud-${genre}-${z}-${t}`); }
    await p.keyboard.press('Enter'); await pret(); for (const t of tailles) { await taille(p, t); await attends(150); const d = await deborde(p, HUD); if (d.length) maux.push(`${genre} attaques texte ${t} : ${d.join(' ; ')}`); await photo(p, `hud-${genre}-attaques-${t}`); }
  };
  // l'aide « K.O. » attend que la fenêtre soit fermée ; un menu à croix se ferme d'un clic à côté ; un bouton de fenêtre répond à Entrée
  const regles = async () => {
    const p = await joueur({ niveau: 40, best: 47 }); await p.evaluate(async () => { await __aubrumeDebug.attends(500); await __aubrumeDebug.passer(2000); openTeam(); save.team[1].hp = 0; updateHUD(true); }); await attends(1500); if (await p.evaluate(() => !!msg)) maux.push('texte par-dessus une fenêtre');
    await p.evaluate(() => { closeWin(); regOnglet('video'); document.querySelector('[data-txt=gros]').focus(); }); await p.keyboard.press('Enter'); await attends(100); if (await p.evaluate(() => SET.txt) !== 'gros') maux.push('Entrée ne répond pas dans les Réglages'); await p.keyboard.press('Escape');
    const z = await p.evaluate(() => +getComputedStyle(document.documentElement).getPropertyValue('--zt')); if (!(z > 1.2)) maux.push('taille Gros sans effet ' + z); await p.reload(); await p.waitForFunction(() => mode === 'title'); if (await p.evaluate(() => SET.txt) !== 'gros') maux.push('taille oubliée');
  };
  const N = Object.keys(FEN), T = (process.env.TXT || 'petit').split(','), G = process.env.GROUPE;
  const l = { a: () => fenetres(N.slice(0, 6), T), b: () => fenetres(N.slice(6, 9), T), d: () => fenetres([...N.slice(9), 'portail'], T), c: () => Promise.all([regles(), jeu(T), combat('sauvage', T), combat('boss', T)]) };
  const r = await Promise.allSettled((G ? G.split(',') : ['a', 'b', 'c', 'd']).map(k => l[k]())); for (const x of r) if (x.status === 'rejected') maux.push(String(x.reason.message).split('\n')[0]);
  vrai(!maux.length, maux.length + ' problème(s)\n     ' + maux.join('\n     '));
};

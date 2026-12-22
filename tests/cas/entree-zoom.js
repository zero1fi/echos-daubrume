// Soixante premières secondes : zoom du navigateur 100, 125 et 150 %, fenêtre qui change de taille, clavier seul,
// mouvement réduit, demande avant de passer l'intro, consigne qui ne traîne pas.
exports.limite = 75;
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const partie = JSON.stringify({ name: 'WWWWWWWWWWWW', skin: 'heroine', starter: 'ondelin', team: [{ id: 'ondelin', lvl: 34, xp: 0, hp: 40, moves: ['charge'] }], box: [], bag: { potion: 3 }, coins: 9, map: 'bourg', x: 6, y: 8, flags: {}, best: 47, story: {}, home: {}, dex: {} });
  const menu = p => p.waitForFunction(() => document.querySelector('#title [data-v=new]')?.offsetParent && document.querySelector('#entree').className === 'fini', null, { timeout: 25000 });
  const sel = p => p.evaluate(() => document.querySelector('#title .btn.sel').dataset.v);
  // ce qui sort de l'écran, ce qui est coupé, ce qui se recouvre
  const deborde = (p, quoi) => p.evaluate(q => {
    const o = [], l = [...document.querySelectorAll(q)].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').map(e => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width && b.height);
    for (const [e, b] of l) { const n = e.id || e.className || e.textContent.slice(0, 20); if (b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1) o.push('sort ' + n); if (!e.matches('.tbody') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth) // le choix en cours glisse de 8 px dans .tbody
        o.push('coupé ' + n); }
    for (const [a, x] of l) for (const [b, y] of l) if (a !== b && !a.contains(b) && !b.contains(a) && a.compareDocumentPosition(b) & 4 && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) o.push(`${a.id || a.className} sur ${b.id || b.className}`);
    return o;
  }, quoi);
  const TITRE = '#title > :is(.tbody, .credit, #tbas, #tlang), #title .btn, #title .btn span, #title .garde', CARTE = '#entree :is(.avant, .epas, .ecalme, .eva, li, .etxt p, h2)';
  const tailles = [[1366, 768], [1280, 720], [1920, 1080]].flatMap(([w, h]) => [1, 1.25, 1.5].map(z => [Math.round(w / z), Math.round((h - (h > 1000 ? 120 : 0)) / z), `${w} à ${z * 100} %`]));

  const zoom = async () => {
    const p = await joueur(null, { debug: false }), maux = []; await p.evaluate(s => localStorage.setItem('echos_save_v3', s), partie); await p.reload(); await menu(p); await p.evaluate(() => { document.querySelector('#title').classList.remove('la'); });
    for (const [width, height, nom] of tailles) {
      await p.setViewportSize({ width, height }); await attends(250); maux.push(...(await deborde(p, TITRE)).map(x => `${nom} titre : ${x}`)); if (/^1366/.test(nom)) await photo(p, 'zoom-titre-' + nom.replace(/\D+/g, '-'));
      await p.click('[data-v=new]'); await p.waitForSelector('.garde'); await attends(150); maux.push(...(await deborde(p, TITRE)).map(x => `${nom} confirmation : ${x}`)); if (/^1366/.test(nom)) await photo(p, 'zoom-garde-' + nom.replace(/\D+/g, '-')); await p.keyboard.press('Escape'); await p.waitForSelector('[data-v=cont]');
    }
    return maux;
  };
  const cartes = async () => {
    const p = await joueur(null, { accueil: true, debug: false }), maux = [];
    for (const k of ['zero', 'avis']) {
      await p.waitForFunction(k => ENT.carte === k, k, { timeout: 12000, polling: 20 });
      for (const [width, height, nom] of tailles.slice(0, 6)) { await p.setViewportSize({ width, height }); await attends(60); maux.push(...(await deborde(p, CARTE)).map(x => `${nom} carte ${k} : ${x}`)); if (/150/.test(nom) && /^1366/.test(nom)) { await attends(1500); await photo(p, 'zoom-carte-' + k); } }
      if (k === 'avis') vrai(await p.evaluate(() => getComputedStyle(document.querySelector('.ecalme')).borderImageSource.includes('b-papier')), 'bouton des effets sans style');
      await p.keyboard.press('Enter');
    }
    await menu(p); return maux;
  };
  // Tab, flèches et Entrée se suivent : ce qui est montré est ce qui est choisi, une seule fois
  const clavier = async () => {
    const p = await joueur(null, { debug: false }); await menu(p); await attends(1800);
    await p.keyboard.press('Tab'); const a = await p.evaluate(() => document.activeElement.dataset?.v); await p.keyboard.press('ArrowDown'); const b = await sel(p), c = await p.evaluate(() => document.activeElement.dataset?.v); vrai(b === c, `Tab puis flèche : montré ${b}, focus ${c}, avant ${a}`);
    await p.keyboard.press('End'); vrai(await sel(p) === 'cre', 'Fin va au dernier'); await p.keyboard.press('Home'); vrai(await sel(p) === 'new', 'Début va au premier');
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForFunction(() => infoOpen()); vrai(await p.evaluate(() => /Classement|Rankings/.test(document.querySelector('#win').textContent)), 'Classement ouvert au clavier'); await p.keyboard.press('Escape'); vrai(await p.evaluate(() => !infoOpen()), 'fermé'); await p.waitForFunction(() => !document.querySelector('#title').inert); vrai(await p.evaluate(() => document.activeElement.dataset?.v === 'rec'), 'le focus ne revient pas au menu');
    await p.hover('[data-v=new]'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); const al = () => p.evaluate(() => { const l = [...document.querySelectorAll('#title .tbody .btn')], r = l.find(b => b.dataset.v === 'cre'); return [l.filter(b => /-on|linear/.test(getComputedStyle(b).borderImageSource + getComputedStyle(b).backgroundImage)).map(b => b.dataset.v).join(), document.activeElement.dataset?.v].join('|'); }); vrai(await al() === 'set|set', 'un seul choix allumé, clavier : ' + await al()); await p.hover('[data-v=rec]'); vrai(await al() === 'rec|rec', 'un seul choix allumé, souris : ' + await al());
    // le bouton de langue a le focus : Entrée ne lance pas aussi le menu
    const r = await p.evaluate(() => { const l = document.querySelector('#tlang'); let n = 0; l.onclick = () => n++; l.focus(); window.__n = () => n; return document.activeElement === l; }); vrai(r, 'langue atteignable'); await p.keyboard.press('Enter'); await attends(150); vrai(await p.evaluate(() => __n() === 1 && !infoOpen() && mode === 'title'), 'Entrée sur la langue lance aussi le menu');
    const contour = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle); vrai(contour !== 'none', 'focus invisible sur la langue');
  };
  // intro : Échap demande, les touches ne passent pas au jeu, Rester reprend, Passer mène au village. Puis plus de demande une fois vue
  const passer = async () => {
    const p = await joueur(null, { debug: false }); await menu(p); await attends(1200); await p.keyboard.press('Enter'); await p.waitForFunction(() => INTRO.on && document.querySelector('#iskip')); await p.waitForFunction(() => !msg && document.querySelector('#fade').className === ''); await p.keyboard.press('Escape'); await p.waitForSelector('#ipasse'); await photo(p, 'intro-passer'); vrai(await p.evaluate(() => document.activeElement.dataset.p === '0'), 'Rester choisi par défaut'); vrai(!(await deborde(p, '#ipasse, #ipasse .btn')).length, 'demande coupée');
    await p.keyboard.press('Enter'); vrai(await p.evaluate(() => INTRO.on && !INTRO.skip && !document.querySelector('#ipasse')), 'Rester reprend l\'intro');
    for (const [width, height] of [[911, 512], [853, 480], [1280, 720]]) { await p.setViewportSize({ width, height }); await p.evaluate(() => ihint('Repère le coffre, puis ferme avec Échap ou la croix.')); await attends(300); const d = await deborde(p, '#ihint, #iskip'); vrai(!d.length, `intro ${width} : ${d}`); }
    await p.evaluate(() => ihint('')); await attends(60); vrai(await p.evaluate(() => { const h = document.querySelector('#ihint'); return h.textContent && !h.classList.contains('show'); }), 'la consigne se vide avant d\'avoir disparu'); await attends(500); vrai(await p.evaluate(() => document.querySelector('#ihint.show') || getComputedStyle(document.querySelector('#ihint')).visibility === 'hidden'), 'consigne encore là');
    await p.click('#iskip'); await p.waitForSelector('#ipasse'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForFunction(() => !INTRO.on && msg, null, { timeout: 12000 }); vrai(await p.evaluate(() => /Ysolde/.test(msg.who)), 'Ysolde parle après'); await attends(400); await photo(p, 'intro-ysolde');
  };
  const doux = async () => {
    const p = await joueur(null, { debug: false }); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await menu(p); vrai(await p.evaluate(() => entDoux() && document.querySelector('#title').classList.contains('doux') && !CALM.matches), 'mouvement réduit ignoré');
    await p.evaluate(() => { SET.calme = false; applySettings(); }); await p.reload(); await menu(p); vrai(await p.evaluate(() => !entDoux()), 'le choix du joueur passe avant le système');
  };
  // connexion lente : les cartes n'attendent pas les images, la barre avance, passer reste possible, puis le menu arrive
  const lent = async () => {
    const p = await joueur(null, { accueil: true, debug: false }); let retenues = []; await p.route('**/img/mon/*.png', r => retenues ? void retenues.push(r) : r.continue()); await p.reload({ waitUntil: 'commit' });
    await p.waitForFunction(() => window.ENT === undefined && typeof ENT !== 'undefined' && ENT.carte === 'zero', null, { timeout: 8000, polling: 20 }); const t = await p.evaluate(() => Math.round(performance.now())); infos.push('chargement bloqué : première carte à ' + t + ' ms'); vrai(t < 4000, 'première carte à ' + t);
    await attends(600); await photo(p, 'entree-chargement'); vrai(await p.evaluate(() => { const e = document.querySelector('#echarge.la'), n = e?.querySelectorAll('i.on').length; return n > 0 && n < 12; }), 'barre de chargement'); await p.keyboard.press('Escape'); await attends(700); vrai(await p.evaluate(() => document.querySelector('#echarge.la') && document.querySelector('#title').matches('.hidden, .fond') && !document.querySelector('#title [data-v]')), 'passé trop tôt : la barre reste');
    const l = retenues; retenues = null; l.forEach(r => r.continue()); await menu(p); await attends(600); vrai(await p.evaluate(() => !document.querySelector('#echarge')), 'barre encore là');
  };
  const r = await Promise.allSettled([zoom(), cartes(), clavier(), passer(), doux(), lent()]), maux = r.flatMap((x, i) => x.status === 'rejected' ? [['zoom', 'cartes', 'clavier', 'intro', 'mouvement', 'chargement'][i] + ' : ' + String(x.reason.message).split('\n')[0]] : x.value || []);
  vrai(!maux.length, maux.length + ' problème(s)\n     ' + maux.slice(0, 14).join('\n     '));
};

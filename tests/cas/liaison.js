// Copies de la partie : envoi, autre PC avec la clé, deux parties différentes, serveur vidé, coupure et retour, fichier, effacement.
exports.limite = 75; exports.tolere = /502/; // la panne est provoquée exprès
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const A = await joueur({}, {}); await attends(400); const s = await A.evaluate(() => { store(); const o = JSON.parse(localStorage.getItem('echos_save_debug')); o.name = 'Essai'; return JSON.stringify(o); });
  const ouvre = async (garde, cle) => { // garde : la partie posée sur ce faux PC avant l'ouverture
    const p = await joueur(null, { debug: false }); await p.evaluate(([s, c]) => { store = () => {}; s && localStorage.setItem('echos_save_v3', s); c && localStorage.setItem('echos_cle', c); }, [garde, cle]); await relance(p); return p;
  };
  const relance = async p => { await p.reload(); await p.waitForFunction(() => mode === 'title' && window.net !== 0 && document.querySelector('#title [data-v]')?.offsetParent && net.on, null, { timeout: 20000 }); };
  const partie = p => p.evaluate(() => JSON.parse(localStorage.getItem('echos_save_v3')));
  // une ancienne partie, sans clé ni copie : elle part en ligne toute seule, sans être touchée
  const P1 = await ouvre(s); await P1.waitForFunction(() => SV.vu > 0 && !SV.m.sale, null, { timeout: 9000 });
  vrai((await partie(P1)).name === 'Essai', 'partie changée par la copie'); const cle = await P1.evaluate(() => svCle()); vrai(/^[A-HJ-NP-Z2-9]{20}$/.test(cle), 'clé ' + cle);
  // un autre PC retrouve la partie avec la clé
  const P2 = await ouvre(null); vrai(await P2.evaluate(() => !svPartie()), 'P2 devrait être vide'); await P2.evaluate(() => regOnglet('compte')); await P2.click('[data-sv=entre]'); await P2.fill('.svcle', 'zzz'); await P2.click('.svz .btn'); vrai(/vingt|twenty/.test(await P2.textContent('.svmsg')), 'clé fausse acceptée');
  await P2.fill('.svcle', cle.toLowerCase().match(/.{5}/g).join(' ')); await Promise.all([P2.waitForNavigation(), P2.click('.svz .btn')]); await P2.waitForFunction(() => mode === 'title' && net.on && SV.vu, null, { timeout: 20000 }); vrai((await partie(P2)).name === 'Essai', 'P2 sans la partie'); vrai(await P2.evaluate(() => !SV.autre), 'faux conflit après la clé');
  // P2 joue, P1 aussi : personne n'écrase l'autre en silence
  const joue = (p, n) => p.evaluate(async n => { const o = JSON.parse(LS.lis(SAVE_KEY)); o.money = n; save = { ...save, ...o }; store(); await svEnvoie(); return { sale: SV.m.sale, autre: !!SV.autre }; }, n);
  let r = await joue(P2, 222); vrai(!r.sale && !r.autre, 'P2 refusé ' + JSON.stringify(r)); r = await joue(P1, 111); vrai(r.sale && r.autre, 'P1 a écrasé P2'); vrai((await partie(P1)).money === 111, 'P1 a perdu sa partie locale');
  await P1.evaluate(() => svChoisir()); await P1.waitForSelector('.svdeux [data-v=la]'); await photo(P1, 'sauvegarde-choix'); await Promise.all([P1.waitForNavigation(), P1.click('.svdeux [data-v=la]')]); await P1.waitForFunction(() => mode === 'title' && net.on, null, { timeout: 20000 });
  vrai((await partie(P1)).money === 222, 'P1 devrait avoir la partie en ligne'); vrai(await P1.evaluate(() => JSON.parse(LS.lis('echos_avant')).money === 111), 'partie remplacée non gardée');
  // garder la sienne : celle du serveur est remplacée, et l'autre PC est prévenu
  await joue(P1, 333); await joue(P2, 444); await P2.evaluate(async () => { svChoisir(); document.querySelector('.svdeux [data-v=ici]').click(); }); await P2.waitForFunction(() => !SV.autre && !SV.m.sale); vrai((await partie(P2)).money === 444, 'P2 changé');
  // la copie est partie mais la réponse s'est perdue (jeu fermé) : pas de faux « deux parties »
  vrai(await P2.evaluate(async () => { svMeta({ base: 1, sale: 1 }); await svVerifie(); await new Promise(r => setTimeout(r, 500)); return !SV.autre && !SV.m.sale; }), 'ce PC en conflit avec lui-même');
  // coupure : la partie continue, le message est clair, la connexion revient toute seule même après une erreur du serveur
  await P2.evaluate(() => { const C = [...document.querySelectorAll('#tligne')]; window._vu = C.length; });
  await P2.route('**/events?*', x => x.fulfill({ status: 502, body: 'non' })); const P3 = P2; await P3.reload(); await P3.waitForFunction(() => mode === 'title' && !net.on && /serveur|server/i.test(lienTexte()), null, { timeout: 15000 }); infos.push('hors ligne : ' + await P3.evaluate(() => document.querySelector('#tligne').textContent)); vrai((await partie(P3)).money === 444, 'partie perdue hors ligne');
  await P3.unroute('**/events?*'); await P3.waitForFunction(() => net.on, null, { timeout: 15000 });
  // fichier illisible refusé, puis effacement : une copie reste de côté
  vrai(await P3.evaluate(() => svPrend('{"name":"x","team":[{"id":"nexiste"}]}')) === false, 'fichier faux accepté'); vrai(await P3.evaluate(() => svPrend('[]')) === false, 'liste acceptée');
  await P3.evaluate(() => svEfface()); vrai(await P3.evaluate(() => JSON.parse(LS.lis('echos_avant')).money === 444), 'pas de copie avant effacement');
  await P3.evaluate(() => { closeWin(); regOnglet('compte'); }); await attends(300); await photo(P3, 'sauvegarde-reglages');
};

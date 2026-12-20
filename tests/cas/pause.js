// Échap : pause au village, dans la Tour et en combat ; Réglages par-dessus ; quitter puis reprendre au même endroit. Curseurs du jeu partout, jamais le sablier.
exports.limite = 70;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const p = await joueur({ niveau: 20, best: 24 }), on = () => p.evaluate(() => PA.on && !!document.querySelector('#pause')), ech = async () => { await p.keyboard.press('Escape'); await attends(350); };
  const libre = () => p.waitForFunction(() => { if (msg) finishMsg(); return paLibre(); }, null, { timeout: 15000 });
  await libre(); await ech(); vrai(await on(), 'Échap n\'ouvre pas la pause'); await attends(300); await photo(p, 'pause-village'); await ech(); vrai(!await on() && await p.evaluate(() => !curMenu), 'Échap ne referme pas');
  // Échap ferme d'abord une fenêtre, sans ouvrir la pause
  await p.evaluate(() => openInfo('bag')); await attends(200); await ech(); vrai(!await on() && await p.evaluate(() => !infoOpen()), 'le sac fermé ouvre la pause');
  // clavier, Réglages par-dessus, clic à côté
  await libre(); await ech(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await attends(250); vrai(await p.evaluate(() => infoOpen() && PA.on), 'Réglages absents'); await photo(p, 'pause-reglages'); await ech(); vrai(await on() && await p.evaluate(() => !infoOpen()), 'la pause ne revient pas après les Réglages');
  await p.click('#pause [data-v=set]'); await attends(400); await p.mouse.click(8, 400); await attends(300); vrai(await on() && await p.evaluate(() => !infoOpen() && !PA.fin), 'fermer les Réglages d\'un clic choisit un bouton'); await attends(200); await p.click('#pause [data-v=va]'); vrai(!await on(), 'Reprendre ne marche pas');
  // dans la Tour : les monstres attendent
  await p.evaluate(() => __aubrumeDebug.etage(14)); await libre(); await ech(); vrai(await on(), 'pas de pause dans la Tour'); const etat = () => p.evaluate(() => JSON.stringify(DG.mobs.map(m => [m.x, m.y]))); const a = await etat(); await attends(1800); vrai(a === await etat(), 'les monstres bougent pendant la pause'); await photo(p, 'pause-tour'); await ech();
  // quitter et reprendre au même endroit
  await libre(); const ou = () => p.evaluate(() => [save.map, save.dun?.fl ?? DG?.fl, P.x, P.y, save.coins].join()); const av = await ou(); await ech(); await Promise.all([p.waitForNavigation(), p.click('#pause [data-v=titre]')]); await p.waitForFunction(() => mode === 'title' && document.querySelector('#title [data-v=cont]')?.offsetParent && !ENT.on); await attends(1200); await p.click('#title [data-v=cont]'); await p.waitForFunction(() => mode === 'world' && !lock, null, { timeout: 15000 }); const ap = await ou(); vrai(av === ap, `repris ailleurs : ${av} puis ${ap}`); infos.push('repris en ' + ap);
  // combat : la pause rend la main au même choix
  await libre(); await p.evaluate(() => { __combat = battle({ wild: mkMon('braisille', 15) }); }); await p.waitForFunction(() => { if (msg) { msg.done ? finishMsg() : advance(); return false; } return curMenu && document.querySelector('#bact .btn') && !document.querySelector('#bact.arming'); }, null, { timeout: 15000, polling: 60 });
  const choix = await p.textContent('#bact'); await ech(); vrai(await on(), 'pas de pause en combat'); vrai(await p.evaluate(() => PA.i === 0), 'une souris immobile choisit un bouton'); await photo(p, 'pause-combat'); await ech(); vrai(!await on() && await p.textContent('#bact') === choix && await p.evaluate(() => !!curMenu), 'le combat a perdu son menu'); await p.click('#bact .btn:not(:disabled)'); await attends(120);
  // curseurs
  const c = await p.evaluate(() => { const s = new Set(); for (const e of document.querySelectorAll('body, body *')) s.add(getComputedStyle(e).cursor); return [...s]; }); infos.push(c.map(x => x.replace(/.*c-(\w+)\.png.*/, '$1')).join(', ')); vrai(c.every(x => /c-\w+\.png/.test(x)), 'curseur de Windows : ' + c.filter(x => !/c-\w+\.png/.test(x)));
  vrai((await p.evaluate(async () => Promise.all(['fleche', 'main', 'voir', 'loupe', 'prend', 'tient', 'texte'].map(n => fetch(`/img/ui/c-${n}.png`).then(r => r.ok))))).every(Boolean), 'image de curseur absente');
};

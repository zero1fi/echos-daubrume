// Menus en jeu : chaque page s'ouvre depuis la pause, les flèches suffisent partout, l'échange avec la réserve ne perd personne.
exports.limite = 70;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const p = await joueur({ niveau: 20, best: 24 }), titre = () => p.evaluate(() => infoOpen() ? document.querySelector('#win .wtitle span').textContent : ''), k = async (t, n = 1) => { for (let i = 0; i < n; i++) { await p.keyboard.press(t); await attends(60); } };
  const libre = () => p.waitForFunction(() => { if (msg) finishMsg(); return paLibre(); }, null, { timeout: 15000 });
  await libre();
  // la pause ouvre toutes les pages, et Échap ramène au jeu
  await k('Escape'); await attends(350); const v = await p.evaluate(() => [...document.querySelectorAll('#pause .tui')].map(b => b.dataset.v)); vrai(v.length === 8, 'tuiles : ' + v); await k('Escape'); await attends(300); const vus = [];
  for (const w of v) { await libre(); await p.evaluate(() => paOuvre()); await attends(420); await p.click(`#pause [data-v=${w}]`); await attends(220); const t = await titre(); vrai(t, w + ' ne s\'ouvre pas'); vus.push(t); vrai(await p.evaluate(() => { const b = document.querySelector('#win .panel').getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1 && b.left >= 0 && b.right <= innerWidth + 1; }), t + ' dépasse de l\'écran'); await k('Escape'); await attends(120); vrai(!await titre(), t + ' ne se ferme pas'); }
  infos.push(vus.join(', '));
  // équipe : flèches, Entrée, mise en tête
  await libre(); await p.evaluate(() => { save.box = [mkMon('ondoral', 12), mkMon('ronceroi', 14)].filter(Boolean); openTeam(); }); const noms = () => p.evaluate(() => [...save.team, ...save.box].map(m => m.id + m.lvl).sort().join()), av = await noms();
  await k('ArrowDown'); vrai(await p.evaluate(() => document.activeElement.dataset.i === '0'), 'la première flèche ne prend pas la liste'); await k('ArrowDown', 2); await k('Enter'); vrai(await p.evaluate(() => teamSel === 2 && document.activeElement.dataset.i === '2'), 'flèches et Entrée ne choisissent pas l\'Écho');
  const id = await p.evaluate(() => save.team[2].id); await p.click('#win [data-lead]'); vrai(await p.evaluate(i => save.team[0].id === i && teamSel === 0, id), 'mise en tête ratée'); await photo(p, 'menus-equipe');
  // réserve depuis l'équipe : l'échange prend l'Écho choisi
  await p.click('#win [data-i="1"]'); const sort = await p.evaluate(() => save.team[1].id); await p.click('#win [data-res]'); vrai(/Réserve|Storage/.test(await titre()), 'réserve fermée'); const entre = await p.evaluate(() => save.box[1].id); await photo(p, 'menus-reserve'); await p.click('#win [data-r="1"]'); await attends(150);
  vrai(await p.evaluate(([a, b]) => save.team[1].id === a && save.box[1].id === b, [entre, sort]) && /Équipe|Team/.test(await titre()), 'échange raté'); vrai(av === await noms(), 'un Écho a disparu'); vrai(await p.evaluate(n => { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s.team[1].id === n; }, entre), 'échange pas sauvegardé'); await k('Escape');
  // quêtes : les cinq pages au clavier, sans que la fenêtre change de taille
  await libre(); await p.evaluate(() => openQuests()); await k('ArrowDown'); const tab = () => p.evaluate(() => [document.querySelector('#win .qtabs .on').dataset.q, Math.round(document.querySelector('#win .panel').getBoundingClientRect().height)]), T = [await tab()];
  for (let i = 0; i < 4; i++) { await k('ArrowRight'); await k('Enter'); T.push(await tab()); } vrai(new Set(T.map(t => t[0])).size === 5, 'onglets : ' + T.join(' ')); vrai(new Set(T.map(t => t[1])).size === 1, 'la fenêtre change de taille : ' + T.map(t => t[1])); await p.click('#win [data-carte]'); await attends(300); vrai(/Carte|Map/.test(await titre()), 'la carte ne s\'ouvre pas'); await k('Escape');
};

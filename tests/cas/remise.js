// Remise à zéro : une partie d'avant (v2) disparaît, seul « Nouvelle partie » est proposé, les réglages restent, et une partie v3 se continue normalement.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos }) => {
  const p = await joueur(null, { debug: false }), pret = () => p.waitForFunction(() => mode === 'title' && document.querySelector('#title [data-v]')?.offsetParent, null, { timeout: 25000 });
  const boutons = () => p.evaluate(() => [...document.querySelectorAll('#title [data-v]')].map(b => b.dataset.v).join());
  const partie = { name: 'Vieux', skin: 'adventurer', team: [{ id: 'braisille', lvl: 9, hp: 10, xp: 0 }], box: [], bag: {}, flags: {}, map: 'bourg', x: 6, y: 8, dir: 'down', story: {}, home: {}, dex: {}, best: 4 };
  await p.evaluate(s => { localStorage.setItem('echos_save_v2', JSON.stringify(s)); localStorage.setItem('echos_fin50_vue', 1); localStorage.setItem('echos_son', '1'); }, partie); await p.reload(); await pret();
  const a = await boutons(), reste = await p.evaluate(() => ['echos_save_v2', 'echos_save_v3', 'echos_fin50_vue', 'echos_son'].map(k => localStorage.getItem(k))); infos.push('ancienne partie : ' + a + ' ' + JSON.stringify(reste));
  vrai(!a.includes('cont') && a.includes('new') && !reste[0] && !reste[1] && !reste[2] && reste[3] === '1', 'ancienne partie pas effacée');
  await p.evaluate(s => localStorage.setItem('echos_save_v3', JSON.stringify(s)), partie); await p.reload(); await pret(); const b = await boutons(); infos.push('nouvelle partie revenue : ' + b); vrai(b.includes('cont'), 'la nouvelle partie ne se continue pas');
};

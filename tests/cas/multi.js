// Deux joueurs : ils se voient, l'autre glisse sans sauter, le chat et les émotes passent, la fin d'un combat rend la même place, la déconnexion enlève l'autre.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos, attends, photo }) => {
  const [a, b] = await Promise.all([joueur({ nom: 'Ana', map: 'bourg', x: 12, y: 9 }), joueur({ nom: 'Bo', peau: 'rogue', map: 'bourg', x: 12, y: 12 })]);
  await attends(3000); infos.push(JSON.stringify(await a.evaluate(() => [net.on, netMap(), Object.values(net.others).map(o => [o.name, o.map])])));
  await a.waitForFunction(() => Object.values(net.others).some(o => o.name === 'Bo' && o.map === 'bourg'), null, { timeout: 12000 }); await photo(a, 'multi');
  await b.evaluate(() => __aubrumeDebug.passer(6000)); infos.push('Bo ' + JSON.stringify(await b.evaluate(() => [lock, P.x, P.y, findPath(12, 17, false)?.length])));
  const mes = a.evaluate(async () => { let max = 0, av = null; const t0 = performance.now(); while (performance.now() - t0 < 5000) { const o = Object.values(net.others).find(o => o.name === 'Bo'); if (o && av) { const d = Math.hypot(o.px - av[0], o.py - av[1]) / Math.max(1, tick - av[2]); max = Math.max(max, d); } if (o) av = [o.px, o.py, tick]; await new Promise(r => requestAnimationFrame(r)); } return [max, av]; });
  await b.evaluate(() => __aubrumeDebug.marcher(12, 17)); await b.evaluate(() => __aubrumeDebug.marcher(17, 24)); const [max, fin] = await mes; await attends(800);
  const la = await a.evaluate(() => { const o = Object.values(net.others).find(o => o.name === 'Bo'); return [Math.round(o.px / 16), Math.round(o.py / 16)]; }); infos.push(`glisse max ${max.toFixed(2)} px par pas, arrivée vue en ${la}`); vrai(max < 8, 'saut de position ' + max); vrai(la[0] === 17 && la[1] === 24, 'mauvaise arrivée ' + la);
  await b.locator('#chat .ctog').click({ timeout: 1500 }).catch(() => {}); await b.evaluate(() => { document.querySelector('#chat input').value = 'salut du test'; document.querySelector('#chat form').requestSubmit(); }); await a.waitForFunction(() => document.querySelector('#chat').textContent.includes('salut du test'), null, { timeout: 6000 });
  const pl = await a.evaluate(async () => { const D = __aubrumeDebug; window.TXT_SPD = 40; D.etage(6); const av = [save.map, P.x, P.y]; D.combat('sauvage'); await D.passer(14000, l => { if (B) B.foe.hp = 1; return 0; }); return { av, ap: [save.map, P.x, P.y], b: !!B }; }); infos.push('combat : ' + JSON.stringify(pl)); vrai(!pl.b && pl.av + '' === pl.ap + '', 'place changée après le combat');
  await b.context().close(); await a.waitForFunction(() => !Object.values(net.others).some(o => o.name === 'Bo'), null, { timeout: 20000 }); infos.push('chat reçu, départ vu');
};

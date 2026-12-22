// Cache-cache de l'étage 9 : cachettes atteignables, rire et musique, aide progressive, père trouvé ou qui sort tout seul, sortie propre.
exports.limite = 80;
exports.essai = async ({ joueur, vrai, infos, attends, photo }) => {
  const lent = p => p.evaluate(() => { window.TXT_SPD = 40; window.passe = setInterval(() => { if (msg?.done) finishMsg(); }, 120); });
  const cache = async () => { const p = await joueur({ niveau: 20, best: 12 }); await lent(p);
    const r = await p.evaluate(async () => {
      const D = __aubrumeDebug, dit = []; D.etage(9); await D.attends(500); for (let i = 0; i < 100 && (lock || msg); i++) await D.attends(100); /* un message d'arrivée encore affiché fausserait le verrou */ const av = [save.map, P.x, P.y, AUD.cur && AUD.cur.volume]; const c0 = caption; caption = (t, ms) => { dit.push(t); return c0(t, ms); };
      window.souv = script(() => QF.cachecache()).then?.(() => { window.souvFini = 1; }) ?? 0; const t0 = performance.now(); while (!(Q.play?.depuis && !lock && !msg) && performance.now() - t0 < 20000) await D.attends(60);
      window.dit = dit; return { av, buts: Q.play.buts.map(b => [b.k, b.x, b.y]), bas: AUD.bas, vol: AUD.cur?.volume, atteint: Q.play.buts.map(b => !!findPath(b.x, b.y, true)) };
    }); infos.push('cache-cache ' + JSON.stringify(r)); vrai(r.atteint.every(Boolean), 'cachette hors de portée'); vrai(r.bas < .3 && !(r.vol > .1), 'musique trop forte ' + r.vol);
    await p.waitForFunction(() => Q.play.buts[0].rires > 1, null, { timeout: 12000 }); await photo(p, 'apres-cachecache-1');
    // aide : direction, lucioles, cachette nommée
    for (const [ms, n] of [[41000, 1], [81000, 2], [131000, 3]]) { await p.evaluate(([ms, n, pair]) => { const b = Q.play.buts[0]; if (n === 3 && b.rires % 2 !== pair) b.rires++; Q.play.depuis = performance.now() - ms; }, [ms, n, +(process.env.PAIR || 1)]); await p.waitForFunction(n => Q.play.buts[0].niveau === n, n, { timeout: 4000 }); await attends(n === 3 ? 7600 : 3800); if (n > 1) await photo(p, 'apres-cachecache-aide' + n); }
    const dit = await p.evaluate(() => dit); infos.push('aide : ' + dit.join(' / ')); vrai(dit.some(t => /gauche|droite|haut|bas|left|right|above|below/.test(t)) && dit.some(t => /roseaux|reeds/.test(t)), 'aide absente');
    for (let i = 0; i < 2; i++) { await p.evaluate(async i => { const b = Q.play.buts[i]; P.path = findPath(b.x, b.y, true); }, i); await p.waitForFunction(i => Q.play?.buts[i].fait, i, { timeout: 15000 }); if (!i) { await attends(900); await photo(p, 'apres-cachecache-trouve'); } await p.waitForFunction(() => Q.play && !lock && !msg, null, { timeout: 20000 }); }
    await p.evaluate(() => { Q.play.depuis = performance.now() - 181000; }); await p.waitForFunction(() => Q.play.buts[2].sort, null, { timeout: 4000 }); await p.waitForFunction(() => Q.play?.ombres?.length, null, { timeout: 30000 }); await attends(500); await photo(p, 'apres-cachecache-fin');
    await p.waitForFunction(() => !Q.play && !lock, null, { timeout: 15000 }); const f = await p.evaluate(() => [save.map, P.x, P.y, AUD.bas, document.body.className, lock, mode, !!CS.cam, save.skin]); infos.push('sortie ' + JSON.stringify(f)); vrai(f[0] === 'donjon' && f[1] === r.av[1] && f[2] === r.av[2] && f[3] === 1 && !/souvenir/.test(f[4]), 'sortie du souvenir');
    // la place est rendue : on peut marcher
    vrai(await p.evaluate(async () => { const a = [P.x, P.y]; const d = Object.values(DIRS).find(([x, y]) => walkable(P.x + x, P.y + y)); await __aubrumeDebug.marcher(P.x + d[0], P.y + d[1]); return a + '' !== [P.x, P.y] + ''; }), 'bloqué après le souvenir');
  };
  await cache();
};

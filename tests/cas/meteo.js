// Jamais de pluie ni de voile de deuil à l'intérieur, pluie bien présente dehors après la fausse fin, aucune mare sur herbe verte hors prairie.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const p = await joueur({ best: 60, niveau: 45 });
  const r = await p.evaluate(async () => { const D = __aubrumeDebug, out = {}; let n = 0; const a = _drawFxF0 = drawFx, b = rainDraw; drawFx = (k, q) => { if (k === 'rain') n++; return a(k, q); }; rainDraw = q => { n++; return b(q); };
    for (const id of ['bourg', ...Object.getOwnPropertyNames(MAPS).filter(k => MAPS[k].inside)]) { D.lieu(id); n = 0; await D.attends(160); out[id] = n; } drawFx = a; rainDraw = b; return out; });
  infos.push(`dehors ${r.bourg} images de pluie, ${Object.keys(r).length - 1} intérieurs contrôlés`);
  vrai(r.bourg > 0, 'pas de pluie de deuil au village'); for (const k in r) vrai(k === 'bourg' || r[k] === 0, `il pleut dans ${k}`);
  await p.evaluate(() => __aubrumeDebug.lieu('cafe', 13, 12)); await attends(1800); await photo(p, 'dbg-cafe-apres');
  await p.evaluate(() => __aubrumeDebug.lieu('nuit', 6, 10)); await attends(1800); await photo(p, 'dbg-nuit-apres');
  const fl = await p.evaluate(async () => { for (let f = 61; f < 89; f++) for (let s = 1; s < 9; s++) { const g = genFloor(f, s); const y = g.rows.findIndex(r => r.includes('~')); if (y > 0) { __aubrumeDebug.etage(f, s); const x = g.rows[y].indexOf('~'); DG.mobs = []; P.x = P.tx = x + 1; P.y = P.ty = y + 3; return f; } } }); await attends(2200); await photo(p, 'dbg-mare-etage');
  infos.push('mare photographiée étage ' + fl);
};

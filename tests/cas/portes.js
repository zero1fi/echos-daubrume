// Portes du village et du café : on entre et on ressort sur la bonne case, cadre net, joueur jamais décalé.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  const pret = async (p, map, x, y, d) => { await p.evaluate(([m, x, y, d]) => { VELO.on = 0; __aubrumeDebug.lieu(m, x, y, d); }, [map, x, y, d]); await p.evaluate(() => __aubrumeDebug.passer(3000)); };
  const cam_ = p => p.evaluate(() => ({ e: CAM.etat, Z, ze: CAM.ze, zt: CAM.zt, z0: CAM.z0, css: cv.style.transform, x: cam.x, y: cam.y, lock }));
  const pose = async p => { await p.waitForFunction(() => { const k = [cam.x, cam.y, CAM.ze].join(); if (window.camK !== k) { window.camK = k; window.camT = performance.now(); } return performance.now() - window.camT > 350; }, null, { timeout: 9000 }); return cam_(p); };
  const net = (c, t) => ko(Number.isInteger(c.ze) && !c.css, `${t} : zoom pas net au repos (${c.ze} ${c.css})`), meme = (a, b, t) => ko(Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && a.ze === b.ze, `${t} : ${[a.x, a.y, a.ze]} puis ${[b.x, b.y, b.ze]}`);

    const p = await joueur({ niveau: 30, best: 20 }, { taille: { width: 1600, height: 900 } });
    for (const [act, x, y] of [['maison', 18, 8], ['vi_epicerie', 3, 24], ['vi_veillee', 20, 24]]) {
      await pret(p, 'bourg', x, y + 1, 'up'); const [X, Y] = await p.evaluate(([x, y]) => __aubrumeDebug.ecran(x, y - 1), [x, y]); await p.mouse.click(X, Y); const t0 = Date.now(); await p.waitForFunction(a => save.map === a, act, { timeout: 5000 }); infos.push(`${act} : ${Date.now() - t0} ms du clic à l'intérieur`);
      await p.waitForFunction(() => !lock && !PORTE.a, null, { timeout: 4000 }); let d = await pose(p); net(d, act); ko(await p.evaluate(() => !P.dy && (P.al ?? 1) === 1 && walkable(P.x, P.y) && !CAM.porte), 'arrivée dans ' + act);
      await p.evaluate(() => { P.path = findPath(P.x, map().h - 1, false); }); await p.waitForFunction(() => save.map === 'bourg', null, { timeout: 5000 }); await p.waitForFunction(() => !lock && !PORTE.a, null, { timeout: 4000 }); ko(await p.evaluate(([x, y]) => P.x === x && P.y === y && P.dir === 'down' && !P.dy && !Object.values(PORTE.k).some(Boolean), [x, y]), 'sortie de ' + act);
    }
    // sortie interrompue par un pas : le joueur ne reste pas décalé
    await p.evaluate(() => __aubrumeDebug.lieu('maison', 5, 8, 'down')); await attends(200); await p.evaluate(() => { P.path = [[5, 9]]; }); await p.waitForFunction(() => save.map === 'bourg' && !lock, null, { timeout: 5000 }); await p.evaluate(() => { keys.down = true; }); await attends(400); await p.evaluate(() => { keys.down = false; }); await attends(300); ko(await p.evaluate(() => !P.dy && !P.pas && (P.al ?? 1) === 1), 'décalé après la sortie');
    await pret(p, 'cafe'); net(await pose(p), 'café'); await p.close();
  vrai(!maux.length, maux.join('\n     '));
};

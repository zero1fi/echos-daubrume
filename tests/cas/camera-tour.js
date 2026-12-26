// Caméra ailleurs : la Tour reste centrée, combat, retour au village, réglages, fenêtre redimensionnée en plein gros plan.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  const pret = async (p, map, x, y, d) => { await p.evaluate(([m, x, y, d]) => { VELO.on = 0; __aubrumeDebug.lieu(m, x, y, d); }, [map, x, y, d]); await p.evaluate(() => __aubrumeDebug.passer(3000)); };
  const cam_ = p => p.evaluate(() => ({ e: CAM.etat, Z, ze: CAM.ze, zt: CAM.zt, z0: CAM.z0, css: cv.style.transform, x: cam.x, y: cam.y, lock }));
  const pose = async p => { await p.waitForFunction(() => { const k = [cam.x, cam.y, CAM.ze].join(); if (window.camK !== k) { window.camK = k; window.camT = performance.now(); } return performance.now() - window.camT > 350; }, null, { timeout: 9000 }); return cam_(p); };
  const net = (c, t) => ko(Number.isInteger(c.ze) && !c.css, `${t} : zoom pas net au repos (${c.ze} ${c.css})`), meme = (a, b, t) => ko(Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && a.ze === b.ze, `${t} : ${[a.x, a.y, a.ze]} puis ${[b.x, b.y, b.ze]}`);

    const p = await joueur({ niveau: 30, best: 20 }); await p.evaluate(() => { vueIci = () => null; }); /* les points de vue ont leur test : camera-scenes */ await p.evaluate(() => __aubrumeDebug.etage(3)); await p.evaluate(() => __aubrumeDebug.passer(3000)); let a = await pose(p); net(a, 'Tour'); const a0 = a; ko(a.e === 'tour' && await p.evaluate(() => { const [X, Y] = __aubrumeDebug.ecran(P.x, P.y); return Math.abs(X - innerWidth / 2) < 8 && Math.abs(Y - innerHeight / 2) < 8; }), 'la Tour n\'est plus centrée');
    await pret(p, 'bourg', 6, 8, 'down'); a = await pose(p); net(a, 'retour au village'); // K.O. : retour chez Ysolde
    // réglages : fixe coupe tout
    await p.evaluate(() => { SET.camera = 'fixe'; applySettings(); }); await pret(p, 'bourg', 13, 28, 'up'); await p.evaluate(() => { interact(); }); await attends(500); let d = await cam_(p); ko(d.ze === d.z0, 'caméra fixe qui zoome'); await p.evaluate(() => __aubrumeDebug.passer(5000)); await p.evaluate(() => { delete SET.camera; SET.zoom = false; applySettings(); }); await p.evaluate(() => { interact(); }); await attends(800); d = await cam_(p); ko(d.ze === d.z0 && d.e === 'dialogue', 'zoom coupé qui zoome ' + JSON.stringify(d) + await p.evaluate(() => JSON.stringify([P.x, P.y, P.dir, !!msg, scripts, infoOpen(), !!CAM.npc]))); await p.evaluate(() => { delete SET.zoom; applySettings(); }); await p.evaluate(() => __aubrumeDebug.passer(5000));
    // fenêtre redimensionnée pendant un gros plan
    await p.evaluate(() => { interact(); }); await attends(700); await p.setViewportSize({ width: 1920, height: 1080 }); await attends(700); await p.evaluate(() => __aubrumeDebug.passer(5000)); d = await pose(p); ko(d.ze === d.z0 && d.z0 === 5, 'redimensionnement ' + JSON.stringify(d));
    await p.setViewportSize({ width: 1280, height: 720 }); await p.evaluate(() => { __aubrumeDebug.etage(3); }); await p.evaluate(() => __aubrumeDebug.passer(3000)); await pose(p); ko(await p.evaluate(() => !!__aubrumeDebug.combat('sauvage')), 'pas de combat'); await p.waitForFunction(() => battleOpen() && B?.me, null, { timeout: 8000 }); await attends(500); await p.evaluate(() => { closeBattle(); lock = 0; mode = 'world'; }); await attends(300); meme(a0, await pose(p), 'après un combat'); await p.close();
  vrai(!maux.length, maux.join('\n     '));
};

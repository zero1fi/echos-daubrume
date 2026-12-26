// Caméra, sols et vélo au village : retour exact après le sac et les dialogues, clic juste pendant un zoom, netteté au repos, eau.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  const pret = async (p, map, x, y, d) => { await p.evaluate(([m, x, y, d]) => { VELO.on = 0; __aubrumeDebug.lieu(m, x, y, d); }, [map, x, y, d]); await p.evaluate(() => __aubrumeDebug.passer(3000)); };
  const cam_ = p => p.evaluate(() => ({ e: CAM.etat, Z, ze: CAM.ze, zt: CAM.zt, z0: CAM.z0, css: cv.style.transform, x: cam.x, y: cam.y, lock }));
  const pose = async p => { await p.waitForFunction(() => { const k = [cam.x, cam.y, CAM.ze].join(); if (window.camK !== k) { window.camK = k; window.camT = performance.now(); } return performance.now() - window.camT > 350; }, null, { timeout: 9000 }); return cam_(p); };
  const net = (c, t) => ko(Number.isInteger(c.ze) && !c.css, `${t} : zoom pas net au repos (${c.ze} ${c.css})`), meme = (a, b, t) => ko(Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && a.ze === b.ze, `${t} : ${[a.x, a.y, a.ze]} puis ${[b.x, b.y, b.ze]}`);

    const p = await joueur({ niveau: 30, best: 20 }, { taille: { width: 1600, height: 900 } }); await p.evaluate(() => { vueIci = () => null; }); /* les points de vue ont leur test : camera-scenes */ await pret(p, 'bourg', 13, 28, 'up'); const a = await pose(p); net(a, 'exploration');
    for (let i = 0; i < 10; i++) { await p.evaluate(() => openInfo('bag')); await attends(90); await p.evaluate(() => closeWin()); await attends(40); } meme(a, await pose(p), 'sac ouvert dix fois');
    await p.evaluate(() => openInfo('carte') ?? 0).catch(() => {}); await attends(300); await p.evaluate(() => closeWin()); meme(a, await pose(p), 'carte');
    // dialogue : plus près, les deux visibles, puis retour
    await p.evaluate(() => { interact(); }); await attends(150); let d = await cam_(p); ko(d.e === 'dialogue', 'état ' + d.e); d = await pose(p); ko(d.ze === d.z0 + 1, 'dialogue sans gros plan ' + d.ze); net(d, 'dialogue'); await photo(p, 'camera-dialogue');
    ko(await p.evaluate(() => { const b = document.querySelector('#dialog').getBoundingClientRect(); return [[P.x, P.y], [CAM.npc.x, CAM.npc.y]].every(([x, y]) => { const [X, Y] = __aubrumeDebug.ecran(x, y); return X > 0 && X < innerWidth && Y > 0 && Y < b.top; }); }), 'quelqu\'un est caché par la boîte de texte');
    await p.evaluate(() => __aubrumeDebug.passer(5000)); meme(a, await pose(p), 'après le dialogue');
    // dialogue important : le cadre se resserre lentement
    await p.evaluate(() => { const n = npcs().find(n => n.id === 'vb_pim'); n.quete = () => 1; }); await p.evaluate(() => { interact(); }); await attends(2500); d = await cam_(p); ko(d.zt >= d.z0 + 1 && d.e === 'dialogue', 'dialogue important ' + JSON.stringify(d)); await p.evaluate(() => { delete npcs().find(n => n.id === 'vb_pim').quete; return __aubrumeDebug.passer(5000); }); meme(a, await pose(p), 'après le dialogue important');
    // clic : la case visée est la bonne pendant que l'image zoome et glisse
    ko(await p.evaluate(async () => { VELO.on = 1; let r = 0; for (const z of [CAM.z0 - .5, CAM.z0 + .37]) { const f = camAvance; camAvance = () => { f(); camZoom(z, 0, 0); }; draw(); draw(); for (const [x, y] of [[10, 27], [15, 30], [6, 24]]) { const [X, Y] = __aubrumeDebug.ecran(x, y), t = screenToTile({ clientX: X, clientY: Y }); if (t[0] !== x || t[1] !== y) r++; } camAvance = f; } VELO.on = 0; return r; }) === 0, 'clic à côté pendant le zoom');
    await pose(p); const [cx, cy] = await p.evaluate(() => __aubrumeDebug.ecran(10, 29)); await p.mouse.click(cx, cy); await p.waitForFunction(() => P.x === 10 && P.y === 29 && !P.moving, null, { timeout: 6000 });
    // vélo : un cran plus loin, virages, puis retour
    await p.evaluate(() => { save.v ||= {}; save.v.velo = { e: 2, p: [] }; VELO.on = 1; }); for (const k of ['right', 'down', 'left', 'up', 'right']) { await p.evaluate(k => { keys[k] = true; }, k); await attends(420); await p.evaluate(k => { keys[k] = false; }, k); } d = await cam_(p); ko(d.zt === d.z0 - 1, 'vélo sans recul ' + JSON.stringify(d)); await photo(p, 'camera-velo');
    ko(await p.evaluate(() => { const [X, Y] = __aubrumeDebug.ecran(P.x, P.y); return X > 200 && X < innerWidth - 200 && Y > 120 && Y < innerHeight - 100; }), 'joueur hors du cadre à vélo'); d = await pose(p); ko(d.ze === d.z0, 'pas de retour après le vélo'); net(d, 'arrêt'); await p.evaluate(() => { VELO.on = 0; });
    // l'eau : un clic sur la terre ferme la contourne, un clic dedans y va, le fond reste interdit
    await pret(p, 'bourg', 8, 30, 'left'); ko(await p.evaluate(() => findPath(3, 29, false).every(([x, y]) => !map().gue.has(x + ',' + y))), 'chemin par l\'eau sans l\'avoir demandé'); ko(await p.evaluate(() => { const c = findPath(4, 30, false); return c && map().gue.has('4,30') && !walkable(3, 32) && !findPath(3, 32, false); }), 'haut-fond');
    await p.evaluate(() => __aubrumeDebug.marcher(4, 30)); ko(await p.evaluate(() => solFond(P.x * 16, P.y * 16) === 1 && SOL.g.length <= solMax() && SOL.eau > 0), 'pas dans l\'eau'); await photo(p, 'camera-eau');
    await p.evaluate(() => __aubrumeDebug.marcher(11, 29)); ko(await p.evaluate(() => P.x === 11), 'coincé dans l\'eau'); await p.close();
  vrai(!maux.length, maux.join('\n     '));
};

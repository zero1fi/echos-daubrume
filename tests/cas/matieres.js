// Matières : chaque sol est reconnu à sa place, les réserves restent bornées, la glace porte sans changer les trajets, l'allure de la Tour ne bouge pas.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos, photo }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  const lieu = async (p, l, x, y) => { await p.evaluate(([l, x, y]) => { VELO.on = 0; typeof l === 'number' ? __aubrumeDebug.etage(l, 3) : __aubrumeDebug.lieu(l, x, y, 'down'); }, [l, x, y]); await p.evaluate(() => __aubrumeDebug.passer(2500)); await p.waitForFunction(() => SOL.vu === map() && (map().inside || ATMO.B), null, { timeout: 6000 }); };
  const compte = p => p.evaluate(() => { const m = map(), w = m.rows[0].length, n = {}; for (let y = 0; y < m.rows.length; y++) for (let x = 0; x < w; x++) if (walkable(x, y)) { const s = solDe(x, y); n[s] = (n[s] || 0) + 1; if (!SOLMAT[s] || !PASSOL[s === 'gue' ? 'eau' : s]) n.inconnu = s; } return n; });
  const villes = async () => {
    const p = await joueur({ niveau: 30, best: 20 });
    for (const [v, veut, non] of [['v_ondee', ['sable', 'pierre', 'pont', 'marche', 'gadoue'], ['terre', 'neige']], ['v_sylve', ['terre', 'feuilles', 'hautes', 'pont'], ['neige']], ['v_azur', ['neige', 'glace', 'pierre', 'marche'], ['feuilles', 'herbe', 'hautes']], ['v_valombre', ['pierre', 'feuilles', 'herbe'], ['neige']], ['v_feste', ['pierre', 'pont'], ['neige']]]) {
      await lieu(p, v); const n = await compte(p); infos.push(v + ' ' + JSON.stringify(n)); ko(!n.inconnu, `${v} : matière sans réglage ou sans son, ${n.inconnu}`); for (const k of veut) ko(n[k] > 0, `${v} sans ${k}`); for (const k of non) ko(!n[k], `${v} avec ${k}`);
      if (v !== 'v_azur') continue;
      // la glace : un clic dessus y va, un clic sur la rive n'y passe pas, et on s'arrête pile sur la case
      const r = await p.evaluate(async () => {
        const m = map(), gel = [...m.gue].map(k => k.split(',').map(Number)); let o = null;
        for (const [x, y] of gel) { if (walkable(x - 1, y) && !m.gue.has((x - 1) + ',' + y) && walkable(x + 1, y) && walkable(x + 2, y) && m.gue.has((x + 2) + ',' + y)) { o = [x, y]; break; } } if (!o) return null;
        P.x = P.tx = o[0] - 1; P.y = P.ty = o[1]; P.prog = 0; P.moving = false; await __aubrumeDebug.marcher(o[0] + 2, o[1]); const a = [P.x, P.y], s = solDe(P.x, P.y), fond = solFond(P.x * 16, P.y * 16);
        P.x = P.tx = o[0] - 1; let c = 0; for (let i = 0; i < 300 && c < 20; i++) { const X = P.x + (i * 7 % 21) - 10, Y = P.y + (i * 5 % 17) - 8; if (!walkable(X, Y) || m.gue.has(X + ',' + Y)) continue; c++; if (findPath(X, Y, false)?.some(([x, y]) => m.gue.has(x + ',' + y))) return { o, a, s, fond, coupe: [X, Y] }; } return { o, a, s, fond, c };
      });
      ko(r && r.a[0] === r.o[0] + 2 && r.a[1] === r.o[1] && r.s === 'glace' && !r.fond && !r.coupe && r.c > 3, 'glace ' + JSON.stringify(r)); await photo(p, 'matieres-glace');
    }
    await p.close();
  };
  const reste = async () => {
    const p = await joueur({ niveau: 30, best: 20 });
    for (const [f, veut] of [[3, 'herbe'], [14, 'boue'], [25, 'pierre'], [45, 'neige'], [56, 'cristal'], [55, 'pierre'], [65, 'sable'], [75, 'cendre']]) { await lieu(p, f); const n = await compte(p); ko(!n.inconnu && n[veut] > 50, `étage ${f} : ${JSON.stringify(n)}`); ko(await p.evaluate(() => solAllure(2.4) === 2.4), 'allure changée dans la Tour, étage ' + f); }
    await lieu(p, 'maison', 5, 7); ko(await p.evaluate(() => solDe(P.x, P.y) === 'bois' && !map().lit), 'maison'); ko(await p.evaluate(() => { SOL.dir = 'left'; SOL.e = 1; const o = solAllure(1.45); return o > .9 && o < 1.7; }), 'allure en maison');
    // herbes couchées, puis relevées ; feuilles poussées sans partir loin ; réserves bornées après une longue course
    await lieu(p, 'route', 11, 7); const r = await p.evaluate(async () => {
      const D = __aubrumeDebug, m = map(), o = {}; for (const k of ['right', 'left', 'right', 'left']) { keys[k] = keys.run = true; await D.attends(700); keys[k] = false; } keys.run = false; o.couche = ATMO.crush.size; o.g = SOL.g.length; o.max = solMax(); o.tr = SOL.tr.length; o.roue = SOL.roue.length; o.au = SOL.au.length; o.mv = LITMV.length;
      const t = m.lit.findIndex(q => q?.f), q = m.lit[t], w = m.w || m.rows[0].length; for (let i = 0; i < 40; i++) { solPousse(q.l[0].x + 1, q.l[0].y, 'right', 2); for (let j = 0; j < 5; j++) litBouge(); } o.loin = Math.max(...q.l.map(l => Math.hypot(l.x - (l.hx ?? l.x), l.y - (l.hy ?? l.y)))); for (const [k] of ATMO.crush) ATMO.crush.set(k, tick - 2000); await D.attends(200); o.releve = ATMO.crush.size; return o; });
    infos.push(JSON.stringify(r)); ko(r.couche >= 3, 'herbe pas couchée ' + r.couche); ko(r.releve <= 1, 'herbe jamais relevée ' + r.releve); ko(r.g <= r.max && r.tr <= 150 && r.roue <= 320 && r.au <= 140 && r.mv <= 48, 'réserve dépassée'); ko(r.loin < 18, 'feuille partie à ' + r.loin);
    await p.evaluate(() => { SET.part = 0; }); await p.evaluate(async () => { keys.left = true; await __aubrumeDebug.attends(500); keys.left = false; }); ko(await p.evaluate(() => solMax() === 0 && !SOL.g.some(q => q && tick - q.t < 10)), 'des grains malgré les particules coupées'); await p.close();
  };
  await Promise.all([villes(), reste()]); vrai(!maux.length, maux.join('\n     '));
};

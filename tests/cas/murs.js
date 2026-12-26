// Murs de la Tour : chaque étage a ses formes chargées, les coins bouchés ne coupent jamais rien, le plan reste le même d'un appel à l'autre, et le vélo s'anime sans bloquer.
exports.limite = 90;
exports.essai = async ({ joueur, vrai, infos, attends, photo }) => {
  const maux = [], p = await joueur({ niveau: 30, best: 20 });
  const r = await p.evaluate(async () => {
    const o = { faux: [], coins: 0, trees: [], pose: [] };
    for (let fl = 1; fl <= 89; fl++) {
      for (const k of THEMES[fl].trees || []) if (!OBJ[k] || (OBJ[k][0] === 'murs' && !IMG['tiles/murs'].width)) o.trees.push(fl + k); if (fl % 10 === 0) continue;
      for (const seed of [11, 4242, 90210]) {
        const f = genFloor(fl, seed), g = genFloor(fl, seed); if (f.rows.join() !== g.rows.join()) o.faux.push(fl + ' change'); const G = f.rows, op = (x, y) => (G[y]?.[x] ?? 'T') !== 'T', vu = new Set([f.start.join()]), q = [f.start];
        while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!vu.has(k) && op(x + a, y + b)) { vu.add(k); q.push([x + a, y + b]); } } }
        const av = _genMur(fl, seed); let ouv = 0, perdu = 0; const vu2 = new Set([av.start.join()]), q2 = [av.start]; while (q2.length) { const [x, y] = q2.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!vu2.has(k) && (av.rows[y + b]?.[x + a] ?? 'T') !== 'T') { vu2.add(k); q2.push([x + a, y + b]); } } }
        for (const k of vu2) { const [x, y] = k.split(',').map(Number); if (!op(x, y)) ouv++; else if (!vu.has(k)) perdu++; } o.coins += ouv; if (perdu) o.faux.push(`${fl}/${seed} : ${perdu} cases coupées`);
        for (const e of [...f.mobs, ...f.chests, ...(f.npcs || [])]) if (!op(e.x, e.y)) o.pose.push(fl + '/' + seed + ' ' + (e.id || e.sp)); if (!op(...f.stairs)) o.pose.push(fl + ' portail');
      } if (fl % 10 === 1) await __aubrumeDebug.attends(1);
    } return o;
  });
  infos.push(r.coins + ' coins bouchés'); vrai(!r.faux.length && !r.trees.length && !r.pose.length && r.coins > 300, JSON.stringify(r).slice(0, 600));
  // vélo : l'animation dure un quart de seconde et n'empêche pas de repartir
  const v = await p.evaluate(async () => { save.v ||= {}; save.v.velo = { e: 2, p: [] }; (save.v.cos ||= []).push('b1'); __aubrumeDebug.lieu('route'); const D = __aubrumeDebug; await D.passer(2500); await D.attends(300); const o = {}, x0 = [P.x, P.y].join(); veloBascule(); o.on = veloOn(); o.an = tick - VELO.an < 4; const d = Object.keys(DIRS).find(d => walkable(P.x + DIRS[d][0], P.y + DIRS[d][1])); keys[d] = true; await D.attends(400); keys[d] = false; o.bouge = [P.x, P.y].join() !== x0; await D.attends(300); veloBascule(); o.off = !veloOn(); await D.attends(100); return o; });
  vrai(v.on && v.an && v.bouge && v.off, 'vélo ' + JSON.stringify(v)); await photo(p, 'velo-descente'); await p.close();
};

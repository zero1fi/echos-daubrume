// Anti-contournement, étages 4 à 89, plusieurs graines, avec les vraies collisions du jeu (joueur, Échos, coffres, dresseurs) :
// gardiens en place = portail inatteignable ; un seul gardien battu = toujours inatteignable ; tous battus = portail et coffres atteignables.
exports.limite = 110;
exports.essai = async ({ joueur, vrai, infos }) => {
  const bande = async (a, b) => { const p = await joueur({ best: 89, niveau: 60 }), tot = { plans: 0, gates: 0, fautes: [] };
    for (let fl = a; fl <= b; fl += 4) { const r = await p.evaluate(async ([a, b]) => { const out = { plans: 0, gates: 0, fautes: [] }, D = __aubrumeDebug; store = () => {}; music = () => {};
      for (let fl = a; fl <= b; fl++) { if (THEMES[fl].boss || fl === 30) continue; for (let s = 1; s <= 10; s++) {
        save.dun = { fl, seed: s * 7919 + fl, gone: [] }; save.map = 'donjon'; buildFloor(); Object.assign(P, { x: DG.start[0], y: DG.start[1], tx: DG.start[0], ty: DG.start[1] }); out.plans++;
        const G = DG.mobs.filter(o => o.gate), st = DG.stairs + '', M = DG.mobs; out.gates += G.length; const f = t => out.fautes.push(`étage ${fl} graine ${s} : ${t}`);
        if (G.some(o => o.sad || o.tame || o.ghost || o.amb || o.calm || o.guard || !o.still)) f('gardien qu\'on peut écarter sans combat');
        const mobiles = M.filter(o => !o.gate && !o.guard && !o.still); DG.mobs = M.filter(o => !mobiles.includes(o)); // ceux qui bougent ne barrent rien de façon sûre
        const va = sans => { const g = DG.mobs; DG.mobs = g.filter(o => !sans.includes(o)); const v = D.atteint(); DG.mobs = g; return v; };
        if (va([]).has(st)) f('portail atteint sans combat'); for (const o of G) if (va([o]).has(st)) f('portail atteint avec un seul combat');
        const tout = va(G); if (!tout.has(st)) f('portail inaccessible même gardiens battus'); for (const c of DG.chests) if (![[0, 1], [1, 0], [0, -1], [-1, 0]].some(([x, y]) => tout.has((c.x + x) + ',' + (c.y + y)))) f('coffre inaccessible');
        DG.mobs = M; } await D.attends(0); } return out; }, [fl, Math.min(b, fl + 3)]);
      tot.plans += r.plans; tot.gates += r.gates; tot.fautes.push(...r.fautes); } return tot; };
  const l = await Promise.all([bande(4, 24), bande(25, 46), bande(47, 68), bande(69, 89)]), F = l.flatMap(x => x.fautes);
  infos.push(`${l.reduce((a, x) => a + x.plans, 0)} étages, ${l.reduce((a, x) => a + x.gates, 0)} gardiens de passage, ${F.length} faute(s)`, ...F.slice(0, 12)); vrai(!F.length, F.length + ' faute(s)');
};

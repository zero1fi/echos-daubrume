// Village de départ : tout est atteignable, les anciennes positions restent libres, photos. Puis le guide du premier jour en entier.
exports.limite = 75;
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const p = await joueur({ map: 'bourg', x: 6, y: 8, best: 0, niveau: 6, equipe: ['braisille'], deuil: false });
  await p.evaluate(() => { window.TXT_SPD = 40; }); await attends(2000); await photo(p, 'village-arrivee');
  const r = await p.evaluate(() => {
    const D = __aubrumeDebug, m = MAPS.bourg, vu = new Set(D.atteint()), libre = []; const pres = (x, y) => [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 0]].some(([a, b]) => vu.has((x + a) + ',' + (y + b)));
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (WALK.includes(m.rows[y][x]) && !m.block.has(x + ',' + y) && !vu.has(x + ',' + y) && !npcAt(x, y)) libre.push([x, y]);
    const f = []; for (const n of NPCS.bourg) { if (m.block.has(n.x + ',' + n.y)) f.push('PNJ dans un objet : ' + n.name); if (!pres(n.x, n.y)) f.push('PNJ inaccessible : ' + n.name); }
    for (const [d, a] of Object.entries(m.doors)) if (!a.startsWith('vb_') && !a.startsWith('v_gate') && !pres(...d.split(',').map(Number))) f.push('porte fermée : ' + a); for (const a of new Set(Object.values(m.doors))) if (!['ysolde', 'home'].includes(a) && !BUILD_ACT[a]) f.push('sans suite : ' + a);
    for (const [x, y] of [[6, 8], [18, 8], [6, 9], [12, 9], [12, 12], [9, 9], [9, 11], [19, 13], [1, 9], [22, 9], [11, 1], [12, 1]]) if (!WALK.includes(m.rows[y][x]) || m.block.has(x + ',' + y)) f.push('ancienne position prise : ' + x + ',' + y);
    const av = LUMIERES.filter(([x, y]) => m.block.has(x + ',' + y)).length; return { f, poches: libre, lum: av, taille: [m.w, m.h] };
  });
  infos.push(JSON.stringify(r)); for (const [n, x, y] of [['place', 12, 18], ['place2', 12, 26], ['jardin', 12, 32]]) { await p.evaluate(([x, y]) => __aubrumeDebug.lieu('bourg', x, y), [x, y]); await attends(900); await photo(p, 'village-' + n); }
  for (const id of ['vi_epicerie', 'vi_veillee']) { await p.evaluate(id => __aubrumeDebug.lieu(id), id); await attends(900); await photo(p, id); }
  vrai(!r.f.length, r.f.join(' | ')); vrai(r.poches.length < 12, 'cases enfermées : ' + r.poches.join(' '));
  // guide : on suit les points dorés, comme un joueur
  await p.evaluate(() => { __aubrumeDebug.lieu('bourg', 6, 8); guideStart(); }); await attends(900); await photo(p, 'guide-1'); const vues = []; const t0 = Date.now(); let fig = 0;
  while (Date.now() - t0 < 45000) {
    const s = await p.evaluate(() => { const g = save.guide; if (!g) return { fin: 1, map: save.map }; if (msg) { finishMsg(); return {}; } if (infoOpen()) { closeWin(); return {}; } if (lock || P.moving || P.path?.length) return {}; const e = g.e, q = GUIDE[e];
      if (['bag', 'team', 'map'].includes(q.fait)) { if (!g.f[q.fait]) openInfo(q.fait); } else if (GD.pts.length) { const [x, y] = GD.pts.at(-1); P.path = findPath(x, y, false); if (GD.but2) P.goal = GD.but2; } else if (GD.but2) { P.dir = dirTo(GD.but2[0] - P.x, GD.but2[1] - P.y) || P.dir; interact(); } if (save.map === 'bourg' && e === 8 && P.y <= 1) { keys.up = 1; setTimeout(() => keys.up = 0, 400); } if (save.map === 'maison' && P.y >= 8 && !GD.but2) { keys.down = 1; setTimeout(() => keys.down = 0, 300); } return { e, pos: [save.map, P.x, P.y], pts: GD.pts.length }; });
    if (s.e != null && vues.at(-1) !== s.e) vues.push(s.e); if (s.e === 2 && !fig) { fig = 1; await attends(700); await photo(p, 'guide-3'); } if (s.fin) { vrai(s.map === 'route', 'fini ailleurs : ' + s.map); break; } await attends(120); if (Date.now() - t0 > 44000) vrai(0, 'guide bloqué ' + JSON.stringify(s));
  }
  infos.push('étapes du guide : ' + vues.join(' ')); 
  await p.evaluate(() => { __aubrumeDebug.lieu('bourg', 6, 8); guideStart(); }); await attends(500); await p.locator('#guide button').click(); vrai(await p.evaluate(() => !save.guide && !document.querySelector('#guide.on')), 'le guide ne se passe pas');
};

// Portes des cinq villes et vie dans les pièces : on entre, on ressort sur la même case, le toit montre la bonne pièce, le service et la clientèle ne bloquent personne.
exports.limite = 90;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  const visite = async (p, ville, acts) => {
    await p.evaluate(v => __aubrumeDebug.lieu(v), ville); await p.evaluate(() => __aubrumeDebug.passer(2500));
    for (const act of acts) {
      const d = await p.evaluate(a => { const o = map().all.find(o => o.act === a); if (!o || !porteGeo(o)) return null; P.x = P.tx = o.x + o.door[0]; P.y = P.ty = o.y + o.h; P.prog = 0; P.moving = false; P.path = null; P.dir = 'up'; return [P.x, P.y]; }, act); if (!d) { ko(0, ville + ' : pas de porte ' + act); continue; }
      await attends(250); await p.evaluate(() => { window.toitVu = 0; const f = toitPeint; if (!window.__t) { window.__t = 1; toitPeint = o => { const c = f(o); if (c) toitVu = c.height; return c; }; } interact(); });
      await p.waitForFunction(() => map().inside, null, { timeout: 7000 }).catch(() => ko(0, 'pas entré ' + act)); ko(await p.evaluate(() => toitVu > 60), 'toit fermé ' + act); await p.waitForFunction(() => !PORTE.a, null, { timeout: 4000 }); await p.evaluate(() => __aubrumeDebug.passer(6000));
      ko(await p.evaluate(() => !P.dy && (P.al ?? 1) === 1 && walkable(P.x, P.y) && !CAM.porte), 'arrivée dans ' + act); await p.waitForFunction(() => !lock, null, { timeout: 5000 });
      await p.evaluate(() => { P.path = [[P.x, P.y + 1]]; }); await p.waitForFunction(() => !map().inside && !lock && !PORTE.a, null, { timeout: 7000 }).catch(() => ko(0, 'pas ressorti ' + act)); const s = await p.evaluate(() => [P.x, P.y, P.dir, P.dy || 0, document.querySelector('#floortitle').className].join()); ko(s === [...d, 'down', 0, ''].join(), `sortie de ${act} : ${s} au lieu de ${d}`);
    }
  };
  const a = async () => { const p = await joueur({ niveau: 30, best: 20 }); await p.evaluate(() => { save.v ||= {}; (save.v.g ||= {}).o = 1; }); await visite(p, 'v_valombre', ['vi_guilde', 'vi_pain', 'v_cafe', 'vi_archives']); await visite(p, 'v_ondee', ['vi_auberge', 'v_cafe']); await p.close(); };
  const b = async () => { const p = await joueur({ niveau: 30, best: 20 }); await visite(p, 'v_sylve', ['vi_souche', 'vi_sylve0', 'v_cafe']); await visite(p, 'v_azur', ['vi_taille', 'vi_obs']); await visite(p, 'v_feste', ['vi_loge', 'vi_voyante']); await p.close(); };
  const c = async () => {
    const p = await joueur({ niveau: 30, best: 20 });
    // café : le service passe de table en table, ne reste jamais dans le passage, et les bonnes personnes répondent
    await p.evaluate(() => __aubrumeDebug.lieu('cafe', 13, 14, 'up')); await p.evaluate(() => __aubrumeDebug.passer(4000)); const r = await p.evaluate(async () => { const o = { cases: new Set(), assis: 0, mur: 0, servi: 0 }, n0 = map().viv.chaud.size; for (let i = 0; i < 130; i++) { await __aubrumeDebug.attends(100); for (const n of npcs()) if (n.id === 'nina' || n.id === 'paulo') { o.cases.add(n.id + n.x + ',' + n.y); if (map().viv.places.has(n.x + ',' + n.y)) o.assis++; if (map().block.has(n.x + ',' + n.y) || map().rows[n.y][n.x] !== '.') o.mur++; } o.servi = Math.max(o.servi, map().viv.chaud.size - n0); } return { ...o, cases: o.cases.size }; });
    infos.push('service ' + JSON.stringify(r)); ko(r.cases > 12 && !r.assis && !r.mur && r.servi > 0, 'service ' + JSON.stringify(r)); await photo(p, 'interieurs-cafe');
    // boutique : quelqu'un entre, va au comptoir, repart ; on peut lui passer au travers ; rien ne reste en partant
    await p.evaluate(() => __aubrumeDebug.lieu('vi_epicerie', 2, 7, 'up')); await p.evaluate(() => __aubrumeDebug.passer(3000)); await p.evaluate(() => { INTV.t = 0; }); await p.waitForFunction(() => INTV.vis?.et === 1, null, { timeout: 9000 }).catch(() => ko(0, 'personne au comptoir')); await photo(p, 'interieurs-boutique');
    ko(await p.evaluate(() => { const v = INTV.vis; return v && IMG['walk/' + v.skin]?.width > 0 && walkable(v.x, v.y); }), 'client invisible ou bloquant'); await p.evaluate(() => { INTV.vis.fin = 0; }); await p.waitForFunction(() => !INTV.vis, null, { timeout: 9000 }).catch(() => ko(0, 'client resté')); ko(await p.evaluate(() => !NPCS.vi_epicerie.some(n => n.vis)), 'client oublié dans la liste');
    await p.evaluate(() => { INTV.t = 0; }); await p.waitForFunction(() => INTV.vis, null, { timeout: 5000 }); await p.evaluate(() => __aubrumeDebug.lieu('bourg')); await attends(200); ko(await p.evaluate(() => !INTV.vis && !NPCS.vi_epicerie.some(n => n.vis) && !JSON.stringify(save).includes('"vis"')), 'client gardé après la sortie');
    // comptoir : le cadre prend la personne qui sert, même de biais
    await p.evaluate(() => __aubrumeDebug.lieu('vi_auberge')); await p.evaluate(() => __aubrumeDebug.passer(3000)); ko(await p.evaluate(() => { const m = map(), o = m.objs.filter(o => /counter/.test(o.k)).pop(); P.x = P.tx = o.x; P.y = P.ty = o.y + 1; P.dir = 'up'; interact(); return !!CAM.npc && !CAM.npc.vis; }), 'comptoir sans personne'); await p.close();
  };
  const passant = async () => { const p = await joueur({ niveau: 30, best: 20 }); await p.evaluate(() => __aubrumeDebug.lieu('v_valombre')); await p.evaluate(() => __aubrumeDebug.passer(2500)); // face à la porte, quelqu'un à côté : on entre quand même
    await p.evaluate(() => { const o = map().all.find(o => o.act === 'v_cafe'); P.x = P.tx = o.x + o.door[0]; P.y = P.ty = o.y + o.h; P.path = null; P.moving = false; P.dir = 'up'; (NPCS[save.map] ||= []).push({ id: 'pas1', name: 'Passant', skin: 'miner', x: P.x - 1, y: P.y, dir: 'down', lines: ['Bonjour.'] }); window.VUP = npcAt(P.x - 1, P.y)?.id; interact(); });
    ko(await p.evaluate(() => VUP === 'pas1'), 'passant absent'); await p.waitForFunction(() => map().inside, null, { timeout: 7000 }).catch(() => ko(0, 'un passant empêche d’entrer')); await p.close(); };
  await Promise.all([a(), b(), c()]); await passant(); vrai(!maux.length, maux.join('\n     '));
};

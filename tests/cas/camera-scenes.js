// Caméra de combat, gardien, capture, évolution, points de vue : le bon plan au bon moment, retour exact au repos, HUD et boutons immobiles, tout coupé en animations réduites.
exports.limite = 90;
exports.essai = async ({ joueur, vrai, attends, infos, photo }) => {
  const maux = [], ko = (ok, t) => { if (!ok) maux.push(t); };
  const combat = async () => {
    const p = await joueur({ niveau: 40, best: 20 }); await p.evaluate(() => { window.TXT_SPD = 40; __aubrumeDebug.lieu('bourg'); }); await attends(300);
    const etat = () => p.evaluate(() => ({ plan: BCAM.plan, z: +BCAM.z.toFixed(3), css: BCAM.css, r: [...document.querySelectorAll('#battle .plate, #battle button')].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round).join(); }).join('|') }));
    // un combat posé à la main : on teste l'image, pas les règles
    await p.evaluate(() => { const f = mkMon(save.team[0].id, 40), me = save.team[0]; openBattle(); B = { me, foe: f, foeTeam: [f], mi: 0, fi: 0, boss: 1, bg: Object.keys(IMG).find(k => k.startsWith('bg/')).slice(3), t0: tick, anim: {}, st: { me: { atk: 0, def: 0 }, foe: { atk: 0, def: 0 } }, dh: { me: me.hp, foe: f.hp }, turns: 1 }; mode = 'battle'; });
    const plan = async (nom, js, ms, zmin, img) => { await p.evaluate(js); await attends(ms); const e = await etat(); ko(e.plan === nom && e.z >= zmin, `${nom} : ${e.plan} ${e.z}`); if (img) await photo(p, 'scene-' + nom); return e; };
    const r0 = (await plan('gardien', '0', 1150, 1.2, 1)).r; await attends(2300); let e = await etat(); ko(e.plan === '' && e.css === '', 'repos ' + JSON.stringify(e).slice(0, 120));
    const memes = async t => ko((await etat()).r === r0, 'le HUD a bougé : ' + t);
    await plan('attaque', "B.anim.lunge = { side: 'me', t: tick }", 230, 1.02); await memes('attaque');
    await p.evaluate(() => { B.anim.hit = { side: 'foe', t: tick, type: 'feu' }; hitNum('foe', '-' + Math.round(stat(B.foe, 'hp') * .5)); }); await attends(60); const s1 = await p.evaluate(() => [BCAM.amp, /translate\((?!0\.0px)/.test(BCAM.css)]); ko(s1[0] === 3 && s1[1], 'secousse ' + s1); await memes('coup'); await photo(p, 'scene-coup');
    await plan('charge', "B.charged = 'combo'", 1500, 1.07); await plan('colere', 'B.charged = 0; B.phase2 = 1', 600, 1.1); await attends(500);
    await plan('ko', "B.anim.faint = { side: 'foe', t: tick }", 500, 1.08); await p.evaluate(() => { B.anim = {}; }); await attends(900);
    await plan('capture', 'B.lant = true; B.hideFoe = true; B.anim.shake = tick', 900, 1.18, 1); const z1 = (await etat()).z; await p.evaluate(() => { B.anim.shake = tick; }); await attends(900); ko((await etat()).z > z1 + .03, 'la lanterne ne se rapproche pas'); await p.evaluate(() => { B.lant = false; B.hideFoe = false; }); await attends(2200); e = await etat(); ko(e.css === '', 'après la capture ' + e.css);
    // secousses légères, coupées, animations réduites
    const force = v => p.evaluate(async v => { if (v === 'calme') SET.calme = true; else { delete SET.calme; SET.secousse = v; } B.anim.hit = { side: 'me', t: tick, type: 'feu' }; hitNum('me', '-9999'); let m = 0; for (let i = 0; i < 12; i++) { await new Promise(requestAnimationFrame); const a = /^translate\((-?[\d.]+)px/.exec(BCAM.css); m = Math.max(m, a ? Math.abs(+a[1]) : 0); } B.nums = []; return m; }, v);
    const f = []; for (const v of [undefined, 'douce', false, 'calme']) { f.push(await force(v)); await attends(350); } infos.push('secousses ' + f.join(' ')); ko(f[0] > f[1] && f[1] > 0 && !f[2] && !f[3], 'force des secousses ' + f);
    await p.evaluate(() => { B.lant = true; }); await attends(300); ko((await etat()).css === '', 'caméra en animations réduites'); await p.evaluate(() => { SET.calme = false; SET.secousse = undefined; B = null; E = { from: save.team[0].id, to: save.team[0].id, t0: tick }; });
    await attends(2600); e = await etat(); ko(e.plan === 'evolution' && e.z > 1.2, 'évolution ' + e.z); await photo(p, 'scene-evolution'); await p.evaluate(() => { E = null; closeBattle(); }); await attends(300); ko(await p.evaluate(() => mode === 'world' && !battleOpen()), 'retour au monde'); await p.close();
  };
  const monde = async () => {
    const p = await joueur({ niveau: 30, best: 20 });
    for (const v of ['v_valombre', 'v_ondee', 'v_sylve', 'v_azur', 'v_feste']) {
      await p.evaluate(v => __aubrumeDebug.lieu(v), v); await p.evaluate(() => __aubrumeDebug.passer(2500)); await p.evaluate(() => { CAM.arret = 99; vueIci(); });
      const o = await p.evaluate(() => { for (const o of map().vues || []) for (let dy = 1; dy < 4; dy++) for (const dx of [0, 1, -1, 2]) { const x = o.x + (o.w >> 1) + dx, y = o.y + o.h - 1 + dy; if (walkable(x, y) && !npcAt(x, y)) { P.x = P.tx = x; P.y = P.ty = y; P.prog = 0; P.path = null; P.moving = false; CAM.arret = 0; return [o.label || o.k || o.act, x, y]; } } return null; });
      if (!o) { ko(0, v + ' : pas de point de vue'); continue; } await p.waitForFunction(() => CAM.etat === 'vue' && CAM.ze === CAM.zt, null, { timeout: 6000 }).catch(() => ko(0, v + ' : vue absente')); await attends(1500); await photo(p, 'vue-' + v);
      const r = await p.evaluate(() => { const Zz = CAM.ze / Z, sx = (P.x * 16 + 8) * Z - cam.x, sy = (P.y * 16 + 8) * Z - cam.y, q = cv.getBoundingClientRect(); const t = screenToTile({ clientX: q.left + sx * q.width / cv.width, clientY: q.top + sy * q.height / cv.height }); return { et: CAM.etat, ze: CAM.ze, z0: CAM.z0, vu: sx > cv.width * .2 && sx < cv.width * .8 && sy > cv.height * .15 && sy < cv.height * .85, clic: t && t[0] === P.x && t[1] === P.y }; });
      infos.push(v + ' ' + o[0] + ' ' + JSON.stringify(r)); ko(r.vu && r.clic && Number.isInteger(r.ze) && r.ze < r.z0, v + ' ' + JSON.stringify(r));
      const c0 = await p.evaluate(() => [CAM.x, CAM.y].map(Math.round).join()); await p.evaluate(() => { openWin('Sac'); lock = Math.max(1, +lock); }); await attends(500); ko(await p.evaluate(c => [CAM.x, CAM.y].map(Math.round).join() === c, c0), v + ' : la caméra bouge sous une fenêtre'); await p.evaluate(() => { closeWin(); lock = 0; });
      await p.evaluate(() => { const d = Object.entries(DIRS).find(([, [a, b]]) => walkable(P.x + a, P.y + b)); P.path = [[P.x + d[1][0], P.y + d[1][1]]]; }); await attends(150); ko(await p.evaluate(() => CAM.etat !== 'vue'), v + ' : reste en vue en marchant');
    }
    await p.evaluate(() => __aubrumeDebug.lieu('v_ondee')); await p.evaluate(() => __aubrumeDebug.passer(2500)); const e = await p.evaluate(() => { const l = []; pluieEnts(l); eauEnts(l); return l.length; }); infos.push('parapluies et eau ' + e); ko(e > 1, 'aucun parapluie');
    await p.evaluate(() => openBigMap()); const z = await p.evaluate(() => [CM.z, CM.zt]); await attends(1200); ko(z[0] > z[1] && await p.evaluate(() => CM.z === CM.zt), 'carte ' + z); await p.close();
  };
  await Promise.all([combat(), monde()]); vrai(!maux.length, maux.join('\n     '));
};

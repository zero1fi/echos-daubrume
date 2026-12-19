// Images par seconde simulées : temps de dessin moyen d'une image, village, villes et étages sous la pluie. Budget : 16 ms.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos }) => {
  const p = await joueur({ niveau: 60, best: 89 }); const r = await p.evaluate(async () => { const D = __aubrumeDebug, out = {}; GFX.pick = 'high'; setGfx('high');
    const mes = async (n, f) => { f(); await D.passer(1500); await D.attends(500); let t = 0, mx = 0; for (let i = 0; i < 50; i++) { update(); tick++; const a = performance.now(); draw(); g.getImageData(0, 0, 1, 1); const d = performance.now() - a; t += d; mx = Math.max(mx, d); if (i % 10 === 9) await D.attends(5); } out[n] = [+(t / 50).toFixed(1), +mx.toFixed(1)]; };
    await mes('village', () => D.lieu('bourg', 12, 18)); for (const c of Object.keys(VILLES)) await mes(c, () => D.lieu('v_' + c)); for (const f of [4, 14, 24, 34, 44, 54, 64, 74, 84]) await mes('étage ' + f, () => D.etage(f)); return out; });
  infos.push(JSON.stringify(r)); const lents = Object.entries(r).filter(([, v]) => v[0] > 24); vrai(!lents.length, 'lents : ' + JSON.stringify(lents));
};

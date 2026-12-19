// Fuir à la chaîne : la chance baisse à chaque fuite (100, 85, 70, 55, 50 %), même face à un Écho de son niveau, puis remonte avec le temps.
exports.essai = async ({ joueur, vrai, infos }) => {
  const p = await joueur({ niveau: 60, best: 89 }); const r = await p.evaluate(async () => { const D = __aubrumeDebug, l = []; D.etage(5); save.fleeN = 0; D.combat('sauvage'); const t0 = performance.now(); while (!(B?.me && B.foe) && performance.now() - t0 < 6000) await D.attends(50); for (let i = 0; i < 5; i++) { save.fleeN = i; save.fleeT = Date.now(); l.push(Math.round(fuiteChance() * 100)); } save.fleeT = Date.now() - 121000; l.push(Math.round(fuiteChance() * 100)); return l; });
  infos.push(r.join()); vrai(r.join() === '100,85,70,55,50,70', 'chances inattendues : ' + r);
};

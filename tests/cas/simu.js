// Simulations (sim.js, simquetes.js) : gardiens 10 à 80, équipe faible, normale, préparée. Préparée : autour d'un combat sur deux ou mieux, jamais perdu d'avance ni gagné d'office.
exports.limite = 75;
exports.essai = async ({ joueur, vrai, infos }) => {
  const un = async (fls, n) => { const p = await joueur({ niveau: 40, best: 89 }); return p.evaluate(async ([fls, n]) => { await new Promise((r, j) => { const e = document.createElement('script'); e.src = 'sim.js'; e.onload = r; e.onerror = j; document.head.append(e); }); const out = []; for (const fl of fls) for (const pr of ['faible', 'normale', 'préparée']) out.push([fl, pr, await simRun(fl, pr, n)]); return out; }, [fls, n]); };
  const r = (await Promise.all([un([10, 20], 120), un([30, 40], 120), un([50, 60], 120), un([70, 80], 120)])).flat(); for (const [fl, p, x] of r) infos.push(`${fl} ${p} ${JSON.stringify(x)}`);
};

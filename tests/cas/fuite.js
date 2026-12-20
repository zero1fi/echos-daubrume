// Fuir pour de vrai, avec le bouton Fuite, devant un Écho sauvage puis devant un gardien de passage, à plusieurs étages.
exports.limite = 100;
exports.essai = async ({ joueur, vrai, infos }) => {
  const suite = async (fls, niveau) => { const p = await joueur({ niveau, best: 89 });
    for (const fl of fls) for (const genre of ['sauvage', 'passage']) {
      const r = await p.evaluate(async ([fl, genre]) => {
        const D = __aubrumeDebug; D.soigner(); D.etage(fl); save.fleeT = 0; if (!D.combat(genre)) return { rien: 1 };
        const o = D.cible; let n = 0, textes = []; const t0 = performance.now();
        while (performance.now() - t0 < 14000) {
          const e = await D.passer(1500, l => { const i = l.findIndex(t => /^(Fuite|Run)\b/.test(t)); if (i >= 0) { n++; Math.random = () => .01; // réussite forcée : l'échec, qui ferme la fuite pour ce combat, est dans bugs.js
            for (const m of save.team) m.hp = Math.max(m.hp, 1); return i; } const c = l.findIndex(t => /^(Combattre|Fight)/.test(t)); return c >= 0 ? c : 0; });
          D.graine(null); textes.push(...e.textes); if (!B && !lock) break;
        }
        const tk = tick; await D.attends(1500); const reprise = !!B || lock > 0;
        return { n, reprise, fini: !B && !lock, map: save.map, la: DG?.mobs.includes(o), textes: textes.filter(t => /fui|brume bloque|Impossible|garde/i.test(t)).slice(-3) };
      }, [fl, genre]);
      if (r.rien) { infos.push(`${fl} ${genre} : aucun`); continue; }
      infos.push(`${fl} ${genre} N.${niveau} : ${r.n} essai(s), ${r.fini ? 'sorti' : 'BLOQUE'}, ${r.map}, ${r.reprise ? 'REATTAQUE, ' : ''}${r.la ? 'Écho resté' : 'Écho parti'} ${r.textes.join(' / ')}`);
      if (r.fini) vrai(r.la === (genre === 'passage') && !r.reprise, `étage ${fl} ${genre} : ${r.la ? 'Écho resté après la fuite' : 'garde du passage parti'}${r.reprise ? ', réattaque' : ''}`);
      vrai(r.fini, `étage ${fl} ${genre} : impossible de sortir du combat`);
    } };
  await Promise.all([suite([2, 5, 13, 27, 38], 20), suite([44, 58, 66, 78, 86], 60), suite([22, 47, 73, 84], 12)]);
};

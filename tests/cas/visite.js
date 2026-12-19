// Visite guidée : photos des zones retouchées. Voir captures/<PRE>-*.png
exports.limite = 110;
exports.essai = async ({ joueur, infos, attends, photo }) => {
  const pre = process.env.PRE || 'visite';
  const L = [['maison', 'maison', 6, 7], ['bourgporte', 'bourg', 18, 9], ['epicerie', 'vi_epicerie', 4, 5], ['veillee', 'vi_veillee', 6, 5], ['cafe', 'cafe', 13, 9], ['ondee', 'v_ondee', 0, 0], ['sylve', 'v_sylve', 0, 0], ['halte', 'halte', 8, 8], ['guilde', 'vi_guilde', 11, 9]];
  const un = async l => { const p = await joueur({ niveau: 40, best: 89, deuil: false }); for (const [n, id, x, y] of l) { await p.evaluate(([id, x, y]) => { const D = __aubrumeDebug; D.lieu(id, x || undefined, y || undefined); }, [id, x, y]); await attends(3800); await photo(p, pre + '-' + n); } };
  await Promise.all([un(L.slice(0, 5)), un(L.slice(5))]);
};

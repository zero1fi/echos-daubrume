// L'histoire s'arrête à l'étage 89 : portail éteint, rien n'ouvre le 90, quêtes et objectif cohérents. Une vieille partie au 92 garde son accès.
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos, photo }) => {
  const un = async (best, ckpt) => { const p = await joueur({ niveau: 70, best }); const r = await p.evaluate(async ckpt => {
    const D = __aubrumeDebug, o = {}; window.TXT_SPD = 40; save.ckpt = ckpt; o.ouverte = suiteOuverte(); D.etage(89); for (const n of npcs()) if (n.trainer) save.flags[n.id] = 1; const t0 = performance.now(); const sc = script(stairsEvent);
    const r = await D.passer(15000, l => { o.menu ||= l.join(' | '); const i = l.findIndex(t => /Rentrer au village|Monter à l'étage 90/.test(t)); return Math.max(0, i); }); o.textes = r.textes.slice(0, 4); o.map = save.map; o.etage = DG?.fl; o.away = save.away?.fl; o.equipe = save.team.length;
    if (!o.ouverte) { D.fermer(); script(() => goFloor(90)); const q = await D.passer(4000); o.apres = [save.map, q.textes.at(-1)]; o.but = goalText(); o.quetes = questList().main.slice(-2); } return o; }, ckpt); if (!r.ouverte) { await p.evaluate(() => openInfo('quest')); await new Promise(r => setTimeout(r, 400)); await photo(p, 'suite-quetes'); } return r; };
  const [a, b] = await Promise.all([un(89, 80), un(92, 90)]); infos.push(JSON.stringify(a), JSON.stringify(b));
  vrai(!a.ouverte && a.map === 'bourg' && a.apres[0] === 'bourg' && a.away === 89 && a.equipe === 6, 'le 89 ne ferme pas bien'); vrai(/89/.test(a.but) && !/100/.test(JSON.stringify(a.quetes)), 'quêtes ou objectif'); vrai(b.ouverte && b.etage === 90, "l'ancienne partie a perdu son accès");
};

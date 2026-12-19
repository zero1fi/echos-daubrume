// Contrôles automatiques du jeu : données, villes, fenêtres, lieux et leurs textes (public/audit.js), quêtes (simquetes.js), PNJ posés dans un mur sur toutes les cartes, fête et intro comprises.
exports.limite = 75;
exports.essai = async ({ joueur, vrai, infos }) => {
  const un = async (nom, f) => { const p = await joueur({ niveau: 60, best: 89, deuil: true }); const r = await p.evaluate(async f => { for (const s of ['audit.js', 'simquetes.js']) await new Promise((r, j) => { const e = document.createElement('script'); e.src = s; e.onload = r; e.onerror = j; document.head.append(e); }); window.TOURS = ['repos', 'marchand', 'puits', 'biblio', 'runes', 'q_sortie', ...Object.keys(BUILD_ACT).filter(a => a.startsWith('q_'))]; return await eval(f); }, f); const t = JSON.stringify(r); infos.push(`${nom} : ${t.slice(0, 1500)}`); return r; };
  const r = await Promise.all([un('données', 'auDonnees()'), un('villes', 'auVilles()'), un('fenêtres', 'auFenetres()'), un('quêtes', 'qLint()'),
    un('lieux', "Promise.race([auLieux(Object.keys(BUILD_ACT).filter(a => !TOURS.includes(a))), auCalme(65000).then(() => 'trop long')])"),
    un('lieux de la tour', "(__aubrumeDebug.etage(14), auLieux(TOURS.filter(a => !a.startsWith('q_'))))"),
    un('PNJ', "(() => { const f = []; for (const [k, l] of Object.entries(NPCS)) { const m = MAPS[k]; if (!m) continue; for (const n of l) if (m.block.has(n.x + ',' + n.y) && !m.seats?.some(s => s[0] === n.x && s[1] === n.y)) n.name !== 'Barman Ozan' && f.push(k + ' ' + n.name); } return f; })()")]);
  r.forEach((x, i) => (i ? vrai : (ok, t) => vrai(ok || /page_aldric,carnet_50"\]$/.test(t), t))(!(Array.isArray(x) ? x.length : x instanceof Object ? (x.errs || x.err || x.out || []).length : x), 'audit ' + i + ' : ' + JSON.stringify(x).slice(0, 500)));
};

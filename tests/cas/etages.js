// Étages 1 à 89 : une photo de l'arrivée de chaque étage, réunies en planches. captures/<PRE>-etages-<n>.png
exports.limite = 115;
exports.essai = async ({ joueur, infos, attends }) => {
  const pre = process.env.PRE || 'visite', fs = require('fs'), path = require('path'), L = (process.env.ETAGES || '').split(',').filter(Boolean).map(Number), tous = L.length ? L : Array.from({ length: 89 }, (_, i) => i + 1);
  const un = async k => { const p = await joueur({ niveau: 60, best: 89, deuil: false }, { taille: { width: 960, height: 640 } }); await p.evaluate(() => { document.querySelector('#hud').style.display = 'none'; window.D = __aubrumeDebug; window.PL = null; });
    const l = tous.filter((_, i) => i % 3 === k), cols = 5; await p.evaluate(n => { PL = mkCanvas(5 * 384, Math.ceil(n / 5) * 256); }, l.length);
    for (const [i, fl] of l.entries()) { await p.evaluate(fl => { D.etage(fl); DG.mobs.length = 0; P.hide = true; window.T0 = tick; }, fl); await attends(300); await p.waitForFunction(() => tick > T0 + 6); // l'étage est redessiné, pas seulement construit
     
      await p.evaluate(([i, fl]) => { D.fermer(); const x = PL.getContext('2d'); x.imageSmoothingEnabled = false; const X = i % 5 * 384, Y = (i / 5 | 0) * 256; x.drawImage(cv, 0, 0, cv.width, cv.height, X, Y, 382, 254); x.fillStyle = '#000'; x.fillRect(X, Y, 34, 18); x.fillStyle = '#fff'; x.font = '15px monospace'; x.fillText(fl, X + 4, Y + 14); }, [i, fl]); }
    const u = await p.evaluate(() => PL.toDataURL()); fs.writeFileSync(path.join(__dirname, '../../captures', `${pre}-etages-${k}.png`), Buffer.from(u.split(',')[1], 'base64')); };
  await Promise.all([un(0), un(1), un(2)]);
};

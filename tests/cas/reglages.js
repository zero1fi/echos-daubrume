// Petit PC, Moyen, Gros PC : taille des pixels, panneaux dans l'écran, textes entiers, images par seconde
exports.limite = 100;
exports.essai = async ({ joueur, vrai, infos, attends, photo }) => { const ko = [];
  const un = async (w, h) => { const p = await joueur({ niveau: 40, best: 89, deuil: false }, { taille: { width: w, height: h } });
    for (const q of ['low', 'mid', 'high']) { await p.evaluate(q => { SET.gfx = q; setGfx(q); __aubrumeDebug.etage(34); }, q); await attends(1800); for (let i = 0; i < 4; i++) { await p.evaluate(() => { if (msg) press('a'); __aubrumeDebug.fermer(); }); await attends(120); }
      const r = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); while (performance.now() - t0 < 1500) { await new Promise(requestAnimationFrame); n++; }
        const out = []; for (const e of document.querySelectorAll('#lcol > *, #party > *, #side .btn, #mini, #goal')) { const b = e.getBoundingClientRect(); if (b.width && (b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.left < -1 || b.top < -1)) out.push(e.id || e.className); if (e.scrollWidth > e.clientWidth + 2) out.push('coupé ' + (e.id || e.className)); } return { z: Z, cv: cv.width + 'x' + cv.height, cases: +(cv.height / Z / 16).toFixed(1), pix: +(Z * innerHeight / cv.height).toFixed(2), rendu: getComputedStyle(cv).imageRendering, out: [...new Set(out)] }; });
      if (r.out.length) ko.push(`${w}x${h} ${q} : ${r.out}`); if (r.cases < 10 || r.cases > 18) ko.push(`${w}x${h} ${q} : ${r.cases} cases de haut`); infos.push(`${w}x${h} ${q} ${JSON.stringify(r)}`); await photo(p, `gfx-${h}-${q}`); } };
  await Promise.all([un(1280, 720), un(1920, 1080)]); vrai(!ko.length, ko.join('\n     ')); };

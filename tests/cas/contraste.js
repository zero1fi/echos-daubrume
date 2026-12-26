// lisibilité mesurée sur l'image : chaque texte des fenêtres, de la pause, du HUD et du combat contre la couleur qu'il a vraiment derrière lui
const { FEN } = require('./hud');
exports.essai = async ({ joueur, vrai, infos, attends }) => {
  const SEUIL = 4.5, GRAND = 3, maux = []; let vus = 0;
  const mesure = async (p, nom, zone, confirme) => { // un défaut compte s'il est encore là sur une deuxième photo : une liste peut se recharger entre la photo et la mesure
    const png = (await p.screenshot()).toString('base64');
    const r = await p.evaluate(async ([png, zone, SEUIL, GRAND]) => {
      const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
      const lin = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = ([r, v, b]) => .2126 * lin(r) + .7152 * lin(v) + .0722 * lin(b), rap = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, out = []; let n = 0;
      for (const z of document.querySelectorAll(zone)) { const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); while (w.nextNode()) {
        const t = w.currentNode, e = t.parentElement, txt = t.textContent.trim(); if (!txt || !e.offsetParent || e.closest(':disabled, .off, [aria-hidden=true]')) continue;
        const s = getComputedStyle(e); if (s.visibility === 'hidden') continue; const R = document.createRange(); R.selectNodeContents(t); const b = R.getClientRects()[0]; if (!b || b.width < 6 || b.height < 6) continue;
        const h = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); if (!h || !(h === e || e.contains(h) || h.contains(e))) continue; // caché par le défilement ou une autre pièce
        const col = s.color.match(/[\d.]+/g).map(Number); if (col[3] === 0) continue; const d = g.getImageData(Math.max(0, b.x - 1 | 0), Math.max(0, b.y | 0), Math.min(400, b.width + 2) | 0, b.height | 0).data, m = new Map();
        // le fond : la couleur la plus présente derrière le texte ; l'encre : la plus éloignée du fond parmi celles assez présentes
        for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3; const v = m.get(k) || [0, 0, 0, 0]; v[0]++; v[1] += d[i]; v[2] += d[i + 1]; v[3] += d[i + 2]; m.set(k, v); }
        const l = [...m.values()].sort((a, b) => b[0] - a[0]).map(v => [v[0], [v[1] / v[0], v[2] / v[0], v[3] / v[0]]]), fond = l[0][1], tot = d.length / 4, encre = l.filter(x => x[0] > tot * .012).map(x => rap(x[1], fond)), v = Math.max(1, ...encre); n++;
        if (v < (parseFloat(s.fontSize) >= 24 ? GRAND : SEUIL)) out.push(`${v.toFixed(1)} « ${txt.slice(0, 26)} » ${e.className || e.parentElement.className || e.tagName}`);
      } }
      return { n, out: [...new Set(out)] };
    }, [png, zone, SEUIL, GRAND]); if (confirme) return r.out; vus += r.n; if (!r.out.length) return; await attends(600); const encore = await mesure(p, nom, zone, 1); for (const x of r.out) if (encore.some(y => y.split('«')[1] === x.split('«')[1])) maux.push(`${nom} : ${x}`);
  };
  const fen = async noms => { const p = await joueur({ niveau: 40, best: 47 }); await p.evaluate(async () => { await __aubrumeDebug.attends(500); await __aubrumeDebug.passer(2500); SET.calme = true; applySettings(); save.team[1].hp = 0; save.box = ['ondelin', 'braisille', 'nocturne'].map(i => mkMon(i, 12)); save.run = Object.fromEntries(Object.keys(PERKS).slice(0, 3).map(k => [k, 2])); updateHUD(true); });
    for (const n of noms) { await p.evaluate(c => { (0, eval)(c); }, n === 'pause' ? 'paOuvre()' : FEN[n]); await attends(700); await p.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity), null, { timeout: 6000 }).catch(() => {}); await attends(250); await mesure(p, n, n === 'pause' ? '#pause' : '#win'); await p.evaluate(() => { curMenu = null; closeWin(); if (typeof PA !== 'undefined' && PA.on) paFerme(); }); await attends(150); } };
  const jeu = async () => { const p = await joueur({ niveau: 40, best: 47 }); await p.evaluate(async () => { await __aubrumeDebug.attends(500); await __aubrumeDebug.passer(2500); }); await attends(500); await mesure(p, 'HUD', '#lcol, #rcol, #side, #chat');
    await p.evaluate(() => { __aubrumeDebug.etage(12); void __aubrumeDebug.combat('sauvage'); }); await p.waitForFunction(() => { if (msg) { finishMsg(); return false; } return curMenu && document.querySelector('#bact .btn') && !document.querySelector('#bact.arming'); }, null, { timeout: 20000, polling: 60 }); await attends(300); await mesure(p, 'combat', '#battle'); };
  const n = [...Object.keys(FEN), 'pause'], mi = Math.ceil(n.length / 2); await Promise.all([fen(n.slice(0, mi)), fen(n.slice(mi)), jeu()]);
  infos.push(`${vus} textes mesurés`); vrai(vus > 200, 'trop peu de textes : ' + vus); vrai(!maux.length, 'peu lisibles :\n       ' + maux.join('\n       '));
};

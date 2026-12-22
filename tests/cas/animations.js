// Animations coupées dans le système ou le navigateur : le jeu les joue quand même (cartes, HUD, fenêtres).
exports.limite = 60;
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const p = await joueur({ niveau: 30, best: 49 }); await p.emulateMedia({ reducedMotion: 'reduce' }); vrai(await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'réglage actif');
  await p.evaluate(() => { __aubrumeDebug.etage(7); }); await attends(400); await p.evaluate(async () => { for (let i = 0; i < 80 && msg; i++) { advance(); await new Promise(r => setTimeout(r, 20)); } DG.mobs = DG.mobs.filter(o => !o.boss); stairsEvent(); }); await attends(500);
  const im = () => p.evaluate(() => document.querySelector('.carte canvas').toDataURL()), a = await im(); await attends(300); const b = await im(); await attends(300); const c = await im(); vrai(a !== b && b !== c, 'la carte du portail bouge');
  const coupe = await p.evaluate(() => { const out = []; for (const f of document.styleSheets) for (const r of f.cssRules) if (/reduced-motion/.test(r.conditionText || '')) out.push(r.cssText); return out; }); vrai(!coupe.length, 'aucune règle ne coupe : ' + coupe.join(' ')); vrai(!await p.evaluate(() => CALM.matches), 'tout à fond par défaut');
  // le réglage Confort coupe les effets forts, reste après rechargement, et se remet
  const regle = async () => { await p.evaluate(() => { curMenu = null; closeWin(); regOnglet('video'); document.querySelector('[data-a=calme]').scrollIntoView({ block: 'center' }); }); await attends(200); await p.click('[data-a=calme]'); await attends(200); };
  await regle(); await photo(p, 'reglage-confort'); vrai(await p.evaluate(() => CALM.matches && document.body.classList.contains('calme') && JSON.parse(localStorage.echos_reglages).calme === true), 'réglage coupé et retenu');
  const eclair = () => p.evaluate(async () => { closeWin(); let max = 0; ATMO.flash = 0; const r = ATMO.rain; ATMO.rain = 1; for (let i = 0; i < 12; i++) { ATMO.bolt = 0; await new Promise(q => setTimeout(q, 30)); max = Math.max(max, ATMO.flash); } ATMO.rain = r; return max; });
  const coupeE = await eclair(); vrai(coupeE < .02, 'aucun éclair : ' + coupeE); await regle(); const pleinE = await eclair(); vrai(pleinE > .2, 'éclairs à fond : ' + pleinE); infos.push('éclair coupé ' + coupeE + ', à fond ' + pleinE.toFixed(2)); infos.push('carte animée, aucune règle CSS bloquante');
};

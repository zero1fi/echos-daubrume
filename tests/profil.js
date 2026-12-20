// Profil du processeur : node profil.js lancement | v_valombre | 4 ... (petit PC simulé)
const { chromium } = require('playwright-core'); const quoi = process.argv[2] || '4', URL = 'http://localhost:' + (process.env.PORT || 3210) + '/?debug';
(async () => {
  const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await (await nav.newContext({ viewport: { width: 1366, height: 768 }, locale: 'fr-FR' })).newPage();
  await p.addInitScript(() => { localStorage.setItem('echos_accueil_vu2', 'test'); localStorage.setItem('echos_reglages', JSON.stringify({ gfx: 'low' })); });
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await c.send('Profiler.enable'); const prof = async f => { await c.send('Profiler.start'); await f(); const { profile: q } = await c.send('Profiler.stop'), t = {}, n = new Map(q.nodes.map(x => [x.id, x])); q.samples.forEach((s, i) => { const x = n.get(s).callFrame, k = `${x.functionName || '(anonyme)'} ${x.url.split('/').pop()}:${x.lineNumber + 1}`; t[k] = (t[k] || 0) + q.timeDeltas[i]; }); console.log(Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => (v / 1000).toFixed(0).padStart(7) + ' ms  ' + k).join('\n')); };
  const va = async () => { await p.goto(URL); await p.waitForFunction(() => mode === 'title' && save && document.querySelector('#title [data-v]')?.offsetParent, null, { timeout: 60000 }); };
  if (quoi === 'lancement') await prof(va); else { await va(); await p.evaluate(async q => { const D = __aubrumeDebug; D.partie({ niveau: 60, best: 89 }); /^\d/.test(q) ? D.etage(+q) : D.lieu(q); await D.passer(1200); await D.attends(1500); }, quoi); await prof(() => p.evaluate(async () => { for (const k of ['right', 'down', 'left', 'up', 'right', 'down']) { keys[k] = true; await __aubrumeDebug.attends(700); keys[k] = false; } })); }
  await nav.close();
})();

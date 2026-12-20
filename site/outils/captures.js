// Captures du vrai jeu pour le site. Lancer : node site/outils/captures.js <dossier> [nom...]
// Serveur jetable, comme tests/lancer.js : classement, guildes et vraie sauvegarde ne sont pas touchés.
const path = require('path'), fs = require('fs'), os = require('os'), { spawn } = require('child_process');
const RAC = path.join(__dirname, '..', '..'), { chromium } = require(path.join(RAC, 'tests/node_modules/playwright-core'));
const OUT = path.resolve(process.argv[2] || 'captures-site'), voulus = process.argv.slice(3), PORT = 3900 + process.pid % 90, URL = `http://localhost:${PORT}/`;
const attends = ms => new Promise(r => setTimeout(r, ms)), E6 = ['brasilard', 'ondoral', 'ronceroi', 'rocalpin', 'nocturne', 'rafaleau'];
// nom : [partie, action dans la page, attente, sans HUD]
const etage = (fl, seed = 1000 + fl) => [{ best: 89, niveau: 60, deuil: false }, `D.etage(${fl}, ${seed})`, 4200, 1];
const lieu = (id, x, y, hud = 1) => [{ best: 30, niveau: 34, deuil: false }, `D.lieu('${id}', ${x}, ${y})`, 4200, hud];
const L = {
  facts: [{}, `1`, 100, 0],
  ...Object.fromEntries([2, 5, 8, 12, 15, 18, 22, 25, 27, 33, 35, 38, 42, 45, 47, 52, 55, 58, 62, 65, 68, 72, 75, 78, 82, 85, 88].map(f => ['e' + f, etage(f)])),
  bourg: lieu('bourg', 18, 9), bourghud: lieu('bourg', 11, 8, 0), valombre: lieu('v_valombre'), ondee: lieu('v_ondee'), sylve: lieu('v_sylve'), azur: lieu('v_azur'), feste: lieu('v_feste'),
  cafe: lieu('cafe', 13, 9), guilde: lieu('vi_guilde', 11, 9), maison: lieu('maison', 6, 7), galerie: lieu('vi_galerie'), halte: lieu('halte', 8, 8),
  combat: [{ niveau: 24, best: 20 }, `D.etage(8); D.combat('sauvage')`, 7000, 0],
  combat2: [{ niveau: 40, best: 40 }, `D.etage(33); D.combat('sauvage')`, 7000, 0],
  boss: [{ niveau: 16, best: 9 }, `D.etage(10); D.combat('boss')`, 9000, 0],
  boss30: [{ niveau: 38, best: 29 }, `D.etage(30); D.combat('boss')`, 9000, 0],
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aubrume-'));
  for (const f of ['server.js', 'coop-serveur.js', 'sauvegardes-serveur.js', 'langue.js']) fs.copyFileSync(path.join(RAC, f), path.join(tmp, f)); fs.cpSync(path.join(RAC, 'lang'), path.join(tmp, 'lang'), { recursive: true }); fs.symlinkSync(path.join(RAC, 'public'), path.join(tmp, 'public'), 'junction');
  const srv = spawn(process.execPath, ['server.js'], { cwd: tmp, env: { ...process.env, PORT }, stdio: 'ignore' }); for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await attends(100); }
  const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const file = Object.keys(L).filter(n => !voulus.length || voulus.includes(n));
  const joueur = async () => { const c = await nav.newContext({ viewport: { width: 1280, height: 720 }, locale: 'fr-FR' }); await c.addInitScript(() => localStorage.setItem('echos_accueil_vu2', 'test')); const p = await c.newPage(); p.setDefaultTimeout(15000); await p.goto(URL + '?debug'); await p.waitForFunction(() => mode === 'title' && save && document.querySelector('#title [data-v]')?.offsetParent, null, { timeout: 25000 }); return p; };
  await Promise.all([0, 1, 2].map(async () => { while (file.length) { const n = file.shift(), [partie, act, ms, nu] = L[n]; let p; try {
    p = await joueur(); await p.evaluate(o => __aubrumeDebug.partie(o), { nom: 'Lise', equipe: E6, ...partie });
    if (n === 'facts') { console.log(await p.evaluate(() => JSON.stringify({ dex: Object.keys(SP).length, types: [...new Set(Object.values(SP).flatMap(s => s.type ? String(s.type).split("/") : s.types || []))], noms: MAPS && Object.entries(TYPES||{}).length, ids: Object.entries(SP).slice(0, 40).map(([k, v]) => k + ':' + (v.name || '')), maps: Object.getOwnPropertyNames(MAPS), cos: typeof COS !== 'undefined' ? Object.keys(COS).length : 0 }))); await p.context().close(); continue; }
    await p.evaluate(a => { const D = __aubrumeDebug; setInterval(() => { if (msg && a.includes('combat') && !window.__stop) finishMsg(); }, 200); eval(a); }, act.replaceAll(', undefined', ''));
    if (nu) await p.addStyleTag({ content: 'body > *:not(:has(#cv)):not(#cv), #cv ~ * { visibility: hidden !important }' });
    await attends(ms); await p.screenshot({ path: path.join(OUT, n + '.png') }); console.log(n, await p.evaluate(() => map()?.label || map()?.name || (typeof DG !== 'undefined' && DG?.name) || ''));
  } catch (e) { console.log('RATE', n, e.message.slice(0, 300)); } await p?.context().close(); } }));
  await nav.close(); srv.kill(); await attends(300); fs.rmdirSync(path.join(tmp, 'public')); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(0);
})();

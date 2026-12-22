// Combat à deux contre un gardien, pour le site. Lancer : node site/outils/deux.js <dossier> (LANGUE=en-US pour l'anglais)
const path = require('path'), fs = require('fs'), os = require('os'), { spawn } = require('child_process');
const RAC = path.join(__dirname, '..', '..'), { chromium } = require(path.join(RAC, 'tests/node_modules/playwright-core'));
const OUT = path.resolve(process.argv[2] || 'captures-site'), PORT = 3700 + process.pid % 90, LANG = process.env.LANGUE || 'fr-FR', EN = /^en/.test(LANG), URL = `http://localhost:${PORT}/${EN ? 'en/' : ''}`;
const attends = ms => new Promise(r => setTimeout(r, ms)), OUI = EN ? 'Yes' : 'Oui';
const J = [{ nom: 'Lea', peau: 'heroine_red', equipe: ['brasilard', 'ondoral', 'ronceroi', 'rocalpin', 'nocturne', 'rafaleau'] }, { nom: 'Tom', peau: 'adventurer', equipe: ['galetor', 'nocturne', 'rafaleau', 'brasilard', 'ondoral', 'ronceroi'] }];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aubrume-'));
  for (const f of ['server.js', 'coop-serveur.js', 'sauvegardes-serveur.js', 'langue.js']) fs.copyFileSync(path.join(RAC, f), path.join(tmp, f)); fs.cpSync(path.join(RAC, 'lang'), path.join(tmp, 'lang'), { recursive: true }); fs.symlinkSync(path.join(RAC, 'public'), path.join(tmp, 'public'), 'junction');
  const srv = spawn(process.execPath, ['server.js'], { cwd: tmp, env: { ...process.env, PORT }, stdio: 'ignore' }); await attends(800); const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  try {
    const [A, B] = await Promise.all(J.map(async (o, i) => { const c = await nav.newContext({ viewport: { width: 1280, height: 720 }, locale: LANG }); await c.addInitScript(() => localStorage.setItem('echos_accueil_vu2', 'test')); const p = await c.newPage(); p.setDefaultTimeout(20000); await p.goto(URL + '?debug'); await p.waitForFunction(() => mode === 'title' && save && document.querySelector('#title [data-v]')?.offsetParent);
      await p.evaluate(o => { __aubrumeDebug.partie({ niveau: 28, best: 30, map: 'tour', y: 15, ...o }); window.TXT_SPD = 40; save.ckpt = 20; gv().o = 1; window.__lit = setInterval(() => { if (msg) finishMsg(); }, 150); netSend(true); }, { ...o, x: 10 + i }); return p; }));
    const bouton = async (p, t) => { await p.waitForFunction(t => [...document.querySelectorAll('button')].some(b => b.offsetParent && b.textContent.trim() === t), t); await p.evaluate(t => [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === t).click(), t); };
    await attends(2600); const ib = await B.evaluate(() => net.id); await A.evaluate(() => gPost('create', { n: 'Les Lucioles', e: 1, c: 2 })); await A.waitForFunction(() => gG()?.id); await A.evaluate(b => gPost('invite', { to: b }), ib); await attends(900);
    await B.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).find(b => /^(Oui|Yes|Rejoindre|Accepter|Join|Accept)/.test(b.textContent.trim())).click()); await A.waitForFunction(() => coDispo().length === 1); await attends(3000);
    await A.evaluate(b => coInvite(b), ib); await bouton(B, OUI); await Promise.all([A, B].map(p => p.waitForFunction(() => CO.s && DG && save.map === 'donjon' && !lock)));
    await Promise.all([A, B].map(p => p.evaluate(() => { const o = DG.mobs.find(o => o.boss); for (const [x, y] of [[0, 2], [1, 2], [-1, 2], [2, 1], [-2, 1], [0, 3]]) if (walkable(o.x + x, o.y + y)) { place('donjon', o.x + x, o.y + y, 'up'); break; } netSend(true); }))); await attends(1200);
    await A.evaluate(() => { script(() => mobFight(DG.mobs.find(o => o.boss))); }); await Promise.all([bouton(B, OUI), attends(600).then(() => bouton(A, OUI)).catch(() => {})]); await A.waitForFunction(() => CO.duo); await attends(4500);
    await A.screenshot({ path: path.join(OUT, 'a-deux.png') }); console.log('a-deux', await A.evaluate(() => [DG.fl, document.querySelector('.dboss')?.textContent.trim()]));
  } catch (e) { console.log('RATE', e.message.slice(0, 400)); process.exitCode = 1; }
  await nav.close(); srv.kill(); await attends(300); fs.rmdirSync(path.join(tmp, 'public')); fs.rmSync(tmp, { recursive: true, force: true }); process.exit();
})();

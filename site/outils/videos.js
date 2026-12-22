// Séquences filmées dans le vrai jeu, encodées en MP4 par Chrome. Lancer : node site/outils/videos.js <dossier> [nom...]
const path = require('path'), fs = require('fs'), os = require('os'), { spawn } = require('child_process');
const RAC = path.join(__dirname, '..', '..'), { chromium } = require(path.join(RAC, 'tests/node_modules/playwright-core'));
const OUT = path.resolve(process.argv[2] || 'captures-site'), voulus = process.argv.slice(3), PORT = 3800 + process.pid % 90, URL = `http://localhost:${PORT}/`, W = 960, H = 540;
const attends = ms => new Promise(r => setTimeout(r, ms)), E6 = ['brasilard', 'ondoral', 'ronceroi', 'rocalpin', 'nocturne', 'rafaleau'];
const clic = (p, t) => p.evaluate(t => { const b = [...document.querySelectorAll('#win .btn, #bact .btn')].find(b => !b.disabled && b.offsetParent && b.innerText.includes(t)); b?.click(); return !!b; }, t);
const pret = p => p.waitForFunction(() => curMenu && !document.querySelector('#bact .arming'), null, { timeout: 15000 });
const auto = p => p.evaluate(() => { setInterval(() => { if (msg && !window.__lu) { window.__lu = 1; setTimeout(() => { finishMsg(); window.__lu = 0; }, 900); } }, 60); });
// part à pied vers une case à n pas environ ; rend l'état si ça bloque
const libre = p => p.evaluate(async () => { for (let i = 0; i < 80 && (lock || msg); i++) { if (msg) finishMsg(); await __aubrumeDebug.attends(200); } });
const loin = (p, a, b) => p.evaluate(([a, b]) => { const X = P.x, Y = P.y, v = (DG ? [...__aubrumeDebug.atteint('passage')].map(k => k.split(',').map(Number)) : Array.from({ length: 441 }, (_, i) => [X + i % 21 - 10, Y + (i / 21 | 0) - 10]).filter(([x, y]) => walkable(x, y))).map(([x, y]) => [x, y, findPath(x, y)]).filter(([x, y, c]) => c && c.length >= a && c.length <= b).sort((m, n) => Math.hypot(n[0] - X, n[1] - Y) - Math.hypot(m[0] - X, m[1] - Y)); if (msg) finishMsg(); if (v[0]) P.path = v[0][2]; return JSON.stringify([v.length, v[0]?.slice(0, 2), X, Y, lock, !!msg, !!curMenu]); }, [a, b]);
const L = {
  combat: { partie: { niveau: 24, best: 20 }, async avant(p) { await auto(p); await p.evaluate(() => { const D = __aubrumeDebug; D.graine(7); D.etage(8); D.combat('sauvage'); }); await attends(2500); await pret(p); },
    async joue(p) { await attends(700); await clic(p, /^en/.test(process.env.LANGUE || '') ? 'Attack' : 'Attaque'); await attends(900); await p.evaluate(() => [...document.querySelectorAll('#bact .btn')].filter(b => !b.disabled && b.offsetParent)[1]?.click()); await attends(7500); }, hud: 1 },
  etage: { partie: { niveau: 60, best: 60, deuil: false }, async avant(p) { await p.evaluate(() => { const D = __aubrumeDebug; Object.values(HAPS).forEach(h => hapSet(h[0])); D.etage(2, 1002); }); await attends(3500); },
    async joue(p) { console.log('etage', await loin(p, 11, 22)); await attends(8000); if (await p.evaluate(() => document.body.classList.contains('cine') || !!B)) throw Error('une scène ou un combat a coupé la vidéo : ' + await p.evaluate(() => [!!B, document.querySelector('#caption')?.textContent, document.querySelector('#dialog .text')?.textContent].join(' | ').slice(0, 200))); } },
  velo: { partie: { niveau: 34, best: 30, deuil: false }, async avant(p) { await p.evaluate(() => { __aubrumeDebug.lieu('v_valombre'); save.v.velo = { e: 2, p: [0, 1, 2] }; VELO.on = 1; }); await attends(3500); },
    async joue(p) { for (let i = 0; i < 3; i++) { console.log('velo', await loin(p, 14, 30)); await attends(300); await p.waitForFunction(() => !P.path?.length, null, { timeout: 6000 }).catch(() => {}); } await attends(400); } },
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aubrume-'));
  for (const f of ['server.js', 'coop-serveur.js', 'sauvegardes-serveur.js', 'langue.js']) fs.copyFileSync(path.join(RAC, f), path.join(tmp, f)); fs.cpSync(path.join(RAC, 'lang'), path.join(tmp, 'lang'), { recursive: true }); fs.symlinkSync(path.join(RAC, 'public'), path.join(tmp, 'public'), 'junction');
  const srv = spawn(process.execPath, ['server.js'], { cwd: tmp, env: { ...process.env, PORT }, stdio: 'ignore' }); for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await attends(100); }
  const [nav, nav2] = await Promise.all([0, 1].map(() => chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })));
  await Promise.all(Object.keys(L).filter(n => !voulus.length || voulus.includes(n)).map(async n => { const S = L[n]; try {
    const c = await nav.newContext({ viewport: { width: 1280, height: 720 }, locale: process.env.LANGUE || 'fr-FR' }); await c.addInitScript(() => localStorage.setItem('echos_accueil_vu2', 'test')); const p = await c.newPage(); await p.goto(URL + '?debug');
    await p.waitForFunction(() => mode === 'title' && save && document.querySelector('#title [data-v]')?.offsetParent, null, { timeout: 25000 }); await p.evaluate(o => __aubrumeDebug.partie(o), { nom: 'Lise', equipe: E6, ...S.partie });
    if (!S.hud) await p.addStyleTag({ content: 'body > *:not(:has(#cv)):not(#cv), #cv ~ * { visibility: hidden !important }' });
    await S.avant(p); if (!S.hud) await libre(p); const im = [], cdp = await c.newCDPSession(p); cdp.on('Page.screencastFrame', f => { im.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 2 }); await S.joue(p); await cdp.send('Page.stopScreencast'); await cdp.detach();
    const q = await (await nav2.newContext()).newPage(); await q.goto('about:blank'); const t0 = im[0][0]; await q.evaluate(() => { window.im = []; }); for (let i = 0; i < im.length; i += 20) await q.evaluate(l => { im.push(...l); }, im.slice(i, i + 20).map(([t, d]) => [t - t0, d]));
    const b64 = await q.evaluate(async ({ W, H }) => {
      const L = await Promise.all(im.map(async ([t, d]) => [t, await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + d)).blob())])), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(L[0][1], 0, 0, W, H);
      const type = ['video/mp4;codecs=avc1.4d401f', 'video/mp4', 'video/webm;codecs=vp9'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 1500000 }), m = []; r.ondataavailable = e => m.push(e.data); r.start(); const d0 = performance.now(), fin = L.at(-1)[0]; let i = 0;
      await new Promise(ok => { const f = () => { const t = (performance.now() - d0) / 1000; while (i < L.length - 1 && L[i + 1][0] <= t) i++; x.drawImage(L[i][1], 0, 0, W, H); t < fin ? requestAnimationFrame(f) : ok(); }; f(); });
      r.stop(); await new Promise(ok => r.onstop = ok); const b = new Blob(m); return type + '|' + await new Promise(ok => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.readAsDataURL(b); });
    }, { W, H }); const [type, data] = b64.split('|'); fs.writeFileSync(path.join(OUT, n + (type.includes('mp4') ? '.mp4' : '.webm')), Buffer.from(data, 'base64'));
    for (const [k, i] of [0, .33, .66, .95].entries()) fs.writeFileSync(path.join(OUT, `${n}-${k}.jpg`), Buffer.from(im[Math.floor(im.length * i)][1], 'base64')); console.log(n, type, im.length, 'images', Math.round(data.length * .75 / 1024), 'Ko');
  } catch (e) { console.log('RATE', n, e.message.slice(0, 400)); } }));
  await nav.close(); await nav2.close(); srv.kill(); await attends(300); fs.rmdirSync(path.join(tmp, 'public')); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(0);
})();

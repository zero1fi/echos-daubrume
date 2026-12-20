// Un joueur dans le navigateur et un dans l'application, sur le même serveur : ils se voient, se parlent, et la même clé ouvre la même partie.
// Lancer : node ensemble.js            serveur jetable
//          node ensemble.js https://…  un vrai serveur (la partie d'essai y laisse une copie sous une clé jetable)
const { chromium } = require('playwright-core'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const RAC = path.join(__dirname, '..'), EXE = path.join(RAC, 'appli/target/release/echos-aubrume.exe'), loin = process.argv[2], P = 3800 + process.pid % 90, CDP = 9500 + process.pid % 90, URL = loin || `http://localhost:${P}`;
const dort = ms => new Promise(r => setTimeout(r, ms)), vrai = (ok, t) => { if (!ok) throw new Error(t); console.log('  ok', t); };
const DOS = path.join(process.env.APPDATA, 'fr.zero1fi.aubrume');
(async () => {
  if (fs.existsSync(DOS)) { console.log(`${DOS} existe déjà : essai annulé pour ne pas toucher une vraie partie.`); process.exit(2); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aubrume-ens-')); let srv, app, nav, nap, ko = 0;
  if (!loin) { for (const f of ['server.js', 'coop-serveur.js', 'sauvegardes-serveur.js', 'langue.js']) fs.copyFileSync(path.join(RAC, f), path.join(tmp, f)); fs.cpSync(path.join(RAC, 'lang'), path.join(tmp, 'lang'), { recursive: true }); fs.symlinkSync(path.join(RAC, 'public'), path.join(tmp, 'public'), 'junction'); srv = spawn(process.execPath, ['server.js'], { cwd: tmp, env: { ...process.env, PORT: P }, stdio: 'ignore' }); await dort(700); }
  const entre = async (p, nom, x) => { // nom vide : la partie déjà là
    const menu = async () => { for (let i = 0; i < 60 && !await p.evaluate(() => { try { return mode === 'title' && !!document.querySelector('#title [data-v]')?.offsetParent && !ENT.on; } catch { return false; } }); i++) { await p.keyboard.press('Escape'); await dort(250); } }; await menu();
    if (nom) { await p.evaluate(([n, x]) => { save = { ...save, skin: SKINS[0], starter: 'braisille', box: [], bag: { potion: 5, super: 0, plume: 0, lanterne: 5, grande: 0, eclat: 0 }, map: 'bourg', x, y: 8, dir: 'down', flags: {}, name: n, team: [mkMon('braisille', 8)], best: 0, coins: 41 }; store(); }, [nom, x]); await p.reload(); await menu(); }
    await p.waitForFunction(() => net.on, null, { timeout: 90000 }); await p.click('#title [data-v=cont]'); await p.waitForFunction(() => mode === 'world', null, { timeout: 20000 }); for (let i = 0, ok = 0; i < 60 && ok < 4; i++) { if (await p.evaluate(() => msg || lock)) { ok = 0; await p.keyboard.press('Space'); } else ok++; await dort(250); }
  };
  try {
    nav = await chromium.launch({ channel: 'chrome' }); const W = await nav.newPage({ locale: 'fr-FR' }); await W.goto(URL, { timeout: 90000 });
    app = spawn(EXE, [], { env: { ...process.env, ...(loin ? {} : { ECHOS_SERVEUR: URL }), WEBVIEW2_USER_DATA_FOLDER: path.join(tmp, 'profil'), WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${CDP}` }, stdio: 'ignore' });
    for (let i = 0; ; i++) { try { nap = await chromium.connectOverCDP(`http://127.0.0.1:${CDP}`); break; } catch (e) { if (i > 100) throw e; await dort(100); } } let A; while (!(A = nap.contexts()[0]?.pages().find(x => /aubrume/.test(x.url())))) await dort(50);
    await Promise.all([entre(W, 'EssaiWeb', 6), entre(A, 'EssaiPC', 8)]);
    const voit = (p, n) => p.waitForFunction(n => Object.values(net.others).some(o => o.name === n), n, { timeout: 15000 }); await Promise.all([voit(W, 'EssaiPC'), voit(A, 'EssaiWeb')]); vrai(true, 'chacun voit l\'autre');
    const pos = (p, n) => p.evaluate(n => { const o = Object.values(net.others).find(o => o.name === n); return o && [o.x, o.y].join(); }, n), av = await pos(W, 'EssaiPC'); await A.evaluate(() => { P.path = findPath(P.x + 2, P.y + 1, true); }); await W.waitForFunction(([n, a]) => { const o = Object.values(net.others).find(o => o.name === n); return o && [o.x, o.y].join() !== a; }, ['EssaiPC', av], { timeout: 15000 }); vrai(true, 'les pas de l\'application se voient sur le site');
    if (!loin) { // pas de message dans le chat des vrais joueurs
      for (const [de, a, t] of [[A, W, 'bonjour du PC'], [W, A, 'bonjour du site']]) { await de.evaluate(t => fetch('/chat', { method: 'POST', body: JSON.stringify({ id: net.id, name: save.name, text: t }) }), t); await a.waitForFunction(t => document.querySelector('#chat .log').textContent.includes(t), t, { timeout: 8000 }); } vrai(true, 'chat dans les deux sens');
    }
    await W.evaluate(() => { save.coins = 4242; store(); return svEnvoie(); }); await W.waitForFunction(() => !SV.m.sale, null, { timeout: 15000 }); const cle = await W.evaluate(() => svCle());
    const q = await A.evaluate(k => svPost({ a: 'prends', k }), cle); vrai(JSON.parse(q.s).coins === 4242, 'la clé du site ouvre la même partie dans l\'application');
    await A.screenshot({ path: path.join(RAC, 'captures/ensemble-appli.png') }); await W.screenshot({ path: path.join(RAC, 'captures/ensemble-site.png') });
    await A.evaluate(() => { NATIF.quitte(); }).catch(() => {}); await W.waitForFunction(() => !Object.values(net.others).some(o => o.name === 'EssaiPC'), null, { timeout: 20000 }); vrai(true, 'le site voit l\'application partir');
  } catch (e) { ko = 1; for (const p of [nav?.contexts()[0]?.pages()[0], nap?.contexts()[0]?.pages()[0]]) console.log(await p?.evaluate(() => JSON.stringify({ x: P.x, y: P.y, path: P.path, lock, msg: !!msg, hid: document.hidden, mode, map: save.map, autres: net.others })).catch(x => x.message)); console.log('RATE', e.message.slice(0, 700)); } finally { await dort(1500); if (app?.exitCode === null) app.kill(); await nav?.close().catch(() => {}); srv?.kill(); await dort(500); fs.rmSync(DOS, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); try { if (!loin) fs.rmdirSync(path.join(tmp, 'public')); fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch {} }
  console.log(ko ? 'raté' : 'réussi'); process.exit(ko);
})();

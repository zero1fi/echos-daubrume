// Essai du vrai programme Windows, avec un serveur jetable. Lancer : node appli.js [chemin de l'exe]
// Il utilise un dossier de données à part, la partie du joueur n'est pas touchée. Fermer le jeu avant.
const { chromium } = require('playwright-core'), fs = require('fs'), os = require('os'), path = require('path'), { spawn, execFileSync } = require('child_process');
const RAC = path.join(__dirname, '..'), EXE = path.resolve(process.argv[2] || path.join(RAC, 'appli/target/release/echos-aubrume.exe')), CAP = path.join(RAC, 'captures'), P = 3700 + process.pid % 90, CDP = 9300 + process.pid % 90;
const dort = ms => new Promise(r => setTimeout(r, ms)), vrai = (ok, t) => { if (!ok) throw new Error(t); console.log('  ok', t); };
// AUBRUME_ID : programme d'essai construit avec un autre identifiant, la vraie partie n'est alors jamais déplacée
const DOS = path.join(process.env.APPDATA, process.env.AUBRUME_ID || 'fr.zero1fi.aubrume'), FIC = path.join(DOS, 'partie.json');
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aubrume-app-')), profil = path.join(tmp, 'profil'); for (const f of ['server.js', 'coop-serveur.js', 'sauvegardes-serveur.js', 'langue.js']) fs.copyFileSync(path.join(RAC, f), path.join(tmp, f)); fs.cpSync(path.join(RAC, 'lang'), path.join(tmp, 'lang'), { recursive: true }); fs.symlinkSync(path.join(RAC, 'public'), path.join(tmp, 'public'), 'junction');
  const serveur = () => spawn(process.execPath, ['server.js'], { cwd: tmp, env: { ...process.env, PORT: P }, stdio: 'ignore' }); let srv = serveur(), app, nav; await dort(700);
  if (fs.existsSync(DOS)) { if (!process.env.AUBRUME_ESSAI) { console.log(`${DOS} existe déjà. Mets AUBRUME_ESSAI=1 pour le mettre de côté pendant l'essai.`); srv.kill(); process.exit(2); } fs.renameSync(DOS, DOS + '.avant-essai'); }
  const ouvre = async () => {
    const t0 = Date.now(); app = spawn(EXE, [], { env: { ...process.env, ECHOS_SERVEUR: `http://localhost:${P}`, WEBVIEW2_USER_DATA_FOLDER: profil, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${CDP}` }, stdio: 'ignore' });
    for (let i = 0; ; i++) { try { nav = await chromium.connectOverCDP(`http://127.0.0.1:${CDP}`); break; } catch (e) { if (i > 100) throw e; await dort(100); } }
    let p; while (!(p = nav.contexts()[0]?.pages().find(x => /aubrume/.test(x.url())))) await dort(50); p.err = []; p.on('pageerror', e => p.err.push(e.message)); p.on('console', m => m.type() === 'error' && p.err.push(m.text()));
    await p.waitForFunction(() => { try { return mode === 'title' || ENT.carte; } catch { return false; } }, null, { timeout: 20000 }); p.ms = Date.now() - t0; return p;
  };
  const menu = async p => { for (let i = 0; i < 40 && !await p.evaluate(() => mode === 'title' && !!document.querySelector('#title [data-v]')?.offsetParent && !ENT.on); i++) { await p.keyboard.press('Escape'); await dort(200); } };
  const ferme = async p => { const t0 = Date.now(); await p.evaluate(() => { AUBRUME_APPLI.ferme(); }).catch(() => {}); while (app.exitCode === null && Date.now() - t0 < 5000) await dort(30); if (app.exitCode === null) throw new Error('le programme ne se ferme pas'); await nav.close().catch(() => {}); await dort(600); return Date.now() - t0; };
  let ko = 0; try {
    let p = await ouvre(); console.log(`premier lancement jusqu'à l'image : ${p.ms} ms, ${p.url()}`); await menu(p); await dort(400);
    vrai(await p.evaluate(() => !!NATIF && NATIF.version) === JSON.parse(fs.readFileSync(path.join(RAC, 'appli/tauri.conf.json'), 'utf8')).version, 'bonne version');
    await p.waitForFunction(() => net.on, null, { timeout: 8000 }); vrai(true, 'serveur joint');
    vrai(await p.evaluate(async () => { const r = await fetch('/snd/ding.wav', { headers: { Range: 'bytes=2-5' } }); return r.status === 206 && (await r.arrayBuffer()).byteLength === 4; }), 'morceaux de sons'); vrai(await p.evaluate(async () => (await fetch('/rien.png')).status) === 404, 'fichier absent refusé');
    await p.screenshot({ path: path.join(CAP, 'appli-titre.png') });
    // une partie est créée, le fichier suit, la fermeture attend l'écriture
    await p.evaluate(() => { save = { ...save, skin: SKINS[0], box: [], bag: { potion: 5, super: 0, plume: 0, lanterne: 5, grande: 0, eclat: 0 }, x: 6, y: 8, dir: 'up', name: 'Appli', team: [mkMon('brasillon' in SP ? 'brasillon' : Object.keys(SP)[0], 8)], best: 3, coins: 77 }; store(); }); await dort(1800); vrai(JSON.parse(JSON.parse(fs.readFileSync(FIC, 'utf8')).save).coins === 77, 'partie écrite dans le fichier');
    await p.evaluate(() => { save.coins = 88; store(); }); const ms = await ferme(p); vrai(JSON.parse(JSON.parse(fs.readFileSync(FIC, 'utf8')).save).coins === 88, `rien de perdu à la fermeture (${ms} ms)`);
    // stockage du navigateur vidé : le fichier rend la partie
    fs.rmSync(profil, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 }); srv.kill(); p = await ouvre(); console.log(`sans serveur : ${p.ms} ms`); await menu(p); vrai(await p.evaluate(() => JSON.parse(LS.lis(SAVE_KEY)).coins) === 88, 'partie retrouvée, serveur éteint'); vrai(await p.evaluate(() => !net.on), 'hors ligne');
    vrai(await p.evaluate(() => lienTexte().length > 5), 'message hors ligne : ' + await p.evaluate(() => lienTexte()));
    await p.click('#title [data-v=cont]'); await p.waitForFunction(() => mode === 'world'); await dort(800); await p.screenshot({ path: path.join(CAP, 'appli-jeu.png') }); vrai(true, 'jeu lancé sans serveur');
    srv = serveur(); await p.waitForFunction(() => net.on, null, { timeout: 25000 }); vrai(true, 'reconnexion toute seule'); await p.waitForFunction(() => SV.vu && !SV.m.sale, null, { timeout: 10000 }); vrai(true, 'copie en ligne envoyée au retour');
    // plein écran, anglais, rechargement coupé
    await p.keyboard.press('F11'); await p.waitForFunction(() => innerHeight === screen.height, null, { timeout: 4000 }); vrai(true, 'plein écran avec F11'); await dort(300); await p.keyboard.press('Alt+Enter'); await p.waitForFunction(() => innerHeight < screen.height, null, { timeout: 4000 }); vrai(true, 'fenêtre avec Alt + Entrée');
    await p.evaluate(() => { window.temoin = 1; }); await p.keyboard.press('F5'); await dort(700); vrai(await p.evaluate(() => window.temoin === 1), 'F5 ne recharge pas la partie');
    await p.evaluate(() => regOnglet('jeu')); await dort(300); await p.screenshot({ path: path.join(CAP, 'appli-reglages.png') });
    await Promise.all([p.waitForNavigation(), p.evaluate(() => { document.querySelector('[data-lang=en]').click(); })]); await p.waitForFunction(() => { try { return mode === 'title' && document.querySelector('#title [data-v]')?.offsetParent; } catch { return false; } }, null, { timeout: 15000 }); await dort(500);
    vrai(/\/en\//.test(p.url()) && /Continue/.test(await p.textContent('#title')), 'version anglaise'); vrai(await p.evaluate(() => JSON.parse(LS.lis(SAVE_KEY)).name) === 'Appli', 'même partie en anglais');
    vrai(!p.err.filter(e => !/ERR_CONNECTION|Failed to load resource/.test(e)).length, 'aucune erreur ' + p.err.filter(e => !/ERR_CONNECTION|Failed to load/.test(e)).slice(0, 3)); await ferme(p);
    p = await ouvre(); console.log(`deuxième lancement : ${p.ms} ms`); await dort(2500); await ferme(p);
  } catch (e) { ko = 1; console.log('RATE', e.message.slice(0, 900)); try { app?.kill(); } catch {} } finally {
    srv.kill(); await dort(500); fs.rmSync(DOS, { recursive: true, force: true }); if (fs.existsSync(DOS + '.avant-essai')) fs.renameSync(DOS + '.avant-essai', DOS); try { fs.rmdirSync(path.join(tmp, 'public')); fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch {}
  } console.log(ko ? 'raté' : 'réussi'); process.exit(ko);
})();

// Tests de régression d'Échos d'Aubrume. Lancer : cd tests && npm i && node lancer.js [nom...]
// Serveur jetable sur une copie (classement et guildes réels intacts), Chrome installé sur le PC, 4 tests à la fois.
// LANGUE=en-US devant la commande : les mêmes tests dans la version anglaise (certains lisent des textes français et ratent).
// Chaque test a une limite de temps : un test bloqué est coupé et compté comme raté, il ne tourne jamais en boucle.
const { chromium } = require('playwright-core'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const RAC = path.join(__dirname, '..'), CAP = path.join(RAC, 'captures'), PORT = 3290 + Math.floor(Math.random() * 8) + (process.pid % 50) * 10, URL = `http://localhost:${PORT}/`;
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aubrume-')); for (const f of ['server.js', 'coop-serveur.js', 'sauvegardes-serveur.js', 'langue.js']) fs.copyFileSync(path.join(RAC, f), path.join(tmp, f)); fs.cpSync(path.join(RAC, 'lang'), path.join(tmp, 'lang'), { recursive: true });
  fs.symlinkSync(path.join(RAC, 'public'), path.join(tmp, 'public'), 'junction'); fs.mkdirSync(CAP, { recursive: true });
  const srv = spawn(process.execPath, ['server.js'], { cwd: tmp, env: { ...process.env, PORT }, stdio: ['ignore', 'ignore', 'pipe'] }); let errSrv = ''; srv.stderr.on('data', d => errSrv += d);
  for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  // le PC reste utilisable : un test à la fois (PARA=2 pour deux), priorité basse, et on attend si la mémoire manque
  const os_ = require('os'); try { os_.setPriority(os_.constants.priority.PRIORITY_BELOW_NORMAL); } catch { }
  const souffle = async () => { for (let i = 0; i < 60 && os_.freemem() < 3e9; i++) await new Promise(r => setTimeout(r, 1000)); };
  const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const voulus = process.argv.slice(2), cas = fs.readdirSync(path.join(__dirname, 'cas')).map(f => f.slice(0, -3)).filter(n => !voulus.length || voulus.includes(n)); let rates = 0;
  const un = async nom => {
    const T = require('./cas/' + nom), t0 = Date.now(), ctxs = [], console_ = [];
    const outils = {
      URL, attends: ms => new Promise(r => setTimeout(r, ms)), vrai: (ok, quoi) => { if (!ok) throw new Error(quoi); }, infos: [], photo: (p, n) => p.screenshot({ path: path.join(CAP, n + '.png') }),
      // joueur : une page neuve avec sa partie de debug ; partie = null garde l'écran titre ; accueil = true garde les cartes d'avant le menu
      async joueur(partie = {}, { debug = true, taille = { width: 1280, height: 720 }, langue = process.env.LANGUE || 'fr-FR', accueil = false } = {}) {
        const c = await nav.newContext({ viewport: taille, locale: langue }); ctxs.push(c); if (!accueil) await c.addInitScript(() => localStorage.setItem('echos_accueil_vu2', 'test')); const p = await c.newPage(); p.setDefaultTimeout(8000);
        p.on('pageerror', e => console_.push(e.stack || e.message)); p.on('console', m => m.type() === 'error' && !/error from the audio device/.test(m.text()) && console_.push(m.text() + ' ' + (m.location()?.url || ''))); p.on('response', r => r.status() >= 400 && console_.push(r.status() + ' ' + r.url()));
        await p.goto(URL + (debug ? '?debug' : ''), { timeout: 25000 }); if (accueil) return p; await p.waitForFunction(() => mode === 'title' && save && document.querySelector('#title [data-v]')?.offsetParent, null, { timeout: 25000 }); if (partie) await p.evaluate(o => { return __aubrumeDebug.partie(o); }, partie); return p;
      },
    };
    let fin, ko; try { await Promise.race([T.essai(outils), new Promise((_, r) => fin = setTimeout(() => r(new Error(`coupé après ${T.limite || 40} s`)), (T.limite || 40) * 1000))]); if (T.tolere) console_.splice(0, 1e9, ...console_.filter(x => !T.tolere.test(x))); if (console_.length) throw new Error('console : ' + [...new Set(console_)].slice(0, 4).join(' / ')); } catch (e) { ko = e; rates++; }
    clearTimeout(fin); if (ko && ctxs[0]?.pages()[0]) { const p = ctxs[0].pages()[0]; await Promise.race([p.screenshot({ path: path.join(CAP, 'rate-' + nom + '.png') }).catch(() => {}), new Promise(r => setTimeout(r, 2000))]); }
    console.log(`${ko ? 'RATE' : 'ok  '} ${nom} (${((Date.now() - t0) / 1000).toFixed(1)} s)${ko ? '\n     ' + (ko.message || ko).slice(0, 900) : ''}${outils.infos.length ? '\n     ' + outils.infos.join('\n     ') : ''}`);
    await Promise.race([Promise.all(ctxs.map(c => c.close().catch(() => {}))), new Promise(r => setTimeout(r, 3000))]);
  };
  const SEULS = ['perf', 'contraste', 'bugs', 'ecrans', 'ascension'], seuls = cas.filter(n => SEULS.includes(n)), file = cas.filter(n => !SEULS.includes(n)); /* mesures et photos fines : sans rien d'autre à côté */ await Promise.all(Array.from({ length: Math.min(+process.env.PARA || 1, file.length) }, async () => { while (file.length) { await souffle(); await un(file.shift()); } })); for (const n of seuls) { await souffle(); await un(n); }
  await Promise.race([nav.close(), new Promise(r => setTimeout(r, 4000))]); srv.kill(); await new Promise(r => setTimeout(r, 300)); fs.rmdirSync(path.join(tmp, 'public')); fs.rmSync(tmp, { recursive: true, force: true });
  if (errSrv) console.log('serveur : ' + errSrv.slice(0, 600)); console.log(rates ? `${rates} test(s) raté(s)` : `${cas.length} test(s) réussi(s)`); process.exit(rates ? 1 : 0);
})();

// Anglais : découpage du code, dictionnaire complet, aucun mot français à l'écran, réglage dans les deux sens, sauvegarde intacte
const fs = require('fs'), path = require('path'), L = require('../../langue.js'), PUB = path.join(__dirname, '..', '..', 'public');
exports.limite = 170;
exports.essai = async ({ joueur, vrai, infos, attends, photo, URL }) => {
  // 1. chaque fichier se traduit sans erreur de syntaxe, et chaque correction directe trouve encore son texte
  const D = L.dictionnaire(), ko = []; D.manque = (f, c) => { if (c.startsWith('corr ') || /[À-ÿ].* |« /.test(c)) ko.push(f + ' : ' + c.slice(0, 120)); };
  const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'), js = html.match(/src="[\w-]+\.js"/g).map(s => s.slice(5, -1)).filter(f => f !== 'debug.js');
  for (const f of js) { const s = L.source(fs.readFileSync(path.join(PUB, f), 'utf8'), f, D); try { new (require('vm').Script)(s); } catch (e) { ko.push('syntaxe ' + f + ' : ' + e.message); } }
  for (const f of ['index.html', 'style.css']) for (const [a] of D.corr[f]) if (!fs.readFileSync(path.join(PUB, f), 'utf8').includes(a)) ko.push(f + ' : ' + a);
  vrai(!ko.length, 'sans traduction :\n     ' + ko.slice(0, 25).join('\n     '));
  // 2. tout ce qui s'affiche pendant l'audit du jeu, en anglais
  const guet = () => { window.VUS = new Set(); const mot = /(?:^|[\s'(])(?:le|la|les|des|une|est|dans|pas|pour|tu|ton|tes|et|du|au|aux|avec|sur|qui|que|il|elle|je|vous|nous|étage|niveau|pièces|feu|eau|plante|roche|ombre|foudre|acier|glace)(?=[\s,.!?]|$)|« |[a-zé]é[a-z]*\b(?=.* (?:de|à) )/i, note = t => { if (t && !/salut du test/.test(t) && /[a-zà-ÿ]{2}/i.test(t) && mot.test(t) && VUS.size < 400) VUS.add(t.trim().slice(0, 160)); };
    const F = CanvasRenderingContext2D.prototype, f0 = F.fillText; F.fillText = function (t, ...r) { note(String(t)); return f0.call(this, t, ...r); };
    new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) { if (n.nodeType === 3) note(n.data); else if (n.nodeType === 1 && !/SCRIPT|STYLE/.test(n.tagName)) { const w = document.createTreeWalker(n, 4); while (w.nextNode()) note(w.currentNode.data); for (const e of [n, ...n.querySelectorAll('[title],[placeholder],[aria-label]')]) for (const a of ['title', 'placeholder', 'aria-label']) note(e.getAttribute?.(a)); } } }).observe(document.body, { childList: true, subtree: true, characterData: true }); };
  const charge = p => p.evaluate(async () => { for (const s of ['audit.js', 'simquetes.js']) await new Promise((r, j) => { const e = document.createElement('script'); e.src = s; e.onload = r; e.onerror = j; document.head.append(e); }); window.TOURS = ['repos', 'marchand', 'puits', 'biblio', 'runes', 'q_sortie', ...Object.keys(BUILD_ACT).filter(a => a.startsWith('q_'))]; });
  const vus = new Set(), un = async (nom, f) => { const p = await joueur({ niveau: 60, best: 89, deuil: true }, { langue: 'en-US' }); vrai(/\/en\//.test(p.url()), 'un navigateur anglais arrive sur la version française'); await charge(p); await p.evaluate(guet); const r = await p.evaluate(f => eval(f), f); for (const t of await p.evaluate(() => [...VUS])) vus.add(t); infos.push(`${nom} : ${JSON.stringify(r).slice(0, 900)}`); return p; };
  await Promise.all([un('fenêtres', 'auFenetres()'), un('villes', 'auVilles()'), un('lieux', "Promise.race([auLieux(Object.keys(BUILD_ACT).filter(a => !TOURS.includes(a))), auCalme(65000).then(() => 'trop long')])"), un('lieux de la tour', "(__aubrumeDebug.etage(14), auLieux(TOURS.filter(a => !a.startsWith('q_'))))")]);
  if (vus.size) { infos.push('FRANÇAIS :\n       ' + [...vus].slice(0, 60).join('\n       ')); ko.push(vus.size + ' textes français vus'); }
  // 3. Réglages : anglais, français, anglais. La partie et les noms suivent
  const p = await joueur({ niveau: 20, best: 12 }); await p.evaluate(() => { gv().mis = gOffres().map(m => ({ ...m, n: 0 })); store(); }); vrai(!/\/en\//.test(p.url()), 'un navigateur français arrive sur la version anglaise');
  const etat = () => p.evaluate(() => ({ url: location.pathname, lang: document.documentElement.lang, coins: save.coins, best: save.best, team: save.team.map(m => m.id + m.lvl).join(), nom: save.name, titre: $('#win .wtitle span').textContent, sac: ITEMS.lanterne[0], sk: JSON.stringify(Object.values(SKNOM)), mis: gv().mis.map(m => m.t).join('; ') }));
  const change = async l => { await p.evaluate(() => { __aubrumeDebug.fermer(); openSettings(); }); const a = await etat(); await photo(p, 'langue-' + (l === 'en' ? 'fr' : 'en')); await Promise.all([p.waitForNavigation(), p.click(`[data-lang=${l}]`)]); await p.waitForFunction(() => mode === 'title' && document.querySelector('#title [data-v]')?.offsetParent); await photo(p, 'langue-titre-' + l); await p.click('[data-v=cont]'); await p.waitForFunction(() => mode === 'world'); return a; };
  const a = await change('en'), b = await change('fr'); await p.evaluate(() => openSettings()); const c = await etat();
  vrai(a.titre === 'Réglages' && b.titre === 'Settings' && b.sac === 'Lantern' && c.titre === 'Réglages' && b.lang === 'en', JSON.stringify([a, b, c]).slice(0, 600));
  for (const k of ['coins', 'best', 'team', 'nom', 'sk']) vrai(a[k] === b[k] && a[k] === c[k], k + ' change avec la langue : ' + String(a[k]).slice(0, 200) + ' / ' + String(b[k]).slice(0, 200));
  infos.push(a.mis, b.mis); vrai(a.mis === c.mis && a.mis !== b.mis && /Defeat four \w+-type|Defeat four/.test(b.mis) && !/\b(feu|eau|plante|vent|roche|ombre|foudre)\b/.test(b.mis), 'missions : ' + [a.mis, b.mis, c.mis].join(' | '));
  vrai(!ko.length, ko.join('\n     '));
};

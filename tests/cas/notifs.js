// Notifications : une seule pile, titre et icône, file d'attente, regroupement, compte, expiration, croix, clics jamais bloqués,
// combat et fenêtres, disque plein, derniers messages dans Quêtes, infobulles.
exports.limite = 75;
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const pose = async (taille) => { const p = await joueur({ niveau: 24, best: 34 }, taille ? { taille } : {}); await p.evaluate(async () => { await __aubrumeDebug.attends(900); await __aubrumeDebug.passer(1500); GNOTE.q = []; GNOTE.log = []; GNOTE.el?.replaceChildren(); }); return p; };
  const lit = p => p.evaluate(() => [...document.querySelectorAll('.gn:not(.out)')].map(d => ({ c: d.className, t: d.querySelector('b').textContent, x: [...d.querySelectorAll('span')].map(s => s.textContent).join('|'), fx: !!d.querySelector('.fx'), ic: !!d.querySelector('svg, img') })));
  const vide = p => p.evaluate(() => { GNOTE.q = []; GNOTE.el?.replaceChildren(); });
  const pile = async () => {
    const p = await pose();
    await p.evaluate(() => { for (const [t, x, i] of [['info', 'La brume monte ce soir.'], ['ok', 'Tu as aidé Pia'], ['quete', 'Mission terminée : trois cristaux'], ['objet', '+1 Potion', 'potion'], ['pieces', '+30 pièces'], ['erreur', "Ta partie ne s'enregistre plus. Libère de la place sur le disque."]]) notif(t, x, i); });
    await attends(1000); let l = await lit(p); vrai(l.length === 3, 'trois au plus : ' + l.length); vrai(l.every(n => n.t && n.ic), 'titre et icône'); vrai(await p.evaluate(() => GNOTE.q.length === 3), 'le reste attend'); await photo(p, 'notifs-pile');
    // rien ne cache la minicarte, l'objectif ou l'équipe, et un clic traverse
    const g = await p.evaluate(() => { const R = e => document.querySelector(e).getBoundingClientRect(), a = R('#gains'), o = ['#rcol', '#lcol', '#chat'].filter(q => { const b = R(q); return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }), d = R('.gn'); return { o, sous: document.elementFromPoint(d.left + 60, d.top + 20).closest('#gains') ? 1 : 0 }; });
    vrai(!g.o.length, 'recouvre ' + g.o); vrai(!g.sous, 'la notification bloque les clics');
    await p.waitForFunction(() => [...document.querySelectorAll('.gn.item')].some(d => d.querySelectorAll('span').length === 2), null, { timeout: 9000 }); await p.waitForSelector('.gn.erreur'); l = await lit(p); infos.push('objet et pièces dans un seul billet : ' + l.find(n => /item/.test(n.c)).x);
    vrai(l.find(n => /erreur/.test(n.c)).fx, 'croix sur l\'erreur'); await p.click('.gn.erreur .fx'); await attends(400); vrai(!await p.locator('.gn.erreur').count(), 'fermée à la main'); await p.waitForFunction(() => !document.querySelector('.gn'), null, { timeout: 10000 });
    // le même message dix fois : un seul billet qui compte
    await p.evaluate(() => notif('ok', 'Encore toi')); await attends(500); for (let i = 0; i < 3; i++) { await p.evaluate(() => notif('ok', 'Encore toi')); await attends(450); } l = await lit(p); vrai(l.length === 1 && /x4$/.test(l[0].x), 'répétition : ' + JSON.stringify(l)); await vide(p);
    // chat replié : le message du serveur se voit aussi, une seule fois
    await p.evaluate(() => { document.querySelector('#chat').classList.add('min'); coDit('Nino est revenu.'); }); await attends(500); l = await lit(p); vrai(l.length === 1 && /multi/.test(l[0].c), 'message du groupe : ' + JSON.stringify(l)); await vide(p);
    // derniers messages
    await p.evaluate(() => { qTab = 'main'; openQuests(); }); vrai(await p.locator('#win .nlog .qrow').count() >= 6, 'derniers messages dans Quêtes'); await p.click('#win .nlog summary'); await photo(p, 'notifs-journal'); await p.evaluate(() => closeWin());
    // en Gros
    await p.evaluate(() => { SET.txt = 'gros'; applySettings(); notif('alerte', "Nino est à terre ! Tu as une minute pour venir l'aider."); }); await attends(700); const h = await p.evaluate(() => { const b = document.querySelector('.gn').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }); vrai(h, 'sort de l\'écran en Gros'); await photo(p, 'notifs-gros'); await p.evaluate(() => { SET.txt = 'petit'; applySettings(); }); await vide(p);
    // infobulle
    await p.evaluate(() => openBag()); await attends(400); const b = p.locator('#win .sac button[title]').nth(8); await b.hover(); await attends(700); vrai(await p.evaluate(() => document.querySelector('#bulle').textContent.length > 2 || 'rien'), 'infobulle vide'); await p.mouse.move(2, 2); await attends(100); vrai(await p.evaluate(() => !document.querySelector('#bulle').textContent && [...document.querySelectorAll('#win .sac [title]')].every(e => e.title)), 'infobulle rangée, title rendu');
  };
  const combat = async () => {
    const p = await pose(); await p.evaluate(() => { __aubrumeDebug.etage(12); __aubrumeDebug.combat('sauvage'); }); await p.waitForFunction(() => battleOpen()); for (let i = 0; i < 40 && !await p.locator('#bact .btn').count(); i++) { await p.keyboard.press('Space'); await attends(250); }
    await vide(p); await p.evaluate(() => { notif('objet', '+1 Potion', 'potion'); notif('alerte', 'Connexion perdue, tu continues en solo'); }); await attends(700); const l = await lit(p); vrai(l.length === 1 && /alerte/.test(l[0].c), 'en combat, seulement l\'important : ' + JSON.stringify(l)); await photo(p, 'notifs-combat');
    const o = await p.evaluate(() => { const R = e => e.getBoundingClientRect(), a = R(document.querySelector('.gn')); return [...document.querySelectorAll('#battle .plate, #battle .floor, #bmsg, #bact .btn')].filter(e => { const b = R(e); return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }).map(e => e.className || e.id); }); vrai(!o.length, 'cache en combat : ' + o);
  };
  const disque = async () => {
    const p = await pose(); await p.evaluate(() => { window.__s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === SAVE_KEY) throw new DOMException('plein', 'QuotaExceededError'); return __s.call(this, k, v); }; store(); store(); }); await p.waitForSelector('.gn.erreur'); vrai((await lit(p)).filter(n => /erreur/.test(n.c)).length === 1, 'une seule alerte'); vrai(await p.evaluate(() => paGarde() === false), 'la pause ne doit pas dire que c\'est enregistré');
    await p.evaluate(() => { Storage.prototype.setItem = __s; store(); }); await p.waitForSelector('.gn.sauve'); vrai(await p.evaluate(() => paGarde()), 'enregistrée de nouveau'); await photo(p, 'notifs-disque');
    // fenêtre ouverte : en bas, sans toucher au titre ni à la croix
    await vide(p); await p.evaluate(() => { openTeam(); notif('objet', '+1 Potion', 'potion'); }); await attends(700); vrai(await p.evaluate(() => { const a = document.querySelector('.gn').getBoundingClientRect(), t = document.querySelector('.wtitle').getBoundingClientRect(); return a.top > t.bottom + 200; }), 'cache le titre de la fenêtre'); await p.keyboard.press('Escape'); vrai(await p.evaluate(() => !infoOpen()), 'Échap ferme toujours');
    // mouvement réduit
    await p.evaluate(() => { SET.calme = true; applySettings(); notif('info', 'Sans mouvement'); }); await p.waitForFunction(() => /Sans/.test(document.querySelector('#gains').textContent), null, { timeout: 9000 }); vrai(await p.evaluate(() => getComputedStyle([...document.querySelectorAll('.gn')].at(-1)).animationName === 'none'), 'animation en mouvement réduit');
  };
  await Promise.all([pile(), combat(), disque()]);
};

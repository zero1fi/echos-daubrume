// Échos d'Aubrume : menu de pause (Échap). Reprendre, raccourcis, Réglages, retour au menu après confirmation. Chargé en dernier.
// Le menu prend la place de curMenu : le monde et les monstres attendent. Sur le choix d'un combat, il rend la main au même choix.
const PA = { on: false, i: 0, av: null, key: null, win: 0 };
// libre : en jeu, rien d'ouvert, aucune scène en cours
const paLibre = () => !PA.on && mode === 'world' && save?.team?.length && !msg && !curMenu && !lock && !battleOpen() && !INTRO.on && !FF.on && $('#win').classList.contains('hidden') && $('#chest').classList.contains('hidden');
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.repeat || e.target.tagName === 'INPUT') return;
  if (paLibre()) { e.preventDefault(); e.stopImmediatePropagation(); return paOuvre(); }
  // combat : Échap revient d'abord en arrière ; s'il n'y a nulle part où revenir, c'est la pause
  if (PA.on || !battleOpen() || msg || !curMenu || infoOpen() || $('#bact .back') || $('#bact.arming') || !$('#bact .btn')) return;
  const m = curMenu; e.preventDefault(); e.stopImmediatePropagation(); press('b'); if (curMenu === m && !msg) paOuvre(m);
}, true);

// la page montre l'endroit exact où on s'est arrêté, pris sur l'image du jeu
function paImage(c) {
  const g2 = c.getContext('2d'), bat = battleOpen(); g2.imageSmoothingEnabled = false;
  if (bat) { const s = $('#bcv'), h = s.width * c.height / c.width; return g2.drawImage(s, 0, Math.max(0, (s.height - h) * .6), s.width, h, 0, 0, c.width, c.height); }
  draw(); const w = c.width * Z, h = c.height * Z, x = (P.x * 16 + 8) * Z - cam.x - w / 2, y = (P.y * 16 + 4) * Z - cam.y - h / 2;
  g2.drawImage(cv, Math.max(0, Math.min(cv.width - w, x)), Math.max(0, Math.min(cv.height - h, y)), w, h, 0, 0, c.width, c.height);
}
function paOuvre(av = null) {
  for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false; P.path = P.goal = null; hover = null;
  const combat = battleOpen(), but = $('#goal .t')?.textContent || '', d = document.createElement('div'); d.id = 'pause'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Pause');
  const garde = !combat && paGarde();
  d.innerHTML = `<div class="pam"></div>
    <div class="pap"><canvas width="216" height="80"></canvas><div class="pat"><img src="${headURL(save.skin)}" alt=""><p><b>${esc(save.name)}</b><span>${esc(map().name || '')}</span></p><p class="par"><small>Record</small><b>${save.best || 0}</b></p></div>
      ${but ? `<div class="pab"><small>À faire</small><p>${esc(but)}</p></div>` : ''}
      <div class="pae">${save.team.map(m => { const k = Math.max(0, Math.min(1, m.hp / stat(m, 'hp'))); return `<span class="${k ? '' : 'ko'}" title="${esc(nm(m))}"><img src="${icon(m.id)}" alt="${esc(nm(m))}"><i><u class="${k < .25 ? 'bas' : ''}" style="width:${Math.round(k * 100)}%"></u></i></span>`; }).join('')}</div></div>`;
  const img = d.querySelector('canvas'); try { paImage(img); } catch { img.remove(); }
  document.body.append(d); document.body.classList.add('enpause');
  const etat = combat ? 'Le combat attend ton retour.' : paDuo() ? 'À deux, la Tour continue pendant ta pause.' : Q.play ? "Ce souvenir n'est pas encore sauvegardé." : (garde ? 'Ta partie est en pause et sauvegardée.' : 'Ta partie est en pause.') + (net.on && Object.keys(net.others).length ? ' Les autres joueurs continuent la leur.' : '');
  const perte = combat ? 'Quitter maintenant arrête le combat. Tes Échos gardent leurs blessures.' : paDuo() ? 'Ton partenaire continue sans toi. Ta partie est sauvegardée.' : Q.play ? "Ce souvenir n'est pas sauvegardé, il recommencera au début." : 'Ta partie est sauvegardée. Tu reprendras ici même.';
  const pam = d.querySelector('.pam'), lig = (v, t, i) => `<button type="button" class="btn lig" data-v="${v}">${ico(i)}<span>${t}</span></button>`, bt = (v, t, s = '', c = 'pierre') => `<button type="button" class="btn ${c}" data-v="${v}"><span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`;
  let R = [], B2 = [], luc, vue = 'menu', but2 = '';
  const pose = (n, son) => { if (n === PA.i && son) return; PA.i = n; B2.forEach((b, j) => b.classList.toggle('sel', j === n)); const b = B2[n]; luc.style.top = b.offsetTop + b.offsetHeight / 2 + 'px'; luc.style.opacity = b.matches('.repr') ? '' : 0; if (son) { sonT('va'); if (pam.contains(document.activeElement)) b.focus({ preventScroll: true }); } };
  const prend = b => {
    if (PA.fin || infoOpen() || performance.now() - PA.win < 350) return; const v = b.dataset.v; sonT('ok');
    if (v === 'va') paFerme(); else if (v === 'set') openSettings(); else if (v === 'titre' || v === 'fin') { but2 = v; montre('sur'); } else if (v === 'non') montre('menu', but2); else if (v === 'oui') paQuitte(but2, d, () => montre('menu', but2));
    else { paFerme(); openInfo(v); } // équipe, sac, carte, quêtes : la même fenêtre qu'en jeu
  };
  // deux vues : le menu, et la question avant de partir
  const montre = (v, sur) => {
    vue = v; const quitte = but2 === 'fin' ? 'Quitter le jeu' : 'Retour au menu';
    pam.innerHTML = v === 'sur' ? `<h2>Partir ?</h2><p class="pasur">${perte}</p>${bt('non', 'Rester', '', 'papier repr')}<div class="lignes">${lig('oui', quitte, 'porte')}</div><i class="luc"></i>`
      : `<h2>Pause</h2>${bt('va', 'Reprendre', '', 'papier repr')}${combat ? '' : `<div class="parac">${[['team', 'Équipe'], ['bag', 'Sac'], ['quest', 'Quêtes'], ['map', 'Carte'], ['box', 'Réserve'], ['bless', 'Bénédictions'], ['rec', 'Classement'], SIDE.find(s => s[0] === 'guilde') || ['guide', 'Guide']].map(([k, n]) => `<button type="button" class="btn tui" data-v="${k}">${ico(k)}<span>${n}</span></button>`).join('')}</div>`}<div class="lignes">${lig('set', 'Réglages', 'set')}${lig('titre', 'Retour au menu', 'porte')}${NATIF ? lig('fin', 'Quitter le jeu', 'porte') : ''}</div><i class="luc"></i><p class="paetat" role="status">${etat}</p>`;
    B2 = [...pam.querySelectorAll('.btn')]; luc = pam.querySelector('.luc'); R = []; for (const b of B2) { const p = b.closest('.parac'), h = b.offsetTop; if (p && R.at(-1)?.p === p && R.at(-1).h === h) R.at(-1).push(B2.indexOf(b)); else R.push(Object.assign([B2.indexOf(b)], { p, h })); }
    B2.forEach((b, j) => { b.onpointermove = e => { if (e.movementX || e.movementY) pose(j, 1); }; b.onfocus = () => pose(j, 1); b.onclick = () => { pose(j); prend(b); }; });
    pose(Math.max(0, B2.findIndex(b => b.dataset.v === sur)));
  };
  PA.on = true; PA.av = av; PA.key = curMenu = { key: k => {
    if (infoOpen() || PA.fin) return; if (k === 'w_son') return toggleSound();
    const y = R.findIndex(r => r.includes(PA.i)), r = R[y], x = r.indexOf(PA.i);
    if (k === 'up' || k === 'down') { const n = R[(y + (k === 'up' ? R.length - 1 : 1)) % R.length]; pose(n[Math.min(x, n.length - 1)], 1); } else if (k === 'left' || k === 'right') pose(r[(x + (k === 'left' ? r.length - 1 : 1)) % r.length], 1);
    else if (k === 'a') prend(B2[PA.i]); else if (k === 'b') { sonT('va'); if (vue === 'sur') montre('menu', but2); else paFerme(); }
  } };
  montre('menu'); document.activeElement?.blur?.();
}
const paDuo = () => typeof CO !== 'undefined' && !!CO.s;
// écrit la partie et relit ce qui est sur le disque : vrai seulement si elle y est
function paGarde() { try { store(); return !NSAUVE.mal && !Q.play && JSON.parse(localStorage.getItem(SAVE_KEY))?.name === save.name; } catch { return false; } }
function paFerme() { if (!PA.on) return; if (curMenu === PA.key) curMenu = PA.av; PA.on = false; PA.av = PA.key = null; document.body.classList.remove('enpause'); $('#pause')?.remove(); msgEnd = performance.now(); } // msgEnd : la touche qui reprend ne parle pas à la personne d'en face
async function paQuitte(v, d, rate) {
  PA.fin = true; d.querySelectorAll('.btn').forEach(b => b.disabled = true); const t = d.querySelector('.pasur'); t.textContent = 'Sauvegarde...';
  // stockage plein ou bloqué : on ne part pas sans le dire
  if (!Q.play && !paGarde()) { PA.fin = false; rate(); const e = d.querySelector('.paetat'); e.textContent = "La sauvegarde a échoué, rien n'est fermé. Libère de la place sur le disque, puis réessaie."; return e.classList.add('mal'); }
  await Promise.race([Promise.all([svFichier(), svEnvoie()]).catch(() => {}), sleep(1500)]);
  if (v === 'fin') return NATIF.quitte(); try { sessionStorage.setItem('echos_retour', '1'); } catch {} $('#fade').classList.add('on'); setTimeout(() => location.reload(), 350);
}
// la fenêtre des Réglages se ferme : le même clic ne doit pas choisir un bouton dessous
new MutationObserver(() => { if ($('#win').classList.contains('hidden')) PA.win = performance.now(); }).observe($('#win'), { attributes: true, attributeFilter: ['class'] });
// à deux, le jeu peut ouvrir son propre choix pendant la pause : il passe devant
setInterval(() => { if (PA.on && !PA.fin && (curMenu !== PA.key || msg || INTRO.on || FF.on || !battleOpen() && lock)) paFerme(); }, 200);

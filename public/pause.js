// Échos d'Aubrume : menu de pause (Échap). Reprendre, Réglages, sauvegarder et quitter. Chargé en dernier.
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
  const L = [['va', 'Reprendre', ''], ['set', 'Réglages', ''], ...(NATIF ? [['titre', 'Retour au menu', 'Sauvegarde, puis écran titre'], ['fin', 'Sauvegarder et quitter', 'Ferme le jeu']] : [['titre', 'Sauvegarder et quitter', 'Retour à l\'écran titre']])];
  d.innerHTML = `<div class="pam"><h2>Pause</h2>${L.map(([v, t, s]) => `<button type="button" class="btn" data-v="${v}"><span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`).join('')}<i class="luc"></i></div>
    <div class="pap"><canvas width="216" height="80"></canvas><div class="pat"><img src="${headURL(save.skin)}" alt=""><p><b>${esc(save.name)}</b><span>${esc(map().name || '')}</span></p><p class="par"><small>Record</small><b>${save.best || 0}</b></p></div>
      ${but ? `<div class="pab"><small>À faire</small><p>${esc(but)}</p></div>` : ''}
      <div class="pae">${save.team.map(m => { const k = Math.max(0, Math.min(1, m.hp / stat(m, 'hp'))); return `<span class="${k ? '' : 'ko'}" title="${esc(nm(m))}"><img src="${icon(m.id)}" alt="${esc(nm(m))}"><i><u class="${k < .25 ? 'bas' : ''}" style="width:${Math.round(k * 100)}%"></u></i></span>`; }).join('')}</div>
      <p class="paetat" role="status">${combat ? 'Quitter maintenant arrête le combat. Tes Échos gardent leurs blessures.' : typeof CO !== 'undefined' && CO.s ? 'À deux, la Tour continue pendant ta pause.' : 'Ta partie reprendra ici.'}</p></div>`;
  const img = d.querySelector('canvas'); try { paImage(img); } catch { img.remove(); }
  document.body.append(d); document.body.classList.add('enpause');
  const B2 = [...d.querySelectorAll('.pam .btn')], luc = d.querySelector('.luc');
  const pose = (n, son) => { if (n === PA.i && son) return; PA.i = n; B2.forEach((b, j) => b.classList.toggle('sel', j === n)); luc.style.top = B2[n].offsetTop + B2[n].offsetHeight / 2 + 'px'; if (son) sonT('va'); };
  const prend = b => { if (PA.fin || infoOpen() || performance.now() - PA.win < 350) return; const v = b.dataset.v; sonT('ok'); if (v === 'va') paFerme(); else if (v === 'set') openSettings(); else paQuitte(v, d); };
  B2.forEach((b, j) => { b.onpointermove = e => { if (e.movementX || e.movementY) pose(j, 1); }; b.onfocus = () => pose(j, 1); b.onclick = () => { pose(j); prend(b); }; });
  PA.on = true; PA.av = av; PA.key = curMenu = { key: k => { if (infoOpen() || PA.fin) return; const n = B2.length; if (k === 'w_son') toggleSound(); else if (k === 'up' || k === 'left') pose((PA.i + n - 1) % n, 1); else if (k === 'down' || k === 'right') pose((PA.i + 1) % n, 1); else if (k === 'a') prend(B2[PA.i]); else if (k === 'b') { sonT('va'); paFerme(); } } };
  pose(0); document.activeElement?.blur?.();
}
function paFerme() { if (!PA.on) return; if (curMenu === PA.key) curMenu = PA.av; PA.on = false; PA.av = PA.key = null; document.body.classList.remove('enpause'); $('#pause')?.remove(); msgEnd = performance.now(); } // msgEnd : la touche qui reprend ne parle pas à la personne d'en face
async function paQuitte(v, d) {
  PA.fin = true; d.querySelectorAll('.btn').forEach(b => b.disabled = true); d.querySelector('.paetat').textContent = 'Sauvegarde...';
  store(); await Promise.race([Promise.all([svFichier(), svEnvoie()]).catch(() => {}), sleep(1500)]);
  if (v === 'fin') return NATIF.quitte(); try { sessionStorage.setItem('echos_retour', '1'); } catch {} $('#fade').classList.add('on'); setTimeout(() => location.reload(), 350);
}
// la fenêtre des Réglages se ferme : le même clic ne doit pas choisir un bouton dessous
new MutationObserver(() => { if ($('#win').classList.contains('hidden')) PA.win = performance.now(); }).observe($('#win'), { attributes: true, attributeFilter: ['class'] });
// à deux, le jeu peut ouvrir son propre choix pendant la pause : il passe devant
setInterval(() => { if (PA.on && !PA.fin && (curMenu !== PA.key || msg)) paFerme(); }, 200);

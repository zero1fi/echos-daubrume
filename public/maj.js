// Échos d'Aubrume : mises à jour de l'application. Un grand écran sur le titre, jamais en pleine partie.
// La recherche part dès l'ouverture, puis toutes les dix minutes et quand la fenêtre revient devant.
const MAJ = { v: null, non: '', dit: '', t: 0, occ: 0 };
const majLibre = () => mode === 'title' && !ENT.on && !$('#title').classList.contains('hidden');

async function majCherche() {
  if (!NATIF) return false; if (MAJ.occ) return !!MAJ.v; MAJ.t = Date.now();
  try { const v = await NATIF.majCherche(); if (v) { MAJ.v = v; majTitre(); } return !!v; } catch { return null; }
}
// appelé quand une version est trouvée, et par title() quand le menu arrive
function majTitre() {
  const v = MAJ.v; if (!v) return;
  if (!majLibre()) { if (mode === 'world' && MAJ.dit !== v.version) { MAJ.dit = v.version; notif('info', 'Une mise à jour du jeu est prête. Retourne au menu pour l\'installer.'); } return; }
  if (MAJ.non !== v.version) return majOuvre();
  if (!$('#majavis')) { const b = Object.assign(document.createElement('button'), { id: 'majavis', type: 'button', className: 'btn papier', textContent: `Mise à jour ${v.version}` }); b.onclick = majOuvre; $('#title').append(b); }
}

PEINT.maj = (S, c) => { // la porte de la Tour, la nuit : quelqu'un vient d'allumer les lanternes
  const { W } = S, x = Math.round(W * .62), L = ctPorteTour(S, c, x), s = loadSave(), peau = () => ctSkin(s?.skin || 'heroine_red'), id = s?.team?.find(m => SP[m.id])?.id || 'brasilard';
  for (const k of [-1, 1]) ctLanterne(S, c, x + k * 50, 96, { pied: 42, s: -k, r: 34 }); ctLanterne(S, c, 34, 100, { pied: 50, s: 1, col: '#ffb45a', r: 38 });
  ctPerso(S, peau, x - 10, 102, 'up'); ctEcho(S, id, x + 16, 102, { petit: 1 }); ctBrume(S, 80, .3, '#b8e8e0', 2); ctAvant(S, L);
};

function majOuvre() {
  if ($('#maj')) return; const v = MAJ.v, en = document.documentElement.lang === 'en', l = String(en && v.notes_en || v.notes || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 7);
  const d = document.createElement('div'); d.id = 'maj'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'majt'); d.classList.toggle('doux', entDoux());
  d.innerHTML = `<div class="mfr"><div class="mim"><canvas width="296" height="104" aria-hidden="true"></canvas><b>${esc(v.version)}</b></div>
    <h2 id="majt">Une nouvelle version est prête</h2><div class="mco"><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="mba" hidden><p role="status"></p><span>${'<i></i>'.repeat(25)}</span></div>
    <div class="mbt"><button type="button" class="btn gold moui" data-m="oui">Mettre à jour</button><button type="button" class="btn papier" data-m="non">Plus tard</button><p><span>Tu joues avec la ${esc(NATIF.version)}.</span> <span>Ta partie est gardée, le jeu se rouvre tout seul.</span></p></div></div>`;
  $('#majavis')?.remove(); document.body.append(d); ctAnime(ctPeint('maj', { fl: 1 }), d.querySelector('canvas'));
  const oui = d.querySelector('[data-m=oui]'), non = d.querySelector('[data-m=non]'), ba = d.querySelector('.mba'), p = ba.querySelector('p'), tete = d.querySelector('h2');
  const ferme = () => { if (MAJ.occ) return; MAJ.non = v.version; removeEventListener('keydown', touche, true); d.remove(); majTitre(); };
  const avance = n => { const k = Math.max(0, Math.min(100, Math.round(n))); p.textContent = k < 100 ? `Téléchargement ${k} %` : 'Le jeu va se fermer, puis se rouvrir.'; ba.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', (i + 1) * 4 <= k)); };
  oui.onclick = async () => {
    if (MAJ.occ) return; MAJ.occ = 1; d.classList.add('va'); ba.hidden = false; tete.textContent = `La version ${v.version} s'installe`; avance(0); ba.classList.remove('rate');
    try { await svFichier(); await NATIF.majInstalle(avance); } catch (e) {
      console.warn('maj', e); MAJ.occ = 0; d.classList.remove('va'); ba.classList.add('rate'); tete.textContent = 'La mise à jour n\'a pas marché'; p.textContent = 'Vérifie ta connexion, puis réessaie. Ta version actuelle marche toujours.'; oui.textContent = 'Réessayer'; oui.focus();
    }
  };
  non.onclick = ferme;
  // les touches ne passent pas au menu derrière ; F11 et Alt + Entrée restent à l'application
  const touche = e => {
    if (!d.isConnected) return removeEventListener('keydown', touche, true); if (/^F\d+$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); if (MAJ.occ) return e.preventDefault();
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) ferme(); } else if (/^(Tab|Arrow.*)$/.test(e.key)) { e.preventDefault(); (document.activeElement === oui ? non : oui).focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { if (e.repeat || !d.contains(document.activeElement)) { e.preventDefault(); if (!e.repeat) oui.focus(); } } else e.preventDefault();
  };
  addEventListener('keydown', touche, true); d.addEventListener('click', e => e.stopPropagation()); oui.focus({ preventScroll: true });
}

if (NATIF) {
  majCherche().then(r => { if (r === null) setTimeout(majCherche, 15e3); }); // pas encore de réseau : on réessaie une fois, vite
  setInterval(majCherche, 10 * 60e3); addEventListener('focus', () => { if (Date.now() - MAJ.t > 60e3) majCherche(); });
}

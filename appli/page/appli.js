// Lancé avant le jeu, seulement dans l'application : réseau vers Render, partie relue depuis le fichier, touches de navigateur coupées.
(() => {
  const D = window.__AUBRUME; delete window.__AUBRUME; if (window.top !== window || location.hostname !== 'aubrume.localhost') return;
  const appel = (c, o) => window.__TAURI_INTERNALS__.invoke(c, o), RESEAU = /^\/(events|sauve|state|chat|record|dm|arena|arank|guild|coop)(\?|$)/;
  const ou = u => typeof u === 'string' && RESEAU.test(u) ? D.serveur + u : u;
  const f0 = window.fetch.bind(window); window.fetch = (u, o) => f0(ou(u), o);
  window.EventSource = class extends window.EventSource { constructor(u, o) { super(ou(u), o); } };

  // le fichier sert si le stockage du jeu a été vidé ou s'il a pris du retard (coupure de courant)
  try {
    const p = D.partie; let m = {}; try { m = JSON.parse(localStorage.getItem('echos_copie')) || {}; } catch {}
    const ici = localStorage.getItem('echos_save_v3');
    if (p?.save && !localStorage.getItem('echos_vide') && (!ici || p.t > (m.t || 0) + 1 && p.save !== ici)) { if (ici) localStorage.setItem('echos_avant', ici); localStorage.setItem('echos_save_v3', p.save); localStorage.setItem('echos_copie', JSON.stringify({ base: p.base || m.base || 0, sale: 1, t: p.t })); }
    if (p?.cle && !localStorage.getItem('echos_cle')) localStorage.setItem('echos_cle', p.cle);
    if (p?.pc && !localStorage.getItem('echos_pc')) localStorage.setItem('echos_pc', p.pc);
  } catch (e) { console.warn('partie du fichier', e); }

  let avance = () => {};
  const N = window.AUBRUME_APPLI = {
    version: D.version, estPlein: false,
    garde: (texte, nom) => appel('garde', { texte, nom }), dossier: () => appel('dossier'),
    plein: on => appel('plein', { on }).then(() => { N.estPlein = on; }),
    // range la partie, puis ferme. La croix de la fenêtre passe aussi par ici
    ferme: async () => { try { if (typeof svFichier === 'function') await Promise.race([svFichier(), new Promise(r => setTimeout(r, 1000))]); } finally { appel('quitte'); } }, quitte: () => N.ferme(),
    majCherche: () => appel('maj_cherche'), majInstalle: f => { avance = f; return appel('maj_installe'); }, avance: p => avance(p),
  };
  const taille = () => { N.estPlein = innerWidth >= screen.width && innerHeight >= screen.height; }; addEventListener('resize', taille); taille();
  addEventListener('keydown', e => {
    const k = e.key; if (k === 'F11' || k === 'Enter' && e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) N.plein(!N.estPlein); return; }
    if (/^F([3567]|12)$/.test(k) || e.ctrlKey && /^[rpfgjuso0+=-]$/i.test(k) || e.altKey && /^Arrow(Left|Right)$/.test(k)) e.preventDefault(); // recharger, imprimer, chercher, zoomer
  }, true);
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false, capture: true });
  addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
  for (const t of ['dragover', 'drop']) addEventListener(t, e => e.preventDefault());
})();

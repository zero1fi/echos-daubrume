// Échos d'Aubrume : où s'arrête l'histoire pour l'instant. Les étages 90 à 100 ne sont pas finis : zero choisira leur direction artistique.
// Tout passe par CFG.histoire (dernier étage ouvert). Le jour où la suite est prête : CFG.histoire = 100 ici, et C.etageMax = 100 dans coop-serveur.js.
// Une ancienne partie déjà arrivée au 90 ou plus garde son accès : rien ne lui est repris.
CFG.histoire = 89;
const suiteOuverte = () => CFG.histoire >= CFG.floors || !!save?.cycle || (save?.ckpt || 0) > CFG.histoire || (save?.best || 0) > CFG.histoire;
const suiteFermee = fl => fl > CFG.histoire && !suiteOuverte();
// le portail du dernier étage ouvert : on garde tout, on peut revenir à cet étage par Voyager
const _stairsS = stairsEvent;
stairsEvent = async () => {
  const deux = save.dun?.co && coIci?.(); if (save.map !== 'donjon' || !DG || !(deux ? DG.fl + 1 > CFG.histoire : suiteFermee(DG.fl + 1))) return _stairsS();
  if (DG.mobs.some(o => o.boss) || npcs().some(n => n.trainer && !save.flags[n.id])) return _stairsS();
  const fl = DG.fl, tot = (save.cycle || 0) * CFG.floors + fl; if (tot > (save.best || 0)) { save.best = tot; netRecord(); }
  await say(`Le portail est éteint. L'histoire s'arrête ici pour l'instant, à l'étage ${fl}. La suite arrivera plus tard.`);
  const c = await menu([{ html: '<span>Rentrer au village<small>Tu gardes tes objets, pièces, niveaux et Échos</small></span>', value: 1, cls: 'gold center' }, { label: 'Utiliser un objet', value: 2, cls: 'center' }, { label: 'Rester ici', value: 0, cls: 'center' }], { cancel: true, cols: 1, title: `Portail, étage ${fl}` });
  if (c === 2) return useOutside(); if (!c) return;
  if (deux) coQuitte();
  save.snap = null; save.dun = null; save.run = {}; DG = null; save.away = { fl, cy: save.cycle || 0 }; healAll();
  sfx('temple_bell.mp3', .3); await fade(() => place('bourg', 18, 8, 'down')); music(mapMusic()); store();
  await say(`Tu peux revenir à l'étage ${fl} quand tu veux, avec le bouton Voyager.`);
};
// filet : aucun autre chemin (menu, halte, ancienne étape) ne mène à un étage fermé
const _goFloorS = goFloor; goFloor = async fl => { if (!suiteFermee(fl)) return _goFloorS(fl); if (save.map === 'donjon' || save.map === 'halte') { save.snap = null; save.dun = null; save.run = {}; DG = null; await fade(() => place('bourg', 18, 8, 'down')); } return say("Ces étages ne sont pas encore ouverts."); };
// quêtes, objectif et guilde : rien n'envoie vers un étage fermé
const _goalS = goalText; goalText = () => { if (AVIS.fin > performance.now() && save?.map === 'donjon') return AVIS.t; const t = _goalS(); return t.startsWith('Dépasse ton record') && !suiteOuverte() && (save.best || 0) >= CFG.histoire ? `Tu as atteint l'étage ${CFG.histoire}. La suite de l'histoire arrivera plus tard` : t; };
const _questListS = questList; questList = () => { const q = _questListS(); if (!suiteOuverte()) q.main = [...q.main.filter(([t]) => !(/étage (\d+)$/.exec(t)?.[1] > CFG.histoire)), [`Atteindre l'étage ${CFG.histoire}`, (save.best || 0) >= CFG.histoire]]; return q; };
for (const a of ARCS) for (const s of a.etapes) if ((s.fl || s.from) > CFG.histoire) { const t = s.ind; Object.defineProperty(s, 'ind', { enumerable: true, configurable: true, get: () => suiteOuverte() ? t : 'La suite de son histoire arrivera avec les derniers étages.' }); }

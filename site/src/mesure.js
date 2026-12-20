// Mesure d'audience facultative (config.mjs). Rien ne part si le navigateur demande à ne pas être suivi.
(() => {
  const s = document.currentScript; if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const m = document.createElement('script'); m.src = s.dataset.src; m.async = true; for (const [k, v] of Object.entries(JSON.parse(s.dataset.attributs))) m.setAttribute(k, v); document.head.append(m);
})();

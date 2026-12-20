// Français si le navigateur en parle, anglais sinon. Les robots voient l'adresse demandée.
(() => {
  const d = document.documentElement, ici = d.lang, veut = (navigator.languages || [navigator.language]).some(l => /^fr/i.test(l)) ? 'fr' : 'en';
  d.classList.add('js');
  if (ici === veut || /bot|crawl|spider|preview|facebookexternalhit|lighthouse/i.test(navigator.userAgent)) return;
  const u = new URL(location.href), page = u.pathname.endsWith('.html') ? u.pathname.split('/').pop() : '';
  location.replace(new URL((veut === 'en' ? 'en/' : '../') + page + u.hash, new URL('.', u)).href);
})();

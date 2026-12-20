// Gabarit de la page d'accueil. Les textes sont dans textes.mjs, les liens dans config.mjs.
export const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const typo = s => e(s).replace(/ ([!?:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (Mo|MB|bits)/g, '$1\u00a0$2');
const T = typo;
const ECHOS = [['Braisille', 'feu'], ['Brasilard', 'feu', 'roche'], ['Ondelin', 'eau'], ['Ondoral', 'eau'], ['Pousson', 'plante'], ['Ronceroi', 'plante', 'ombre'], ['Pipeau', 'vent', 'normal'], ['Rafaleau', 'vent', 'normal'], ['Musaraille', 'normal'], ['Musarou', 'normal', 'ombre'], ['Grignon', 'plante'], ['Flaquette', 'eau'], ['Zinzelle', 'foudre'], ['Caillouche', 'roche'], ['Rocalpin', 'roche'], ['Brumelin', 'ombre'], ['Nocturne', 'ombre', 'vent'], ['Lampyre', 'feu', 'vent'], ['Siffloune', 'vent'], ['Galetor', 'roche', 'foudre']];
const TEINTE = ['#4f9a63', '#4d7f86', '#4a7fc4', '#d9a44a', '#9a4fb0', '#6a68b8', '#3f78a0', '#c4622f', '#5a4c9a', '#33434a'];

export function tete({ t, lang, cfg, r, page = '', titre = t.titre, desc = t.desc, suivi = true }) {
  const url = cfg.adresse + (lang === 'en' ? 'en/' : '') + page, m = cfg.mesure;
  const csp = `default-src 'self'; img-src 'self' data:${m ? ' ' + m.vers : ''}; style-src 'self' 'unsafe-inline'; script-src 'self'${m ? ' ' + new URL(m.script).origin : ''}; connect-src 'self'${m ? ' ' + m.vers : ''}; base-uri 'self'; form-action 'none'; object-src 'none'`;
  return `<!doctype html>
<html lang="${lang}" data-racine="${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<script src="${r}langue.js"></script>
<title>${T(titre)}</title>
<meta name="description" content="${T(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="fr" href="${cfg.adresse}${page}">
<link rel="alternate" hreflang="en" href="${cfg.adresse}en/${page}">
<link rel="alternate" hreflang="x-default" href="${cfg.adresse}${page}">
<meta name="theme-color" content="#071118">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${T(t.titre)}">
<meta property="og:title" content="${T(titre)}">
<meta property="og:description" content="${T(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${cfg.adresse}partage.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${T(t.ogalt)}">
<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'fr_FR'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" href="${r}icone-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="${r}icone-192.png">
<link rel="preload" href="${r}polices/jersey-15-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}polices/aleo-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}style.css">
${suivi && m ? `<script src="${r}mesure.js" defer data-src="${e(m.script)}" data-attributs="${e(JSON.stringify(m.attributs || {}))}"></script>\n` : ''}`;
}

export function pied({ t, cfg, accueil, r }) {
  const p = t.pied, li = (h, x) => `<li><a href="${h}">${T(x)}</a></li>`;
  return `<footer class="pied">
  <div class="large">
    <div class="pied-g"><a class="marque" href="${accueil}"><img src="${r}icone-192.png" width="40" height="40" alt=""><span>${T(t.titre)}</span></a><p>${T(p.p)}</p></div>
    <div class="pied-d">
      <ul aria-label="${T(p.liens1)}">${li(cfg.code, p.code)}${cfg.windows ? li(cfg.windows.url, p.dl) + li(cfg.versions, p.versions) : ''}${li(cfg.contact, p.contact)}${li('credits.html', p.credits)}</ul>
      <ul aria-label="${T(p.liens2)}">${li('mentions.html', p.mentions)}${li('confidentialite.html', p.conf)}${li('conditions.html', p.cond)}</ul>
    </div>
  </div>
  <p class="geant" aria-hidden="true">Aubrume</p>
</footer>`;
}

const video = (t, r, nom, affiche, alt) => `<figure class="film voile" data-a="voile"><video muted loop playsinline preload="none" width="960" height="540" poster="${r}img/${affiche}.webp" aria-label="${T(alt)}" src="${r}video/${nom}.mp4"></video><button type="button" class="film-b" data-lire="${T(t.lecture)}" data-stop="${T(t.stop)}" aria-label="${T(t.lecture)}"><i aria-hidden="true"></i></button></figure>`;

export function accueil({ t, lang, cfg }) {
  const r = lang === 'en' ? '../' : '', w = cfg.windows, jouer = c => `<a class="bt bt-l" href="${cfg.jeu}">${T(c || t.jouer)}</a>`, inst = w ? `<a class="bt bt-b" href="${w.url}">${T(t.installer)}</a>` : '', steam = cfg.steam ? `<a class="bt bt-b" href="${cfg.steam}">${T(t.steam)}</a>` : '';
  const en = lang === 'en' ? '-en' : '', ld = { '@context': 'https://schema.org', '@type': 'VideoGame', name: t.titre, description: t.desc, url: cfg.adresse, image: cfg.adresse + 'partage.png', genre: ['Adventure', 'RPG'], gamePlatform: w ? ['Web', 'Windows'] : ['Web'], applicationCategory: 'Game', operatingSystem: 'Windows 10, Windows 11, Web', inLanguage: ['fr', 'en'], playMode: ['SinglePlayer', 'CoOp'], author: { '@type': 'Person', name: 'zero' }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, ...(w ? { softwareVersion: w.version, downloadUrl: w.url } : {}) };
  const donnees = { carnet: t.histoire.pages, etage: t.histoire.etage, echos: ECHOS.map(([n, ...k], i) => [n, k.map((x, j) => j ? t.types[x].toLowerCase() : t.types[x]).join(lang === 'en' ? ' and ' : ' et '), t.echos[i] || '']), mondes: t.tour.m.map(([n, d], i) => [n, i === 9 ? t.tour.ferme : d, t.tour.et(i * 10 + 1, i * 10 + 10)]), paroles: t.paroles.l };
  return tete({ t, lang, cfg, r }) + `<link rel="preload" as="image" href="${r}img/logo.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<script type="application/json" id="donnees">${JSON.stringify(donnees).replace(/</g, '\\u003c')}</script>
<script src="${r}scene.js" defer></script>
<script src="${r}site.js" defer></script>
</head>
<body>
<a class="evite" href="#contenu">${T(t.aller)}</a>
<canvas id="fond" aria-hidden="true"></canvas>
<header class="poutre" id="haut">
  <div class="large">
    <a class="marque" href="#haut"><img src="${r}icone-192.png" width="36" height="36" alt=""><span>${T(t.titre)}</span></a>
    <button type="button" class="menu-b" aria-expanded="false" aria-controls="menu">${T(t.menu)}</button>
    <nav id="menu" aria-label="${T(t.menu)}"><ul>${Object.entries(t.nav).map(([k, v]) => `<li><a href="#${k}">${T(v)}</a></li>`).join('')}</ul></nav>
    <a class="bt bt-l petit" href="${cfg.jeu}">${T(t.jouerc)}</a>
  </div>
</header>
<main id="contenu">
<section class="seuil" data-ciel="nuit">
  <canvas id="tcv" aria-hidden="true"></canvas>
  <div class="large">
    <h1><img src="${r}img/logo.png" width="664" height="456" alt="${T(t.titre)}" fetchpriority="high"></h1>
    <div class="mot papier">
      <p>${T(t.hero.p)}</p>
      <div class="choix">
        <div>${jouer()}<small>${t.hero.infosweb.map(T).join('<br>')}</small></div>
        ${w ? `<div>${inst}<small>${t.hero.infos(w.version, w.mo).map(T).join('<br>')}</small></div>` : ''}
      </div>
      ${steam || `<p class="note">${T(t.hero.steam)}</p>`}
    </div>
  </div>
  <button type="button" class="pause" data-pause="${T(t.pause)}" data-reprise="${T(t.reprise)}">${T(t.pause)}</button>
</section>

<section class="histoire" id="histoire" data-ciel="nuit">
  <div class="large">
    <div class="dit"><h2 data-a="mots">${T(t.histoire.h)}</h2>${t.histoire.p.map(p => `<p data-a="monte">${T(p)}</p>`).join('')}</div>
    <div class="carnet" data-a="monte" role="group" aria-label="${T(t.histoire.carnet)}">
      <div class="dos" aria-hidden="true"></div>
      <div class="feuille" aria-live="polite"><h3>${T(t.histoire.etage)} <b>${t.histoire.pages[0][0]}</b></h3><p>${T(t.histoire.pages[0][1])}</p></div>
      <button type="button" class="bt bt-p">${T(t.histoire.page)}</button>
    </div>
  </div>
</section>

<section class="combat" id="combat" data-ciel="cendre">
  <div class="large">
    ${video(t, r, 'combat' + en, 'affiche-combat' + en, t.combat.video)}
    <div class="dit"><h2 data-a="mots">${T(t.combat.h)}</h2><p data-a="monte">${T(t.combat.p)}</p></div>
    <dl>${t.combat.l.map(([a, b]) => `<div data-a="monte"><dt>${T(a)}</dt><dd>${T(b)}</dd></div>`).join('')}</dl>
  </div>
  <div class="niche"><div class="large">
    <div class="niche-t"><h3>${T(t.combat.eh)}</h3><p>${T(t.combat.ep)}</p></div>
    <div class="etagere" role="group" aria-label="${T(t.combat.eliste)}">${ECHOS.map(([n], i) => `<button type="button" aria-label="${n}" data-i="${i}" style="--i:${i}"><span></span></button>`).join('')}</div>
    <p class="nom papier" aria-live="polite"><b></b><span></span><em></em></p>
  </div></div>
</section>

<section class="tour" id="tour" data-ciel="foret">
  <div class="large">
    <div class="dit"><h2 data-a="mots">${T(t.tour.h)}</h2><p data-a="monte">${T(t.tour.p)}</p></div>
    <div class="fut" role="radiogroup" aria-label="${T(t.tour.liste)}">${t.tour.m.map(([n], i) => `<button type="button" role="radio" aria-checked="${i === 0}" tabindex="${i ? -1 : 0}" data-i="${i}" style="--t:${TEINTE[i]};--n:${i}" aria-label="${T(n)}, ${T(t.tour.et(i * 10 + 1, i * 10 + 10))}"><i aria-hidden="true"></i><span aria-hidden="true">${i * 10 + 1}</span></button>`).reverse().join('')}</div>
    <figure class="vue"><div class="vue-i" data-a="voile"><img src="${r}img/monde-1.webp" srcset="${r}img/monde-1-p.webp 640w, ${r}img/monde-1.webp 1280w" sizes="(max-width: 900px) 94vw, 900px" width="1280" height="720" alt="" loading="lazy"></div>
      <figcaption class="papier" aria-live="polite"><b>${T(t.tour.m[0][0])}</b><small>${T(t.tour.et(1, 10))}</small><p>${T(t.tour.m[0][1])}</p></figcaption></figure>
  </div>
</section>

<section class="villes" id="villes" data-ciel="lac">
  <div class="large">
    <div class="dit"><h2 data-a="mots">${T(t.villes.h)}</h2><p data-a="monte">${T(t.villes.p)}</p></div>
    ${video(t, r, 'velo', 'affiche-velo', t.villes.video)}
  </div>
  <div class="cartes" tabindex="0" role="region" aria-label="${T(t.villes.liste)}">${t.villes.l.map(([k, n, d], i) => `<figure style="--r:${[-1.2, .8, -.5, 1.4][i % 4]}deg"><img src="${r}img/lieu-${k}.webp" width="960" height="540" alt="" loading="lazy"><figcaption><b>${T(n)}</b>${T(d)}</figcaption></figure>`).join('')}</div>
  <div class="large fleches"><button type="button" class="bt bt-b" data-d="-1" aria-label="${T(t.villes.prec)}"><i aria-hidden="true"></i></button><button type="button" class="bt bt-b" data-d="1" aria-label="${T(t.villes.suiv)}"><i aria-hidden="true"></i></button></div>
</section>

<section class="paroles" data-ciel="lac">
  <div class="large">
    <h2 data-a="mots">${T(t.paroles.h)}</h2>
    <div class="scene-p"><div class="gens">${t.paroles.l.map(([k, n], i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="${T(t.paroles.qui)} ${T(n)}"><img src="${r}img/pnj-${k}.png" width="96" height="192" alt="" loading="lazy"></button>`).join('')}</div>
    <div class="bulle papier" aria-live="polite"><b>${T(t.paroles.l[0][1])}</b><p>${T(t.paroles.l[0][2])}</p><button type="button" class="bt bt-p">${T(t.paroles.suiv)}</button></div></div>
  </div>
</section>

<section class="deux" id="deux" data-ciel="ville">
  <div class="large">
    <figure data-a="voile"><img src="${r}img/a-deux.webp" srcset="${r}img/a-deux-p.webp 640w, ${r}img/a-deux.webp 1280w" sizes="(max-width: 900px) 94vw, 760px" width="1280" height="720" alt="${T(t.deux.alt)}" loading="lazy"></figure>
    <div class="dit"><h2 data-a="mots">${T(t.deux.h)}</h2>${[...t.deux.p, t.deux.p2].map(p => `<p data-a="monte">${T(p)}</p>`).join('')}</div>
  </div>
</section>

<section class="installer" id="installer" data-ciel="aube">
  <div class="large">
    <h2 data-a="mots">${T(t.installer_.h)}</h2>
    <div class="portes">
      <div class="porte" data-a="monte"><h3>${T(t.installer_.web)}</h3><ul>${t.installer_.lweb.map(x => `<li>${T(x)}</li>`).join('')}</ul>${jouer()}</div>
      ${w ? `<div class="porte bois" data-a="monte"><h3>${T(t.installer_.win)}</h3><ul>${t.installer_.lwin(w.mo).map(x => `<li>${T(x)}</li>`).join('')}</ul>${inst}<p class="note">${T(t.installer_.smart)}</p></div>` : ''}
    </div>
    <p class="essai">${T(t.installer_.test)} <a href="${cfg.contact}">${T(t.installer_.testl)}</a>${w ? ` <a href="${cfg.versions}">${T(t.installer_.notes)}</a>` : ''}</p>${steam}
  </div>
</section>

<section class="questions" id="questions" data-ciel="aube">
  <div class="large"><h2 data-a="mots">${T(t.questions.h)}</h2><div class="liste">${t.questions.l(cfg).map(([q, a]) => `<details name="q"><summary>${T(q)}</summary><p>${T(a)}</p></details>`).join('')}</div></div>
</section>
</main>
${pied({ t, cfg, accueil: '#haut', r })}
</body>
</html>
`;
}

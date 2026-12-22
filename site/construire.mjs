// Fabrique le site dans site/dist. Lancer : node site/construire.mjs (puis node site/servir.mjs pour le voir)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import cfg from './config.mjs'; import textes from './textes.mjs'; import { accueil } from './page.mjs'; import { legales } from './legales.mjs';
const ICI = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(ICI, 'dist'), JEU = path.join(ICI, '..', 'public'), lit = f => fs.readFileSync(path.join(JEU, f), 'utf8');
// Le décor du haut est celui de l'écran titre du jeu : le code est repris des fichiers du jeu, donc une retouche là-bas arrive ici aussi.
const ligne = (f, deb) => { const l = lit(f).split(/\r?\n/).find(l => l.startsWith(deb)); if (!l) throw new Error(`${f} : « ${deb} » introuvable, le site reprend cette ligne du jeu`); return l; };
const bloc = (f, deb, fin) => { const s = lit(f), a = s.indexOf(deb), b = s.indexOf(fin, a); if (a < 0 || b < 0) throw new Error(`${f} : « ${deb} » introuvable`); return s.slice(a, b); };
const scene = `// Fabriqué par construire.mjs à partir des fichiers du jeu. Ne pas modifier ici.
window.AUBRUME = (() => {
  let innerWidth = 1280, innerHeight = 720; const $ = s => document.querySelector(s), GFX = { key: 'mid' }, CALM = { matches: false }, entDoux = () => matchMedia('(prefers-reduced-motion: reduce)').matches, ENT = { on: true }; // le décor du jeu lit ces deux-là
${[ligne('extra.js', 'function rng('), ligne('game.js', 'const mkCanvas ='), ligne('game.js', 'const hsh ='), bloc('decor.js', 'const NZ =', '\n// ---------- matières du sol'), ligne('cartes.js', 'const hx ='), ligne('cartes.js', 'const rc ='), ligne('cartes.js', 'const tr ='), bloc('cartes.js', 'function ctTrame(', 'function ctRond(')].join('\n')}
${bloc('entree-scene.js', 'const HXC =', 'const PIERRE_N')}
${(s => s.slice(s.indexOf('const PIERRE_N')))(lit('entree-scene.js'))}
  const brume = (h, s, seuil, cols) => tsPix(NZ * 2, h, (x, y) => { const X = x >> 1, n = nAt(N32, X + s * 31, y * 2 + s * 17) * .55 + nAt(N16, X + s * 7, y * 2 + s * 3) * .3 + nAt(N8, X + s, y * 2 + s * 5) * .2; return n + (1 - Math.abs(y - h * .55) / (h * .55)) * .42 - seuil + tr(x, y) * .1 > 0 ? cols[0] : 0; });
  const o = { TS, tsDessine, tsLueur, ctTrame, brume, h: 0, taille(w, h) { innerWidth = w; innerHeight = h; o.h = h; tsPeint(); } }; return o;
})();
`;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'en'), { recursive: true }); fs.cpSync(path.join(ICI, 'src'), OUT, { recursive: true }); if (!cfg.mesure) fs.rmSync(path.join(OUT, 'mesure.js'));
fs.writeFileSync(path.join(OUT, 'scene.js'), scene);
const pages = [''];
for (const lang of ['fr', 'en']) { const dir = lang === 'en' ? path.join(OUT, 'en') : OUT, t = textes[lang]; fs.writeFileSync(path.join(dir, 'index.html'), accueil({ t, lang, cfg })); for (const [nom, html] of Object.entries(legales({ t, lang, cfg }))) { fs.writeFileSync(path.join(dir, nom), html); if (lang === 'fr') pages.push(nom); } }
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.flatMap(p => ['', 'en/'].map(l => `<url><loc>${cfg.adresse}${l}${p}</loc></url>`)).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cfg.adresse}sitemap.xml\n`); fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
const poids = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, f) => n + (f.isDirectory() ? poids(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).size), 0); console.log(`site/dist prêt, ${(poids(OUT) / 1048576).toFixed(1)} Mo`);

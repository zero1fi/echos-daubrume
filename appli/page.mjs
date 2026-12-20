// Prépare appli/dist : les fichiers du jeu, et ses textes anglais déjà traduits sous en/.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const ici = import.meta.dirname, rac = path.join(ici, '..'), pub = path.join(rac, 'public'), d = path.join(ici, 'dist');
const L = createRequire(import.meta.url)(path.join(rac, 'langue.js'));
// outils de mise au point et images du site : inutiles dans l'application
const SANS = /^(audit|sim|simduo|simquetes|debug)\.js$|^favicon\.ico$|^jeu\.webmanifest$|^icones[\\/](icone-(16|32|48|64|256|512|1024|masque-512)|partage)\.png$/;
fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(path.join(d, 'en'), { recursive: true });
let n = 0, o = 0; const ecrit = (f, s) => { const p = path.join(d, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); n++; o += fs.statSync(p).size; };
for (const f of fs.readdirSync(pub, { recursive: true })) { if (SANS.test(f) || fs.statSync(path.join(pub, f)).isDirectory()) continue; ecrit(f, fs.readFileSync(path.join(pub, f))); if (!f.includes(path.sep)) { const s = L.sert(pub, f); if (s != null) ecrit(path.join('en', f), s); } }
ecrit(path.join('en', 'trad-mots.js'), L.sert(pub, 'trad-mots.js'));
console.log(`${n} fichiers, ${(o / 1e6).toFixed(1)} Mo`);

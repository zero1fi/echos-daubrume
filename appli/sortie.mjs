// Prépare l'installateur dans sortie/, et le publie sur GitHub avec --publier.
//   Echos-d-Aubrume-setup.exe  celui à donner aux joueurs
//   latest.json                ce que l'application lit pour savoir qu'une version est sortie
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
process.chdir(import.meta.dirname);
const DEPOT = 'zero1fi/echos-daubrume', publier = process.argv.includes('--publier');
const lance = (c, a, env = {}) => execFileSync(c, a, { stdio: 'inherit', env: { ...process.env, ...env } }), lit = (c, a) => execFileSync(c, a, { encoding: 'utf8' }).trim(), stop = m => { console.error('\n' + m); process.exit(1); };

const v = JSON.parse(readFileSync('tauri.conf.json', 'utf8')).version;
const ailleurs = { 'appli/package.json': JSON.parse(readFileSync('package.json', 'utf8')).version, 'appli/Cargo.toml': readFileSync('Cargo.toml', 'utf8').match(/^version = "(.+)"/m)?.[1], 'public/entree.js': readFileSync('../public/entree.js', 'utf8').match(/VERSION = '(.+?)'/)?.[1] };
for (const [f, x] of Object.entries(ailleurs)) if (x !== v && x + '.0' !== v) stop(`${f} dit ${x}, tauri.conf.json dit ${v}. Mets la même version partout.`);
const cle = process.env.AUBRUME_CLE ?? join(homedir(), '.tauri', 'aubrume-updater.key');
if (!existsSync(cle)) stop(`La clé de signature manque : ${cle}`);
if (publier) {
  if (lit('git', ['status', '--porcelain'])) stop('Il reste des changements à commit avant de publier.');
  if (lit('git', ['rev-parse', 'HEAD']) !== lit('git', ['ls-remote', 'origin', 'refs/heads/main']).split('\t')[0]) stop("Fais d'abord un push : GitHub n'a pas ce commit.");
}

if (!existsSync('node_modules/@tauri-apps/cli')) stop('Lance « npm install » dans appli/ une première fois.');
lance(process.execPath, ['node_modules/@tauri-apps/cli/tauri.js', 'build'], { TAURI_SIGNING_PRIVATE_KEY: cle, TAURI_SIGNING_PRIVATE_KEY_PASSWORD: '' });

const ou = 'target/release/bundle/nsis', exe = readdirSync(ou).find(f => f.endsWith(`_${v}_x64-setup.exe`)); if (!exe) stop("L'installateur n'a pas été créé.");
const notes = readFileSync('nouveautes.txt', 'utf8').trim(), notes_en = readFileSync('nouveautes.en.txt', 'utf8').trim(), nom = 'Echos-d-Aubrume-setup.exe', S = '../sortie';
mkdirSync(S, { recursive: true }); copyFileSync(join(ou, exe), join(S, nom));
writeFileSync(join(S, 'latest.json'), JSON.stringify({ version: v, notes, notes_en, pub_date: new Date().toISOString(), platforms: { 'windows-x86_64': { signature: readFileSync(join(ou, exe + '.sig'), 'utf8').trim(), url: `https://github.com/${DEPOT}/releases/download/v${v}/${nom}` } } }, null, 2));
if (publier) lance('gh', ['release', 'create', `v${v}`, join(S, nom), join(S, 'latest.json'), '--repo', DEPOT, '--target', 'main', '--title', `Échos d'Aubrume ${v}`, '--notes', notes.split('\n').map(l => `- ${l}`).join('\n')]);
else console.log(`\nVersion ${v} prête dans sortie/ (${(statSync(join(S, nom)).size / 1e6).toFixed(1)} Mo). Rien n'est publié.`);

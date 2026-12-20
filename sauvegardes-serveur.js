// Copies des parties, pour retrouver la sienne sur un autre PC. La partie du joueur reste d'abord sur son PC : ici, c'est une copie.
// Chaque copie est rangée sous l'empreinte d'une clé secrète de 20 signes, que seul le joueur connaît.
// Sur l'offre gratuite de Render, le disque est vidé à chaque redémarrage : le jeu renvoie alors sa copie tout seul.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = (dir = path.join(__dirname, 'saves')) => {
  const CLE = /^[A-HJ-NP-Z2-9]{20}$/, MAX = 400000, NB = 5000, coups = new Map(), file = new Map();
  const fic = k => path.join(dir, crypto.createHash('sha256').update(k).digest('hex').slice(0, 40) + '.json');
  const lit = async f => { try { return JSON.parse(await fs.promises.readFile(f, 'utf8')); } catch { return null; } };
  const vue = e => ({ t: e.t, name: e.name, best: e.best, lvl: e.lvl });
  // une partie valable : un objet JSON avec une équipe. Rien d'autre n'est gardé
  const resume = s => { try { const o = JSON.parse(s); if (!o || !Array.isArray(o.team) || !o.team.length || o.team.length > 12) return null; return { name: String(o.name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 12), best: Math.max(0, Math.min(9999, o.best | 0)), lvl: Math.max(0, ...o.team.map(m => m?.lvl | 0)) }; } catch { return null; } };
  async function menage() { try { const l = await fs.promises.readdir(dir); if (l.length <= NB) return; const t = await Promise.all(l.map(async f => [f, (await fs.promises.stat(path.join(dir, f))).mtimeMs])); t.sort((a, b) => a[1] - b[1]); for (const [f] of t.slice(0, l.length - NB)) await fs.promises.unlink(path.join(dir, f)); } catch {} }
  async function un(d) {
    const f = fic(d.k), e = await lit(f), pc = typeof d.pc === 'string' ? d.pc.slice(0, 24) : '', moi = !!(e && pc && e.pc === pc); // moi : la dernière copie vient déjà de ce PC
    if (d.a === 'voir') return e ? { ...vue(e), moi } : { rien: 1 };
    if (d.a === 'prends') return e ? { ...vue(e), s: e.s } : { rien: 1 };
    if (d.a !== 'mets' || typeof d.s !== 'string' || d.s.length > MAX) return { err: 'refus' };
    const r = resume(d.s); if (!r) return { err: 'refus' };
    if (e && e.s === d.s) return { ok: 1, t: e.t };
    if (e && e.t !== d.base && !moi && !d.force) return { conflit: vue(e) }; // un autre PC a joué entre-temps : le joueur choisit, rien n'est écrasé
    const av = (e?.av || []).slice(0, 2); if (e && (!av[0] || e.t - av[0].t > 36e5 || d.force)) av.unshift({ t: e.t, s: e.s });
    const n = { t: Math.max(Date.now(), (e?.t || 0) + 1), ...r, pc, s: d.s, av }; await fs.promises.mkdir(dir, { recursive: true }); const tmp = f + '.' + crypto.randomBytes(4).toString('hex'); await fs.promises.writeFile(tmp, JSON.stringify(n)); await fs.promises.rename(tmp, f); if (!e) menage(); return { ok: 1, t: n.t };
  }
  setInterval(() => coups.clear(), 60000).unref();
  return async (d, ip) => {
    const n = (coups.get(ip) || 0) + 1; coups.set(ip, n); if (n > 60) return { err: 'attends' };
    if (!d || typeof d.k !== 'string' || !CLE.test(d.k)) return { err: 'cle' };
    const avant = file.get(d.k) || Promise.resolve(), p = avant.then(() => un(d)).catch(e => { console.log('Copie de partie :', e.message); return { err: 'disque' }; }); file.set(d.k, p); // une écriture à la fois par partie
    const r = await p; if (file.get(d.k) === p) file.delete(d.k); return r;
  };
};

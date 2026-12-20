// Version anglaise, côté joueur (chargé seulement sous /en/, avant le jeu). TRAD_T vient de langue.js : [[français, anglais], ...]
// FR(t) : texte français d'origine d'un texte anglais. EN(t) : l'inverse, pour les messages du serveur, toujours en français.
const TRAD = (() => {
  const nu = s => s.replace(/\$\{(\d+)(:\{[^{}]*\})?\}/g, '${$1}'), ech = s => s.replace(/[.*+?^()|[\]\\{}]/g, '\\$&');
  const sens = (de, vers) => { // textes entiers d'abord, puis textes à trous, du plus précis au plus vague
    const tout = new Map(), trous = [];
    for (const p of TRAD_T) { const a = nu(p[de]), b = nu(p[vers]); if (!a.includes('${')) { if (!tout.has(a)) tout.set(a, b); continue; } const fixe = a.replace(/\$\{\d+\}/g, ''); if (/[A-Za-zÀ-ÿ]{2}/.test(fixe)) trous.push([a, b, fixe.length]); }
    trous.sort((x, y) => y[2] - x[2]); const memo = new Map();
    return { tout, va(t, n = 0, nom) {
      if (typeof t !== 'string' || !t) return t; const c = t.trim(); if (tout.has(c)) return t.replace(c, () => tout.get(c)); if (memo.has(t)) return memo.get(t); let r = t;
      if (n < 3) for (const x of trous) {
        if (!x[3]) { const num = []; x[3] = new RegExp('^' + x[0].split(/\$\{(\d+)\}/).map((s, i) => i % 2 ? (num.push(s), '([^]*?)') : ech(s).replace(/\$/g, '\\$')).join('') + '$'); x[4] = num; }
        const m = x[3].exec(c); if (!m) continue; r = x[1].replace(/\$\{(\d+)\}/g, (_, k) => { const i = x[4].indexOf(k); return i < 0 ? '' : nom ? m[i + 1] : this.va(m[i + 1], n + 1); }); break;
      }
      if (memo.size > 3000) memo.clear(); memo.set(t, r); return r;
    } };
  };
  return { en: sens(0, 1), fr: sens(1, 0) };
})();
const FR = t => TRAD.fr.va(t), EN = t => TRAD.en.va(t, 0, 1); // dans un message du serveur, les trous sont des noms de joueurs
const AUN = (a, x) => a + (/^([aeiou]|8|1[18](?!\d))/i.test(x) ? 'n ' : ' ') + x; // « a » ou « an » devant une valeur calculée
// un filtre écrit pour un texte français reste juste : il lit le texte d'origine
class VO extends RegExp { exec(t) { return super.exec(colle(String(t))); } }
// le texte d'un bouton arrive souvent d'un bloc, titre et détail collés (« Give upYou lose… ») : on retraduit morceau par morceau
const colles = new Map();
function colle(t) {
  const e = FR(t); if (e !== t || !t || t.length > 400) return e; if (colles.has(t)) return colles.get(t);
  const bords = [...t.matchAll(/(?<=[^\sA-Z])(?=[A-Z\d+~])/g)].map(m => m.index); let r = t;
  for (const i of bords.reverse()) { const a = t.slice(0, i), b = FR(a); if (b !== a) { r = b + colle(t.slice(i)); break; } }
  if (colles.size > 2000) colles.clear(); colles.set(t, r); return r;
}
// la sauvegarde reste en français sur le disque : on change de langue sans rien perdre. Le nom du joueur n'est jamais touché
{
  const P = Storage.prototype, { getItem, setItem } = P, cle = k => /^echos_save/.test(k);
  const passe = (s, M) => s && s.replace(/"((?:[^"\\]|\\.)+)"/g, (tout, x, i) => { if (!/[ A-ZÀ-Ý]/.test(x) || s.slice(i - 7, i) === '"name":') return tout; const v = s.slice(i - 4, i) === '"t":' ? M.va(JSON.parse(tout)) : M.tout.get(JSON.parse(tout)); return v === undefined ? tout : JSON.stringify(v); });
  window.BRUT = { lis: k => getItem.call(localStorage, k), mets: (k, v) => setItem.call(localStorage, k, v) }; // la partie telle qu'elle est sur le disque, pour les copies
  P.getItem = function (k) { const v = getItem.call(this, k); return cle(k) ? passe(v, TRAD.en) : v; };
  P.setItem = function (k, v) { return setItem.call(this, k, cle(k) ? passe(String(v), TRAD.fr) : v); };
}
// messages du serveur : guilde, expédition et arène
{
  const ecoute = EventSource.prototype.addEventListener;
  EventSource.prototype.addEventListener = function (ev, f) {
    return ecoute.call(this, ev, !/^(gu|co|ar)$/.test(ev) ? f : e => f({ data: JSON.stringify(JSON.parse(e.data), function (k, v) { return (k === 'text' && this.k !== 'chat' && !('emo' in this) || k === 'why' || k === 'pourquoi') && typeof v === 'string' ? EN(v) : v; }) }));
  };
}

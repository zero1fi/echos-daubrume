// Version anglaise du jeu. Rien n'est copié : tout ce qui est demandé sous /en/ est le fichier français de public/,
// dont les textes sont remplacés à la volée avec lang/en.json. Un texte sans traduction reste en français, il ne casse rien.
//   t    : { "texte français": "english text" }. ${0}, ${1}... sont les valeurs calculées, dans l'ordre du français.
//          ${1:{'s':'ies','':'y'}} remplace la valeur calculée par un autre mot.
//   mots : { "fichier.js": { "mot": "word" } }, petits mots qui sont aussi des identifiants ailleurs
//   corr : { "fichier": [[avant, après]] }, remplacements directs quand l'ordre des mots change
//   rx   : filtres qui reconnaissent un texte français ; en anglais ils s'appliquent au texte d'origine (voir public/trad.js)
const fs = require('fs'), path = require('path');
const MOTCLE = /^(return|typeof|case|in|of|do|else|delete|void|throw|new|await|yield|instanceof)$/;

// découpe un source en chaînes, gabarits et expressions régulières. Sans dépendance, vérifié contre acorn dans tests/cas/langue.js
function morceaux(s, i = 0, fin = s.length, accolade = false) {
  const out = []; let prec = '', prof = 0; const pars = []; let dernierePar = '';
  const regexPossible = () => prec === '' || prec === ')' && /^(if|while|for)$/.test(dernierePar) || MOTCLE.test(prec) || !/[\w$)\]}'"`]$/.test(prec);
  while (i < fin) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && s[i + 1] === '/') { i = s.indexOf('\n', i); if (i < 0) i = fin; continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i) + 2; continue; }
    if (c === "'" || c === '"') { const d = i++; while (s[i] !== c) i += s[i] === '\\' ? 2 : 1; i++; out.push({ k: 's', d, f: i }); prec = c; continue; }
    if (c === '`') {
      const g = { k: 'g', d: i++, q: [], e: [] }; let q = i;
      for (;;) {
        if (s[i] === '\\') i += 2;
        else if (s[i] === '`') { g.q.push([q, i]); i++; break; }
        else if (s[i] === '$' && s[i + 1] === '{') { g.q.push([q, i]); const r = morceaux(s, i + 2, fin, true); g.e.push({ d: i + 2, f: r.f, m: r.out }); i = q = r.f + 1; }
        else i++;
      }
      g.f = i; out.push(g); prec = '`'; continue;
    }
    if (c === '/' && regexPossible()) {
      const d = i++; let cl = 0; while (cl || s[i] !== '/') { if (s[i] === '\\') i++; else if (s[i] === '[') cl = 1; else if (s[i] === ']') cl = 0; i++; }
      i++; const src = s.slice(d + 1, i - 1); while (/[a-z]/.test(s[i] || '')) i++; out.push({ k: 'r', d, f: i, src }); prec = ')'; dernierePar = ''; continue;
    }
    const w = /[\w$À-ÿ]/.test(c) && /^[\w$À-ÿ]+/.exec(s.slice(i, i + 80)); if (w) { i += w[0].length; while (w[0].length === 80 && /[\w$]/.test(s[i])) i++; prec = prec === '.' ? 'x' : w[0]; continue; }
    if (c === '(') pars.push(prec); if (c === ')') dernierePar = pars.pop() || '';
    if (accolade) { if (c === '{') prof++; if (c === '}' && !prof--) return { out, f: i }; }
    if ((c === '+' || c === '-') && s[i + 1] === c) { prec = ')'; dernierePar = ''; i += 2; continue; }
    prec = c; i++;
  }
  return { out, f: i };
}

const ECH = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0', '\n': '' };
const lu = s => s.replace(/\r\n/g, '\n').replace(/\\(u\{([\da-fA-F]+)\}|u([\da-fA-F]{4})|x([\da-fA-F]{2})|[^])/g, (_, a, u1, u2, x) => u1 || u2 || x ? String.fromCodePoint(parseInt(u1 || u2 || x, 16)) : ECH[a] ?? a);
const ATTR = /((?:title|placeholder|aria-label|alt|data-tip)=")([^"]*)"/g;

// traduit un texte lu : balises gardées, attributs visibles traduits, valeurs ${n} replacées
function texte(t, D, f) {
  const un = (x, attr) => {
    const nus = x.trim(); if (!nus) return x;
    const m = [], cle = nus.replace(/\$\{(\d+)\}/g, (_, n) => { m.push(n); return '${' + (m.length - 1) + '}'; });
    let en = D.mots?.[f]?.[cle] ?? D.t[cle]; if (en === undefined) { D.manque?.(f, cle); return /[a-zA-ZÀ-ÿ]{2}/.test(nus.replace(/\$\{\d+\}/g, '')) ? x : x.replace(/(^|[^A-Za-z])N\.(?=$|\$)/g, '$1Lv.').replace(/ %/g, '%'); }
    en = en.replace(/\$\{(\d+)(:\{[^{}]*\})?\}/g, (_, n, choix) => '${' + m[n] + (choix || '') + '}');
    if (attr) en = en.replace(/"/g, '&quot;');
    const i = x.indexOf(nus); return (/^[:;!?,.)]/.test(en) ? '' : x.slice(0, i)) + en + x.slice(i + nus.length);
  };
  return t.split(/(<[^<>]*>)/).map((x, i) => i % 2 ? x.replace(ATTR, (_, a, v) => a + un(v, 1) + '"') : un(x)).join('');
}

function source(s, f, D) {
  for (const [a, b] of D.corr?.[f] || []) { if (!s.includes(a)) D.manque?.(f, 'corr ' + a); s = s.split(a).join(b); }
  const rx = new Set(D.rx || []);
  const rendu = (d, fin, L) => {
    let o = '', i = d;
    for (const m of L) {
      o += s.slice(i, m.d); i = m.f; const brut = s.slice(m.d, m.f);
      if (m.k === 'r') { o += rx.has(m.src) ? `(new VO(${brut}))` : brut; continue; }
      if (m.k === 's') { const t = lu(brut.slice(1, -1)), n = texte(t, D, f); o += n === t ? brut : JSON.stringify(n); continue; }
      const t = m.q.map(([a, b], n) => lu(s.slice(a, b)) + (n < m.e.length ? '${' + n + '}' : '')).join(''), n = texte(t, D, f), ex = k => rendu(m.e[k].d, m.e[k].f, m.e[k].m);
      if (n === t) { o += '`' + m.q.map(([a, b], k) => s.slice(a, b) + (k < m.e.length ? '${' + ex(k) + '}' : '')).join('') + '`'; continue; }
      o += '`' + n.split(/(\$\{\d+(?::\{[^{}]*\})?\})/).map((x, k, tous) => { if (!(k % 2)) return (k < tous.length - 1 && !tous[k + 1].includes(':{') ? x.replace(/(^|[^A-Za-z])[Aa] $/, '$1') : x).replace(/[\\`]|\$(?=\{)/g, '\\$&'); const [, q, choix] = /^\$\{(\d+)(?::(\{[^{}]*\}))?\}$/.exec(x); const un = !choix && /(?:^|[^A-Za-z])([Aa]) $/.exec(tous[k - 1]); return choix ? `\${(${choix})[${ex(q)}]}` : un ? `\${AUN('${un[1]}', ${ex(q)})}` : `\${${ex(q)}}`; }).join('') + '`';
    }
    return o + s.slice(i, fin);
  };
  return rendu(0, s.length, morceaux(s).out);
}

// ce dont la page a besoin pour reconnaître un texte : noms et phrases courtes, phrases visées par un filtre, messages du serveur
function memoire(D) {
  const rx = D.rx.map(r => { try { return new RegExp(r, 'i'); } catch { return /^$/; } });
  // les noms des habitants sont rangés ligne par ligne (« Nom|tenue|heures|phrase ») : la sauvegarde peut en garder un seul
  const noms = Object.entries(D.t).filter(([a]) => /^[^\n|]+\|/.test(a) && a.includes('\n')).flatMap(([a, b]) => { const y = b.split('\n'); return a.split('\n').map((l, i) => [l.split('|')[0], y[i]?.split('|')[0]]); }).filter(([a, b]) => b && a !== b && !D.t[a]);
  return 'const TRAD_T = ' + JSON.stringify(Object.entries(D.t).filter(([a, b]) => a !== b && !a.includes('\n') && (a.length <= 60 || D.srv?.includes(a) || rx.some(r => r.test(a)))).concat(noms, Object.entries(D.ids || {}))) + ';\n';
}

function dictionnaire(f = path.join(__dirname, 'lang', 'en.json')) { return JSON.parse(fs.readFileSync(f, 'utf8')); }

// fichier demandé sous /en/ : texte traduit, ou null s'il faut servir le fichier tel quel (images, sons)
const cache = new Map(); let D = null;
function sert(pub, nom) {
  D ||= dictionnaire(); if (nom === 'trad-mots.js') return memoire(D);
  const ext = path.extname(nom); if (!/^\.(js|css|html)$/.test(ext)) return null;
  const p = path.join(pub, nom), m = fs.statSync(p).mtimeMs, c = cache.get(nom); if (c?.m === m) return c.s;
  let s = fs.readFileSync(p, 'utf8');
  if (ext === '.js') s = nom === 'trad.js' ? s : source(s, nom, D); else { for (const [a, b] of D.corr[nom] || []) s = s.split(a).join(b); }
  cache.set(nom, { m, s }); return s;
}
module.exports = { sert, source, morceaux, texte, lu, dictionnaire, memoire };

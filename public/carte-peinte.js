// Échos d'Aubrume : la carte du père. Ce fichier peint le plan d'un lieu : papier, aquarelle, encre, arbres, maisons, vagues.
// La fenêtre, les repères et la minicarte sont dans carte-monde.js. Aucune image ajoutée : tout vient du décor du jeu, réduit et encré.

const CMP = { pap: [226, 209, 170], enc: [58, 42, 30], spr: new Map(), papc: new Map() };
const cmMix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], cmRgb = c => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v))))})`;

// ---------- le papier : grain, fibres, taches d'humidité, légèrement teinté par le lieu
function cmPapier(t) {
  const k = cmRgb(t); if (CMP.papc.has(k)) return CMP.papc.get(k);
  const N = 256, c = mkCanvas(N, N), x = c.getContext('2d'), id = x.createImageData(N, N), p = id.data;
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) {
    const n = nAt(N32, X, y) * .6 + nAt(N8, X + 40, y) * .25 + nAt(N4, X, y + 70) * .15, g = hsh(X, y) % 23;
    let f = .9 + Math.round(n * 6) / 6 * .16; if (g === 0) f *= .93; else if (g === 1) f *= 1.04; if (Math.abs(nAt(N32, X + 90, y + 30) - .55) < .008) f *= .94; // auréole
    const i = (y * N + X) * 4; p[i] = t[0] * f; p[i + 1] = t[1] * f; p[i + 2] = t[2] * f * .99; p[i + 3] = 255;
  }
  x.putImageData(id, 0, 0); const R = rng(77);
  for (let i = 0; i < 46; i++) { x.fillStyle = i % 2 ? 'rgba(92,64,36,.16)' : 'rgba(255,248,226,.3)'; const X = R() * N | 0, y = R() * N | 0, l = 3 + R() * 7 | 0; for (let j = 0; j < l; j++) x.fillRect((X + j) % N, (y + Math.round(Math.sin(j / 3 + i))) & 255, 1, 1); }
  if (CMP.papc.size > 12) CMP.papc.clear(); CMP.papc.set(k, c); return c;
}

// ---------- un objet du décor, réduit, couleurs simplifiées, cerné à l'encre
function cmReduit(k, f) {
  const s = OBJ[k], im = s && sheetFor(s[0]); if (!im?.width && !im?.naturalWidth) return null;
  const cle = k + '|' + f + '|' + (curTheme()?.filter || ''); if (CMP.spr.has(cle)) return CMP.spr.get(cle);
  const w = Math.max(2, Math.round(s[3] * f)), h = Math.max(2, Math.round(s[4] * f)), c = mkCanvas(w + 2, h + 2), x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, s[1], s[2], s[3], s[4], 1, 1, w, h);
  const id = x.getImageData(0, 0, w + 2, h + 2), p = id.data, W = w + 2, H = h + 2, A = new Uint8Array(W * H);
  for (let i = 0; i < A.length; i++) if (p[i * 4 + 3] > 96) A[i] = 1;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
    const i = y * W + X, j = i * 4; if (A[i]) { const a = p[j + 3] / 255; for (let q = 0; q < 3; q++) { const v = (p[j + q] * (a < .99 ? .9 : 1) - 128) * 1.06 + 142; p[j + q] = Math.round((v * .9 + CMP.pap[q] * .1) / 14) * 14; } p[j + 3] = 255; continue; }
    const v = (X && A[i - 1]) || (X < W - 1 && A[i + 1]) || (y && A[i - W]) || (y < H - 1 && A[i + W]); if (v) { p[j] = 52; p[j + 1] = 38; p[j + 2] = 32; p[j + 3] = 255; } else p[j + 3] = 0;
  }
  x.putImageData(id, 0, 0); if (CMP.spr.size > 400) CMP.spr.clear(); CMP.spr.set(cle, c); return c;
}

// ---------- matières : chaque case donne une matière et une couleur
const CMT = { sol: 0, rue: 1, eau: 2, bois: 3, herbes: 4 };
function cmMatieres(m) {
  const W = m.w, H = m.h, id = new Uint8Array(W * H), cols = [], noms = {}, pose = (k, ty, col) => { if (noms[k] == null) { noms[k] = cols.length; cols.push({ ty, col }); } return noms[k]; };
  let moy = null;
  if (!m.city) { const gc = groundCache(m, 0), t = mkCanvas(16, 16), tc = t.getContext('2d', { willReadFrequently: true }), memo = {};
    moy = (ch, x, y) => { if (memo[ch]) return memo[ch]; tc.clearRect(0, 0, 16, 16); tc.drawImage(gc, (x + GM) * 16, (y + GM) * 16, 16, 16, 0, 0, 16, 16); const d = tc.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 100) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return n ? memo[ch] = [r / n, g / n, b / n] : [140, 150, 120]; }; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let q = m.rows[y][x], i = y * W + x; if (q === 'H') q = 'T'; if (q === 'S') q = x && m.rows[y][x - 1] === '=' ? '=' : '.';
    if (m.city) {
      const k = VM[m.mt[i]] || 'herbe';
      id[i] = q === 'T' ? pose('T', 3, m.C.mat.herbe) : q === '~' ? pose('~', 2, m.C.neige ? m.C.mat.glace : m.C.mat.eau) : q === ',' ? pose(',', 4, m.C.mat.herbe) : pose(k, k === 'herbe' ? 0 : 1, k === 'mosa' ? cmMix(m.C.mat.dalle || [180, 170, 160], m.C.mat.brique || [160, 110, 90], .4) : k === 'marche' ? m.C.mat.dalle : m.C.mat[k] || [150, 146, 150]);
    } else if (q === 'T') id[i] = pose('T', 3, null); else if (q === 'F') id[i] = pose('.', 0, moy('.', x, y));
    else id[i] = pose(q, q === '~' ? 2 : q === ',' ? 4 : q === '.' ? 0 : 1, moy(q === ',' ? '.' : q, x, y));
  }
  const bo = cols.find(c => c.ty === 3); if (bo && !bo.col) { const k = (curTheme()?.trees || TREES)[0], s = OBJ[k], r = cmReduit(k, .5); if (r && s) { const d = r.getContext('2d').getImageData(0, 0, r.width, r.height * .6 | 0).data; let a = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; n++; } bo.col = n ? a.map(v => v / n) : [70, 110, 80]; } else bo.col = [70, 110, 80]; }
  return { id, cols };
}
// distance en cases jusqu'au premier endroit dégagé : au cœur des bois, la carte reste blanche
function cmFond(m, id, cols) {
  const W = m.w, H = m.h, d = new Uint8Array(W * H).fill(9), q = []; for (let i = 0; i < d.length; i++) if (cols[id[i]].ty !== 3) { d[i] = 0; q.push(i); }
  for (let a = 0; a < q.length; a++) { const i = q[a], x = i % W, y = i / W | 0, v = d[i] + 1; if (v > 8) continue; for (let j = -1; j < 2; j++) for (let e = -1; e < 2; e++) { const X = x + e, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H && d[Y * W + X] > v) { d[Y * W + X] = v; q.push(Y * W + X); } } }
  return d;
}

// ---------- le plan peint. Rend { c, S, pap } : S pixels par case ; gardé tant que le lieu ne change pas
function cmCle(m) { const l = m.all || m.objs; let h = l.length * 7 + (m.arbres?.length || 0); for (const o of l) h = (h * 31 + o.x * 7 + o.y * 13 + o.k.length) | 0; return (curTheme()?.id || 0) + '|' + (curTheme()?.name || '') + '|' + h; }
function cmPlan(m) {
  if (m.cmP && m.cmP.rows === m.rows && (m.cmP.vu === tick || m.cmP.cle === cmCle(m))) { m.cmP.vu = tick; return m.cmP; }
  V.tout = 1; try { const p = m.inside ? cmInterieur(m) : cmDehors(m); return m.cmP = { ...p, rows: m.rows, cle: cmCle(m), vu: tick }; } finally { V.tout = 0; }
}
function cmDehors(m) {
  const S = 8, W = m.w * S, H = m.h * S, { id, cols } = cmMatieres(m), bois = cmFond(m, id, cols), sol = (cols.find(c => c.ty === 0) || cols[0]).col, bi = save.map === 'donjon' && DG ? (biomeNow()?.fog?.[0] || '').split(',').map(Number) : 0, pap = bi?.length === 3 ? cmMix(CMP.pap, bi, .26) : cmMix(CMP.pap, sol, .16), c = mkCanvas(W, H), x = c.getContext('2d');
  // 1. contours qui tremblent : chaque pixel regarde une case un peu décalée
  const M = new Uint8Array(W * H), B = new Uint8Array(W * H), lim = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const a = (nAt(N16, X, y) - .5) * 8 + (nAt(N4, X, y) - .5) * 2, b = (nAt(N16, X + 57, y + 91) - .5) * 8 + (nAt(N4, X + 31, y + 11) - .5) * 2, t = lim((y + b) >> 3, m.h) * m.w + lim((X + a) >> 3, m.w), i = y * W + X; M[i] = id[t]; B[i] = bois[t]; }
  // 2. distance au bord de chaque matière, en pixels : bords plus sombres, vagues le long des rives
  const D = new Uint8Array(W * H).fill(255), eau = cols.map(q => q.ty === 2), bord = (i, j) => M[i] !== M[j];
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = y * W + X; if ((X && bord(i, i - 1)) || (y && bord(i, i - W)) || (X < W - 1 && bord(i, i + 1)) || (y < H - 1 && bord(i, i + W))) D[i] = 1; else { const v = Math.min(X ? D[i - 1] : 254, y ? D[i - W] : 254); if (v < 254) D[i] = v + 1; } }
  for (let y = H - 1; y >= 0; y--) for (let X = W - 1; X >= 0; X--) { const i = y * W + X, v = Math.min(X < W - 1 ? D[i + 1] : 254, y < H - 1 ? D[i + W] : 254); if (v + 1 < D[i]) D[i] = v + 1; }
  // 3. la couleur : aquarelle sur papier, puis l'encre. Dans la Tour, les couleurs du biome sont poussées : on doit reconnaître l'étage d'un coup d'œil
  if (bi?.length === 3) for (const q of cols) { const g = (q.col[0] + q.col[1] + q.col[2]) / 3, v = q.col.map(a => g + (a - g) * 1.7), l = Math.max(1, 96 / Math.max(40, g)); q.col = cmMix(v.map(a => a * Math.min(1.5, l)), bi.map(a => a * .72), q.ty === 2 ? .1 : .24); }
  const im = x.createImageData(W, H), p = im.data, E = CMP.enc;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
    const i = y * W + X, q = cols[M[i]], ty = q.ty, d = D[i], n = nAt(N32, X + 13, y + 7) * .6 + nAt(N8, X, y) * .4, n4 = nAt(N4, X + 9, y + 3), j = i * 4; let col, al = 1;
    const lav = Math.round(n * 5) / 5; // lavis en quelques tons, pas de dégradé
    if (ty === 2) { const pr = Math.min(1, d / 46); col = cmMix(cmMix(q.col, [150, 196, 200], .5), q.col, .25 + pr * .42 + lav * .12); col = cmMix(col, pap, .2 - pr * .08); if (d > 3) { const r1 = Math.abs(d - 6 - n * 3) < .9 && n4 > .34, r2 = Math.abs(d - 13 - n * 5) < .8 && n4 > .52; if (r1 || r2) col = cmMix(col, [244, 246, 232], r1 ? .6 : .4); } }
    else if (ty === 3) { const b = B[i]; col = cmMix(cmMix(q.col, pap, .34 + lav * .16), [30, 44, 40], .14); const f = Math.max(0, Math.min(1, (b - 2 + (n - .5) * 1.6) / 2.4)); al = 1 - Math.round(f * 4) / 4; }
    else { const cl = ty === 1 ? cmMix(q.col, [236, 222, 190], .5) : cmMix(q.col, pap, .36); col = cmMix(cl, ty === 1 ? [255, 246, 222] : q.col, lav * .22); if (ty === 4) col = cmMix(col, q.col, .4).map(v => v * .88); }
    if (ty !== 3) { if (d <= 3 && d > 1) col = col.map(v => v * (d === 2 ? .86 : .93)); if (n4 > .9) col = col.map(v => v * .95); }
    if (d === 1) { const a = cols[M[i]].ty; let v = -1; for (const k of [X && i - 1, y && i - W, X < W - 1 && i + 1, y < H - 1 && i + W]) if (k && M[k] !== M[i]) { const b = cols[M[k]].ty; v = Math.max(v, b); if (b === 2) break; }
      const fort = a === 2 || v === 2; if (fort) col = cmMix(col, E, a === 2 ? .42 : .88); else if (a !== 3) col = cmMix(col, E, v === 3 ? .55 : n4 > .3 ? (a === 1 ? .52 : .2) : .12); }
    // le bord de la feuille : la peinture s'arrête en lambeaux
    const e = Math.min(X, y, W - 1 - X, H - 1 - y), f = (e - 2 - nAt(N16, X + 33, y + 71) * 15 - n4 * 4) / 7; if (f < 1) al = Math.min(al, Math.max(0, Math.round(f * 4) / 4));
    p[j] = col[0]; p[j + 1] = col[1]; p[j + 2] = col[2]; p[j + 3] = al * 255;
  }
  x.putImageData(im, 0, 0);
  // 4. petits signes : vaguelettes au large, touffes, fleurs
  const R = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  for (let y = 1; y < m.h - 1; y++) for (let X = 1; X < m.w - 1; X++) {
    const t = y * m.w + X, ty = cols[id[t]].ty, h = hsh(X, y), a = X * S, b = y * S;
    if (ty === 2 && D[(b + 4) * W + a + 4] > 18 && h % 17 === 0) { const q = 'rgba(38,52,70,.5)'; for (const o of h % 3 ? [0, 6] : [0]) { R(a + o, b + 3, 1, 1, q); R(a + 1 + o, b + 2, 3, 1, q); R(a + 4 + o, b + 3, 1, 1, q); } R(a + 1, b + 4, 4, 1, 'rgba(240,246,236,.4)'); }
    else if (ty === 4) { const q = cmRgb(cols[id[t]].col.map(v => v * .52)); for (const [u, v] of [[1, 2], [5, 4]]) { const z = (h >> u) % 2; R(a + u + z, b + v, 1, 3, q); R(a + u + z - 1, b + v - 1, 1, 2, q); R(a + u + z + 1, b + v - 1, 1, 2, q); } }
    else if (ty === 0 && m.rows[y][X] === 'F') { R(a + 1, b + 2, 2, 2, h % 2 ? '#e58aa8' : '#f0cf5c'); R(a + 5, b + 5, 2, 2, '#fff4dc'); R(a + 2, b + 4, 1, 2, '#4d6b42'); }
    else if (ty === 0 && h % 19 === 0) { const q = 'rgba(58,62,40,.4)'; R(a + 2, b + 3, 1, 2, q); R(a + 4, b + 2, 1, 3, q); }
  }
  // 5. arbres, maisons et objets, du fond vers l'avant
  const l = [], arb = curTheme()?.trees || TREES, T = (k, f) => cmReduit(OBJ[k] ? k : 'tree', f);
  for (let y = 0; y < m.h; y++) for (let X = 0; X < m.w; X++) { const i = y * m.w + X; if (cols[id[i]].ty !== 3) continue; const b = bois[i], h = hsh(X, y), e = Math.min(X, y, m.w - 1 - X, m.h - 1 - y); if (b > 3 || (b === 2 && (h >> 3) % 5 > 2) || (b === 3 && (h >> 3) % 4) || (e < 1 && h % 3)) continue;
    const haut = y && cols[id[i - m.w]].ty !== 3; l.push({ y: (y + 1) * S - 1 + (h >> 5) % 3, X: X * S + 4 + (h >> 7) % 5 - 2, k: arb[h % arb.length], f: haut ? .26 : b === 1 ? .38 : .34, a: b === 3 ? .45 : b === 2 ? .8 : 1 }); }
  for (const [a, b] of m.arbres || []) l.push({ y: (b + 1) * S - 1, X: a * S + 4, k: TREES[hsh(a, b) % TREES.length], f: .42, a: 1 });
  for (const o of m.all || m.objs) { const s = OBJ[o.k]; if (s && o.k !== 'farm') l.push({ y: o.deco && !o.bat ? (o.y + .2) * S : (o.y + o.h) * S, X: (o.x + o.w / 2) * S, k: o.k, f: .5, a: 1, b: o.bat || o.door ? o : 0, o }); else if (s) l.push({ y: o.y * S, Y: (o.y + o.h) * S, X: (o.x + o.w / 2) * S, k: o.k, f: .5, a: 1 }); }
  l.sort((a, b) => a.y - b.y);
  for (const o of l) { const r = T(o.k, o.f); if (!r) continue; const Y = Math.round((o.Y || (o.o ? (o.o.y + o.o.h) * S : o.y)) - r.height + 1), X = Math.round(o.X - r.width / 2);
    x.globalAlpha = .22 * o.a; x.fillStyle = '#1c1830'; if (o.b) { x.fillRect(X + 3, Y + r.height - 3, r.width - 2, 4); x.fillRect(X + r.width - 1, Y + (r.height * .45 | 0), 3, r.height * .55 | 0); } else x.fillRect(X + (r.width * .2 | 0), Y + r.height - 2, r.width * .75 | 0, 2);
    x.globalAlpha = o.a; x.drawImage(r, X, Y); }
  // 6. un voile de papier pour tenir le tout ensemble
  x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .1; x.fillStyle = cmRgb(pap); x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  return { c, S, pap };
}
// autour du lieu : les bois et les chemins continuent au trait, de plus en plus pâles. Rend { c, g } : g cases de marge de chaque côté
function cmAutour(m, sorties) {
  const cle = cmCle(m) + sorties.map(l => l.x + ',' + l.y).join(); if (m.cmA?.cle === cle) return m.cmA;
  const S = 8, g = 30, W = (m.w + 2 * g) * S, H = (m.h + 2 * g) * S, c = mkCanvas(W, H), x = c.getContext('2d'), arb = (curTheme()?.trees || TREES).filter(k => OBJ[k]), l = [], voies = [];
  for (const s of sorties) { const d = [[s.x, -1, 0], [m.w - s.x, 1, 0], [s.y, 0, -1], [m.h - s.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; for (let i = Math.max(0, Math.round(d[0])) + 1, n = 0; n < g - 6; i++, n++) { const o = Math.sin(n / 3.2 + s.x) * Math.min(2.4, n / 5); voies.push([s.x + d[1] * i + d[2] * o, s.y + d[2] * i + d[1] * o, n]); } }
  const pres = (X, Y) => voies.some(v => Math.abs(v[0] - X) < 1.9 && Math.abs(v[1] - Y) < 1.9), loin = (X, Y) => Math.max(-X, X - m.w + 1, -Y, Y - m.h + 1, 0);
  for (let Y = -g; Y < m.h + g; Y++) for (let X = -g; X < m.w + g; X++) { const d = loin(X, Y); if (!d) continue; const h = hsh(X + 200, Y + 200), n = nAt(N32, (X + 90) * 5, (Y + 90) * 5); if (pres(X, Y) || h % 100 > (n - .22) * 150 * (1 - d / (g + 6)) + (d < 3 ? 26 : 0)) continue; l.push([Y * S + (h >> 5) % 6, X * S + 4 + (h >> 8) % 5 - 2, arb[h % arb.length], d]); }
  l.sort((a, b) => a[0] - b[0]); x.translate(g * S, g * S);
  for (const [X, Y, n] of voies) { if (n % 2) continue; x.globalAlpha = Math.max(0, .55 - n * .02); x.fillStyle = '#3a2a1e'; x.fillRect(Math.round(X * S) - 2, Math.round(Y * S) - 1, 4, 2); }
  for (const [Y, X, k, d] of l) { const r = cmReduit(k, .34); if (!r) continue; x.globalAlpha = Math.max(.1, .62 - d * .03); x.drawImage(r, Math.round(X - r.width / 2), Math.round(Y - r.height + S)); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .5; x.globalCompositeOperation = 'source-atop'; x.fillStyle = cmRgb(cmPlan(m).pap); x.fillRect(0, 0, W, H); // comme un crayon : moins de couleur que le lieu
  return m.cmA = { c, g, cle };
}
// un intérieur : le vrai décor, posé sur la feuille comme un croquis en couleurs
function cmInterieur(m) {
  const S = 16, W = m.w * S, H = m.h * S, c = mkCanvas(W, H), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  for (let y = 0; y < m.h; y++) for (let X = 0; X < m.w; X++) if (m.rows[y][X] !== 'T') x.drawImage(groundCache(m, 0), (X + GM) * 16, (y + GM) * 16, 16, 16, X * S, y * S, 16, 16);
  if (m.ck) for (let b = 0; b * CK < m.h; b++) for (let a = 0; a * CK < m.w; a++) x.drawImage(vCk(m, a, b).c, a * CKP, b * CKP);
  for (const o of [...(m.all || m.objs)].sort((a, b) => (a.deco ? -1 : 1) * 1e4 - (b.deco ? -1 : 1) * 1e4 + a.y + a.h - b.y - b.h)) { const s = OBJ[o.k], i = s && sheetFor(s[0]); if (i) x.drawImage(i, s[1], s[2], s[3], s[4], Math.round(o.x * S + (o.w * S - s[3]) / 2), (o.y + o.h) * S - s[4], s[3], s[4]); }
  // contour à l'encre
  const id = x.getImageData(0, 0, W, H), p = id.data, A = new Uint8Array(W * H); for (let i = 0; i < A.length; i++) A[i] = p[i * 4 + 3] > 90;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = y * W + X, j = i * 4; if (A[i]) { for (let q = 0; q < 3; q++) p[j + q] = Math.min(255, p[j + q] * .9 + CMP.pap[q] * .13); continue; } let v = 0; for (let a = 1; a < 3 && !v; a++) v = (X >= a && A[i - a]) || (X < W - a && A[i + a]) || (y >= a && A[i - W * a]) || (y < H - a && A[i + W * a]); if (v) { p[j] = 58; p[j + 1] = 42; p[j + 2] = 30; p[j + 3] = 255; } }
  x.putImageData(id, 0, 0); return { c, S, pap: CMP.pap };
}

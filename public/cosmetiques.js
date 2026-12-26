// Échos d'Aubrume : tenues, accessoires d'Échos, galerie marchande, vélo, maison.
// Rien ici ne change un combat : c'est pour le plaisir. Les accessoires sont peints par-dessus les planches existantes.

// id : [nom, prix, boutique, couleurs]. h chapeau, l lunettes, e écharpe, r ruban, a aura, n lanterne, b vélo, k accessoire d'Écho
const COS = {
  h1: ['Béret', 90, 'chapeau', ['#8f3324', '#b8473a', '#d4665a']], h2: ['Haut-de-forme', 260, 'chapeau', ['#241c30', '#3a3048', '#5a4c70']], h3: ['Bonnet de laine', 110, 'chapeau', ['#2c5a62', '#3fa596', '#8fe0d0']], h4: ['Chapeau de paille', 130, 'chapeau', ['#a8843c', '#dcb860', '#f2da98']],
  h5: ['Casquette de mécano', 140, 'chapeau', ['#34507a', '#4c74aa', '#7ea4d4']], h6: ['Couronne de fleurs', 220, 'chapeau', ['#3f7a4c', '#f2a0c8', '#fff0c8']], h7: ['Chapeau pointu', 320, 'chapeau', ['#3a2a66', '#5c44a0', '#f4cf62']], h8: ['Chapeau de fête', 180, 'loge', ['#c24468', '#f4d07c', '#7fcbd8']], h9: ['Oreilles de Musarou', 300, 'loge', ['#5a4a46', '#8c7670', '#f2a0a8']],
  l1: ['Lunettes rondes', 120, 'lunettes', ['#2a2018', '#d8f0f4']], l2: ['Lunettes noires', 180, 'lunettes', ['#120e18', '#3a3450']], l3: ['Lunettes roses', 160, 'lunettes', ['#a83a68', '#ffb8d8']], l4: ['Loup de velours', 240, 'loge', ['#3a1c50', '#7a4aa0']], l5: ['Monocle', 280, 'lunettes', ['#c9a45c', '#f0fbff']],
  e1: ["L'écharpe rouge", 0, '', ['#8f1f1c', '#d8342c', '#f2685a']], e2: ['Écharpe bleue', 100, 'mercerie', ['#24406c', '#3f6cb0', '#7aa4e0']], e3: ['Écharpe mousse', 100, 'mercerie', ['#2c5a3a', '#4a8c58', '#86c48c']], e4: ['Écharpe crème', 120, 'mercerie', ['#a08a68', '#e0cca4', '#fbeed0']], e5: ['Écharpe de nuit', 200, 'mercerie', ['#2c2250', '#54449a', '#a894f0']],
  r1: ['Ruban rose', 80, 'mercerie', ['#a83a68', '#f080b0']], r2: ['Ruban doré', 190, 'mercerie', ['#8a6420', '#f0c850']], r3: ['Ruban bleu', 80, 'mercerie', ['#2a4a8a', '#68a0f0']],
  a1: ['Aura de lucioles', 380, 'aura', ['190,255,140']], a2: ["Aura d'or", 520, 'aura', ['255,214,110']], a3: ['Aura de pétales', 420, 'loge', ['255,160,200']], a4: ['Aura de givre', 460, 'aura', ['190,230,255']], a5: ['Aura des cinq villes', 0, '', ['127,231,210']],
  n1: ['Lanterne de fer', 150, 'aura', ['#4a4656', '#ffc66e']], n2: ['Lanterne de bocal', 210, 'aura', ['#2c6a5e', '#9ff0c8']], n3: ['Lampion rouge', 190, 'loge', ['#a02c44', '#ff9a90']], n4: ['Lanterne de cristal', 290, 'aura', ['#3c5a9a', '#b4ecff']],
  b1: ['Vélo rouge', 0, '', ['#8f2a24', '#d8453a', '#f48a78']], b2: ['Vélo bleu nuit', 160, 'velo', ['#24386c', '#3f62b0', '#86a8ec']], b3: ['Vélo menthe', 160, 'velo', ['#24705c', '#4cb894', '#a6ecd0']], b4: ['Vélo de bois', 240, 'velo', ['#5f3e26', '#a0703f', '#d4a468']], b5: ['Vélo de fête', 320, 'loge', ['#7a2c7a', '#e06ab8', '#f4d07c']],
  k1: ['Nœud rouge', 90, 'toilette', ['#8f1f2c', '#e04858']], k2: ['Nœud bleu', 90, 'toilette', ['#24407c', '#5a94f0']], k3: ['Petit haut-de-forme', 180, 'toilette', ['#241c30', '#4a3c60']], k4: ['Couronne de pâquerettes', 160, 'toilette', ['#4a8c58', '#fff6dc']], k5: ['Bonnet à pompon', 140, 'toilette', ['#2c6a72', '#6ad0c0']], k6: ['Couronne dorée', 400, 'loge', ['#8a6420', '#f4cf62']],
};
const COSN = { h: 'Chapeaux', l: 'Lunettes', e: 'Écharpes', r: 'Rubans', a: 'Auras', n: 'Lanternes', b: 'Vélos', k: 'Échos' };
const tenue = () => save?.v?.tenue || {}, cosDe = k => { const t = tenue()[k]; return t && COS[t] ? t : k === 'b' ? 'b1' : ''; };
const cosListe = cs => (typeof cs === 'string' ? cs.match(/[hlern][1-9]/g) || [] : []).filter((x, i, a) => COS[x] && a.findIndex(y => y[0] === x[0]) === i).sort();
const cosAura = cs => (typeof cs === 'string' && cs.match(/a[1-9]/)?.[0]) || '';
function cosPeint(R, d, cx, t, ids, f) { // cx : milieu de la tête, t : haut de la tête. Tout est écrit pour « droite », la gauche est en miroir
  const s = d === 'left' ? -1 : 1, q = (x, y, w, h, c) => R(s > 0 ? cx + x : cx - x - w, t + y, w, h, c), cote = d === 'left' || d === 'right', dos = d === 'up';
  for (const id of ids) {
    const c = COS[id][3], k = id[0];
    if (k === 'e') { if (cote) { q(-5, 11, 9, 3, INK); q(-4, 11, 8, 2, c[1]); q(-4, 11, 8, 1, c[2]); q(-7, 12, 3, 6, INK); q(-6, 12, 2, 5 - (f & 1), c[1]); } else { q(-6, 11, 12, 3, INK); q(-5, 11, 10, 2, c[1]); q(-5, 11, 10, 1, c[2]); q(dos ? -3 : 1, 13, 4, 6, INK); q(dos ? -2 : 2, 13, 2, 5 - (f & 1), c[1]); q(dos ? -2 : 2, 16, 2, 1, c[0]); } }
    if (k === 'l' && !dos) { const m = id === 'l4', mo = id === 'l5'; if (cote) { if (!mo) q(-3, 8, 4, 1, c[0]); q(1, 7, 4, 3, c[0]); q(2, 8, 2, 1, c[1]); } else if (mo) { q(0, 7, 4, 4, c[0]); q(1, 8, 2, 2, c[1]); q(4, 11, 1, 3, c[0]); } else { q(-5, 7, 5, 3, c[0]); q(0, 7, 5, 3, c[0]); q(-4, 8, 3, m ? 1 : 2, c[1]); q(1, 8, 3, m ? 1 : 2, c[1]); q(-1, 8, 2, 1, c[0]); if (m) { q(-6, 6, 2, 2, c[1]); q(4, 6, 2, 2, c[1]); } } }
    if (k === 'r') { const X = cote ? -7 : dos ? -2 : 4, Y = cote ? 3 : dos ? 3 : 0; q(X, Y, 6, 5, INK); q(X + 1, Y + 1, 2, 3, c[1]); q(X + 3, Y + 1, 2, 3, c[1]); q(X + 2, Y + 2, 2, 1, c[0]); }
    if (k === 'h') {
      if (id === 'h1') { q(-7, -1, 14, 5, INK); q(-5, -2, 10, 2, INK); q(-6, 0, 12, 3, c[1]); q(-4, -1, 8, 1, c[2]); q(-6, 2, 12, 1, c[0]); q(0, -3, 1, 2, INK); if (cote) q(-8, 1, 3, 3, c[1]); }
      if (id === 'h2') { q(-8, 2, 16, 3, INK); q(-5, -7, 10, 10, INK); q(-4, -6, 8, 8, c[1]); q(-4, -6, 2, 8, c[2]); q(-4, 0, 8, 2, '#b8473a'); q(-7, 3, 14, 1, c[1]); }
      if (id === 'h3') { q(-7, -2, 14, 7, INK); q(-6, -1, 12, 4, c[1]); for (let i = -6; i < 6; i += 3) q(i, -1, 1, 4, c[0]); q(-6, 3, 12, 2, c[2]); q(-2, -5, 4, 4, INK); q(-1, -4, 2, 2, '#fff6dc'); }
      if (id === 'h4') { q(-9, 2, 18, 3, INK); q(-8, 3, 16, 1, c[1]); q(-5, -2, 10, 5, INK); q(-4, -1, 8, 4, c[1]); q(-4, -1, 8, 1, c[2]); q(-4, 1, 8, 1, '#b8473a'); }
      if (id === 'h5') { q(-7, -1, 14, 5, INK); q(-6, 0, 12, 3, c[1]); q(-5, 0, 10, 1, c[2]); if (cote) { q(5, 2, 5, 3, INK); q(5, 3, 4, 1, c[0]); } else if (!dos) { q(-5, 3, 10, 3, INK); q(-4, 4, 8, 1, c[0]); } }
      if (id === 'h6') { q(-7, 1, 14, 3, c[0]); for (let i = 0; i < 5; i++) { const X = -7 + i * 3; q(X, i & 1 ? 0 : 1, 3, 3, i & 1 ? c[2] : c[1]); q(X + 1, i & 1 ? 1 : 2, 1, 1, '#e8a030'); } }
      if (id === 'h7') { q(-9, 2, 18, 3, INK); q(-8, 3, 16, 1, c[1]); for (let i = 0; i < 9; i++) { const w = 10 - i; q(-w / 2 - 1 - (i > 5 ? 1 : 0), 2 - i, w + 2, 1, INK); q(-w / 2 - (i > 5 ? 1 : 0), 2 - i, w, 1, i < 2 ? c[2] : c[1]); } }
      if (id === 'h8') { for (let i = 0; i < 9; i++) { const w = 9 - i; q(-w / 2 - 1, 2 - i, w + 2, 1, INK); q(-w / 2, 2 - i, w, 1, c[i % 3]); } q(-1, -9, 3, 3, c[1]); }
      if (id === 'h9') for (const X of cote ? [-4, 1] : [-7, 3]) { q(X, -4, 5, 6, INK); q(X + 1, -3, 3, 5, c[1]); q(X + 1, -1, dos ? 3 : 2, 3, dos ? c[0] : c[2]); }
    }
    if (k === 'n' && !dos) { const X = cote ? 4 : -9, Y = 14; q(X, Y - 2, 5, 1, INK); q(X, Y - 1, 5, 7, INK); q(X + 1, Y, 3, 5, c[1]); q(X + 1, Y, 3, 1, c[0]); q(X + 2, Y + 2, 1, 2, '#ffffff'); }
  }
}
// planche de marche avec la tenue par-dessus, gardée en mémoire
function cosSkin(base, ids) {
  const im = IMG['walk/' + base]; if (!ids.length || !im?.width) return base; const key = base + '+' + ids.join(''); if (IMG['walk/' + key]) return key;
  const D = ['down', 'left', 'right', 'up'], cell = (x, r, fr) => { const p = x.getImageData(fr * 16, r * 32, 16, 32).data; let t = 32, b = 0; for (let i = 0; i < 512; i++) if (p[i * 4 + 3] > 20) { const y = i >> 4; t = Math.min(t, y); b = Math.max(b, y + 1); } const h = b - 20; let a = 16, z = 0; for (let y = h + 3; y < h + 8; y++) for (let i = 0; i < 16; i++) if (p[(y * 16 + i) * 4 + 3] > 20) { a = Math.min(a, i); z = Math.max(z, i + 1); } return [Math.round((a + z) / 2), h]; };
  const o = mkCanvas(48, 128), ox = o.getContext('2d', { willReadFrequently: true }); ox.drawImage(im, 0, 0);
  for (let r = 0; r < 4; r++) for (let f = 0; f < 3; f++) { const [cx, t] = cell(ox, r, f); ox.save(); ox.beginPath(); ox.rect(f * 16, r * 32, 16, 32); ox.clip(); cosPeint((x, y, w, h, c) => { ox.fillStyle = c; ox.fillRect(f * 16 + Math.round(x), r * 32 + Math.round(y), Math.round(w), Math.round(h)); }, D[r], cx, t, ['e', 'l', 'r', 'h', 'n'].map(k => ids.find(i => i[0] === k)).filter(Boolean), f); ox.restore(); }
  IMG['walk/' + key] = o; if (IMG['face/' + base]) IMG['face/' + key] = IMG['face/' + base]; return key;
}
const cosIds = t => ['h', 'l', 'e', 'r', 'n'].map(k => t[k]).filter(i => COS[i]), cosMoi = () => save ? cosSkin(save.skin, cosIds(tenue())) : 'adventurer', cosSkinOf = o => cosSkin(o.c, cosListe(o.cs));
const cosNet = () => { const t = tenue(); return { cs: [...cosIds(t), COS[t.a] ? t.a : ''].join(''), bk: veloOn() ? cosDe('b') : '', gt: gTitre(), go: save.v?.g?.o ? 1 : 0 }; };
function auraDraw(e, x, y, T) {
  const c = COS[e.aura]?.[3][0]; if (!c) return; const X = x + T / 2, Y = y + T * .1; g.globalAlpha = .34 + Math.sin(tick / 20) * .06; g.drawImage(glowC(c), X - T * .95, Y - T * .95, T * 1.9, T * 1.9); g.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { const a = tick / (38 + i * 3) + i * .9, r = T * (.5 + (i % 3) * .12), px = X + Math.cos(a) * r, py = Y - Math.sin(a * 1.4 + i) * T * .62; g.globalAlpha = .55 + Math.sin(tick / 7 + i * 2) * .4; g.fillStyle = `rgb(${c})`; g.fillRect(Math.round(px), Math.round(py), Z * (i % 3 ? 1 : 2), Z * (i % 3 ? 1 : 2)); } g.globalAlpha = 1;
}

// ---------- accessoires d'Échos : posés sur le haut de la tête, trouvée dans le dessin
const COSM = {};
function cosMon(id, k) {
  const sh = monSheet(id); if (!COS[k] || !sh?.width || sh === BLANKMON) return sh; const key = id + k; if (COSM[key]) return COSM[key];
  const o = mkCanvas(sh.width, sh.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(sh, 0, 0); const c = COS[k][3];
  for (const ox of [0, 64]) {
    const p = x.getImageData(ox, 0, 64, 64).data; let t = -1, cx = 32; for (let y = 0; y < 50 && t < 0; y++) { let n = 0, a = 64, b = 0; for (let i = 0; i < 64; i++) if (p[(y * 64 + i) * 4 + 3] > 60) { n++; a = Math.min(a, i); b = i; } if (n >= 7) { t = y; cx = Math.round((a + b) / 2); } } if (t < 0) continue;
    cx = clamp(cx, 12, 52); t = Math.max(t, k === 'k3' ? 11 : 7); const R = (X, Y, w, h, q) => { x.fillStyle = q; x.fillRect(ox + cx + X, t + Y, w, h); };
    if (k === 'k1' || k === 'k2') { R(-8, -4, 16, 9, INK); R(-7, -3, 5, 7, c[1]); R(2, -3, 5, 7, c[1]); R(-4, -1, 3, 3, c[0]); R(1, -1, 3, 3, c[0]); R(-2, -2, 4, 5, c[1]); }
    if (k === 'k3') { R(-9, 0, 18, 4, INK); R(-6, -11, 12, 12, INK); R(-5, -10, 10, 10, c[1]); R(-5, -10, 3, 10, '#7a6a98'); R(-5, -2, 10, 2, '#c24458'); R(-8, 1, 16, 2, c[1]); }
    if (k === 'k4') for (let i = 0; i < 5; i++) { const X = -11 + i * 5, Y = i % 2 ? -2 : 0; R(X - 1, Y - 1, 6, 6, INK); R(X, Y, 4, 4, c[1]); R(X + 1, Y + 1, 2, 2, '#e8a030'); }
    if (k === 'k5') { R(-9, -5, 18, 10, INK); R(-8, -4, 16, 6, c[1]); for (let i = -8; i < 8; i += 4) R(i, -4, 1, 6, c[0]); R(-8, 2, 16, 2, '#fff6dc'); R(-3, -9, 6, 6, INK); R(-2, -8, 4, 4, '#fff6dc'); }
    if (k === 'k6') { R(-9, -5, 18, 9, INK); R(-8, -1, 16, 4, c[1]); for (const i of [-8, -2, 4]) R(i, -4, 4, 4, c[1]); R(-1, 0, 2, 2, '#d8452f'); R(-8, 2, 16, 1, c[0]); }
  }
  return COSM[key] = o;
}
const _monDrawC = monDraw; monDraw = (id, back, x, y, k, side) => { const m = side === 'me' ? B?.me : B?.foe, kk = m?.id === id && m.cos, key = 'mon/' + SP[id].art; if (!kk || !COS[kk]) return _monDrawC(id, back, x, y, k, side); const s0 = monSheet(id), c = cosMon(id, kk); if (c === s0) return _monDrawC(id, back, x, y, k, side); OUTL[key] = c; try { _monDrawC(id, back, x, y, k, side); } finally { OUTL[key] = s0; } };

// ---------- essayage et achat
function cosApercu(essai, mon) {
  const b = $('#win .wbody'); if (!b) return; const c = mkCanvas(96, 96), x = c.getContext('2d'); c.className = 'apercu'; b.prepend(c); let t = 0;
  const f = () => { if (!c.isConnected) return; t++; x.imageSmoothingEnabled = false; x.fillStyle = '#4b3a34'; x.fillRect(0, 0, 96, 96); x.fillStyle = '#6b5044'; x.fillRect(0, 70, 96, 26); x.fillStyle = '#7fe7d222'; x.fillRect(24, 74, 48, 8);
    if (mon) { const s = cosMon(mon.id, essai.k); x.drawImage(s, (t >> 6) % 3 === 2 ? 64 : 0, 0, 64, 64, 16, 14 + Math.round(Math.sin(t / 18)), 64, 64); }
    else { const d = ['down', 'left', 'up', 'right'][(t / 55 | 0) % 4], sk = cosSkin(save.skin, cosIds(essai)), G = g, z = Z, cx = cam.x, cy = cam.y; if (essai.voirVelo) { g = x; Z = 2; cam.x = cam.y = 0; try { veloDraw({ x: t * .8, y: 0, dir: d, skin: sk, velo: essai.b || 'b1' }, 32, 48, 32); } finally { g = G; Z = z; cam.x = cx; cam.y = cy; } } else { drawChar(x, sk, d, [0, 1, 2, 1][(t >> 3) % 4], 24, -16, 3); if (essai.a) { const q = COS[essai.a][3][0]; for (let i = 0; i < 9; i++) { const a = t / 30 + i * .8; x.fillStyle = `rgba(${q},${.5 + Math.sin(t / 8 + i) * .4})`; x.fillRect(48 + Math.cos(a) * (28 + i % 3 * 5) | 0, 46 - Math.sin(a * 1.4 + i) * 30 | 0, 3, 3); } } } }
    requestAnimationFrame(f); }; f();
}
async function cosBoutique(titre, qui, lieu, mot) {
  const v = vs(), v2 = v.tenue ||= {}; let sel, mon = null; if (mot) await say(`${qui} : ${mot}`);
  const toi = Object.keys(COS).filter(i => COS[i][2] === lieu), j = rng(vJour() * 17 + titre.length), jour = toi.length > 5 ? toi.filter((_, i) => i < 2 || j() < .66) : toi, l = toi.filter(i => jour.includes(i) || v.cos.includes(i));
  if (lieu === 'toilette') { const i = await menu(save.team.map((m, i) => ({ html: `<img src="${icon(m.id)}" alt=""><span>${esc(nm(m))}<small>${m.cos ? COS[m.cos][0] : 'Rien sur la tête'}</small></span>`, value: i + 1 })), { cancel: true, title: 'Qui veut être beau ?' }); if (!i) return; mon = save.team[i - 1]; }
  const essai = { ...v2, k: mon?.cos, voirVelo: lieu === 'velo' };
  while (true) {
    const p = menu(l.map(i => { const a = v.cos.includes(i), k = i[0], mis = mon && k === 'k' ? mon.cos === i : k === 'b' ? cosDe('b') === i : v2[k] === i; return { html: `<span>${COS[i][0]}<small>${mis ? (k === 'b' ? 'Le tien en ce moment' : 'Porté, clique pour enlever') : a ? 'À toi, clique pour mettre' : essai[k] === i ? `${COS[i][1]} pièces, clique encore pour acheter` : `${COS[i][1]} pièces, clique pour essayer`}</small></span>`, value: i, cls: essai[k] === i ? 'gold' : '' }; }), { cancel: true, cols: 2, wide: true, def: sel, title: `${titre}, tu as ${save.coins || 0} pièces` });
    cosApercu(essai, lieu === 'toilette' || (sel && sel[0] === 'k') ? mon || lead() : null);
    const c = await p; if (!c) { netSend(true); return; } const k = c[0]; sel = c; essai.voirVelo = k === 'b'; if (k === 'k' && !mon) mon = lead();
    const met = on => { if (k === 'k') { if (on) mon.cos = c; else delete mon.cos; } else if (on) v2[k] = c; else delete v2[k]; if (on) essai[k] = c; else delete essai[k]; sfx('ok.ogg', .35); updateHUD(true); netSend(true); };
    if (v.cos.includes(c)) { met(!(k === 'k' ? mon.cos === c : v2[k] === c)); continue; } if (essai[k] !== c) { essai[k] = c; sfx('menu.ogg', .25); continue; }
    if ((save.coins || 0) < COS[c][1]) { await say(`${qui} : Il te manque ${COS[c][1] - (save.coins || 0)} pièces. Je te le mets de côté jusqu'à demain, après, la cousine du maire le veut.`); continue; }
    save.coins -= COS[c][1]; v.cos.push(c); sfx('coinecho.wav', .4); met(1); store(); if (k === 'b') { veloBouton(); await say(`Tu as un vélo. ${keyName(SET.binds.w_velo)} pour monter dessus, ${keyName(SET.binds.w_sonne)} pour la sonnette.`); } await say(`${qui} : ${pick(['Tourne-toi. Ah oui. Oui, oui. Garde-le.', 'Ça te va bien. Je le dis à tout le monde, mais toi, je ne suis pas en train de compter les pièces en même temps.', 'Je te l\'emballe ? Non, garde-le sur toi.'])}`, 1100);
  }
}
// la garde-robe de la maison montre aussi les accessoires
const _outfitsC = outfits; outfits = async function () {
  const v = vs(), c = await menu([{ label: 'Tenues', value: 1, cls: 'center gold' }, { label: 'Accessoires', value: 2, cls: 'center' }], { cols: 2, cancel: true, title: 'Garde-robe' }); if (!c) return; if (c === 1) { await _outfitsC(); return netSend(true); }
  while (true) { const t = v.tenue ||= {}, l = v.cos.filter(i => COS[i] && i[0] !== 'k'); if (!l.length) return say("Rien pour l'instant. La Galerie des Lucioles, à Valombre, vend de quoi remplir ce tiroir."); const p = menu(l.map(i => ({ html: `<span>${COS[i][0]}<small>${t[i[0]] === i ? 'Porté' : COSN[i[0]]}</small></span>`, value: i, cls: t[i[0]] === i ? 'gold' : '' })), { cancel: true, cols: 2, wide: true, title: 'Accessoires' }); cosApercu({ ...t }); const i = await p; if (!i) return netSend(true); if (t[i[0]] === i) delete t[i[0]]; else t[i[0]] = i; updateHUD(true); }
}; BUILD_ACT.garderobe = outfits;

// ---------- la galerie : un vrai lieu, six boutiques, une verrière, un jet d'eau
vSprite('v_tete1', 16, 24, R => { R(5, 12, 6, 11, INK); R(6, 13, 4, 9, '#a0703f'); R(3, 21, 10, 3, INK); R(2, 4, 12, 9, INK); R(3, 5, 10, 7, '#d8c8b4'); R(1, 2, 14, 4, INK); R(2, 3, 12, 2, '#b8473a'); });
vSprite('v_tete2', 16, 24, R => { R(5, 12, 6, 11, INK); R(6, 13, 4, 9, '#a0703f'); R(3, 21, 10, 3, INK); R(2, 4, 12, 9, INK); R(3, 5, 10, 7, '#d8c8b4'); R(4, 0, 8, 6, INK); R(5, 1, 6, 4, '#3a3048'); R(1, 5, 14, 2, INK); });
vSprite('v_portant', 32, 28, R => { R(1, 2, 30, 2, INK); R(2, 2, 2, 25, INK); R(28, 2, 2, 25, INK); ['#d8342c', '#3f6cb0', '#4a8c58', '#e0cca4', '#54449a'].forEach((c, i) => { R(5 + i * 5, 4, 4, 15 + i % 2 * 3, INK); R(6 + i * 5, 4, 2, 14 + i % 2 * 3, c); }); });
vSprite('v_vitrine', 32, 28, R => { R(0, 4, 32, 24, INK); R(1, 5, 30, 14, '#39506a'); R(1, 19, 30, 8, '#8a5f41'); R(2, 6, 12, 1, '#a8e4e6'); R(4, 12, 6, 3, '#f4cf62'); R(13, 11, 6, 4, '#ffb8d8'); R(22, 12, 6, 3, '#d8f0f4'); R(1, 18, 30, 1, '#c9a45c'); });
vSprite('v_lampes', 32, 30, R => { R(0, 2, 32, 3, INK); for (const [x, c, d] of [[2, '#ffc66e', 5], [10, '#9ff0c8', 9], [18, '#ff9a90', 4], [26, '#b4ecff', 8]]) { R(x + 1, 4, 1, d, INK); R(x - 1, 4 + d, 6, 9, INK); R(x, 5 + d, 4, 7, c); R(x + 1, 6 + d, 2, 4, '#ffffff'); } });
vSprite('v_toil', 32, 28, R => { R(0, 10, 32, 18, INK); R(1, 11, 30, 10, '#c5d8d4'); R(3, 13, 26, 6, '#7ab8c0'); R(6, 11, 7, 4, '#ffffff'); R(11, 9, 6, 5, '#ffffff'); R(18, 12, 5, 3, '#ffffff'); R(1, 21, 30, 6, '#8a9c98'); R(24, 2, 2, 10, INK); R(20, 2, 6, 2, INK); });
VI('vi_galerie', 'valombre', 'Galerie des Lucioles', 28, 18, 'galerie', [
  ['v_tete1', 1, 1], ['v_tete2', 2, 1], ['v_tete1', 3, 1], ['wshelf', 5, 1, { deco: 1 }], ['comptoir', 2, 4, [4, 'v_chapeau']], ['v_vitrine', 8, 1], ['v_vitrine', 10, 1], ['comptoir', 8, 4, [4, 'v_lunettes']], ['v_portant', 16, 1], ['v_portant', 18, 1], ['comptoir', 16, 4, [4, 'v_mercerie']], ['v_lampes', 22, 1], ['v_lampes', 24, 1], ['comptoir', 22, 4, [4, 'v_aura']],
  ['v_toil', 2, 9], ['comptoir', 2, 12, [4, 'v_toilette']], ['dresser', 22, 9], ['v_portant', 24, 9], ['comptoir', 22, 12, [4, 'tailleur']], ['plant_pot', 6, 1], ['plant_pot', 13, 1], ['plant_pot', 14, 1], ['plant_pot', 21, 1], ['plant_pot', 7, 14], ['plant_pot', 20, 14], ['candle_stand', 8, 9], ['candle_stand', 19, 9], ['tapis', 11, 13, [6, 4, 'r']], ['bush_flowers', 11, 11], ['bush_flowers', 16, 11]],
  { music: 'boutique', lum: [[14, 9, 6, '255,220,180'], [23.5, 2.5, 3, '160,240,210']], signs: {}, seats: [], gens: [
    ['Chapelière Odette', 'heroine_red~2', 3, 3, 'down', () => BUILD_ACT.v_chapeau()], ['Lunetier Balthus', 'monk~8', 9, 3, 'down', () => BUILD_ACT.v_lunettes()], ['Mercière Hermine', 'heroine_black~3', 17, 3, 'down', () => BUILD_ACT.v_mercerie()], ['Souffleuse de verre Luce', 'florist~6', 23, 3, 'down', () => BUILD_ACT.v_aura()], ['Toiletteur Firmin-Paul', 'postboy~9', 3, 11, 'down', () => BUILD_ACT.v_toilette()], ['Tailleuse Ariane', 'heroine_brown~10', 23, 11, 'down', () => BUILD_ACT.tailleur()],
    ['Cliente Victorine', 'heroine~10', 11, 6, 'left', ["Cliente Victorine : J'adore ce béret. Je viens l'essayer tous les mardis. Un jour je sortirai avec."], { wander: true }], ['Client Edgar', 'magician~2', 16, 7, 'right', ["Client Edgar : J'attends ma femme depuis l'ouverture. J'ai donné des prénoms aux plantes. Celle-là, c'est Bernadette."], { wander: true }], ['Petite Faustine', 'childactor~9', 13, 12, 'down', ["Petite Faustine : Quand je serai grande, je veux l'aura. Toute entière."], { wander: true }]] });
Object.assign(BUILD_ACT, { v_chapeau: () => cosBoutique('Chapellerie Odette', 'Chapelière Odette', 'chapeau', "Tu as une tête à chapeau, toi ! C'est rare. Moi, je n'en ai pas, c'est pour ça que je les vends."), v_lunettes: () => cosBoutique('Lunetterie Balthus', 'Lunetier Balthus', 'lunettes', "Lis la ligne du bas. Non ? Moi non plus."), v_mercerie: () => cosBoutique('Mercerie Hermine', 'Mercière Hermine', 'mercerie', "Laine, soie, ruban. Touche, c'est fait pour."), v_aura: () => cosBoutique('Verrerie de Luce', 'Luce', 'aura', "Je te vends le bocal, les lucioles viennent avec si elles ont envie. Pour l'instant, elles ont toujours eu envie."), v_toilette: () => cosBoutique('Salon des Échos', 'Toiletteur Firmin-Paul', 'toilette', "Assis. Non, pas toi."), v_loge: () => cosBoutique('Loge des Costumes', 'Costumière Pervenche', 'loge', "Tout ici est soufflé ce matin. Celui de travers est moins cher. Moi, c'est mon préféré."), v_cadres: () => cosBoutique('Peinture et cadres', 'Mécano Rosalie', 'velo', "Séchage : une minute. Ne touche pas. Tu as touché.") });
VI('vi_loge', 'feste', 'Loge des Costumes', 18, 12, 'fete', [['v_portant', 2, 1], ['v_portant', 4, 1], ['v_tete2', 7, 1], ['v_tete1', 8, 1], ['v_portant', 12, 1], ['v_portant', 14, 1], ['comptoir', 7, 4, [4, 'v_loge']], ['candle_stand', 1, 1], ['candle_stand', 16, 1], ['tapis', 7, 6, [4, 3, 'r']], ['dresser', 2, 7], ['dresser', 13, 7], ['crate', 16, 9]], { music: 'boutique', ton: '#c0a0c8', gens: [['Costumière Pervenche', 'heroine_red~10', 8, 3, 'down', () => BUILD_ACT.v_loge()], ['Figurant Théobald', 'rogue~9', 5, 8, 'right', ["Figurant Théobald : Je joue un arbre. Au deuxième acte, je perds mes feuilles. Ma mère est venue deux fois, et elle pleure au même endroit."]]] });

// ---------- vélo
const VELO = { vit: 1.8, on: 0 };
// le vélo de Rosalie, ou n'importe quel vélo acheté chez elle
const veloA = () => save?.v?.velo?.e === 2 || !!save?.v?.cos?.some(i => i[0] === 'b' && COS[i]);
const veloOk = () => !!save?.team?.length && veloA() && mode === 'world' && !FF.on && !INTRO.on && !Q.play && !DG && !map().inside && (cityOf(save.map) || ['bourg', 'route', 'tour', 'nuit'].includes(save.map)), veloOn = () => !!VELO.on && veloOk();
function veloBascule() { if (!veloA()) return say(save.v?.velo ? 'Le vélo est encore en morceaux, chez Rosalie.' : "Tu n'as pas de vélo. On dit que Rosalie, à Valombre, en monte."); if (!veloOk()) return say('Pas de vélo ici.', 900); VELO.on = VELO.on ? 0 : 1; P.path = null; P.goal = null; tone?.(VELO.on ? 660 : 440, .07, 'triangle', .05); netSend(true); }
function veloSonne() { if (!veloOn() || tick - (VELO.s || -99) < 40) return; VELO.s = tick; for (const [f, d] of [[1480, 0], [1760, 90], [1480, 220], [1760, 310]]) setTimeout(() => tone?.(f, .16, 'sine', .07), d); for (const n of npcs()) if (!n.dedans && Math.abs(n.x - P.x) + Math.abs(n.y - P.y) < 6) emote(n, pick(['!', 'note', 'heart']), 1100); }
DEFBINDS.w_velo = 'b'; BINDNAMES.w_velo = 'Vélo'; SET.binds.w_velo ||= 'b'; DEFBINDS.w_sonne = 'n'; BINDNAMES.w_sonne = 'Sonnette'; SET.binds.w_sonne ||= 'n'; applySettings();
const _openInfoVe = openInfo; openInfo = w => w === 'velo' ? script(async () => veloBascule()) : w === 'sonne' ? veloSonne() : _openInfoVe(w);
function veloDraw(e, x, y, T) {
  const c = COS[e.velo]?.[3] || COS.b1[3], d = e.dir, R = (X, Y, w, h, q) => { if (e.skin === '-' && (q === '#4a4268' || q === '#2a2438')) return; g.fillStyle = q; g.fillRect(Math.round(x + X * Z), Math.round(y + Y * Z), Math.round(w * Z), Math.round(h * Z)); }, a = (e.x + e.y) / 5 * (d === 'left' || d === 'up' ? -1 : 1), bob = Math.abs(Math.sin(a)) > .9 ? 1 : 0;
  const corps = (dx, dy, h) => { const im = IMG['walk/' + e.skin]; if (im) g.drawImage(im, 16, ROW[d] * 32, 16, h, Math.round(x + dx * Z), Math.round(y + (dy - 16) * Z), 16 * Z, h * Z); }, L = (x0, y0, x1, y1, q, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) R(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, q); };
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x + T / 2, y + T * .95, T * (d === 'left' || d === 'right' ? .72 : .3), T * .12, 0, 0, 7); g.fill();
  if (d === 'left' || d === 'right') {
    const s = d === 'right' ? 1 : -1, X = v => 8 + v * s, li = (x0, y0, x1, y1, q, w) => L(X(x0) - (s < 0 ? (w || 1) - 1 : 0), y0, X(x1) - (s < 0 ? (w || 1) - 1 : 0), y1, q, w);
    const roue = cx => { for (let i = 0; i < 20; i++) { const b = i / 20 * 6.283; R(Math.round(X(cx) + Math.cos(b) * 5), Math.round(10 + Math.sin(b) * 5), 1, 1, INK); } for (let i = 0; i < 3; i++) { const b = a + i * 2.094; L(X(cx), 10, X(cx) + Math.cos(b) * 4, 10 + Math.sin(b) * 4, '#c8ccd8'); } R(X(cx), 10, 1, 1, '#f4cf62'); };
    const px = Math.cos(a) * 2.6, py = Math.sin(a) * 2.6; li(0, 3 - bob, 1 - px * .6, 7 - py * .4, '#2a2438', 2); li(1 - px * .6, 7 - py * .4, -px, 10 - py, '#2a2438', 2);
    roue(-8); roue(8); li(-8, 10, 0, 10, c[0]); li(-8, 10, -3, 4, c[1]); li(-3, 4, 0, 10, c[1], 2); li(-3, 5, 6, 4, c[1], 2); li(0, 10, 6, 4, c[1], 2); li(8, 10, 6, 1, c[2]); li(6, 1, 4, 0, INK, 2); li(-5, 3, -2, 3, INK, 2); R(X(9) - (s < 0 ? 3 : 0), 1, 4, 4, '#8a5f41'); R(X(8), 2, 1, 2, '#fff0bc');
    corps(-s * 2, -2 - bob, 25); li(-1, 4 - bob, 1 + px * .6, 7 + py * .4, '#4a4268', 2); li(1 + px * .6, 7 + py * .4, px, 10 + py, '#4a4268', 2); R(X(px) - 1, 11 + py, 3, 1, INK);
  } else {
    const dos = d === 'up', roue = Y => { R(6, Y, 4, 10, INK); R(7, Y + 1, 2, 8, '#6a6478'); const k = ((a * 3 | 0) % 3 + 3) % 3; for (let i = k; i < 8; i += 3) R(7, Y + 1 + i, 2, 1, '#c8ccd8'); };
    if (dos) { corps(0, -3 - bob, 24); roue(5); R(5, 4, 6, 2, c[1]); R(4, 3, 8, 2, INK); const p = Math.sin(a) * 2; R(3, 7 + p, 2, 3, '#4a4268'); R(11, 7 - p, 2, 3, '#4a4268'); R(2, 10 + p, 3, 1, INK); R(11, 10 - p, 3, 1, INK); }
    else { corps(0, -3 - bob, 24); roue(6); R(7, 2, 2, 5, c[1]); R(1, 2, 14, 2, INK); R(2, 2, 12, 1, c[2]); R(5, 3, 6, 4, '#8a5f41'); R(7, 4, 2, 2, '#fff0bc'); const p = Math.sin(a) * 2; R(3, 8 + p, 2, 3, '#4a4268'); R(11, 8 - p, 2, 3, '#4a4268'); R(2, 11 + p, 3, 1, INK); R(11, 11 - p, 3, 1, INK); }
  }
}
vSprite('v_etabli', 48, 28, R => { R(0, 10, 48, 18, INK); R(1, 11, 46, 5, '#b07a48'); R(1, 16, 46, 11, '#6b4630'); R(4, 18, 12, 7, '#4a2f1e'); R(32, 18, 12, 7, '#4a2f1e'); R(6, 4, 8, 7, INK); R(7, 5, 6, 5, '#c8ccd8'); R(20, 7, 12, 4, '#d8453a'); R(36, 5, 2, 6, '#c9a45c'); });
vSprite('v_velo', 32, 20, R => { for (const x of [2, 20]) { R(x, 9, 10, 10, INK); R(x + 2, 11, 6, 6, '#8a7a7c'); R(x + 4, 13, 2, 2, '#f4cf62'); } R(8, 12, 12, 2, '#d8453a'); R(10, 5, 2, 8, '#d8453a'); R(12, 6, 10, 2, '#d8453a'); R(22, 2, 2, 12, '#f48a78'); R(8, 3, 6, 2, INK); R(19, 1, 6, 2, INK); });
VI('vi_velo', 'valombre', 'Cycles Rosalie', 14, 11, 'miel', [['v_etabli', 1, 2], ['weapon_rack', 5, 1], ['v_velo', 8, 3], ['v_velo', 10, 5], ['v_velo', 10, 3], ['barrel', 12, 7], ['crate', 1, 7], ['crate', 1, 8], ['comptoir', 3, 6, [4, 'v_cadres']], ['candle_stand', 12, 1]], { gens: [['Mécano Rosalie', 'miner~10', 4, 5, 'down', () => vRosalie()]] });
const VPIECES = [[99, 30, 'La roue arrière'], [17, 80, 'Le guidon'], [84, 14, 'La chaîne']];
async function vRosalie() {
  const v = vs(), q = v.velo, S = t => say('Mécano Rosalie : ' + t);
  if (!q) { await S("Tu regardes le rouge ? C'est une commande, on ne me l'a jamais payée. Je te le donnerais bien, mais il lui manque la roue, le guidon et la chaîne."); await S("Des gamins me les ont prises pour faire un char, au carnaval. Ils les ont laissées quelque part en ville. Retrouve-les, je monte le tout, et il est à toi."); if (await menu([{ label: "J'y vais", value: 1, cls: 'gold center' }, { label: 'Plus tard', value: 0, cls: 'center' }], { cols: 2, title: 'Le vélo rouge' })) { v.velo = { e: 1, p: [] }; sfx('ding.wav', .35); } return; }
  if (q.e === 1 && q.p.length < 3) return S(`${q.p.length} sur 3. ${VPIECES.filter((_, i) => !q.p.includes(i)).map(x => x[2].toLowerCase()).join(', ').replace(/^./, c => c.toUpperCase())}. Regarde du côté du canal, des ruelles du sud-ouest, et au nord des archives.`);
  if (q.e === 1) { await S('Donne-moi la roue. Tiens ça. Non, l\'autre bout. Voilà. Tu as de la graisse sur le nez, maintenant tu es mécanicien.'); sfx('kick.ogg', .3); await sleep(300); sfx('kick.ogg', .3); await S("Il roule ! Tu peux le prendre en ville, sur les routes et au village. Pas dans la Tour. J'ai un client qui a essayé, je lui ai rendu son vélo en deux fois."); q.e = 2; VELO.on = 1; if (!v.cos.includes('b1')) v.cos.push('b1'); sfx('tresor.ogg', .35); await say(`Tu as un vélo. ${keyName(SET.binds.w_velo)} pour monter dessus, ${keyName(SET.binds.w_sonne)} pour la sonnette.`); veloBouton(); return; }
  await S(pick(['Il grince ? C\'est la selle. Parle plus fort en roulant, on ne l\'entend plus.', 'Passe me voir pour regonfler les pneus. C\'est gratuit, et j\'ai du café.'])); return BUILD_ACT.v_cadres();
}
const _vObjetsB = vObjets; vObjets = function () { const l = _vObjetsB(), q = save.v?.velo; if (save.map === 'v_valombre' && q?.e === 1) { const m = map(); VPIECES.forEach((o, i) => { if (q.p.includes(i)) return; if (!o[3]) { [o[0], o[1]] = vPres(m, o[0], o[1]); o[3] = 1; } l.push({ x: o[0], y: o[1], or: 1, pris: async () => { q.p.push(i); sfx('ding.wav', .4); await say(`${o[2]}. ${q.p.length === 3 ? 'Rosalie va être contente.' : `${q.p.length} sur 3.`}`, 1100); } }); }); } return l; };
const veloCarnet = row => { const q = save.v?.velo; return q?.e === 1 ? row('lamp', 'Le vélo rouge', q.p.length < 3 ? `Pièces retrouvées à Valombre : ${q.p.length} sur 3` : 'Retourne voir Rosalie.') : ''; };
ICO.velo = ['............', '..ii....iii.', '...i......i.', '...rrrrrrri.', '...rr...r.i.', '.iiirr.riii.', 'i..ir.rr.i.i', 'i.oi..r.io.i', 'i..i....i..i', '.ii......ii.'];
function veloBouton() { if (veloA() && !SIDE.some(s => s[0] === 'velo')) { SIDE.splice(SIDE.length - 1, 0, ['velo', 'Vélo']); renderSide(); } }

// ---------- l'Écho de tête se promène avec toi, hors de la Tour
// il suit les pas du joueur, case après case : il garde sa route à pied comme à vélo, et ne disparaît que s'il est sous ses pieds
const COMP = { x: 0, y: 0, fx: 0, fy: 0, t: 2, face: 'left', nolabel: true, q: [] }, COMPOU = /^(bourg|route\d*|tour|halte|nuit|maison|maison2)$/;
const compIci = () => !INTRO.on && !P.hide && save?.team?.length && (save.map === vId(map()?.city) || COMPOU.test(save.map));
function compTick() {
  const C = COMP, X = P.moving ? P.tx : P.x, Y = P.moving ? P.ty : P.y, pos = (x, y) => { C.x = C.fx = x; C.y = C.fy = y; };
  if (C.map !== save.map || Math.abs(C.x - X) + Math.abs(C.y - Y) > 7) { C.map = save.map; C.q = []; C.lx = X; C.ly = Y; C.t = 2; const o = ['left', 'right', OPP[P.dir], 'up', 'down'].map(d => [X + DIRS[d][0], Y + DIRS[d][1]]).find(([a, b]) => walkable(a, b) && !npcAt(a, b)) || [X, Y]; pos(...o); return; }
  if (X !== C.lx || Y !== C.ly) { C.q.push([C.lx, C.ly]); C.lx = X; C.ly = Y; }
  if (!C.q.length) { if (C.t < 1) C.t = Math.min(1, C.t + .085); else if (C.t < 1.25) C.t += .085; return; }
  let v = .055 + .036 * C.q.length * C.q.length; if (C.t >= 1) C.t = 0; C.t = (C.t + .07) % 1;
  while (v > 0 && C.q.length) { const [a, b] = C.q[0], dx = a - C.x, dy = b - C.y, d = Math.abs(dx) + Math.abs(dy); if (dx) C.face = dx > 0 ? 'right' : 'left'; if (d <= v) { pos(a, b); C.q.shift(); v -= d; } else { const k = v / d; pos(C.x + dx * k, C.y + dy * k); v = 0; } }
}
const compEnts = l => { const m = compIci() && lead(); if (!m || COMP.map !== save.map) return; const k = P.prog / 16, px = P.x + (P.tx - P.x) * k, py = P.y + (P.ty - P.y) * k; if (Math.hypot(COMP.x - px, COMP.y - py) < .3) return; COMP.sp = m.id; COMP.img = m.cos ? cosMon(m.id, m.cos) : null; l.push({ y: COMP.y * 16 - 1, mob: COMP }); };
const _storyTickK = storyTick; storyTick = () => { _storyTickK(); if (mode === 'world' && compIci()) compTick(); if (tick % 60 === 0) veloBouton(); };

// ---------- la maison : papier, bois, lucioles, le bureau et le carnet du père, la réserve vivante
vSprite('m_bureau', 32, 32, R => { R(0, 14, 32, 18, INK); R(1, 15, 30, 6, '#a0703f'); R(1, 15, 30, 1, '#c9975c'); R(2, 21, 8, 10, '#6b4630'); R(22, 21, 8, 10, '#6b4630'); R(4, 24, 4, 1, '#c9a45c'); R(24, 24, 4, 1, '#c9a45c'); R(7, 13, 13, 8, INK); R(8, 14, 5, 6, '#efe4c8'); R(14, 14, 5, 6, '#e0d2ae'); R(9, 16, 3, 1, '#6b5a48'); R(9, 18, 3, 1, '#6b5a48'); R(15, 16, 3, 1, '#6b5a48'); R(17, 12, 1, 5, '#d8452f'); R(23, 6, 7, 11, INK); R(24, 8, 5, 7, '#ffc66e'); R(25, 9, 3, 4, '#fff0bc'); R(24, 4, 5, 3, '#4a4656'); });
vSprite('m_porte', 16, 32, R => { R(0, 4, 16, 28, INK); R(1, 5, 14, 26, '#7a5234'); R(4, 5, 1, 26, '#5a3a24'); R(8, 5, 1, 26, '#5a3a24'); R(12, 5, 1, 26, '#5a3a24'); R(1, 10, 14, 2, '#4a4656'); R(1, 24, 14, 2, '#4a4656'); R(12, 18, 2, 3, '#c9a45c'); R(4, 6, 8, 3, '#efe4c8'); });
vSprite('m_paillasson', 32, 14, R => { R(0, 0, 32, 14, '#5f4630'); for (let i = 0; i < 32; i += 2) R(i, 1 + i % 4 / 2, 1, 12, '#8a6a48'); R(8, 4, 16, 6, '#5f4630'); R(10, 6, 2, 2, '#7fe7d2'); R(15, 5, 2, 2, '#7fe7d2'); R(20, 7, 2, 2, '#7fe7d2'); });
{ const m = MAPS.maison; Object.assign(m, { style: 'papa', music: 'maison', ton: '#d4bca4', lum: [[6, 2, 4.6], [10, 8, 2.8, '255,200,120']] }); m.objs.push({ k: 'm_bureau', x: 9, y: 7, act: 'v_carnet' }, { k: 'm_porte', x: 10, y: 0, act: 'v_reserve' }); prepMap(m); for (const o of m.objs) if (o.deco) for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) m.block.delete((o.x + x) + ',' + (o.y + y));
  m.ents = (l, T) => { if (save.map !== 'maison') return; const D = (k, x, y, z) => l.push({ y: z, fn: () => { const s = OBJ[k]; g.drawImage(IMG['tiles/' + k], 0, 0, s[3], s[4], Math.round(x * Z - cam.x), Math.round(y * Z - cam.y), s[3] * Z, s[4] * Z); } }); 
    const f = save.home?.fleur; if (f) l.push({ y: 160, fn: () => { const q = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect((146 + x) * Z - cam.x, (122 + y) * Z - cam.y, w * Z, h * Z); }; q(0, 3, 4, 5, INK); q(1, 4, 2, 3, '#7ab8c0'); q(1, 0, 1, 4, '#4a8c58'); q(0, -2, 3, 3, f === 2 ? '#fff6ee' : '#f4cf62'); q(1, -1, 1, 1, '#e8a030'); } }); mLucioles(l, m, 6); vLueurs(l); };
}
function mLucioles(l, m, n) { for (let i = 0; i < n; i++) l.push({ y: 9e6, fn: () => { const X = (m.w / 2 + Math.sin(tick / (190 + i * 31) + i * 2) * (m.w / 2 - 2)) * 16 * Z - cam.x, Y = (m.h / 2 + 1 + Math.cos(tick / (150 + i * 23) + i * 3) * (m.h / 2 - 2.5)) * 16 * Z - cam.y, k = (Math.sin(tick / 22 + i * 1.7) + 1) / 2; g.globalAlpha = k * .45; g.drawImage(glowC('190,255,160'), X - 8 * Z, Y - 8 * Z, 16 * Z, 16 * Z); g.globalAlpha = .4 + k * .6; g.fillStyle = '#f0ffc8'; g.fillRect(Math.round(X), Math.round(Y), Z, Z); g.globalAlpha = 1; } }); }
const MPAPIER = [['papa', 'Papier du carnet', ''], ['miel', 'Bois de miel', 'valombre'], ['mer', 'Bleu du port', 'ondee'], ['bolet', 'Terre de bolet', 'sylve'], ['givre', 'Givre', 'azur'], ['fete', 'Velours de fête', 'feste']];
const mDecor = () => { const s = save?.home?.papier; const st = MPAPIER.some(p => p[0] === s) ? s : 'papa'; for (const id of ['maison', 'maison2']) if (MAPS[id] && MAPS[id].style !== st) { MAPS[id].style = st; MAPS[id].gc = null; } };
BUILD_ACT.v_carnet = async () => {
  const v = vs(), c = await menu([{ label: 'Lire le carnet du père', value: 1, cls: 'gold center' }, { label: 'Changer les murs et le sol', value: 2, cls: 'center' }, { label: 'Regarder la lanterne', value: 3, cls: 'center' }], { cols: 1, cancel: true, title: 'Le bureau' });
  if (c === 1) { await say(pick(["« Premier étage. J'ai crié parce que mon ombre avait bougé. Braise m'a regardé comme si elle ne me connaissait pas. »", "« Acheter : huile, lacets, sel. Réparer la lanterne du petit. Ne pas oublier le toit d'Honorine, cette fois. »", "« Il a compté jusqu'à trente ce soir. J'ai sauté la douzième luciole, il l'a vu tout de suite. On recommence demain. »", "« Ysolde ne me parle plus depuis midi. Elle a raison, mais si je le lui dis, il faudra que je reste. »"])); for (const n of v.n) await say(VMOTS[n]); if (v.n.length < 5) await say(`Il reste ${5 - v.n.length} page${v.n.length < 4 ? 's' : ''} arrachée${v.n.length < 4 ? 's' : ''}, au moins.`); }
  if (c === 2) { const i = await menu(MPAPIER.map(([k, n, q]) => ({ html: `<span>${n}<small>${(save.home?.papier || 'papa') === k ? 'En place' : !q || vOuv(q) ? 'Disponible' : `Se trouve à ${VILLES[q].nom}`}</small></span>`, value: k, disabled: !!q && !vOuv(q) })), { cols: 2, cancel: true, title: 'Murs et sol' }); if (i) { (save.home ||= {}).papier = i; sfx('ok.ogg', .35); await fade(mDecor); } }
  if (c === 3) await say(inDeuil() ? "Tu l'allumes quand même." : "Il te l'a donnée une semaine avant de partir. L'anse est tordue, et Ysolde remet de l'huile dedans tous les dimanches.");
};
MAPS.maison2 = (() => { const W = 22, H = 14; return { name: 'La réserve', bg: 'grass', inside: true, style: 'papa', music: 'maison', ton: '#d0c0ac', rows: Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || x === W - 1 || y <= 1 || y === H - 1) && !(y === H - 1 && (x === 10 || x === 11)) ? 'T' : '.').join('')),
  objs: [{ k: 'd_hay_bale', x: 1, y: 2 }, { k: 'd_hay_bale', x: 2, y: 2 }, { k: 'd_hay_bale', x: 1, y: 3 }, { k: 'd_barrel', x: 20, y: 2 }, { k: 'd_sack', x: 19, y: 2 }, { k: 'd_bush_berries', x: 1, y: 11 }, { k: 'd_bush_flowers', x: 20, y: 11 }, { k: 'd_candle_stand', x: 4, y: 1 }, { k: 'd_candle_stand', x: 17, y: 1 }, { k: 'd_plant_pot', x: 1, y: 8 }, { k: 'd_plant_pot', x: 20, y: 7 },
    ...[[9, 6, 'tl'], [10, 6, 'tc'], [11, 6, 'tc'], [12, 6, 'tr'], [9, 7, 'cl'], [10, 7, 'cc'], [11, 7, 'cc'], [12, 7, 'cr'], [9, 8, 'bl'], [10, 8, 'bc'], [11, 8, 'bc'], [12, 8, 'br']].map(([x, y, k]) => ({ k: 'd_rugb_' + k, x, y, deco: 1 }))],
  warp: (x, y) => y === H - 1 ? ['maison', 10, 2, 'down'] : null, signs: {}, lum: [[4.5, 2.4, 2.8], [17.5, 2.4, 2.8], [11, 7, 5, '180,240,200']], mons: [] }; })();
{ const m = MAPS.maison2; prepMap(m); for (const o of m.objs) if (o.deco) m.block.delete(o.x + ',' + o.y);
  m.ents = (l, T) => { if (save.map !== 'maison2') return; for (const o of m.mons) l.push({ y: mobPos(o)[1], mob: o }); mTrophees(l); mLucioles(l, m, 12); vLueurs(l); }; }
function mPeuple() { const m = MAPS.maison2, r = rng(allMons().length * 7 + 3), eq = save.team, rs = (save.box || []).slice(0, 34); m.mons = [...rs, ...eq.slice(1)].map((mon, i) => { let x = 2, y = 4; for (let k = 0; k < 60; k++) { x = 2 + r() * 18 | 0; y = 3 + r() * 9 | 0; if (!m.block.has(x + ',' + y) && !(Math.abs(x - 10.5) < 2 && y > 10) && !m.mons2?.has(x + ',' + y)) break; } (m.mons2 ||= new Set()).add(x + ',' + y); loadMon(mon.id); return { sp: mon.id, mon, x, y, hx: x, hy: y, fx: x, fy: y, t: 1, face: r() < .5 ? 'left' : 'right', nolabel: true, libre: 1 }; }); m.mons2 = null; }
// au mur : un fanal par palier passé, un cadre par ville, et les souvenirs donnés par les gens
function mTrophees(l) { const n = Math.min(10, Math.floor((save.best || 0) / 10)); l.push({ y: 20, fn: () => { const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * Z - cam.x), Math.round(y * Z - cam.y), w * Z, h * Z); };
  R(92, 20, 168, 3, INK); R(92, 20, 168, 2, '#8a5f41'); for (let i = 0; i < 10; i++) { const x = 96 + i * 16; if (i < n) { R(x, 7, 10, 13, INK); R(x + 1, 9, 8, 9, WORLDS[i]?.col || ['#86c48c', '#b4ecff', '#f4cf62', '#a99ae0', '#7fcbd8', '#f08a94', '#c9a45c', '#ff9a90', '#9ff0c8', '#fff0bc'][i]); R(x + 3, 11, 4, 5, '#fffaf0'); R(x + 3, 5, 4, 3, '#c9a45c'); } else { R(x + 2, 17, 6, 3, '#00000055'); } }
  Object.keys(VILLES).forEach((k, i) => { const x = 22 + i * 8; if (i > 4) return; R(x + (i > 2 ? 250 : 0), 6, 7, 10, INK); const o = vOuv(k); R(x + (i > 2 ? 250 : 0) + 1, 7, 5, 8, o ? VILLES[k].toits[0][1] : '#b09c72'); if (o) R(x + (i > 2 ? 250 : 0) + 2, 9, 3, 3, VILLES[k].toits[1][2]); }); } }); }
BUILD_ACT.v_reserve = async () => { sfx('ok.ogg', .35); mPeuple(); await fade(() => place('maison2', 10, 12, 'up')); if (!vs().vu.res) { vs().vu.res = 1; await say("Ils lèvent tous la tête en même temps."); } };
const _placeM = place; place = function (id, ...a) { mDecor(); const r = _placeM(id, ...a); if (id === 'maison2') { if (!MAPS.maison2.mons.length) mPeuple(); } return r; };
const _dunAtM = dunAt; dunAt = (x, y) => _dunAtM(x, y) || (save?.map === 'maison2' ? MAPS.maison2.mons.find(o => o.x === x && o.y === y) : null) || null;
const _storyTickM = storyTick; storyTick = () => { _storyTickM(); if (save?.map !== 'maison2') return; const m = MAPS.maison2; for (const o of m.mons) { if (o.t < 1.25) { o.t += .05; continue; } if ((tick + o.hx * 37 + o.hy * 19) % 140 || Math.random() > .55 || lock) continue; const [dx, dy] = pick(Object.values(DIRS)), x = o.x + dx, y = o.y + dy; if (y < 2 || y > 11 || !walkable(x, y) || (x === P.x && y === P.y) || (x === P.tx && y === P.ty)) continue; o.fx = o.x; o.fy = o.y; o.x = x; o.y = y; o.t = 0; if (dx) o.face = dx > 0 ? 'right' : 'left'; } };
const _mobFightL = mobFight; mobFight = async function (o) {
  if (!o.libre) return _mobFightL(o); o.face = P.x > o.x ? 'right' : 'left'; emote({ x: o.x, y: o.y }, 'heart', 1500); sfx(pick(['cry1.ogg', 'cry2.ogg']), .22);
  if (!o.mon) return say(`${SP[o.sp].name} ${pick(['ferme les yeux.', 'te renifle la main, puis la manche, puis la poche.', 'fait un tour sur lui-même.', 'pousse un petit cri content.', 'accepte la caresse. Une seule.'])}`, 1300);
  const c = await menu([{ label: 'Caresser', value: 1, cls: 'gold center' }, { html: '<span>Se promener avec<small>Il passe en tête de l\'équipe</small></span>', value: 2, cls: 'center', disabled: !save.team.includes(o.mon) }, { label: 'Laisser', value: 0, cls: 'center' }], { cols: 1, cancel: true, title: `${nm(o.mon)}, N.${o.mon.lvl}` });
  if (c === 1) await say(`${nm(o.mon)} ${pick(['se cale contre ta jambe.', 'ferme les yeux.', 'fait semblant de dormir pour que ça dure.', 'te tend une patte.'])}`, 1300); if (c === 2) { const i = save.team.indexOf(o.mon); save.team.unshift(save.team.splice(i, 1)[0]); mPeuple(); updateHUD(true); await say(`${nm(lead())} passe devant.`, 900); }
};

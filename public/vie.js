// Échos d'Aubrume : réserve, bénédictions, capacités de palier, skins uniques des PNJ, café de Nocturne, arène en ligne, happenings.
// Chargé après fin.js. Tous les réglages sont dans VIE.
const VIE = {
  palier: { 10: [65, 75], 20: [75, 95], 30: [95, 100], 40: [105, 105], 50: [115, 120] },
  drinks: { vin: ['Vin rouge', 12, 'Tes joues rosissent. Le monde tangue un tout petit peu.'], biere: ['Bière', 10, 'Hic ! Une bulle te remonte dans le nez.'], jus: ['Jus de baies', 6, 'Ça pétille. Tes Échos te regardent avec envie.'], cafe: ['Café noir', 15, 'Noir, sans sucre. Tes Échos sont soignés.'], soupe: ['Soupe de courge', 8, 'Ça réchauffe jusqu\'aux orteils.'] },
  ambient: .18, arenaTitles: [[1, 'Duelliste'], [5, 'Gladiateur de Nocturne'], [15, "Champion de l'arène"]],
};
const vst = () => (save.story ||= {});
const hapDone = id => !!save.hap?.[id];
const hapSet = id => { (save.hap ||= {})[id] = 1; store(); };
const VSTY = document.createElement('style');
VSTY.textContent = `
#arena{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:inherit}
#arena.hidden{display:none}
#arena .ah{display:flex;gap:16px;align-items:center}
#arena .tim i{display:block;height:100%;transition:width .4s linear}
#arena .fld{display:flex;gap:60px;align-items:flex-end}
#arena .cd{text-align:center;transition:transform .15s}
#arena .cd img{width:128px;height:128px;image-rendering:pixelated}
#arena .cd.me img{transform:scaleX(-1)}
#arena .cd.lunge{transform:translateY(-14px)}#arena .cd.hit{animation:arh .35s}
@keyframes arh{0%,100%{filter:none;transform:none}30%{filter:brightness(3);transform:translateX(-8px)}60%{transform:translateX(8px)}}
#arena .cd.ko img{opacity:.25;filter:grayscale(1)}
#arena .hp{border:2px solid;margin:6px 0}#arena .hp i{display:block;height:100%;background:#4fbf8c;transition:width .5s}
#arena .bench{display:flex;gap:4px;justify-content:center}#arena .bench img{width:28px;height:28px;image-rendering:pixelated}#arena .bench .ko{opacity:.25}
#arena .log{min-height:44px;text-align:center}
#arena .act{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#arena .act button small{display:block}
#arena .sw{display:flex;gap:6px}
#arena .ft{display:flex;gap:8px;align-items:center}
#arena .chat{height:90px;overflow:auto;padding:4px 8px}
#cafebar.hidden{display:none}`;
document.head.append(VSTY);

// ---------- identifiant stable par onglet (reprise d'un combat d'arène après un rechargement)
try { net.id = sessionStorage.getItem('echos_netid') || net.id; sessionStorage.setItem('echos_netid', net.id); } catch {}

// ---------- état réseau : assis et boisson
netSend = function (force) {
  if (!net.on || !save?.team.length) return;
  const d = { id: net.id, name: save.name, map: netMap(), x: P.moving ? P.tx : P.x, y: P.moving ? P.ty : P.y, dir: P.dir, c: save.skin, b: mode === 'battle' || !!AV.m, l: lead()?.id, lv: lead()?.lvl, s: CAFE.sit ? 1 : 0, dr: CAFE.drink && Date.now() < CAFE.drinkEnd ? CAFE.drink : '', em: EMO.k, en: EMO.n, et: EMO.to, k: net.k || 0, tr: net.tr || [], ...cosNet(), ...window.coNet?.() };
  const s = JSON.stringify(d); if (s === net.last && !force && Date.now() - (net.lt || 0) < 3000) return; net.last = s; net.lt = Date.now();
  d.ts = Date.now(); fetch('/state', { method: 'POST', body: JSON.stringify(d) }).catch(() => {});
};

// ---------- skins uniques : chaque PNJ nommé a sa propre variante de couleurs
const SKINVAR = [[150, 1, 1], [-95, 1.1, .92], [205, .7, 1.05], [55, 1.25, .95], [-40, .85, .8], [100, .55, 1.12], [255, 1, 1], [30, 1.3, .85], [-150, .9, 1.08], [180, .4, .9], [75, 1, .75], [-60, 1.2, 1.1]];
function recolor(im, [dh, ks, kl]) {
  const c = mkCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2;
    if (mx === mn || l < .12) continue;
    const dd = mx - mn, s = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn);
    let h = mx === r ? (gg - b) / dd + (gg < b ? 6 : 0) : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h *= 60;
    if (h >= 5 && h <= 46 && s > .15 && (l > .5 && s < .86 || l > .64)) continue; // peau : on ne touche pas
    const H = ((h + dh) % 360 + 360) % 360 / 360, S = Math.min(Math.max(s, .62), s * ks), L = Math.min(1, l * kl);
    const q = L < .5 ? L * (1 + S) : L + S - L * S, pp = 2 * L - q, hue = t => { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < .5 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; };
    p[i] = hue(H + 1 / 3) * 255; p[i + 1] = hue(H) * 255; p[i + 2] = hue(H - 1 / 3) * 255;
  }
  x.putImageData(d, 0, 0); return c;
}
const SKINMAP = {};
function skinAudit() {
  const used = {}, out = [];
  for (const list of Object.values(NPCS)) for (const n of list) {
    if (!n.name || n.skin?.includes('~') || /^Enfant|^Toi$/.test(n.name)) continue;
    if (SKINMAP[n.name]) { n.skin = SKINMAP[n.name]; continue; }
    const base = n.skin; used[base] = (used[base] || 0) + 1;
    SKINMAP[n.name] = used[base] === 1 ? base : `${base}~${(used[base] - 2) % SKINVAR.length}`;
    n.skin = SKINMAP[n.name]; FACES[n.name] = n.skin; out.push([n.name, n.skin]);
  }
  return out;
}
function skinBuild() {
  let miss = 0;
  for (const s of new Set(Object.values(SKINMAP))) {
    if (!s.includes('~')) continue; const [b, v] = s.split('~');
    for (const k of ['walk/', 'face/']) if (!IMG[k + s]) { const im = IMG[k + b]; if (im?.width) IMG[k + s] = recolor(im, SKINVAR[+v]); else miss++; }
  }
  return miss;
}

// ---------- réserve visible
function openReserve() {
  const b = openWin('Réserve', true, true), box = save.box || [];
  if (!box.length) { b.innerHTML = ''; mountScene(b, { kind: 'home', line: 'Ta réserve est vide. Quand ton équipe est pleine, les Échos que tu attrapes arrivent ici.' }); return; }
  b.innerHTML = `<p>${box.length} Écho${box.length > 1 ? 's' : ''} sur ${boxCap()} places. Clique sur un Écho pour l'échanger avec un membre de ton équipe.</p>
  <div class="resv">${box.map((m, i) => { const mx = stat(m, 'hp'), hp = Math.min(m.hp ?? mx, mx); return `<button class="rm" data-r="${i}"><img src="${icon(m.id)}" alt=""><span><span class="nmx"><span>${esc(nm(m))}</span><b>N.${m.lvl}</b></span>${tags(SP[m.id].types)}<i><em style="width:${hp / mx * 100}%;background:${hpCol(hp / mx)}"></em></i><small>PV ${hp}/${mx}. ${m.moves.map(k => MOVES[k][0]).join(', ')}</small></span></button>`; }).join('')}</div>`;
  b.querySelectorAll('[data-r]').forEach(x => x.onclick = async () => {
    if (mode !== 'world' || lock) return; const i = +x.dataset.r; closeWin();
    const j = await menu(save.team.map((m, k) => monOpt(m, k + 1)).concat(save.team.length < 6 ? [{ label: "Ajouter à l'équipe", value: 9 }] : [], { label: 'Annuler', value: 0, cls: 'center' }), { title: `Échanger ${nm(box[i])} avec` });
    if (!j) return openReserve();
    if (j === 9) save.team.push(box.splice(i, 1)[0]); else { const a = save.team[j - 1]; save.team[j - 1] = box[i]; box[i] = a; }
    sfx('menu.ogg', .3); store(); updateHUD(true); openReserve();
  });
}

// ---------- bénédictions visibles
function openBless() {
  const b = openWin('Bénédictions', true, true), run = save.run || {}, h = save.home || {}, st = vst();
  const perks = Object.keys(PERKS).filter(k => run[k]).map(k => `<div><i class="ci">${ico('star', { c: '#3fa596' })}</i><span>${PERKS[k][0]}${run[k] > 1 ? ` x${run[k]}` : ''}<small>${PERKS[k][1]}${k === 'xp' ? ` (+${25 * run[k]} %)` : ''}. Jusqu'à ta sortie de la tour.</small></span></div>`).join('');
  const bon = allMons().filter(m => m.bon && Object.values(m.bon).some(v => v)).map(m => `<div><i class="ci"><img src="${icon(m.id)}" alt=""></i><span>${esc(nm(m))}<small>${Object.entries(m.bon).filter(([, v]) => v).map(([k, v]) => `+${v} ${STATN[k] || k.toUpperCase()}`).join(', ')}</small></span></div>`).join('');
  const home = [h.lit && 'Lit douillet : +5 PM pour tous tes Échos', h.garde && 'Garde-manger : 3 Potions et 2 Éthers au début de chaque ascension', save.nextPerk && `Prochaine ascension : ${PERKS[save.nextPerk]?.[0]}`].filter(Boolean).map(t => { const [n, d] = t.split(' : '); return `<div><i class="ci">${ico('box')}</i><span>${n}<small>${d}</small></span></div>`; }).join('');
  const pal = Object.keys(VIE.palier).filter(n => gParch(n) > 0);
  const titres = [...new Set([...(save.titres || []), st.titre].filter(Boolean))];
  b.innerHTML = `<div class="bless"><h3>Pour cette ascension</h3>${perks ? `<div class="tarots">${perks}</div>` : '<p>Aucune pour l\'instant. Les autels, les runes et les coffres en donnent.</p>'}
  <h3>Bonus de stats permanents</h3>${bon ? `<div class="tarots">${bon}</div>` : '<p>Aucun. Fruits, cristaux, baies et entraînement en donnent.</p>'}
  ${home ? `<h3>Ta maison</h3><div class="tarots">${home}</div>` : ''}
  <h3>Capacités de palier</h3><p>${pal.length ? `Parchemins : ${pal.map(n => `palier ${n}, ${gParch(n)}`).join(' ; ')}.` : "Elles se gagnent à la guilde de Valombre, auprès de Maître Oriane. Celles déjà apprises restent."}</p>${pal.length ? '<div class="bt"><button data-pal>Apprendre une capacité de palier</button></div>' : ''}
  ${titres.length ? `<h3>Titres</h3><div class="bt">${titres.map(t => `<button data-t="${esc(t)}" class="${t === st.titre ? 'on' : ''}">${esc(t)}${t === st.titre ? ', porté' : ''}</button>`).join('')}</div>` : ''}</div>`;
  b.querySelector('[data-pal]')?.addEventListener('click', () => { if (mode !== 'world' || lock) return; closeWin(); script(() => palierMenu(+pal[pal.length - 1], true)); });
  b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { st.titre = x.dataset.t; store(); updateHUD(true); openBless(); });
}
SIDE.splice(3, 0, ['box', 'Réserve'], ['bless', 'Bénédictions']);
ICONS.box ||= ICONS.team; ICONS.bless ||= ICONS.star;
SET.binds.w_box ??= ''; SET.binds.w_bless ??= '';
const _openInfoV = openInfo;
openInfo = w => w === 'box' ? openReserve() : w === 'bless' ? openBless() : _openInfoV(w);
renderSide();

// ---------- capacités de palier (après les gardiens 10 à 50)
function palierMoves(m, n) {
  const [lo, hi] = VIE.palier[n], ty = [...SP[m.id].types, 'normal'];
  return Object.keys(MOVES).filter(k => { const v = MOVES[k]; return ty.includes(v[1]) && v[2] >= lo && v[2] <= hi && !m.moves.includes(k) && !v[4] && k !== 'lutte' && (n >= 40 || !/^[ep]_/.test(k)) && (n < 40 || k.startsWith(n === 40 ? 'e_' : 'p_')); })
    .sort((a, b) => { const r = k => { const i = SP[m.id].types.indexOf(MOVES[k][1]); return i < 0 ? 9 : i; }; return r(a) - r(b) || MOVES[b][2] - MOVES[a][2]; }).slice(0, 3);
}
const mvTxt = k => { const v = MOVES[k]; return `${v[0]}, ${TYPES[v[1]][0]}, puissance ${v[2] || '-'}, précision ${v[3]}, ${mpCost(k)} PM${v[4] ? ', effet' : ''}`; };
async function palierMenu(n, again) {
  let all = Object.keys(VIE.palier).map(Number).filter(x => x <= n); // un Parchemin de guilde par capacité apprise
  while (true) {
    all = all.filter(x => gParch(x) > 0); if (!all.length) { await say("Tu n'as plus de Parchemin de capacité.", 1000); break; }
    const list = allMons().filter(m => all.some(x => palierMoves(m, x).length && !(m.pal || {})[x]));
    if (!list.length) { await say(again ? 'Tes Échos connaissent déjà toutes les capacités de palier débloquées.' : 'Aucun de tes Échos ne peut apprendre de nouvelle capacité pour ce palier.'); break; }
    const i = await menu(list.map((m, i) => monOpt(m, i + 1)).concat({ label: 'Terminé', value: 0, cls: 'center' }), { title: `Capacités de palier, étage ${n}` });
    if (!i) break;
    const m = list[i - 1], x = all.filter(x => palierMoves(m, x).length && !(m.pal || {})[x]).pop(), cand = palierMoves(m, x);
    const k = await menu(cand.map(c => ({ html: `<span style="border-left:6px solid ${TYPES[MOVES[c][1]][1]};padding-left:6px">${MOVES[c][0]}<small>${mvTxt(c)}</small></span>`, value: c })).concat({ label: 'Retour', value: 0, cls: 'center' }), { cols: 1, title: `${nm(m)} : nouvelles capacités (palier ${x})` });
    if (!k) continue;
    if (m.moves.length < 4) { m.moves.push(k); }
    else {
      const o = await menu(m.moves.map(o => ({ html: `<span>Remplacer ${MOVES[o][0]}<small>Avant : ${mvTxt(o)}<br>Après : ${mvTxt(k)}</small></span>`, value: o })).concat({ label: 'Garder mes attaques', value: 0, cls: 'center' }), { cols: 1, title: `${nm(m)} apprend ${MOVES[k][0]}` });
      if (!o) continue;
      m.moves[m.moves.indexOf(o)] = k;
    }
    (m.pal ||= {})[x] = 1; save.v.g.par[x]--; sfx('niveau.ogg', .4); store();
    await say(`${nm(m)} apprend ${MOVES[k][0]} !`, 900);
  }
  (save.tiers ||= {})[n] = 1; store();
}

// ---------- café de la Lune : grand intérieur social
IMG['tiles/deco'] = DECO_IMG;
for (const [k, v] of Object.entries(DECO)) OBJ['d_' + k] = ['deco', v[0], v[1], v[2], v[3]];
const CAFE = { sit: 0, drink: '', drinkEnd: 0, vol: +(localStorage.getItem('echos_cafevol') ?? .6), mute: localStorage.getItem('echos_cafemute') === '1', ctx: null, gain: null, t: 0 };
MAPS.cafe = (() => {
  const W = 28, H = 17, r = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || x === W - 1 || y <= 1 || y === H - 1 ? 'T' : '.'));
  r[H - 1][13] = r[H - 1][14] = '.';
  const objs = [{ k: 'd_counter_l', x: 3, y: 4 }, ...[4, 5, 6, 7, 8, 9].map(x => ({ k: 'd_counter_c', x, y: 4, act: 'bar' })), { k: 'd_counter_r', x: 10, y: 4 },
    { k: 'd_wine_rack', x: 4, y: 1 }, { k: 'd_wine_rack', x: 8, y: 1 }, { k: 'd_barrel', x: 1, y: 3 }, { k: 'd_barrel', x: 1, y: 4 }, { k: 'd_mug', x: 6, y: 4, deco: 1 }, { k: 'd_mug', x: 9, y: 4, deco: 1 },
    { k: 'd_fireplace', x: 21, y: 1 }, { k: 'd_cat_sleeping', x: 22, y: 3, deco: 1 }, { k: 'd_painting', x: 14, y: 1, deco: 1 }, { k: 'd_painting', x: 17, y: 1, deco: 1 }, { k: 'd_banner', x: 12, y: 1, deco: 1 }, { k: 'd_notice_board', x: 25, y: 1 },
    { k: 'd_plant_pot', x: 1, y: 14 }, { k: 'd_plant_pot', x: 26, y: 14 }, { k: 'd_plant_pot', x: 12, y: 14 }, { k: 'd_plant_pot', x: 15, y: 14 }, { k: 'd_candle_stand', x: 1, y: 8 }, { k: 'd_candle_stand', x: 26, y: 8 },
    { k: 'd_rugr_tl', x: 23, y: 5, deco: 1 }, { k: 'd_rugr_tr', x: 25, y: 5, deco: 1 }, { k: 'd_rugr_bl', x: 23, y: 6, deco: 1 }, { k: 'd_rugr_br', x: 25, y: 6, deco: 1 }, { k: 'd_rugr_tc', x: 24, y: 5, deco: 1 }, { k: 'd_rugr_bc', x: 24, y: 6, deco: 1 }];
  const seats = [];
  for (const [tx, ty] of [[5, 8], [10, 8], [15, 8], [20, 8], [5, 12], [10, 12], [15, 12], [20, 12]]) {
    objs.push({ k: 'd_table_round', x: tx, y: ty, table: 1 }, { k: 'd_chair_right', x: tx - 1, y: ty, deco: 1 }, { k: 'd_chair_left', x: tx + 1, y: ty, deco: 1 });
    if ((tx + ty) % 3 === 0) objs.push({ k: 'd_food_plate', x: tx, y: ty, deco: 2 });
    seats.push([tx - 1, ty, 'right', tx, ty], [tx + 1, ty, 'left', tx, ty]);
  }
  objs.push({ k: 'd_table_long', x: 23, y: 10, table: 1 }, { k: 'd_chair_down', x: 23, y: 9, deco: 1 }, { k: 'd_chair_down', x: 24, y: 9, deco: 1 }, { k: 'd_stool', x: 23, y: 11, deco: 1 }, { k: 'd_stool', x: 24, y: 11, deco: 1 });
  seats.push([23, 9, 'down', 23, 10], [24, 9, 'down', 24, 10], [23, 11, 'up', 23, 10], [24, 11, 'up', 24, 10]);
  for (const x of [4, 5, 6, 7, 8, 9]) { objs.push({ k: 'd_stool', x, y: 5, deco: 1 }); seats.push([x, 5, 'up', x, 4, 'bar']); }
  return { name: 'Café de la Lune', bg: 'night_forest', inside: true, rows: r.map(x => x.join('')), objs, seats, warp: (x, y) => y === H - 1 ? ['nuit', 6, 7, 'down'] : null, signs: {} };
})();
prepMap(MAPS.cafe);
for (let y = 2; y <= 3; y++) for (let x = 1; x <= 11; x++) MAPS.cafe.block.add(x + ',' + y); // derrière le bar : la place d'Ozan
// on parle au barman depuis un tabouret, en face de lui, pas en passant derrière le comptoir
function clickRedirect(tx, ty) {
  if (save.map !== 'cafe' || !((ty >= 2 && ty <= 4 && tx >= 3 && tx <= 10))) return null;
  const busy = (x, y) => NPCS.cafe.some(n => n.x === x && n.y === y) || Object.values(net.others).some(o => o.map === 'cafe' && Math.round(o.px / 16) === x && Math.round(o.py / 16) === y);
  const st = MAPS.cafe.seats.filter(q => q[5] === 'bar' && ((q[0] === P.x && q[1] === P.y) || !busy(q[0], q[1]))).sort((a, b) => Math.abs(a[0] - 7) - Math.abs(b[0] - 7) + (Math.abs(a[0] - P.x) + Math.abs(a[1] - P.y) - Math.abs(b[0] - P.x) - Math.abs(b[1] - P.y)) * .3)[0];
  return st ? [st[0], st[1]] : null;
}
for (const o of MAPS.cafe.objs) if (o.deco) for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) MAPS.cafe.block.delete((o.x + x) + ',' + (o.y + y));
const CAFELINES = {
  'Serveuse Nina': ["Serveuse Nina : Attention, c'est chaud ! Non, pas toi. Le plateau.", "Serveuse Nina : La table du fond, c'est celle des grimpeurs qui reviennent. On ne leur pose pas de questions."],
  'Serveur Paulo': ["Serveur Paulo : Je fais trois cents pas par soir entre le bar et les tables. C'est mon ascension à moi.", "Serveur Paulo : Si tu renverses ton verre, c'est la maison qui offre. La première fois."],
  'Luthiste Anselme': ["Luthiste Anselme : Cette chanson, je l'ai écrite pour quelqu'un qui est monté. Elle ne l'a jamais entendue.", "Luthiste Anselme : Une pièce dans le chapeau et je joue la joyeuse. Sinon c'est la triste. Je rigole. Un peu."],
  'Chanteuse Rosa': ["Chanteuse Rosa : Je chante tous les soirs depuis que la brume est arrivée. Elle n'a jamais applaudi.", "Chanteuse Rosa : Assieds-toi, on commence le deuxième couplet."],
  'Grimpeuse Yva': ["Grimpeuse Yva : J'ai atteint le cinquantième, il y a longtemps. Il y avait des lucioles partout. Et puis plus rien.", "Grimpeuse Yva : Je ne remonte plus. Je regarde les jeunes partir, et je compte ceux qui reviennent.", "Grimpeuse Yva : Ton père ? Écharpe rouge, rire trop fort ? Il m'a payé un verre. Je lui dois toujours."],
  'Pêcheur Gaspard': ["Pêcheur Gaspard : Il y a un lac au trente-sixième. J'y ai pêché un poisson qui parlait. Enfin, je crois.", "Pêcheur Gaspard : Ma femme dit que j'invente. Ma femme n'est jamais montée."],
  'Joueur Théodore': ["Joueur Théodore : Une partie de cartes ? Je préviens, je triche. Mais mal.", "Joueur Théodore : J'ai perdu mon Écho aux cartes, une fois. Il est revenu tout seul le lendemain."],
  'Habituée Margot': ["Habituée Margot : Même table, même soupe, depuis onze ans. Ozan me la sert sans que je demande.", "Habituée Margot : Mon fils est monté. Il m'écrit des lettres qu'il glisse sous la porte de la tour. Enfin, j'aime le croire."],
};
NPCS.cafe = [
  { id: 'ozan_c', name: 'Barman Ozan', skin: 'monk', x: 7, y: 3, dir: 'down', talk: () => barman() },
  { id: 'nina', name: 'Serveuse Nina', skin: 'florist', x: 8, y: 10, dir: 'down', wander: true, lines: CAFELINES['Serveuse Nina'] },
  { id: 'paulo', name: 'Serveur Paulo', skin: 'postboy', x: 17, y: 10, dir: 'down', wander: true, lines: CAFELINES['Serveur Paulo'] },
  { id: 'anselme', name: 'Luthiste Anselme', skin: 'magician', x: 23, y: 6, dir: 'down', lines: CAFELINES['Luthiste Anselme'], music: 1 },
  { id: 'rosa', name: 'Chanteuse Rosa', skin: 'heroine', x: 25, y: 6, dir: 'down', lines: CAFELINES['Chanteuse Rosa'], music: 1 },
  { id: 'yva', name: 'Grimpeuse Yva', skin: 'adventurer', x: 9, y: 12, dir: 'left', lines: CAFELINES['Grimpeuse Yva'] },
  { id: 'gaspard', name: 'Pêcheur Gaspard', skin: 'fisher', x: 14, y: 8, dir: 'right', lines: CAFELINES['Pêcheur Gaspard'] },
  { id: 'theo', name: 'Joueur Théodore', skin: 'rogue', x: 21, y: 12, dir: 'left', lines: CAFELINES['Joueur Théodore'] },
  { id: 'margot', name: 'Habituée Margot', skin: 'monk', x: 19, y: 8, dir: 'right', lines: CAFELINES['Habituée Margot'] },
];
NPCS.nuit = NPCS.nuit.filter(n => n.id !== 'ozan');
async function barman() {
  await say(pick(['Barman Ozan : Qu\'est-ce que je te sers ? Ici, personne ne se bat. Même pas pour la dernière part de tarte.', "Barman Ozan : Bonsoir. Le café est chaud, la musique aussi.", "Barman Ozan : Assieds-toi où tu veux. Les chaises ne mordent pas, contrairement à l'étage 31."]));
  const c = await menu(Object.entries(VIE.drinks).map(([k, [n, p]]) => ({ html: `<span>${n}<small>${p} pièces</small></span>`, value: k, disabled: (save.coins || 0) < p }))
    .concat({ html: '<span>Chocolat chaud<small>30 pièces, un trèfle de brume pour ta prochaine ascension</small></span>', value: 'choco', disabled: (save.coins || 0) < 30 }, { label: 'Rien, merci', value: 0, cls: 'center' }), { title: `Café de la Lune, tu as ${save.coins || 0} pièces` });
  if (!c) return;
  if (c === 'choco') { save.coins -= 30; save.nextPerk = 'luck'; return say("Barman Ozan : Avec de la cannelle. Ça porte chance, c'est prouvé. Par moi."); }
  const [n, p, t] = VIE.drinks[c]; save.coins -= p; sfx('coinecho.wav', .3);
  if (c === 'cafe') healAll();
  await say(`Barman Ozan : ${n}, voilà.`, 700);
  CAFE.drink = c; CAFE.drinkEnd = Date.now() + 25000; CAFE.sips = 0; netSend(true);
  await say(t, 1200);
}
BUILD_ACT.bar = () => barman();
BUILD_ACT.cafe = async () => {
  await fade(() => place('cafe', 13, 15, 'up'));
  if (!CAFE.seen) {
    CAFE.seen = 1; cine(true); CS.cam = [13.5, 12];
    await pan(7, 4, 70); const o = NPCS.cafe[0]; emote(o, 'note', 1500);
    await caption('Café de la Lune', 2000);
    await say("Barman Ozan : Entre, entre ! Ferme bien, la brume aime le café autant que nous.");
    await pan(24, 7, 60); emote(NPCS.cafe[3], 'note', 1600); emote(NPCS.cafe[4], 'note', 1600); await sleep(1200);
    await pan(P.x, P.y, 50); CS.cam = null; cine(false);
  }
};
function cafeAudio(on) {
  if (!on) { if (CAFE.gain) CAFE.gain.gain.setTargetAtTime(0, CAFE.ctx.currentTime, .3); $('#cafebar')?.classList.add('hidden'); return; }
  let bar = $('#cafebar');
  if (!bar) {
    bar = Object.assign(document.createElement('div'), { id: 'cafebar' });
    bar.innerHTML = '<span>Ambiance</span><input type="range" min="0" max="1" step=".05"><button type="button" data-m></button>';
    document.body.append(bar);
    bar.querySelector('input').onchange = e => e.target.blur();
    bar.querySelector('input').oninput = e => { CAFE.vol = +e.target.value; localStorage.setItem('echos_cafevol', CAFE.vol); cafeAudio(true); };
    bar.querySelector('[data-m]').onclick = e => { e.target.blur(); CAFE.mute = !CAFE.mute; localStorage.setItem('echos_cafemute', CAFE.mute ? '1' : '0'); cafeAudio(true); };
  }
  bar.classList.remove('hidden'); bar.querySelector('input').value = CAFE.vol; bar.querySelector('[data-m]').textContent = CAFE.mute ? 'Son coupé' : 'Couper';
  try {
    if (!CAFE.ctx) lofiStart();
    CAFE.ctx.resume?.(); CAFE.gain.gain.setTargetAtTime(CAFE.mute || !AUD.on ? 0 : CAFE.vol * .9, CAFE.ctx.currentTime, .4);
  } catch {}
}
// ---------- ambiance lofi du café, tout en Web Audio : piano électrique, basse, batterie feutrée,
// craquements de vinyle, feu de cheminée et machine à café de temps en temps
function lofiStart() {
  const A = CAFE.ctx = new AudioContext(), sr = A.sampleRate;
  CAFE.gain = A.createGain(); CAFE.gain.gain.value = 0;
  const tape = A.createBiquadFilter(); tape.type = 'lowpass'; tape.frequency.value = 2400; tape.Q.value = .4;
  CAFE.bus = tape; tape.connect(CAFE.gain).connect(A.destination);
  const noise = (sec, fn) => { const b = A.createBuffer(1, sr * sec, sr), d = b.getChannelData(0); for (let i = 0, v = 0; i < d.length; i++) d[i] = v = fn(i, v); return b; };
  CAFE.white = noise(1, () => Math.random() * 2 - 1);
  const loop = (buf, ...nodes) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; nodes.reduce((a, n) => a.connect(n), s).connect(CAFE.gain); s.start(); };
  // vinyle : souffle très bas et petits clics
  const vg = A.createGain(); vg.gain.value = .05; loop(noise(4, (i, v) => (Math.random() < .0004 ? (Math.random() - .5) * 6 : 0) + v * .2 + (Math.random() - .5) * .04), vg);
  // feu : grondement doux (bruit brun filtré)
  const fl = A.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 380; const fg = A.createGain(); fg.gain.value = .16;
  loop(noise(3, (i, v) => (v + (Math.random() * 2 - 1) * .02) * .996), fl, fg);
  CAFE.beat = 0; CAFE.next = A.currentTime + .2; CAFE.steam = A.currentTime + 12;
  clearInterval(CAFE.iv); CAFE.iv = setInterval(lofiTick, 90);
}
const LOFI = { bpm: 74, chords: [[50, 53, 57, 60, 64], [55, 59, 62, 65, 69], [48, 52, 55, 59, 62], [45, 49, 52, 55, 58]] };
function lofiNote(t, f, d, v, type = 'sine') {
  const A = CAFE.ctx, o = A.createOscillator(), o2 = A.createOscillator(), g = A.createGain();
  o.type = type; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.003; const g2 = A.createGain(); g2.gain.value = .18;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g); o2.connect(g2).connect(g); g.connect(CAFE.bus); o.start(t); o2.start(t); o.stop(t + d + .05); o2.stop(t + d + .05);
}
function lofiHit(t, kind) {
  const A = CAFE.ctx, g = A.createGain();
  if (kind === 'kick') { const o = A.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .18); g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(CAFE.bus); o.start(t); o.stop(t + .32); return; }
  const s = A.createBufferSource(), f = A.createBiquadFilter(); s.buffer = CAFE.white; s.playbackRate.value = .8 + Math.random() * .4;
  if (kind === 'snare') { f.type = 'bandpass'; f.frequency.value = 1600; f.Q.value = .8; g.gain.setValueAtTime(.14, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); }
  else if (kind === 'hat') { f.type = 'highpass'; f.frequency.value = 6500; g.gain.setValueAtTime(.035 + Math.random() * .02, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); }
  else if (kind === 'crack') { f.type = 'bandpass'; f.frequency.value = 1200 + Math.random() * 2500; f.Q.value = 2; g.gain.setValueAtTime(.06 + Math.random() * .12, t); g.gain.exponentialRampToValueAtTime(.001, t + .02 + Math.random() * .04); }
  else if (kind === 'steam') { f.type = 'highpass'; f.frequency.value = 2800; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .6); g.gain.setValueAtTime(.05, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 3.4); s.loop = true; }
  else if (kind === 'drip') { f.type = 'lowpass'; f.frequency.value = 500; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); }
  s.connect(f).connect(g).connect(kind === 'crack' || kind === 'steam' || kind === 'drip' ? CAFE.gain : CAFE.bus); s.start(t); s.stop(t + (kind === 'steam' ? 3.5 : .3));
}
function lofiTick() {
  const A = CAFE.ctx; if (!A || !CAFE.on) return;
  const step = 60 / LOFI.bpm / 2; // croches
  if (CAFE.next < A.currentTime) CAFE.next = A.currentTime + .05; // retour au café : on ne rattrape pas le retard
  while (CAFE.next < A.currentTime + .3) {
    const t = CAFE.next, b = CAFE.beat, bar = Math.floor(b / 8) % LOFI.chords.length, pos = b % 8, swing = pos % 2 ? step * .18 : 0, ch = LOFI.chords[bar], hz = m => 440 * 2 ** ((m - 69) / 12);
    if (pos === 0) ch.forEach((m, i) => lofiNote(t + i * .028, hz(m), 3.2, .045));
    if (pos === 5 && Math.random() < .6) lofiNote(t + swing, hz(ch[2 + Math.floor(Math.random() * 3)] + 12), 1.2, .03);
    if (pos === 0 || pos === 5) lofiNote(t + swing, hz(ch[0] - 12), 1, .11, 'triangle');
    if (pos === 0 || (pos === 3 && Math.random() < .5) || pos === 5) lofiHit(t + swing, 'kick');
    if (pos === 2 || pos === 6) lofiHit(t, 'snare');
    lofiHit(t + swing, 'hat');
    CAFE.beat++; CAFE.next += step;
  }
  if (Math.random() < .35) lofiHit(A.currentTime + Math.random() * .09, 'crack'); // le feu crépite
  if (A.currentTime > CAFE.steam) { const t = A.currentTime + .1; lofiHit(t, 'steam'); for (let i = 0; i < 5; i++) lofiHit(t + 3.6 + i * .45 + Math.random() * .2, 'drip'); CAFE.steam = t + 35 + Math.random() * 30; }
}
function cafeBlip(kind) {
  if (!CAFE.ctx || CAFE.mute || !AUD.on) return; const A = CAFE.ctx, t = A.currentTime, o = A.createOscillator(), gn = A.createGain();
  if (kind === 'clink') { o.type = 'triangle'; o.frequency.setValueAtTime(2200 + Math.random() * 900, t); gn.gain.setValueAtTime(.05 * CAFE.vol, t); gn.gain.exponentialRampToValueAtTime(.0001, t + .25); }
  else { o.type = 'sawtooth'; o.frequency.setValueAtTime(90 + Math.random() * 60, t); gn.gain.setValueAtTime(.025 * CAFE.vol, t); gn.gain.exponentialRampToValueAtTime(.0001, t + .06); }
  o.connect(gn).connect(A.destination); o.start(t); o.stop(t + .3);
}
function cafeTick() {
  const inC = save.map === 'cafe';
  if (inC !== !!CAFE.on) { CAFE.on = inC; cafeAudio(inC); if (!inC) { CAFE.sit = 0; cv.style.transform = ''; netSend(true); } }
  if (!inC) return;
  if (!B && AUD.name) { music(null); cafeAudio(true); } // la musique du café, c'est le lofi
  const seat = MAPS.cafe.seats.find(s => s[0] === P.x && s[1] === P.y);
  const sit = seat && !P.moving ? 1 : 0;
  if (sit !== CAFE.sit) { CAFE.sit = sit; if (sit) { P.dir = seat[2]; sfx('menu.ogg', .2); } netSend(true); }
  if (tick % 200 === 0 && Math.random() < .4) cafeBlip('clink');
  if (tick % 300 === 0) for (const n of NPCS.cafe) if (n.music) emote(n, 'note', 1400);
  if (tick % 360 === 120) { const n = pick(NPCS.cafe.filter(n => n.lines?.length && Math.abs(n.x - P.x) + Math.abs(n.y - P.y) < 14)); if (n) NPCB[n.name] = { text: pick(n.lines).replace(/^[^:]+: /, ''), until: Date.now() + 5200 }; }
  if (CAFE.drink && Date.now() < CAFE.drinkEnd && tick % 160 === 0) { CAFE.sips++; cafeBlip('clink'); if (CAFE.drink === 'biere' && CAFE.sips % 2) emote(P, '!', 600); if (CAFE.drink === 'soupe' || CAFE.drink === 'jus') emote(P, 'heart', 900); }
  if (CAFE.drink === 'vin' && Date.now() < CAFE.drinkEnd) cv.style.transform = `rotate(${Math.sin(tick / 40) * .6}deg)`; else if (cv.style.transform) cv.style.transform = '';
}
const NPCB = {};
function drawMug(px, py, k) {
  const sx = Math.round(px * Z - cam.x), sy = Math.round(py * Z - cam.y), p = DECO.mug;
  if (DECO_IMG.complete) g.drawImage(DECO_IMG, p[0], p[1], 16, 16, sx + 4 * Z, sy - 16 * Z - (k ? Math.abs(Math.sin(tick / 20)) * 3 * Z : 0), 10 * Z, 10 * Z);
}
function cafeDraw() {
  if (save.map !== 'cafe') return;
  const T = 16 * Z, fs = Math.max(8, Math.round(5.5 * Z));
  for (const n of NPCS.cafe) { const b = NPCB[n.name]; if (b && Date.now() < b.until) drawBubble(b, Math.round((n.px ?? n.x * 16) * Z - cam.x) + T / 2, Math.round((n.py ?? n.y * 16) * Z - cam.y) - T - fs * 1.7, fs); }
  if (CAFE.drink && Date.now() < CAFE.drinkEnd) drawMug(P.x * 16 + (P.tx - P.x) * (P.prog || 0), P.y * 16 + (P.ty - P.y) * (P.prog || 0), 1);
  for (const o of Object.values(net.others)) if (o.map === 'cafe' && o.dr) drawMug(o.px, o.py, 1);
  // lueur de la cheminée
  const fx = Math.round(22 * T - cam.x), fy = Math.round(2 * T - cam.y), gr = g.createRadialGradient(fx, fy, 0, fx, fy, T * 4);
  gr.addColorStop(0, `rgba(255,150,60,${.22 + Math.sin(tick / 7) * .04})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(fx - T * 4, fy - T * 4, T * 8, T * 8);
}

// ---------- arène en ligne en temps réel (le serveur décide de tout)
const AV = { m: null, me: -1, busy: 0, q: [], left: 0, wait: 0, rank: [] };
const _ES = window.EventSource;
window.EventSource = function (u) {
  const es = new _ES(u);
  es.addEventListener('ar', e => arOn(JSON.parse(e.data)));
  es.addEventListener('arl', e => { AV.list = JSON.parse(e.data); });
  es.addEventListener('init', e => { AV.rank = JSON.parse(e.data).arena || []; });
  es.addEventListener('open', () => { if (AV.m && !AV.m.over) arPost({ a: 'sync' }); });
  return es;
};
const arPost = d => fetch('/arena', { method: 'POST', body: JSON.stringify({ id: net.id, name: save.name, ...d }) }).catch(() => {});
const arTeamOf = list => list.map(m => ({ id: m.id, moves: m.moves }));
async function arPick() {
  const pool = allMons().slice(), out = [];
  while (out.length < 3) {
    const left = pool.filter(m => !out.includes(m));
    if (!left.length) break;
    const i = await menu(left.map((m, i) => monOpt(m, i + 1)).concat({ label: out.length ? 'Valider' : 'Annuler', value: 0, cls: 'center' }), { title: `Ton équipe d'arène (${out.length}/3)` });
    if (!i) break; out.push(left[i - 1]);
  }
  return out.length ? out : null;
}
const AR_RULES = "Règles : 3 Échos chacun, tous ramenés au niveau 50. Pas d'objets. 30 secondes par tour, sinon une attaque est choisie au hasard. Si un joueur se déconnecte, il a 20 secondes pour revenir.";
async function arene2() {
  await say("Maître Kael : L'arène de Nocturne. Ici on se bat pour le plaisir, ou pour ce qu'on a dans les poches.");
  const others = Object.values(net.others).filter(o => o.map === 'nuit');
  const c = await menu([
    { html: '<span>Arène en ligne<small>Un adversaire réel, tour par tour, en direct</small></span>', value: 'q', cls: 'c-red', disabled: !net.on },
    { html: `<span>Inviter un joueur<small>${others.length ? others.length + ' dresseur(s) en ville' : 'Personne en ville'}</small></span>`, value: 'inv', disabled: !others.length },
    { html: `<span>Regarder un combat<small>${(AV.list || []).length} en cours</small></span>`, value: 'watch', disabled: !(AV.list || []).length },
    { html: '<span>Classement<small>Points et victoires</small></span>', value: 'rank' },
    { html: "<span>Entraînement<small>Contre le champion, avec ou sans mise</small></span>", value: 'ia' },
    { html: '<span>Duel avec mise<small>Clique sur un dresseur en ville</small></span>', value: 'pvp' }, { label: 'Partir', value: 0, cls: 'center' }], { cols: 2, title: 'Arène' });
  if (c === 'ia' || c === 'pvp') { const _m = menu; let first = true; menu = (items, o) => { if (first) { first = false; return Promise.resolve(c); } return _m(items, o); }; try { return await arene(); } finally { menu = _m; } }
  if (c === 'rank') { const r = (await fetch('/arank').then(r => r.json()).catch(() => null)) || AV.rank; return say(r.length ? 'Classement : ' + r.slice(0, 8).map(([n, x], i) => `${i + 1}. ${n} ${x.pts} pts (${x.w} V, ${x.l} D)`).join(', ') + '.' : "Maître Kael : Personne n'a encore combattu. Sois le premier."); }
  if (c === 'watch') { const m = await menu(AV.list.map(x => ({ label: `${x.a} contre ${x.b}, tour ${x.turn}`, value: x.mid })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { cols: 1, title: 'Combats en cours' }); if (m) arPost({ a: 'watch', mid: m }); return; }
  if (!c) return;
  await say('Maître Kael : ' + AR_RULES);
  const team = await arPick(); if (!team) return;
  for (const m of team) await loadMon(m.id);
  if (c === 'q') { AV.wait = 1; arPost({ a: 'queue', team: arTeamOf(team) }); return say("Maître Kael : Je cherche quelqu'un à ta taille. Reste dans le coin, ça peut prendre un moment.", 1600); }
  const o = await menu(others.map(o => ({ label: `${o.name} (N.${o.lv || '?'})`, value: o.id })).concat({ label: 'Annuler', value: 0, cls: 'center' }), { cols: 1, title: 'Inviter qui ?' });
  if (!o) return; arPost({ a: 'invite', to: o, team: arTeamOf(team) });
  return say('Invitation envoyée. Le combat commence dès qu\'il accepte.', 1400);
}
BUILD_ACT.arene = arene2;
for (const n of NPCS.nuit) if (n.id === 'kael') n.talk = () => arene2();
async function arOn(d) {
  if (d.k === 'err') return sysChat(d.text);
  if (d.k === 'wait') return sysChat("Arène : en attente d'un adversaire...");
  if (d.k === 'inv') {
    if (AV.m) return arPost({ a: 'accept', from: d.from, no: 1 });
    return script(async () => {
      const ok = await menu([{ html: `<span>Accepter<small>${esc(AR_RULES)}</small></span>`, value: 1, cls: 'c-red center' }, { label: 'Refuser', value: 0, cls: 'center' }], { cols: 1, title: `${d.name} t'invite à l'arène` });
      const team = ok && await arPick(); if (team) for (const m of team) await loadMon(m.id);
      arPost({ a: 'accept', from: d.from, team: team ? arTeamOf(team) : [], no: team ? 0 : 1 });
    });
  }
  if (d.k === 'start') { AV.wait = 0; for (const p of d.p) for (const m of p.team) await loadMon(m.id); arOpen(d); return; }
  if (!AV.m || d.mid !== AV.m.mid) return;
  if (d.k === 'chat') { arChat(d); return; }
  if (d.k === 'ready') { if (d.s !== AV.me) arLog(`${AV.m.p[d.s].name} a choisi.`); return; }
  if (d.k === 'gone') return arLog(`${AV.m.p[d.s].name} s'est déconnecté. Il a ${d.grace / 1000} secondes pour revenir.`);
  if (d.k === 'back') return arLog(`${AV.m.p[d.s].name} est de retour.`);
  if (d.k === 'turn' || d.k === 'end') { AV.q.push(d); if (!AV.busy) arPlay(); }
}
const AEL = () => $('#arena');
function arOpen(d) {
  let el = AEL();
  if (!el) { el = Object.assign(document.createElement('div'), { id: 'arena' }); document.body.append(el); }
  AV.m = d; AV.me = d.p.findIndex(p => p.id === net.id); AV.watch = AV.me < 0; AV.q = []; AV.busy = 0;
  if (!AV.locked) { AV.locked = 1; lock++; }
  music('combat');
  const L = AV.watch ? 0 : AV.me, R = 1 - L;
  el.className = ''; el.innerHTML = `<div class="ah"><b>${esc(d.p[L].name)}</b><span>contre</span><b>${esc(d.p[R].name)}</b><span class="tn"></span></div><div class="tim"><i></i></div>
  <div class="fld"><div class="cd me" data-s="${L}"></div><div class="cd" data-s="${R}"></div></div><div class="log"></div>
  <div class="act"></div><div class="sw"></div><div class="ft"><button type="button" data-q>${AV.watch ? 'Quitter' : 'Abandonner'}</button><span class="emo">${['Bien joué', 'Aïe', 'Ha ha', 'Bonne chance'].map(t => `<button type="button" data-e="${t}">${t}</button>`).join('')}</span></div>
  <div class="chat"></div><input maxlength="80" placeholder="Un mot, puis Entrée">`;
  el.querySelector('[data-q]').onclick = () => AV.watch || AV.m.over ? arClose() : script(async () => { const y = await menu([{ label: 'Abandonner le combat', value: 1, cls: 'c-red center' }, { label: 'Continuer', value: 0, cls: 'center' }], { cols: 1 }); if (y) arPost({ a: 'act', k: 'quit' }); });
  el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => arPost({ a: 'emote', text: b.dataset.e }));
  const inp = el.querySelector('input'); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && inp.value.trim()) { arPost({ a: 'chat', text: inp.value.trim() }); inp.value = ''; } };
  for (const c of d.chat || []) arChat(c);
  arRender(); arLog(AV.watch ? 'Tu regardes le combat.' : AR_RULES);
}
function arCard(s) {
  const p = AV.m.p[s], m = p.team[p.act], el = AEL().querySelector(`.cd[data-s="${s}"]`);
  el.classList.toggle('ko', m.hp <= 0);
  el.innerHTML = `<img src="${icon(m.id)}" alt=""><div><b>${esc(SP[m.id].name)}</b> N.${m.lvl}</div>${tags(SP[m.id].types)}<div class="hp"><i style="width:${m.hp / m.max * 100}%"></i></div><small>${m.hp}/${m.max} PV</small>
  <div class="bench">${p.team.map(x => `<img class="${x.hp > 0 ? '' : 'ko'}" src="${icon(x.id)}" alt="">`).join('')}</div>`;
}
function arRender() {
  const el = AEL(), M = AV.m; if (!el || !M) return;
  arCard(0); arCard(1); el.querySelector('.tn').textContent = M.over ? 'Fin' : `Tour ${M.turn}`;
  AV.dead = Date.now() + (M.left ?? 30000);
  const act = el.querySelector('.act'), sw = el.querySelector('.sw');
  if (AV.watch || M.over) { act.innerHTML = ''; sw.innerHTML = ''; return; }
  const p = M.p[AV.me], m = p.team[p.act];
  act.innerHTML = m.moves.map(k => `<button type="button" data-mv="${k}" style="background:${TYPES[MOVES[k][1]][1]}">${MOVES[k][0]}<small>${TYPES[MOVES[k][1]][0]}, ${MOVES[k][2] || 'effet'}</small></button>`).join('');
  sw.innerHTML = p.team.map((x, j) => j === p.act ? '' : `<button type="button" data-j="${j}" ${x.hp > 0 ? '' : 'disabled'}>Envoyer ${esc(SP[x.id].name)}</button>`).join('');
  const lockAll = () => el.querySelectorAll('.act button,.sw button').forEach(b => b.disabled = true);
  act.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { if (AV.busy) return; lockAll(); arPost({ a: 'act', k: 'move', mv: b.dataset.mv }); arLog('En attente de ton adversaire...'); });
  sw.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { if (AV.busy) return; lockAll(); arPost({ a: 'act', k: 'swap', j: +b.dataset.j }); arLog('En attente de ton adversaire...'); });
}
const arLog = t => { const l = AEL()?.querySelector('.log'); if (l) l.textContent = t; };
function arChat(c) {
  const box = AEL()?.querySelector('.chat'); if (!box) return;
  box.insertAdjacentHTML('beforeend', `<div><b>${esc(c.name)}</b> ${c.emo ? '<i>' + esc(c.text) + '</i>' : esc(c.text)}</div>`); box.scrollTop = 1e9;
  if (c.emo) sfx('menu.ogg', .2);
}
async function arPlay() {
  AV.busy = 1;
  while (AV.q.length) {
    const d = AV.q.shift(), el = AEL(); if (!el) break;
    const card = s => el.querySelector(`.cd[data-s="${s}"]`), nmS = s => `${SP[AV.m.p[s].team[AV.m.p[s].act].id].name} de ${AV.m.p[s].name}`;
    for (const e of d.ev || []) {
      if (e.t === 'auto') arLog(`${AV.m.p[e.s].name} n'a pas choisi à temps.`);
      if (e.t === 'swap') { AV.m.p[e.s].act = e.j; arCard(e.s); arLog(`${AV.m.p[e.s].name} envoie ${SP[AV.m.p[e.s].team[e.j].id].name} !`); sfx('throw.ogg', .4); }
      if (e.t === 'use') { arLog(`${nmS(e.s)} utilise ${MOVES[e.mv][0]} !`); card(e.s).classList.add('lunge'); await sleep(260); card(e.s).classList.remove('lunge'); }
      if (e.t === 'miss') arLog('Mais ça rate !');
      if (e.t === 'stat') arLog(`${nmS(e.s)} : ${e.k === 'atk' ? 'Attaque' : 'Défense'} ${e.up ? 'augmente' : 'baisse'} !`);
      if (e.t === 'dmg') { const m = AV.m.p[e.s].team[AV.m.p[e.s].act]; m.hp = e.hp; card(e.s).classList.remove('hit'); void card(e.s).offsetWidth; card(e.s).classList.add('hit'); sfx('kick.ogg', .45); arCard(e.s); if (e.e > 1) arLog("C'est super efficace !"); else if (e.e < 1) arLog("Ce n'est pas très efficace..."); if (e.crit) arLog('Coup critique !'); }
      if (e.t === 'ko') { arLog(`${nmS(e.s)} est K.O. !`); sfx('faint.ogg', .4); }
      await sleep(e.t === 'auto' ? 500 : 750);
    }
    Object.assign(AV.m, { p: d.p, turn: d.turn, left: d.left, over: d.over });
    if (d.k === 'end') { arRender(); await arEnd(d); break; }
    arRender(); arLog('À toi de jouer.');
  }
  AV.busy = 0;
}
async function arEnd(d) {
  const won = d.over.win === AV.me, why = { abandon: ' par abandon', deconnexion: ' par déconnexion', ko: '' }[d.over.why] || '';
  arLog(AV.watch ? `${d.over.name} gagne${why} !` : won ? `Victoire${why} !` : `Défaite${why}.`);
  music(won ? 'victoire' : 'defaite');
  if (!AV.watch) {
    const r = d.rank?.[save.name]; const st = vst(); st.arW = (st.arW || 0) + (won ? 1 : 0);
    const got = VIE.arenaTitles.filter(([n, t]) => st.arW >= n && !(save.titres || []).includes(t)).map(([, t]) => t);
    if (got.length) { save.titres = [...(save.titres || []), ...got]; arLog(`Victoire ! Nouveau titre : ${got.join(', ')}. Choisis-le dans Bénédictions.`); }
    if (r) AEL().querySelector('.tn').textContent = `${r.pts} points d'arène, ${r.w} V, ${r.l} D`;
    store();
  }
  const q = AEL().querySelector('[data-q]'); q.textContent = 'Retour en ville';
}
function arClose() {
  const el = AEL(); if (el) el.className = 'hidden';
  if (AV.m && AV.watch) arPost({ a: 'leave' });
  AV.m = null; if (AV.locked) { AV.locked = 0; lock = Math.max(0, lock - 1); }
  music(mapMusic()); updateHUD(true);
}
setInterval(() => {
  const el = AEL(), M = AV.m; if (!el || !M || M.over) return;
  const left = Math.max(0, (AV.dead || 0) - Date.now()), t = el.querySelector('.tim'); if (!t) return;
  t.querySelector('i').style.width = left / 300 + '%'; t.classList.toggle('warn', left < 10000);
}, 250);

// ---------- happenings
const HAP_W = id => worldOf(DG.fl).n;
function spotFar(dmin = 6, dmax = 12) {
  const seen = new Set([P.x + ',' + P.y]), q = [[P.x, P.y, 0]], ok = [];
  while (q.length) {
    const [x, y, d] = q.shift(); if (d >= dmin && d <= dmax && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => walkable(x + a, y + b)).length >= 2 && !(DG.stairs[0] === x && DG.stairs[1] === y)) ok.push([x, y]);
    if (d >= dmax) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && walkable(x + a, y + b)) { seen.add(k); q.push([x + a, y + b, d + 1]); } }
  }
  return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
}
const mvMon = (m, x, y) => { m.fx = m.x; m.fy = m.y; m.x = x; m.y = y; m.t = 0; };
async function cin(fn) { cine(true); try { await fn(); } finally { cine(false); CS.cam = null; CS.mons = []; CS.props = []; CS.emotes = []; CS.glow = null; } }
const lvlHere = (k = 0) => clamp(lvlAt(DG.fl) + k, 2, 100);
async function fightHere(trainerName, team, wildMon) {
  const r = await battle(trainerName ? { trainer: { name: trainerName, team }, floor: DG.fl, bg: THEMES[DG.fl].bg } : { wild: wildMon, noRun: true, floor: DG.fl, bg: THEMES[DG.fl].bg });
  await evolutions(); closeBattle(); music(mapMusic()); return r;
}
const softLose = async who => { for (const m of save.team) if (m.hp <= 0) m.hp = 1; store(); await say(`${who} : On s'arrête là. Je ne vais pas te laisser à terre dans la tour.`); };
const RIVALN = 'Tilio';
const rivalTeam = (n, k) => Array.from({ length: n }, () => towerMon(wpick(THEMES[DG.fl].pool), lvlHere(k)));
// la danse : une ronde dans la clairière, puis ils viennent chercher le joueur et dansent autour de lui
const RONDE = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const roomAt = ([x, y]) => RONDE.filter(([a, b]) => walkable(x + a, y + b)).length;
const openSpot = () => { let b = null; for (let i = 0; i < 40; i++) { const s = spotFar(4, 16); if (s && (!b || roomAt(s) > roomAt(b))) b = s; } return b; };
async function danse(a, again) {
  const ids = THEMES[DG.fl].pool.slice(0, 5); for (const id of ids) await loadMon(id);
  const known = again && hapDone('fete'), free = (x, y) => WALK.includes(tileAt(x, y)) && !map().block.has(x + ',' + y);
  const ring = {}, at = (cx, cy, i) => { // les cases libres autour du centre, dans l'ordre de la ronde ; on élargit si c'est trop serré
    const L = ring[cx + ',' + cy] ||= (() => { const ok = ([dx, dy]) => free(cx + dx, cy + dy) && !(cx + dx === P.x && cy + dy === P.y), l = RONDE.filter(ok); if (l.length <= ids.length) for (const [a, b] of RONDE) if (ok([a * 2, b * 2])) l.push([a * 2, b * 2]); return l.sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])).map(([a, b]) => [cx + a, cy + b]); })();
    return L.length ? L[i % L.length] : null;
  }, slot = (i, cx, cy) => Math.floor(i * Math.max(ids.length, (at(cx, cy, 0), ring[cx + ',' + cy].length)) / ids.length);
  const ms = ids.map((sp, i) => { const k = slot(i, a.x, a.y), [x, y] = at(a.x, a.y, k) || [a.x, a.y]; return { sp, x, y, fx: x, fy: y, t: 1, face: 'left', nolabel: true, k }; });
  const go = (m, x, y) => { if (x !== m.x) m.face = x > m.x ? 'right' : 'left'; mvMon(m, x, y); };
  const beat = async n => { tone([330, 392, 440, 392][n % 4], .1, 'triangle', .05); if (n % 2 === 0) sfx('hop.ogg', .12); await sleep(290); };
  const tour = async (cx, cy, n) => { for (let b = 0; b < n; b++) { for (const m of ms) { m.k++; const p = at(cx, cy, m.k); p ? go(m, ...p) : hop(m); if ((b + m.k) % 5 === 0) emote(m, 'note', 800); } await beat(b); } };
  CS.mons.push(...ms); CS.glow = null; music('maison'); await pan(a.x, a.y, 40);
  await say(known ? "De la musique, si haut dans la tour ? Ce sont les petits Échos de la clairière. Ils dansent encore." : "Dans une clairière cachée, des petits Échos dansent en rond en se tenant par la patte.");
  await tour(a.x, a.y, 10);
  for (const m of ms) { m.face = P.x > m.x ? 'right' : 'left'; emote(m, '!', 800); hop(m); } await sleep(700);
  await say(known ? "L'un d'eux t'a reconnu. Il le dit à tous les autres, très fort." : "L'un d'eux t'a vu. Puis deux. Puis tous.", 1500);
  // ils traversent la clairière, un bond après l'autre, jusqu'au joueur
  const cam2 = pan(P.x, P.y, 80);
  for (let s = 0; s < 16; s++) {
    let left = 0;
    ms.forEach((m, i) => {
      const t = at(P.x, P.y, slot(i, P.x, P.y)) || [P.x, P.y + 1], dx = t[0] - m.x, dy = t[1] - m.y; if (!dx && !dy) return; left++;
      const hz = Math.abs(dx) >= Math.abs(dy), x = hz ? m.x + Math.sign(dx) : m.x, y = hz ? m.y : m.y + Math.sign(dy); x === P.x && y === P.y ? go(m, ...t) : go(m, x, y);
    });
    if (!left) break; await beat(s);
  }
  await cam2; ms.forEach((m, i) => { m.k = slot(i, P.x, P.y); });
  await say("Ils te tirent par la manche pour que tu danses aussi. Tu danses. Mal. Ils adorent.", 1800);
  const D = ['down', 'left', 'up', 'right']; let spin = 0; const iv = setInterval(() => { P.dir = D[++spin % 4]; }, 290);
  try { await tour(P.x, P.y, 14); } finally { clearInterval(iv); P.dir = 'down'; }
  for (const m of ms) { hop(m); emote(m, 'heart', 1500); } emote(P, 'heart', 1500); await sleep(900);
  await say(`Ils te laissent un cadeau avant de disparaître dans les herbes. Tu reçois : ${give(again ? 'mega' : 'baie_pv')}.`); music(mapMusic());
}
// personnages visibles sur l'étage avant même qu'on leur parle : nom, rôle et dialogue
const HAPNPC = {
  rival1: [RIVALN, 'grimpeur rival', ['Tilio : Le premier en haut a gagné. Je te laisse même partir avant moi.']], rival2: [RIVALN, 'grimpeur rival', ['Tilio : Aïe, mes doigts. File, je te rattrape.']],
  rival3: [RIVALN, 'grimpeur rival', ["Tilio : Je souffle cinq minutes. Le Bois des Silences m'a pris toutes mes forces.", "Tilio : Si tu entends ta famille t'appeler, là-bas, ne réponds pas. D'accord ?"]], rival4: [RIVALN, 'grimpeur rival', ["Tilio : Plus que cinq étages. J'ai les jambes qui tremblent, mais c'est de joie."]],
  villageois: ['Villageois Bastien', 'grimpeur perdu', ['Villageois Bastien : Merci. Vraiment.']],
};
const HAPSKIN = { [RIVALN]: 'postboy', 'Villageois Bastien': 'miner' };
function hapPerson(id) {
  const c = HAPNPC[id]; if (!c) return null; let sk = IMG['walk/' + HAPSKIN[c[0]]] ? HAPSKIN[c[0]] : SKINS[0];
  if (c[0] === RIVALN) { for (const k of ['walk/', 'face/']) if (!IMG[k + 'tilio'] && IMG[k + sk]?.width) IMG[k + 'tilio'] = recolor(IMG[k + sk], [150, 1, 1]); if (IMG['walk/tilio']) sk = 'tilio'; } // même visage à chaque rencontre, différent de Coach Théo
  FACES[c[0]] = sk;
  return safeSpot(([x, y]) => { const n = actor(c[0], sk, x, y, 'down'); n.nolabel = false; n.role = c[1]; n.lines = c[2]; NPCS.donjon.push(n); return n; }, n => NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1));
}
const HAPS = {
  6: ['blesse', async a => {
    const sp = wpick(THEMES[DG.fl].pool); await loadMon(sp); const m = { sp, x: a.x, y: a.y, fx: a.x, fy: a.y, t: 1, face: 'left', nolabel: true }; CS.mons.push(m);
    CS.cam = [a.x, a.y]; emote(m, 'dots', 2200); sfx('cry2.ogg', .3);
    await say(`Un ${SP[sp].name} est couché dans la poussière. Une patte tordue. Il grogne quand tu approches, mais il ne fuit pas.`);
    const c = await menu([{ label: 'Le soigner', value: 1, cls: 'center' }, { label: 'Essayer de le capturer', value: 2, cls: 'center' }, { label: 'Partir', value: 0, cls: 'center' }], { cols: 1, title: 'Un Écho blessé' });
    if (c === 2) { emote(m, '!', 900); for (let i = 0; i < 3; i++) { mvMon(m, m.x + 1, m.y); await sleep(220); } return say("Il se débat, te mord la main et s'enfuit en boitant. Il ne voulait pas d'une balle. Il voulait de l'aide."); }
    if (!c) return say('Tu le laisses là. Ses yeux te suivent longtemps.');
    const used = save.bag.potion > 0 ? (save.bag.potion--, 'une Potion') : 'un bout de ta manche en bandage';
    emote(m, 'heart', 2000); hop(m); vst().blesse = sp; gain(`Tu as aidé ${SP[sp].name}`, 'aide');
    await say(`Tu le soignes avec ${used}. Il se relève, te renifle la main, et disparaît dans la brume. Pas sans se retourner une fois.`);
  }],
  7: ['rival1', async a => {
    await say(`${RIVALN} : Hé ! Toi aussi tu montes ? Moi c'est ${RIVALN}. Je vais plus haut que tout le monde, tu verras.`);
    await say(`${RIVALN} : On se fait un petit combat ? Pour voir qui arrivera au sommet en premier.`);
    const r = await fightHere(RIVALN, rivalTeam(2, -1)); if (r !== 'win') return softLose(RIVALN);
    await say(`${RIVALN} : Pas mal ! Bon, on se reverra plus haut. Je vais m'entraîner. Beaucoup.`);
  }],
  8: ['ald8', async a => {
    CS.props.push({ k: 'feather', x: a.x, y: a.y }); CS.cam = [a.x, a.y];
    await say("Des lettres gravées dans la pierre, à hauteur d'homme. « A. est passé ici. Il fait froid, mais ça va. »");
    await say("C'est son écriture. Les A en forme de toit, comme sur les étiquettes des pots de confiture.");
  }],
  11: ['villageois', async a => {
    await say("Villageois Bastien : Toi ! Tu viens de Cendrebourg ? Je suis monté chercher des champignons et... je ne sais plus où est la sortie.");
    await say("Il tremble. Il a un genou en sang et pas un seul Écho avec lui.");
    const c = await menu([{ html: '<span>Lui donner une Potion<small>Il redescendra seul</small></span>', value: 1, disabled: !(save.bag.potion > 0) }, { html: '<span>Le porter jusqu\'au portail<small>Ça prend du temps, mais il sera en sécurité</small></span>', value: 2 }], { cols: 1, title: 'Bastien est perdu' });
    if (c === 1) { save.bag.potion--; vst().bastien = 'potion'; gain('Tu as aidé Bastien', 'aide'); return say("Villageois Bastien : Merci... Je vais y arriver. Je crois. Dis à mon oncle Armand que je vais bien."); }
    vst().bastien = 'porte'; gain('Tu as aidé Bastien', 'aide'); await fade(() => sleep(400));
    for (const m of save.team) m.hp = Math.max(1, Math.round(m.hp * .85));
    await say("Tu le portes sur ton dos. Il pèse plus lourd qu'il n'en a l'air. Tes Échos montent la garde tout le long. Au portail, il te serre dans ses bras.");
  }],
  17: ['sel', async a => {
    const st = vst(); if (!(st.leftN > 0)) return;
    CS.props.push({ k: 'feather', x: a.x, y: a.y }); CS.cam = [a.x, a.y];
    await say("Un sac déchiré, abandonné contre un mur. Un nom brodé dessus. C'est celui de la personne que tu as laissée, plus bas.");
    await say("Personne n'est redescendu le chercher. Tu ne sauras jamais ce qui s'est passé.");
  }],
  19: ['ald19', async a => {
    CS.cam = [a.x, a.y]; await say("Un bout de laine rouge accroché à une ronce. Effiloché, délavé, mais rouge.");
    await say("L'écharpe. Celle qu'il ne quittait jamais, même l'été. Tu la glisses dans ta poche.");
    vst().echarpe = 1; gainPere("L'écharpe rouge de ton père");
  }],
  22: ['rival2', async a => {
    await say(`${RIVALN} : Encore toi ! J'ai attrapé un Écho de feu, il me brûle les doigts à chaque câlin. On remet ça ?`);
    const r = await fightHere(RIVALN, rivalTeam(3, 0)); if (r !== 'win') return softLose(RIVALN);
    await say(`${RIVALN} : Grr. La prochaine fois, c'est moi. On se retrouve au sommet !`);
  }],
  33: ['ald33', async a => {
    const sp = wpick(THEMES[DG.fl].pool); await loadMon(sp); const m = { sp, x: a.x, y: a.y, fx: a.x, fy: a.y, t: 1, face: 'left', nolabel: true, ghostA: .6 }; CS.mons.push(m); CS.cam = [a.x, a.y];
    emote(m, 'dots', 1600); await sleep(1200);
    await say(`Un vieux ${SP[sp].name}, presque transparent. Il te regarde comme s'il te connaissait.`);
    await say("Il pose la patte sur ton écharpe rouge, puis montre le haut de la tour. Il a vu ton père. Il l'a suivi un moment.");
    emote(m, 'heart', 1500); await sleep(1500);
  }],
  38: ['rival3', async a => {
    await say(`${RIVALN} : Salut... Tu as vu le Bois des Silences ? Moi j'ai pas aimé. J'ai entendu ma mère m'appeler.`);
    await say(`${RIVALN} : Allez, un combat. Ça me changera les idées.`);
    const r = await fightHere(RIVALN, rivalTeam(3, 1)); if (r !== 'win') return softLose(RIVALN);
    await say(`${RIVALN} : T'es vraiment fort. Tu crois qu'on arrivera au cinquantième ? Moi, j'y crois.`);
  }],
  39: ['fete', a => danse(a)],
  41: ['nell1', async a => {
    const n = actor('Nell', 'heroine', a.x, a.y, 'down'); n.nolabel = false; NPCS.donjon.push(n); CS.cam = [a.x, a.y];
    await say("Nell : Oh ! Un vrai humain. Je pensais que je finirais par parler aux murs. Je m'appelle Nell. Tu montes ? Moi aussi. On monte ensemble ?");
    await say("Nell : Je suis cartographe. Enfin, j'essaie. Ma carte de la tour fait déjà quarante étages, et elle est fausse à moitié.");
    NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1); vst().nell = 'suit';
    await say('Nell te suit. Elle repère les coffres et lance des cailloux sur les Échos qui t\'attaquent.');
  }],
  44: ['ald44', async a => {
    CS.props.push({ k: 'feather', x: a.x, y: a.y }); CS.cam = [a.x, a.y];
    await say('Une page de carnet, coincée sous une pierre. « Un Écho blessé, au fond d\'une salle. Si je le soigne, je perds la journée. Si je monte, il meurt. »');
    await say("« J'ai choisi de le soigner. Mon enfant aurait fait pareil. » La page s'arrête là.");
  }],
  45: ['rival4', async a => {
    await say(`${RIVALN} : On y est presque ! Le cinquantième ! Tu crois qu'il y a quoi, là-haut ? Moi je crois que c'est la fin de la brume.`);
    const r = await fightHere(RIVALN, rivalTeam(3, 2)); if (r !== 'win') return softLose(RIVALN);
    await say(`${RIVALN} : On se voit en haut. Promis. Le premier arrivé paie le chocolat chaud.`);
  }],
  47: ['nell2', async a => {
    if (vst().nell !== 'suit') { CS.props.push({ k: 'feather', x: a.x, y: a.y }); CS.cam = [a.x, a.y]; await say("Une carte roulée, par terre. Quarante-sept étages dessinés à la main. Dans un coin : « Nell, cartographe. Si vous trouvez ceci, la moitié est juste. »"); return say("Elle était seule, ici. Tu ne l'as jamais croisée. Tu gardes la carte."); }
    const n = actor('Nell', 'heroine', P.x, P.y + 1, 'up'); n.nolabel = false; NPCS.donjon.push(n); VIEF.hide = 1;
    CS.cam = [P.x, P.y]; music('donjon2');
    await say("Nell : Attends. Tu sens ? L'air est lourd. Comme avant un orage.");
    CS.mons.push({ sp: 'brumatre', x: a.x, y: a.y, fx: a.x, fy: a.y, t: 1, face: 'left', nolabel: true, ghostA: .8 }); await loadMon('brumatre');
    sfx('oddGrowl.ogg', .5); emote(n, '!', 1200); await sleep(900);
    await say("Une ombre immense sort de la brume. Elle fonce sur toi.");
    await walk(n, [[P.x + Math.sign(a.x - P.x), P.y + Math.sign(a.y - P.y)]], 1.5); cv.style.filter = 'brightness(3)'; sfx('kick.ogg', .6); await sleep(120); cv.style.filter = '';
    CS.mons = []; await sleep(700);
    await say("Nell s'est jetée devant toi. L'ombre est partie. Nell est par terre.");
    await say("Nell : Ha... J'ai jamais été douée pour esquiver. Écoute. Ma carte. Prends-la. Elle est fausse à moitié, mais l'autre moitié est juste.");
    await say("Nell : Et mon Écho... il t'aime bien. Il t'aimait bien avant moi, je crois.");
    await say('Nell : Monte. Pour moi. Et dis à ceux d\'en bas que j\'ai fait une carte de quarante-sept étages. Ça sonne bien, quarante-sept.');
    emote(n, 'dots', 3000); await sleep(2600); await caption('Nell ne se relève pas.', 3000);
    NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1); VIEF.hide = 0; vst().nell = 'morte';
    const id = 'lampyre'; await loadMon(id); await joinTeam(mkMon(id, lvlHere(-2)));
    await say("Tu gardes sa carte. Il y a une stèle pour elle au village, maintenant. Ysolde y a mis des fleurs."); music(mapMusic());
  }],
  49: ['fete2', a => danse(a, true)],
  52: ['rival5', async a => {
    if (!vst().fake50) return;
    CS.props.push({ k: 'feather', x: a.x, y: a.y }); CS.cam = [a.x, a.y];
    await say(`Un bandeau bleu par terre. Celui de ${RIVALN}. Tu l'appelles. La brume avale ta voix.`);
    await say(`Il avait promis le chocolat chaud. Tu gardes le bandeau.`);
  }],
  58: ['lanterne', async a => {
    CS.props.push({ k: 'starry_night', x: a.x, y: a.y, bob: 1 }); CS.glow = { x: a.x, y: a.y, t0: performance.now() }; CS.cam = [a.x, a.y];
    await say("Une lanterne posée par terre. Allumée. La mèche brûle comme si quelqu'un venait de la poser.");
    await say("C'est la sienne. Celle de ton père. Elle devrait être éteinte depuis dix ans. Le verre est encore tiède.");
    vst().lanterne = 1; gainPere('La lanterne de ton père'); await say('Tu la prends. Elle éclaire un peu plus loin que les autres.');
  }],
  62: ['ald62', async a => {
    CS.cam = [a.x, a.y]; await say('Un coquillage, au milieu des pierres. Tu le portes à ton oreille.');
    await say(`On entend la mer. Et, très loin, quelqu'un qui fredonne. La berceuse qu'il te chantait. Tu en es sûr.`);
  }],
  64: ['souvenirs', async a => {
    const n = actor('Marchande Oubli', 'merchant', a.x, a.y, 'down'); n.skin = IMG['walk/merchant'] ? 'merchant' : 'miner'; n.nolabel = false; NPCS.donjon.push(n); CS.cam = [a.x, a.y];
    await say("Marchande Oubli : Je vends des souvenirs. Des beaux. Ou je les achète. Le prix, c'est 600 pièces. Ou un des tiens.");
    const c = await menu([{ html: '<span>Payer 600 pièces<small>Un Grand Éclat et une Méga Potion</small></span>', value: 1, disabled: (save.coins || 0) < 600 }, { html: "<span>Donner un souvenir<small>Celui de l'étang, avec ton père</small></span>", value: 2 }, { label: 'Refuser', value: 0, cls: 'center' }], { cols: 1, title: 'Un souvenir contre un autre' });
    if (c === 1) { save.coins -= 600; await say(`Tu reçois : ${give('eclat_grand')} et ${give('mega')}.`); }
    if (c === 2) { vst().oubli = 1; cv.style.filter = 'grayscale(1)'; await sleep(600); cv.style.filter = ''; await say(`Tu reçois : ${give('eclat_grand')} et ${give('mega')}.`); await say("Tu essaies de te rappeler l'étang. Il y avait quelqu'un avec toi. Tu ne sais plus qui."); }
    if (!c) await say('Marchande Oubli : Comme tu veux. Les gens qui refusent reviennent souvent. Pas toi, peut-être.');
    NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1);
  }],
  67: ['voix', async a => {
    CS.cam = [a.x, a.y]; sfx('temple_bell.mp3', .2);
    await say(`« ${save.name}... C'est moi... Viens. Par ici. »`); await say("C'est sa voix. Exactement sa voix. Elle vient d'un couloir sombre.");
    const c = await menu([{ label: 'Suivre la voix', value: 1, cls: 'c-red center' }, { label: 'Ne pas bouger', value: 0, cls: 'center' }], { cols: 1, title: 'La voix de ton père' });
    if (!c) { vst().voix = 'reste'; return say("Tu serres les poings et tu restes là. La voix se tait. Quelque chose grince, déçu, au fond du couloir."); }
    vst().voix = 'suivi'; const sp = wpick(THEMES[DG.fl].pool);
    await say(`Au bout du couloir, un ${SP[sp].name} qui ouvre la bouche. C'est de lui que vient la voix. Il attaque !`);
    const r = await fightHere(null, null, elite(towerMon(sp, lvlHere(2)), DG.fl)); if (r === 'lose') return dunLose();
    await say("Ce n'était pas lui. Évidemment que ce n'était pas lui.");
  }],
  69: ['voix2', async a => {
    if (vst().voix !== 'reste') return;
    CS.cam = [a.x, a.y]; await say("Le repaire de l'imitateur, vide. Il est parti chasser plus bas. Il a laissé des choses derrière lui.");
    await say(`Tu reçois : ${give('grand_ether')} et ${give('mega')}. Tu as bien fait de ne pas le suivre.`);
  }],
  73: ['ald73', async a => {
    CS.props.push({ k: 'feather', x: a.x, y: a.y }); CS.cam = [a.x, a.y];
    await say('Les restes d\'un feu de camp. Des pierres en cercle, comme il faisait. Trois pierres plus grosses côté vent.');
    await say("Une boîte en fer, enterrée à côté. Dedans, un dessin d'enfant : un bonhomme avec une écharpe rouge. Tu l'avais fait pour lui.");
  }],
  76: ['enfant', async a => {
    const k = actor('Pia', 'childactor', a.x, a.y, 'down'); k.nolabel = false; NPCS.donjon.push(k); CS.cam = [a.x, a.y];
    await say("Pia : Tu as vu mon Écho ? Il est tout petit, avec une tache sur l'oreille. Il s'appelle Bouton.");
    const sp = THEMES[DG.fl].pool[0]; await loadMon(sp); const m = { sp, x: a.x + 3, y: a.y, fx: a.x + 4, fy: a.y, t: 0, face: 'left', nolabel: true }; CS.mons.push(m);
    await pan(a.x + 2, a.y, 40); emote(m, '!', 900); await sleep(700);
    for (let i = 0; i < 2; i++) { mvMon(m, m.x - 1, m.y); await sleep(260); }
    emote(k, 'heart', 2000); emote(m, 'heart', 2000); hop(m); gain('Tu as aidé Pia', 'aide'); await say('Pia : BOUTON ! Tu étais où ? Tu m\'as fait peur !');
    await sleep(600); await say("Pia : Merci. Tu sais, ça fait longtemps que je le cherche. Les étages changent tout le temps. Les gens aussi.");
    await say("Pia : Il y avait un monsieur avec une écharpe rouge. Il m'a aidée à chercher, une fois. Il y a très, très longtemps.");
    NPCS.donjon.splice(NPCS.donjon.indexOf(k), 1); CS.mons = [];
    await caption('Pia et Bouton se sont effacés.', 2600); await say("Elle cherchait son Écho depuis des années. Peut-être depuis toujours. Maintenant, ils sont ensemble.");
  }],
  83: ['veilleur', async a => {
    const n = actor('Veilleur Corvin', 'knight', a.x, a.y, 'down'); n.nolabel = false; NPCS.donjon.push(n); CS.cam = [a.x, a.y];
    await say("Veilleur Corvin : Chut. Tu n'as rien vu. Il y a une porte, là, que les autres Veilleurs ne connaissent pas. Je la garde pour moi.");
    await say("Veilleur Corvin : Elle mène à des réserves. De quoi soigner des grimpeurs blessés. Si la Cité l'apprend, elle la fermera.");
    const c = await menu([{ label: 'Garder le secret', value: 1, cls: 'center' }, { label: 'Le dire aux Veilleurs', value: 2, cls: 'center' }], { cols: 1, title: 'Le secret de Corvin' });
    vst().corvin = c === 1 ? 'garde' : 'dit'; NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1);
    await say(c === 1 ? 'Veilleur Corvin : Merci. Je m\'en souviendrai.' : "Veilleur Corvin : ... D'accord. Fais ce que tu crois juste. Moi aussi, je l'ai fait.");
  }],
  86: ['ald86', async a => {
    CS.cam = [a.x, a.y]; await say("Son nom, gravé sur la liste des Veilleurs. « Aldric, grimpeur, accueilli au 84e. Reparti vers le haut. Il a laissé sa place à un enfant blessé. »");
    await say("Il aurait pu redescendre. Il a laissé sa place.");
  }],
  88: ['veilleur2', async a => {
    const st = vst(); if (!st.corvin) return;
    if (st.corvin === 'garde') { const n = actor('Veilleur Corvin', 'knight', a.x, a.y, 'down'); n.nolabel = false; NPCS.donjon.push(n); CS.cam = [a.x, a.y]; healAll(); await say("Veilleur Corvin : Tu as tenu parole. Viens, la réserve est à toi aussi. Tes Échos sont soignés."); NPCS.donjon.splice(NPCS.donjon.indexOf(n), 1); }
    else { CS.cam = [a.x, a.y]; save.coins = (save.coins || 0) + 500; await say('Une capitaine des Veilleurs t\'attend. « Grâce à toi, la porte est fermée. Voici ta prime : 500 pièces. Corvin a été envoyé en bas. »'); await say('Tu ne le reverras pas.'); }
  }],
};
const AMB = [
  async () => { const c = DG.chests.find(c => !c.open); if (!c) return; emote(c, '!', 2200); await say('Une luciole se pose un instant sur un coffre, puis s\'envole.', 1600); },
  async () => { save.coins = (save.coins || 0) + 15; sfx('coinecho.wav', .3); await say('Une pièce brille entre deux pavés. 15 pièces de plus.', 1300); },
  async () => { await caption(pick(['Le vent passe. Il sent la pluie et le pain chaud.', 'Quelque part, une cloche sonne trois coups.', 'Tu entends rire, très loin. Un rire d\'enfant.', 'La brume se lève une seconde. Tu vois le ciel.']), 2400); },
  async () => { const m = lead(); m.hp = Math.min(stat(m, 'hp'), m.hp + Math.round(stat(m, 'hp') * .1)); emote(P, 'heart', 1200); await say(`Une plume tiède tombe sur ${nm(m)}. Il se sent mieux.`, 1400); },
  async () => { await say(pick(['Des dessins à la craie sur le mur : un soleil, une maison, un Écho qui sourit.', 'Une vieille gourde, vide. Quelqu\'un est passé ici avant toi.', 'Ton Écho de tête éternue. Il a l\'air très fier de lui.']), 1600); },
];
const VIEF = { hide: 0, trail: [], fol: null };
let folExtra = () => null; // autre compagnon de route (quetes.js) : renvoie son apparence
const folWho = () => vst().nell === 'suit' ? 'heroine' : folExtra();
function hapTick() {
  if (!DG || save.map !== 'donjon' || mode !== 'world' || lock || B || CS.cam) return;
  if (DG.vie !== DG.fl) {
    DG.vie = DG.fl; DG.hapS = null; DG.amb = null;
    const h = HAPS[DG.fl];
    if (h && !hapDone(h[0])) { const n = hapPerson(h[0]), s = n ? [n.x, n.y] : h[0].startsWith('fete') ? openSpot() : spotFar(); if (s) DG.hapS = { id: h[0], x: s[0], y: s[1], run: h[1], n }; }
    else if (Math.random() < VIE.ambient) DG.amb = tick + 400 + Math.floor(Math.random() * 900);
    if (vst().nell === 'suit' && DG.fl > 41 && DG.fl < 47) { const L = ["Nell : Il y a un coffre par là, je le sens. Les coffres ont une odeur. Si.", "Nell : Tu sais ce qui me manque ? Le pain de ma mère. Et ma mère, un peu.", "Nell : Je note tout. Étage " + DG.fl + " : moche, mais vivant.", "Nell : Merci de me laisser venir. Toute seule, j'aurais fait demi-tour au trente."]; script(() => say(L[DG.fl % L.length], 1800)); }
    return;
  }
  const h = DG.hapS;
  if (h && Math.abs(P.x - h.x) + Math.abs(P.y - h.y) <= 2) { DG.hapS = null; hapSet(h.id); return script(() => cin(async () => { if (h.n) { const dx = P.x - h.x, dy = P.y - h.y; h.n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down'; emote(h.n, '!', 900); await sleep(500); } await h.run(h); if (h.n && h.id === 'villageois') NPCS.donjon.splice(NPCS.donjon.indexOf(h.n), 1); })); }
  if (DG.amb && tick > DG.amb) { DG.amb = null; return script(pick(AMB)); }
}
// la compagne suit le joueur
function folTick() {
  if (!(DG && save.map === 'donjon' && folWho())) { VIEF.fol = null; VIEF.trail = []; return; }
  const t = VIEF.trail, last = t[t.length - 1];
  if (!last || last[0] !== P.x || last[1] !== P.y) { t.push([P.x, P.y, P.dir]); if (t.length > 3) t.shift(); }
  const tg = t.length > 1 ? t[0] : [P.x, P.y + 1, P.dir];
  const f = VIEF.fol ||= { px: tg[0] * 16, py: tg[1] * 16, dir: 'down', f: 1 };
  const dx = tg[0] * 16 - f.px, dy = tg[1] * 16 - f.py; if (Math.abs(dx) + Math.abs(dy) > 64) { f.px = tg[0] * 16; f.py = tg[1] * 16; }
  f.px += clamp(dx, -1.2, 1.2); f.py += clamp(dy, -1.2, 1.2); if (dx || dy) { f.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); f.f = [0, 1, 2, 1][Math.floor((f.px + f.py) / 8) % 4]; } else f.f = 1;
}
function folDraw() {
  const f = VIEF.fol, T = 16 * Z; if (!f || VIEF.hide || CS.cam) return;
  const x = Math.round(f.px * Z - cam.x), y = Math.round(f.py * Z - cam.y);
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x + T / 2, y + T * .88, T * .32, T * .12, 0, 0, 7); g.fill();
  drawChar(g, typeof qSkin === 'function' ? qSkin(folWho()) : 'heroine', f.dir, f.f, x, y - T, Z);
}
// Nell aide en combat
const _doMoveV = doMove;
doMove = async (side, key) => {
  const r = await _doMoveV(side, key);
  if (r) return r;
  if (side === 'me' && B?.floor && vst().nell === 'suit' && B.foe?.hp > 0 && Math.random() < .3) {
    const d = Math.max(1, Math.round(stat(B.foe, 'hp') * .05)); B.foe.hp = Math.max(1, B.foe.hp - d); sfx('kick.ogg', .3);
    await say(pick(['Nell lance un caillou. Bien visé !', 'Nell crie un truc très méchant. Ça marche.', 'Nell frappe avec sa carte roulée.']), 800);
  }
  return r;
};
// l'Écho soigné revient aider contre un gardien
const _battleV = battle;
battle = async o => {
  const st = save?.story;
  if (o?.boss && o.wild && st?.blesse && !st.blesseHelp && o.floor >= 10) {
    st.blesseHelp = 1; o.wild.hp = Math.round(o.wild.hp * .85);
    await say(`Un ${SP[st.blesse]?.name || 'Écho'} surgit de la brume en boitant un peu. C'est celui que tu as soigné ! Il mord le gardien et repart.`, 1800);
  }
  return _battleV(o);
};
// laisser quelqu'un en danger : on s'en souviendra
const _sayV = say;
say = (t, ...r) => { if (typeof t === 'string' && t.startsWith('Tu détournes les yeux') && save) vst().leftN = (vst().leftN || 0) + 1; return _sayV(t, ...r); };

// Bois des Silences : hallucinations sans danger réel
const HALU = { list: [], next: 0, mini: 0 };
function haluTick() {
  if (!(DG && save.map === 'donjon' && DG.fl === CFG.special.horreur && mode === 'world' && !lock && !B)) { if (HALU.list.length) HALU.list = []; return; }
  if (tick > HALU.next && HALU.list.length < 2) {
    HALU.next = tick + 500 + Math.floor(Math.random() * 600);
    const t = [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, -3]].map(([a, b]) => [P.x + a, P.y + b]).find(([x, y]) => walkable(x, y));
    if (t) { const sp = wpick(THEMES[DG.fl].pool); HALU.list.push({ sp, x: t[0], y: t[1], fx: t[0], fy: t[1], t: 1, face: 'left', nolabel: true, ghostA: .75, born: tick }); emote(HALU.list[HALU.list.length - 1], '!', 900); tone(70, .2, 'sawtooth', .05); }
  }
  for (const h of HALU.list) {
    if (tick % 40 === 0) { const dx = Math.sign(P.x - h.x), dy = Math.sign(P.y - h.y); if (walkable(h.x + dx, h.y)) mvMon(h, h.x + dx, h.y); else if (walkable(h.x, h.y + dy)) mvMon(h, h.x, h.y + dy); }
    if (Math.abs(h.x - P.x) + Math.abs(h.y - P.y) <= 1) {
      HALU.list.splice(HALU.list.indexOf(h), 1); gresil(380);
      return script(() => say(pick([`Tu frappes. Il n'y a rien. Il n'y a jamais rien eu.`, `${save.name} : Il était là ! Il était LÀ !`, 'Ton poing traverse la brume. Ton cœur cogne.']), 1400));
    }
  }
  if (tick % 1500 === 700) script(() => say(pick(['Respire. Ce n\'est que la brume.', 'Tes mains tremblent. Tu ne sais plus depuis quand.', "Plus tu montes, plus tu entends des choses. C'est normal. C'est normal ?"]), 1500));
  if (tick % 1300 === 1000 && !HALU.mini) {
    const c = $('#mini canvas'); if (c) { HALU.mini = 1; c.style.transform = 'scaleX(-1)'; c.style.filter = 'hue-rotate(140deg)'; setTimeout(() => { c.style.transform = ''; c.style.filter = ''; HALU.mini = 0; }, 2600); }
  }
}

// après la fausse fin : les Échos pleurent ensemble
async function pleurs() {
  const team = save.team.slice(0, 6); for (const m of team) await loadMon(m.id);
  await cin(async () => {
    CS.cam = [P.x, P.y]; const pos = [[-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [0, 2]];
    CS.mons = team.map((m, i) => ({ sp: m.id, x: P.x + pos[i][0], y: P.y + pos[i][1], fx: P.x, fy: P.y, t: 0, face: pos[i][0] > 0 ? 'left' : 'right', nolabel: true, sad: 1 }));
    for (const m of CS.mons) emote(m, 'dots', 3000); await sleep(1500);
    await say('Tes Échos se sont serrés les uns contre les autres. Ils pleurent. Tous. Sans bruit.');
    const left = team.map((m, i) => i);
    while (left.length) {
      const i = await menu(left.map(i => monOpt(team[i], i + 1)).concat({ label: 'Rester avec eux', value: 0, cls: 'center' }), { title: 'Réconforter qui ?' });
      if (!i) break; const k = i - 1, mm = CS.mons[k]; left.splice(left.indexOf(k), 1);
      hop(mm); emote(mm, 'heart', 1800); sfx('hop.ogg', .3);
      await say(pick([`Tu prends ${nm(team[k])} dans tes bras. Il arrête de trembler.`, `${nm(team[k])} pose sa tête contre ta main. Il soupire.`, `Tu murmures à ${nm(team[k])} que ça va aller. Tu ne sais pas si c'est vrai. Il te croit quand même.`]), 1400);
    }
    for (const m of CS.mons) { hop(m); emote(m, 'heart', 1600); } await sleep(1200);
    await say("Vous restez là, ensemble, jusqu'à ce que la nuit tombe. Demain, vous remonterez.");
  });
}
// stèle de Nell au village
function nellStone() {
  const m = MAPS.bourg; if (vst().nell !== 'morte' || m.objs.some(o => o.act === 'nell')) return;
  m.objs.push({ k: 'stone', x: 8, y: 14, act: 'nell', label: 'Stèle de Nell' }); prepMap(m);
}
BUILD_ACT.nell = async () => { await say("« Nell, cartographe. Elle a dessiné quarante-sept étages. La moitié est juste. » Des fleurs fraîches sont posées devant."); if (save.flags?.lina) await say('Quelqu\'un a ajouté au crayon : « Ça sonne bien, quarante-sept. »'); };
// réactions au village
for (const n of NPCS.bourg) if (n.id === 'vieux') { const base0 = n.lines; Object.defineProperty(n, 'lines', { get: () => { const st = save?.story || {}, base = typeof base0 === 'function' ? base0() : base0; return st.bastien ? [st.bastien === 'porte' ? "Vieil Armand : Bastien m'a tout raconté. Tu l'as porté sur ton dos jusqu'au portail. Tiens, je t'offre ma gratitude, et ce vieux conseil : ne monte jamais seul." : "Vieil Armand : Bastien est rentré en boitant, une Potion vide à la main. Merci de ne pas l'avoir laissé là-haut.", ...base] : st.nell === 'morte' ? ["Vieil Armand : La stèle, près de l'étang... Elle devait être courageuse, cette petite.", ...base] : base; }, set: v => {} }); }

// ---------- boucle et dessin
function vieTick() {
  if (!save?.team?.length) return;
  if (!VIEF.audited) { VIEF.audited = 1; skinAudit(); }
  if (!VIEF.skinOk && tick % 30 === 0 && skinBuild() === 0) VIEF.skinOk = 1;
  cafeTick(); folTick(); haluTick();
  if (mode !== 'world' || lock || B || FF.on) return;
  hapTick();
  const ko = save.team.filter(m => m.hp <= 0);
  if (!ko.length) vst().koTip = 0;
  else if (!vst().koTip && !inRun() && ['bourg', 'route', 'tour', 'nuit'].includes(save.map)) { vst().koTip = 1; return script(() => say(`${nm(ko[0])} est K.O. Ysolde soigne tous tes Échos gratuitement, dans sa maison à gauche du village. Le Veilleur Aubin aussi, au pied de la tour. Une potion ne suffit pas : il faut une Plume d'aube.`)); }
  if (tick % 30 === 0) nellStone();
  // les capacités de palier ne s'ouvrent plus toutes seules : ce sont des récompenses rares de la guilde (guilde.js)
  if (save.map === 'bourg' && vst().fake50 && !hapDone('pleurs') && !document.body.classList.contains('cine')) { hapSet('pleurs'); return script(pleurs); }
}
const _storyTickV = storyTick;
storyTick = function () { _storyTickV(); vieTick(); };
const _storyDrawV = storyDraw;
storyDraw = function () {
  _storyDrawV();
  folDraw(); cafeDraw();
  const T = 16 * Z; for (const h of HALU.list) { h.t = Math.min(1.25, h.t + .05); drawMob(h, [], T); }
};

// ---------- rechargement en plein combat : l'Écho sauvage garde ses blessures
const _storeV = store;
store = function () {
  if (save) { if (B?.wild && CURMOB?.id && !CURMOB.boss && DG) save.foeHold = { id: CURMOB.id, fl: DG.fl, hp: B.foe.hp, sp: B.foe.id, lvl: B.foe.lvl, bon: B.foe.bon, kd: B.foe.kd }; else if (!B) delete save.foeHold; }
  return _storeV();
};
const _buildV = buildFloor;
buildFloor = function (...a) {
  const r = _buildV(...a), h = save?.foeHold;
  if (h && DG && DG.fl === h.fl) { const o = DG.mobs.find(o => o.id === h.id); if (o && SP[h.sp]) { const m = mkMon(h.sp, h.lvl); m.bon = h.bon; m.kd = h.kd; m.hp = Math.max(1, h.hp); m.boosted = 1; o.keep = m; } delete save.foeHold; }
  return r;
};

// la halte prend la maison du monde où on est, même après un rechargement
const _placeH = place;
place = function (mapId, ...a) { if (mapId === 'halte') halteHouses(DG?.fl || save?.dun?.fl || 5); return _placeH(mapId, ...a); };

// ---------- navigation : grande carte (touche C ou clic sur la minicarte), panneau repliable, boussole du portail
DEFBINDS.w_map = 'c'; BINDNAMES.w_map = 'Grande carte'; SET.binds.w_map ||= 'c'; applySettings();
const BIG = { z: 0, ox: 0, oy: 0, iv: 0 };
const _openInfoM = openInfo;
openInfo = function (w) { return w === 'map' ? openBigMap() : _openInfoM(w); };
function openBigMap() {
  const m = map(), b = openWin('Carte : ' + (save.map === 'donjon' && DG ? `étage ${DG.fl}` : m.name), true, true);
  b.innerHTML = `<canvas class="bigmap"></canvas>
  <div class="maplg">${mapLegend()}</div><div class="hint" style="margin-top:6px">Molette pour zoomer, glisse pour déplacer.</div>
  <div class="zooms"><button class="btn" data-z="-1" type="button">Dézoomer</button><button class="btn" data-z="1" type="button">Zoomer</button><button class="btn" data-z="0" type="button">Centrer sur moi</button></div>`;
  const c = b.querySelector('canvas'); const dpr = devicePixelRatio || 1, cw = (b.clientWidth || 720) - 14, ch = Math.round(Math.min(cw * .6, innerHeight * .82 - 230)); c.style.width = cw + 'px'; c.style.height = ch + 'px'; c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr);
  const pl = miniPlan(m), fitK = Math.min(c.width / pl.width, c.height / pl.height);
  const ZS = [.5, 1, 2, 3, 4, 6, 8, 12], step = d => ZS[Math.max(0, Math.min(ZS.length - 1, ZS.indexOf(BIG.z) + d))]; // zooms entiers : pixels nets
  BIG.z = ZS.filter(z => z <= fitK).pop() || .5; BIG.dpr = dpr; BIG.ox = BIG.oy = null;
  const center = () => { const S = BIG.z * 4; BIG.ox = c.width / 2 - P.x * S; BIG.oy = c.height / 2 - P.y * S; };
  b.querySelectorAll('[data-z]').forEach(x => x.onclick = () => { const d = +x.dataset.z; if (!d) center(); else { BIG.z = step(d); center(); } });
  c.onwheel = e => { e.preventDefault(); const r = c.getBoundingClientRect(), mx = (e.clientX - r.left) * c.width / r.width, my = (e.clientY - r.top) * c.height / r.height, nz = step(e.deltaY < 0 ? 1 : -1); BIG.ox = mx - (mx - BIG.ox) * nz / BIG.z; BIG.oy = my - (my - BIG.oy) * nz / BIG.z; BIG.z = nz; };
  let drag = null; c.onpointerdown = e => { drag = [e.clientX, e.clientY, BIG.ox, BIG.oy]; c.setPointerCapture(e.pointerId); e.stopPropagation(); };
  c.onpointermove = e => { if (!drag) return; const r = c.getBoundingClientRect(), k = c.width / r.width; BIG.ox = drag[2] + (e.clientX - drag[0]) * k; BIG.oy = drag[3] + (e.clientY - drag[1]) * k; };
  c.onpointerup = () => drag = null;
  BIG.ox = (c.width - pl.width * BIG.z) / 2; BIG.oy = (c.height - pl.height * BIG.z) / 2;
  clearInterval(BIG.iv); BIG.iv = setInterval(() => { if (!c.isConnected || $('#win').classList.contains('hidden')) return clearInterval(BIG.iv); drawBig(c, pl); }, 60);
  drawBig(c, pl);
}
function drawBig(c, pl) {
  const x = c.getContext('2d'), S = BIG.z * 4, w = curW?.(), ox = Math.round(BIG.ox), oy = Math.round(BIG.oy), at = (tx, ty) => [ox + (tx + .5) * S, oy + (ty + .5) * S];
  const s = Math.max(1, Math.round(S * 1.5 / 10), Math.round(BIG.dpr)), big = s + 1, seen = o => !w?.fog || Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= w.fog, ic = (k, tx, ty, n = s) => mapIcon(x, k, ...at(tx, ty), n);
  x.imageSmoothingEnabled = false; x.fillStyle = '#0d1b22'; x.fillRect(0, 0, c.width, c.height); x.drawImage(pl, ox, oy, pl.width * BIG.z, pl.height * BIG.z);
  for (const o of map().objs) if (o.door) ic('door', o.x + o.door[0], o.y + o.door[1]);
  if (DG && save.map === 'donjon') {
    for (const ch of DG.chests) if (seen(ch)) ic('chest', ch.x, ch.y);
    for (const o of DG.mobs) if (!o.amb && seen(o)) ic(mobIcon(o), o.x, o.y, o.boss || o.gate ? big : s);
    ic('portal', ...DG.stairs, big);
  }
  for (const n of npcs()) ic(n.trainer && !save.flags[n.id] ? 'gate' : 'npc', n.x, n.y);
  const who = (skin, dir, tx, ty, col) => { const [X, Y] = at(tx, ty), s = big, u = s / 2; x.fillStyle = '#0d1b22'; x.fillRect(Math.round(X - 6 * s), Math.round(Y + 4 * s), 12 * s, 3 * s); x.fillStyle = col; x.fillRect(Math.round(X - 5 * s), Math.round(Y + 5 * s), 10 * s, s); drawChar(x, IMG['walk/' + skin] ? skin : SKINS[0], dir || 'down', 1, Math.round(X - 8 * u), Math.round(Y + 5 * s - 32 * u), u); };
  for (const o of Object.values(net.others)) if (o.map === netMap()) who(cosSkinOf(o), o.dir, o.px / 16, o.py / 16, '#efe4c8');
  who(cosMoi(), P.dir, P.x, P.y, Date.now() % 800 < 400 ? '#7fe7d2' : '#ffffff');
  const fs = 8 * Math.max(1, Math.round((innerWidth < 760 ? 1 : 1.5) * BIG.dpr)); x.font = `${fs}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = fs / 3; x.strokeStyle = '#0d1b22'; x.fillStyle = '#fff3d0'; x.lineJoin = 'round';
  for (const o of map().objs) if (o.door && o.label) { const [X, Y] = at(o.x + o.door[0], o.y + o.door[1]); x.strokeText(o.label, Math.round(X), Math.round(Y - 7 * s)); x.fillText(o.label, Math.round(X), Math.round(Y - 7 * s)); }
}
$('#mini canvas').style.cursor = 'zoom-in'; $('#mini canvas').title = 'Grande carte (C)';
$('#mini canvas').addEventListener('click', () => { if (mode === 'world' && !lock) openBigMap(); });
// panneau de droite repliable : on garde la minicarte, les boutons se rangent
const _renderSideV = renderSide;
renderSide = function () {
  _renderSideV(); const n = $('#side'); if (!n) return;
  const f = document.createElement('button'); f.className = 'btn fold'; f.type = 'button'; f.textContent = document.body.classList.contains('sidefold') ? 'Ouvrir le menu' : 'Replier le menu';
  f.onclick = () => { f.blur(); document.body.classList.toggle('sidefold'); localStorage.setItem('echos_fold', document.body.classList.contains('sidefold') ? '1' : '0'); renderSide(); };
  n.prepend(f);
};
document.head.insertAdjacentHTML('beforeend', '<style>body.sidefold #side>button:not(.fold){display:none}</style>');
if (localStorage.getItem('echos_fold') === '1') document.body.classList.add('sidefold');
renderSide();
// boussole : après 5 minutes de marche sans découvrir de nouvel endroit, une flèche au bord de l'écran montre le portail
let FLOORT = { key: '', t: 0, tip: 0, seen: new Set(), at: 0, mv: 0, pos: '' };
setInterval(() => {
  if (!DG || save?.map !== 'donjon' || mode !== 'world' || lock || curMenu || infoOpen()) return;
  const key = netMap(), F = FLOORT, pos = P.x + ',' + P.y, zone = (P.x >> 2) + ',' + (P.y >> 2);
  if (F.key !== key) { FLOORT = { key, t: 0, tip: 0, seen: new Set([zone]), mv: 0, pos }; return; }
  if (pos !== F.pos) { F.pos = pos; F.mv = 8; }
  if (!F.seen.has(zone)) { F.seen.add(zone); if (!F.tip) F.t = 0; return; } // nouvel endroit : il avance, on ne dit rien
  if (F.mv > 0) { F.mv--; F.t++; } // à l'arrêt, le temps ne compte pas
}, 1000);
function compassDraw() {
  if (!DG || save.map !== 'donjon' || mode !== 'world') return;
  if (FLOORT.key !== netMap() || FLOORT.t < 300) return;
  if (!FLOORT.tip && !lock) { FLOORT.tip = 1; script(() => say("Perdu ? La flèche violette au bord de l'écran montre le portail. Appuie sur C (ou clique la minicarte) pour la grande carte.")); }
  const T = 16 * Z, px = DG.stairs[0] * T - cam.x + T / 2, py = DG.stairs[1] * T - cam.y + T / 2, W = cv.width, H = cv.height, m = 40 * Math.max(1, Z / 3);
  const rc = $('#rcol')?.getBoundingClientRect(), r = cv.getBoundingClientRect(), right = rc ? (rc.left - r.left) * W / r.width - 10 : W - m;
  if (px > m && px < right && py > m && py < H - m) return;
  const cx = W / 2, cy = H / 2, ang = Math.atan2(py - cy, px - cx), k = Math.min((Math.cos(ang) > 0 ? right - m - cx : cx - m) / Math.abs(Math.cos(ang) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
  const ax = cx + Math.cos(ang) * k, ay = cy + Math.sin(ang) * k, s = 14 * Math.max(1, Z / 2.5) * (1 + Math.sin(tick / 9) * .12);
  g.save(); g.translate(ax, ay); g.rotate(ang); g.fillStyle = '#0d1b22'; g.beginPath(); g.moveTo(s * 1.5, 0); g.lineTo(-s, -s * 1.1); g.lineTo(-s * .4, 0); g.lineTo(-s, s * 1.1); g.fill();
  g.fillStyle = '#c4a8ff'; g.beginPath(); g.moveTo(s * 1.1, 0); g.lineTo(-s * .7, -s * .75); g.lineTo(-s * .2, 0); g.lineTo(-s * .7, s * .75); g.fill(); g.restore();
  const fs = 8 * Math.max(1, Math.round(4 * Z / 8)); g.font = `${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0d1b22'; g.fillText('Portail', ax - Math.cos(ang) * s * 2.4 + 1, ay - Math.sin(ang) * s * 2.4 + 1); g.fillStyle = '#e4d6ff'; g.fillText('Portail', ax - Math.cos(ang) * s * 2.4, ay - Math.sin(ang) * s * 2.4); g.textBaseline = 'bottom';
}
const _storyDrawC = storyDraw;
storyDraw = function () { _storyDrawC(); compassDraw(); };
// porte : première fois près d'un bâtiment, on explique
setInterval(() => {
  if (!save?.team?.length || mode !== 'world' || lock || msg || save.flags?.doorTip) return;
  const o = map().objs?.find(o => o.door && o.label && Math.abs(o.x + o.door[0] - P.x) + Math.abs(o.y + o.door[1] - P.y) <= 3);
  if (o) { save.flags.doorTip = 1; script(() => say(`La flèche turquoise montre la porte. Clique dessus, ou marche dedans, pour entrer. Le panneau dit ce que c'est : ici, « ${o.label} ».`)); }
}, 700);

// ---------- gardiens : on prévient avant (phase 2, pas de fuite) et on chiffre ce qu'on perdrait
function lossText() {
  if (!save.snap) return 'rien : tu n\'es pas dans une ascension.';
  const s = JSON.parse(save.snap), all = x => [...(x.team || []), ...(x.box || [])], ids = new Set(all(s).map(m => m.uid || m.id + m.lvl));
  const caught = all(save).length - all(s).length, lv = all(save).reduce((a, m) => a + m.lvl, 0) - all(s).reduce((a, m) => a + m.lvl, 0);
  const items = Object.entries(save.bag || {}).reduce((a, [k, n]) => a + Math.max(0, n - (s.bag?.[k] || 0)), 0), coins = Math.max(0, (save.coins || 0) - s.coins), kept = Math.floor(coins * (save.home?.coffrefort ? .5 : .25));
  return `${coins} pièce(s) gagnée(s) (tu en garderais ${kept}), ${Math.max(0, items)} objet(s), ${Math.max(0, lv)} niveau(x) et ${Math.max(0, caught)} Écho(s) capturé(s) depuis ${save.ckpt ? "le dernier palier" : "l'entrée de la tour"}.`;
}
const _mobFightB = mobFight;
mobFight = async o => {
  if (o.boss && !o.warned && DG) {
    const ko = save.team.filter(m => m.hp <= 0).length, w = WORLDS.find(w => w.boss.fl === DG.fl);
    await say(`Gardien de l'étage ${DG.fl}. Il est plus fort que tout ce que tu as croisé : à la moitié de ses PV, il change de phase${w ? ' et frappe plus fort' : ''}, et il peut appeler de l'aide. On ne fuit pas un gardien.`);
    await say(`Si toute ton équipe tombe, tu perds : ${lossText()}${ko ? ` Attention, ${ko} de tes Échos sont déjà K.O.` : ''}`);
    const c = await menu([{ label: 'Combattre', value: 1, cls: 'c-red center' }, { label: 'Pas encore, je me prépare', value: 0, cls: 'center' }], { cols: 2, title: 'Affronter le gardien ?' });
    if (!c) { o.rest = tick + 300; o.hold = 1; return say('Le gardien ne bouge pas : il t\'attendra.', 1200); }
    o.warned = 1;
  }
  return _mobFightB(o);
};

// ---------- gains lisibles tout de suite : pièces, objets, captures s'affichent en petites bulles près de la carte
const GAIN = { c: null, b: null, d: null };
setInterval(() => {
  if (!save?.team?.length) return;
  const c = save.coins || 0, b = { ...(save.bag || {}) }, d = Object.values(save.dex || {}).filter(v => v >= 3).length, out = [];
  if (GAIN.c != null) {
    if (c < GAIN.c) out.push([`${c - GAIN.c} pièces`, '#f0998a']); // les gains s'affichent en grand, au centre (ambiance.js)
    if (d > GAIN.d) out.push([`+${d - GAIN.d} capture${d - GAIN.d > 1 ? 's' : ''} au carnet`, '#7fe7d2']);
  }
  GAIN.c = c; GAIN.b = b; GAIN.d = d;
  if (!out.length) return;
  updateHUD(true);
  const card = $('#party .hcard'); if (!card) return; const r = card.getBoundingClientRect();
  out.slice(0, 4).forEach(([t, col], i) => {
    const el = Object.assign(document.createElement('div'), { textContent: t });
    el.style.cssText = `position:fixed;left:${r.right + 8}px;top:${r.top + 30 + i * 20}px;z-index:30;color:${col};font-size:12px;text-shadow:0 2px 0 #000,0 0 4px #000;pointer-events:none;transition:transform 1.8s ease-out,opacity 1.8s ease-in`;
    document.body.append(el); requestAnimationFrame(() => { el.style.transform = 'translateY(-26px)'; el.style.opacity = '0'; }); setTimeout(() => el.remove(), 2000);
  });
}, 300);

// ---------- après un palier : on peut repartir tout de suite sans retraverser le village
const _victoryV = victory;
victory = async fl => {
  const r = await _victoryV(fl);
  if (fl < CFG.floors && fl !== CFG.special.ville && fl !== 50 && !DG && save.ckpt === fl && save.map === 'bourg') {
    const go = await menu([{ html: `<span>Continuer la montée<small>Étage ${fl + 1}, tes Échos sont soignés</small></span>`, value: 1, cls: 'gold center' }, { html: '<span>Rester au village<small>Tu reprendras à l\'étage ' + (fl + 1) + ' par la porte de la tour</small></span>', value: 0, cls: 'center' }], { cols: 1, title: 'Et maintenant ?' });
    if (go) { startRun(); music(null); await goFloor(fl + 1); }
  }
  return r;
};

// ---------- voyage rapide : maison, village, Nocturne, même depuis la tour
SIDE.splice(SIDE.length - 1, 0, ['voy', 'Voyager']);
DEFBINDS.w_voy = 'v'; BINDNAMES.w_voy = 'Voyager'; SET.binds.w_voy ||= 'v'; applySettings(); renderSide();
async function openTravel() {
  const run = !!(save.dun || save.snap || save.map === 'halte' || save.map === 'donjon'), back = (save.ckpt || 0) + 1;
  const aw = !run && save.away && save.away.cy === (save.cycle || 0) && save.away.fl > (save.ckpt || 0) ? save.away.fl : 0;
  const dest = [
    ...(aw ? [{ html: `<span>Retour à l'étage ${aw}<small>${esc(THEMES[aw]?.name || '')}, tu repars du début de l'étage</small></span>`, value: 'etage', cls: 'gold center' }] : []),
    { html: '<span>Ta maison<small>Cendrebourg</small></span>', value: 'maison', cls: 'center' },
    { html: '<span>Le village<small>Au pied de la tour</small></span>', value: 'bourg', cls: 'center' },
    ...(save.flags?.ville ? [{ html: '<span>Nocturne<small>La ville du 30e étage</small></span>', value: 'nuit', cls: 'center' }] : []),
    { label: 'Rester ici', value: 0, cls: 'center' }].filter(d => d.value !== save.map);
  const c = await menu(dest, { cols: 1, def: 0, title: run ? `Quitter la tour ? (étage ${save.dun?.fl || DG?.fl || ''})` : 'Voyager' });
  if (!c) return;
  if (c === 'etage') {
    if (!save.team.some(m => m.hp > 0)) return say("Tes Échos sont trop faibles. Soigne-les d'abord.");
    save.away = null; startRun(); music(null); sfx('temple_bell.mp3', .3); return goFloor(aw);
  }
  if (run) {
    const ok = await menu([{ html: `<span>Oui, sortir<small>Tu gardes tes objets, pièces, niveaux et Échos. Le bouton Voyager te ramènera au début de l'étage ${save.dun?.fl || DG?.fl || back}.</small></span>`, value: 1, cls: 'gold center' }, { label: 'Non', value: 0, cls: 'center' }], { cols: 1, title: 'Sortir de la tour' });
    if (!ok) return;
    const fl = save.dun?.fl || DG?.fl || 0, total = (save.cycle || 0) * CFG.floors + fl;
    if (total > (save.best || 0)) { save.best = total; netRecord(); }
    save.snap = null; save.dun = null; save.run = {}; DG = null;
    if (fl > (save.ckpt || 0)) save.away = { fl, cy: save.cycle || 0 };
  }
  sfx('temple_bell.mp3', .3);
  if (c === 'nuit') await goCity();
  else await fade(() => c === 'maison' ? place('maison', 5, 8, 'up') : place('bourg', 18, 8, 'down'));
  music(mapMusic());
  if (run) await say(`Tu sors de la tour avec ce que tu as gagné. La prochaine fois, tu repars de l'étage ${back}, ou de l'étage ${save.away?.fl || back} avec le bouton Voyager.`);
}
const _openInfoT = openInfo;
openInfo = w => w === 'voy' ? script(openTravel) : _openInfoT(w);

// Échos d'Aubrume : le guide du premier jour. Un fil de points dorés au sol, une consigne à la fois.
// Il ne verrouille jamais rien : on peut tout faire dans le désordre, le passer, ou partir vers la tour.
// Sauvegarde : save.guide = { e: étape, f: faits } existe seulement pour une nouvelle partie (ou « Revoir le guide »). Absent : rien ne change.
const GUIDE = [
  { t: 'Marcher', d: "Clique sur une case : tu y vas tout seul. ZQSD sert aux petits pas. Suis les points dorés jusqu'à la place.", ok: () => save.map === 'bourg' && P.y >= 18, ou: { bourg: [12, 18] } },
  { t: 'Parler', d: 'Clique sur Pim, près de la fontaine. Tous les habitants ont quelque chose à dire.', fait: 'pim', ou: { bourg: () => { const n = NPCS.bourg.find(n => n.id === 'vb_pim'); return [n.x, n.y, 1]; } } },
  { t: 'Rentrer chez toi', d: 'Clique sur la porte de ta maison pour entrer. Ça marche avec toutes les portes.', ok: () => save.map.startsWith('maison'), ou: { bourg: [18, 7, 1] } },
  { t: 'Dormir', d: 'Clique sur ton lit. Une sieste remet tes Échos en forme.', fait: 'lit', ou: { maison: () => gPorte('lit'), bourg: [18, 7, 1] } },
  { t: 'Ton sac', d: () => `Ouvre le Sac (touche ${gTouche('bag')}). Potions, lanternes : tout est dedans.`, fait: 'bag', ou: {} },
  { t: 'Ton équipe', d: () => `Ouvre l'Équipe (touche ${gTouche('team')}). Le premier Écho de la liste part au combat.`, fait: 'team', ou: {} },
  { t: 'La carte', d: 'Appuie sur C, ou clique sur la minicarte. Jaune : coffre. Rouge : Écho. Violet : portail.', fait: 'map', ou: {} },
  { t: 'Soigner un Écho K.O.', d: "La maison d'Ysolde. Un Écho K.O. se relève ici, gratuitement. Frappe à sa porte.", fait: 'ysolde', ou: { bourg: [6, 7, 1] } },
  { t: 'Trouver ton père', d: 'La Route 1 part au nord. La Tour de Brume est au bout. La suite est à toi.', ok: () => ['route', 'tour'].includes(save.map), ou: { bourg: [11, 1] } },
];
const GD = { pts: [], cle: '', t0: 0, fin: 0, el: null, dit: '' };
const gTouche = k => keyName(SET.binds['w_' + k]).toUpperCase();
const gPorte = act => { const l = Object.keys(map().doors).filter(d => map().doors[d] === act).map(d => [...d.split(',').map(Number), 1]).map(d => [d, findPath(...d)]).filter(d => d[1]).sort((a, b) => a[1].length - b[1].length); return l[0]?.[0]; };
const gActif = () => save?.guide && save.guide.e < GUIDE.length && save.team?.length;
function guideStart() { save.guide = { e: 0, f: {} }; GD.cle = ''; GD.fin = 0; store(); }
function guideStop() { delete save.guide; store(); GD.pts = []; guideVue(); }
function gFait(k) { if (gActif()) save.guide.f[k] = 1; }
// le chemin repart de tes pieds à chaque case : les points derrière toi s'éteignent
function guideFil() {
  const s = GUIDE[save.guide.e]; let o = s.ou[save.map]; const cle = save.guide.e + save.map + P.x + ',' + P.y; if (cle === GD.cle) return; if (typeof o === 'function') o = o();
  if (!o && s.ou.bourg && map().inside && map().warp) for (let x = 0, y = map().h - 1; x < map().w; x++) if (walkable(x, y)) { o = [x, y]; break; } // dans une maison : d'abord la sortie
  const neuf = GD.but !== save.guide.e + save.map; GD.cle = cle; GD.but = save.guide.e + save.map; if (neuf) GD.t0 = tick;
  const p = o && findPath(o[0], o[1], !!o[2]); GD.pts = [];
  GD.but2 = o?.[2] ? [o[0], o[1]] : null; if (!p?.length) return; let [a, b] = [P.x, P.y]; for (const [x, y] of p) { GD.pts.push([(a + x) / 2, (b + y) / 2], [x, y]); a = x; b = y; }
  GD.pts.shift();
}
function guideTick() {
  if (!gActif() || mode !== 'world' || INTRO.on || FF.on || Q.play) return guideVue();
  if (!lock && !msg) { const g = save.guide, s = GUIDE[g.e]; if (['route', 'tour', 'donjon'].includes(save.map)) g.e = GUIDE.length - 1;
    if (s.fait ? g.f[s.fait] : s.ok()) { if (!infoOpen()) { g.e++; sfx('ok.ogg', .35); GD.cle = ''; if (g.e >= GUIDE.length) { delete save.guide; GD.pts = []; } store(); } } }
  if (gActif() && tick % 6 === 0) guideFil(); guideVue();
}
function guideVue() {
  const on = gActif() && mode === 'world' && !msg && !curMenu && !infoOpen() && !lock && !INTRO.on && !battleOpen() && !$('#floortitle')?.getAnimations?.().some(a => a.playState === 'running');
  if (!GD.el) { if (!on) return; GD.el = Object.assign(document.createElement('div'), { id: 'guide', className: 'frame' }); document.body.append(GD.el); }
  GD.el.classList.toggle('on', !!on); if (!on) return; const s = GUIDE[save.guide.e], d = typeof s.d === 'function' ? s.d() : s.d; if (GD.dit === save.guide.e + d) return; GD.dit = save.guide.e + d;
  GD.el.innerHTML = `<small>Premier jour, ${save.guide.e + 1} sur ${GUIDE.length}</small><b>${esc(s.t)}</b><p>${esc(d)}</p><button type="button" class="btn">Passer le guide</button>`;
  GD.el.querySelector('button').onclick = e => { e.currentTarget.blur(); guideStop(); };
}
// points de lumière au sol, allumés l'un après l'autre, puis une lueur court vers le but
function guideDessin(T) {
  if (!gActif() || (!GD.pts.length && !GD.but2)) return; const n = Math.min(GD.pts.length, (tick - GD.t0) / 3), z = Z;
  for (let i = 0; i < n; i++) {
    const [x, y] = GD.pts[i], a = Math.min(1, n - i) * (i < 2 ? .5 + i * .25 : 1), k = Math.max(0, 1 - Math.abs(((tick / 5) % (GD.pts.length + 14)) - i) / 4), X = Math.round(x * T - cam.x + T / 2), Y = Math.round(y * T - cam.y + T * .72 - k * z);
    g.globalAlpha = a * .4; g.fillStyle = '#2a1c08'; g.fillRect(X - z, Y + 2 * z, 3 * z, z);
    g.globalAlpha = a * (.22 + k * .4); g.fillStyle = '#ffcf6a'; g.fillRect(X - 3 * z, Y - z, 7 * z, 3 * z); g.fillRect(X - z, Y - 3 * z, 3 * z, 7 * z);
    g.globalAlpha = a * (.8 + k * .2); g.fillStyle = k > .4 ? '#fff6d0' : '#f4c95c'; g.fillRect(X - z, Y, 3 * z, z); g.fillRect(X, Y - z, z, 3 * z); if (k > .6) { g.fillStyle = '#ffffff'; g.fillRect(X, Y, z, z); }
  }
  if (GD.but2 && n >= GD.pts.length) { const [x, y] = GD.but2, X = Math.round(x * T - cam.x + T / 2), Y = Math.round(y * T - cam.y - T * .9 + Math.sin(tick / 14) * 2 * z); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { g.fillStyle = '#2a1c08'; g.fillRect(X - (4 - i) * z, Y + i * z, (9 - i * 2) * z, 2 * z); } for (let i = 0; i < 3; i++) { g.fillStyle = '#f4c95c'; g.fillRect(X - (3 - i) * z, Y + i * z, (7 - i * 2) * z, z); } }
  g.globalAlpha = 1;
}
// branchements
for (const id of ['bourg', 'maison', 'maison2', 'vi_epicerie', 'vi_veillee']) { const m = MAPS[id]; if (!m) continue; const e = m.ents; m.ents = (l, T) => { e?.(l, T); if (save.map === id && gActif()) { l.push({ y: -1e8, fn: guideDessin }); } }; }
{ const t = storyTick; storyTick = () => { t(); guideTick(); }; }
{ const o = openInfo; openInfo = function (w) { gFait(w); return o(w); }; $('#mini canvas').addEventListener('click', () => gFait('map')); }
{ const s = say; say = function (t, ...a) { if (gActif() && typeof t === 'string') { if (t.startsWith('Pim :')) gFait('pim'); if (t.startsWith('Tu fais une sieste')) gFait('lit'); if (t.startsWith("C'est la maison d'Ysolde") || t.startsWith('Ysolde :')) gFait('ysolde'); } return s(t, ...a); }; }
{ const o = openSettings; openSettings = function () {
  const r = o(), b = $('#win .wbody'); if (b?.querySelector('.rejoue') && save?.team?.length && mode === 'world' && !DG && !battleOpen() && !b.querySelector('[data-guide]')) { const x = Object.assign(document.createElement('button'), { className: 'btn center', type: 'button', textContent: gActif() ? 'Passer le guide' : 'Revoir le guide' }); x.dataset.guide = 1; x.onclick = () => { closeWin(); gActif() ? guideStop() : guideStart(); }; b.querySelector('.rejoue').append(x); }
  return r; }; }
document.head.insertAdjacentHTML('beforeend', `<style>
#guide{position:fixed;left:50%;top:12px;translate:-50% 0;width:min(440px,calc(100vw - 540px));min-width:280px;z-index:3;padding:10px 14px 12px;color:var(--encre);background:var(--page);display:none}
#guide.on{display:block;animation:guide .3s steps(5)}
@keyframes guide{from{opacity:0;transform:translateY(-8px)}}
#guide small{display:block;font-size: 16px;line-height: 1.2;color:var(--encre2)}
#guide b{display:block;font-size:16px;line-height:1.5}
#guide p{margin:2px 0 8px;font-size:16px;line-height:1.35}
#guide .btn{font-size: 16px;padding:4px 8px;min-height:0;width:auto}
</style>`);

// Échos d'Aubrume : lien avec le serveur, copies de la partie et application Windows. Chargé en dernier.
// La partie vit d'abord sur ce PC (localStorage). En plus : un fichier quand c'est l'application, et une copie en ligne retrouvée avec une clé.
// Rien n'écrase jamais une autre partie en silence : si deux parties diffèrent, le joueur choisit, et l'autre est gardée de côté.
const NATIF = window.AUBRUME_APPLI || null; // fourni par l'application (appli/page/appli.js), absent sur le site
const LS = window.BRUT || { lis: k => localStorage.getItem(k), mets: (k, v) => localStorage.setItem(k, v) }; // en anglais, la partie sur le disque reste en français
const SV = { m: { base: 0, sale: 0, t: 0, ...(() => { try { return JSON.parse(localStorage.getItem('echos_copie')) || {}; } catch { return {}; } })() }, autre: null, enCours: 0, vu: 0, err: 0, der: null };
const svMeta = o => { Object.assign(SV.m, o); localStorage.setItem('echos_copie', JSON.stringify(SV.m)); };
const svCle = () => { let k = localStorage.getItem('echos_cle'); if (!/^[A-HJ-NP-Z2-9]{20}$/.test(k || '')) { k = [...crypto.getRandomValues(new Uint8Array(20))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x & 31]).join(''); localStorage.setItem('echos_cle', k); } return k; };
const svPC = () => { let k = localStorage.getItem('echos_pc'); if (!k) localStorage.setItem('echos_pc', k = Math.random().toString(36).slice(2, 12) + Date.now().toString(36)); return k; }; // ce PC : une réponse perdue en fermant ne passe plus pour un autre joueur
const svJolie = k => k.match(/.{5}/g).join('-');
const svPartie = () => { const s = LS.lis(SAVE_KEY); try { const o = JSON.parse(s); return o?.team?.length ? { s, name: o.name, best: o.best || 0, lvl: Math.max(...o.team.map(m => m.lvl || 0)) } : null; } catch { return null; } };
const svPost = o => fetch('/sauve', { method: 'POST', body: JSON.stringify({ k: svCle(), pc: svPC(), ...o }) }).then(r => r.ok ? r.json() : { err: r.status });

// ---------- écriture sur le PC : fichier de l'application, une seconde après la dernière sauvegarde
let svT = 0;
function svFichier(nom = '') { clearTimeout(svT); svT = 0; const p = svPartie(); if (!NATIF || !p) return Promise.resolve(); return NATIF.garde(JSON.stringify({ v: 1, t: SV.m.t || Date.now(), base: SV.m.base, pc: svPC(), cle: svCle(), save: p.s }), nom).catch(e => console.warn('fichier de sauvegarde', e)); }
if (!DEV) {
  const _storeL = store; store = function () {
    _storeL(); if (!save?.team?.length) return; const s = LS.lis(SAVE_KEY); if (s === SV.der) return; const premier = SV.der === null; SV.der = s; localStorage.removeItem('echos_vide');
    if (premier && s === SV.ini) return; svMeta({ sale: 1, t: Date.now() }); if (NATIF && !svT) svT = setTimeout(svFichier, 1000);
  };
  SV.ini = LS.lis(SAVE_KEY);
  addEventListener('pagehide', () => { if (svT) svFichier(); svEnvoie(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (svT) svFichier(); svEnvoie(); } });
}
// la partie effacée au menu est gardée de côté, dans le fichier des copies ou dans le navigateur
function svEfface() { const p = svPartie(); if (p) { LS.mets('echos_avant', p.s); svFichier('avant-nouvelle-partie'); } localStorage.setItem('echos_vide', '1'); }

// ---------- copie en ligne
async function svEnvoie(force) {
  const p = svPartie(); if (DEV || !p || !net.on || SV.enCours || SV.autre && !force || !SV.m.sale && !force) return; SV.enCours = 1; const t = SV.m.t;
  try { const r = await svPost({ a: 'mets', s: p.s, base: SV.m.base, force: force ? 1 : 0 }); SV.err = r.err ? 1 : 0; if (r.ok) { SV.vu = Date.now(); SV.autre = null; svMeta({ base: r.t, sale: SV.m.t === t ? 0 : 1 }); svFichier(); } else if (r.conflit) SV.autre = r.conflit; } catch { SV.err = 1; } finally { SV.enCours = 0; }
}
// à chaque connexion : le serveur a-t-il notre copie, une plus récente faite ailleurs, ou plus rien (il a redémarré) ?
async function svVerifie() {
  if (DEV || SV.enCours) return; if (!svPartie() && !localStorage.getItem('echos_cle')) return; SV.enCours = 1; let r = null;
  try { r = await svPost({ a: 'voir' }); } catch {} finally { SV.enCours = 0; } if (!r || r.err) return;
  if (r.rien) { svMeta({ base: 0, sale: 1 }); return svEnvoie(); } if (r.t === SV.m.base || r.moi) { SV.vu = Date.now(); svMeta({ base: r.t }); return svEnvoie(); }
  SV.autre = r; const p = svPartie(); if (p && r.name === p.name && r.best === p.best && r.lvl === p.lvl) { /* peut-être la même, dont on a perdu le suivi */ const q = await svPost({ a: 'prends' }).catch(() => null); if (q?.s === p.s) { SV.autre = null; svMeta({ base: q.t, sale: 0 }); } } svAffiche();
}
// met une partie à la place de celle de ce PC, après l'avoir rangée, puis relance le jeu
async function svPrend(s, meta = {}) {
  let o; try { o = JSON.parse(s); } catch {} if (!o || typeof o.name !== 'string' || !Array.isArray(o.team) || !o.team.length || !o.team.every(m => SP[m?.id])) return false;
  const p = svPartie(); if (p && p.s !== s) { LS.mets('echos_avant', p.s); await svFichier('avant-remplacement'); }
  store = () => {}; LS.mets(SAVE_KEY, s); localStorage.removeItem('echos_vide'); svMeta({ base: 0, sale: 1, t: Date.now(), ...meta }); await svFichier(); location.reload(); return true;
}
const svJour = t => new Date(t).toLocaleString(langue(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
async function svChoisir() {
  const r = SV.autre, p = svPartie(); if (!r) return; const carte = (q, t, v) => `<button class="btn papier" type="button" data-v="${v}"><span><b>${t}</b><small>${esc(q.name)}</small><small>Record étage ${q.best || 0}</small><small>Meilleur Écho niveau ${q.lvl || 0}</small>${q.t ? `<small>${svJour(q.t)}</small>` : ''}</span></button>`;
  const b = openWin('Deux parties', true); b.innerHTML = `<div class="svdeux"><p>Tu as joué ailleurs avec la même clé. Choisis celle à garder ici. L'autre est mise de côté, elle n'est pas effacée.</p><div class="duo2">${p ? carte({ ...p, t: SV.m.t }, 'Sur ce PC', 'ici') : ''}${carte(r, 'En ligne', 'la')}</div><p class="hint svmsg" role="status"></p></div>`; $('#win').dataset.kind = 'info';
  const dit = t => b.querySelector('.svmsg').textContent = t;
  b.querySelectorAll('[data-v]').forEach(x => x.onclick = async () => { dit('Un instant...'); if (x.dataset.v === 'ici') { const q = await svPost({ a: 'prends' }).catch(() => null); if (q?.s) LS.mets('echos_avant', q.s); await svEnvoie(1); if (SV.autre) return dit('Le serveur ne répond pas. Réessaie dans un moment.'); closeWin(); svAffiche(); return; } const q = await svPost({ a: 'prends' }).catch(() => null); if (!q?.s || !await svPrend(q.s, { base: q.t, sale: 0 })) dit('Impossible de lire cette partie. La tienne n\'a pas bougé.'); });
}
function svAffiche() { // sur l'écran titre seulement : jamais de question pendant qu'on joue
  let x = $('#svavis'); const la = SV.autre && mode === 'title' && !$('#title').classList.contains('hidden'); if (!la) { x?.remove(); return; } if (x) return;
  x = Object.assign(document.createElement('button'), { id: 'svavis', type: 'button', className: 'btn papier', textContent: 'Une autre partie à toi est en ligne' }); x.onclick = () => svChoisir(); $('#title').append(x);
}
setInterval(() => { svAffiche(); if (mode !== 'title') svEnvoie(); }, 60000);

// la lanterne du chargement s'efface quand les images du jeu sont là
Promise.race([ENT.charge, new Promise(r => setTimeout(r, 9000))]).then(() => { const s = $('#seuil'); if (s) { s.style.opacity = 0; setTimeout(() => s.remove(), 450); } });

// ---------- état du lien, dit en clair
function lienTexte() {
  if (net.on) return ''; const s = (performance.now() - (net.t0 || 0)) / 1000; if (net.etat === 'perdu') return 'Hors ligne, nouvel essai en cours';
  return s < 5 ? 'Connexion au serveur' : s < 75 ? 'Le serveur se réveille, une minute au plus' : 'Serveur injoignable, tu joues en solo';
}
{
  let avant = null, coupe = 0, dit = false; const jeu = () => mode === 'world' && !INTRO.on && !FF.on;
  setInterval(() => {
    const t = lienTexte(), e = $('#mini .online'); if (t && e && e.textContent !== t) e.textContent = t;
    if (net.on !== avant) {
      if (net.on) { if (dit && jeu()) gain('De retour en ligne', 'aide'); dit = false; svVerifie(); } else if (avant) { net.etat = 'perdu'; net.t0 = coupe = performance.now(); } renderChat(); avant = net.on;
    }
    if (!net.on && coupe && performance.now() - coupe > 8000) { coupe = 0; net.others = {}; if (jeu()) { dit = true; gain('Connexion perdue, tu continues en solo', 'aide'); } } // petite coupure : on ne dit rien
  }, 700);
}

// ---------- Réglages : sauvegarde, et fenêtre du jeu dans l'application
const svHeure = t => new Date(t).toLocaleTimeString(langue(), { hour: '2-digit', minute: '2-digit' });
const svEtat = () => !svPartie() ? 'Aucune partie sur ce PC pour le moment.' : SV.autre ? 'Une autre partie à toi est en ligne. Choisis laquelle garder.' : SV.vu && !SV.m.sale ? `Gardée sur ce PC. Copie en ligne à ${svHeure(SV.vu)}.` : net.on ? 'Gardée sur ce PC. La copie en ligne part dans la minute.' : 'Gardée sur ce PC. La copie en ligne partira au retour du serveur.';
function svTelecharge() { const p = svPartie(); if (!p) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 1, t: SV.m.t || Date.now(), save: p.s })], { type: 'application/json' })); a.download = `echos-aubrume-etage-${p.best}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const _openSettingsL = openSettings; openSettings = function () {
  const r = _openSettingsL(), b = $('#win .wbody'), z = b?.querySelector('.setw section'); if (!z || DEV) return r;
  const d = document.createElement('div'); d.className = 'svreg'; const p = !!svPartie();
  d.innerHTML = (NATIF ? `<h3>Application</h3><div class="speeds"><button class="btn" data-sv="plein">${NATIF.estPlein ? 'Fenêtre' : 'Plein écran'}</button><button class="btn" data-sv="maj">Chercher une mise à jour</button>${mode === 'world' ? '<button class="btn" data-sv="quitte">Quitter le jeu</button>' : ''}</div><p class="hint">F11 ou Alt + Entrée change aussi l'affichage.</p>` : '')
    + `<h3>Sauvegarde</h3><p class="hint svetat">${svEtat()}</p><div class="speeds">${SV.autre ? '<button class="btn" data-sv="choix">Choisir ma partie</button>' : ''}${p ? '<button class="btn" data-sv="cle">Voir ma clé</button>' : ''}<button class="btn" data-sv="entre">Entrer une clé</button>${NATIF ? '<button class="btn" data-sv="dossier">Dossier des copies</button>' : p ? '<button class="btn" data-sv="sort">Enregistrer un fichier</button>' : ''}<button class="btn" data-sv="lit">Ouvrir un fichier</button>${LS.lis('echos_avant') ? '<button class="btn" data-sv="avant">Partie mise de côté</button>' : ''}</div><div class="svz"></div><p class="hint svmsg" role="status">La clé retrouve ta partie sur un autre PC, sur le site comme dans l'application.</p>`;
  z.prepend(d); const dit = t => d.querySelector('.svmsg').textContent = t, zone = d.querySelector('.svz');
  const A = {
    plein: () => NATIF.plein(!NATIF.estPlein).then(() => openSettings()), quitte: () => { store(); NATIF.quitte(); }, dossier: () => NATIF.dossier(), choix: () => svChoisir(), sort: () => svTelecharge(), maj: () => { dit('Recherche...'); majCherche(1).then(v => dit(v === null ? 'Impossible de vérifier pour le moment.' : v ? 'Une version est prête sur l\'écran titre.' : 'Tu as la dernière version.')); },
    cle: () => { zone.innerHTML = `<input class="svcle" readonly value="${svJolie(svCle())}" aria-label="Ma clé">`; const i = zone.firstChild; i.select(); svEnvoie(); navigator.clipboard?.writeText(i.value).then(() => dit('Clé copiée. Garde-la pour toi : elle ouvre ta partie.')).catch(() => dit('Garde-la pour toi : elle ouvre ta partie.')); },
    entre: () => { zone.innerHTML = '<input class="svcle" maxlength="30" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" aria-label="Clé"><button class="btn" type="button">Retrouver</button>'; const [i, ok] = zone.children; i.focus(); const va = async () => {
      const k = i.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-HJ-NP-Z2-9]{20}$/.test(k)) return dit('Une clé fait vingt signes. Vérifie ce que tu as tapé.'); if (!net.on) return dit('Le serveur ne répond pas. Réessaie dans un moment.'); dit('Recherche...');
      const q = await svPost({ a: 'prends', k }).catch(() => null); if (!q || q.err) return dit('Le serveur ne répond pas. Réessaie dans un moment.'); if (q.rien) return dit('Aucune copie avec cette clé. Ouvre le jeu sur l\'autre PC, il la renverra.'); const vieille = svCle(); localStorage.setItem('echos_cle', k); if (!await svPrend(q.s, { base: q.t, sale: 0 })) { localStorage.setItem('echos_cle', vieille); dit('Impossible de lire cette partie. La tienne n\'a pas bougé.'); } }; ok.onclick = va; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') va(); }; },
    avant: () => { let o; try { o = JSON.parse(LS.lis('echos_avant')); } catch {} if (!o?.team) return dit('Impossible de lire cette partie. La tienne n\'a pas bougé.'); zone.innerHTML = '<button class="btn" type="button">Reprendre cette partie</button>'; dit(`${o.name}, record étage ${o.best || 0}. Celle de maintenant prendra sa place de côté.`); zone.firstChild.onclick = () => svPrend(LS.lis('echos_avant')); },
    lit: () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json' }); i.onchange = async () => { const t = await i.files[0]?.text().catch(() => ''); let s = ''; try { const o = JSON.parse(t); s = typeof o.save === 'string' ? o.save : t; } catch {} if (!await svPrend(s)) dit('Ce fichier ne contient pas de partie. La tienne n\'a pas bougé.'); }; i.click(); },
  };
  d.querySelectorAll('[data-sv]').forEach(x => x.onclick = () => A[x.dataset.sv]()); return r;
};

// ---------- mises à jour de l'application : proposées sur l'écran titre, jamais en pleine partie
async function majCherche() { if (!NATIF) return false; try { const v = await NATIF.majCherche(); if (v) majAvis(v); return !!v; } catch { return null; } }
function majAvis(v) {
  if ($('#majavis')) return; const d = Object.assign(document.createElement('div'), { id: 'majavis' }); d.innerHTML = `<b>Version ${esc(v.version)} disponible</b>${v.notes ? `<p>${esc(v.notes).slice(0, 400)}</p>` : ''}<button class="btn papier" type="button">Installer et relancer</button>`; $('#title').append(d);
  const x = d.querySelector('button'); x.onclick = async () => { x.disabled = true; try { await svFichier(); await NATIF.majInstalle(p => { x.textContent = `Téléchargement ${p} %`; }); } catch { x.disabled = false; x.textContent = 'Échec, réessayer'; } };
}
if (NATIF) { setTimeout(majCherche, 4000); setInterval(majCherche, 6 * 3600e3); }

document.head.insertAdjacentHTML('beforeend', `<style>
#svavis{position:absolute;right:28px;top:28px;width:auto;z-index:4}
#majavis{position:absolute;right:28px;top:92px;width:300px;z-index:4;padding:14px 16px;background:var(--page);color:var(--encre);font-size:16px;line-height:1.35}
#majavis p{margin:6px 0 10px;white-space:pre-line;font-size:8px;line-height:1.7}
.svreg .svz{display:flex;gap:6px}.svreg .svz:not(:empty){margin:8px 0}
.svreg .svcle{flex:1;min-width:0;font:inherit;font-size:16px;padding:6px 8px;letter-spacing:1px}
.svdeux .duo2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
.svdeux .btn{height:auto;padding:14px;text-align:left}.svdeux .btn small{display:block;margin-top:6px}
</style>`);

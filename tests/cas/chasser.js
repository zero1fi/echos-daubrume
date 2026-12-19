// Gardien de coffre : « Le chasser » une fois sur deux, un seul essai. Gardien d'étage et dresseur : la fuite est refusée, expliquée, et ne coûte pas le tour. Fuite ratée : l'ennemi frappe.
exports.limite = 70;
exports.essai = async ({ joueur, vrai, infos }) => {
  const chasse = async () => { const p = await joueur({ niveau: 60, best: 89 }); return p.evaluate(async () => {
    const D = __aubrumeDebug, o2 = { ok: 0, ko: 0, rien: 0, refait: 0 }; save.story.chasseTip = 1; const b0 = battle, s0 = say; say = async () => {}; battle = async () => 'run';
    for (let i = 0; i < 160; i++) { if (!i) { D.etage(2, 5000); window.O = DG.mobs.find(o => o.guard && o.calm); } const o = O; if (o) { o.chased = 0; if (!DG.mobs.includes(o)) DG.mobs.push(o); } if (!o) { o2.rien++; continue; } window.__combat = 0; let fois = 0; const m0 = menu; menu = async l => { if (l[0].label === 'Déjà essayé') { o2.refait++; return null; } fois++; return 1; }; await mobFight(o); menu = m0; if (!fois) { o2.rien++; continue; } o2[DG.mobs.includes(o) ? 'ko' : 'ok']++; if (DG.mobs.includes(o) && !o.chased) o2.err = 'essai non compté'; }
    battle = b0; say = s0; return o2; }); };
  const refus = async () => { const p = await joueur({ niveau: 20, best: 89 }); return p.evaluate(async () => {
    const D = __aubrumeDebug, out = {}; window.TXT_SPD = 40;
    for (const [nom, lance] of [['gardien', () => { D.etage(20); D.combat('boss'); }], ['dresseur', () => { D.lieu('route', 11, 12); script(() => fight({ trainer: { name: 'Test', team: [mkMon('pipeau', 5)] } })); }]]) {
      lance(); let clic = 0, pv = 0; const r = await D.passer(12000, l => { const i = l.findIndex(t => /^(Fuite|Run)\b/.test(t)); if (i < 0) return 0; if (clic) return undefined; clic = 1; pv = B.me.hp; window.__t = B.turns; return i; });
      out[nom] = { texte: r.textes.filter(t => /fuit pas|fuir|run from/i.test(t)).slice(-1)[0] || '', pvPerdus: pv - (B?.me.hp ?? 0), encore: !!B }; D.fermer(); location.hash = ''; break;
    } return out; }); };
  const rate = async () => { const p = await joueur({ niveau: 70, best: 89 }); return p.evaluate(async () => {
    const D = __aubrumeDebug; window.TXT_SPD = 40; D.etage(12); save.fleeT = 0; D.combat('sauvage'); const h = Math.random; let n = 0, pv = [], tx = []; Object.assign(CFG.flee, { first: 0, min: 0, again: 0, freeGap: -999 });
    const r = await D.passer(14000, l => { const i = l.findIndex(t => /^(Fuite|Run)\b/.test(t)); if (i < 0) return 0; pv.push(B.me.hp); if (++n > 2) return undefined; return i; }); return { pv, textes: r.textes.slice(-6) }; }); };
  const lim = (n, p) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error(n + ' bloqué')), 45000))]);
  const [c, g, r] = await Promise.all([lim('chasse', chasse()), lim('refus', refus()), lim('rate', rate())]); infos.push('chasser : ' + JSON.stringify(c), 'refus : ' + JSON.stringify(g), 'fuite ratée : ' + JSON.stringify(r));
  const t = c.ok / (c.ok + c.ko); vrai(c.ok + c.ko > 60 && t > .35 && t < .65, 'chasser hors de 50/50 : ' + t); vrai(!c.err && !c.refait, 'deuxième essai'); vrai(/gardien|guardian/.test(g.gardien.texte) && g.gardien.pvPerdus === 0 && g.gardien.encore, 'refus du gardien');
};

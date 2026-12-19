// Échos d'Aubrume : expéditions de guilde à deux. Le serveur garde la session (étage, Échos battus, passages, votes, combat du gardien).
// Seuls les deux joueurs de la session reçoivent ses messages. Tout le reste du multijoueur est inchangé.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

module.exports = ({ G, players, clients, send, str, num, guOf, guWho, pub }) => {
  const C = { etageMax: 89, invite: 30000, refus: 60000, vote: 30000, pres: 8, presBoss: 6, coupure: 90000, vide: 600000, terre: 60000, tour: 45000, absent: 8000, equipes: 15000 };
  const S = new Map(), inv = new Map(), froid = new Map(), debit = new Map();
  let DUO = null; try { const x = { SP: G.SP, MOVES: G.MOVES, eff: G.eff, stat: G.stat, Math, OUT: {} }; vm.runInNewContext(fs.readFileSync(path.join(pub, 'duo.js'), 'utf8') + '\nOUT.DUO = DUO;', x); DUO = x.OUT.DUO; } catch (e) { console.log('Combat à deux : moteur non chargé', e.message); }

  const a1 = (id, d) => { for (const c of clients) if (c.id === id) send('co', d, c); };
  const tous = (s, d) => { for (const j of s.j) if (j.on) a1(j.id, d); }, autre = (s, j, d) => { for (const o of s.j) if (o !== j && o.on) a1(o.id, d); };
  const de = u => [...S.values()].find(s => s.j.some(j => j.u === u)), msg = (id, text, ok) => a1(id, { k: 'msg', text, ok: ok ? 1 : 0 });
  const graine = s => parseInt(crypto.createHash('sha1').update(s.id + ':' + s.fl).digest('hex').slice(0, 7), 16) % 1e9 + 1;
  const vue = s => ({ k: 'etat', s: s.id, fl: s.fl, seed: graine(s), cy: s.cy, lieu: s.lieu, j: s.j.map(j => ({ id: j.id, name: j.name, on: j.on ? 1 : 0, hp: j.hp, terre: j.terre ? Math.max(0, j.terre + C.terre - Date.now()) : 0, d: j.d })) });
  const plein = s => ({ ...vue(s), gone: s.gone, drap: s.drap, mobs: s.mobs, pris: Object.fromEntries(Object.entries(s.pris).map(([k, j]) => [k, j.id])), vote: s.vote && vueVote(s), duo: s.duo ? vueDuo(s) : null });
  const vueVote = s => ({ quoi: s.vote.quoi, oui: s.vote.oui, left: s.vote.fin - Date.now(), de: s.vote.de });
  const vueDuo = s => ({ n: s.nd, tour: s.duo.tour, qui: s.duo.qui, left: Math.max(0, s.duoT - Date.now()), boss: s.duo.boss, mul: s.duo.mul, annonce: s.duo.annonce, fissure: s.duo.fissure, ph: s.duo.ph, soin: s.duo.soin, p: s.duo.p, fin: s.duo.fin });
  const fe = d => num(d.fe, 1, C.etageMax);

  function annuleVote(s, text) { if (!s.vote) return; const quoi = s.vote.quoi; s.vote = null; tous(s, { k: 'votefin', quoi, ok: 0, text }); }
  function annuleEquipes(s, text) { if (!s.prep) return; s.prep = null; tous(s, { k: 'duo', annule: 1, text }); }
  function etage(s, fl, lieu) { Object.assign(s, { fl, lieu, gone: lieu === 'halte' ? s.gone : [], drap: lieu === 'halte' ? s.drap : [], mobs: Object.create(null), pris: Object.create(null), rat: Object.create(null), vote: null, duo: null, prep: null }); }

  // quitter : l'autre continue seul, sur le même étage, sans rien perdre
  function sort(s, j, pourquoi) {
    const i = s.j.indexOf(j); if (i < 0) return; const o = s.j[1 - i];
    if (s.duo && !s.duo.fin) pousse(s, DUO.part(s.duo, i)); annuleVote(s, ''); annuleEquipes(s, `${j.name} est parti. Le combat n'a pas commencé.`);
    for (const k in s.pris) if (s.pris[k] === j) delete s.pris[k];
    if (s.duo && !s.duo.fin) { j.on = 0; j.sorti = 1; if (o?.on) a1(o.id, { k: 'parti', id: j.id, name: j.name, pourquoi, combat: 1 }); return; } // le combat garde les deux places jusqu'à la fin
    s.j.splice(i, 1); if (!s.j.length) return S.delete(s.id);
    if (o) { a1(o.id, { k: 'parti', id: j.id, name: j.name, pourquoi, mort: o.terre ? 1 : 0 }); S.delete(s.id); }
  }
  const ferme = s => S.delete(s.id);

  // ---------- combat du gardien
  function equipe(t) {
    if (!Array.isArray(t)) return null; const out = [];
    for (const m of t.slice(0, 6)) {
      const id = str(m?.id, 24), sp = G.SP[id]; if (!sp) return null; const bon = {}; for (const k of ['hp', 'atk', 'def', 'spd']) bon[k] = num(m.bon?.[k], 0, 3000);
      const x = { id, n: str(m.n, 16), lvl: num(m.lvl, 1, 100), bon, moves: [...new Set((Array.isArray(m.moves) ? m.moves : []).map(k => str(k, 24)).filter(k => G.MOVES[k]))].slice(0, 4), mpm: num(m.mpm, 1, 250), dis: m.dis ? 1 : 0 };
      if (!x.moves.length) x.moves = ['charge']; x.max = G.stat(x, 'hp'); x.hp = num(m.hp, 0, x.max); x.mp = num(m.mp, 0, x.mpm); out.push(x);
    }
    return out.some(m => m.hp > 0) ? out : null;
  }
  const sac = b => Object.fromEntries(Object.keys(DUO.SOIN).map(k => [k, num(b?.[k], 0, 99)]));
  function pousse(s, ev) {
    if (!s.duo || !ev?.length) return; s.duoT = Date.now() + C.tour; s.nd = (s.nd || 0) + 1; tous(s, { k: 'duo', n: s.nd, ev, v: vueDuo(s) });
    const r = s.duo.fin; if (!r) return;
    if (r === 'win') { if (!s.gone.includes('boss')) s.gone.push('boss'); s.duo = null; s.pris = Object.create(null); const p = s.j.find(j => j.sorti); if (p) { s.j.splice(s.j.indexOf(p), 1); ferme(s); } }
    else ferme(s); // équipe tombée : chacun rentre au dernier palier
  }
  function commence(s) {
    const [a, b] = s.prep.e, bon = {}; s.prep = null; for (const k of ['atk', 'def', 'spd']) bon[k] = Math.round((a.boss.bon[k] + b.boss.bon[k]) / 2);
    s.duo = DUO.cree(s.fl, { id: a.boss.id, lvl: Math.round((a.boss.lvl + b.boss.lvl) / 2), moves: a.boss.moves, bon }, [a, b]); s.vote = null; pousse(s, [{ t: 'debut' }]);
  }

  // ---------- messages des joueurs
  function recoit(d) {
    const id = str(d.id, 16), u = str(d.u, 32), a = str(d.a, 10), name = str(d.name, 12), now = Date.now(); if (!id || !/^[0-9a-f]{16,32}$/.test(u) || !name) return;
    const rt = (debit.get(u) || []).filter(t => now - t < 10000); if (rt.length >= 160) return; rt.push(now); debit.set(u, rt);
    let s = de(u), j = s?.j.find(j => j.u === u);

    if (a === 'inviter') {
      const to = str(d.to, 16), p = players.get(to), g = guWho.get(id) === u && guOf(u);
      if (!g) return msg(id, "Il faut une guilde pour partir à deux."); if (s) return msg(id, 'Tu es déjà en expédition.');
      if (!p || to === id) return msg(id, "Ce joueur n'est plus là."); const v = guWho.get(to); if (!v || guOf(v) !== g) return msg(id, `${p.name} n'est pas dans ta guilde.`);
      if (de(v) || p.oc & 1) return msg(id, `${p.name} est occupé pour le moment.`); if ((p.cy || 0) !== num(d.cy, 0, 999)) return msg(id, `${p.name} n'en est pas à la même ascension que toi.`);
      const ck = u + '>' + v, f = froid.get(ck); if (f && now < f.t) return msg(id, f.r ? `${p.name} a dit non. Laisse-lui une minute.` : `Tu viens d'inviter ${p.name}. Attends un peu.`);
      const l = (froid.get(u) || []).filter(t => now - t < 60000); if (l.length >= 5) return msg(id, "Trop d'invitations d'un coup. Attends une minute."); l.push(now); froid.set(u, l); froid.set(ck, { t: now + C.invite });
      inv.set(id + '>' + to, { id, u, name, fe: fe(d), cy: num(d.cy, 0, 999), v, t: now });
      a1(to, { k: 'inv', de: id, name, guilde: g.name, e: g.e, c: g.c, fl: Math.min(fe(d), p.fe || 1), dur: C.invite }); return a1(id, { k: 'attente', to, name: p.name, dur: C.invite });
    }
    if (a === 'annuler') { for (const [k, v] of inv) if (v.u === u) { inv.delete(k); a1(k.split('>')[1], { k: 'invfin', de: v.id, text: `${v.name} a annulé son invitation.` }); } return; }
    if (a === 'repondre') {
      const k = str(d.de, 16) + '>' + id, v = inv.get(k); if (!v || now - v.t > C.invite || v.v !== u) { inv.delete(k); return d.ok ? a1(id, { k: 'invfin', de: str(d.de, 16), text: "L'invitation a expiré." }) : undefined; } inv.delete(k);
      if (!d.ok) { froid.set(v.u + '>' + u, { t: now + C.refus, r: 1 }); return a1(v.id, { k: 'refus', to: id, name, text: d.occupe ? `${name} est occupé.` : `${name} a dit non.` }); }
      if (s) return; if (de(v.u) || !players.has(v.id)) return msg(id, `${v.name} est déjà parti.`); if (v.cy !== num(d.cy, 0, 999)) return msg(id, "Vous n'en êtes pas à la même ascension.");
      for (const [q, o] of inv) if (o.u === v.u) { inv.delete(q); a1(q.split('>')[1], { k: 'invfin', de: o.id, text: `${o.name} est parti avec quelqu'un d'autre.` }); }
      s = { id: crypto.randomBytes(5).toString('hex'), cy: v.cy, j: [[v.id, v.u, v.name, v.fe], [id, u, name, fe(d)]].map(([id, u, name, d]) => ({ id, u, name, d, on: 1, hp: 100, terre: 0 })) }; etage(s, Math.min(v.fe, fe(d)), 'etage'); S.set(s.id, s);
      return tous(s, { ...vue(s), k: 'debut' }); // on part de l'étage le plus bas des deux
    }
    if (a === 'retour') {
      if (!s || s.id !== str(d.s, 12) || j.sorti) return a1(id, { k: 'perdu', s: str(d.s, 12) }); const av = j.on && j.id === id; j.id = id; j.on = 1; j.off = 0; j.name = name; a1(id, plein(s)); if (!av) autre(s, j, { k: 'revenu', id, name, j: vue(s).j }); return;
    }
    if (!s || j.id !== id || s.id !== str(d.s, 12)) return; const i = s.j.indexOf(j), o = s.j[1 - i]; s.t = now;
    const ici = Number(d.fl) === s.fl; // un message parti juste avant un changement d'étage ne compte pas
    if (a === 'quitter') return sort(s, j, 'part');
    if (a === 'ping') return tous(s, { k: 'ping', id, x: num(d.x, 0, 255), y: num(d.y, 0, 255) });
    if (a === 'vie') { j.hp = num(d.hp, 0, 100); return autre(s, j, { k: 'vie', id, hp: j.hp }); }
    if (a === 'mobs' && ici) { const l = (Array.isArray(d.l) ? d.l : []).slice(0, 80).map(m => [str(m?.[0], 16), num(m?.[1], 0, 255), num(m?.[2], 0, 255), m?.[3] ? 1 : 0]); for (const m of l) s.mobs[m[0]] = [m[1], m[2]]; return autre(s, j, { k: 'mobs', fl: s.fl, l }); }
    if (a === 'gone' && ici) { const l = (Array.isArray(d.l) ? d.l : []).slice(0, 80).map(x => str(x, 24)).filter(x => x && x !== 'boss' && !s.gone.includes(x)); if (!l.length) return; s.gone.push(...l); for (const x of l) delete s.pris[x]; return autre(s, j, { k: 'gone', fl: s.fl, l, name }); }
    if (a === 'drapeau' && ici) { const f = str(d.f, 24); if (!/^(noe\d+_\d+|vasco)$/.test(f) || s.drap.includes(f)) return; s.drap.push(f); return autre(s, j, { k: 'drapeau', f, name }); }
    if (a === 'prendre') { const m = str(d.m, 16), q = s.pris[m], non = !ici || s.gone.includes(m) || (q && q !== j && q.on); if (!non) { s.pris[m] = j; autre(s, j, { k: 'prise', m, id }); } return a1(id, { k: 'prendre', m, ok: non ? 0 : 1, r: s.rat[m] ?? 1, parti: s.gone.includes(m) ? 1 : 0 }); }
    if (a === 'lacher') { const m = str(d.m, 16); if (s.pris[m] !== j) return; delete s.pris[m]; s.rat[m] = Math.max(.01, Math.min(1, Number(d.r) || 1)); return autre(s, j, { k: 'lache', m, r: s.rat[m] }); }
    if (a === 'terre') { // à terre : l'autre a une minute pour venir t'aider
      j.terre = now; j.hp = 0; annuleVote(s, ''); if (!o || !o.on || o.terre) { tous(s, { k: 'deroute' }); return ferme(s); } return tous(s, { k: 'terre', id, name, left: C.terre });
    }
    if (a === 'releve') { if (!o?.terre || j.terre || !proche(j, o, 2)) return; o.terre = 0; o.hp = 30; return tous(s, { k: 'debout', id: o.id, par: name }); }
    if (a === 'vote') {
      const quoi = str(d.quoi, 8), oui = d.oui ? 1 : 0; if (!['monter', 'boss', 'fuite'].includes(quoi)) return;
      if (!s.vote) {
        if (!oui || !o) return; if (!o.on) return msg(id, `${o.name} est déconnecté. Attends son retour, ou quitte le groupe pour continuer seul.`); if (o.terre || j.terre) return msg(id, "Quelqu'un est à terre. On relève d'abord.");
        if (quoi === 'fuite' ? !s.duo : s.duo || s.prep) return; if (quoi === 'monter' && s.fl >= C.etageMax) return msg(id, `L'histoire s'arrête à l'étage ${C.etageMax} pour l'instant.`);
        if (quoi === 'monter' && s.lieu === 'etage' && s.fl % 10 === 0 && !s.gone.includes('boss')) return msg(id, "Le gardien barre encore l'escalier.");
        if (quoi !== 'fuite' && !proche(j, o, quoi === 'boss' ? C.presBoss : C.pres)) { msg(id, `${o.name} est trop loin. Il vient d'être prévenu.`); return a1(o.id, { k: 'appel', name, quoi, x: num(d.x, 0, 255), y: num(d.y, 0, 255) }); }
        s.vote = { quoi, oui: d.seul ? [] : [id], fin: now + C.vote, de: name }; return tous(s, { k: 'vote', ...vueVote(s) });
      }
      if (s.vote.quoi !== quoi || (d.seul && s.vote)) return; if (!oui) return annuleVote(s, `${name} a dit non.`); if (!s.vote.oui.includes(id)) s.vote.oui.push(id);
      if (s.vote.oui.length < 2) return tous(s, { k: 'vote', ...vueVote(s) });
      if (quoi !== 'fuite' && !proche(j, o, (quoi === 'boss' ? C.presBoss : C.pres) + 2)) return annuleVote(s, 'Vous êtes trop loin l\'un de l\'autre.');
      s.vote = null; tous(s, { k: 'votefin', quoi, ok: 1 });
      if (quoi === 'fuite') { s.duo = null; return tous(s, { k: 'duo', fuite: 1 }); }
      if (quoi === 'boss') { s.prep = { e: [null, null], fin: now + C.equipes }; return tous(s, { k: 'boss' }); }
      if (s.lieu === 'etage' && s.fl % 10 === 0) { tous(s, { k: 'palier', fl: s.fl }); return ferme(s); }
      etage(s, s.lieu === 'etage' && s.fl % 10 === 5 ? s.fl : s.fl + 1, s.lieu === 'etage' && s.fl % 10 === 5 ? 'halte' : 'etage'); return tous(s, { ...vue(s), k: 'monter' });
    }
    if (a === 'pret' && s.prep && DUO) {
      const team = equipe(d.team), b = d.boss, bs = equipe([{ ...b, hp: 1 }]); if (!team || !bs) return annuleEquipes(s, 'Une équipe ne peut pas se battre.');
      s.prep.e[i] = { id, name, skin: str(d.skin, 20), cs: str(d.cs, 24), team, bag: sac(d.bag), kd: Math.max(.01, Math.min(20, Number(d.kd) || 1)), pvSolo: num(d.pvSolo, 1, 200000), boss: bs[0] }; if (s.prep.e.every(Boolean)) commence(s); return;
    }
    if (a === 'act' && s.duo) { if (Number(d.n) !== s.nd) return; const c = d.c || {}, ev = DUO.joue(s.duo, i, { k: str(c.k, 8), mv: str(c.mv, 24), i: num(c.i, 0, 5), it: str(c.it, 16), q: num(c.q, 0, 1), qui: str(c.qui, 6) }); if (ev) pousse(s, ev); else a1(id, { k: 'duo', n: s.nd, ev: [], v: vueDuo(s), refus: 1 }); }
  }
  function proche(j, o, d) { const a = players.get(j.id), b = players.get(o.id); return !!a && !!b && a.map === b.map && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= d; }

  // ---------- horloge : coupures, délais, sessions vides
  setInterval(() => {
    const now = Date.now(), la = new Set([...clients].map(c => c.id));
    for (const s of [...S.values()]) {
      for (const j of [...s.j]) {
        if (j.sorti) continue;
        if (j.on && !la.has(j.id)) { j.on = 0; j.off = now; annuleVote(s, `${j.name} est déconnecté.`); annuleEquipes(s, `${j.name} est déconnecté. Le combat n'a pas commencé.`); for (const k in s.pris) if (s.pris[k] === j) delete s.pris[k]; autre(s, j, { k: 'absent', id: j.id, name: j.name, left: C.coupure }); }
        else if (!j.on && la.has(j.id)) { j.on = 1; j.off = 0; a1(j.id, plein(s)); autre(s, j, { k: 'revenu', id: j.id, name: j.name, j: vue(s).j }); }
        else if (!j.on && now - j.off > C.coupure && s.j.some(o => o !== j && o.on)) sort(s, j, 'coupure');
        else if (j.terre && now - j.terre > C.terre) { const o = s.j.find(o => o !== j); if (j.on) a1(j.id, { k: 'tombe' }); if (o?.on) a1(o.id, { k: 'parti', id: j.id, name: j.name, pourquoi: 'tombe' }); ferme(s); }
      }
      if (!S.has(s.id)) continue;
      if (s.vote && now > s.vote.fin) annuleVote(s, 'Pas de réponse à temps.'); if (s.prep && now > s.prep.fin) annuleEquipes(s, "Le combat n'a pas pu commencer.");
      if (s.duo && !s.duo.fin) { const j = s.j[s.duo.qui]; if (s.j.some(j => j.on) && (now > s.duoT || (j && !j.on && now > s.duoT - C.tour + C.absent))) pousse(s, DUO.auto(s.duo)); }
      if (s.j.some(j => j.on)) s.vide = 0; else if (!s.vide) s.vide = now; else if (now - s.vide > C.vide) ferme(s);
    }
    for (const [k, v] of inv) if (now - v.t > C.invite) { inv.delete(k); const to = k.split('>')[1]; a1(v.id, { k: 'refus', to, text: 'Pas de réponse.' }); a1(to, { k: 'invfin', de: v.id, text: '' }); }
    for (const [k, v] of froid) if (Array.isArray(v) ? !v.some(t => now - t < 60000) : now > v.t) froid.delete(k); for (const [k, l] of debit) if (now - l[l.length - 1] > 20000) debit.delete(k);
  }, 500);
  return { recoit, S, C };
};

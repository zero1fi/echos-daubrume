// Serveur Échos d'Aubrume : fichiers statiques + multijoueur (SSE), sans dépendance.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3210;
const PUB = path.join(__dirname, 'public');
const REC_FILE = path.join(__dirname, 'records.json');

const players = new Map();   // id -> état
const clients = new Set();   // flux SSE
const chat = [];
let records = [];
try { records = JSON.parse(fs.readFileSync(REC_FILE, 'utf8')); } catch {}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, n);
const num = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));

function send(ev, data, only) {
  const msg = `event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const c of only ? [only] : clients) c.res.write(msg);
}

// ---------- données du jeu chargées depuis le client (Échos, attaques, types) pour l'arène
const vm = require('vm');
const G = {};
try {
  const src = fs.readFileSync(path.join(PUB, 'game.js'), 'utf8');
  const part = src.slice(src.indexOf('const TYPES'), src.indexOf('const CORE_SP')) + '\n' + src.slice(src.indexOf('const ST ='), src.indexOf('const nm ='));
  vm.runInNewContext(part + '\n' + fs.readFileSync(path.join(PUB, 'dex.js'), 'utf8') + '\nG.SP = SP; G.MOVES = MOVES; G.eff = eff; G.stat = stat;', { G });
} catch (e) { console.log('Arène : données non chargées', e.message); }

// ---------- arène en ligne : le serveur garde l'état, valide les choix et calcule les dégâts
const AR_FILE = path.join(__dirname, 'arena.json');
const AR = { LVL: 50, TEAM: 3, TURN: 30000, GRACE: 20000 };
let arRank = {}; try { arRank = JSON.parse(fs.readFileSync(AR_FILE, 'utf8')); } catch {}
const matches = new Map(), queue = [], invites = new Map(), gone = new Map();
const arTo = (ids, data) => { for (const c of clients) if (ids.includes(c.id)) send('ar', data, c); };
function arTeam(t) {
  if (!Array.isArray(t) || !G.SP) return null;
  const out = [];
  for (const m of t.slice(0, AR.TEAM)) {
    const s = G.SP[str(m?.id, 24)]; if (!s) return null;
    const ok = new Set(s.learn.map(x => x[1])), mv = (Array.isArray(m.moves) ? m.moves : []).map(k => str(k, 16)).filter(k => G.MOVES[k] && (ok.has(k) || /^[ep]_/.test(k) && [s.types[0], s.types[1], 'normal'].includes(G.MOVES[k][1]) || k === 'lutte')).slice(0, 4);
    const x = { id: s.id, lvl: AR.LVL, moves: mv.length ? [...new Set(mv)] : ['charge'] }; x.max = G.stat(x, 'hp'); x.hp = x.max; out.push(x);
  }
  return out.length ? out : null;
}
const pub = p => ({ id: p.id, name: p.name, act: p.act, team: p.team.map(m => ({ id: m.id, lvl: m.lvl, hp: m.hp, max: m.max, moves: m.moves })) });
const view = M => ({ mid: M.id, turn: M.turn, left: M.until - Date.now(), p: M.p.map(pub), over: M.over || null });
function arStart(a, b) {
  const M = { id: Math.random().toString(36).slice(2, 9), p: [a, b].map(x => ({ ...x, act: 0, st: { atk: 0, def: 0 }, pick: null })), turn: 1, until: Date.now() + AR.TURN, spec: new Set(), chat: [] };
  matches.set(M.id, M);
  arTo([a.id, b.id], { k: 'start', ...view(M) });
  arList();
}
const arIds = M => [...M.p.map(p => p.id), ...M.spec];
const arOf = id => [...matches.values()].find(M => !M.over && M.p.some(p => p.id === id));
function arList() { send('arl', [...matches.values()].filter(M => !M.over).map(M => ({ mid: M.id, a: M.p[0].name, b: M.p[1].name, turn: M.turn }))); }
function arDmg(M, ai, mk, ev) {
  const A = M.p[ai], D = M.p[1 - ai], am = A.team[A.act], dm = D.team[D.act], mv = G.MOVES[mk];
  ev.push({ t: 'use', s: ai, mv: mk });
  if (Math.random() * 100 >= mv[3]) return ev.push({ t: 'miss', s: ai });
  if (mv[4]) {
    const [who, k] = mv[4].split(/[+-]/), up = mv[4].includes('+'), T = who === 'me' ? A : D;
    T.st[k] = Math.max(-6, Math.min(6, T.st[k] + (up ? 1 : -1)));
    return ev.push({ t: 'stat', s: who === 'me' ? ai : 1 - ai, k, up });
  }
  const sm = n => n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
  const e = G.eff(mv[1], G.SP[dm.id].types), crit = Math.random() < 1 / 16;
  let d = ((2 * am.lvl / 5 + 2) * mv[2] * G.stat(am, 'atk') * sm(A.st.atk) / (G.stat(dm, 'def') * sm(D.st.def))) / 50 + 2;
  if (G.SP[am.id].types.includes(mv[1])) d *= 1.5;
  d = Math.max(1, Math.floor(d * e * (crit ? 1.5 : 1) * (.85 + Math.random() * .15)));
  d = Math.min(d, Math.ceil(dm.max * .6)); // pas de coup unique sur un Écho plein
  dm.hp = Math.max(0, dm.hp - d);
  ev.push({ t: 'dmg', s: 1 - ai, d, hp: dm.hp, e, crit });
  if (!dm.hp) ev.push({ t: 'ko', s: 1 - ai });
}
function arNext(P2, ev, i) { const j = P2.team.findIndex(m => m.hp > 0); if (j >= 0) { P2.act = j; P2.st = { atk: 0, def: 0 }; ev.push({ t: 'swap', s: i, j }); } }
function arEnd(M, win, why) {
  if (M.over) return;
  const W = M.p[win], L = M.p[1 - win];
  M.over = { win, why, name: W.name };
  for (const [p, ok] of [[W, 1], [L, 0]]) { const r = arRank[p.name] ||= { w: 0, l: 0, pts: 1000 }; if (ok) { r.w++; r.pts += 25; } else { r.l++; r.pts = Math.max(0, r.pts - 15); } }
  fs.writeFile(AR_FILE, JSON.stringify(arRank), () => {});
  arTo(arIds(M), { k: 'end', ...view(M), rank: { [W.name]: arRank[W.name], [L.name]: arRank[L.name] } });
  setTimeout(() => matches.delete(M.id), 60000); arList();
}
function arResolve(M) {
  const ev = [];
  for (const [i, p] of M.p.entries()) if (!p.pick) { const m = p.team[p.act]; p.pick = { k: 'move', mv: m.moves[Math.floor(Math.random() * m.moves.length)], auto: 1 }; ev.push({ t: 'auto', s: i }); }
  for (const [i, p] of M.p.entries()) if (p.pick.k === 'quit') return arEnd(M, 1 - i, 'abandon');
  for (const [i, p] of M.p.entries()) if (p.pick.k === 'swap' && p.team[p.pick.j]?.hp > 0 && p.pick.j !== p.act) { p.act = p.pick.j; p.st = { atk: 0, def: 0 }; ev.push({ t: 'swap', s: i, j: p.act }); }
  const spd = i => G.stat(M.p[i].team[M.p[i].act], 'spd') + Math.random();
  const order = spd(0) >= spd(1) ? [0, 1] : [1, 0];
  for (const i of order) {
    const p = M.p[i], o = M.p[1 - i];
    if (p.pick.k !== 'move' || p.team[p.act].hp <= 0 || o.team[o.act].hp <= 0) continue;
    const mk = p.team[p.act].moves.includes(p.pick.mv) ? p.pick.mv : p.team[p.act].moves[0];
    arDmg(M, i, mk, ev);
  }
  for (const [i, p] of M.p.entries()) if (p.team[p.act].hp <= 0) arNext(p, ev, i);
  for (const p of M.p) p.pick = null;
  const dead = M.p.map(p => p.team.every(m => m.hp <= 0));
  M.turn++; M.until = Date.now() + AR.TURN;
  arTo(arIds(M), { k: 'turn', ev, ...view(M) });
  if (dead[0] || dead[1]) arEnd(M, dead[0] && dead[1] ? 0 : dead[0] ? 1 : 0, 'ko');
}
function arena(d) {
  const id = str(d.id, 16), name = str(d.name, 12), a = str(d.a, 8);
  if (!id || !name) return;
  if (a === 'queue') {
    if (arOf(id)) return; const team = arTeam(d.team); if (!team) return arTo([id], { k: 'err', text: 'Équipe invalide.' });
    const qi = queue.findIndex(q => q.id === id); if (qi >= 0) queue.splice(qi, 1);
    const o = queue.shift(); if (o) return arStart(o, { id, name, team });
    queue.push({ id, name, team }); return arTo([id], { k: 'wait' });
  }
  if (a === 'leave') { const qi = queue.findIndex(q => q.id === id); if (qi >= 0) queue.splice(qi, 1); return; }
  if (a === 'invite') { const team = arTeam(d.team); if (!team) return; const to = str(d.to, 16); invites.set(id + '>' + to, { id, name, team, t: Date.now() }); return arTo([to], { k: 'inv', from: id, name }); }
  if (a === 'accept') { const inv = invites.get(str(d.from, 16) + '>' + id); const team = arTeam(d.team); if (!inv || !team || Date.now() - inv.t > 60000) return arTo([id], { k: 'err', text: "L'invitation a expiré." }); invites.delete(str(d.from, 16) + '>' + id); if (d.no) return arTo([inv.id], { k: 'err', text: `${name} a refusé.` }); return arStart(inv, { id, name, team }); }
  if (a === 'watch') { const M = matches.get(str(d.mid, 9)); if (!M || M.over) return; M.spec.add(id); return arTo([id], { k: 'start', watch: 1, ...view(M), chat: M.chat.slice(-20) }); }
  const M = arOf(id) || [...matches.values()].find(x => x.spec.has(id));
  if (!M) return;
  const pi = M.p.findIndex(p => p.id === id);
  if (a === 'chat' || a === 'emote') { const m = { name, text: str(d.text, 80).trim(), emo: a === 'emote' ? str(d.text, 8) : '' }; if (!m.text) return; M.chat.push(m); return arTo(arIds(M), { k: 'chat', mid: M.id, ...m }); }
  if (a === 'act' && pi >= 0 && !M.over) {
    const p = M.p[pi], k = str(d.k, 6);
    if (k === 'move') { if (!p.team[p.act].moves.includes(str(d.mv, 16))) return; p.pick = { k, mv: str(d.mv, 16) }; }
    else if (k === 'swap') { const j = num(d.j, 0, 5); if (!(p.team[j]?.hp > 0) || j === p.act) return; p.pick = { k, j }; }
    else if (k === 'quit') p.pick = { k };
    else return;
    arTo(arIds(M), { k: 'ready', mid: M.id, s: pi });
    if (M.p.every(x => x.pick)) arResolve(M);
  }
  if (a === 'sync') return arTo([id], { k: 'start', ...view(M), chat: M.chat.slice(-20), watch: pi < 0 ? 1 : 0 });
}
setInterval(() => {
  const now = Date.now();
  for (const M of matches.values()) {
    if (M.over) continue;
    for (const [i, p] of M.p.entries()) {
      const on = [...clients].some(c => c.id === p.id);
      if (on) { if (gone.has(p.id)) { gone.delete(p.id); arTo(arIds(M), { k: 'back', mid: M.id, s: i }); } continue; }
      if (!gone.has(p.id)) { gone.set(p.id, now); arTo(arIds(M), { k: 'gone', mid: M.id, s: i, grace: AR.GRACE }); }
      else if (now - gone.get(p.id) > AR.GRACE) { gone.delete(p.id); arEnd(M, 1 - i, 'deconnexion'); }
    }
    if (!M.over && now > M.until) arResolve(M);
  }
  for (const [k, v] of invites) if (now - v.t > 60000) invites.delete(k);
}, 500);

function readBody(req, cb) {
  let b = '';
  req.on('data', d => { b += d; if (b.length > 16000) req.destroy(); });
  req.on('end', () => { try { cb(JSON.parse(b)); } catch { cb(null); } });
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');

  if (u.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
    const c = { res, id: str(u.searchParams.get('id'), 16) };
    clients.add(c);
    send('init', { records, chat: chat.slice(-30), arena: Object.entries(arRank).sort((a, b) => b[1].pts - a[1].pts).slice(0, 20) }, c);
    req.on('close', () => { clients.delete(c); const p = players.get(c.id); if (p && ![...clients].some(o => o.id === c.id)) p.t = Math.min(p.t, Date.now() - 6000); }); // petite coupure : 4 s pour revenir sans disparaître
    return;
  }

  if (u.pathname === '/arank') return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(Object.entries(arRank).sort((a, b) => b[1].pts - a[1].pts).slice(0, 20)));

  if (req.method === 'POST') {
    return readBody(req, d => {
      res.writeHead(204).end();
      if (!d) return;
      if (u.pathname === '/state') {
        const id = str(d.id, 16); if (!id) return;
        const ts = num(d.ts, 0, 1e15), old = players.get(id); if (old && ts < old.ts && old.ts - ts < 30000) return; // message en retard : on garde le plus récent
        players.set(id, { id, name: str(d.name, 12), map: str(d.map, 24), x: num(d.x, 0, 99), y: num(d.y, 0, 99), dir: str(d.dir, 5), c: str(d.c, 20), b: !!d.b, l: str(d.l, 12), lv: num(d.lv, 0, 100), s: num(d.s, 0, 9), dr: str(d.dr, 8), k: num(d.k, 0, 1e9), em: str(d.em, 8), en: num(d.en, 0, 1e6), et: str(d.et, 16), tr: (Array.isArray(d.tr) ? d.tr : []).slice(-20).map(v => num(v, 0, 99)), ts, t: Date.now() });
      } else if (u.pathname === '/arena') { arena(d);
      } else if (u.pathname === '/dm') {
        // message privé entre deux joueurs : don, échange, invitation
        const to = [...clients].find(c => c.id === str(d.to, 16));
        if (to) send('dm', { from: str(d.from, 16), name: str(d.name, 12), t: str(d.t, 12), d: d.d && typeof d.d === 'object' ? d.d : {} }, to);
      } else if (u.pathname === '/chat') {
        const m = { name: str(d.name, 12), text: str(d.text, 100).trim() };
        if (!m.text) return;
        chat.push(m); if (chat.length > 100) chat.shift();
        send('chat', m);
      } else if (u.pathname === '/record') {
        const name = str(d.name, 12), floor = num(d.floor, 0, 9999);
        if (!name || !floor) return;
        const r = records.find(r => r.name === name);
        if (r) { if (floor <= r.floor) return; r.floor = floor; } else records.push({ name, floor });
        records.sort((a, b) => b.floor - a.floor); records = records.slice(0, 20);
        fs.writeFile(REC_FILE, JSON.stringify(records), () => {});
        send('rec', records);
      }
    });
  }

  let file = path.normalize(path.join(PUB, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
  if (!file.startsWith(PUB)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('404');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }).end(data);
  });
}).listen(PORT, () => console.log(`Échos d'Aubrume : http://localhost:${PORT}`));

let lastP = '', lastPt = 0, lastN = 0;
setInterval(() => {
  const now = Date.now();
  for (const [id, p] of players) if (now - p.t > 10000) players.delete(id);
  const list = [...players.values()].map(({ t, ts, ...p }) => p), s = JSON.stringify(list);
  if (s === lastP && now - lastPt < 1500 && clients.size === lastN) return; // rien n'a bougé : on n'envoie rien
  lastP = s; lastPt = now; lastN = clients.size; send('p', list);
}, 100);

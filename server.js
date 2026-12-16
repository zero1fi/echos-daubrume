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

function readBody(req, cb) {
  let b = '';
  req.on('data', d => { b += d; if (b.length > 16000) req.destroy(); });
  req.on('end', () => { try { cb(JSON.parse(b)); } catch { cb(null); } });
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');

  if (u.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const c = { res, id: str(u.searchParams.get('id'), 16) };
    clients.add(c);
    send('init', { records, chat: chat.slice(-30) }, c);
    req.on('close', () => { clients.delete(c); players.delete(c.id); });
    return;
  }

  if (req.method === 'POST') {
    return readBody(req, d => {
      res.writeHead(204).end();
      if (!d) return;
      if (u.pathname === '/state') {
        const id = str(d.id, 16); if (!id) return;
        players.set(id, { id, name: str(d.name, 12), map: str(d.map, 24), x: num(d.x, 0, 99), y: num(d.y, 0, 99), dir: str(d.dir, 5), c: str(d.c, 20), b: !!d.b, l: str(d.l, 12), lv: num(d.lv, 0, 100), t: Date.now() });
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

setInterval(() => {
  const now = Date.now();
  for (const [id, p] of players) if (now - p.t > 10000) players.delete(id);
  send('p', [...players.values()]);
}, 120);

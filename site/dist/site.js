// Échos d'Aubrume, le site : fond qui change en montant, étagère à la lanterne, Tour, carnet, vidéos.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], D = JSON.parse($('#donnees').textContent), R = document.documentElement.dataset.racine, EN = document.documentElement.lang === 'en';
  const typo = s => EN ? s : s.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), P = window.AUBRUME, S = { arret: false, x: innerWidth * .6, y: innerHeight * .5 };
  addEventListener('pointermove', e => { S.x = e.clientX; S.y = e.clientY; P.TS.mx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });

  // ---------- fond : un ciel tramé par section, brume, lucioles qui évitent de rester loin de la souris
  const CIEL = { nuit: ['#071118', '#0a1922', '#0d222b', '#112c35'], cendre: ['#0f1119', '#171724', '#211c30', '#2b2238'], foret: ['#07140f', '#0a1f18', '#0e2b21', '#12372a'], lac: ['#071321', '#0a1c30', '#0d2740', '#12334d'], ville: ['#0d0f20', '#14152d', '#1b1c3a', '#232548'], aube: ['#0b141b', '#13222a', '#20323a', '#2d4248'] };
  const fond = $('#fond'), F = { w: 0, h: 0, a: 'nuit', b: 'nuit', k: 1, im: {} }, L = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 9, v: .5 + Math.random() }));
  const taille = () => { const e = Math.max(3, Math.round(innerWidth / 420)); F.w = Math.ceil(innerWidth / e); F.h = Math.ceil(innerHeight / e); F.e = e; fond.width = F.w; fond.height = F.h; F.im = {}; };
  const ciel = k => F.im[k] ||= (() => { const m = document.createElement('canvas'); m.width = F.w; m.height = F.h; P.ctTrame(m.getContext('2d'), 0, 0, F.w, F.h, CIEL[k]); return m; })();
  const BRUME = [P.brume(52, 3, .8, ['#8fc3bb']), P.brume(40, 8, .84, ['#c3ddd2'])];
  function peintFond(t) {
    const c = fond.getContext('2d'), { w, h } = F, bas = scrollY / F.e; c.globalAlpha = 1; c.drawImage(ciel(F.a), 0, 0); if (F.k < 1) F.k = Math.min(1, F.k + .035); c.globalAlpha = F.k; c.drawImage(ciel(F.b), 0, 0); if (F.k >= 1) F.a = F.b;
    BRUME.forEach((m, i) => { c.globalAlpha = i ? .05 : .07; for (const n of [0, 1]) { const H = h + m.height, y = ((h * (.25 + n * .5 + i * .2) - bas * (.12 + i * .1)) % H + H) % H - m.height, o = (t * (3 + i * 4) + n * 130) % m.width; for (let x = -o; x < w; x += m.width) c.drawImage(m, Math.round(x), Math.round(y)); } });
    for (const l of L) { const k = Math.sin(t * .7 * l.v + l.r * 3); if (k < -.3) continue; const mx = S.x / F.e, my = S.y / F.e; let x = l.x * w + Math.sin(t * .17 * l.v + l.r) * 18, y = ((l.y * h - bas * (.2 + l.v * .2) + Math.cos(t * .23 * l.v + l.r) * 8) % h + h) % h; const d = Math.hypot(mx - x, my - y), a = Math.max(0, 1 - d / 90) * .45; l.dx = (l.dx || 0) + ((mx - x) * a - (l.dx || 0)) * .05; l.dy = (l.dy || 0) + ((my - y) * a - (l.dy || 0)) * .05; P.tsLueur(c, '#4fc4b2', 6, x + l.dx, y + l.dy, .2 + k * .35); c.globalAlpha = 1; c.fillStyle = k > .4 ? '#f0fff9' : '#a9f3e4'; c.fillRect(Math.round(x + l.dx), Math.round(y + l.dy), 1, 1); }
    c.globalAlpha = 1;
  }

  // ---------- une seule boucle : la scène du haut tant qu'on la voit, le fond ensuite
  const tcv = $('#tcv'), seuil = $('.seuil'); let der = 0, vuH = true, hw = 0;
  const tailleH = () => { const w = tcv.clientWidth, h = tcv.clientHeight; if (w !== hw || Math.abs(h - P.h) > 90) { hw = w; P.taille(w, h); } };
  function boucle(now) { if (S.arret) return; requestAnimationFrame(boucle); if (now - der < 31 || document.hidden) return; der = now; if (vuH) P.tsDessine(now); if (scrollY > 40) peintFond(now / 1000); }
  const pose = () => { P.tsDessine(performance.now()); peintFond(performance.now() / 1000); };
  taille(); tailleH(); P.TS.t0 = performance.now(); pose(); requestAnimationFrame(boucle);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { taille(); tailleH(); if (S.arret) pose(); }, 120); });
  new IntersectionObserver(([e]) => { vuH = e.isIntersecting; }).observe(seuil);
  const ob = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { const c = e.target.dataset.ciel; if (c !== F.b) { F.a = F.b; F.b = c; F.k = S.arret ? 1 : 0; if (S.arret) pose(); } } }, { rootMargin: '-50% 0px -49% 0px' }); $$('[data-ciel]').forEach(s => ob.observe(s));

  // ---------- apparitions : on observe la section, jamais l'élément caché
  for (const h of $$('[data-a=mots]')) { const m = h.textContent.split(' '); h.setAttribute('aria-label', h.textContent); h.innerHTML = ''; h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2'); m.forEach((x, i) => { const s = document.createElement('span'), b = document.createElement('span'); s.className = 'm'; s.ariaHidden = 'true'; b.textContent = x; b.style.setProperty('--d', i * 45 + 'ms'); s.append(b); h.append(s, ' '); }); }
  for (const s of $$('main > section')) $$('[data-a=monte]', s).forEach((e, i) => e.style.setProperty('--d', 120 + i * 80 + 'ms'));
  const ap = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('vu'); ap.unobserve(e.target); } }, { rootMargin: '0px 0px -18% 0px' }); $$('main > section').forEach(s => ap.observe(s));

  // ---------- pause générale
  const bp = $('.pause'), vids = [];
  bp.onclick = () => { S.arret = !S.arret; document.documentElement.classList.toggle('fige', S.arret); bp.textContent = S.arret ? bp.dataset.reprise : bp.dataset.pause; for (const v of vids) S.arret ? v.stop() : v.vu && v.lire(); if (!S.arret) { requestAnimationFrame(boucle); requestAnimationFrame(lueur); } };

  // ---------- vidéos : chargées et lancées seulement quand on les voit
  for (const f of $$('.film')) {
    const v = $('video', f), b = $('button', f), o = { vu: false, choix: false, lire() { v.play().then(() => etat(true)).catch(() => etat(false)); }, stop() { v.pause(); etat(false); } };
    const etat = k => { f.classList.toggle('joue', k); b.setAttribute('aria-label', k ? b.dataset.stop : b.dataset.lire); }; vids.push(o);
    b.onclick = () => { o.choix = !v.paused; v.paused ? o.lire() : o.stop(); };
    new IntersectionObserver(([e]) => { o.vu = e.isIntersecting; if (S.arret || o.choix) return; o.vu ? o.lire() : o.stop(); }, { threshold: .35 }).observe(f);
  }

  // ---------- menu du téléphone
  const mb = $('.menu-b'), menu = $('#menu'), ferme = () => { menu.classList.remove('ouvert'); mb.setAttribute('aria-expanded', 'false'); };
  mb.onclick = () => mb.setAttribute('aria-expanded', menu.classList.toggle('ouvert')); menu.onclick = e => e.target.closest('a') && ferme(); addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { ferme(); mb.focus(); } });
  const liens = $$('#menu a'), actif = new IntersectionObserver(l => { for (const e of l) liens.find(a => a.hash === '#' + e.target.id)?.toggleAttribute('data-ici', e.isIntersecting); }, { rootMargin: '-45% 0px -54% 0px' }); $$('main > section[id]').forEach(s => actif.observe(s));

  // ---------- le carnet : la page tourne
  { const c = $('.carnet'), f = $('.feuille', c), b = $('button', c); let i = 0, occ = 0; b.onclick = () => { if (occ) return; occ = 1; i = (i + 1) % D.carnet.length; const [n, x] = D.carnet[i], v = f.cloneNode(true); v.className = 'feuille tourne'; v.removeAttribute('aria-live'); v.ariaHidden = 'true'; $('b', f).textContent = n; $('p', f).textContent = typo(x); c.append(v); const fin = () => { v.remove(); occ = 0; }; S.arret ? fin() : (v.onanimationend = fin); }; }

  // ---------- l'étagère : la lanterne éclaire ce qui est près d'elle
  const niche = $('.niche'), et = $$('.etagere button'), nom = $('.nom'), G = { x: 0, y: 0, tx: 0, ty: 0, main: 0, i: -1, vu: false, pos: [], boucle: 0 };
  const dit = i => { if (i === G.i) return; G.i = i; et.forEach((b, j) => b.classList.toggle('la', j === i)); const [n, t, d] = D.echos[i]; $('b', nom).textContent = n; $('span', nom).textContent = t; $('em', nom).textContent = typo(d); };
  const mesure = () => { const r = niche.getBoundingClientRect(); G.pos = et.map(b => { const q = b.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; }); };
  const proche = () => { let m = 1e9, k = 0; G.pos.forEach(([x, y], i) => { const d = Math.hypot(x - G.x, y - G.y); et[i].style.setProperty('--l', Math.max(0, Math.min(1, 1.35 - d / 150)).toFixed(2)); if (d < m) { m = d; k = i; } }); return k; };
  function lueur(now) { if (!G.vu || S.arret) { G.boucle = 0; return; } G.boucle = 1; requestAnimationFrame(lueur);
    if (now - G.main > 4000) { const n = Math.floor(now / 2600) % et.length, p = G.pos[n]; G.tx = p[0]; G.ty = p[1]; } G.x += (G.tx - G.x) * .09; G.y += (G.ty - G.y) * .09; niche.style.setProperty('--x', G.x.toFixed(1) + 'px'); niche.style.setProperty('--y', G.y.toFixed(1) + 'px'); const k = proche(); if (Math.hypot(G.tx - G.x, G.ty - G.y) < 40) dit(k); }
  const vers = (x, y) => { G.tx = x; G.ty = y; G.main = performance.now(); if (S.arret) { G.x = x; G.y = y; niche.style.setProperty('--x', x + 'px'); niche.style.setProperty('--y', y + 'px'); dit(proche()); } };
  niche.addEventListener('pointermove', e => { const r = niche.getBoundingClientRect(); vers(e.clientX - r.left, e.clientY - r.top); }, { passive: true });
  et.forEach((b, i) => { b.onfocus = b.onclick = () => { mesure(); vers(...G.pos[i]); dit(i); G.main = performance.now() + 6000; }; });
  mesure(); [G.x, G.y] = [G.tx, G.ty] = G.pos[1]; niche.style.setProperty('--x', G.x + 'px'); niche.style.setProperty('--y', G.y + 'px'); dit(proche()); addEventListener('resize', mesure); addEventListener('load', mesure);
  new IntersectionObserver(([e]) => { G.vu = e.isIntersecting; if (G.vu) { mesure(); if (!G.boucle) requestAnimationFrame(lueur); } }).observe(niche);

  // ---------- la Tour : une fenêtre, un monde
  { const bs = $$('.fut button').sort((a, b) => a.dataset.i - b.dataset.i), vue = $('.vue-i'), cap = $('.vue figcaption'); let cur = 0;
    const va = i => { if (i === cur) return; cur = i; bs.forEach((b, j) => { b.setAttribute('aria-checked', j === i); b.tabIndex = j === i ? 0 : -1; }); const [n, d, e] = D.mondes[i]; $('b', cap).textContent = n; $('small', cap).textContent = e; $('p', cap).textContent = typo(d);
      let m; if (i === 9) { m = document.createElement('div'); m.className = 'close'; m.innerHTML = '<i></i>'; } else { m = new Image(1280, 720); m.alt = ''; m.sizes = '(max-width: 900px) 94vw, 900px'; m.srcset = `${R}img/monde-${i + 1}-p.webp 640w, ${R}img/monde-${i + 1}.webp 1280w`; m.src = `${R}img/monde-${i + 1}.webp`; }
      const entre = () => { if (cur !== i) return; m.classList.add('entre'); vue.append(m); const fin = () => { while (vue.firstChild !== m && vue.contains(m)) vue.firstChild.remove(); m.classList.remove('entre'); }; S.arret ? fin() : (m.onanimationend = fin); }; i === 9 ? entre() : m.decode().then(entre, entre); };
    bs.forEach((b, i) => { b.onclick = () => va(i); b.onkeydown = e => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); const j = (i + k + 10) % 10; va(j); bs[j].focus(); }; }); }

  // ---------- cartes postales
  { const c = $('.cartes'), [a, b] = $$('.fleches button'), maj = () => { a.disabled = c.scrollLeft < 8; b.disabled = c.scrollLeft > c.scrollWidth - c.clientWidth - 8; }; for (const q of [a, b]) q.onclick = () => c.scrollBy({ left: q.dataset.d * Math.min(c.clientWidth * .8, 900), behavior: S.arret ? 'auto' : 'smooth' }); c.addEventListener('scroll', maj, { passive: true }); addEventListener('resize', maj); maj(); }

  // ---------- paroles d'habitants, lettre par lettre comme dans le jeu
  { const g = $$('.gens button'), bu = $('.bulle'), p = $('p', bu); let i = 0, iv;
    const va = k => { i = (k + g.length) % g.length; g.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const [, n, x] = D.paroles[i], s = typo(x); $('b', bu).textContent = n; clearInterval(iv); p.textContent = ''; const a = document.createElement('span'), z = document.createElement('span'); z.className = 'pas-dit'; p.append(a, z); let c = S.arret ? s.length : 0; const pas = () => { a.textContent = s.slice(0, c); z.textContent = s.slice(c); c += 2; if (c > s.length + 1) clearInterval(iv); }; pas(); iv = setInterval(pas, 34); };
    g.forEach((b, k) => b.onclick = () => va(k)); $('button', bu).onclick = () => va(i + 1); }
})();

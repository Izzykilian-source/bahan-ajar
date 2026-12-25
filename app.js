{
const $ = id => document.getElementById(id);
const stage = $('stage'), view = $('view');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const N = PAGES.length - 1;
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
let cur = 0, k = 1, scene = null, solved = false, closing = false, token = 0;

/* ---------- gambar ---------- */
const pad = p => String(p).padStart(2, '0');
const cuts = p => CUTS[p] || {};
const bgUrl = p => `img/${pad(p)}.${Object.keys(cuts(p)).length ? 'webp' : 'jpg'}`;
const files = p => [bgUrl(p), ...Object.keys(cuts(p)).map(c => `img/${pad(p)}-${c}.webp`),
  ...['owi', 'made'].flatMap(n => (PARTS[p + n] || []).map(q => `img/${pad(p)}-${n}-${q[0]}.webp`)),
  ...(p === 26 ? Object.keys(ITEMS).map(n => `img/26-${n}.webp`) : [])];
const cache = new Map();
const load = u => {
  if (!cache.has(u)) cache.set(u, new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { cache.delete(u); r(null); }; i.src = u; }));
  return cache.get(u);
};
const loadPage = p => p >= 1 && p <= N ? Promise.all(files(p).map(load)) : null;

/* ---------- suara: rekaman ---------- */
let sound = true;
try { sound = localStorage.getItem('pancaindra-suara') !== '0'; } catch {}
const clips = {}, live = new Set();
const play = (n, vol = 1) => {
  if (!sound) return null;
  const a = (clips[n] ||= Object.assign(new Audio(`snd/${n}.mp3`), { preload: 'auto' })).cloneNode();
  a.volume = vol; live.add(a); a.onended = () => live.delete(a); a.play().catch(() => live.delete(a));
  return a;
};
// Bunyi panjang memudar saat pindah halaman, tidak terpotong
const fadeAll = () => live.forEach(a => { if (a.duration < 1) return; const v = a.volume; let i = 0; const t = setInterval(() => { a.volume = Math.max(0, v * (1 - ++i / 8)); if (i >= 8) { clearInterval(t); a.pause(); live.delete(a); } }, 45); });
let kn = 0, st = 0;
const knock = (v = .5) => play('kayu' + (kn++ % 4 + 1), v);
const step = () => play('langkah' + (st++ % 4 + 1), .55);

const pageText = p => {
  const g = PAGES[p];
  return [g.h, ...(g.t || []), ...(g.lists ? g.lists.flatMap(([h, l]) => [h, ...l]) : []), ...g.hs.filter(h => h.d).flatMap(h => [h.l, h.d]),
    ...(p === 29 ? g.hs.filter(h => !h.d).map(h => h.l) : []), ...(g.quiz ? g.hs.filter(h => h.a === 'answer').map(h => (h.p ? h.p + '. ' : '') + h.l) : [])]
    .filter(Boolean).map(s => /[.!?:…]$/.test(s) ? s : s + '.').join(' ');
};

/* ---------- krayon ---------- */
// Butir kertas tetap di tempatnya, jadi goresan berlubang seperti krayon di kertas kasar.
const G = 256, grain = new Float32Array(G * G);
{
  const r = new Float32Array(G * G).map(() => Math.random()), at = (x, y) => r[(y & 255) * G + (x & 255)];
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) grain[y * G + x] = (at(x, y) * 2 + at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1)) / 6;
}
const INK = { jingga: '#e4572e', kuning: '#eda91b', hijau: '#2f8f3a', merah: '#d0342c', putih: '#ffffff', biru: '#1d62b8' };
const NS = 'http://www.w3.org/2000/svg';
const mkPath = d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); return p; };
const pointsOf = d => {
  const out = [];
  for (const seg of d.split(/(?=M)/)) { const p = mkPath(seg), L = p.getTotalLength(), a = []; for (let s = 0; s <= L; s += 3) { const q = p.getPointAtLength(s); a.push([q.x, q.y]); } out.push(a); }
  return out;
};
let ink = null;
// Menggores `d` (path SVG) dengan kecepatan tangan. Mengembalikan janji saat selesai.
const draw = (d, { c = 'jingga', w = 11, v = 1900, wob = 3, press = .56 } = {}) => {
  const x = ink, t = token; if (!x) return Promise.resolve();
  const col = INK[c] || c, strokes = pointsOf(d), ph = rnd(0, 9);
  const dab = (px, py, i, n) => {
    const e = Math.min(1, i / 5, (n - i) / 7) * .35 + .65, W = w * e;
    px += Math.sin(i * .021 + ph) * wob + Math.sin(i * .11 + ph) * .7; py += Math.cos(i * .018 + ph) * wob + Math.sin(i * .13) * .7;
    x.fillStyle = col;
    for (let j = 0; j < w * 1.9; j++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * W / 2, qx = px + Math.cos(a) * r, qy = py + Math.sin(a) * r;
      if (grain[((qy * .62 | 0) & 255) * G + ((qx * .62 | 0) & 255)] > press - (1 - r / (W / 2)) * .05) continue;
      x.globalAlpha = .8; x.fillRect(qx, qy, 2.3, 2.3);
    }
  };
  if (calm.matches) { strokes.forEach(s => s.forEach((q, i) => dab(q[0], q[1], i, s.length))); return Promise.resolve(); }
  return new Promise(res => {
    let si = 0, i = 0, last = 0, hold = 0;
    const f = now => {
      if (t !== token || x !== ink) return res(false);
      if (!last) last = now - 16; let n = Math.max(1, Math.round(v * Math.min(50, now - last) / 3000)); last = now;
      if (hold > now) return requestAnimationFrame(f);
      while (n-- && si < strokes.length) { const s = strokes[si]; if (i < s.length) { dab(s[i][0], s[i][1], i, s.length); i++; } else { si++; i = 0; hold = now + 70; break; } }
      si < strokes.length ? requestAnimationFrame(f) : res(true);
    };
    requestAnimationFrame(f);
  });
};
const wipe = () => { ink?.clearRect(0, 0, 2000, 1125); };
const ring = (cx, cy, rx, ry, o) => { // lingkaran tangan: ujungnya lewat sedikit, tidak pernah pas
  let d = ''; const a0 = rnd(-2.3, -1.9), n = 46, end = 6.283 * 1.09, sk = rnd(.03, .06);
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + u * end, q = 1 + sk * (u - .5) * 1.7; d += `${i ? 'L' : 'M'}${cx + Math.cos(a) * rx * q} ${cy + Math.sin(a) * ry * (q + .02 * Math.sin(a * 2))}`; }
  return draw(d, { v: Math.max(1700, (rx + ry) * 7), ...o });
};
const under = (x0, x1, y, o) => { const m = (x0 + x1) / 2; return draw(`M${x0 - 4} ${y + 5}C${m - (x1 - x0) * .2} ${y - 1} ${m + (x1 - x0) * .2} ${y - 4} ${x1 + 8} ${y + 1}`, { w: 10, wob: 1.5, v: 2300, ...o }); };
const cross = (x, y, w, h, o) => draw(`M${x} ${y}L${x + w} ${y + h}M${x + w - 6} ${y - 4}L${x + 4} ${y + h + 4}`, { c: 'merah', w: 14, v: 2600, ...o });

/* ---------- gerak karakter: 12 gambar per detik, seperti animasi tangan ---------- */
const FR = 83;
const frames = async (list, fn) => { const t = token; for (const q of list) { if (t !== token) return; fn(q); await wait(FR); } };
const WAVE = { l: [-3, -7, -9, -6, 0, 5, 7, 4, -2, -7, -9, -5, 1, 5, 6, 3, 0], s1: [3, 7, 9, 5, 0, -3, -2, 4, 8, 9, 4, 0, -2, 0], s2: [-3, -7, -9, -5, 0, 3, 2, -4, -8, -9, -4, 0, 2, 0] };
const LEFTIES = { 30: 1 };
const busy = new Set();
const blinkOnce = async c => { if (calm.matches) return; c.classList.add('blink'); await wait(125); c.classList.remove('blink'); };
const wave = n => {
  const c = scene.querySelector('.char.' + n); if (!c || calm.matches) return;
  blinkOnce(c);
  c.querySelectorAll('[data-part]').forEach(async e => {
    if (busy.has(e)) return; busy.add(e);
    await frames(WAVE[e.dataset.part].map(a => LEFTIES[cur] && e.dataset.part === 'l' ? -a : a), a => e.style.transform = `rotate(${a}deg)`); busy.delete(e);
  });
};
const blinker = t => { const f = async () => { if (t !== token) return; const c = [...scene.querySelectorAll('.char')], e = c[Math.random() * c.length | 0]; if (e && !document.hidden) { await blinkOnce(e); if (Math.random() < .22) { await wait(130); if (t === token) blinkOnce(e); } } setTimeout(f, rnd(1700, 4200)); }; setTimeout(f, rnd(900, 1800)); };

/* ---------- bentuk ---------- */
const box = s => {
  if (s[0] === 'r') return [s[1], s[2], s[3], s[4]];
  if (s[0] === 'c') return [s[1] - s[3], s[2] - s[3], s[3] * 2, s[3] * 2];
  const pts = s[0] === 'p' ? s.slice(1).map(([x, y]) => [x, y, 0, 0]) : s.slice(1).map(box);
  const x = Math.min(...pts.map(p => p[0])), y = Math.min(...pts.map(p => p[1]));
  return [x, y, Math.max(...pts.map(p => p[0] + p[2])) - x, Math.max(...pts.map(p => p[1] + p[3])) - y];
};
const toPath = (s, ox, oy) => {
  if (s[0] === 'm') return s.slice(1).map(q => toPath(q, ox, oy)).join('');
  if (s[0] === 'p') return 'M' + s.slice(1).map(([x, y]) => `${x - ox} ${y - oy}`).join('L') + 'Z';
  if (s[0] === 'c') { const [, x, y, r] = s; return `M${x - ox - r} ${y - oy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`; }
  let [, x, y, w, h, r] = s; r = Math.min(r, w / 2, h / 2); x -= ox; y -= oy;
  return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
};
const el = (tag, cls, css, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); (parent || scene).append(e); return e; };
const place = (x, y, w, h) => ({ left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
const img = (src, cls, xywh, parent) => { const i = el('img', cls, place(...xywh), parent); i.src = src; i.alt = ''; return i; };
const push = e => { e.classList.add('push'); setTimeout(() => e.classList.remove('push'), 130); };

/* ---------- jejak krayon di tiap adegan ---------- */
const CAR = 'M838 690C842 600 890 566 975 568S1100 610 1098 690S1030 782 960 780S842 760 846 672';
const FX = {
  horn(h, [x, y]) { play('klakson'); if (cur === 33) return; for (const [i, r] of [38, 66, 94].entries()) setTimeout(() => cur && draw(`M${x - r * .8} ${y - 40 - r * .5}Q${x} ${y - 52 - r * 1.25} ${x + r * .8} ${y - 40 - r * .5}`, { w: 9 }), i * 120); },
  async look() { knock(); await draw('M1015 300C960 380 940 470 958 560'); await draw(CAR, { v: 2600 }); },
  async earWaves() { play('jalan', .8); for (const d of ['M1440 430Q1484 520 1440 610', 'M1478 404Q1534 520 1478 636', 'M1516 378Q1584 520 1516 662'].reverse()) await draw(d, { v: 2400 }); },
  async earTraffic() { play('jalan'); await draw('M770 250Q720 390 830 530', { v: 2200 }); await draw('M860 250Q818 370 912 490', { v: 2200 }); await draw('M944 262Q914 350 984 440', { v: 2200 }); },
  async smokeNose(h) { const [x, y] = h.at; play('asap'); await draw(cur === 4 ? `M860 830C980 800 900 690 1010 660S1090 600 ${x - 40} ${y + 10}` : `M420 330C520 170 640 380 760 350S900 430 ${x - 84} ${y + 26}`, { v: 1500, w: 12 }); },
  sun() { play('panas'); ring(113, 97, 112, 106, { c: 'jingga' }); },
  async itch() { play('panas', .8); await draw('M190 170C480 180 900 330 1160 520', { v: 2300 }); play('batu', .35); await draw('M1196 548l26-34l8 42l26-38l6 44l28-36l4 40', { v: 1300, wob: 1 }); },
};
const MOVE = { // tiap benda bergerak menurut beratnya
  panas: e => { play('panas'); return frames([1.03, 1.07, 1.1, 1.08, 1.03, 1, 1.03, 1.07, 1.09, 1.05, 1], s => e.style.transform = `scale(${s})`); },
  dingin: e => { play('es', .8); return frames([-5, 5, -6, 4, -5, 6, -4, 4, -2, 0], x => e.style.transform = `translateX(${x}px)`); },
  kasar: async e => { await frames([[-10, 1], [-24, 2.5], [-33, 3.5], [-35, 3.5], [-22, 2]], ([y, r]) => e.style.transform = `translateY(${y}px) rotate(${r}deg)`); play('batu'); await frames([[5, 0], [0, -.6], [0, 0]], ([y, r]) => e.style.transform = `translateY(${y}px) rotate(${r}deg)`); },
  halus: e => { play('bulu'); const l = []; for (let i = 0; i <= 34; i++) { const u = i / 34, up = u < .25 ? u / .25 : 1 - (u - .25) / .75; l.push([Math.sin(u * 12) * 34 * (1 - u) * Math.min(1, u * 5), -70 * up, Math.sin(u * 12 + 1) * 13 * (1 - u)]); } l.push([0, 0, 0]); return frames(l, ([x, y, r]) => e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`); },
};

/* ---------- aksi ---------- */
const mark = (h, i) => LINES[cur]?.[i];
const ACT = {
  next(h, e) { knock(.7); push(e); setTimeout(next, 90); },
  go(h, e) { knock(.7); push(e); setTimeout(() => go(h.to), 90); },
  finish(h, e) { knock(.7); push(e); closing = true; setTimeout(() => { closing = true; go(30); }, 90); },
  name(h) { knock(.35); wipe(); const [x, y, w, hh] = box(h.s); ring(x + w / 2, y + hh / 2, w / 2 + 14, hh / 2 + 12); },
  row(h, e) {
    knock(.35); const q = mark(h, h.n); if (!q || e.dataset.seen) return; e.dataset.seen = 1;
    under(q[0], q[1], q[2] + (cur === 2 ? 20 : 11), { c: cur === 2 ? (h.n ? 'jingga' : 'kuning') : cur === 29 ? 'jingga' : h.no ? 'merah' : 'hijau' });
    const all = [...scene.querySelectorAll('[data-row]')]; if (all.every(x => x.dataset.seen)) setTimeout(() => { wave('owi'); wave('made'); scene.querySelectorAll('.char').forEach(blinkOnce); }, 500);
  },
  reveal(h, e) { knock(.7); tilt(e); if (!e.dataset.r) { e.dataset.r = 1; const [w, hh] = WORDS[h.i]; img(`img/w${h.i}.webp`, 'word', [1658, h.y - hh * .44, w * .88, hh * .88]); } },
  sign(h, e) {
    if (h.i <= h.turn) { knock(.8); push(e); setTimeout(() => go(START_OF[h.i]), 90); }
    else { knock(.6); setTimeout(() => knock(.4), 150); tilt(e); hintSign(); }
  },
  fx(h, e, pt) { wipe(); const [x, y, w, hh] = box(h.s); FX[h.f](h, pt || [x + w / 2, y + hh * .3]); },
  async spot(h) { knock(.35); wipe(); if (await draw(h.line, { w: 9, v: 1100, wob: 1 }) !== false) { const z = h.zoom; z ? ring(z[0], z[1], z[2] + 12, z[2] + 12) : ring(h.e[0], h.e[1], 40, 36, { w: 9 }); } },
  async signal(h) { knock(.35); wipe(); if (h.snd === 'gema') play('jalan', .5); else if (h.snd === 'asap') play('asap', .8); if (await draw(h.path, { w: 13, v: 1000 }) !== false) { const [x, y, rx, ry] = cur === 10 ? [1808, 500, 158, 138] : cur === 18 ? [1774, 592, 150, 134] : [1787, 562, 132, 122]; ring(x, y, rx, ry); } },
  async taste(h) { knock(.35); wipe(); const [x, y, w, hh] = box(h.s); await ring(x + w / 2, y + hh / 2 + 2, w / 2 + 16, hh / 2 + 14, { c: h.ink }); draw(h.path, { c: h.ink, w: 11, v: 1000 }); },
  touch(h) { const e = scene.querySelector(`[data-item="${h.l.toLowerCase()}"]`); wipe(); const [x, y, w, hh] = box(h.s); if (!busy.has(e)) { busy.add(e); MOVE[h.l.toLowerCase()](e).then(() => { busy.delete(e); e.style.transform = ''; }); } under(x + w * .28, x + w * .72, y + hh - 32, { w: 9 }); },
  play() { listen(); },
  answer(h, e) {
    if (solved || e.dataset.no) return;
    if (cur === 34 && !scene.dataset.heard) { knock(.5); ring(840, 480, 126, 124); return; }
    const ok = cur === 34 ? h.k === riddle : h.ok, [x, y, w, hh] = box(h.s);
    if (ok) { ring(x + w / 2, y + hh / 2, w / 2 + 12, hh / 2 + (cur === 34 ? 0 : 6), { c: 'hijau', w: 15, v: 3400 }); win(); }
    else { e.dataset.no = 1; const s = Math.min(hh * .8, 110); cross(x + w / 2 - s * .75, y + hh / 2 - s / 2, s * 1.5, s); miss(); }
  },
};
const tilt = e => { if (calm.matches) return; e.classList.add('tilt'); e.style.transformOrigin = '45% 50%'; frames([1.3, -1, .7, -.3, 0], a => e.style.transform = `rotate(${a}deg)`).then(() => { e.classList.remove('tilt'); e.style.transform = ''; }); };
const hintSign = () => { const g = PAGES[cur], h = g.hs.find(h => h.i === h.turn); if (!h) return; const [w, hh] = WORDS[h.i], [x, y, , H] = box(h.s); wipe(); ring(x + 172 + w / 2, y + H / 2, w / 2 + 34, hh / 2 + 16); };

/* ---------- kuis ---------- */
let bannerT;
const banner = (n, stay) => {
  scene.querySelectorAll('.banner').forEach(b => b.remove()); clearTimeout(bannerT);
  const [x, y, w, h] = CUTS[n], f = n === 'coba' ? 1.09 : 1, b = img(`img/${n}.webp`, 'banner', [x - w * (f - 1) / 2, y - h * (f - 1) / 2, w * f, h * f]);
  b.alt = $('live').textContent = n === 'benar' ? 'Hebat! Jawabanmu Benar!' : 'Coba Lagi Ya!';
  if (!stay) bannerT = setTimeout(() => { b.classList.add('bye'); setTimeout(() => b.remove(), 280); }, 1700);
};
const win = () => { solved = true; stopRiddle(); setTimeout(() => play('benar', .7), 250); setTimeout(() => banner('benar', 1), 300); wave('owi'); wave('made'); scene.querySelectorAll('.char').forEach(blinkOnce); bar(); };
const miss = () => { knock(.7); setTimeout(() => knock(.5), 170); setTimeout(() => banner('coba'), 250); };

let riddle = null, riddleA = null;
const stopRiddle = () => { riddleA?.pause(); riddleA = null; };
// Gelombang digambar dari rekaman yang sedang diputar
const listen = () => {
  if (!sound) { sound = true; sndUI(); }
  stopRiddle(); const first = !scene.dataset.heard; scene.dataset.heard = 1; if (first && !solved) wipe();
  const a = riddleA = play(riddle), W = WAVES[riddle], t = token, c = scene.querySelector('.wv').getContext('2d'), t0 = performance.now();
  const f = now => {
    if (t !== token || riddleA !== a) return;
    const u = Math.min(1, (now - t0) / 1000 / W.d), n = Math.floor(u * 64);
    c.clearRect(0, 0, 320, 180); c.lineCap = 'round'; c.lineWidth = 3;
    for (let i = 0; i < 64; i++) { const h = i < n ? 3 + W.v[i] * 82 : 1.5; c.strokeStyle = i < n ? '#fff' : 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(4 + i * 4.95, 90 - h); c.lineTo(4 + i * 4.95, 90 + h); c.stroke(); }
    if (u < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
};

// Seret & lepas untuk huruf (soal 1) dan benda (soal 5). Bisa juga diketuk.
const dragKit = (defs, zones, done) => {
  const pick = { el: null }, zoned = !!zones[0].cls;
  const Z = zones.map(z => ({ ...z, has: null, el: el('button', 'slot ' + (z.cls || ''), place(z.x - z.w / 2, z.y - z.h / 2, z.w, z.h)) }));
  const D = defs.map(d => { const e = el('button', 'drag ' + d.cls, place(d.x, d.y, d.w, d.h)); e.setAttribute('aria-label', d.l); e.innerHTML = `<img src="${d.src}" alt="">`; return { ...d, el: e, at: null }; });
  const put = (d, z) => {
    if (d.at) d.at.has = null;
    if (z?.has && z.has !== d) { const o = z.has; o.at = null; o.el.style.transform = o.el.style.zIndex = ''; }
    d.at = z; if (z) z.has = d;
    d.el.style.transform = z ? `translate(${z.x + (z.ox?.[d.id]?.[0] || 0) - d.x - d.w / 2}px,${z.y + (z.ox?.[d.id]?.[1] || 0) - d.y - d.h / 2}px) scale(${d.scale || 1}) rotate(${z.rot?.[d.id] || 0}deg)` : '';
    d.el.style.zIndex = z && d.z ? d.z : '';
    select(null); setTimeout(() => knock(z ? .7 : .35), 130);
    if (Z.every(q => q.has)) { D.forEach(q => q.el.classList.add('lock')); const t = token; setTimeout(() => t === token && done(Z, D), 550); }
  };
  const select = d => { D.forEach(q => q.el.classList.toggle('sel', q === d && !q.at)); pick.el = d; Z.forEach(z => z.el.classList.toggle('ready', !!d && !z.has && zoned)); acts(); };
  const near = (x, y) => { let best = null, m = 1e9; Z.forEach(z => { const dd = Math.hypot((x - z.x) / z.w, (y - z.y) / z.h); if (dd < m) { m = dd; best = z; } }); return m < 1.15 ? best : null; };
  const tap = d => {
    if (solved || d.el.classList.contains('lock')) return;
    if (zoned) { d.at ? put(d, null) : select(pick.el === d ? null : d); if (pick.el) knock(.35); }
    else put(d, d.at ? null : Z.find(z => !z.has));
  };
  D.forEach(d => {
    let s = null;
    d.el.addEventListener('pointerdown', ev => { if (solved || d.el.classList.contains('lock')) return; s = { x: ev.clientX, y: ev.clientY, m: 0, tr: new DOMMatrix(getComputedStyle(d.el).transform) }; d.el.setPointerCapture(ev.pointerId); });
    d.el.addEventListener('pointermove', ev => {
      if (!s) return; const dx = (ev.clientX - s.x) / k, dy = (ev.clientY - s.y) / k;
      if (!s.m && Math.hypot(ev.clientX - s.x, ev.clientY - s.y) < 6) return;
      s.m = 1; d.el.classList.add('now'); d.el.style.transform = `translate(${s.tr.e + dx}px,${s.tr.f + dy}px) scale(${d.scale ? 1 + (d.scale - 1) * .6 : 1.04})`;
      s.cx = d.x + d.w / 2 + s.tr.e + dx; s.cy = d.y + d.h / 2 + s.tr.f + dy;
      const z = near(s.cx, s.cy); Z.forEach(q => q.el.classList.toggle('over', q === z));
    });
    const end = ev => { if (!s) return; const m = s.m, c = [s.cx, s.cy]; s = null; d.el.classList.remove('now'); Z.forEach(q => q.el.classList.remove('over')); if (m) { put(d, ev.type === 'pointercancel' ? null : near(...c)); d.skip = performance.now(); } };
    d.el.addEventListener('pointerup', end); d.el.addEventListener('pointercancel', end);
    d.el.addEventListener('click', () => { if (performance.now() - (d.skip || -1e3) > 80) tap(d); });
  });
  Z.forEach(z => { z.el.setAttribute('aria-label', z.l); z.el.addEventListener('click', () => { if (pick.el) put(pick.el, z); }); });
  const reset = () => { D.forEach(d => { d.at = null; d.el.classList.remove('lock'); d.el.style.transform = d.el.style.zIndex = ''; }); Z.forEach(z => z.has = null); acts(); };
  kit = { D, Z, tap, put, pick, reset };
};
let kit = null;
const quizLetters = () => {
  const pos = CUTS[32], L = ['T', 'A', 'M', 'A'];
  dragKit(L.map((l, i) => { const [x, y, w, h] = pos['t' + i]; return { l, id: i, x, y, w, h, cls: 'tile', src: `img/32-t${i}.webp` }; }),
    [609, 869, 1131, 1391].map((x, i) => ({ l: 'Kotak ' + (i + 1), x, y: 762, w: 200, h: 190 })),
    Z => {
      if (Z.map(z => z.has.l).join('') === 'MATA') { ring(1000, 764, 535, 122, { c: 'hijau', w: 15, v: 3800 }); win(); }
      else { cross(860, 700, 280, 130); miss(); const t = token; setTimeout(() => { if (t === token) { wipe(); kit.reset(); } }, 1300); }
    });
};
const quizDress = () => {
  const P = CUTS[36], mk = (id, l, scale, z) => { const [x, y, w, h] = P[id]; return { id, l, x, y, w, h, scale, z, cls: 'item2', src: `img/36-${id}.webp` }; };
  const rot = { topi: 3, masker: 4, kacamata: 10 };
  dragKit([mk('topi', 'Topi', 1.72, 7), mk('masker', 'Masker', 1.12, 5), mk('kacamata', 'Kacamata', 1.3, 6)], [
    { l: 'Kepala', id: 'topi', cls: 'zone', x: 978, y: 452, w: 330, h: 140, rot, ox: { topi: [2, 8] } },
    { l: 'Mata', id: 'kacamata', cls: 'zone', x: 950, y: 600, w: 230, h: 96, rot, ox: { kacamata: [22, 2] } },
    { l: 'Hidung', id: 'masker', cls: 'zone', x: 966, y: 686, w: 180, h: 100, rot, ox: { masker: [8, 6] } },
  ], async Z => {
    const ok = Z.every(z => z.has.id === z.id), t = token;
    await wait(500); if (t !== token) return;
    if (ok) { solved = true; go(38); } else go(37);
  });
};

/* ---------- pindah halaman ---------- */
const next = () => {
  if (PAGES[cur].quiz && !solved) return knock(.4);
  if (cur === 30 && closing) { closing = false; return go(1); }
  if (cur === 37) return go(36);
  if (cur === 36) return go(38);
  if (cur < N) go(cur + 1);
};
const prev = () => go(cur === 38 || cur === 37 ? 36 : cur - 1);

const character = (p, n) => {
  const [x, y, w, h] = cuts(p)[n], c = el('div', 'char ' + n), body = `img/${pad(p)}-${n}.webp`, P = PARTS[p + n] || [];
  const part = ([q, a, b, d, e, px, py]) => { const i = img(`img/${pad(p)}-${n}-${q}.webp`, '', [a, b, d, e], c); i.dataset.part = q; i.style.transformOrigin = `${px - a}px ${py - b}px`; };
  const behind = n === 'made' && p !== 3; // lengan masuk ke dalam lengan baju
  if (behind) P.forEach(part);
  img(body, '', [x, y, w, h], c);
  if (!behind) P.forEach(part);
  if (LIDS[p + n]) img(`img/${pad(p)}-${n}-k.webp`, 'lid', LIDS[p + n], c);
};

async function go(p, first) {
  p = Math.max(1, Math.min(N, p | 0)); if (p === cur) return;
  const rev = p < cur, t = ++token; stopRiddle(); clearTimeout(bannerT); fadeAll();
  if (p !== 30) closing = false;
  await loadPage(p); if (t !== token) return;
  const old = scene, g = PAGES[p]; cur = p; kit = null; busy.clear();
  if (g.quiz) solved = false;
  const url = bgUrl(p);
  scene = document.createElement('div'); scene.className = 'scene'; stage.append(scene);
  el('div', 'bg', { backgroundImage: `url(${url})` });
  for (const n of ['owi', 'made']) if (cuts(p)[n]) {
    const [x, y, w, h] = cuts(p)[n], b = el('button', 'hit', place(x + w * .24, y + h * .1, w * .52, h * .8)); b.setAttribute('aria-label', n === 'owi' ? 'Owi' : 'Made');
    b.addEventListener('click', () => { const c = scene.querySelector('.char.' + n); PARTS[cur + n] ? wave(n) : blinkOnce(c); });
  }
  g.hs.forEach((h, i) => {
    h.n = i; const [x, y, w, hh] = box(h.s), b = el('button', 'hs', place(x, y, w, hh));
    b.setAttribute('aria-label', h.l); b.dataset.l = h.l; if (h.a === 'row' && LINES[p]?.[i]) b.dataset.row = 1;
    if (!h.bare) el('span', 'art', { backgroundImage: `url(${url})`, backgroundPosition: `${-x}px ${-y}px`, clipPath: `path("${toPath(h.s, x, y)}")` }, b);
    b.addEventListener('click', ev => { const v = view.getBoundingClientRect(); ACT[h.a](h, b, ev.detail ? [(ev.clientX - v.left) / k, (ev.clientY - v.top) / k] : null); });
    h.el = b;
  });
  if (p === 26) for (const n in ITEMS) img(`img/26-${n}.webp`, 'item', ITEMS[n]).dataset.item = n;
  for (const n of ['owi', 'made']) if (cuts(p)[n]) character(p, n);
  if (g.quiz === 'letters') quizLetters();
  if (g.quiz === 'dress') quizDress();
  if (g.quiz === 'sound') { const c = ['klakson', 'burung', 'hujan'].filter(x => x !== riddle); riddle = c[Math.random() * c.length | 0]; const v = el('canvas', 'wv', { left: '980px', top: '392px', width: '320px', height: '180px', inset: '392px auto auto 980px', zIndex: 3 }); v.width = 320; v.height = 180; }
  const cv = el('canvas', 'ink'); cv.width = 2000; cv.height = 1125; ink = cv.getContext('2d');

  const slide = old && !calm.matches;
  if (old) {
    old.inert = true;
    if (slide) {
      const s = scene, d = rev ? -2000 : 2000; s.style.transform = `translateX(${d}px)`; void s.offsetWidth;
      s.classList.add('go'); old.classList.add('go'); s.style.transform = 'none'; old.style.transform = `translateX(${-d}px)`;
      setTimeout(() => { old.remove(); s.classList.remove('go'); s.style.transform = ''; }, 580);
    } else old.remove();
    step(); setTimeout(() => t === token && step(), 300);
  }
  document.body.style.background = EDGE[p - 1];
  setTimeout(() => {
    if (t !== token) return;
    blinker(t);
    if (g.hs.some(h => h.a === 'sign')) hintSign();
    if ([1, 3, 30, 31].includes(p)) { wave('made'); setTimeout(() => t === token && wave('owi'), 260); } else if (PARTS[p + 'owi']) wave('owi');
    if (p === 4 && !first) play('jalan', .4);
    g.hs.forEach(h => h.ring && (async () => { for (const [a, c, r] of h.ring) await ring(a, c, r + 8, r + 8); })());
    if (g.party && !first) g.party > 1 ? play('tepuk', .35) : play('benar', .7);
  }, slide ? 700 : 350);
  $('live').textContent = pageText(p);
  read(); bar();
  try { history.replaceState(null, '', '#hal-' + p); } catch {}
  loadPage(p + 1); loadPage(p + 2); if (p === 36) { loadPage(37); loadPage(38); }
  ['owi', 'made'].forEach(n => LIDS[p + n] && load(`img/${pad(p)}-${n}-k.webp`));
  if (g.quiz) ['benar', 'coba'].forEach(n => load(`img/${n}.webp`));
}

/* ---------- panel baca (layar tegak) ---------- */
const btn = (txt, cls, fn, small) => { const b = document.createElement('button'); b.textContent = txt; b.className = cls || ''; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } b.addEventListener('click', fn); return b; };
function acts() {
  const A = $('acts'), g = PAGES[cur]; A.textContent = '';
  const head = t => { const h = document.createElement('h3'); h.textContent = t; A.append(h); };
  if (kit) {
    kit.D.forEach(d => A.append(btn(d.l, kit.pick.el === d ? 'sel' : '', () => kit.tap(d))));
    if (g.quiz === 'dress') { head('Taruh di'); kit.Z.forEach(z => A.append(btn(z.l, 'z', () => kit.pick.el && kit.put(kit.pick.el, z)))); }
    return;
  }
  let sec = null;
  g.hs.forEach(h => {
    if (h.q) return;
    if (g.lists) { const s = h.no ? 1 : 0; if (s !== sec) { sec = s; head(g.lists[s][0]); } }
    A.append(btn((h.p ? h.p + '. ' : '') + h.l, h.main ? 'go' : '', () => h.el.click(), h.d));
  });
}
const read = () => {
  const g = PAGES[cur]; $('rh').textContent = g.h || ''; $('rh').hidden = !g.h; $('rt').textContent = '';
  (g.t || []).forEach(t => { const p = document.createElement('p'); p.textContent = t; $('rt').append(p); });
  $('read').scrollTop = 0; acts();
};

/* ---------- bilah bawah: jalur seperti di peta Owi ---------- */
$('trail').innerHTML = CHAPTERS.map((c, i) => `${i ? '<i></i>' : ''}<button data-p="${c.a}" class="${c.i ? '' : 't'}" aria-label="${c.n}">${c.i ? `<img src="img/i-${c.i}.webp" alt="">` : ''}<span class="lb">${c.n}</span></button>`).join('');
const chapBtns = [...$('trail').querySelectorAll('button')], links = [...$('trail').querySelectorAll('i')];
chapBtns.forEach(b => b.addEventListener('click', () => go(+b.dataset.p)));
function bar() {
  const c = CHAPTERS.findIndex(c => cur >= c.a && cur <= c.b);
  chapBtns.forEach((b, i) => { b.classList.toggle('cur', i === c); b.classList.toggle('done', i < c); i === c ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  links.forEach((l, i) => l.classList.toggle('f', i < c));
  $('num').textContent = `${cur} / ${N}`;
  $('bPrev').disabled = cur === 1;
  const lock = !!PAGES[cur].quiz && !solved;
  $('bNext').disabled = lock || cur === N; $('bNext').title = lock ? 'Jawab soalnya dulu ya!' : 'Halaman berikutnya';
  $('fPrev').disabled = cur === 1;
  $('fNext').disabled = lock || cur === N; $('fNext').title = $('bNext').title;
}
$('bNext').addEventListener('click', next);
$('bPrev').addEventListener('click', prev);
$('fNext').addEventListener('click', next);
$('fPrev').addEventListener('click', prev);
const sndUI = () => { $('bSnd').querySelector('.w').style.display = sound ? '' : 'none'; $('bSnd').querySelector('.x').style.display = sound ? 'none' : ''; $('bSnd').setAttribute('aria-pressed', sound); try { localStorage.setItem('pancaindra-suara', sound ? '1' : '0'); } catch {} };
$('bSnd').addEventListener('click', () => { sound = !sound; if (!sound) { stopRiddle(); live.forEach(a => a.pause()); live.clear(); } sndUI(); knock(.4); });
sndUI();
if (!document.documentElement.requestFullscreen) $('bFull').hidden = true;
$('bFull').addEventListener('click', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });

/* ---------- daftar isi ---------- */
const menu = $('menu');
const closeMenu = () => { menu.hidden = true; $('bMenu').focus(); };
$('bMenu').addEventListener('click', () => {
  menu.innerHTML = `<header><h2>Daftar isi</h2><button class="ib" id="mx" aria-label="Tutup"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>` + CHAPTERS.map(c => `<h3>${c.n}</h3><div class="grid">${Array.from({ length: c.b - c.a + 1 }, (_, i) => c.a + i).map(p => `<button data-p="${p}" class="${p === cur ? 'cur' : ''}"><i style="background-position:${(p - 1) % 8 / 7 * 100}% ${((p - 1) / 8 | 0) / 4 * 100}%"></i>Halaman ${p}</button>`).join('')}</div>`).join('') + `<p class="kr">Suara klakson, burung, hujan, jalan, kayu, langkah, dan tepuk tangan: rekaman berlisensi CC0 dari Freesound, lewat kumpulan ESC-50.</p>`;
  menu.hidden = false; $('mx').addEventListener('click', closeMenu); $('mx').focus();
  menu.querySelector('.cur')?.scrollIntoView({ block: 'center' });
});
menu.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { closeMenu(); go(+b.dataset.p); } });

/* ---------- papan tik, geser, ukuran ---------- */
addEventListener('keydown', e => {
  if (!menu.hidden) { if (e.key === 'Escape') closeMenu(); return; }
  if (e.key === 'ArrowRight' || e.key === 'PageDown') next();
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
  else if (e.key === 'Home') go(1);
});
let sw = null;
view.addEventListener('touchstart', e => { sw = e.touches.length === 1 && !e.target.closest('.drag') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
view.addEventListener('touchend', e => { if (!sw) return; const d = e.changedTouches[0].clientX - sw[0], v = e.changedTouches[0].clientY - sw[1]; sw = null; if (Math.abs(d) > 70 && Math.abs(d) > 2 * Math.abs(v)) d < 0 ? next() : prev(); }, { passive: true });
const fit = () => {
  const port = matchMedia('(orientation:portrait) and (max-width:900px)').matches;
  const W = Math.max(200, ($('main').clientWidth || innerWidth) - (port ? 20 : 0));
  const H = Math.max(150, ($('main').clientHeight || innerHeight) - (port ? 84 : 0));
  k = Math.min(W / 2000, H / 1125);
  view.style.width = 2000 * k + 'px'; view.style.height = 1125 * k + 'px'; stage.style.transform = `scale(${k})`;
};
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 100)); fit();
const fromHash = () => +(/^#hal-(\d+)$/.exec(location.hash) || [])[1] || 1;
addEventListener('hashchange', () => go(fromHash()));
go(fromHash(), true);
}

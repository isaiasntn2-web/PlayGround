import * as THREE from '../vendor/three.module.js';

const cache = new Map();
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tex(canvas, opts = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = opts.aniso || 4;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat, opts.repeat); }
  t.needsUpdate = true;
  return t;
}
function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function glowTexture() {
  if (cache.has('glow')) return cache.get('glow');
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,.9)');
  g.addColorStop(0.45, 'rgba(255,255,255,.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = tex(c); cache.set('glow', t); return t;
}

export function smokeTexture() {
  if (cache.has('smoke')) return cache.get('smoke');
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  const rnd = seeded(7);
  for (let i = 0; i < 26; i++) {
    const px = 40 + rnd() * 176, py = 40 + rnd() * 176, r = 20 + rnd() * 70;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(255,255,255,.06)');
    g.addColorStop(0.6, 'rgba(255,255,255,.025)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  }
  const t = tex(c); cache.set('smoke', t); return t;
}

export function floorTexture() {
  if (cache.has('floor')) return cache.get('floor');
  const S = 1024, c = makeCanvas(S, S), x = c.getContext('2d');
  const rnd = seeded(42);
  x.fillStyle = '#0d1420'; x.fillRect(0, 0, S, S);
  const n = 4, ts = S / n;
  for (let iy = 0; iy < n; iy++) for (let ix = 0; ix < n; ix++) {
    const v = 25 + Math.floor(rnd() * 17);
    x.fillStyle = `rgb(${v},${v + 5},${v + 14})`;
    x.fillRect(ix * ts + 2, iy * ts + 2, ts - 4, ts - 4);
    // inner bevel
    const g = x.createLinearGradient(ix * ts, iy * ts, ix * ts + ts, iy * ts + ts);
    g.addColorStop(0, 'rgba(120,170,210,.14)');
    g.addColorStop(0.5, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.22)');
    x.fillStyle = g; x.fillRect(ix * ts + 2, iy * ts + 2, ts - 4, ts - 4);
    // tile cracks
    if (rnd() > 0.3) {
      x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1;
      let px = ix * ts + rnd() * ts, py = iy * ts + 2;
      x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { px += (rnd() - .5) * 40; py += ts / 5; x.lineTo(px, py); }
      x.stroke();
    }
    // faint rune engravings
    if (rnd() > 0.66) {
      x.save();
      x.translate(ix * ts + ts / 2, iy * ts + ts / 2);
      x.strokeStyle = 'rgba(90,180,235,.26)'; x.lineWidth = 2;
      x.beginPath(); x.arc(0, 0, ts * .18, 0, Math.PI * 2); x.stroke();
      x.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2;
        x[k ? 'lineTo' : 'moveTo'](Math.cos(a) * ts * .18, Math.sin(a) * ts * .18);
      }
      x.closePath(); x.stroke();
      x.restore();
    }
  }
  // grout glow
  x.strokeStyle = 'rgba(54,132,184,.4)'; x.lineWidth = 3;
  for (let i = 0; i <= n; i++) {
    x.beginPath(); x.moveTo(i * ts, 0); x.lineTo(i * ts, S); x.stroke();
    x.beginPath(); x.moveTo(0, i * ts); x.lineTo(S, i * ts); x.stroke();
  }
  cache.set('floor', tex(c, { repeat: 5, aniso: 8 }));
  return cache.get('floor');
}

export function runeTexture() {
  if (cache.has('rune')) return cache.get('rune');
  const S = 1024, c = makeCanvas(S, S), x = c.getContext('2d');
  x.clearRect(0, 0, S, S);
  const cx = S / 2, cy = S / 2;
  const drawRing = (r, w, alpha, dash = 0, color = '108,208,255') => {
    x.beginPath(); x.setLineDash(dash ? [dash, S] : []);
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.strokeStyle = `rgba(${color},${alpha})`; x.lineWidth = w;
    x.shadowColor = `rgba(${color},.8)`; x.shadowBlur = 14;
    x.stroke(); x.setLineDash([]); x.shadowBlur = 0;
  };
  // soft inner glow
  const g = x.createRadialGradient(cx, cy, 40, cx, cy, S * .48);
  g.addColorStop(0, 'rgba(40,130,200,.10)');
  g.addColorStop(.6, 'rgba(30,90,160,.05)');
  g.addColorStop(1, 'rgba(20,60,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  drawRing(470, 3, .5);
  drawRing(452, 1, .3, 10);
  drawRing(370, 2, .4, 26);
  drawRing(300, 1.4, .3);
  drawRing(190, 3, .48);
  drawRing(168, 1, .3, 7);
  // concentric glyph ticks
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2, inner = 408, outer = 370 + (i % 4) * 16;
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    x.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    x.strokeStyle = 'rgba(100,200,255,.36)'; x.lineWidth = i % 4 ? 1 : 2.4; x.stroke();
  }
  // heptagram
  for (let star = 0; star < 2; star++) {
    const R = star ? 150 : 250;
    x.beginPath();
    for (let i = 0; i <= 7; i++) {
      const a = (i * 3 + star * 2) / 7 * Math.PI * 2 - Math.PI / 2;
      x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    }
    x.strokeStyle = star ? 'rgba(148,112,255,.5)' : 'rgba(96,196,255,.42)';
    x.lineWidth = star ? 3 : 2; x.shadowColor = star ? '#9a6bff' : '#4fc3ff'; x.shadowBlur = 15; x.stroke(); x.shadowBlur = 0;
  }
  // glyph blocks
  const rnd = seeded(99);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    x.save();
    x.translate(cx + Math.cos(a) * 330, cy + Math.sin(a) * 330);
    x.rotate(a);
    x.strokeStyle = 'rgba(126,220,255,.35)'; x.lineWidth = 2;
    x.beginPath();
    for (let k = 0; k < 4; k++) {
      x.lineTo((rnd() - .5) * 22, (rnd() - .5) * 22);
    }
    x.stroke(); x.restore();
  }
  cache.set('rune', tex(c));
  return cache.get('rune');
}

export function portalTexture() {
  if (cache.has('portal')) return cache.get('portal');
  const S = 512, c = makeCanvas(S, S), x = c.getContext('2d');
  const cx = S / 2, cy = S / 2;
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, S * .48);
  g.addColorStop(0, 'rgba(10,5,30,0)');
  g.addColorStop(.52, 'rgba(70,30,160,.14)');
  g.addColorStop(.72, 'rgba(140,90,255,.42)');
  g.addColorStop(.85, 'rgba(70,210,255,.65)');
  g.addColorStop(.93, 'rgba(150,220,255,.22)');
  g.addColorStop(1, 'rgba(40,110,200,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.fillStyle = `rgba(${120 + i * 5},${180 + i * 4},255,${.1 + (i % 3) * .08})`;
    x.fillRect(S * .31, -4, S * .18, 8);
    x.restore();
  }
  x.strokeStyle = 'rgba(160,230,255,.7)'; x.lineWidth = 3;
  x.shadowColor = '#6fd8ff'; x.shadowBlur = 30;
  x.beginPath(); x.arc(cx, cy, S * .405, 0, Math.PI * 2); x.stroke();
  x.shadowBlur = 0;
  cache.set('portal', tex(c));
  return cache.get('portal');
}

export function slashTexture() {
  if (cache.has('slash')) return cache.get('slash');
  const W = 512, H = 256, c = makeCanvas(W, H), x = c.getContext('2d');
  x.clearRect(0, 0, W, H);
  // crescent arc
  x.save();
  x.translate(W / 2, H / 2 + 46);
  x.beginPath();
  x.arc(0, 0, 196, Math.PI * 1.08, Math.PI * 1.92);
  x.lineWidth = 27; x.strokeStyle = 'rgba(70,170,255,.16)';
  x.shadowColor = '#50c8ff'; x.shadowBlur = 36; x.stroke();
  x.beginPath();
  x.arc(0, 0, 193, Math.PI * 1.1, Math.PI * 1.9);
  x.lineWidth = 12; x.strokeStyle = 'rgba(160,235,255,.55)'; x.stroke();
  x.beginPath();
  x.arc(0, 0, 191, Math.PI * 1.14, Math.PI * 1.86);
  x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke();
  x.restore();
  // speed streaks
  for (let i = 0; i < 8; i++) {
    x.globalAlpha = .08 + i * .02;
    x.fillStyle = '#bfefff';
    x.fillRect(30 + i * 17, 30 + (i % 3) * 6, 240 + i * 4, 1.5);
  }
  x.globalAlpha = 1;
  cache.set('slash', tex(c));
  return cache.get('slash');
}

export function shadowAuraTexture() {
  if (cache.has('aura')) return cache.get('aura');
  const S = 256, c = makeCanvas(S, S), x = c.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(60,20,120,.0)');
  g.addColorStop(.55, 'rgba(70,30,140,.18)');
  g.addColorStop(.8, 'rgba(140,90,255,.4)');
  g.addColorStop(.94, 'rgba(190,160,255,.16)');
  g.addColorStop(1, 'rgba(120,80,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  cache.set('aura', tex(c));
  return cache.get('aura');
}

export function textTexture(text, color = '#ffffff', opts = {}) {
  const key = `t|${text}|${color}|${opts.size || 64}`;
  if (cache.has(key)) return cache.get(key);
  const W = 512, H = 160, c = makeCanvas(W, H), x = c.getContext('2d');
  x.clearRect(0, 0, W, H);
  const size = opts.size || 74;
  x.font = `${opts.weight || 700} ${size}px Orbitron, Arial Black, sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = color; x.shadowBlur = 22;
  x.fillStyle = color;
  x.fillText(text, W / 2, H / 2);
  x.shadowBlur = 0;
  x.fillStyle = '#ffffff';
  x.globalAlpha = .85;
  x.fillText(text, W / 2, H / 2);
  x.globalAlpha = 1;
  const t = tex(c);
  t.userData = { aspect: W / H };
  cache.set(key, t);
  if (cache.size > 120) {
    const first = cache.keys().next().value;
    if (first.startsWith('t|')) { cache.get(first)?.dispose(); cache.delete(first); }
  }
  return t;
}

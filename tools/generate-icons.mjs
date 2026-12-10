#!/usr/bin/env node
/*
 * Gera os ícones do jogo sem dependências externas.
 * Um pequeno rasterizador com supersampling desenha o símbolo do Monarca:
 * um portão em forma de losango, uma lâmina central e cristais orbitando.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const clamp01 = v => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a + (b - a) * t;
const hex = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

function makePng(width, height, pixels) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    pixels.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

let crcTable;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* alpha compositing over a [r,g,b,a] float target */
function over(dst, r, g, b, a) {
  if (a <= 0) return;
  const inv = 1 - a;
  dst[0] = dst[0] * inv + r * a;
  dst[1] = dst[1] * inv + g * a;
  dst[2] = dst[2] * inv + b * a;
  dst[3] = dst[3] * inv + a;
}

/* signed distance to a diamond |x|+|y| = r */
const diamondDist = (x, y, r) => Math.abs(x) + Math.abs(y) - r;

function paint(nx, ny, safe) {
  const c = [0, 0, 0, 1];
  const d = Math.hypot(nx, ny);

  // fundo radial azul-noite
  const glow = clamp01(1 - d / 0.95);
  const g2 = glow * glow;
  c[0] = mix(3, 16, g2);
  c[1] = mix(6, 42, g2);
  c[2] = mix(14, 82, g2);

  // aura violeta no centro
  const violet = clamp01(1 - d / 0.55) ** 3;
  c[0] += violet * 34;
  c[1] += violet * 10;
  c[2] += violet * 58;

  // névoa diagonal
  const mist = Math.max(0, 1 - Math.abs(nx * .6 + ny * .8 + .05) / .55);
  c[0] += mist * mist * 9;
  c[1] += mist * mist * 20;
  c[2] += mist * mist * 42;

  // anel externo + ticks
  const ringR = safe ? 0.735 : 0.845;
  const ringD = Math.abs(d - ringR);
  if (ringD < 0.007) over(c, 66, 174, 255, 0.55 * (1 - ringD / 0.007));
  if (ringD < 0.045) over(c, 40, 118, 210, 0.10 * (1 - ringD / 0.045));
  if (d > ringR - 0.012 && d < ringR + 0.012) {
    const ang = Math.atan2(ny, nx);
    const tick = Math.abs(Math.sin(ang * 8));
    if (tick > 0.985) over(c, 130, 228, 255, 0.85);
  }

  // losango externo (portão)
  const outerR = safe ? 0.585 : 0.675;
  const dd = diamondDist(nx, ny, outerR);
  if (dd > 0 && dd < 0.012) over(c, 92, 214, 255, 0.95);
  if (dd >= 0 && dd < 0.075) over(c, 43, 155, 255, 0.16 * (1 - dd / 0.075));
  if (dd < 0) {
    // interior escuro com brilho
    const inn = clamp01(-dd / outerR);
    over(c, 4, 12, 28, 0.78 - inn * .15);
    over(c, 25, 86, 150, 0.10 * (1 - inn));
  }
  if (dd > -0.008 && dd < 0) over(c, 150, 235, 255, 0.6);

  // segundo losango violeta
  const innerR = safe ? 0.455 : 0.525;
  const d2 = diamondDist(nx, ny, innerR);
  if (d2 > 0 && d2 < 0.009) over(c, 166, 118, 255, 0.9);
  if (d2 >= 0 && d2 < 0.05) over(c, 146, 86, 255, 0.14 * (1 - d2 / 0.05));

  // lâmina central
  const bladeTop = safe ? -0.33 : -0.39;
  const bladeBottom = safe ? 0.30 : 0.35;
  const bladeW = safe ? 0.026 : 0.031;
  if (ny > bladeTop && ny < bladeBottom) {
    const taper = ny > 0.16 ? 1 - (ny - 0.16) / (bladeBottom - 0.16) * 0.72 : 1;
    if (Math.abs(nx) < bladeW * taper) {
      over(c, 225, 248, 255, 0.98);
      over(c, 120, 215, 255, 0.45);
    }
    if (Math.abs(nx) < bladeW * taper + 0.025) {
      over(c, 80, 190, 255, 0.12);
    }
  }
  // guarda e cabo
  if (ny > 0.155 && ny < 0.195 && Math.abs(nx) < (safe ? 0.15 : 0.17)) over(c, 144, 224, 255, 0.95);
  if (ny > 0.195 && ny < 0.30 && Math.abs(nx) < 0.022) over(c, 192, 234, 255, 0.92);
  if (ny > 0.285 && ny < 0.31 && Math.abs(nx) < 0.06) over(c, 144, 224, 255, 0.9);
  // gema
  const gem = Math.abs(nx) / 0.052 + Math.abs(ny + 0.02) / 0.052;
  if (gem < 1) {
    over(c, 182, 132, 255, 0.95);
    if (gem < 0.45) over(c, 240, 226, 255, 0.9);
  }

  // quatro cristais nos cantos
  const pts = [[0, -0.665], [0, 0.665], [-0.665, 0], [0.665, 0]];
  const pr = safe ? 0.032 : 0.038;
  for (const [px, py] of pts) {
    const cd = (Math.abs(nx - px) + Math.abs(ny - py)) / (pr * 2.4);
    if (cd < 1) {
      over(c, 120, 226, 255, 0.9 * (1 - cd * .35));
      if (cd < 0.5) over(c, 230, 252, 255, 0.9);
    }
    const halo = Math.hypot(nx - px, ny - py);
    if (halo < pr * 3) over(c, 70, 170, 255, 0.10 * (1 - halo / (pr * 3)));
  }

  // vinheta
  const vig = clamp01((d - 0.72) / 0.55);
  over(c, 0, 2, 8, vig * vig * 0.72);

  return c;
}

function render(size, safe = false, samples = 3) {
  const pixels = Buffer.alloc(size * size * 4);
  const inv = 1 / (size - 1);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = (x + (sx + 0.5) / samples) * inv * 2 - 1;
          const py = (y + (sy + 0.5) / samples) * inv * 2 - 1;
          const c = paint(px, py, safe);
          r += c[0]; g += c[1]; b += c[2]; a += c[3];
        }
      }
      const n = samples * samples;
      const i = (y * size + x) * 4;
      pixels[i] = Math.round(clamp01(r / n / 255) * 255);
      pixels[i + 1] = Math.round(clamp01(g / n / 255) * 255);
      pixels[i + 2] = Math.round(clamp01(b / n / 255) * 255);
      pixels[i + 3] = Math.round(clamp01(a / n) * 255);
    }
  }
  return makePng(size, size, pixels);
}

const outputs = [
  ['assets/icon-192.png', 192, false, 3],
  ['assets/icon-512.png', 512, false, 3],
  ['assets/icon-maskable-512.png', 512, true, 3],
  ['assets/icon-1024.png', 1024, false, 2],
  ['assets/apple-touch-icon.png', 180, false, 3],
  ['android/res/mipmap-mdpi/ic_launcher.png', 48, false, 4],
  ['android/res/mipmap-hdpi/ic_launcher.png', 72, false, 4],
  ['android/res/mipmap-xhdpi/ic_launcher.png', 96, false, 4],
  ['android/res/mipmap-xxhdpi/ic_launcher.png', 144, false, 3],
  ['android/res/mipmap-xxxhdpi/ic_launcher.png', 192, false, 3]
];

for (const [rel, size, safe, samples] of outputs) {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  const png = render(size, safe, samples);
  writeFileSync(file, png);
  console.log(`${rel}  ${size}x${size}  ${(png.length / 1024).toFixed(1)} kB`);
}

// favicon SVG para navegadores que preferem vetor
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><radialGradient id="g" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="#123a63"/><stop offset=".55" stop-color="#08152b"/><stop offset="1" stop-color="#03060d"/></radialGradient></defs>
<rect width="512" height="512" rx="88" fill="url(#g)"/>
<circle cx="256" cy="256" r="216" fill="none" stroke="#42aeff" stroke-opacity=".55" stroke-width="4"/>
<path d="M256 92 412 256 256 420 100 256Z" fill="#061225" fill-opacity=".7" stroke="#5cd6ff" stroke-width="7"/>
<path d="M256 144 360 256 256 368 152 256Z" fill="none" stroke="#a676ff" stroke-width="5"/>
<path d="M256 166 266 250 256 342 246 250Z" fill="#d9f4ff"/>
<path d="M256 166 266 250 246 250Z" fill="#5cd6ff"/>
<path d="M206 268h100v8H206z" fill="#8be4ff"/>
<path d="M250 276h12v34h-12z" fill="#bfeaff"/>
<path d="M240 310h32v7h-32z" fill="#8be4ff"/>
<path d="M256 214l16 26-16 16-16-16Z" fill="#b487ff"/>
<path d="M256 52l14 26-14 20-14-20Zm0 382 14-26-14-20-14 20ZM52 256l26-14 20 14-20 14Zm408 0-26-14-20 14 20 14Z" fill="#7fdcff"/>
</svg>`;
writeFileSync(join(ROOT, 'assets/icon.svg'), svg);
console.log('assets/icon.svg');

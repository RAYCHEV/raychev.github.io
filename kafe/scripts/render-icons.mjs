import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
mkdirSync(root, { recursive: true });

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function drawIcon(size, maskable) {
  const scale = 4;
  const big = size * scale;
  const pixels = Buffer.alloc(big * big * 4);
  const inset = maskable ? 0 : 0;
  const radius = maskable ? 0 : big * 0.22;
  const content = maskable ? 0.72 : 1;

  const set = (x, y, r, g, b, a) => {
    if (x < 0 || y < 0 || x >= big || y >= big || a <= 0) return;
    const i = (y * big + x) * 4;
    const srcA = a / 255;
    const dstA = pixels[i + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA <= 0) return;
    pixels[i] = Math.round((r * srcA + pixels[i] * dstA * (1 - srcA)) / outA);
    pixels[i + 1] = Math.round((g * srcA + pixels[i + 1] * dstA * (1 - srcA)) / outA);
    pixels[i + 2] = Math.round((b * srcA + pixels[i + 2] * dstA * (1 - srcA)) / outA);
    pixels[i + 3] = Math.round(outA * 255);
  };

  const cover = (x, y, inside) => {
    if (!inside) return 0;
    return 255;
  };

  for (let y = 0; y < big; y += 1) {
    for (let x = 0; x < big; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      let bg = false;
      if (maskable) bg = true;
      else {
        const cx = Math.min(Math.max(px, radius), big - radius);
        const cy = Math.min(Math.max(py, radius), big - radius);
        const dx = px - cx;
        const dy = py - cy;
        bg = dx * dx + dy * dy <= radius * radius || (px >= radius && px <= big - radius) || (py >= radius && py <= big - radius);
        if (px < radius && py < radius) bg = (px - radius) ** 2 + (py - radius) ** 2 <= radius ** 2;
        if (px > big - radius && py < radius) bg = (px - (big - radius)) ** 2 + (py - radius) ** 2 <= radius ** 2;
        if (px < radius && py > big - radius) bg = (px - radius) ** 2 + (py - (big - radius)) ** 2 <= radius ** 2;
        if (px > big - radius && py > big - radius) bg = (px - (big - radius)) ** 2 + (py - (big - radius)) ** 2 <= radius ** 2;
      }
      if (bg) set(x, y, 0x3c, 0x24, 0x15, 255);

      const nx = (px / big - 0.5) / content + 0.5;
      const ny = (py / big - 0.5) / content + 0.5;
      const sx = nx * big;
      const sy = ny * big;

      const inEllipse = (cx, cy, rx, ry) => ((sx - cx) / rx) ** 2 + ((sy - cy) / ry) ** 2 <= 1;
      if (inEllipse(big * 0.5, big * 0.72, big * 0.28, big * 0.055)) set(x, y, 0xe7, 0xd3, 0xb0, 255);

      const cupLeft = big * 0.30;
      const cupRight = big * 0.62;
      const cupTop = big * 0.38;
      const cupBottom = big * 0.68;
      const inCup = sx >= cupLeft && sx <= cupRight && sy >= cupTop && sy <= cupBottom && (sy < cupBottom - big * 0.04 || (sx > cupLeft + big * 0.03 && sx < cupRight - big * 0.03));
      if (inCup) set(x, y, 0xf4, 0xef, 0xe6, 255);
      if (inEllipse(big * 0.46, big * 0.39, big * 0.17, big * 0.045)) set(x, y, 0x6f, 0x4e, 0x37, 255);
      if (inEllipse(big * 0.46, big * 0.385, big * 0.09, big * 0.022)) set(x, y, 0xc6, 0xa1, 0x5a, 255);

      const hx = sx - big * 0.62;
      const hy = sy - big * 0.52;
      const handle = Math.abs(Math.hypot(hx, hy) - big * 0.09) < big * 0.018 && sx > big * 0.60;
      if (handle) set(x, y, 0xc6, 0xa1, 0x5a, 255);
      void cover;
      void inset;
      void mix;
    }
  }

  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let oy = 0; oy < scale; oy += 1) {
        for (let ox = 0; ox < scale; ox += 1) {
          const i = ((y * scale + oy) * big + (x * scale + ox)) * 4;
          r += pixels[i];
          g += pixels[i + 1];
          b += pixels[i + 2];
          a += pixels[i + 3];
        }
      }
      const n = scale * scale;
      const o = (y * size + x) * 4;
      out[o] = Math.round(r / n);
      out[o + 1] = Math.round(g / n);
      out[o + 2] = Math.round(b / n);
      out[o + 3] = Math.round(a / n);
    }
  }
  return encodePng(size, size, out);
}

const files = [
  ['favicon-32.png', 32, false],
  ['apple-touch-icon.png', 180, false],
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['maskable-512.png', 512, true],
];

for (const [name, size, maskable] of files) {
  writeFileSync(join(root, name), drawIcon(size, maskable));
  console.log(name);
}

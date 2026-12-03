'use strict';
// Bağımlılıksız PNG üretici: assets/icon.png (256px) ve assets/tray.png (32px)
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
// Yuvarlatılmış kare + gradyan + beyaz onay işareti, 4x4 süper örnekleme
function icon(size, flat) {
  const SS = 4;
  return png(size, (x, y) => {
    let acc = [0, 0, 0, 0];
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const u = (x + (sx + .5) / SS) / size, v = (y + (sy + .5) / SS) / size;
      const r = .22, cx = Math.abs(u - .5) - (.5 - r), cy = Math.abs(v - .5) - (.5 - r);
      const inside = Math.hypot(Math.max(cx, 0), Math.max(cy, 0)) + Math.min(Math.max(cx, cy), 0) <= r;
      if (!inside) continue;
      const mix = (u + v) / 2;
      let col = flat ? [124, 108, 240] : [Math.round(124 - 60 * mix), Math.round(108 + 20 * mix), Math.round(240 + 5 * mix)];
      const w = .075;
      const onCheck = distSeg(u, v, .27, .52, .43, .68) < w || distSeg(u, v, .43, .68, .74, .33) < w;
      if (onCheck) col = [255, 255, 255];
      acc = [acc[0] + col[0], acc[1] + col[1], acc[2] + col[2], acc[3] + 255];
    }
    const n = SS * SS;
    const a = acc[3] / n;
    const k = acc[3] / 255 || 1;
    return [Math.round(acc[0] / k), Math.round(acc[1] / k), Math.round(acc[2] / k), Math.round(a)];
  });
}
const out = path.join(__dirname, '..', 'assets');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon.png'), icon(256, false));
fs.writeFileSync(path.join(out, 'tray.png'), icon(32, true));
console.log('Simgeler üretildi:', out);

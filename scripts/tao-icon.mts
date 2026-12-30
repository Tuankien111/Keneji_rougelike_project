// Draws the app icons from the in-game Thunder portrait: npx tsx scripts/tao-icon.mts
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { paintPortrait, portraitSize } from '../src/view/pixel-portrait';

const grid = 64;
// Launchers may crop to a circle 80% wide, so the head stays inside that area.
const headroom = 13;
const scarfEnd = 12;
const out = new URL('../public/icons/', import.meta.url);

const portrait = new Uint8Array(portraitSize.width * portraitSize.height * 4);
paintPortrait(portrait, { form: 'storm', hands: [[-18, 54]], breath: 0, sway: 0, blink: false });

const glow = [0x8a63d8, 0x6b48b8, 0x503494, 0x392570, 0x271a50, 0x1a1238];
const bolt = [[41, -2], [57, -2], [50, 15], [61, 15], [36, 66], [42, 34], [30, 34]];

function insideBolt(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = bolt.length - 1; i < bolt.length; j = i++) {
    const [ax, ay] = bolt[i], [bx, by] = bolt[j];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function backdrop(x: number, y: number) {
  if (insideBolt(x + 0.5, y + 0.5)) return insideBolt(x - 2.5, y + 0.5) ? 0xffc83d : 0xfff3a1;
  if ([[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => insideBolt(x + dx + 0.5, y + dy + 0.5))) return 0xd08a22;
  const reach = Math.hypot(x - 31.5, y - 29.5) / 7.5 + ((x + y) % 2 ? 0.16 : -0.16);
  return glow[Math.min(glow.length - 1, Math.max(0, Math.floor(reach)))];
}

const art = new Uint8Array(grid * grid * 3);
for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) {
  const from = 4 * ((y - headroom + portraitSize.top) * portraitSize.width + x - grid / 2 + portraitSize.center);
  const solid = y >= headroom - portraitSize.top && portrait[from + 3] > 0;
  // The scarf tail would read as a bar at this size, so it stops at the shoulder outline.
  const color = solid && x === scarfEnd ? 0x10121f : backdrop(x, y);
  art.set(solid && x > scarfEnd ? portrait.subarray(from, from + 3) : [color >> 16, color >> 8 & 255, color & 255], 3 * (y * grid + x));
}

function crc(bytes: Buffer) {
  let value = ~0;
  for (const byte of bytes) {
    value ^= byte;
    for (let bit = 0; bit < 8; bit++) value = value & 1 ? value >>> 1 ^ 0xedb88320 : value >>> 1;
  }
  return ~value >>> 0;
}

function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const size = Buffer.alloc(4), check = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  check.writeUInt32BE(crc(body));
  return Buffer.concat([size, body, check]);
}

// Every size is a whole multiple of its crop, which keeps the pixels square and sharp.
function save(name: string, size: number, left = 0, top = 0, crop = grid) {
  const scale = size / crop;
  const rows = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const from = 3 * ((top + Math.floor(y / scale)) * grid + left + Math.floor(x / scale));
    rows.set(art.subarray(from, from + 3), y * (size * 3 + 1) + 1 + x * 3);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2], 8);
  writeFileSync(new URL(name, out), Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

mkdirSync(out, { recursive: true });
save('icon-512.png', 512);
save('icon-192.png', 192);
save('apple-touch-icon.png', 180, 2, 2, 60);
save('favicon.png', 96, 8, 7, 48);

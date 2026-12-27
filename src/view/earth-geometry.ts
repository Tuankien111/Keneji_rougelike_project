import { BufferGeometry, Color, Float32BufferAttribute } from 'three';

// Uneven split basalt, with a dark foot, chipped shoulder and a sunlit fracture plane.
// The foot is at y = 0 so changing the height never lifts the base off the ground.
export function splitRock() {
  const positions: number[] = [], colors: number[] = [];
  type Point = [number, number, number];
  function triangle(a: Point, b: Point, c: Point, tint: number) {
    const color = new Color(tint);
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }
  const base: Point[] = [], shoulder: Point[] = [], ridge: Point[] = [];
  const faces = [0x76534a, 0x4b3733, 0x382a2b, 0x604537, 0x956e53, 0x503930];
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const x = Math.cos(a), z = Math.sin(a);
    base.push([x, -.06, z]);
    shoulder.push([x * .78, .52 + x * .17, z * .85 + .19]);
    ridge.push([x * .43 + .12, .86 + x * .14, z * .46 + .33]);
  }
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    triangle(base[i], base[j], shoulder[j], 0x35282a);
    triangle(base[i], shoulder[j], shoulder[i], faces[i]);
    triangle(shoulder[i], shoulder[j], ridge[i], faces[i]);
    triangle(ridge[i], shoulder[j], ridge[j], i % 2 ? 0x806250 : 0xb48d6f);
    triangle(ridge[i], ridge[j], [.12, .9, .33], i < 3 ? 0xdab28a : 0xc59a70);
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return shape;
}

// A low tongue of dust rolls up into a spiral displaced sideways by the impact.
export function dustCurl() {
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const sand = new Color(0xe2bf91), shadow = new Color(0x785340);
  for (let i = 0; i <= 32; i++) {
    const t = i / 32, a = t * 7.7;
    const radius = .56 * (1 - t);
    const width = Math.sin(Math.PI * Math.sqrt(t)) * .18;
    for (const sign of [-1, 1]) {
      const r = radius + sign * width;
      positions.push(r * Math.sin(a) + Math.min(0, t * 6 - 1), .55 - r * Math.cos(a), .65 * t + sign * width);
      const c = sign > 0 ? sand : shadow;
      colors.push(c.r, c.g, c.b, sign > 0 ? .78 : .31);
    }
    const k = 2 * i;
    if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colors, 4));
  shape.setIndex(indices);
  return shape;
}

// Tapered strokes painted in the ground plane. The outer edge curls upward.
export function earthSweep(smoke: boolean) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const bands = smoke
    ? [[0, 0x2b1f21, 0], [.36, 0x392929, .84], [.66, 0x695046, .9], [.93, 0xb08a6b, .68], [1, 0xffdc92, .9]]
    : [[0, 0xe18029, 0], [.48, 0xf5ae4b, .36], [.82, 0xffda81, .96], [1, 0xfff5bf, 1]];
  for (let i = 0; i <= 32; i++) {
    const u = i / 32, a = (u - .5) * 2.45;
    const width = Math.sin(u * Math.PI) * (smoke ? .46 : .2);
    for (const [j, [band, tint, opacity]] of bands.entries()) {
      const r = 1 - width * (1 - band) * (1 + .18 * Math.sin(23 * u + band));
      positions.push(Math.sin(a) * r, width * band * band, Math.cos(a) * r);
      const c = new Color(tint);
      colors.push(c.r, c.g, c.b, opacity * Math.min(1, width * 20));
      if (!i || !j) continue;
      const k = i * bands.length + j, prev = k - bands.length;
      indices.push(prev - 1, prev, k, k, k - 1, prev - 1);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colors, 4));
  shape.setIndex(indices);
  return shape;
}

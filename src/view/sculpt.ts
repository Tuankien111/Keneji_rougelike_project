import {
  BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, Mesh, Vector3,
} from 'three';
import type { Material, Object3D } from 'three';

export type P = readonly [number, number, number];
export type Shade = readonly [number, number, number]; // Shadow, base, light.
const facets = [0x6f62f0, 0xb07cf8, 0x5cb4f4, 0x8fe4fa, 0xc870f4, 0x7c84f4];

export const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

// Collects one rigid part. Light is painted into the vertices, like the hero sprite.
export function sculpt() {
  const points: number[] = [], colors: number[] = [];
  const ball = new IcosahedronGeometry(1, 2).getAttribute('position');
  function face(a: Vector3, b: Vector3, d: Vector3, ca: Color, cb = ca, cd = ca) {
    points.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z);
    for (const k of [ca, cb, cd]) colors.push(k.r, k.g, k.b);
  }
  function lit(tone: Shade, n: Vector3, shift = 0) {
    const t = ease(.4 + .36 * n.y + .24 * Math.abs(n.z) - .16 * n.x + shift);
    const dark = new Color(tone[0]), base = new Color(tone[1]), light = new Color(tone[2]);
    return t < .5 ? dark.lerp(base, t * 2) : base.lerp(light, t * 2 - 1);
  }
  function orb(at: P, size: P | number, tone: Shade, shift = 0) {
    const r = typeof size === 'number' ? [size, size, size] as const : size;
    const center = new Vector3(...at), scale = new Vector3(...r);
    for (let i = 0; i < ball.count; i += 3) {
      const n = [0, 1, 2].map(k => new Vector3().fromBufferAttribute(ball, i + k).normalize());
      const v = n.map(k => k.clone().multiply(scale).add(center));
      face(v[0], v[1], v[2], lit(tone, n[0], shift), lit(tone, n[1], shift), lit(tone, n[2], shift));
    }
  }
  // Stacked ellipses: y, half width, half depth, then the optional centre.
  function loft(rings: readonly (readonly number[])[], tone: Shade | ((n: Vector3, angle: number, t: number) => Color), sides = 16) {
    const at = (row: number, i: number) => {
      const [y, w, d, x = 0, z = 0] = rings[row], angle = i * 2 * Math.PI / sides;
      return new Vector3(x + w * Math.sin(angle), y, z + d * Math.cos(angle));
    };
    const shade = (row: number, i: number) => {
      const angle = (i % sides) * 2 * Math.PI / sides;
      const a = rings[Math.max(0, row - 1)], b = rings[Math.min(rings.length - 1, row + 1)];
      const slope = (a[1] - b[1]) / (b[0] - a[0] || 1);
      const n = new Vector3(Math.sin(angle), Math.max(-1, Math.min(1, slope)), Math.cos(angle)).normalize();
      return typeof tone === 'function' ? tone(n, angle, row / (rings.length - 1)) : lit(tone, n);
    };
    for (let row = 1; row < rings.length; row++) for (let i = 0; i < sides; i++) {
      const a = at(row - 1, i), b = at(row - 1, i + 1), c = at(row, i), d = at(row, i + 1);
      const ca = shade(row - 1, i), cb = shade(row - 1, i + 1), cc = shade(row, i), cd = shade(row, i + 1);
      face(a, b, c, ca, cb, cc);
      face(c, b, d, cc, cb, cd);
    }
  }
  // Cloth in flat tones, so a fold keeps a hard edge like in pixel art.
  function drape(rings: readonly (readonly number[])[], tone: (angle: number, y: number) => Color, sides = 40, rows = 5) {
    const ring = (t: number) => {
      const i = Math.min(rings.length - 2, Math.floor(t)), m = t - i;
      return [0, 1, 2, 3, 4].map(k => (rings[i][k] ?? 0) * (1 - m) + (rings[i + 1][k] ?? 0) * m);
    };
    const at = (t: number, angle: number) => { const [y, w, d, x, z] = ring(t); return new Vector3(x + w * Math.sin(angle), y, z + d * Math.cos(angle)); };
    const total = (rings.length - 1) * rows, step = 2 * Math.PI / sides;
    for (let row = 0; row < total; row++) for (let i = 0; i < sides; i++) {
      const a = at(row / rows, i * step), b = at(row / rows, (i + 1) * step), c = at((row + 1) / rows, i * step), d = at((row + 1) / rows, (i + 1) * step);
      const color = tone((i + .5) * step, (a.y + c.y) / 2);
      face(a, b, c, color);
      face(c, b, d, color);
    }
  }
  // Round tube through points, used for cords, rims, rings and fingers.
  function tube(path: readonly P[], radius: number | readonly number[], tone: Shade, closed = false, sides = 6) {
    const p = path.map(k => new Vector3(...k)), count = p.length;
    const size = (i: number) => typeof radius === 'number' ? radius : radius[i % count];
    let u = new Vector3(), last: { v: Vector3[]; c: Color[] } | undefined;
    for (let i = 0; i < count + (closed ? 1 : 0); i++) {
      const k = i % count;
      const dir = p[closed ? (k + 1) % count : Math.min(count - 1, k + 1)].clone().sub(p[closed ? (k + count - 1) % count : Math.max(0, k - 1)]).normalize();
      if (!i) u.set(0, 0, 1).cross(dir), u.lengthSq() < .01 && u.set(1, 0, 0);
      u = u.clone().addScaledVector(dir, -u.dot(dir)).normalize();
      const w = dir.clone().cross(u);
      const ring = Array.from({ length: sides }, (_, j) => u.clone().multiplyScalar(Math.cos(j * 2 * Math.PI / sides)).addScaledVector(w, Math.sin(j * 2 * Math.PI / sides)));
      const now = { v: ring.map(n => p[k].clone().addScaledVector(n, size(i))), c: ring.map(n => lit(tone, n)) };
      if (last) for (let j = 0; j < sides; j++) {
        const m = (j + 1) % sides;
        face(last.v[j], last.v[m], now.v[j], last.c[j], last.c[m], now.c[j]);
        face(now.v[j], last.v[m], now.v[m], now.c[j], last.c[m], now.c[m]);
      }
      last = now;
    }
  }
  // Crystal: pink at the root, violet body, cyan and white tip. A floating one tapers at both ends.
  function gem(at: P, lean: P, length: number, radius: number, seed = 0, floating = false, cool = false) {
    const from = new Vector3(...at), dir = new Vector3(...lean).normalize();
    const u = new Vector3(0, 0, 1).cross(dir);
    if (u.lengthSq() < .01) u.set(1, 0, 0);
    u.normalize();
    const w = dir.clone().cross(u);
    const spot = (i: number, t: number, r: number) => from.clone().addScaledVector(dir, t * length)
      .addScaledVector(u, Math.cos(seed + i * Math.PI / 3) * r * radius).addScaledVector(w, Math.sin(seed + i * Math.PI / 3) * r * radius);
    const peak = spot(1, 1, .12), foot = spot(0, 0, 0);
    const root = new Color(cool ? 0x4f8cff : 0xff7df0), tip = new Color(0xc8fff8), white = new Color(0xffffff);
    for (let i = 0; i < 6; i++) {
      const height = (k: number) => .58 + .13 * Math.cos(seed + (k % 6) * 1.9);
      const low = floating ? .34 : 0, wide = floating ? .85 : .66;
      const a = spot(i, low, wide), b = spot(i + 1, low, wide), d = spot(i, height(i), 1), e = spot(i + 1, height(i + 1), 1);
      const tint = new Color(facets[(i + Math.floor(seed * 3)) % 6]), base = root.clone().lerp(tint, i % 2 ? .45 : .08), high = tint.clone().lerp(tip, .42);
      if (floating) face(foot, a, b, root, base, base);
      face(a, b, d, base, base, tint);
      face(d, b, e, tint, base, tint);
      face(d, e, peak, i % 2 ? white : tint, high, tip);
    }
  }
  // Flat brush stroke laid over an ellipsoid. It swells in the middle and tapers at the end.
  function stroke(at: P, size: P, path: readonly (readonly [number, number])[], width: number, color: number, lift = 1.05) {
    const center = new Vector3(...at), scale = new Vector3(...size), ink = new Color(color);
    const on = (t: number) => {
      const k = Math.min(path.length - 2, Math.floor(t)), m = t - k;
      const q = [-1, 0, 1, 2].map(o => path[Math.max(0, Math.min(path.length - 1, k + o))]);
      const [yaw, pitch] = [0, 1].map(j => .5 * (2 * q[1][j] + (q[2][j] - q[0][j]) * m + (2 * q[0][j] - 5 * q[1][j] + 4 * q[2][j] - q[3][j]) * m * m + (3 * q[1][j] - q[0][j] - 3 * q[2][j] + q[3][j]) * m ** 3));
      const n = new Vector3(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw));
      return { n, p: n.clone().multiply(scale).multiplyScalar(lift).add(center) };
    };
    const steps = (path.length - 1) * 5, end = path.length - 1;
    let last: Vector3[] | undefined;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, here = on(t * end), side = on(Math.min(1, t + .01) * end).p.sub(on(Math.max(0, t - .01) * end).p).cross(here.n).normalize()
        .multiplyScalar(width * (.25 + .75 * Math.sin(Math.PI * Math.min(1, t * .85 + .12))));
      const row = [here.p.clone().add(side), here.p.clone().sub(side)];
      if (last) { face(last[0], last[1], row[0], ink); face(row[0], last[1], row[1], ink); }
      last = row;
    }
  }
  function patch(shape: readonly P[], color: number, tipColor = color) {
    const v = shape.map(k => new Vector3(...k)), a = new Color(color), b = new Color(tipColor);
    for (let i = 2; i < v.length; i++) face(v[0], v[i - 1], v[i], a, a, b);
  }
  function mount(parent: Object3D, material: Material) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  return { orb, loft, drape, tube, gem, stroke, patch, lit, mount };
}

import {
  BufferGeometry, CircleGeometry, Color, DoubleSide, Euler, Float32BufferAttribute, Group, IcosahedronGeometry, Matrix4, Mesh,
  MeshBasicMaterial, Quaternion, Vector3,
} from 'three';
import type { Material, Object3D } from 'three';
import type { GameState } from '../game/contracts';
import { hookAngle } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';
import { contactShadow } from './pixel-hero';

type P = readonly [number, number, number];
type Shade = readonly [number, number, number]; // Shadow, base, light.
const skin: Shade = [0x121040, 0x2b2a74, 0x6668cc];
const glove: Shade = [0x0f0e30, 0x201f54, 0x42469c];
const steel: Shade = [0x6e69a4, 0xaaa6d2, 0xe6e4fa];
const cloth: Shade = [0x8078ba, 0xbdb5e2, 0xf6f2ff];
const gold: Shade = [0x86643c, 0xcfa35c, 0xffe6a8];
const teal: Shade = [0x25688c, 0x4fa9b4, 0xa4ecdc];
const trim: Shade = [0x2c62b4, 0x52a8e4, 0xa8e8ff];
const pearl: Shade = [0x9aa4d8, 0xe4ecff, 0xffffff];
const ruby: Shade = [0x7c0c34, 0xe02448, 0xffa0a8];
const facets = [0x6f62f0, 0xb07cf8, 0x5cb4f4, 0x8fe4fa, 0xc870f4, 0x7c84f4];

const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const up = new Vector3(0, 1, 0);

// Collects one rigid part. Light is painted into the vertices, like the hero sprite.
function sculpt() {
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

const circle = (count: number, at: (a: number) => P) => Array.from({ length: count }, (_, i) => at(i * 2 * Math.PI / count));
export const awakenTicks = 30;
const upper = .5, lower = .52;
const tilt = .44;

/** Galacier's crystal form inside the Frost domain. Only the look changes; the hit radius stays Keneji's. */
export function createCrystalForm() {
  const root = new Group();
  root.name = 'Galacier crystal form';
  const paint = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const shadow = contactShadow();
  const stand = new Group(), figure = new Group();
  root.add(shadow.ground, stand);
  stand.add(figure);
  const node = (x: number, y: number, z: number, parent: Object3D = figure) => {
    const g = new Group(); g.position.set(x, y, z); parent.add(g); return g;
  };

  // A pale halo keeps the dark body readable on the dark violet floor.
  const halo = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, opacity: .62 });
  const disc = new CircleGeometry(1, 40), fade: number[] = [];
  for (let i = 0; i < disc.getAttribute('position').count; i++) fade.push(.64, .5, 1, i ? 0 : 1);
  disc.setAttribute('color', new Float32BufferAttribute(fade, 4));
  const aura = new Mesh(disc, halo);
  aura.scale.set(1.75, 2.5, 1);
  stand.add(aura);

  // Lean torso above the belt.
  const torso = node(0, 1.62, 0);
  const t = sculpt();
  t.loft([[0, .22, .15], [.16, .215, .145], [.34, .27, .17], [.52, .35, .2], [.66, .37, .19], [.76, .27, .15], [.82, .12, .1], [.98, .1, .09]], skin);
  for (const s of [-1, 1]) {
    t.orb([s * .155, .56, .12], [.165, .115, .1], skin, .1);
    t.orb([s * .38, .68, 0], [.135, .14, .13], skin, .06);
    for (let i = 0; i < 3; i++) t.orb([s * .072, .36 - i * .115, .135 - i * .004], [.064, .05, .04], skin, .12);
  }
  t.tube(circle(14, a => [.115 * Math.sin(a), .9, .1 * Math.cos(a)]), .016, gold, true, 4);
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * .4;
    t.orb([.27 * Math.sin(a), .73 - .1 * Math.cos(a) * (Math.abs(a) < 1.6 ? 1 : 0), .2 * Math.cos(a) + .02], .062, pearl);
  }
  // Gold plate on the left shoulder and gold bands on both arms.
  t.orb([.4, .78, 0], [.17, .07, .17], gold, .12);
  t.orb([.47, .7, .01], [.15, .075, .175], gold, -.12);
  t.patch([[.33, .77, .172], [.5, .75, .168], [.6, .66, .15], [.56, .6, .17], [.42, .66, .19]], 0xe6e2f6, 0xaaa6d2);
  t.orb([.42, .745, .185], .034, trim, .2);
  t.tube([[.31, .78, .14], [.34, .68, .19], [.44, .6, .2], [.57, .56, .17], [.63, .64, .1]], .018, gold, false, 4);
  t.tube([[-.26, .74, .13], [-.33, .62, .18], [-.4, .5, .14]], .017, gold, false, 4);
  t.mount(torso, paint);

  // Head with a crown of crystals swept up and out.
  const head = node(0, 1.1, .02, torso);
  const h = sculpt();
  h.loft([[-.2, .03, .04, 0, .07], [-.15, .1, .1, 0, .04], [-.04, .165, .15], [.08, .18, .165], [.2, .15, .14], [.27, .03, .03]], skin);
  h.patch([[-.135, .045, .125], [-.03, .005, .172], [-.05, -.02, .17], [-.12, .0, .14]], 0xffffff);
  h.patch([[.135, .045, .125], [.03, .005, .172], [.05, -.02, .17], [.12, .0, .14]], 0xffffff);
  h.patch([[-.07, -.075, .155], [0, -.098, .165], [.1, -.05, .14], [.075, -.125, .135], [.01, -.145, .14]], 0xffffff);
  for (const s of [-1, 1]) {
    h.orb([s * .185, -.02, -.01], [.035, .06, .04], skin, .1);
    h.orb([s * .2, -.13, .01], [.032, .055, .032], gold, .1);
  }
  const spikes: [number, number, number, number, number][] = [
    [0, .2, -.02, .62, .125], [-.34, .19, 0, .5, .11], [.36, .19, 0, .52, .11], [-.68, .15, .02, .44, .1], [.72, .15, .02, .48, .1],
    [-1.08, .07, .02, .34, .085], [1.1, .07, .02, .36, .085], [-.16, .2, -.1, .56, .11], [.2, .2, -.1, .54, .11],
    [-1.45, -.02, 0, .22, .06], [1.45, -.02, 0, .22, .06],
  ];
  spikes.forEach(([a, y, z, length, r], i) => h.gem([Math.sin(a) * .1, y - .06, z], [Math.sin(a), Math.cos(a), i > 6 ? -.55 : -.12], length, r, i * 1.3, false, i % 3 !== 1));
  for (const a of [-.55, 0, .55]) h.gem([Math.sin(a) * .08, .12, .1], [Math.sin(a) * .9, 1, .32], .28, .07, a * 3, false, true);
  for (const a of [-.9, -.3, .3, .9]) h.gem([Math.sin(a) * .1, .1, -.08], [Math.sin(a), .42, -1], .42, .1, a * 2 + 5, false, a > 0);
  h.mount(head, paint);

  // Belt: gold cords, white knot, red orb. The tassel swings on its own.
  const hips = node(0, 1.62, 0);
  const b = sculpt();
  b.loft([[-.1, .245, .175], [.03, .225, .16]], skin);
  b.tube(circle(18, a => [.235 * Math.sin(a), .035 - .02 * Math.cos(a), .165 * Math.cos(a)]), .018, gold, true, 4);
  b.tube(circle(18, a => [.265 * Math.sin(a), -.11 - .03 * Math.cos(a), .19 * Math.cos(a)]), .018, gold, true, 4);
  for (const x of [-.19, -.13, .11]) b.orb([x, -.04, .17 - Math.abs(x) * .25], .034, pearl);
  for (const [x, y] of [[-.05, -.04], [.05, -.04], [0, .01], [0, -.08]] as const) b.tube(circle(8, a => [x + .038 * Math.sin(a), y + .034 * Math.cos(a), .2]), .014, pearl, true, 4);
  for (const s of [-1, 1]) b.tube([[0, -.08, .2], [s * .05, -.18, .225], [s * .07, -.28, .23]], [.014, .03, .036], pearl, false, 5);
  b.orb([.22, -.04, .15], .078, ruby, .08);
  b.orb([.2, .0, .222], .018, pearl, .3);
  b.mount(hips, paint);
  const tassel = node(.235, -.13, .2, hips);
  const a = sculpt();
  const fringe = [new Color(0xffffff), new Color(0xd9ccff), new Color(0x8a5cf0), new Color(0x3a22d8)];
  a.orb([0, -.01, 0], [.04, .035, .04], pearl);
  a.loft([[-.62, .088, .06], [-.45, .078, .055], [-.24, .064, .05], [-.04, .035, .035]], (_, angle, row) =>
    fringe[3 - Math.round(row * 3)].clone().multiplyScalar(Math.round(angle * 4) % 2 ? .8 : 1), 14);
  a.mount(tassel, paint);

  // Long wrapped skirt in two pieces that trail behind the motion.
  const tones = cloth.map(k => new Color(k)), deep = new Color(0x655ca2);
  const fold = (angle: number, height: number) => {
    const sweep = angle > Math.PI ? angle - 2 * Math.PI : angle;
    const wave = Math.sin(sweep * 3.1 - height * 6.5) + .55 * Math.sin(sweep * 7 - height * 11 + 1);
    const side = .55 * Math.abs(Math.sin(sweep / 2)) + .3 * Math.max(0, Math.sin(sweep));
    const light = wave - side;
    return light > .5 ? tones[2] : light > -.45 ? tones[1] : light > -1.35 ? tones[0] : deep;
  };
  const skirt = node(0, -.1, 0, hips);
  const c = sculpt();
  c.drape([[-.64, .36, .27, -.03, .02], [-.5, .37, .28, -.03, .02], [-.36, .36, .265, -.02, .01], [-.2, .32, .235], [-.08, .28, .2], [.02, .24, .17]], fold);
  c.mount(skirt, paint);
  const hem = node(-.03, -.62, .02, skirt);
  hem.scale.y = 1.22;
  const e = sculpt();
  e.drape([[-.74, .05, .05, .12, .02], [-.6, .13, .1, .08, .01], [-.42, .22, .17, .04, 0], [-.2, .31, .235, .01, 0], [0, .362, .272]], (angle, y) => fold(angle, y - .62));
  // Cloud pattern in blue and gold on the front fold.
  const cloud: [number, number][] = [[.1, -.7], [.5, -.5], [.55, 0], [.15, .2], [-.05, -.1], [.2, -.3]];
  e.stroke([.05, -.16, 0], [.34, .3, .26], cloud.map(([x, y]) => [x + .12, y]), .052, 0xe8c272, 1.06);
  e.stroke([.05, -.16, 0], [.34, .3, .26], cloud.map(([x, y]) => [x + .12, y]), .03, 0x4f9cf0, 1.1);
  e.stroke([.07, -.46, 0], [.24, .2, .19], cloud.map(([x, y]) => [x, y * .9]), .038, 0xe8c272, 1.06);
  e.stroke([.07, -.46, 0], [.24, .2, .19], cloud.map(([x, y]) => [x, y * .9]), .02, 0x4f9cf0, 1.1);
  // One dark pointed foot slips out below.
  e.tube([[.08, -.46, .02], [.13, -.7, .03], [.15, -.82, .07], [.15, -1.06, .03]], [.1, .075, .085, .008], skin, false, 7);
  e.mount(hem, paint);

  const arms = [-1, 1].map(s => {
    const top = node(0, 0, 0), low = node(0, 0, 0), hand = node(s, 1.3, .3);
    const k = sculpt();
    k.loft([[-upper, .07, .07], [-.3, .09, .09], [-.1, .1, .1], [.03, .07, .07]], skin);
    if (s > 0) k.tube(circle(10, r => [.1 * Math.sin(r), -.34, .1 * Math.cos(r)]), .02, gold, true, 4);
    k.mount(top, paint);
    const f = sculpt();
    f.loft([[-lower, .1, .1], [-.25, .088, .088], [.02, .07, .07]], s > 0 ? steel : skin);
    f.mount(low, paint);

    // Giant gauntlet. The wrist sits at the origin, the fingers point down, the back of the hand faces +z.
    const g = sculpt();
    g.loft([[-.62, .3, .2], [-.5, .345, .25], [-.3, .35, .27], [-.1, .3, .235], [.0, .25, .2], [.02, .1, .08]], glove, 18);
    g.tube(circle(18, r => [.262 * Math.sin(r), .0 + .03 * Math.cos(r), .212 * Math.cos(r)]), .036, gold, true, 5);
    g.tube([[s * .27, -.02, .1], [s * .33, -.2, .13], [s * .3, -.36, .2], [s * .17, -.42, .26], [s * .1, -.26, .285], [s * .12, -.08, .25], [s * .16, 0, .2]], .028, gold, false, 5);
    g.stroke([0, -.3, 0], [.35, .34, .27], [[s * .25, .85], [s * -.45, .55], [s * -.8, -.05], [s * -.45, -.6], [s * .05, -.4], [s * .0, .0], [s * -.35, .05], [s * -.35, -.25]], .055, 0xf4f2ff, 1.07);
    g.stroke([0, -.3, 0], [.35, .34, .27], [[s * -.85, .5], [s * -1.2, .2], [s * -1.3, -.3]], .03, 0x5f7cf0, 1.07);
    // Scalloped blue trim where the glove meets the fingers.
    for (let i = 0; i < 4; i++) g.tube(circle(8, r => [(i - 1.5) * .15 + .085 * Math.sin(r), -.6 - .01 * Math.cos(r * 2), .02 + .17 * Math.cos(r)]), .03, trim, true, 5);
    // Teal cords loop around the wrist.
    for (const [x, y, z, r, turn] of [[.12, .13, .0, .17, .3], [-.14, .09, .02, .125, -.35]] as const) {
      g.tube(circle(12, q => [s * (x + r * .8 * Math.sin(q) * Math.cos(turn)), y + r * Math.cos(q), z + r * .8 * Math.sin(q) * Math.sin(turn)]), .04, teal, true, 6);
    }
    const clusters: [number, number, number, number, number, number, number, number][] = [
      [.24, -.06, .02, .55, 1, .05, .82, .14], [.3, -.14, .04, 1, .75, .05, .62, .12], [.16, -.02, -.06, .2, 1, -.2, .6, .11], [.32, -.22, -.02, 1, .3, -.1, .42, .09],
      [.22, -.08, .12, .55, .8, .6, .42, .09], [.31, -.18, .12, 1, .45, .5, .34, .08],
      [.33, -.46, .05, 1, .6, .1, .36, .08], [.33, -.5, .1, 1, .15, .3, .28, .065], [.3, -.42, .12, .6, 1, .4, .26, .06],
    ];
    clusters.forEach(([x, y, z, dx, dy, dz, length, r], i) => g.gem([s * x, y, z], [s * dx, dy, dz], length, r, i * 1.7 + s));
    g.mount(hand, paint);
    // Jointed steel fingers.
    const fingers = [-1.5, -.5, .5, 1.5, 9].map((slot, i) => {
      const thumb = slot === 9;
      const base = node(thumb ? s * -.3 : slot * .15, thumb ? -.36 : -.6, thumb ? .02 : .02, hand);
      if (thumb) base.rotation.z = s * -.75;
      const length = thumb ? .2 : [.24, .27, .26, .21][i];
      const one = sculpt();
      one.tube([[0, .04, 0], [0, -length * .5, .012], [0, -length, 0]], [.082, .076, .066], steel, false, 7);
      one.mount(base, paint);
      const joint = node(0, -length, 0, base);
      const two = sculpt();
      two.orb([0, 0, 0], .07, steel, -.12);
      two.tube([[0, -.02, 0], [0, -length * .55, .008], [0, -length * .95, 0], [0, -length * 1.12, 0]], [.064, .058, .045, .006], steel, false, 7);
      two.mount(joint, paint);
      return { base, joint, thumb };
    });
    return { s, top, low, hand, fingers, curl: .2, at: new Vector3(s, 1.3, .3), turn: new Quaternion(), goal: new Vector3(), facing: new Euler(0, 0, 0, 'YXZ'), want: .2 };
  });

  // Loose crystals climb around the body in a slow spiral, with a few blinking stars.
  const shards = Array.from({ length: 15 }, (_, i) => {
    const bit = node(0, 0, 0, stand), k = sculpt();
    const size = i % 4 === 0 ? .62 : .16 + .2 * hash(i);
    k.gem([0, -size / 2, 0], [0, 1, 0], size, size * .2 + .012, i * .9, true);
    k.mount(bit, paint);
    return bit;
  });
  const stars = Array.from({ length: 5 }, () => {
    const star = node(0, 0, 0, stand), k = sculpt();
    for (const [x, y] of [[.13, .02], [.02, .13]]) k.patch([[-x, 0, 0], [0, -y, 0], [x, 0, 0], [0, y, 0]], 0xd8f4ff, 0xffffff);
    k.mount(star, paint);
    return star;
  });

  const shoulder = new Vector3(), elbow = new Vector3(), aim = new Vector3(), pole = new Vector3();
  const x = new Vector3(), y = new Vector3(), z = new Vector3(), basis = new Matrix4();
  const twist = new Quaternion(), lean = new Quaternion(), goalTurn = new Quaternion(), drift = new Vector3(), pull = new Vector3();
  const tiltAxis = new Vector3(1, 0, 0);
  function orient(part: Group, from: Vector3, to: Vector3) {
    y.copy(from).sub(to).normalize();
    z.set(0, .2, 1).addScaledVector(y, -z.dot(y)).normalize();
    x.copy(y).cross(z).normalize();
    part.position.copy(from);
    part.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, z));
  }
  function connect(arm: typeof arms[number]) {
    shoulder.set(arm.s * .4, .66, 0).applyEuler(torso.rotation).add(torso.position);
    aim.copy(arm.hand.position).sub(shoulder);
    const length = aim.length(), scale = Math.max(1, length / (upper + lower - .01));
    aim.normalize();
    // The magic gauntlets may fly further than an arm reaches, so the sleeve stretches after them.
    const a1 = upper * scale, b1 = lower * scale, far = Math.max(.2, length);
    const along = Math.min(a1, (a1 * a1 - b1 * b1 + far * far) / (2 * far));
    pole.set(arm.s, -.35, -.5).addScaledVector(aim, -pole.dot(aim)).normalize();
    elbow.copy(shoulder).addScaledVector(aim, along).addScaledVector(pole, Math.sqrt(Math.max(0, a1 * a1 - along * along)));
    orient(arm.top, shoulder, elbow);
    orient(arm.low, elbow, arm.hand.position);
    arm.top.scale.set(1, scale, 1);
    arm.low.scale.set(1, scale, 1);
  }

  return {
    root,
    /** Returns the share of the transformation, so the caller can hide the ordinary sprite. */
    update(player: PlayerEntity, state: GameState, still: boolean) {
      const frost = state.frost;
      root.visible = !!frost;
      if (!frost) return 0;
      const { tick } = state;
      const age = tick - frost.start;
      const shown = ease((age - 9) / (awakenTicks - 9)) * ease((frost.end - tick) / 12);
      root.visible = shown > 0;
      if (!shown) return 0;
      // Lean away from the high camera like the hero sprite does, whatever way the body faces.
      const turned = player.facing + (root.parent?.rotation.y ?? 0);
      twist.setFromAxisAngle(up, -turned);
      lean.setFromAxisAngle(tiltAxis, -tilt);
      stand.quaternion.copy(twist).multiply(lean).multiply(twist.invert());
      stand.scale.setScalar(.55 + .55 * shown);
      shadow.ground.scale.setScalar(.7 + .5 * shown);

      const time = still ? 0 : tick / 60;
      aura.quaternion.setFromAxisAngle(up, -turned);
      aura.position.set(0, 1.5, -1.35).applyQuaternion(aura.quaternion);
      halo.opacity = (.66 + .08 * Math.sin(time * 2.2)) * shown;
      const float = Math.sin(time * 2.2);
      const dashing = player.damageTakenMultiplier === 0;
      const moving = player.movement.x !== 0 || player.movement.z !== 0;
      const caster = player.caster!, { hook, pose } = caster;
      const cast = pose && tick - pose.start < 24 && (pose.type === 'slam' || pose.type === 'ridge') ? pose : null;

      let yaw = 0, bow = 0, snap = .2, height = .26 + .06 * float;
      for (const arm of arms) {
        arm.goal.set(arm.s * (.98 + .02 * float), 1.66 + .05 * Math.sin(time * 2.2 + arm.s), .26);
        // The right hand hangs open, the left one cups its palm.
        arm.facing.set(arm.s > 0 ? -.62 : -.16, arm.s * .25, arm.s * (arm.s > 0 ? .1 : .22));
        arm.want = (arm.s > 0 ? .78 : .16) + .05 * float;
      }
      if (dashing) {
        bow = .75; snap = .5;
        for (const arm of arms) { arm.goal.set(arm.s * .8, 1.75, -.55); arm.facing.set(.9, arm.s * .2, arm.s * .25); arm.want = .1; }
      } else if (age < awakenTicks + 16) {
        const open = ease((age - 10) / 10) * (1 - ease((age - 34) / 12));
        height += .35 * open; bow = -.18 * open; snap = .35;
        for (const arm of arms) { arm.goal.lerp(aim.set(arm.s * 1.35, 2.3, .1), open); arm.facing.z += arm.s * 1.9 * open; arm.want *= 1 - open; }
      } else if (hook) {
        const progress = Math.min(1, (tick - hook.start + 1) / hook.ticks);
        const s = hook.type === 'right' ? 1 : -1, angle = hookAngle(hook.type, progress);
        const arm = arms[s > 0 ? 1 : 0];
        arm.goal.set(Math.sin(angle) * 1.5, 1.2, Math.cos(angle) * 1.5);
        arm.facing.set(-1.45, angle, 0);
        arm.want = 1;
        arms[s > 0 ? 0 : 1].goal.z -= .3;
        yaw = -s * (.7 * progress - .25); bow = .2; snap = .8;
      } else if (cast) {
        const since = tick - cast.start;
        const lift = since < 5 ? ease(since / 4) : 1 - ease((since - 5) / 3);
        if (cast.type === 'slam') {
          for (const arm of arms) { arm.goal.set(arm.s * .42, 1.15 + 1.7 * lift, 1.1 - .7 * lift); arm.facing.set(-.35 - 2.1 * lift, 0, 0); arm.want = 1; }
          bow = .55 - .75 * lift; height += .4 * lift - .12;
        } else {
          // Open palm pushed forward: the crystal ridge answers it.
          const arm = arms[1];
          arm.goal.set(.3, 1.55 + .35 * lift, 1.25 - 1.3 * lift); arm.facing.set(-1.5 - .6 * lift, 0, 0); arm.want = .05;
          arms[0].goal.set(-.9, 1.6, -.35);
          yaw = .5 * lift - .25; bow = .15;
        }
        snap = .7;
      }
      // Cloth and tassel answer the local motion.
      drift.set(player.movement.x, 0, player.movement.z).applyAxisAngle(up, -turned);
      if (!moving || still) drift.set(0, 0, 0);
      pull.lerp(drift.multiplyScalar(dashing ? 1.6 : 1), .12);
      const glide = dashing ? 0 : .16;
      torso.rotation.x += (bow + pull.z * glide - torso.rotation.x) * snap;
      torso.rotation.y += (yaw - torso.rotation.y) * snap;
      torso.rotation.z = -pull.x * glide;
      hips.rotation.set(torso.rotation.x * .25, torso.rotation.y * .3, 0);
      head.rotation.set(-torso.rotation.x * .6, -torso.rotation.y * .7, .03 * float);
      figure.position.y += (height - figure.position.y) * .3;
      skirt.rotation.set(pull.z * .42 + .03 * float, 0, -pull.x * .42 + .03 * Math.sin(time * 1.7));
      hem.rotation.set(pull.z * .5 + .06 * Math.sin(time * 2.6 + 1), .1 * Math.sin(time * 1.3), -pull.x * .5 + .07 * Math.sin(time * 2.1));
      tassel.rotation.set(pull.z * .8 + .05 * float, 0, -pull.x * .8 + .09 * Math.sin(time * 2.8));
      for (const arm of arms) {
        arm.hand.position.lerp(arm.goal, snap);
        arm.hand.quaternion.slerp(goalTurn.setFromEuler(arm.facing), snap);
        arm.curl += (arm.want - arm.curl) * snap;
        arm.fingers.forEach(({ base, joint, thumb }, i) => {
          const wave = .07 * Math.sin(time * 2.4 + i * .8);
          base.rotation.x = (thumb ? .5 : 1.35) * arm.curl + wave;
          joint.rotation.x = (thumb ? .7 : 1.5) * arm.curl + .12 + wave;
        });
        connect(arm);
      }
      shards.forEach((bit, i) => {
        const t01 = (i / shards.length + time * .035) % 1, turn = t01 * 7.2 + i * .35;
        const wide = .75 + 1.0 * Math.sin(Math.PI * (.15 + .75 * t01));
        bit.position.set(Math.sin(turn) * wide, .15 + 3.5 * t01, Math.cos(turn) * wide * .6);
        bit.rotation.set(.3, turn, -.55 + .25 * Math.sin(time + i));
        bit.scale.setScalar(Math.min(1, t01 * 8, (1 - t01) * 8) + .001);
      });
      stars.forEach((star, i) => {
        const blink = Math.sin(time * 2.3 + i * 2.1);
        const turn = i * 2.4 + Math.floor((time * 2.3 + i * 2.1) / (2 * Math.PI)) * 1.7;
        star.position.set(Math.sin(turn) * 1.55, .7 + .62 * i, .35 * Math.cos(turn));
        star.quaternion.copy(twist.setFromAxisAngle(up, -turned));
        star.scale.setScalar(Math.max(.001, blink) * 1.15);
      });
      return shown;
    },
    hurt(amount: number) { paint.color.setRGB(1, 1 - .45 * amount, 1 - .3 * amount); },
    dispose() {
      root.traverse(part => { if (part instanceof Mesh) part.geometry.dispose(); });
      for (const resource of [paint, halo, shadow.map, shadow.ground.material]) resource.dispose();
    },
  };
}

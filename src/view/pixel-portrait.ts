import { Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three';
import type { Object3D } from 'three';
import type { Playable } from '../game/elements';
import { contactShadow, texture } from './pixel-hero';

// The selection screen shows Keneji large enough for artwork with twice the detail of the combat sprite.
// Artwork rows start below `top`, which leaves room for the hair to rise while breathing.
export const portraitSize = { width: 104, height: 96, center: 52, top: 8, foot: 80 };

export type PortraitPose = {
  form?: Playable;
  // Hand positions in artwork pixels, relative to the center line. Omit one to rest it on the belt.
  hands: readonly [Point, Point?];
  breath: 0 | 1;
  // Horizontal travel of the scarf and coat hem.
  sway: number;
  blink: boolean;
};
type Point = readonly [x: number, y: number];
type Look = {
  // Coat, scarf and trim, each from shadow to highlight.
  coat: readonly [number, number, number, number];
  scarf: readonly [number, number, number, number];
  trim: readonly [number, number, number];
  eye: number;
};

const looks: Record<Playable | 'base', Look> = {
  base: { coat: [0x1d2445, 0x2f3f6d, 0x4a669b, 0x7f9fc9], scarf: [0x5c1a37, 0x9c2b45, 0xd64a50, 0xff8a6b], trim: [0x8a5a34, 0xdca650, 0xffeaa0], eye: 0x5fe3d8 },
  fire: { coat: [0x4a1230, 0x8c2236, 0xcb4037, 0xf57a45], scarf: [0x7a2a1f, 0xd2571f, 0xff9a2e, 0xffdf73], trim: [0x96502a, 0xf0a93c, 0xfff1a8], eye: 0xffb23e },
  wind: { coat: [0x123f52, 0x1f7078, 0x3fae9f, 0x93ead0], scarf: [0x31578a, 0x5b92c4, 0xa4d6ec, 0xf0ffff], trim: [0x5d7f8b, 0xb4d8d3, 0xf7fff2], eye: 0x46f0cc },
  grass: { coat: [0x133d33, 0x23683f, 0x4b9a48, 0x9ccf5c], scarf: [0x4a3423, 0x7d5a30, 0xb88c45, 0xe8cc7c], trim: [0x6f7a2c, 0xbfd04e, 0xf5ffa8], eye: 0x9df35e },
  ice: { coat: [0x24306b, 0x3a59a8, 0x5e91d9, 0xa9dcfa], scarf: [0x6d7fb0, 0xa9bfe0, 0xdcecfb, 0xffffff], trim: [0x4d7fa8, 0x9bd8ee, 0xf2ffff], eye: 0x6fd0ff },
  earth: { coat: [0x3d2430, 0x6d4035, 0xa56a42, 0xd9a463], scarf: [0x552426, 0x8f3d30, 0xc7643f, 0xf0a162], trim: [0x7d5a2e, 0xd59a3b, 0xffe08a], eye: 0xffc14d },
  storm: { coat: [0x2a2248, 0x46396f, 0x6d5c9e, 0xab9ad6], scarf: [0x8a4a1c, 0xd08a22, 0xffc83d, 0xfff3a1], trim: [0x96692a, 0xf2bd3c, 0xfff6b8], eye: 0xffe14f },
};

const cloth = [0x171b31, 0x262f4d, 0x3c4a6e, 0x5f7197];
const leather = [0x21161f, 0x452b2e, 0x74493b, 0xab7650];
const skin = [0x9c4a4c, 0xd9825f, 0xf7b384, 0xffd2a3];
// Hair is nearly flat: broad white shapes, one cool shade and a darker underside.
const hair = [0x666b94, 0x98a3c8, 0xc6d0e9, 0xfafbff];
const ink = 0x10121f;

type Shape = readonly Point[];
type Hair = { back: readonly Shape[]; front: Shape; shade: readonly Shape[]; tips?: readonly Shape[]; tint?: number };
type Character = {
  hair: Hair;
  mood: 'calm' | 'cocky' | 'wink' | 'gentle' | 'cold' | 'stern' | 'wild';
  outfit: 'coat' | 'vest' | 'jacket' | 'poncho' | 'robe' | 'armor';
  // Foot offsets for the near and far leg, and the hand that is free of a weapon.
  stance: readonly [near: number, far: number];
  free: Point;
};

// Each form keeps the same white-haired hero but changes the haircut, expression, outfit and stance.
const characters: Record<Playable | 'base', Character> = {
  base: {
    mood: 'calm', outfit: 'coat', stance: [0, 0], free: [18, 52],
    hair: {
      back: [[[-8, 31], [-14, 29], [-11, 25], [-16, 21], [-12, 18], [12, 12], [16, 18], [15, 25], [11, 28]]],
      front: [[-9, 30], [-12, 24], [-16, 19], [-12, 17], [-15, 10], [-10, 10], [-9, 4], [-3, 5], [0, 0], [4, 4], [10, 1], [10, 6], [16, 8], [13, 12], [16, 19], [13, 24], [11, 17], [8, 13], [8, 20], [4, 15], [1, 21], [-1, 16], [-5, 22], [-6, 17]],
      shade: [[[-16, 19], [-12, 17], [-8, 18], [-9, 30], [-12, 24]], [[8, 13], [8, 20], [4, 15], [5, 9]], [[1, 21], [-1, 16], [0, 10], [3, 15]], [[-9, 8], [-4, 9], [-7, 14], [-11, 13]], [[11, 8], [16, 8], [13, 12], [16, 19], [13, 24], [11, 17]]],
    },
  },
  fire: {
    mood: 'cocky', outfit: 'vest', stance: [-3, 2], free: [18, 52],
    hair: {
      back: [[[-8, 28], [-15, 21], [-11, 20], [-16, 11], [-9, 9], [12, 9], [17, 16], [13, 24], [9, 28]]],
      front: [[-9, 27], [-12, 21], [-15, 13], [-11, 13], [-13, 4], [-7, 7], [-5, -2], [0, 4], [6, -2], [8, 4], [15, 1], [13, 8], [18, 9], [14, 15], [13, 22], [11, 16], [9, 12], [5, 14], [2, 11], [-2, 15], [-4, 13], [-6, 19]],
      shade: [[[-12, 21], [-13, 14], [-8, 17], [-9, 27]], [[-2, 15], [-4, 13], [-1, 6], [1, 11]], [[9, 12], [11, 7], [14, 15], [13, 22]]],
      tips: [[[-14, 3], [-9, 3], [-10, 9], [-13, 8]], [[-6, -3], [-1, 2], [-4, 4]], [[3, 1], [6, -3], [9, 3], [6, 3]], [[11, 4], [16, 0], [15, 5]], [[14, 10], [19, 8], [15, 13]]],
      tint: 0xff9a45,
    },
  },
  wind: {
    mood: 'wink', outfit: 'jacket', stance: [-1, 3], free: [28, 41],
    hair: {
      back: [[[-7, 14], [-17, 17], [-25, 23], [-31, 24], [-25, 27], [-28, 32], [-18, 28], [-14, 30], [-6, 25]], [[-8, 28], [-12, 18], [10, 12], [14, 20], [11, 27]]],
      front: [[-9, 27], [-11, 21], [-18, 20], [-13, 17], [-22, 12], [-15, 11], [-19, 5], [-11, 6], [-6, 3], [2, 2], [9, 4], [14, 10], [15, 18], [13, 23], [12, 16], [8, 19], [8, 14], [2, 17], [-3, 21], [-2, 16], [-6, 20]],
      shade: [[[-18, 20], [-13, 17], [-8, 17], [-9, 27], [-11, 21]], [[-22, 12], [-15, 11], [-9, 12], [-13, 14]], [[8, 14], [2, 17], [6, 10]], [[13, 10], [15, 14], [13, 23], [12, 16]]],
      tips: [[[-32, 23], [-25, 23], [-24, 28], [-29, 33]], [[-23, 11], [-17, 11], [-18, 14]]],
      tint: 0x8ff0dc,
    },
  },
  grass: {
    mood: 'gentle', outfit: 'poncho', stance: [-2, 2], free: [18, 52],
    hair: {
      back: [[[-8, 32], [-14, 32], [-12, 28], [-17, 25], [-12, 21], [12, 14], [16, 20], [14, 24], [17, 28], [10, 30]]],
      front: [[-9, 31], [-13, 26], [-11, 23], [-16, 20], [-12, 16], [-14, 9], [-9, 8], [-6, 3], [0, 4], [5, 1], [9, 5], [14, 7], [14, 12], [17, 17], [14, 20], [14, 26], [11, 21], [10, 16], [7, 20], [5, 16], [2, 18], [-2, 15], [-4, 20], [-7, 18]],
      shade: [[[-16, 20], [-12, 16], [-8, 19], [-9, 31], [-13, 26], [-11, 23]], [[5, 16], [2, 18], [2, 9], [6, 8]], [[-2, 15], [-4, 20], [-7, 18], [-4, 10]], [[10, 16], [11, 9], [17, 17], [14, 20], [14, 26], [11, 21]]],
    },
  },
  ice: {
    mood: 'cold', outfit: 'robe', stance: [-2, 2], free: [18, 52],
    hair: {
      // Swept back into hard icicles, with one shard falling over the brow.
      back: [[[-8, 27], [-13, 26], [-11, 21], [-20, 21], [-14, 15], [12, 9], [14, 18], [12, 25]]],
      front: [[-9, 26], [-11, 20], [-19, 17], [-13, 13], [-21, 7], [-12, 8], [-14, 1], [-5, 4], [0, 1], [7, 2], [13, 6], [15, 12], [13, 21], [12, 15], [9, 11], [9, 19], [6, 12], [1, 11], [-3, 13], [-6, 17]],
      shade: [[[-19, 17], [-13, 13], [-7, 15], [-9, 26], [-11, 20]], [[-12, 8], [-5, 7], [2, 8], [-4, 11], [-13, 12]], [[6, 12], [7, 7], [9, 10], [9, 19]], [[12, 8], [15, 12], [13, 21], [12, 15]]],
      tips: [[[-22, 6], [-16, 6], [-15, 11], [-18, 11]], [[-20, 14], [-15, 14], [-16, 19]], [[-15, 0], [-10, 2], [-13, 5]], [[7, 15], [10, 15], [10, 20]]],
      tint: 0x9fdcff,
    },
  },
  earth: {
    mood: 'stern', outfit: 'armor', stance: [-4, 4], free: [18, 52],
    hair: {
      back: [[[-8, 27], [-12, 20], [-11, 10], [13, 10], [14, 20], [10, 27]]],
      front: [[-9, 25], [-12, 19], [-12, 12], [-10, 5], [-6, 6], [-3, 1], [0, 4], [5, 1], [7, 4], [12, 3], [13, 9], [15, 13], [13, 20], [11, 16], [-6, 16]],
      shade: [[[-12, 17], [-7, 17], [-9, 25]], [[-6, 6], [-3, 9], [-5, 13], [-8, 12]], [[7, 4], [9, 8], [6, 12], [4, 9]], [[13, 8], [15, 13], [13, 20], [11, 14]]],
    },
  },
  storm: {
    mood: 'wild', outfit: 'jacket', stance: [-5, 3], free: [18, 52],
    hair: {
      back: [[[-8, 28], [-15, 25], [-10, 22], [-17, 16], [16, 12], [15, 22], [18, 25], [11, 27]]],
      front: [[-8, 28], [-11, 21], [-18, 20], [-13, 15], [-20, 8], [-12, 9], [-15, 0], [-7, 5], [-3, -2], [1, 3], [8, -2], [8, 4], [17, 0], [13, 7], [20, 10], [14, 13], [16, 20], [12, 18], [9, 13], [8, 20], [4, 14], [1, 20], [-2, 14], [-5, 21], [-6, 16]],
      shade: [[[-18, 20], [-13, 15], [-8, 17], [-8, 28], [-11, 21]], [[4, 14], [1, 20], [1, 12], [4, 7]], [[-5, 21], [-6, 16], [-4, 10], [-2, 14]], [[13, 7], [20, 10], [14, 13], [16, 20], [12, 16]]],
      tips: [[[2, 3], [6, 3], [2, 9], [5, 9], [-1, 19], [1, 11], [-1, 11]], [[-16, -1], [-11, 3], [-13, 5]], [[14, 2], [18, -1], [15, 5]], [[-21, 7], [-16, 8], [-17, 12]]],
      tint: 0xffd84a,
    },
  },
};
export const portraitPixel = 0.031;
const pixel = portraitPixel;

function blendTone(color: number) {
  return (color >> 17 & 127) << 16 | (color >> 9 & 127) << 8 | (color >> 1 & 127);
}

export function paintPortrait(bytes: Uint8Array, { form, hands, breath, sway, blink }: PortraitPose) {
  const { width, height, center, top } = portraitSize;
  const { coat, scarf, trim, eye } = looks[form ?? 'base'];
  const { hair: cut, mood, outfit, stance, free } = characters[form ?? 'base'];
  let mask = new Uint8Array(width * height);
  bytes.fill(0);

  const cell = (x: number, y: number) => (y + top) * width + x + center;
  function visible(x: number, y: number) {
    const column = x + center, row = y + top;
    return column > 0 && row > 0 && column < width - 1 && row < height - 1;
  }

  function put(x: number, y: number, color: number) {
    if (!visible(x, y)) return;
    bytes.set([color >> 16, color >> 8 & 255, color & 255, 255], 4 * cell(x, y));
  }

  function inside(points: readonly Point[], x: number, y: number) {
    let hit = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i], [bx, by] = points[j];
      if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
    }
    return hit;
  }

  function cover(points: readonly Point[], visit: (x: number, y: number) => void) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) if (inside(points, x + 0.5, y + 0.5)) visit(x, y);
    }
  }

  // Fill a part and draw its border in the darkest tone of the same material.
  function part(points: readonly Point[], fill: number, edge: number) {
    mask = new Uint8Array(width * height);
    cover(points, (x, y) => {
      if (visible(x, y)) mask[cell(x, y)] = 1;
    });
    cover(points, (x, y) => {
      const i = cell(x, y);
      if (mask[i]) put(x, y, mask[i - 1] && mask[i + 1] && mask[i - width] && mask[i + width] ? fill : edge);
    });
  }
  // Folds and highlights stay within the part painted last.
  function tone(points: readonly Point[], color: number) {
    cover(points, (x, y) => { if (mask[cell(x, y)]) put(x, y, color); });
  }
  function dots(color: number, ...points: Point[]) {
    for (const [x, y] of points) put(x, y, color);
  }
  function shift(points: readonly Point[], x: number, y = 0): Point[] {
    return points.map(p => [p[0] + x, p[1] + y]);
  }
  // Tapered sleeve segment between two joints.
  function sleeve(from: Point, to: Point, start: number, end: number, colors: readonly number[]) {
    const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy) || 1;
    const nx = -dy / length, ny = dx / length;
    const side = (a: number, b: number): Point[] => [
      [from[0] + nx * start * a, from[1] + ny * start * a], [to[0] + nx * end * a, to[1] + ny * end * a],
      [to[0] + nx * end * b, to[1] + ny * end * b], [from[0] + nx * start * b, from[1] + ny * start * b],
    ];
    part(side(-1, 1), colors[1], colors[0]);
    const lit = nx - ny > 0 ? -1 : 1;
    tone(side(-lit * 0.72, -lit * 0.05), colors[2]);
  }

  const up = -breath;
  const s = sway;
  const at = (points: Shape) => shift(points, 0, up);
  const short = outfit === 'vest' || outfit === 'jacket' || outfit === 'armor';

  function lock(points: Shape, level: number) {
    part(at(points), hair[level], hair[level]);
  }
  function tint(shapes: readonly Shape[] | undefined) {
    for (const shape of shapes ?? []) tone(at(shape), cut.tint!);
  }

  // Scarf tails set the temperament: blown high, torn, or absent under heavy armor.
  if (outfit === 'jacket') {
    part([[-3, 34 + up], [-13, 31], [-21 + s, 34], [-30 + s, 30 - s], [-38 + s, 33 - s], [-33 + s, 37], [-37 + s, 42], [-26 + s, 41], [-18, 41], [-3, 40]], scarf[1], scarf[0]);
    tone([[-4, 34], [-13, 32], [-21 + s, 35], [-30 + s, 31 - s], [-37 + s, 33 - s], [-28 + s, 36], [-18, 37], [-8, 37]], scarf[2]);
    tone([[-10, 33], [-14, 33], [-21 + s, 35], [-25 + s, 34], [-19, 37]], scarf[3]);
  } else if (outfit === 'coat' || outfit === 'vest') {
    part([[-4, 34 + up], [-13, 36], [-20 + s, 42], [-27 + s, 43 - s], [-32 + s, 48 - s], [-27 + s, 50], [-28 + s, 55], [-20 + s, 52], [-13, 47], [-3, 42]], scarf[1], scarf[0]);
    tone([[-5, 35], [-13, 37], [-20 + s, 43], [-27 + s, 44 - s], [-31 + s, 48 - s], [-22 + s, 47], [-13, 42]], scarf[2]);
    tone([[-10, 37], [-14, 39], [-20 + s, 43], [-23 + s, 44], [-17, 42]], scarf[3]);
  }

  for (const shape of cut.back) {
    lock(shape, 1);
    tone(at(shift(shape, 3, 2)), hair[0]);
    tint(cut.tips);
  }

  // Lining and rear hem.
  if (outfit === 'coat') part([[-9, 50], [-15 + s, 64], [-17 + s, 71], [-9, 69], [-3, 71], [3, 68], [10, 71], [17 + s, 70], [14, 62], [9, 50]], coat[0], ink);
  if (outfit === 'robe') part([[-9, 50], [-13 + s, 74], [-6, 77], [2, 75], [9, 77], [14 + s, 73], [9, 50]], coat[0], ink);
  if (outfit === 'vest') part([[-9, 50], [-19 + s, 60], [-15 + s, 62], [-18 + s, 69], [-10, 63], [-6, 67], [0, 60], [6, 66], [9, 60], [16 + s, 65], [13, 55], [9, 50]], coat[0], ink);

  function leg(side: -1 | 1) {
    const far = side > 0;
    const x = far ? stance[1] : stance[0];
    // Loose trousers gather over low boots. Fitted ones disappear into tall boots.
    const baggy = outfit === 'jacket' || outfit === 'armor' || outfit === 'poncho';
    const trousers = outfit === 'jacket' ? (form === 'wind' ? [0x5d7ea0, 0x9fc3d6, 0xdff2f2, 0xffffff] : [0x1a1830, 0x2a2748, 0x413d68, 0x6a629a])
      : outfit === 'poncho' ? [0x3a2a22, 0x66492f, 0x96713f, 0xc4a05d] : cloth;
    part(baggy
      ? far ? [[0, 51], [9, 51], [15 + x, 62], [14 + x, 71], [6 + x, 71], [3 + x / 2, 62]] : [[-9, 51], [2, 51], [1 + x / 2, 62], [-1 + x, 71], [-11 + x, 71], [-14 + x, 61]]
      : far ? [[0, 51], [9, 51], [13 + x, 63], [12 + x, 68], [5 + x, 68], [4 + x, 62]] : [[-9, 51], [2, 51], [x, 62], [-1 + x, 68], [-10 + x, 68], [-11 + x, 61]],
    trousers[far ? 1 : 2], trousers[0]);
    tone(far ? [[5, 53], [8, 53], [12 + x, 63], [9 + x, 69]] : [[-9, 52], [-5, 52], [-8 + x, 69], [-12 + x, 63]], trousers[far ? 2 : 3]);
    if (form === 'storm') {
      const bolt: Shape = [[-6, 54], [-2, 54], [-5, 61], [-2, 61], [-8, 70], [-6, 63], [-9, 63]];
      tone(shift(bolt, far ? 14 + x : x), trim[far ? 0 : 1]);
    }
    const cuff = baggy ? 70 : 65;
    const boot: Point[] = far ? [[5, cuff], [13, cuff - 1], [14, 74], [20, 77], [20, 80], [8, 80], [7, 74]]
      : [[-11, cuff], [-1, cuff], [-2, 74], [3, 77], [3, 80], [-11, 80], [-11, 74]];
    part(shift(boot, x), leather[far ? 1 : 2], leather[0]);
    tone(shift(far ? [[9, 66], [11, 66], [12, 74], [17, 77], [13, 78], [9, 74]] : [[-9, 66], [-6, 66], [-6, 73], [-2, 76], [1, 78], [-5, 78], [-9, 74]], x), leather[far ? 2 : 3]);
    tone(shift([[-12, 78], [20, 78], [20, 81], [-12, 81]], x), ink);
    const top = shift(far ? [[4, cuff - 2], [13, cuff - 3], [14, cuff + 1], [5, cuff + 2]] : [[-12, cuff - 2], [0, cuff - 2], [0, cuff + 2], [-12, cuff + 2]], x);
    const metal = outfit === 'armor' ? trim : [coat[0], coat[far ? 1 : 2], coat[3]];
    part(top, metal[1], metal[0]);
    if (outfit === 'armor') {
      part(shift(far ? [[6, 60], [14, 59], [15, 66], [7, 67]] : [[-13, 60], [-2, 60], [-2, 67], [-13, 67]], x), coat[far ? 1 : 2], coat[0]);
      tone(shift(far ? [[8, 61], [12, 61], [9, 64]] : [[-12, 61], [-6, 61], [-11, 65]], x), coat[3]);
    }
    dots(trim[2], [(far ? 9 : -6) + x, cuff - 1]);
  }
  leg(1);
  leg(-1);

  function arm(side: -1 | 1) {
    const far = side > 0;
    const shoulder: Point = far ? [11, 38 + up] : [-12, 38 + up];
    const hand = (far ? hands[1] : hands[0]) ?? [free[0], free[1] + up] as const;
    // Bend the elbow outwards by the slack between the shoulder and the hand.
    const dx = hand[0] - shoulder[0], dy = hand[1] - shoulder[1];
    const length = Math.max(1, Math.hypot(dx, dy));
    const bend = Math.sqrt(Math.max(0, 11 ** 2 - (length / 2) ** 2)) * 0.8;
    const nx = -dy / length, ny = dx / length;
    const outward = Math.sign(nx * side) || 1;
    const elbow: Point = [shoulder[0] + dx / 2 + nx * outward * bend, shoulder[1] + dy / 2 + ny * outward * bend];
    const bare = outfit === 'vest' || outfit === 'poncho';
    const wrap = outfit === 'vest' ? [0x8a6a5a, 0xd9c1a0, 0xf6e6c8, 0xffffff] : leather;
    sleeve(shoulder, elbow, 4.2, 3.7, bare ? skin : far ? [coat[0], coat[1], coat[2]] : coat);
    sleeve(elbow, hand, 3.8, 3.2, wrap);
    const mid: Point = [elbow[0] + (hand[0] - elbow[0]) * 0.35, elbow[1] + (hand[1] - elbow[1]) * 0.35];
    if (!bare) {
      const flare = outfit === 'robe' ? 1.6 : 0;
      sleeve(elbow, mid, 4.5, 4.3 + flare, coat);
      dots(trim[1], [Math.round(mid[0]), Math.round(mid[1])], [Math.round(mid[0]) - 1, Math.round(mid[1])]);
    }
    const [hx, hy] = [Math.round(hand[0]), Math.round(hand[1])];
    const glove = bare || form === 'wind' ? skin : leather;
    part([[hx - 3, hy - 3], [hx + 3, hy - 3], [hx + 4, hy], [hx + 3, hy + 4], [hx - 2, hy + 4], [hx - 4, hy + 1]], glove[2], glove[0]);
    tone([[hx - 2, hy - 2], [hx + 1, hy - 2], [hx - 1, hy + 1], [hx - 3, hy + 1]], glove[3]);
    dots(glove[0], [hx, hy + 1], [hx + 1, hy + 2], [hx - 1, hy + 2]);
    // Aero spreads the fingers of an open hand.
    if (hy < 47 && form === 'wind') dots(skin[2], [hx + side * 4, hy - 3], [hx + side * 5, hy - 4], [hx + side * 5, hy - 1], [hx + side * 4, hy - 1], [hx + side, hy - 4], [hx + side, hy - 5]);

    const [px, py] = shoulder;
    if (outfit === 'poncho' || outfit === 'vest' && far) return;
    const plate: Point[] = outfit === 'armor'
      ? [[px - 8, py - 3], [px - 4, py - 8], [px + 4, py - 8], [px + 8, py - 3], [px + 7, py + 5], [px, py + 7], [px - 7, py + 5]]
      : form === 'storm' || outfit === 'vest'
        ? [[px - 6 + side * 3, py - 5], [px - 1, py - 6], [px + 5 + side * 3, py - 5], [px + 5 + side, py + 3], [px, py + 5], [px - 5 + side, py + 3]]
        : [[px - 5, py - 2], [px - 3, py - 5], [px + 3, py - 5], [px + 5, py - 1], [px + 5, py + 3], [px, py + 5], [px - 5, py + 3]];
    const metal = form === 'storm' || outfit === 'vest' ? [trim[0], trim[0], trim[1], trim[2]] : coat;
    part(plate, metal[2], metal[0]);
    tone([[px + 1, py], [px + 8, py - 3], [px + 8, py + 7], [px - 6, py + 7]], metal[1]);
    tone([[px - 5, py - 2], [px - 3, py - 5], [px + 2, py - 5], [px, py - 2]], metal[3]);
    for (let x = px - 3; x <= px + 3; x++) dots(trim[x === px - 2 ? 2 : 1], [x, py + 3 + (Math.abs(x - px) < 2 ? 1 : 0)]);
  }
  arm(1);

  const chest: Shape = [[-10, 36 + up], [-5, 33 + up], [7, 33 + up], [11, 36 + up], [8, 46], [9, 55], [-9, 55], [-8, 46]];
  if (outfit === 'vest') {
    // An open vest shows wrapped bandages around the waist.
    part(chest, skin[2], skin[0]);
    tone([[4, 34 + up], [12, 34 + up], [9, 47], [4, 47]], skin[1]);
    dots(skin[1], [0, 39 + up], [1, 40 + up], [2, 40 + up], [0, 44], [0, 45]);
    tone([[-9, 46], [9, 46], [9, 52], [-9, 52]], 0xf6e6c8);
    for (let x = -7; x < 8; x++) dots(0xc9ab8c, [x, 47 + (x & 1)], [x, 50]);
  } else {
    part(chest, cloth[1], cloth[0]);
    tone([[-4, 36 + up], [5, 36 + up], [4, 51], [-3, 51]], form === 'wind' ? 0xe9f6f2 : cloth[2]);
    tone([[-1, 37 + up], [2, 37 + up], [1, 46], [-1, 46]], form === 'wind' ? 0xffffff : cloth[3]);
  }
  if (outfit === 'coat') for (let i = 0; i < 12; i++) dots(leather[i % 4 ? 2 : 3], [6 - i, 38 + up + i], [7 - i, 38 + up + i]);

  if (outfit === 'armor') {
    part([[-12, 36 + up], [-5, 33 + up], [7, 33 + up], [12, 36 + up], [10, 47], [2, 51], [-9, 48]], coat[2], coat[0]);
    tone([[2, 34 + up], [12, 35 + up], [10, 47], [2, 50]], coat[1]);
    tone([[-10, 37 + up], [-5, 35 + up], [-2, 39 + up], [-8, 43]], coat[3]);
    tone([[-9, 43], [10, 43], [10, 44], [-9, 44]], coat[0]);
    part([[1, 38 + up], [4, 41 + up], [1, 45 + up], [-2, 41 + up]], trim[1], trim[0]);
    dots(trim[2], [0, 40 + up], [1, 40 + up]);
  } else if (outfit === 'robe') {
    // A closed, buttoned coat falls straight to the ankles.
    part([[-12, 36 + up], [-5, 33 + up], [7, 33 + up], [12, 36 + up], [9, 48], [10, 58], [15 + s, 71], [10 + s, 73], [5, 56], [-2, 56], [-7, 74], [-15 + s, 72], [-11, 58], [-10, 48]], coat[1], coat[0]);
    tone([[-11, 37 + up], [-6, 35 + up], [-6, 48], [-7, 72], [-12 + s, 72], [-10, 57], [-9, 48]], coat[2]);
    tone([[-10, 38 + up], [-9, 37 + up], [-8, 48], [-9, 70], [-11 + s, 70], [-9, 56]], coat[3]);
    for (let y = 42; y < 50; y++) dots(trim[y % 3 ? 0 : 2], [-1, y], [4, y]);
    for (let y = 68; y < 71; y++) for (let x = -16; x < 16; x++) if (mask[cell(x, y)]) dots(trim[y === 69 ? 2 : 1], [x, y]);
  } else if (outfit !== 'poncho') {
    const near: Point[] = short
      ? [[-12, 36 + up], [-5, 33 + up], [-3, 41], [-4, 49], [-6, 52], [-12, 52], [-10, 45]]
      : [[-12, 36 + up], [-5, 33 + up], [-2, 42], [-3, 53], [-4, 61], [-8, 67], [-17 + s, 70], [-14, 58], [-10, 47]];
    part(near, coat[1], coat[0]);
    tone([[-11, 37 + up], [-7, 35 + up], [-6, 47], [-9, 58], [-15 + s, 68], [-12, 56], [-9, 47]], coat[2]);
    tone([[-10, 37 + up], [-8, 36 + up], [-8, 46], [-9, 47]], coat[3]);
    if (!short) {
      tone([[-10, 58], [-8, 58], [-12 + s, 68], [-14 + s, 68]], coat[3]);
      tone([[-5, 52], [-3, 52], [-5, 61], [-8, 66]], coat[0]);
    }
    const farPanel: Point[] = short
      ? [[6, 33 + up], [12, 36 + up], [9, 46], [11, 52], [6, 52], [5, 43]]
      : [[6, 33 + up], [12, 36 + up], [9, 47], [13, 58], [17 + s, 67], [9, 66], [5, 58], [4, 43]];
    part(farPanel, coat[1], coat[0]);
    tone([[7, 35 + up], [9, 36 + up], [7, 47], [9, 57], [7, 58], [5, 47]], coat[2]);
    for (let y = 40; y < (short ? 50 : 54); y++) dots(trim[y % 5 ? 1 : 2], [-4, y]);
    for (let y = 40; y < (short ? 50 : 54); y++) dots(trim[y % 5 ? 0 : 1], [5, y]);
  }

  // Belt. Loose outfits swap the buckle for a knotted sash with a trailing end.
  if (outfit === 'jacket' || outfit === 'poncho') {
    part([[5, 52], [10, 52], [14 + s, 62], [11 + s, 68], [7, 62]], scarf[1], scarf[0]);
    tone([[7, 53], [9, 53], [12 + s, 62], [10, 62]], scarf[2]);
    part([[-10, 49], [9, 49], [10, 55], [-10, 55]], scarf[1], scarf[0]);
    tone([[-9, 50], [8, 50], [6, 52], [-9, 52]], scarf[2]);
    part([[4, 49], [9, 48], [10, 54], [5, 56]], scarf[2], scarf[0]);
    dots(scarf[3], [6, 50], [7, 50], [6, 51]);
  } else {
    part([[-10, 50], [9, 50], [10, 55], [-10, 55]], leather[2], leather[0]);
    tone([[-9, 51], [-3, 51], [-3, 52], [-9, 52]], leather[3]);
    part([[-2, 49], [4, 49], [4, 56], [-2, 56]], trim[1], trim[0]);
    dots(trim[2], [-1, 50], [0, 50], [-1, 51]);
    dots(eye, [0, 52], [1, 52], [0, 53], [1, 53]);
    if (outfit === 'coat') {
      part([[-11, 53], [-5, 53], [-5, 60], [-11, 60]], leather[2], leather[0]);
      dots(trim[1], [-8, 56], [-9, 56]);
      tone([[-10, 54], [-6, 54], [-6, 55], [-10, 55]], leather[3]);
    }
    if (outfit === 'armor') {
      part([[-4, 55], [6, 55], [5, 65], [1, 68], [-3, 65]], scarf[1], scarf[0]);
      tone([[-3, 56], [1, 56], [0, 65], [-2, 64]], scarf[2]);
    }
  }

  arm(-1);

  if (outfit === 'poncho') {
    // Overlapping leaves form a cape across both shoulders.
    part([[-7, 32 + up], [8, 32 + up], [15, 37 + up], [18, 46 + up], [12, 45 + up], [9, 50 + up], [4, 46 + up], [0, 52 + up], [-4, 46 + up], [-9, 50 + up], [-13, 45 + up], [-19, 47 + up], [-16, 37 + up]], coat[2], coat[0]);
    tone([[-7, 33 + up], [-1, 33 + up], [-6, 42 + up], [-12, 44 + up], [-17, 45 + up], [-15, 38 + up]], coat[3]);
    tone([[8, 33 + up], [15, 38 + up], [17, 45 + up], [11, 43 + up], [7, 47 + up]], coat[1]);
    for (let i = 0; i < 6; i++) dots(coat[1], [-10 - i, 38 + up + i], [-4, 39 + up + i], [1, 41 + up + i], [7, 39 + up + i]);
    part([[-2, 36 + up], [2, 36 + up], [3, 40 + up], [0, 43 + up], [-3, 40 + up]], trim[1], trim[0]);
    dots(trim[2], [-1, 38 + up], [0, 38 + up]);
  }

  if (outfit === 'robe') {
    const fur: Point[] = [[-17, 37], [-14, 33], [-8, 31], [9, 31], [15, 33], [17, 37], [13, 40], [9, 38], [5, 39], [1, 37], [-3, 39], [-8, 38], [-13, 41]];
    part(at(fur), scarf[2], scarf[1]);
    tone(at([[-15, 35], [-8, 32], [2, 32], [-3, 35], [-12, 38]]), scarf[3]);
    dots(scarf[1], [-10, 37 + up], [-4, 37 + up], [4, 37 + up], [9, 36 + up], [13, 36 + up]);
  } else if (outfit !== 'poncho') {
    part(at([[-10, 34], [-8, 30], [8, 30], [11, 33], [9, 38], [3, 41], [-4, 40], [-9, 38]]), scarf[1], scarf[0]);
    tone(at([[-9, 32], [-6, 31], [7, 31], [9, 34], [2, 37], [-6, 36]]), scarf[2]);
    tone(at([[-8, 33], [-5, 32], [0, 35], [-5, 35]]), scarf[3]);
    tone(at([[-7, 37], [2, 38], [9, 35], [8, 36], [2, 39.6], [-6, 38.6]]), scarf[0]);
  }

  // Broad face with a firm chin, then the expression.
  part(at([[-8, 14], [12, 14], [13, 23], [12, 28], [8, 32], [2, 33], [-1, 32], [-6, 29], [-8, 24]]), skin[2], skin[1]);
  tone(at([[-8, 14], [13, 14], [13, 18], [4, 19], [-4, 19], [-6, 23], [-8, 23]]), skin[1]);
  dots(skin[1], [-8, 24 + up], [-8, 25 + up], [-9, 24 + up], [-9, 25 + up]);
  dots(skin[0], [-8, 25 + up]);

  const dark = blendTone(eye);
  function openEye(x: number, w: number, topRow: number, bottom: number) {
    for (let i = 0; i < w; i++) dots(ink, [x + i, topRow + up]);
    for (let row = topRow + 1; row <= bottom; row++) {
      for (let i = 0; i < w; i++) {
        const side = x < 3 ? i === 0 : i === w - 1;
        dots(side ? 0xffffff : row === topRow + 1 ? dark : row === bottom ? eye : (x < 3 ? i === 1 : i === 0) ? ink : eye, [x + i, row + up]);
      }
    }
    // One glint keeps the gaze lively.
    if (bottom - topRow > 2) dots(0xffffff, [x + (x < 3 ? w - 1 : 1), topRow + 1 + up]);
  }
  function shutEye(x: number, w: number, smile: boolean) {
    for (let i = 0; i < w; i++) dots(ink, [x + i, (smile === (i > 0 && i < w - 1) ? 23 : 24) + up]);
  }
  const nearEye = -3, farEye = 7;
  const closed = blink && mood !== 'wink';
  const lid = mood === 'cold' ? 22 : mood === 'wild' ? 20 : mood === 'gentle' ? 22 : 21;
  if (closed) {
    shutEye(nearEye, 4, false);
    shutEye(farEye, 3, false);
  } else {
    openEye(nearEye, 4, lid, 25);
    if (mood === 'wink') shutEye(farEye, 4, true);
    else openEye(farEye, 3, lid, 25);
  }
  // Lashes point outwards. Brows carry most of the temperament.
  if (mood !== 'gentle' && !closed) dots(ink, [nearEye - 1, lid + 1 + up]);
  if (mood !== 'wink' && !closed) dots(ink, [farEye + 3, lid + 1 + up]);
  const brow = 0x5a4a66;
  // Low, straight brows give a cold stare.
  if (mood === 'cold') for (const [x, y] of [[-4, 19], [-3, 19], [-2, 19], [-1, 20], [0, 20], [1, 21], [6, 21], [7, 20], [8, 20], [9, 19], [10, 19]] as const) dots(brow, [x, y + up], [x, y - 1 + up]);
  if (mood === 'cocky') dots(brow, [-4, 17 + up], [-3, 17 + up], [-2, 18 + up], [-1, 18 + up], [0, 19 + up], [1, 19 + up], [7, 18 + up], [8, 17 + up], [9, 16 + up], [10, 16 + up]);
  if (mood === 'stern') for (const [x, y] of [[-4, 18], [-3, 18], [-2, 19], [-1, 19], [0, 20], [1, 20], [6, 20], [7, 20], [8, 19], [9, 19], [10, 18]] as const) dots(brow, [x, y + up], [x, y - 1 + up]);
  if (mood === 'wild') dots(brow, [-4, 18 + up], [-3, 17 + up], [-2, 17 + up], [-1, 17 + up], [7, 17 + up], [8, 17 + up], [9, 18 + up]);
  if (mood === 'gentle') for (const [x, y] of [[-4, 20], [-3, 19], [-2, 19], [-1, 19], [0, 19], [7, 19], [8, 19], [9, 19], [10, 20]] as const) dots(brow, [x, y + up], [x, y - 1 + up]);
  if (mood === 'calm' || mood === 'wink') dots(brow, [-3, 19 + up], [-2, 18 + up], [-1, 18 + up], [0, 18 + up], [7, 18 + up], [8, 18 + up], [9, 19 + up]);
  dots(skin[1], [5, 26 + up]);
  if (mood === 'wink' || mood === 'wild') dots(0xf08a78, [-4, 27 + up], [-3, 27 + up], [9, 27 + up], [10, 27 + up]);
  if (mood === 'calm') dots(skin[0], [3, 29 + up], [4, 29 + up], [5, 29 + up]);
  if (mood === 'gentle') dots(skin[0], [2, 29 + up], [3, 29 + up], [4, 29 + up], [5, 29 + up], [6, 28 + up]);
  if (mood === 'cold') dots(skin[0], [2, 29 + up], [3, 29 + up], [4, 29 + up], [5, 29 + up]);
  if (mood === 'stern') dots(skin[0], [1, 30 + up], [2, 29 + up], [3, 29 + up], [4, 29 + up], [5, 29 + up], [6, 30 + up]);
  if (mood === 'wink') {
    dots(0x7a2a3c, [2, 28 + up], [3, 28 + up], [4, 28 + up], [5, 28 + up], [6, 28 + up], [3, 29 + up], [4, 29 + up], [5, 29 + up]);
    dots(0xffffff, [3, 28 + up], [4, 28 + up], [5, 28 + up]);
  }
  if (mood === 'cocky') {
    dots(0x6b1f30, [2, 29 + up], [3, 29 + up], [4, 29 + up], [5, 29 + up], [6, 28 + up], [7, 28 + up], [8, 27 + up]);
    dots(0xffffff, [4, 29 + up], [5, 29 + up], [6, 28 + up], [6, 29 + up]);
  }
  if (mood === 'wild') {
    part(at([[1, 27], [8, 27], [7, 31], [3, 31]]), 0x8a2436, 0x8a2436);
    dots(0xffffff, [2, 27 + up], [3, 27 + up], [4, 27 + up], [5, 27 + up], [6, 27 + up]);
    dots(0xf27a78, [4, 30 + up], [5, 30 + up]);
  }
  if (form === 'earth') dots(0xc0604f, [8, 22 + up], [9, 26 + up], [9, 27 + up], [10, 28 + up], [1, 32 + up]);

  // Fringe and crown.
  lock(cut.front, 3);
  for (const shape of cut.shade) tone(at(shape), hair[2]);
  tint(cut.tips);
  if (form === 'earth') {
    part(at([[-12, 13], [13, 13], [14, 17], [-11, 18]]), scarf[2], scarf[0]);
    tone(at([[-10, 14], [2, 14], [2, 15], [-10, 15]]), scarf[3]);
    part(at([[-11, 14], [-18 + s, 16], [-23 + s, 21], [-17 + s, 20], [-19 + s, 26], [-11, 19]]), scarf[1], scarf[0]);
    part(at([[1, 12], [6, 12], [6, 18], [1, 18]]), trim[1], trim[0]);
    dots(trim[2], [2, 13 + up], [3, 13 + up]);
  }
  if (form === 'grass') {
    // A leafy twig sits above the ear like a ranger's token.
    for (let i = 0; i < 6; i++) dots(leather[2], [-8 - i, 14 - i + up]);
    part(at([[-12, 10], [-18, 9], [-19, 4], [-13, 6]]), coat[3], coat[0]);
    part(at([[-10, 9], [-13, 3], [-10, -1], [-7, 5]]), coat[2], coat[0]);
    part(at([[-9, 14], [-16, 16], [-18, 13], [-12, 11]]), coat[2], coat[0]);
  }

  // One dark contour separates the figure from the backdrop.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = 4 * (y * width + x) + 3;
      if (bytes[i]) continue;
      if ((x && bytes[i - 4] === 255) || (x < width - 1 && bytes[i + 4] === 255) ||
        (y && bytes[i - 4 * width] === 255) || (y < height - 1 && bytes[i + 4 * width] === 255)) {
        bytes.set([ink >> 16, ink >> 8 & 255, ink & 255, 254], i - 3);
      }
    }
  }
}

type PortraitFrame = { form?: Playable; restRight: boolean; time: number };

export function createPixelPortrait(rig: Object3D, hands: readonly [Vector3, Vector3]) {
  const { width, height, center, top, foot } = portraitSize;
  const root = contactShadow().ground;
  const bytes = new Uint8Array(width * height * 4);
  const map = texture(bytes, width, height);
  const geometry = new PlaneGeometry(width * pixel, height * pixel);
  geometry.translate(0, (foot + top - height / 2) * pixel, 0);
  const body = new Mesh(geometry, new MeshBasicMaterial({ map, alphaTest: 0.5, toneMapped: false }));
  body.name = 'Keneji portrait sprite';
  body.rotation.order = 'YXZ';
  body.frustumCulled = false;
  const right = new Vector3(), up = new Vector3(), anchor = new Vector3(), world = new Vector3();
  let frame: PortraitFrame | undefined;
  let last = '';

  body.onBeforeRender = (_renderer, _scene, camera) => {
    if (!frame || !body.parent) return;
    const parent = body.parent.matrixWorld.elements, view = camera.matrixWorld.elements;
    // Face the camera and lean back so weapons and wings intersect the artwork at the body.
    const tilt = Math.atan2(view[9], view[5]) * 0.46;
    body.rotation.set(-tilt, Math.atan2(view[8], view[10]) - Math.atan2(parent[8], parent[10]), 0, 'YXZ');
    body.scale.y = 1 / (view[5] * Math.cos(tilt) + view[9] * Math.sin(tilt));
    body.updateMatrixWorld();
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    anchor.setFromMatrixPosition(body.matrixWorld);
    const [left, grip] = hands.map(hand => {
      world.copy(hand).applyMatrix4(rig.matrixWorld).sub(anchor);
      return [Math.max(6 - center, Math.min(center - 6, Math.round(world.dot(right) / pixel))),
        Math.max(6, Math.min(foot, Math.round(foot - world.dot(up) / pixel)))] as const;
    });
    const pose: PortraitPose = {
      form: frame.form,
      hands: frame.restRight ? [left] : [left, grip],
      breath: Math.sin(frame.time * 2.7) > 0 ? 1 : 0,
      sway: Math.round(1.4 * Math.sin(frame.time * 1.6)),
      blink: frame.time % 4.3 > 4.15,
    };
    const key = JSON.stringify(pose);
    if (key === last) return;
    last = key;
    paintPortrait(bytes, pose);
    map.needsUpdate = true;
  };

  return { root, body, update(next: PortraitFrame) { frame = next; } };
}

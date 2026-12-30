import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three';

type Ink = CanvasRenderingContext2D;
type Palette = readonly [string, string, string, string, string, string];
type Point = readonly [number, number];

export type RimTile = { u0: number; v0: number; u1: number; v1: number };

export function rimRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function rimTexture(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

const jade: Palette = ['#13262a', '#1c3637', '#244b43', '#306456', '#437c62', '#6a9571'];
const pine: Palette = ['#132429', '#1b3035', '#244044', '#305459', '#3e6869', '#619180'];
const plum: Palette = ['#271f2a', '#382734', '#512c40', '#713b53', '#915268', '#b27777'];
const moss: Palette = ['#172829', '#223830', '#2f4b3b', '#41634c', '#537158', '#708968'];

function pixel(ink: Ink, shade: string, x: number, y: number, w: number, h: number) {
  ink.fillStyle = shade;
  ink.fillRect(x, y, w, h);
}

// Fill integer scanlines so the original texture has no antialiased edges.
function shape(ink: Ink, shade: string, points: readonly Point[]) {
  ink.fillStyle = shade;
  const top = Math.min(...points.map(([, y]) => y));
  const bottom = Math.max(...points.map(([, y]) => y));
  for (let y = top; y < bottom; y++) {
    const intersections: number[] = [];
    let [x0, y0] = points[points.length - 1];
    for (const [x1, y1] of points) {
      const row = y + 0.5;
      if ((y0 > row) !== (y1 > row)) intersections.push(x0 + (x1 - x0) * (row - y0) / (y1 - y0));
      x0 = x1;
      y0 = y1;
    }
    intersections.sort((a, b) => a - b);
    for (let i = 0; i < intersections.length; i += 2) {
      const left = Math.round(intersections[i]);
      ink.fillRect(left, y, Math.round(intersections[i + 1]) - left, 1);
    }
  }
}

function crown(ink: Ink, x: number, y: number, w: number, h: number, colors: Palette, seed: number, dim = false) {
  const random = rimRandom(seed);
  // Each lobe has chipped edges and wider steps toward its shaded underside.
  for (let row = -h; row <= h; row++) {
    const fraction = row / (h + 1);
    const width = Math.round(w * Math.sqrt(1 - fraction * fraction));
    const left = x - width + (Math.floor((row + h) / 2 + seed) % 3) - 1;
    const right = x + width + (Math.floor((row + h + 1) / 3 + seed) % 3) - 1;
    pixel(ink, colors[0], left, y + row, right - left, 1);
    if (row > -h && row < h) {
      const shade = row > h * 0.62 ? 1 : row > h * 0.12 ? 2 : 3;
      pixel(ink, colors[shade - Number(dim)], left + 1, y + row, right - left - 2, 1);
      if (row < -h * 0.15 && !dim) {
        pixel(ink, colors[4], left + 2, y + row, Math.max(1, Math.floor(width * 0.85)), 1);
      }
    }
  }
  for (let i = 0; i < w * 1.4; i++) {
    const dx = Math.round((random() - 0.5) * w * 1.55);
    const dy = Math.round((random() - 0.5) * h * 1.6);
    if ((dx / w) ** 2 + (dy / h) ** 2 > 0.58) continue;
    const shaded = dim || dy > 0;
    const tone = i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : shaded ? 3 : i % 7 === 0 ? 5 : 4;
    const px = x + dx;
    const py = y + dy;
    const length = i % 4 === 0 ? 4 : i % 2 === 0 ? 3 : 2;
    pixel(ink, colors[tone], px, py, length, 1);
    if (i % 3 === 0) pixel(ink, colors[tone], px + 1, py + 1, length - 1, 1);
  }
}

function tree(ink: Ink, colors: Palette, variant: number) {
  if (variant % 2) {
    ink.translate(64, 0);
    ink.scale(-1, 1);
  }
  shape(ink, '#171e23', [[16, 72], [23, 68], [27, 59], [27, 49], [21, 41], [23, 35],
    [32, 46], [38, 35], [43, 35], [36, 49], [35, 64], [45, 72], [36, 71], [31, 69], [25, 72]]);
  shape(ink, '#403a36', [[24, 69], [29, 60], [29, 50], [25, 42], [26, 40], [33, 48],
    [37, 43], [40, 42], [34, 51], [33, 65], [38, 70], [32, 68], [29, 70]]);
  pixel(ink, '#655545', 29, 58, 2, 8);
  pixel(ink, '#71604b', 28, 65, 2, 3);
  pixel(ink, colors[3], 24, 68, 3, 2);
  pixel(ink, colors[4], 35, 69, 4, 1);

  const lift = variant === 1 ? 4 : 0;
  const seed = 131 * (variant + 1);
  crown(ink, 20, 31, 16, 15, colors, seed + 1, true);
  crown(ink, 46, 30, 15, 18, colors, seed + 2, true);
  crown(ink, 31, 46 - lift, 19, 13, colors, seed + 3, true);
  crown(ink, 18, 40, 15, 12, colors, seed + 4);
  crown(ink, 45, 42 - lift, 15, 12, colors, seed + 5);
  crown(ink, 19, 23, 14, 13, colors, seed + 6);
  crown(ink, 45, 20 - lift, 13, 13, colors, seed + 7);
  crown(ink, 33, 17, 16, 15, colors, seed + 8);
  crown(ink, 31, 34 - lift, 15, 12, colors, seed + 9);
  crown(ink, 25, 14, 9, 8, colors, seed + 10);
  crown(ink, 50, 32, 8, 7, colors, seed + 11);
}

function brush(ink: Ink, colors: Palette, variant: number) {
  const seed = 63 + 71 * variant;
  shape(ink, colors[0], [[0, 28], [5, 25], [12, 25], [19, 18], [41, 18], [47, 22],
    [59, 26], [59, 30], [47, 31], [13, 31], [4, 30]]);
  crown(ink, 29, 14, 15, 12, colors, seed);
  crown(ink, 12, 21, 10, 8, colors, seed + 1, true);
  crown(ink, 45, 19, 13, 10, colors, seed + 2);
  crown(ink, 20, 23, 12, 7, colors, seed + 3);
  crown(ink, 35, 24, 12, 6, colors, seed + 4);
  for (const [x, y, w] of [[8, 29, 4], [15, 30, 4], [30, 28, 3], [42, 30, 5], [52, 26, 4]]) {
    pixel(ink, colors[3], x, y, w, 1);
  }
}

function stone(ink: Ink, x: number, y: number, w: number, h: number, variant: number) {
  const faces = ['#3b494c', '#4a5557', '#39464c', '#566062'];
  shape(ink, '#222a2e', [[x, y + 2], [x + 3, y], [x + w - 2, y], [x + w, y + 3],
    [x + w, y + h - 1], [x + w - 2, y + h], [x + 1, y + h], [x, y + h - 2]]);
  pixel(ink, faces[variant % faces.length], x + 1, y + 2, w - 3, h - 3);
  pixel(ink, '#687373', x + 3, y + 1, w - 6, 1);
  pixel(ink, '#4e6060', x + 2, y + 2, Math.floor(w / 3), 2);
  pixel(ink, '#333c41', x + 2, y + h - 2, w - 4, 1);
  pixel(ink, '#596566', x + (variant % 3) + 3, y + 4, Math.max(1, Math.floor(w / 4)), 1);
}

function ruin(ink: Ink, variant: number) {
  if (variant === 1) {
    ink.translate(64, 0);
    ink.scale(-1, 1);
  }
  // Staggered courses, a broken cap and a narrow recess under the lintel.
  shape(ink, '#192428', [[0, 41], [4, 35], [5, 22], [9, 17], [9, 10], [13, 6], [23, 7],
    [27, 16], [39, 15], [42, 20], [50, 21], [51, 28], [60, 31], [63, 41], [60, 45], [3, 45]]);
  const courses = [
    [[8, 36, 14], [21, 36, 13], [32, 36, 14], [45, 36, 14]],
    [[5, 29, 14], [17, 29, 15], [40, 29, 13], [51, 30, 10]],
    [[8, 22, 12], [18, 22, 14], [37, 22, 15]],
    [[9, 15, 14], [22, 16, 13], [33, 16, 10]],
    [[10, 8, 16]],
  ];
  courses.forEach((row, course) => row.forEach(([x, y, w], column) => {
    const lift = variant === 2 ? Math.min(0, 2 - course) * 2 : 0;
    stone(ink, x, y - lift, w, 8, course * 3 + column + variant);
  }));
  shape(ink, '#394849', [[30, 24], [32, 22], [39, 22], [40, 24], [40, 35], [38, 35],
    [38, 26], [36, 24], [33, 25], [33, 36], [31, 36]]);
  for (const [x, y, shade] of [[4, 40, 2], [12, 42, 1], [21, 37, 2], [45, 42, 1], [51, 39, 3], [15, 19, 2], [43, 28, 2]]) {
    pixel(ink, jade[shade], x, y, 6, 2);
    pixel(ink, jade[shade + 1], x + 1, y - 1, 3, 1);
  }
  stone(ink, 1, 38, 9, 6, 2);
  stone(ink, 54, 38, 10, 7, 1);
}

function brazier(ink: Ink) {
  stone(ink, 3, 36, 16, 6, 2);
  stone(ink, 5, 29, 12, 8, 0);
  stone(ink, 5, 21, 11, 9, 2);
  stone(ink, 6, 13, 10, 9, 1);
  pixel(ink, '#706354', 12, 16, 2, 4);
  pixel(ink, '#6d6555', 11, 23, 2, 4);
  shape(ink, '#29282b', [[0, 7], [3, 3], [19, 3], [22, 7], [19, 11], [15, 14], [7, 14], [3, 11]]);
  shape(ink, '#765648', [[2, 7], [4, 5], [18, 5], [20, 7], [18, 10], [4, 10]]);
  pixel(ink, '#463735', 4, 6, 14, 2);
  pixel(ink, '#d08a4b', 5, 7, 12, 1);
  pixel(ink, '#aa6846', 7, 10, 9, 1);
  pixel(ink, '#c28b59', 5, 9, 2, 2);
}

function flame(ink: Ink, frame: number) {
  const tip = [19, 23, 21, 17][frame];
  const crest = [7, 5, 9, 6][frame];
  shape(ink, '#df753214', [[12, 1], [27, 1], [27, 4], [33, 4], [33, 8], [38, 8], [38, 24],
    [35, 24], [35, 29], [30, 29], [30, 33], [10, 33], [10, 30], [5, 30], [5, 25], [1, 25], [1, 9], [6, 9], [6, 4], [12, 4]]);
  shape(ink, '#e17d3924', [[13, 5], [26, 5], [26, 8], [32, 8], [32, 12], [35, 12], [35, 23],
    [31, 23], [31, 28], [26, 28], [26, 31], [12, 31], [12, 28], [7, 28], [7, 24], [4, 24], [4, 12], [8, 12], [8, 8], [13, 8]]);
  shape(ink, '#e98e472e', [[14, 9], [25, 9], [25, 12], [30, 12], [30, 17], [32, 17], [32, 23],
    [28, 23], [28, 27], [22, 27], [22, 30], [15, 30], [15, 27], [10, 27], [10, 24], [7, 24], [7, 16], [11, 16], [11, 12], [14, 12]]);
  shape(ink, '#d86739', [[13, 25], [11, 22], [12, 16], [15, 18], [16, 13], [tip, crest],
    [tip + 2, crest + 3], [21, 14], [23, 18], [25, 15], [28, 21], [26, 26], [22, 28], [16, 28]]);
  shape(ink, '#ffaa49', [[15, 25], [14, 22], [17, 18], [17, 19], [20, 12 + frame % 2],
    [23, 21], [25, 19], [25, 24], [22, 27], [17, 27]]);
  shape(ink, '#ffe49a', [[17, 25], [18, 21], [20, 18], [21, 22], [23, 24], [21, 27], [18, 27]]);
  pixel(ink, '#fff0bb', 19, 24, 2, 2);
  pixel(ink, '#ffbb69ac', 12 + frame, 10 - frame % 2, 1, 2);
  pixel(ink, '#ffd195c2', 26 - frame % 2, 5 + frame, 1, 1);
}

export function makeRimAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 272;
  canvas.height = 304;
  const ink = canvas.getContext('2d')!;
  let slot = 0;
  function tile(width: number, height: number, draw: (ink: Ink) => void): RimTile {
    const x = (slot % 4) * 68 + 2;
    const y = Math.floor(slot / 4) * 76 + 2;
    slot++;
    ink.save();
    ink.translate(x, y);
    draw(ink);
    ink.restore();
    return { u0: x / canvas.width, v0: 1 - (y + height) / canvas.height,
      u1: (x + width) / canvas.width, v1: 1 - y / canvas.height };
  }

  const trees = [jade, pine, plum].map((colors, i) => tile(64, 72, (ctx) => tree(ctx, colors, i)));
  const shrubs = [moss, pine, plum].map((colors, i) => tile(60, 32, (ctx) => brush(ctx, colors, i)));
  const walls = [0, 1, 2].map((style) => tile(64, 45, (ctx) => ruin(ctx, style)));
  const torch = tile(22, 42, brazier);
  const flames = [0, 1, 2, 3].map((frame) => tile(39, 34, (ctx) => flame(ctx, frame)));
  return { texture: rimTexture(canvas), trees, shrubs, walls, torch, flames };
}

import { CanvasTexture, Mesh, MeshStandardMaterial, NearestFilter, PlaneGeometry, SRGBColorSpace } from 'three';

export type FloorLayout = 'court' | 'outpost' | 'post' | 'blockade' | 'lanes' | 'sinkhole'
  | 'station' | 'platform' | 'signals' | 'junction' | 'infirmary' | 'road' | 'rift'
  | 'supplies' | 'warehouse' | 'summit' | 'varkha';

type Point = readonly [number, number];
type Slate = readonly [number, number, number];

const grid = 12;
const slate: Slate = [48, 61, 68];
const enamel: Slate = [89, 104, 108];
const ochre = '#a48a5e';
const patina = '#638b85';
const chalk = '#94a399';

function tone([red, green, blue]: Slate, offset = 0) {
  return `rgb(${red + offset}, ${green + offset}, ${blue + offset})`;
}

function makeFloor(width: number, depth: number, layout: FloorLayout) {
  const canvas = document.createElement('canvas');
  const w = canvas.width = Math.round(width * grid);
  const h = canvas.height = Math.round(depth * grid);
  const ink = canvas.getContext('2d')!;
  const transit = layout === 'station' || layout === 'platform' || layout === 'signals'
    || layout === 'junction' || layout === 'infirmary';
  const lift = layout === 'summit';
  const stone: Slate = lift ? [45, 59, 69] : transit ? [45, 61, 70] : slate;
  let seed = 827519 + w * 23 + h * 13 + layout.charCodeAt(0) * 181;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function pick(size: number) {
    return Math.floor(random() * size);
  }

  function rect(color: string, x: number, z: number, wide: number, tall: number) {
    ink.fillStyle = color;
    ink.fillRect(x, z, wide, tall);
  }

  // Travel along integer texel centers so cracks and painted diagonals have square corners.
  function stepLine(color: string, [x, z]: Point, [endX, endZ]: Point, thickness = 1) {
    const steps = Math.max(Math.abs(endX - x), Math.abs(endZ - z), 1);
    ink.fillStyle = color;
    for (let step = 0; step <= steps; step++) {
      ink.fillRect(Math.round(x + (endX - x) * step / steps), Math.round(z + (endZ - z) * step / steps),
        thickness, thickness);
    }
  }

  function crack(x: number, z: number, dx: number, dz: number, length: number, color: string, rim: string) {
    for (let i = 0; i < length; i++) {
      const nx = x + dx + pick(4) - 1;
      const nz = z + dz + pick(5) - 2;
      const wide = i < length / 2 && length > 5 ? 2 : 1;
      stepLine(rim, [x + wide, z + 1], [nx + wide, nz + 1]);
      stepLine(color, [x, z], [nx, nz], wide);
      if (i % 3 === 1) stepLine(color, [x, z], [x - dz + pick(4), z + dx + 2]);
      x = nx;
      z = nz;
    }
  }

  function slab(x: number, z: number, wide: number, tall: number) {
    const edge = Math.min(x + wide / 2, z + tall / 2, w - x - wide / 2, h - z - tall / 2);
    const outer = edge < grid * 2.1;
    const shift = pick(outer ? 13 : 8) - (outer ? 9 : 4);
    const light = tone(stone, shift + (outer ? 11 : 7));
    const mid = tone(stone, shift);
    const lip = tone(stone, shift - 5);
    rect(lip, x + 1, z, wide - 1, tall - 1);
    rect(mid, x + 2, z + 2, wide - 4, tall - 4);
    rect(light, x + 2, z + 1, wide - 4 - pick(4), outer ? 2 : 1);
    rect(tone(stone, shift + 3), x + 1, z + 3, 1, tall - 6);
    rect(tone(stone, shift - 8), x + 4, z + tall - 2, wide - 6, 1);
    const chip = 3 + pick(wide - 7);
    rect(tone(stone, -9), x + chip, z + tall - 3, 2 + pick(3), 2);
    for (let i = 0; i < (outer ? 7 : 4); i++) {
      const fleckX = x + 3 + pick(wide - 10);
      const fleckZ = z + 4 + pick(tall - 7);
      rect(tone(stone, shift + (i % 3 === 0 ? 4 : -4)), fleckX, fleckZ, 2 + pick(5), 1 + pick(2));
      if (i % 3 === 0) rect(lip, fleckX + 3, fleckZ + 2, 3, 1);
    }
    if (!lift && tall > 11 && random() < (outer ? .50 : .14)) {
      crack(x + 5 + pick(wide - 15), z + 1, pick(3) - 1, 3, 2 + pick(2), lip, light);
    }
    if (lift && (outer || random() < .42)) {
      for (const at of [x + 4, x + wide - 6]) {
        rect(tone(stone, shift - 10), at, z + tall - 6, 3, 3);
        rect(tone(stone, shift + 10), at + 1, z + tall - 5, 1, 1);
      }
    }
  }

  rect(tone(stone, -10), 0, 0, w, h);
  // Short courses are set into the bond where small replacement stones broke up a slab.
  for (let z = 0; z < h; ) {
    const tall = lift ? 18 + pick(9) : 12 + pick(13);
    for (let x = -pick(28); x < w; ) {
      const wide = (lift ? 30 : 18) + pick(29);
      if (!lift && tall >= 19 && wide >= 36 && random() < .36) {
        const seam = 17 + pick(wide - 33);
        const upper = 9 + pick(tall - 16);
        slab(x, z, wide, upper);
        slab(x, z + upper, seam, tall - upper);
        slab(x + seam, z + upper, wide - seam, tall - upper);
      } else {
        slab(x, z, wide, tall);
      }
      x += wide;
    }
    z += tall;
  }

  const px = (x: number) => Math.round((x + width / 2) * grid);
  const pz = (z: number) => Math.round((z + depth / 2) * grid);

  function line(color: string, [x, z]: Point, [nx, nz]: Point, thickness = 1) {
    stepLine(color, [px(x), pz(z)], [px(nx), pz(nz)], thickness);
  }

  function panel(x: number, z: number, wide: number, tall: number, color: string) {
    rect(color, px(x - wide / 2), pz(z - tall / 2), Math.round(wide * grid), Math.round(tall * grid));
  }

  function paint(x: number, z: number, wide: number, tall: number, color: string, opacity = .44) {
    const alongX = wide > tall;
    const start = alongX ? px(x - wide / 2) : pz(z - tall / 2);
    const end = start + Math.round(Math.max(wide, tall) * grid);
    const across = Math.max(1, Math.round(Math.min(wide, tall) * grid));
    const cross = (alongX ? pz(z) : px(x)) - Math.floor(across / 2);
    ink.globalAlpha = opacity;
    for (let at = start; at < end; ) {
      const segment = Math.min(end - at, 3 + pick(12));
      const bite = across > 2 ? pick(3) : 0;
      if (alongX) rect(color, at, cross + bite, segment, across - bite);
      else rect(color, cross + bite, at, across - bite, segment);
      at += segment + 1 + pick(4);
    }
    ink.globalAlpha = 1;
  }

  function rim(radius: number, sides: number, color: string, weight = 1) {
    const points = Array.from({ length: sides }, (_, i): Point => {
      const angle = (i + .5) * Math.PI * 2 / sides;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius];
    });
    for (let i = 0; i < sides; i++) {
      const [x, z] = points[i];
      const [tx, tz] = points[(i + 1) % sides];
      // Break the bands before the seams so they read like inlaid floor plates.
      const gap = .07 + random() * .09;
      line(color, [x + (tx - x) * gap, z + (tz - z) * gap],
        [tx + (x - tx) * gap, tz + (z - tz) * gap], weight);
    }
  }

  function rail(x: number, length: number, z = 0, across = false) {
    const bed = '#27383f';
    if (across) panel(x, z, length, 1.61, bed);
    else panel(x, z, 1.88, length, bed);
    for (let along = -length / 2 + .25; along < length / 2; along += .66) {
      if (across) panel(x + along, z, .21, 1.43, '#39464a');
      else panel(x, z + along, 1.64, .21, '#39464a');
    }
    for (const side of [-1, 1]) {
      if (across) {
        panel(x, z + side * .55, length, .21, '#29363d');
        panel(x, z + side * .55 - .065, length, .086, '#596b73');
      } else {
        panel(x + side * .63, z, .25, length, '#26343c');
        panel(x + side * .63 - .07, z, .086, length, '#64777e');
        paint(x + side * 1.26, z, .15, length - .4, ochre, .59);
      }
    }
  }

  function hatch(x: number, z: number, side: number, count: number) {
    ink.globalAlpha = .48;
    for (let i = 0; i < count; i++) {
      const at = x + (i - (count - 1) / 2) * .36;
      line(ochre, [at - .13 * side, z - .25], [at + .16 * side, z + .25], 2);
    }
    ink.globalAlpha = 1;
  }

  switch (layout) {
    case 'court':
      rim(.89, 8, '#485655');
      for (const side of [-1, 1]) for (const end of [-1, 1]) {
        hatch(side * (width / 2 - 2.05), end * (depth / 2 - 1.05), side, 4);
      }
      break;
    case 'outpost':
      for (let i = -5; i <= 5; i++) paint(i * .78, 6.35, .35, 1.65, chalk, .35);
      for (const side of [-1, 1]) for (const z of [-7, 8]) paint(side * 6.5, z, .15, 4.6, ochre);
      break;
    case 'post':
    case 'blockade':
    case 'lanes':
      for (const side of [-1, 1]) {
        const x = side * (layout === 'post' ? 8.1 : 10.2);
        for (let z = -8; z <= 8; z += 2.6) paint(x, z, .14, 1.2, ochre);
        for (const z of [-8.2, 5.8]) hatch(x + side * 1.8, z, side, 5);
      }
      if (layout === 'lanes') {
        for (const side of [-1, 1]) paint(0, -2.8 + side * .53, 14.5, .12, ochre, .29);
      } else if (layout === 'post') {
        for (let i = -3; i <= 3; i++) paint(i * .82, -8.4, .39, 1.36, chalk, .33);
      }
      break;
    case 'road':
    case 'sinkhole':
      if (layout === 'sinkhole') {
        rim(11.1, 20, '#616760', 2);
        rim(11.43, 20, '#485657');
        for (const side of [-1, 1]) for (const z of [-4.3, 2.2]) hatch(side * 6.3, z, side, 5);
      } else {
        for (const z of [-5.2, 5.2]) for (let i = -5; i <= 5; i++) paint(i * 2.75, z, 1.18, .13, chalk, .31);
      }
      break;
    case 'station':
    case 'platform':
      for (const side of [-1, 1]) {
        const x = side * (layout === 'platform' ? 4 : 8.2);
        rail(x, 21.6);
        for (const z of [-8, 0, 8]) {
          const platform = x + side * 3.3;
          for (let i = -2; i <= 2; i++) paint(platform, z + i * .29, 1.36, .12, chalk, .40);
          paint(x + side * 1.7, z, .18, 2.6, ochre, .51);
        }
      }
      break;
    case 'signals':
      for (const side of [-1, 1]) {
        paint(side * 5.5, 0, .17, 20, patina, .33);
        for (const z of [-4.5, 4.5]) {
          paint(side * 11, z, 10.1, .18, patina);
          hatch(side * 7.7, z + .6, side, 5);
        }
      }
      break;
    case 'junction':
      for (const side of [-1, 1]) rail(side * 9.4, 12.8, side * 3.8, true);
      rim(10.65, 24, '#54615f', 2);
      break;
    case 'infirmary':
    case 'supplies':
      for (const side of [-1, 1]) {
        paint(side * 8.4, 0, 2.3, .41, patina);
        paint(side * 8.4, 0, .41, 2.3, patina);
        for (const z of [-8.6, 8.6]) paint(side * 11.3, z, 3.8, .14, chalk, .27);
      }
      break;
    case 'warehouse':
      for (const side of [-1, 1]) for (const end of [-1, 1]) {
        for (const z of [1.9, 5.6]) paint(side * 5, end * z, 4.5, .12, ochre, .33);
        for (const x of [2.8, 7.2]) paint(side * x, end * 3.8, .12, 3.7, ochre, .33);
        hatch(side * 12.4, end * 6.4, side, 6);
      }
      break;
    case 'summit':
      rim(11.65, 16, '#263741', 5);
      rim(11.56, 16, '#536975', 2);
      rim(11.16, 16, '#7a6d51');
      rim(9.65, 16, '#455b66', 2);
      rim(3.5, 8, '#435963');
      for (const side of [-1, 1]) for (const end of [-1, 1]) {
        const x = side * (width / 2 - 2.6);
        const z = end * (depth / 2 - 2.45);
        panel(x, z, 3.3, 2.75, '#293a43');
        panel(x, z - .08, 3.12, 2.48, '#40545f');
        for (let i = -3; i <= 3; i++) panel(x + i * .35, z, .13, 1.58, '#283943');
        hatch(x, z - end * 1.8, side, 7);
      }
      break;
    case 'rift':
    case 'varkha':
      for (const side of [-1, 1]) {
        for (let i = -3; i <= 3; i++) paint(i * 1.04, side * 5.65, .32, 1.36, chalk, .28);
        for (let i = -2; i <= 2; i++) paint(side * 7.35, i * .76, 1.18, .24, chalk, .29);
        crack(px(-1.65 + side * .6), 1, side * 3, 6, 9, '#26353c', '#4e6562');
        crack(side < 0 ? 0 : w - 1, pz(3 * side), -side * 6, -3, 9, '#27353b', '#506861');
      }
      break;
  }

  if (transit) {
    // A few strands hang over the worn platform corners without entering the lanes.
    for (const side of [-1, 1]) for (const end of [-1, 1]) {
      const corner: Point = [side < 0 ? 6 : w - 7, end < 0 ? 6 : h - 7];
      const web: Point[] = [[0, 29], [10, 23], [22, 15], [30, 0]];
      for (const [dx, dz] of web) {
        stepLine('#53676c', corner, [corner[0] - dx * side, corner[1] - dz * end]);
      }
      for (const scale of [.33, .65, .92]) {
        for (let i = 1; i < web.length; i++) {
          const [ax, az] = web[i - 1];
          const [bx, bz] = web[i];
          stepLine('#4f6569', [corner[0] - Math.round(ax * scale) * side, corner[1] - Math.round(az * scale) * end],
            [corner[0] - Math.round(bx * scale) * side, corner[1] - Math.round(bz * scale) * end]);
        }
      }
    }
  }

  // Smaller cut blocks and a broken inner coping frame the large central slabs.
  const curb: Slate = lift ? enamel : [67, 84, 87];
  for (const [span, cross, flip] of [[w, h, false], [h, w, true]] as const) {
    for (const end of [0, cross - 7]) {
      for (let at = 0; at < span; ) {
        const wide = Math.min(span - at, 11 + pick(18));
        const near = end === 0 ? 0 : 1;
        const bevel = near ? 1 : 5;
        const mark = (color: string, z: number, length: number, tall: number) => {
          if (flip) rect(color, end + z, at, tall, length);
          else rect(color, at, end + z, length, tall);
        };
        if (wide > 2 && random() < (lift ? .98 : .87)) {
          const bias = pick(12) - 6;
          mark(tone(curb, bias - 21), 0, wide, 7);
          mark(tone(curb, bias - 7), near, wide - 1, 6);
          mark(tone(curb, bias + 4), bevel, wide - 2, 1);
        }
        at += wide;
      }
    }
  }

  if (lift) {
    for (const side of [-1, 1]) {
      for (let z = -depth / 2 + 2.1; z < depth / 2 - 1.6; z += 1.28) {
        hatch(side * (width / 2 - .91), z, side, 1);
      }
      for (let x = -width / 2 + 2.1; x < width / 2 - 1.6; x += 1.5) {
        paint(x, side * (depth / 2 - .9), .91, .16, ochre, .50);
      }
    }
  } else {
    const moss = ['#263d3c', '#2e4d46', '#365b4e', '#46705b'];
    const grass = ['#31564d', '#427560', '#56876b', '#75a17d'];
    const leaves = ['#4c373c', '#643f48', '#79505b', '#92636a'];
    const stems: readonly Point[] = [[-3, -3], [-1, -6], [0, -3], [2, -5], [3, -3]];
    const tufts = transit ? 4 : 7;
    for (let side = 0; side < 4; side++) {
      const vertical = side > 1;
      const span = vertical ? h : w;
      let along = 3 + pick(12);
      while (along < span) {
        const corner = along < 42 || along > span - 42;
        const inset = 4 + pick(corner ? 19 : 13);
        const x = vertical ? (side === 2 ? inset : w - inset) : along;
        const z = vertical ? along : (side === 0 ? inset : h - inset);
        for (let i = 0; i < 12; i++) {
          const dx = pick(corner ? 29 : 22) - 11;
          const dz = pick(corner ? 20 : 13) - 6;
          const color = moss[pick(moss.length)];
          rect(color, x + dx, z + dz, 3 + pick(9), 2 + pick(4));
          if (i % 3 === 0) rect(moss[2], x + dx + 2, z + dz - 1, 4, 1);
        }
        const plum = random() < (corner ? .62 : .38);
        for (let i = 0; i < tufts + (corner ? 4 : 0); i++) {
          const gx = x + pick(33) - 16;
          const gz = z + pick(19) - 9;
          if (plum && i % 3 !== 0) {
            const direction = pick(2) ? 1 : -1;
            rect(leaves[0], gx - 2, gz, 5, 2);
            rect(leaves[1], gx - 1, gz - 2, 4, 3);
            rect(leaves[2], gx + direction, gz - 3, 2, 2);
            rect(leaves[3], gx + direction, gz - 2, 1, 1);
          } else {
            rect(moss[0], gx - 4, gz, 9, 2);
            for (const [dx, dz] of stems) {
              stepLine(grass[pick(3)], [gx + Math.trunc(dx / 2), gz], [gx + dx, gz + dz]);
            }
            if (i % 2 === 0) rect(grass[3], gx - 1, gz - 6, 1, 2);
          }
        }
        along += (transit ? 25 : 17) + pick(corner ? 14 : 28);
      }
    }
  }

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = NearestFilter;
  map.generateMipmaps = false;
  return map;
}

export function createPixelFloor(width: number, depth: number, initial: FloorLayout) {
  const material = new MeshStandardMaterial({ roughness: 1 });
  const mesh = new Mesh(new PlaneGeometry(width, depth), material);
  mesh.name = 'Lát sân pixel';
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;

  const maps = new Map<FloorLayout, CanvasTexture>();
  let current: FloorLayout | undefined;
  function setLayout(layout: FloorLayout) {
    if (current === layout) return;
    let map = maps.get(layout);
    if (!map) {
      map = makeFloor(width, depth, layout);
      maps.set(layout, map);
    }
    material.map = map;
    current = layout;
  }
  setLayout(initial);
  return { mesh, setLayout };
}

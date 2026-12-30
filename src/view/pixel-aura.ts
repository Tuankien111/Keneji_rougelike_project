import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import type { Playable } from '../game/elements';
import { texture } from './pixel-hero';

// Element particles around the selection portrait. They share its pixel size and ground line.
export const auraSize = { width: 124, height: 104, center: 62, ground: 90 };
const framesPerSecond = 12;

// Stable noise keeps a frame identical whenever it is drawn again.
function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
}

export function paintAura(bytes: Uint8Array, form: Playable | undefined, frame: number) {
  const { width, height, center, ground } = auraSize;
  bytes.fill(0);
  if (!form) return;

  // Height counts upwards from the ground line.
  function dot(x: number, rise: number, color: number) {
    const column = Math.round(x) + center, row = ground - Math.round(rise);
    if (column < 0 || row < 0 || column >= width || row >= height) return;
    bytes.set([color >> 16, color >> 8 & 255, color & 255, 255], 4 * (row * width + column));
  }

  if (form === 'storm') {
    // Each jagged bolt flashes for four frames, then strikes elsewhere around the outline.
    for (let i = 0; i < 8; i++) {
      const clock = frame + i * 5, turn = Math.floor(clock / 9), age = clock % 9;
      if (age > 3) continue;
      const seed = turn * 13 + i * 31;
      const side = i & 1 ? 1 : -1, lean = noise(seed + 2) > 0.5 ? 1 : -1;
      let x = side * (26 + noise(seed) * 13), y = 14 + noise(seed + 1) * 62;
      const leg = 3 + Math.floor(noise(seed + 3) * 3);
      for (const [dx, dy, steps] of [[-lean, -1, leg], [lean, 0, 3], [-lean, -1, leg + 1]] as const) {
        for (let step = 0; step < steps; step++) {
          dot(x, y, age === 0 ? 0xffffff : age === 3 ? 0xe59a1c : 0xfff08a);
          // A colored edge thickens the bolt while it is brightest.
          if (age === 1 || age === 2) dot(x + side, y, 0xf0b020);
          x += dx;
          y += dy;
        }
      }
    }
  } else if (form === 'fire') {
    for (let i = 0; i < 15; i++) {
      const life = 26 + Math.floor(noise(i) * 16), clock = frame + Math.floor(noise(i + 40) * life);
      const age = clock % life / life, seed = i * 7 + Math.floor(clock / life);
      const side = i & 1 ? 1 : -1;
      const x = side * (17 + noise(seed) * 21) + 2.4 * Math.sin(age * 9 + i), y = age * (46 + noise(seed + 3) * 34);
      const color = age < 0.3 ? 0xffe27a : age < 0.65 ? 0xff9a2e : 0xd2471f;
      dot(x, y, color);
      if (age < 0.6) dot(x, y - 1, 0xff7a24);
      if (age < 0.35) { dot(x + 1, y - 1, 0xff9a2e); dot(x - 1, y - 1, 0xff9a2e); dot(x, y - 2, 0xd2471f); }
    }
  } else if (form === 'wind') {
    // Curved gusts sweep past with a bright leading edge.
    for (let i = 0; i < 7; i++) {
      const clock = frame + i * 7, age = clock % 34;
      if (age > 23) continue;
      const seed = Math.floor(clock / 34) * 11 + i * 17;
      const y = 8 + noise(seed) * 64, head = -48 + age * 4.4;
      for (let j = 0; j < 24; j++) {
        const x = head - j;
        // Leave the body clear so the face and hands stay readable.
        if (Math.abs(x) < 20 || (j > 18 && j & 1)) continue;
        dot(x, y + 3 * Math.sin(x * 0.11 + i), j < 7 ? 0xf2fffb : j < 15 ? 0x9af0dc : 0x4fb8ae);
      }
    }
  } else if (form === 'grass') {
    for (let i = 0; i < 9; i++) {
      const life = 58 + Math.floor(noise(i) * 20), clock = frame + Math.floor(noise(i + 20) * life);
      const age = clock % life / life, seed = i * 5 + Math.floor(clock / life);
      const side = i & 1 ? 1 : -1;
      const x = side * (24 + noise(seed) * 16) + 5 * Math.sin(age * 10 + i), y = 78 * (1 - age);
      const turn = Math.sin(age * 10 + i) > 0 ? 1 : -1;
      dot(x, y, 0xa6dd5b);
      dot(x + turn, y + 1, 0xd3f58a);
      dot(x - turn, y, 0x5eae47);
      dot(x - turn, y - 1, 0x2f7a3d);
    }
    for (let i = 0; i < 6; i++) {
      if ((frame + i * 6) % 30 < 14) dot((i & 1 ? 1 : -1) * (22 + noise(i + 70) * 18), 10 + noise(i + 80) * 50 + Math.sin(frame / 9 + i) * 2, 0xf5ffa8);
    }
  } else if (form === 'ice') {
    for (let i = 0; i < 12; i++) {
      const life = 62 + Math.floor(noise(i) * 24), clock = frame + Math.floor(noise(i + 20) * life);
      const age = clock % life / life, seed = i * 3 + Math.floor(clock / life);
      const x = (i & 1 ? 1 : -1) * (22 + noise(seed) * 20) + 2 * Math.sin(age * 7 + i), y = 82 * (1 - age);
      dot(x, y, 0xffffff);
      if (i % 3 === 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, 0x9fdcff);
      if (i % 6 === 0) for (const [dx, dy] of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) dot(x + dx, y + dy, 0x6fb7f2);
    }
    // Cold mist creeps along the plinth.
    for (let i = 0; i < 4; i++) {
      const x = (i & 1 ? 1 : -1) * (20 + (frame * 0.35 + i * 9) % 20);
      for (let j = -3; j < 4; j++) if ((j + i) % 3) dot(x + j, 1 + (i >> 1) * 2 + (Math.abs(j) < 2 ? 1 : 0), 0xbfe6fb);
    }
  } else {
    // Loose stones hover and slowly bob while grit slips from them.
    for (let i = 0; i < 7; i++) {
      const side = i & 1 ? 1 : -1, big = i % 3 === 0;
      const x = side * (30 + noise(i + 5) * 11), y = 8 + i * 9 + 2.4 * Math.sin(frame / 11 + i * 1.8);
      const size = big ? 2 : 1;
      for (let dy = -size; dy <= size; dy++) {
        for (let dx = -size; dx <= size; dx++) {
          if (big && Math.abs(dx) + Math.abs(dy) > 3) continue;
          dot(x + dx, y + dy, dy === size ? 0xd9a463 : dx - dy > 1 ? 0x5a3630 : 0x99623f);
        }
      }
      if (big) dot(x, y, 0xffb347);
      const fall = (frame + i * 7) % 24;
      if (fall < 11) dot(x + (i % 2), y - size - 1 - fall, 0xb98350);
    }
  }
}

export function createPixelAura(pixel: number) {
  const { width, height, ground } = auraSize;
  const bytes = new Uint8Array(width * height * 4);
  const map = texture(bytes, width, height);
  const geometry = new PlaneGeometry(width * pixel, height * pixel);
  geometry.translate(0, (ground - height / 2) * pixel, 0);
  // Skipping depth writes keeps the outline pass from drawing borders around single sparks.
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  mesh.name = 'Keneji element particles';
  let last = '';
  return {
    mesh,
    update(form: Playable | undefined, time: number) {
      const frame = Math.floor(time * framesPerSecond);
      const key = `${form}/${frame}`;
      if (key === last) return;
      last = key;
      mesh.visible = !!form;
      paintAura(bytes, form, frame);
      map.needsUpdate = true;
    },
  };
}

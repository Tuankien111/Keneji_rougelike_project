import { Group, Sprite, SpriteMaterial } from 'three';
import { getCombatHealth } from '../game/combat';
import type { GameEntity, GameEvent, GameState } from '../game/contracts';
import type { RiftEnemy } from '../modules/rift-enemy';
import { texture } from './pixel-hero';

type Hit = Extract<GameEvent, { type: 'hit' }>;
type Point = readonly [number, number];

const outline: readonly Point[] = [
  [18.5, .8], [15.3, 16.6], [23.6, 15.3], [16.7, 20.9], [20.9, 22.2], [14.8, 24.7], [16.5, 22.8], [14.2, 21.9], [17.3, 18], [12, 19.7],
  [13.6, 11.9], [9.5, 18.7], [6.2, 15.2], [6.9, 19.7], [3.9, 19.7], [5.2, 23], [.8, 17.8], [4.5, 17.8], [2.6, 9.6], [8.7, 14.4],
];
const size = 30;
const seconds = 0.55;

function inside(x: number, y: number) {
  let odd = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, ay] = outline[i], [bx, by] = outline[j];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) odd = !odd;
  }
  return odd;
}

function markTexture() {
  const filled = Array.from({ length: size * size }, (_, i) => {
    const x = i % size - 2.5, y = Math.floor(i / size) - 2.2;
    return ([[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]] as Point[]).some(([dx, dy]) => inside(x + dx, y + dy));
  });
  const bytes = new Uint8Array(size * size * 4);
  for (const [i, solid] of filled.entries()) {
    const x = i % size, y = Math.floor(i / size);
    const rim = !solid && ([[1, 0], [-1, 0], [0, 1], [0, -1]] as Point[]).some(([dx, dy]) =>
      x + dx >= 0 && x + dx < size && y + dy >= 0 && y + dy < size && filled[i + dx + dy * size]);
    if (solid) bytes.set([242, 86, 37, 255], i * 4);
    else if (rim) bytes.set([58, 16, 20, 255], i * 4);
  }
  return texture(bytes, size, size);
}

function markHeight(target: GameEntity) {
  if (target.kind === 'boss') return 4.1;
  if (target.kind === 'rift') return (target as RiftEnemy).species === 'warden' ? 3.9 : 2.7;
  return target.kind === 'charger' ? 3 : target.kind === 'egg' ? 1.9 : 2.7;
}

/** A red slash above each enemy that took a critical hit. Repeated hits reuse that enemy's mark. */
export function createCriticalMarks() {
  const root = new Group();
  root.name = 'critical-marks';
  const map = markTexture();
  const pool = Array.from({ length: 12 }, () => {
    const sprite = new Sprite(new SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false }));
    sprite.name = 'Critical mark';
    sprite.renderOrder = 13;
    sprite.visible = false;
    root.add(sprite);
    return { sprite, target: undefined as GameEntity | undefined, start: -Infinity, x: 0, z: 0 };
  });
  return {
    root,
    show(hit: Hit, target: GameEntity, time: number) {
      if (!hit.critical || hit.damage <= 0) return;
      const mark = pool.find(m => m.target === target) ?? pool.reduce((a, b) => a.start <= b.start ? a : b);
      mark.target = target;
      mark.start = time;
    },
    update(state: GameState, still: boolean) {
      for (const mark of pool) {
        const { sprite, target } = mark;
        const age = (state.timeSeconds - mark.start) / seconds;
        sprite.visible = !!target && age >= 0 && age < 1;
        if (!target || !sprite.visible) {
          mark.target = undefined;
          continue;
        }
        // Stay where a defeated enemy fell.
        if (getCombatHealth(target)?.hp || state.entities.get(target.id) === target) {
          mark.x = target.position.x;
          mark.z = target.position.z;
        }
        const pop = still ? 1 : age < .16 ? .55 + age / .16 * .7 : 1.25 - .25 * Math.min(1, (age - .16) / .14);
        sprite.position.set(mark.x, markHeight(target) + (still ? 0 : .3 * age), mark.z);
        sprite.scale.setScalar((target.kind === 'boss' ? 1.5 : 1.15) * pop);
        sprite.material.opacity = Math.min(1, (1 - age) * 3.5);
      }
      root.visible = pool.some(mark => mark.sprite.visible);
    },
    clear() {
      for (const mark of pool) {
        mark.target = undefined;
        mark.start = -Infinity;
        mark.sprite.visible = false;
      }
      root.visible = false;
    },
  };
}

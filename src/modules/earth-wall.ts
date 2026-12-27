import { arenaConfig } from '../game/config';
import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { GameEntity, GameState, GroundPoint } from '../game/contracts';
import { getObstacles, moveAgainstObstacles } from '../game/obstacles';
import type { RiftEnemy } from './rift-enemy';

export function offset(p: GroundPoint, angle: number, distance: number) {
  return { x: p.x + Math.sin(angle) * distance, z: p.z + Math.cos(angle) * distance };
}

export function bounded(p: GroundPoint, state: GameState, radius = 0) {
  const { halfWidth, halfDepth } = state.bounds ?? arenaConfig;
  return {
    x: Math.max(radius - halfWidth, Math.min(halfWidth - radius, p.x)),
    z: Math.max(radius - halfDepth, Math.min(halfDepth - radius, p.z)),
  };
}

export function isHeavy(enemy: GameEntity) {
  return enemy.kind === 'boss' || (enemy.kind === 'rift' && (enemy as RiftEnemy).species === 'warden');
}

export function knockBack(state: GameState, enemy: GameEntity, facing: number) {
  if (isHeavy(enemy) || enemy.kind === 'egg') return false;
  const from = enemy.position;
  const end = offset(from, facing, 3);
  const to = bounded(end, state, enemy.radius);
  enemy.position = moveAgainstObstacles(from, to, enemy.radius, getObstacles(state));
  return enemy.position !== to || end.x !== to.x || end.z !== to.z;
}

export function raiseWall(state: GameState, center: GroundPoint, facing: number) {
  const across = facing + Math.PI / 2;
  const from = offset(center, across, -2.2);
  const to = offset(center, across, 2.2);
  const ground = getObstacles(state);
  const pillars = Array.from({ length: 11 }, (_, i) => ({
    kind: 'obstacle' as const, id: 'earth-wall-' + i, breakable: false, radius: 0.3,
    position: offset(center, across, (i - 5) * 0.44), facing,
  }));
  // Move caught enemies to the nearest clear side. Leave a gap if both sides are blocked.
  const trapped: GameEntity[] = [];
  for (const enemy of state.entities.values()) {
    if (enemy.kind === 'player' || enemy.kind === 'egg' || isHeavy(enemy) || !getCombatHealth(enemy)?.hp) continue;
    if (!attackOverlaps({ shape: 'capsule', from, to, radius: 0.3 }, enemy)) continue;
    const start = enemy.position;
    const along = (start.x - center.x) * Math.sin(facing) + (start.z - center.z) * Math.cos(facing);
    const side = along < 0 ? -1 : 1;
    for (const sign of [side, -side]) {
      const dest = bounded(offset(start, facing, sign * (enemy.radius + 0.42) - along), state, enemy.radius);
      const next = moveAgainstObstacles(start, dest, enemy.radius, ground);
      if (!attackOverlaps({ shape: 'capsule', from, to, radius: 0.3 }, { ...enemy, position: next })) {
        enemy.position = next;
        break;
      }
    }
    if (start === enemy.position) trapped.push(enemy);
  }
  state.earthWall = pillars.filter(p => !trapped.some(e =>
    attackOverlaps({ shape: 'circle', center: p.position, radius: p.radius }, e)));
  return { from, to, facing, center, end: state.tick + 240 };
}

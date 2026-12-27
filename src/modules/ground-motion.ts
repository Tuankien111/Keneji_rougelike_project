import { arenaConfig } from '../game/config';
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

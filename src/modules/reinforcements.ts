import { attackOverlaps, getCombatHealth } from '../game/combat';
import { districtConfig, simulationConfig } from '../game/config';
import type { GameEntity, GameState, GroundPoint } from '../game/contracts';
import { firstObstacleContact, getEnemyObstacles } from '../game/obstacles';
import type { ObstacleEntity } from '../game/obstacles';
import { spawnShooter } from '../game/shooter';
import { spawnCharger } from './charger';
import { getPlayer } from './player';
import { spawnRift } from './rift-enemy';
import type { RiftSpawn } from './rift-enemy';
import type { RoomLayout } from './run-rooms';
import { trapArea } from './traps';
import type { SpikeTrap } from './traps';

export const waveSize = 3;
export const summonTicks = Math.round(.8 / simulationConfig.stepSeconds);

export interface Summon extends GameEntity {
  kind: 'summon';
  readyAt: number;
}

export type Slot = {
  id: string;
  kind: 'shooter' | 'charger' | RiftSpawn['species'];
  position: GroundPoint;
  delay: number;
};

export interface WaveInfo {
  total: number;
  opening: number;
  summoning: number;
}

export const normalKinds: readonly Slot['kind'][] = ['charger', 'shooter', 'reaper', 'shield', 'miner', 'spore', 'scythe'];

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Draw a few species for the room first, so rooms differ from each other instead of all mixing everything.
function roster(total: number, random: () => number): Omit<Slot, 'position'>[] {
  const species = shuffle(normalKinds, random).slice(0, 3 + Math.floor(random() * 3));
  const kinds = Array.from({ length: total }, (_, i) => species[i] ?? species[Math.floor(random() * species.length)]);
  return shuffle(kinds, random).map((kind, i) => ({ id: 'foe-' + i, kind, delay: .8 + .5 * (i % 4) }));
}

export function spawnEnemy(state: GameState, slot: Omit<Slot, 'position'>, position: GroundPoint, delay: number) {
  const { id, kind } = slot;
  const target = getPlayer(state)!.position;
  const facing = Math.atan2(target.x - position.x, target.z - position.z);
  if (kind === 'charger') return spawnCharger(state, { id, position, facing, startDelaySeconds: delay }, target);
  if (kind === 'shooter') {
    const shooter = spawnShooter(state, id, position, facing);
    shooter.phaseEndsAt = state.timeSeconds + delay;
    shooter.lastSeen = target;
    return shooter;
  }
  const enemy = spawnRift(state, { id, position, species: kind, delay });
  enemy.facing = facing;
  return enemy;
}

// The footprint covers the largest normal enemy. Check again at arrival in case Earth built a wall.
export function clearAt(state: GameState, position: GroundPoint, walls: readonly ObstacleEntity[], minDistance: number, self?: Summon) {
  if (firstObstacleContact(position, position, 1, walls)) return false;
  for (const entity of state.entities.values()) {
    if (entity === self) continue;
    if (entity.kind === 'trap' && attackOverlaps(trapArea(entity as SpikeTrap), { position, radius: 1 })) return false;
    if (entity.kind !== 'summon' && !getCombatHealth(entity)?.hp) continue;
    const spacing = entity.kind === 'player' ? minDistance : entity.radius + 1.4;
    if (Math.hypot(entity.position.x - position.x, entity.position.z - position.z) < spacing) return false;
  }
  return true;
}

function choosePoint(state: GameState, walls: readonly ObstacleEntity[], random: () => number, distance = 5) {
  const { halfWidth, halfDepth } = districtConfig;
  const candidates: GroundPoint[] = [];
  for (let x = 2 - halfWidth; x <= halfWidth - 2; x += 3) {
    for (let z = 2 - halfDepth; z <= halfDepth - 2; z += 3) {
      const point = { x, z };
      if (clearAt(state, point, walls, distance)) candidates.push(point);
    }
  }
  return candidates[Math.floor(random() * candidates.length)];
}

export function createReinforcements(state: GameState, layout: RoomLayout, enemies: GameEntity[], random: () => number) {
  const total = 10 + Math.floor(random() * 6);
  const opening = 3 + Math.floor(random() * 3);
  const slots = roster(total, random);
  // The layout's own spawn points back up the grid search on crowded maps.
  const fallback = [...layout.chargers, ...layout.shooters, ...layout.rift ?? []].map(spawn => spawn.position);
  const chargers: { id: string; position: GroundPoint }[] = slots.filter(slot => slot.kind === 'charger')
    .map(({ id }) => ({ id, position: fallback[0] ?? { x: 0, z: -8 } }));
  const pending = new Map<Summon, Omit<Slot, 'position'>>();
  let queued = 0;
  let cancelled = false;
  while (queued < opening) {
    const slot = slots[queued];
    const position = choosePoint(state, layout.obstacles, random, 8) ?? choosePoint(state, layout.obstacles, random) ??
      fallback[queued % fallback.length];
    enemies.push(spawnEnemy(state, slot, position, slot.delay));
    queued++;
  }
  return {
    chargers,
    info: (): WaveInfo => ({ total, opening, summoning: pending.size }),
    reserves: () => cancelled ? 0 : total - enemies.length,
    cancel() {
      cancelled = true;
      for (const marker of pending.keys()) state.entities.delete(marker.id);
      pending.clear();
    },
    step(kills: number) {
      if (cancelled) return;
      // Preserve excess kills when one hit defeats four or five enemies at once.
      const target = Math.min(total, opening + Math.floor(kills / waveSize) * waveSize);
      if (queued >= target && !pending.size) return;
      // Chargers retain their downed pose. Clear the bodies before the next group arrives.
      if (queued < target) {
        for (const enemy of enemies) {
          if (enemy.kind === 'charger' && !getCombatHealth(enemy)?.hp) state.entities.delete(enemy.id);
        }
      } else if (![...pending.keys()].some(marker => state.tick >= marker.readyAt)) return;
      const walls = getEnemyObstacles(state);
      while (queued < target) {
        const position = choosePoint(state, walls, random);
        if (!position) break;
        const slot = slots[queued++];
        const marker: Summon = { id: 'summon-' + slot.id, kind: 'summon', position, facing: 0,
          radius: 1, readyAt: state.tick + summonTicks };
        pending.set(marker, slot);
        state.entities.set(marker.id, marker);
      }
      for (const [marker, slot] of pending) {
        if (state.tick < marker.readyAt) continue;
        if (!clearAt(state, marker.position, walls, 2, marker)) {
          const position = choosePoint(state, walls, random);
          if (position) marker.position = position;
          marker.readyAt = state.tick + summonTicks;
          continue;
        }
        pending.delete(marker);
        state.entities.delete(marker.id);
        enemies.push(spawnEnemy(state, slot, marker.position, .55));
      }
    },
  };
}

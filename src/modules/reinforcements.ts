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

// Keep the original enemies at the front of the roster, including the main threat of each room.
function roster(layout: RoomLayout, total: number): Slot[] {
  const chargers: Slot[] = layout.chargers.map(s => ({ ...s, kind: 'charger', delay: s.startDelaySeconds ?? 0 }));
  const shooters: Slot[] = layout.shooters.map(s => ({ ...s, kind: 'shooter', delay: s.firstAimSeconds }));
  const rift: Slot[] = (layout.rift ?? []).map(s => ({ ...s, kind: s.species }));
  const base = [...chargers.slice(0, 1), ...shooters.slice(0, 1), ...rift, ...chargers.slice(1), ...shooters.slice(1)];
  return Array.from({ length: total }, (_, i) => {
    const slot = base[i % base.length];
    return i < base.length ? slot : { ...slot, id: 'reserve-' + i, delay: .8 };
  });
}

export function spawnEnemy(state: GameState, slot: Slot, position: GroundPoint, delay: number) {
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

function choosePoint(state: GameState, walls: readonly ObstacleEntity[], random: () => number) {
  const { halfWidth, halfDepth } = districtConfig;
  const candidates: GroundPoint[] = [];
  for (let x = 2 - halfWidth; x <= halfWidth - 2; x += 3) {
    for (let z = 2 - halfDepth; z <= halfDepth - 2; z += 3) {
      const point = { x, z };
      if (clearAt(state, point, walls, 5)) candidates.push(point);
    }
  }
  return candidates[Math.floor(random() * candidates.length)];
}

export function createReinforcements(state: GameState, layout: RoomLayout, enemies: GameEntity[], random: () => number) {
  const total = 10 + Math.floor(random() * 6);
  const opening = 3 + Math.floor(random() * 3);
  const slots = roster(layout, total);
  const chargers = slots.filter(slot => slot.kind === 'charger');
  const pending = new Map<Summon, Slot>();
  let queued = 0;
  let cancelled = false;
  const authored = layout.chargers.length + layout.shooters.length + (layout.rift?.length ?? 0);
  while (queued < opening) {
    const slot = slots[queued];
    const position = queued < authored ? slot.position : choosePoint(state, layout.obstacles, random);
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

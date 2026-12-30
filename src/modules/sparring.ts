import { getCombatHealth } from '../game/combat';
import { arenaConfig, simulationConfig } from '../game/config';
import type { GameContext, GameEntity, GameModule, GroundPoint } from '../game/contracts';
import { getEnemyObstacles } from '../game/obstacles';
import { createSummonView } from '../view/summon';
import { eggView } from '../view/brood';
import { createPracticeBossView } from '../view/practice-boss';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';
import { spawnPracticeBoss } from './practice-boss';
import { clearAt, spawnEnemy, summonTicks } from './reinforcements';
import type { Slot, Summon } from './reinforcements';
import { spawnTarget } from './targets';

const ticks = (seconds: number) => Math.round(seconds / simulationConfig.stepSeconds);
const respawnTicks = ticks(2);
export const refillTicks = ticks(1);

export const sparringSlots: readonly Slot[] = [
  { id: 'spar-charger', kind: 'charger', position: { x: 0, z: -8 }, delay: 1 },
  { id: 'spar-shooter', kind: 'shooter', position: { x: 10, z: -7 }, delay: 2.2 },
  { id: 'spar-shooter-left', kind: 'shooter', position: { x: -10, z: -7 }, delay: 3.2 },
];

export type PracticeKind = Slot['kind'] | 'varkha' | 'kharvex' | 'target';
type Bot = Omit<Slot, 'kind'> & { kind: Exclude<PracticeKind, 'target'> };
interface Place {
  slot: Bot;
  enemy: GameEntity;
  boss?: GameModule;
  downTick?: number;
  marker?: Summon;
}

// Leave space for the widest body and a margin between neighbouring spawn markers.
const sites: GroundPoint[] = [];
for (let z = -arenaConfig.halfDepth + 2; z <= arenaConfig.halfDepth - 2; z += 3.2) {
  for (let x = -arenaConfig.halfWidth + 2; x <= arenaConfig.halfWidth - 2; x += 3.2) {
    sites.push({ x, z });
  }
}
const botKinds = new Set(['charger', 'shooter', 'rift', 'target', 'boss', 'egg', 'summon', 'projectile']);

export function createSparring() {
  const places: Place[] = [];
  let arena: GameContext;
  let serial = 0;

  function spawn(slot: Bot, position: GroundPoint, delay: number): Place {
    const { kind, id } = slot;
    if (kind === 'varkha' || kind === 'kharvex') {
      const { entity, simulation } = spawnPracticeBoss(arena, kind, id, position);
      return { slot, enemy: entity, boss: simulation };
    }
    return { slot, enemy: spawnEnemy(arena.state, { ...slot, kind }, position, delay) };
  }

  function available(point: GroundPoint, distance: number, marker?: Summon) {
    const { state } = arena;
    // A downed dummy will reappear at its original location.
    for (const e of state.entities.values()) {
      if (e.kind === 'target' && Math.hypot(e.position.x - point.x, e.position.z - point.z) < 2) return false;
    }
    return clearAt(state, point, getEnemyObstacles(state), distance, marker);
  }

  function add(kind: PracticeKind, count = 1) {
    if (!Number.isSafeInteger(count) || count < 1) return 0;
    const { state } = arena;
    const player = getPlayer(state)!;
    // Prefer a visible spot in front of Keneji. Dummies can be placed closer for melee.
    const reach = kind === 'target' ? 3 : 6;
    const preferred = {
      x: player.position.x + reach * Math.sin(player.facing),
      z: player.position.z + reach * Math.cos(player.facing),
    };
    const distance = (p: GroundPoint) => Math.hypot(p.x - preferred.x, p.z - preferred.z);
    const candidates = [...sites].sort((a, b) => distance(a) - distance(b));
    let added = 0;
    for (const position of candidates) {
      if (!available(position, kind === 'target' ? 2 : 5)) continue;
      // Reserve a home for each returning bot, even after it walks off its spawn site.
      if (places.some(p => p.slot.position === position)) continue;
      const id = 'practice-' + kind + '-' + ++serial;
      if (kind === 'target') spawnTarget(state, id, position);
      else places.push(spawn({ id, kind, position, delay: 1 }, position, 1 + added * .08));
      if (++added === count) break;
    }
    return added;
  }

  function clear() {
    const { state } = arena;
    places.length = 0;
    for (const entity of state.entities.values()) {
      if (botKinds.has(entity.kind)) state.entities.delete(entity.id);
    }
    const player = getPlayer(state)!;
    delete player.wound;
    delete player.webbedUntilTick;
    delete player.stunnedUntilTick;
    delete player.slowUntil;
    player.staggerUntilTick = 0;
  }

  const module: ArenaModule = {
    views: { summon: createSummonView, boss: createPracticeBossView, egg: eggView },
    simulation: {
      reset(context) {
        arena = context;
        places.length = 0;
        serial = 0;
        getPlayer(context.state)!.minHp = 1;
        for (const slot of sparringSlots) places.push(spawn(slot, slot.position, slot.delay));
      },
      command(command, context) {
        for (const place of places) place.boss?.command?.(command, context);
      },
      event(event, context) {
        for (const place of places) place.boss?.event?.(event, context);
        // Slots keep the respawn timer independently of the scene. Hatchlings
        // have no slot, so their lifetime ends here too. Dummies revive in place.
        if (event.type === 'entity-defeated') {
          const enemy = context.state.entities.get(event.entityId);
          if (enemy && (enemy.kind === 'boss' || enemy.kind === 'charger')) {
            context.state.entities.delete(enemy.id);
          }
        }
      },
      step(dt, context) {
        const { state } = context;
        const { tick } = state;
        for (const place of places) place.boss?.step?.(dt, context);
        const player = getPlayer(state)!;
        const health = getCombatHealth(player)!;
        if (player.refillTick === undefined) {
          if (health.hp <= 1 && health.maxHp > 1) player.refillTick = tick + refillTicks;
        } else if (tick >= player.refillTick) {
          health.hp = health.maxHp;
          player.refillTick = undefined;
        }

        for (const [index, place] of places.entries()) {
          if (getCombatHealth(place.enemy)!.hp > 0) continue;
          place.boss = undefined;
          place.downTick ??= tick;
          const { slot, marker } = place;
          if (!marker && tick < place.downTick + respawnTicks - summonTicks) continue;
          if (marker && tick < marker.readyAt) continue;
          if (marker && available(marker.position, 2, marker)) {
            state.entities.delete(marker.id);
            places[index] = spawn(slot, marker.position, .55);
            continue;
          }
          state.entities.delete(place.enemy.id);
          const position = [slot.position, ...sites].find(point => available(point, 5, marker));
          if (marker) {
            if (position) marker.position = position;
            marker.readyAt = tick + summonTicks;
          } else if (position) {
            place.marker = { id: 'summon-' + slot.id, kind: 'summon', position, facing: 0, radius: 1,
              readyAt: tick + summonTicks };
            state.entities.set(place.marker.id, place.marker);
          }
        }
      },
    },
  };
  return { module, add, clear };
}

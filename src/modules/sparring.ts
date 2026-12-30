import { getCombatHealth } from '../game/combat';
import { simulationConfig } from '../game/config';
import type { GameEntity } from '../game/contracts';
import { getEnemyObstacles } from '../game/obstacles';
import { createSummonView } from '../view/summon';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';
import { clearAt, spawnEnemy, summonTicks } from './reinforcements';
import type { Slot, Summon } from './reinforcements';

const ticks = (seconds: number) => Math.round(seconds / simulationConfig.stepSeconds);
const respawnTicks = ticks(2);
export const refillTicks = ticks(1);

// One of each main warning shape. Delays spread the opening attacks apart.
export const sparringSlots: readonly Slot[] = [
  { id: 'spar-charger', kind: 'charger', position: { x: 0, z: -8 }, delay: 1 },
  { id: 'spar-shooter', kind: 'shooter', position: { x: 10, z: -7 }, delay: 2.2 },
  { id: 'spar-scythe', kind: 'scythe', position: { x: -10, z: -3 }, delay: .6 },
  { id: 'spar-miner', kind: 'miner', position: { x: -10, z: 7 }, delay: 3 },
  { id: 'spar-spore', kind: 'spore', position: { x: 10, z: 6 }, delay: 3.8 },
];
export const sparringCharger = sparringSlots[0];

interface Place {
  slot: Slot;
  enemy: GameEntity;
  downTick?: number;
  marker?: Summon;
}

/** Enemies that always come back, and a player who survives every hit. Mount after the damage receivers. */
export function createSparring(): ArenaModule {
  let places: Place[] = [];
  return {
    views: { summon: createSummonView },
    simulation: {
      reset({ state }) {
        const player = getPlayer(state)!;
        player.minHp = 1;
        places = sparringSlots.map(slot => ({ slot, enemy: spawnEnemy(state, slot, slot.position, slot.delay) }));
      },
      step(_dt, { state }) {
        const { tick } = state;
        const player = getPlayer(state)!;
        const health = getCombatHealth(player)!;
        if (player.refillTick === undefined) {
          if (health.hp <= 1 && health.maxHp > 1) player.refillTick = tick + refillTicks;
        } else if (tick >= player.refillTick) {
          health.hp = health.maxHp;
          player.refillTick = undefined;
        }

        for (const place of places) {
          if (getCombatHealth(place.enemy)!.hp > 0) continue;
          place.downTick ??= tick;
          const { slot, marker } = place;
          if (!marker && tick < place.downTick + respawnTicks - summonTicks) continue;
          if (marker && tick < marker.readyAt) continue;
          const walls = getEnemyObstacles(state);
          if (marker && clearAt(state, marker.position, walls, 2, marker)) {
            state.entities.delete(marker.id);
            place.enemy = spawnEnemy(state, slot, marker.position, .55);
            place.downTick = place.marker = undefined;
            continue;
          }
          // Downed chargers stay on the ground until their replacement is announced.
          state.entities.delete(place.enemy.id);
          const position = [slot, ...sparringSlots].map(s => s.position)
            .find(point => clearAt(state, point, walls, 5, marker));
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
}

import { resolveAttackHit } from '../game/combat';
import type { GameEntity, GameState, HitArea } from '../game/contracts';
import type { RunRoom } from '../game/run';
import { createTrapView } from '../view/traps';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';

export interface SpikeTrap extends GameEntity {
  kind: 'trap';
  style?: 'mine' | 'rail';
  offset: number;
  warning: number;
  active: boolean;
}

export function spawnCrossings(state: GameState, layout: 'sinkhole' | 'platform') {
  const rail = layout === 'platform';
  const positions = rail ? [{ x: -4, z: 0 }, { x: 4, z: 0 }] : [{ x: 0, z: -4.3 }, { x: 0, z: 2.2 }];
  positions.forEach((position, i) => {
    const trap: SpikeTrap = { id: layout + '-' + i, kind: 'trap', position, radius: rail ? .9 : 1.55,
      style: rail ? 'rail' : 'mine', facing: 0, offset: i * 120, warning: 0, active: false };
    state.entities.set(trap.id, trap);
  });
}

export function trapArea({ style, position, radius }: SpikeTrap): HitArea {
  const { x } = position;
  return style === 'rail'
    ? { shape: 'capsule', from: { x, z: -10 }, to: { x, z: 10 }, radius }
    : { shape: 'circle', center: position, radius };
}

export function spawnTraps(state: GameState, room: RunRoom) {
  const pads = [[-4, -3.8], [4, -4.6], [-2.5, 1.1], [4, 5.6]];
  const count = room === 6 ? 0 : 2 + Math.floor((room - 1) / 2);
  for (let i = 0; i < count; i++) {
    const [x, z] = pads[i];
    const trap: SpikeTrap = { id: 'spikes-' + i, kind: 'trap', position: { x, z }, radius: 1.55,
      facing: 0, offset: i * 48, warning: 0, active: false };
    state.entities.set(trap.id, trap);
  }
}

export function trapModule(remaining: () => number): ArenaModule {
  const hits = new Map<string, Set<string>>();
  return {
    views: { trap: createTrapView },
    simulation: {
      reset() { hits.clear(); },
      step(_dt, ctx) {
        const { state } = ctx;
        const player = getPlayer(state);
        if (!player) return;
        for (const entity of state.entities.values()) {
          if (entity.kind !== 'trap') continue;
          const trap = entity as SpikeTrap;
          const age = (state.tick + trap.offset) % 240;
          trap.warning = Math.min(1, Math.max(0, (age - 153) / 60));
          trap.active = age >= 213;
          if (!trap.active) {
            hits.delete(trap.id);
            continue;
          }
          if (remaining() === 0) continue;
          resolveAttackHit({ id: trap.id, sourceId: trap.id, damage: 12, impact: 'light',
            area: trapArea(trap) }, player, hits, ctx);
        }
      },
    },
  };
}

import { createBossSimulation } from '../game/boss';
import type { GameContext, GameEntity, GameModule, GroundPoint } from '../game/contracts';
import { createKharvexSimulation, spawnKharvex } from '../game/kharvex';
import { spawnCharger } from './charger';
import { getPlayer } from './player';

export function spawnPracticeBoss(context: GameContext, kind: 'varkha' | 'kharvex', id: string,
  position: GroundPoint): { entity: GameEntity; simulation: GameModule } {
  const { state } = context;
  if (kind === 'kharvex') {
    const boss = spawnKharvex(state, id, position);
    return { entity: boss, simulation: createKharvexSimulation(getPlayer, { boss, spawnTick: state.tick }) };
  }

  const broodPrefix = id + ':' + state.tick;
  const { spawn, simulation } = createBossSimulation(getPlayer, (state, position, index) => {
    spawnCharger(state, { id: broodPrefix + ':hatch-' + index, position }, getPlayer(state)?.position);
  }, { id, position });
  return { entity: spawn(state), simulation };
}

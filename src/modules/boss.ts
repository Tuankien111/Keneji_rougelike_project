import { createShooterSimulation, spawnShooter } from '../game/shooter';
import { eggSites } from '../game/boss';
import { createChargerModule, spawnCharger } from './charger';
import { createRiftModule, spawnRift } from './rift-enemy';
import { createShooterProjectileView, createShooterView } from '../view/shooter';
import { eggView, shieldedBoss } from '../view/brood';
import { createBossSimulation, getBoss } from '../game/boss';
import type { GameState } from '../game/contracts';
import { createBossTelegraphView } from '../view/boss-telegraphs';
import { createVenomView } from '../view/venom';
import { combatMotion } from '../view/impact';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';

export const broodSpawns = eggSites.map((position, index) => ({ id: 'hatch-' + index, position }));

// Standalone boss practice needs its own enemy receivers. The journey already has them.
export function bossPracticeEnemies(): ArenaModule[] {
  return [createChargerModule(broodSpawns, { spawnOnReset: false }), createRiftModule(), {
    simulation: createShooterSimulation(getPlayer),
    views: { shooter: createShooterView, projectile: createShooterProjectileView },
  }];
}

export function createBossEncounter(random = Math.random) {
  const { simulation, result } = createBossSimulation(getPlayer, (state, position, index) => {
    const id = broodSpawns[index].id;
    const kind = Math.floor(random() * 4);
    if (kind === 0) spawnCharger(state, { id, position }, getPlayer(state)?.position);
    else if (kind === 1) spawnShooter(state, id, position);
    else spawnRift(state, { id, species: kind === 2 ? 'reaper' : 'spore', position, delay: 0.35 });
  });
  const telegraphs = createBossTelegraphView();
  const venom = createVenomView();
  telegraphs.root.add(venom.root);
  const module: ArenaModule = {
    simulation,
    views: { boss: shieldedBoss, egg: eggView },
  };

  return {
    module, result, telegraphs: telegraphs.root,
    sync(state: GameState) {
      const boss = getBoss(state);
      const still = combatMotion?.matches ?? false;
      telegraphs.update(boss?.telegraphs ?? [], state.timeSeconds, boss?.pose.phase, still, !!state.frost);
      venom.root.visible = !!boss;
      if (boss) venom.update(boss, getPlayer(state), state.timeSeconds, still);
    },
  };
}

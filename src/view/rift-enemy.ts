import { Group, Mesh, MeshBasicMaterial, OctahedronGeometry, RingGeometry } from 'three';
import { getCombatHealth } from '../game/combat';
import type { GameEntity } from '../game/contracts';
import type { RiftEnemy } from '../modules/rift-enemy';
import { disposeMeshes, pivot } from './chitin';
import { enemyHealth } from './enemy-health';
import type { EntityView } from './entities';
import { combatMotion, electricStatusColor } from './impact';
import { insectEffects } from './insect-effects';
import { insectModel } from './insect-model';

export function createRiftView(entity: Readonly<GameEntity>): EntityView {
  const enemy = entity as RiftEnemy;
  const root = new Group();
  const model = insectModel(root, enemy.species);
  const ground = pivot(root, 'Ground');
  const updateEffects = insectEffects(ground, enemy);
  const electric = new Mesh(new RingGeometry(enemy.radius + .09, enemy.radius + .16, 36),
    new MeshBasicMaterial({ color: electricStatusColor }));
  electric.position.y = .05;
  electric.rotation.x = -Math.PI / 2;
  const guard = enemy.species === 'shield' ? new Mesh(
    new RingGeometry(1.01, 1.08, 24, 1, -5 * Math.PI / 6, 2 * Math.PI / 3),
    new MeshBasicMaterial({ color: 0x76beff }),
  ) : undefined;
  if (guard) {
    guard.rotation.x = -Math.PI / 2;
    guard.position.y = .065;
    root.add(guard);
  }
  const elite = enemy.species === 'warden';
  const top = elite ? 2.6 : enemy.species === 'reaper' ? 1.35 : 1.95;
  const stun = new Mesh(new OctahedronGeometry(.14), new MeshBasicMaterial({ color: 0xffe57b }));
  stun.position.y = top + .19;
  ground.add(electric, stun);
  const bar = enemyHealth(root, enemy.species, top * .5, elite ? 2.43 : 1.53, elite ? 2.43 : 1.36);
  const health = getCombatHealth(enemy)!;
  return {
    root,
    update(_, state) {
      const now = state.timeSeconds;
      const still = combatMotion?.matches ?? false;
      ground.rotation.y = -enemy.facing;
      bar.update(health.hp / health.maxHp);
      stun.visible = enemy.phase === 'stunned';
      electric.visible = (enemy.electrifiedUntil ?? 0) > now;
      const { progress, action } = updateEffects(now, still);
      if (guard) guard.visible = enemy.guarding;
      model.update({
        time: now, walk: enemy.phase === 'approach' && now >= enemy.until, still,
        flash: now < enemy.flashUntil, windup: progress, action,
        slash: enemy.strike?.slash, lastSlash: enemy.blast?.slash, guard: enemy.guarding, exposed: enemy.phase === 'recovery',
        blocked: now < (enemy.blockUntil ?? 0),
      });
    },
    dispose() {
      bar.dispose();
      disposeMeshes(root);
    },
  };
}

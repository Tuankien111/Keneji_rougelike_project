import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial } from 'three';
import type { BossEntity } from '../game/boss';
import { getCombatHealth } from '../game/combat';
import type { GameEntity } from '../game/contracts';
import { getPlayer } from '../modules/player';
import { createBossTelegraphView } from './boss-telegraphs';
import { shieldedBoss } from './brood';
import type { EntityView } from './entities';
import { combatMotion } from './impact';
import { createKharvexView } from './kharvex';
import { createVenomView } from './venom';

export function createPracticeBossView(entity: Readonly<GameEntity>): EntityView {
  const varkha = 'pose' in entity;
  const body = varkha ? shieldedBoss() : createKharvexView();
  const root = body.root;
  const effects = new Group();
  const zones = varkha ? createBossTelegraphView() : undefined;
  const venom = varkha ? createVenomView() : undefined;
  if (zones && venom) effects.add(zones.root, venom.root);

  // In practice the bosses can share the arena, so each gets its own floating HP bar.
  const track = new Mesh(new BoxGeometry(2.6, .16, .16), new MeshBasicMaterial({ color: 0x281729 }));
  const bar = new Mesh(new BoxGeometry(2.54, .17, .17), new MeshBasicMaterial({ color: 0xff7384 }));
  track.add(bar);
  // The bar and floor effects use world coordinates. Keep the model's transform
  // intact for its animation and the entity-level electric effect.
  const world = new Group();
  world.matrixAutoUpdate = false;
  world.add(track, effects);
  root.add(world);
  return {
    root,
    update(enemy, state) {
      body.update?.(enemy, state);
      root.updateMatrix();
      world.matrix.copy(root.matrix).invert();
      world.matrixWorldNeedsUpdate = true;
      const health = getCombatHealth(enemy)!;
      track.position.set(enemy.position.x, varkha ? 3.7 : 3.25, enemy.position.z);
      track.visible = health.hp > 0;
      bar.scale.x = health.hp / health.maxHp;
      bar.position.x = (bar.scale.x - 1) * 1.27;
      if (zones && venom) {
        const b = enemy as BossEntity;
        const still = combatMotion?.matches ?? false;
        zones.update(b.telegraphs, state.timeSeconds, b.pose.phase, still, !!state.frost);
        venom.update(b, getPlayer(state), state.timeSeconds, still);
      }
    },
    dispose() {
      root.remove(world);
      body.dispose?.();
      for (const mesh of [track, bar]) { mesh.geometry.dispose(); mesh.material.dispose(); }
      effects.traverse(node => {
        if (node instanceof InstancedMesh) node.dispose();
        if (!(node instanceof Mesh)) return;
        node.geometry.dispose();
        node.material.dispose();
      });
    },
  };
}

import { Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { GameEntity } from '../game/contracts';
import { summonTicks, type Summon } from '../modules/reinforcements';
import type { EntityView } from './entities';
import { combatMotion } from './impact';

// Broken violet rings distinguish arrivals from solid red damage warnings.
export function createSummonView(entity: Readonly<GameEntity>): EntityView {
  const marker = entity as Summon;
  const root = new Group();
  const ink = new MeshBasicMaterial({ color: 0xad81ff, transparent: true, depthWrite: false });
  const light = new MeshBasicMaterial({ color: 0xf5e2ff });
  const arc = new RingGeometry(.9, 1, 14, 1, 0, Math.PI * .55);
  const core = new RingGeometry(.82, .9, 6);
  const pulse = new Mesh(core, light);
  pulse.rotation.x = -Math.PI / 2;
  pulse.position.y = .09;
  root.add(pulse);
  for (let i = 0; i < 3; i++) {
    const part = new Mesh(arc, ink);
    part.rotation.set(-Math.PI / 2, 0, i * Math.PI * 2 / 3);
    part.position.y = .08;
    root.add(part);
  }
  return {
    root,
    update(_, state) {
      const progress = 1 - (marker.readyAt - state.tick) / summonTicks;
      ink.opacity = .54 + .46 * progress;
      pulse.scale.setScalar(1 - progress * .82);
      if (!combatMotion?.matches) root.rotation.y = progress * Math.PI;
    },
    dispose() {
      arc.dispose(); core.dispose(); light.dispose(); ink.dispose();
    },
  };
}

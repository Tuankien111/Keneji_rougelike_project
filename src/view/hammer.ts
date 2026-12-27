import { DoubleSide, CircleGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { GameEntity } from '../game/contracts';
import type { ElectricFieldEntity, HammerEntity } from '../game/hammer';
import type { EntityView } from './entities';
import { combatMotion } from './impact';
import { lightning, thunderGold } from './lightning';
import { strokeBuilder } from './element-stroke';
import { createMjolnir } from './keneji';

export function createHammerView(entity: Readonly<GameEntity>): EntityView {
  const hammer = entity as Readonly<HammerEntity>;
  const root = new Group();
  const model = createMjolnir();
  const shape = strokeBuilder('storm');
  for (const side of [-1, 1]) {
    shape.add(14, .93, (t, edge) => {
      const width = Math.sin(Math.PI*t);
      return [side * (.16 + width*.24 + width*edge*.165), 1.12 - t*.28, -t*(side>0 ? 3.1 : 2.25)];
    });
  }
  const trail = new Mesh(shape.finish(), new MeshBasicMaterial({
    vertexColors: true, side: DoubleSide, transparent: true, depthWrite: false,
  }));
  trail.name = 'Mijonia trail';
  root.add(model.root, trail);

  return {
    root,
    update(_entity, { timeSeconds }) {
      const grounded = hammer.phase === 'grounded';
      const elapsed = timeSeconds - hammer.phaseStartedAt;
      trail.visible = !grounded && !combatMotion?.matches;
      trail.scale.z = Math.min(1, elapsed*9);
      model.root.position.y = grounded ? 0.29 : 1.12;
      model.root.rotation.x = grounded ? -Math.PI / 2 : -Math.PI / 2 + elapsed * 16;
    },
    dispose() {
      trail.geometry.dispose();
      trail.material.dispose();
      model.dispose();
    },
  };
}

export function createElectricFieldView(entity: Readonly<GameEntity>): EntityView {
  const field = entity as Readonly<ElectricFieldEntity>;
  const root = new Group();
  const charge = lightning(root, 'electric-perimeter');
  const fill = new CircleGeometry(field.radius, 64);
  const rim = new RingGeometry(field.radius - 0.08, field.radius, 64);
  const pulse = new RingGeometry(field.radius - 0.08, field.radius, 64);
  const fillInk = new MeshBasicMaterial({ color: 0xffb600, transparent: true, depthWrite: false });
  const rimInk = new MeshBasicMaterial({ color: thunderGold, transparent: true, depthWrite: false });
  const pulseInk = new MeshBasicMaterial({ color: 0xffef77, transparent: true, depthWrite: false });

  const ripple = new Mesh(pulse, pulseInk);
  const layers = [new Mesh(fill, fillInk), new Mesh(rim, rimInk), ripple];
  for (const [index, mesh] of layers.entries()) {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.014 + index * 0.003;
    root.add(mesh);
  }

  return {
    root,
    update(_entity, { timeSeconds }) {
      const elapsed = timeSeconds - field.createdAt;
      const fade = Math.min(1, (field.expiresAt - timeSeconds) / 0.45);
      const still = combatMotion?.matches ?? false;
      const phase = still ? 0.62 : elapsed * 2 % 1;
      charge.field(still ? 0 : elapsed, field.radius, fade);
      fillInk.opacity = 0.17 * fade;
      rimInk.opacity = 0.33 * fade;
      pulseInk.opacity = 0.32 * (1 - phase) * fade;
      ripple.scale.set(0.2 + phase * 0.8, 0.2 + phase * 0.8, 1);
    },
    dispose() {
      charge.dispose();
      for (const geometry of [fill, rim, pulse]) geometry.dispose();
      for (const material of [fillInk, rimInk, pulseInk]) material.dispose();
    },
  };
}

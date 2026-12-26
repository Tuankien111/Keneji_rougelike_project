import { BoxGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, RingGeometry, SphereGeometry, TorusGeometry } from 'three';
import { getCombatHealth } from '../game/combat';
import type { BossEntity } from '../game/boss';
import type { EntityView } from './entities';
import { createVarkhaView } from './varkha';

export function shieldedBoss(): EntityView {
  const view = createVarkhaView();
  const shield = new Group();
  const shell = new Mesh(new IcosahedronGeometry(2.16, 2),
    new MeshBasicMaterial({ color: 0x69eeff, transparent: true, opacity: 0.22, depthWrite: false }));
  const cage = new Mesh(new IcosahedronGeometry(2.18, 1),
    new MeshBasicMaterial({ color: 0x92f3ff, wireframe: true, transparent: true, opacity: 0.55 }));
  const band = new Mesh(new TorusGeometry(2.14, 0.04, 6, 48), new MeshBasicMaterial({ color: 0xc2ffff }));
  band.rotation.x = Math.PI / 2;
  shield.add(shell, cage, band);
  shield.position.y = 1.05;
  view.root.add(shield);
  return {
    root: view.root,
    update(enemy, state) {
      view.update?.(enemy, state);
      shield.visible = (enemy as BossEntity).pose.stage === 'breaking';
      if (shield.visible) {
        shield.rotation.y = state.timeSeconds * 0.62;
        shield.scale.setScalar(1 + Math.sin(state.timeSeconds * 6) * 0.025);
        band.position.y = 0.6 * Math.sin(state.timeSeconds * 3);
      }
    },
    dispose() {
      for (const mesh of [shell, cage, band]) { mesh.geometry.dispose(); mesh.material.dispose(); }
      view.dispose?.();
    },
  };
}

export function eggView(): EntityView {
  const root = new Group();
  const egg = new Mesh(new SphereGeometry(0.67, 14, 12),
    new MeshStandardMaterial({ color: 0x672653, emissive: 0xef3a88, emissiveIntensity: 0.3, flatShading: true }));
  egg.position.y = 0.82;
  egg.scale.y = 1.35;
  const rim = new Mesh(new RingGeometry(0.8, 0.88, 32), new MeshBasicMaterial({ color: 0xffbb56, side: DoubleSide }));
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.05;
  const crack = new Mesh(new IcosahedronGeometry(0.72, 1),
    new MeshBasicMaterial({ color: 0xffbc84, wireframe: true }));
  egg.add(crack);
  const track = new Mesh(new BoxGeometry(1.5, 0.12, 0.12), new MeshBasicMaterial({ color: 0x1f111d }));
  track.position.y = 2.05;
  const hp = new Mesh(new BoxGeometry(1.5, 0.135, 0.135), new MeshBasicMaterial({ color: 0xff8598 }));
  track.add(hp);
  root.add(egg, track, rim);
  return {
    root,
    update(entity, state) {
      const health = getCombatHealth(entity)!;
      hp.scale.x = health.hp / health.maxHp;
      hp.position.x = (hp.scale.x - 1) * 0.75;
      egg.material.emissiveIntensity = 0.4 + 0.3 * Math.sin(state.timeSeconds * 9);
      egg.rotation.z = 0.06 * Math.sin(state.timeSeconds * 12);
    },
    dispose() {
      for (const mesh of [egg, rim, crack, track, hp]) { mesh.geometry.dispose(); mesh.material.dispose(); }
    },
  };
}

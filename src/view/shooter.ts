import { BoxGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import { disposeMeshes, facets, pivot } from './chitin';
import { insectModel } from './insect-model';
import { enemyHealth } from './enemy-health';
import { getCombatHealth } from '../game/combat';
import { shooterMuzzleHeight } from '../game/shooter';
import type { Shooter, ShooterProjectile } from '../game/shooter';
import type { EntityView } from './entities';
import { combatMotion, electricStatusColor, showsDirectHit } from './impact';

export function createShooterView(): EntityView {
  const root = new Group();
  const model = insectModel(root, 'shooter');
  const box = new BoxGeometry(1, 1, 1);
  const lineMaterial = new MeshBasicMaterial({ color: 0xffb343, transparent: true, opacity: 0.8, depthWrite: false });
  const halo = new MeshBasicMaterial({ color: 0xff6026, transparent: true, opacity: 0.33, depthWrite: false });
  const electricInk = new MeshBasicMaterial({ color: electricStatusColor, transparent: true, opacity: 0.74, depthWrite: false });
  const stunInk = new MeshBasicMaterial({ color: 0xffe57b });
  const ring = new RingGeometry(0.75, 0.84, 8);
  const electric = new Mesh(ring, electricInk);
  electric.position.y = 0.049;
  electric.rotation.x = -Math.PI / 2;
  const stars = new Group();
  stars.position.y = 1.25;
  for (let index = 0; index < 3; index += 1) {
    const angle = index * Math.PI * 2 / 3;
    const star = new Mesh(box, stunInk);
    star.position.set(Math.cos(angle) * 0.47, 0, Math.sin(angle) * 0.47);
    star.rotation.z = Math.PI / 4;
    star.scale.setScalar(0.13);
    stars.add(star);
  }
  root.add(electric, stars);

  const bar = enemyHealth(root, 'Shooter', .95, 1.54);

  const warning = new Group();
  const brightLane = new Mesh(box, halo);
  brightLane.renderOrder = 1;
  warning.add(brightLane);
  const dashes = Array.from({ length: 32 }, () => {
    const dash = new Mesh(box, lineMaterial);
    dash.renderOrder = 2;
    warning.add(dash);
    return dash;
  });
  root.add(warning);

  return {
    root,
    update(entity, { timeSeconds: now }) {
      const shooter = entity as Readonly<Shooter>;
      const health = getCombatHealth(shooter);
      const fraction = health && health.maxHp > 0 ? Math.min(1, health.hp / health.maxHp) : 0;
      bar.update(fraction);
      const aiming = shooter.phase === 'aiming';
      const locked = shooter.phase === 'locked' || shooter.phase === 'volley';
      const charge = aiming ? (now - shooter.aimStartedAt) / (shooter.phaseEndsAt - shooter.aimStartedAt) : Number(locked);
      const recoil = Math.max(0, 1 - (now - shooter.lastShotAt) / 0.14);
      const stunned = now < shooter.stunUntil;
      const hit = now < shooter.flashUntil && showsDirectHit(shooter);
      const still = combatMotion?.matches ?? false;
      electric.visible = (shooter.electrifiedUntil ?? 0) > now;
      stars.visible = stunned;
      stars.rotation.y = still ? 0 : now * 6;

      model.update({
        time: now, walk: shooter.phase === 'ready' && !stunned, still, flash: hit,
        windup: charge, action: recoil, shots: shooter.shotsFired
      });
      model.body.position.z = still ? 0 : -.14 * recoil;
      model.body.rotation.x = still ? 0 : .12 * recoil + (stunned && !still ? .16 * Math.sin(now * 32) : 0);
      warning.visible = aiming || locked;
      if (!warning.visible) return;
      const start = 0.78;
      const length = Math.max(0, shooter.aimLength - start);
      brightLane.visible = locked && length > 0;
      brightLane.position.set(0, 0.031, start + length / 2);
      brightLane.scale.set(0.25, 0.005, length);
      lineMaterial.color.setHex(locked ? 0xff7043 : 0xffc66b);
      lineMaterial.opacity = locked ? 0.96 : 0.38 + 0.48 * charge;
      for (const [index, dash] of dashes.entries()) {
        const along = start + index * 0.69;
        const visibleLength = Math.min(locked ? 0.59 : 0.34, shooter.aimLength - along);
        dash.visible = visibleLength > 0;
        if (!dash.visible) continue;
        dash.scale.set(locked ? 0.079 : 0.045, 0.008, visibleLength);
        dash.position.set(0, 0.047, along + visibleLength / 2);
      }
    },
    dispose() {
      bar.dispose();
      disposeMeshes(root);
    },
  };
}

export function createShooterProjectileView(): EntityView {
  const root = new Group();
  const dart = pivot(root, 'Amber dart', 0, shooterMuzzleHeight);
  const head = facets();
  head.rod(0xffaf14, [0, 0, -.42], [0, 0, 0], 0, .22, 4);
  head.rod(0xffdc44, [0, 0, 0], [0, 0, .48], .22, 0, 4);
  head.rod(0xfff8c5, [0, .22, 0], [0, 0, .48], .047);
  head.rod(0xfff8c5, [0, .22, 0], [0, 0, -.42], .047);
  const ink = new MeshBasicMaterial({ vertexColors: true });
  head.mount(dart, ink, false);
  const trail = facets();
  trail.rod(0xff8f15, [0, 0, -.17], [0, 0, -1], .12);
  trail.rod(0xfff2a3, [0, .108, -.17], [0, .01, -1], .038);
  const tail = trail.mount(dart, ink, false);
  return {
    root,
    update(entity) {
      tail.scale.z = Math.min(1.68, (entity as ShooterProjectile).distanceTravelled);
      tail.visible = tail.scale.z > .42;
    },
    dispose() { disposeMeshes(root); },
  };
}

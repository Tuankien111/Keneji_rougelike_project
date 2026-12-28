import {
  BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OctahedronGeometry, RingGeometry, SphereGeometry,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { enemyHealth } from './enemy-health';
import { getCombatHealth } from '../game/combat';
import type { GameEntity } from '../game/contracts';
import { wardenRing } from '../game/config';
import type { RiftEnemy } from '../modules/rift-enemy';
import type { EntityView } from './entities';
import { combatMotion } from './impact';

export function createRiftView(entity: Readonly<GameEntity>): EntityView {
  const enemy = entity as RiftEnemy;
  const root = new Group();
  const body = new Group();
  const ground = new Group();
  root.add(body, ground);
  const elite = enemy.species === 'warden';
  const spore = enemy.species === 'spore';
  const shield = enemy.species === 'shield';
  const miner = enemy.species === 'miner';
  const scythe = enemy.species === 'scythe';
  if (scythe) body.scale.setScalar(1.21);
  const color = scythe ? 0x285954 : shield ? 0x41768d : miner ? 0xcb601b : elite ? 0x196686 : spore ? 0x7536ac : 0xb83231;
  const plates = new MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.3 });
  const joints = new MeshStandardMaterial({ color: 0x302739 });
  const glow = new MeshBasicMaterial({ color: shield ? 0x65efff : spore ? 0xabff94 : 0xffdb7d });
  const shell = new SphereGeometry(1, 8, 5);
  const spur = new ConeGeometry(1, 1, 5);

  function part(parent: Group | Mesh, geometry: BufferGeometry, material: Material,
    x: number, y: number, z: number, width = 1, height = 1, depth = 1) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    mesh.castShadow = parent === body;
    parent.add(mesh);
    return mesh;
  }

  part(body, shell, joints, 0, 0.42, 0, 0.34, 0.25, 0.65);
  part(body, shell, plates, 0, 0.57, -0.12, 0.4, 0.25, 0.52);
  part(body, shell, glow, 0, 0.55, 0.48, 0.23, 0.08, 0.12);
  const reaper = enemy.species === 'reaper';
  const petals: { slab: Group; side: number }[] = [];
  const pods: Mesh[] = [];
  const crest: Mesh[] = [];
  const guard = shield ? new Group() : null;
  const steel = shield ? new MeshStandardMaterial({ color: 0xb3d3e0, metalness: 0.55, roughness: 0.28 }) : null;
  if (guard && steel) {
    body.add(guard);
    const panel = new BoxGeometry(1, 1, 1);
    part(body, shell, plates, 0, 0.77, -0.13, 0.57, 0.48, 0.56);
    for (const side of [-1, 0, 1]) {
      const slab = new Group();
      slab.position.set(side * 0.49, 0, -Math.abs(side) * 0.18);
      slab.rotation.y = side * 0.72;
      guard.add(slab);
      if (side) {
        petals.push({ slab, side });
        part(body, shell, steel, side * .4, .85, -.21, .23, .23, .59);
      }
      part(slab, panel, steel, 0, 0, 0, 0.56, side ? 0.96 : 1.28, 0.18);
      part(slab, panel, plates, 0, 0, 0.095, 0.46, side ? 0.85 : 1.14, 0.06);
      part(slab, panel, glow, 0, 0.34, 0.14, 0.52, 0.08, 0.04);
    }
    part(guard, new OctahedronGeometry(0.21), glow, 0, 0, 0.15, 1, 1.4, 0.7);
    const arc = new RingGeometry(1.01, 1.07, 24, 1, -5 * Math.PI / 6, 2 * Math.PI / 3);
    part(body, arc, glow, 0, 0.06, 0).rotation.x = -Math.PI / 2;
  }
  const mine = miner ? new Group() : null;
  if (mine) {
    ground.add(mine);
    for (const s of [-1, 1]) {
      const pod = part(body, shell, plates, s * .56, .74, -.32, .36, .4, .38);
      part(pod, shell, glow, 0, .78, 0, .63, .28, .63);
      pods.push(pod);
    }
    const barrel = new CylinderGeometry(1, 1, 1, 8);
    const mortar = new Group();
    mortar.position.set(0, 0.96, -0.05);
    mortar.rotation.x = 0.5;
    body.add(mortar);
    part(mortar, barrel, plates, 0, 0, 0, 0.42, 0.8, 0.42);
    part(mortar, barrel, joints, 0, 0.4, 0, 0.47, 0.18, 0.47);
    part(mortar, barrel, glow, 0, 0.5, 0, 0.31, 0.03, 0.31);
    part(mortar, barrel, joints, 0, 0.52, 0, 0.24, 0.03, 0.24);
    part(mine, barrel, joints, 0, 0, 0, 0.37, 0.23, 0.37);
    part(mine, barrel, plates, 0, 0.12, 0, 0.29, 0.1, 0.29);
    part(mine, shell, glow, 0, 0.19, 0, 0.16, 0.16, 0.16);
  }
  const cap = spore ? new Group() : null;
  if (cap) {
    body.add(cap);
    part(cap, shell, joints, 0, .98, 0, 1.01, .24, 1.01);
    part(cap, shell, plates, 0, 1.14, 0, 1.08, .41, 1.08);
    part(body, shell, plates, 0, 0.82, 0, 0.73, 0.74, 0.73);
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      part(cap, shell, glow, Math.sin(angle) * .71, 1.42, Math.cos(angle) * .71, 0.18, 0.2, 0.18);
    }
    part(body, spur, glow, 0, 1.54, 0, 0.3, 0.58, 0.3);
  }
  if (elite) {
    body.scale.setScalar(1.85);
    for (let i = 0; i < 3; i++) {
      const radius = .26 + i * .16;
      const halo = part(body, new RingGeometry(radius - .058, radius, 12), glow, 0, 1.22 - i * .07, -.08);
      halo.rotation.x = -Math.PI / 2;
      crest.push(halo);
    }
    for (const side of [-1, 1]) {
      const shield = part(body, shell, plates, side * 0.44, 0.69, 0.13, 0.32, 0.47, 0.59);
      shield.rotation.z = side * 0.4;
      part(body, spur, glow, side * 0.52, 1.18, 0.18, 0.17, 0.66, 0.21).rotation.z = -side * 0.39;
    }
    for (let crest = -1; crest <= 1; crest++) {
      part(body, spur, glow, crest * 0.2, 0.98, -0.26, 0.09, 0.42, 0.12).rotation.x = -0.63;
    }
  }
  const legs: { hip: Group; side: number; offset: number }[] = [];
  const claws: Mesh[] = [];
  for (const side of [-1, 1]) {
    for (const z of [-0.35, 0, 0.35]) {
      const hip = new Group();
      hip.name = 'Khớp chân';
      hip.position.set(side * 0.24, 0.37, z);
      body.add(hip);
      const upper = part(hip, shell, plates, side * 0.17, 0.058, 0, 0.23, 0.1, 0.11);
      upper.rotation.z = side * 0.37;
      const shin = part(hip, spur, joints, side * 0.43, -0.12, 0, 0.093, 0.55, 0.096);
      shin.rotation.z = side * 3.54;
      if (reaper) {
        hip.scale.set(1.53, 1.3, 1.4);
        hip.position.y += .12;
      }
      legs.push({ hip, side, offset: (z === 0 ? Math.PI : 0) + (side > 0 ? Math.PI : 0) });
    }
    if (spore || shield || miner) continue;
    const claw = part(body, spur, glow, side * 0.47, 0.45, 0.54, 0.12, 0.94, 0.18);
    claw.rotation.set(1.14, 0, side * 0.36);
    if (scythe) {
      claw.scale.set(.2, side === 1 ? 1.65 : 1.35, .23);
      claw.position.y = .72;
      part(claw, spur, glow, -side * .39, .32, .18, .52, .46, .42).rotation.z = side * .95;
    }
    claws.push(claw);
  }

  const warning = new Group();
  ground.add(warning);
  const ink = new MeshBasicMaterial({ color: miner ? 0xff2020 : spore ? 0xbb43ff : 0xff8835, transparent: true, opacity: 0.25, depthWrite: false, side: DoubleSide });
  const line = new MeshBasicMaterial({ color: miner ? 0xff5941 : spore ? 0xfabaff : 0xffcd67, side: DoubleSide });
  const ring = new RingGeometry(0.94, 1, 48);
  const disk = part(warning, new CircleGeometry(1, 48), ink, 0, 0.038, 0);
  disk.rotation.x = -Math.PI / 2;
  const band = new Group();
  warning.add(band);
  if (elite) {
    const inner = wardenRing.inner / wardenRing.outer;
    part(band, new RingGeometry(inner, 1, 48), ink, 0, 0.038, 0).rotation.x = -Math.PI / 2;
    part(band, new RingGeometry(inner, inner + 0.025, 48), line, 0, 0.05, 0).rotation.x = -Math.PI / 2;
  }
  part(warning, ring, line, 0, 0.05, 0).rotation.x = -Math.PI / 2;
  const countdown = part(warning, ring, line, 0, 0.055, 0);
  countdown.rotation.x = -Math.PI / 2;
  const sparks = mine ? Array.from({ length: 7 }, (_, index) => {
    const spark = part(warning, spur, line, 0, 0, 0);
    spark.rotation.set(.97, index * Math.PI * 2 / 7, 0, 'YXZ');
    return spark;
  }) : [];
  const electric = part(ground, ring, new MeshBasicMaterial({ color: 0x72dae4 }), 0, 0.05, 0);
  electric.rotation.x = -Math.PI / 2;
  electric.scale.setScalar(enemy.radius + 0.15);
  const top = elite ? 3 : spore ? 2 : miner || shield ? 1.75 : 1.2;
  const stun = part(ground, new OctahedronGeometry(0.14), glow, 0, top + 0.28, 0);
  const bar = enemyHealth(root, enemy.species, top * .5, elite ? 2.03 : spore || scythe ? 1.49 : 1.18,
    elite ? 2.43 : 1.36);
  const health = getCombatHealth(enemy)!;

  return {
    root,
    update(_, state) {
      const now = state.timeSeconds;
      const { strike, position } = enemy;
      ground.rotation.y = -enemy.facing;
      const fraction = health.hp / health.maxHp;
      bar.update(fraction);
      plates.emissive.setHex(now < enemy.flashUntil ? 0xffb875 : 0);
      electric.visible = (enemy.electrifiedUntil ?? 0) > now;
      stun.visible = enemy.phase === 'stunned';
      const walking = !combatMotion?.matches && enemy.phase === 'approach' && now >= enemy.until;
      const cadence = now * (elite ? 8 : spore ? 6 : 16);
      body.position.y = walking ? Math.sin(cadence * 2) * 0.022 : 0;
      for (const { hip, side, offset } of legs) {
        const step = cadence + offset;
        hip.rotation.y = side * (strike ? 0.18 : walking ? Math.sin(step) * 0.45 : 0);
        hip.rotation.z = walking ? side * Math.max(0, Math.cos(step)) * 0.32 : 0;
      }
      if (elite) body.rotation.x = strike ? -0.18 : enemy.phase === 'recovery' ? 0.24 : 0;
      for (const [index, claw] of claws.entries()) {
        const lifted = strike && (!scythe || strike.slash === index + 1);
        claw.rotation.x = lifted ? .42 : 1.14;
        if (scythe) claw.rotation.y = (index ? 1 : -1) * (lifted ? .83 : -.28);
      }
      if (elite) {
        const exposed = enemy.phase === 'recovery';
        glow.color.setHex(exposed ? 0x6affff : strike?.armored ? 0xff5148 : 0xffdb7d);
        plates.color.setHex(exposed ? 0x16bec4 : 0x196686);
        line.color.setHex(strike?.armored ? 0xff352e : 0xffcd67);
        ink.color.setHex(strike?.armored ? 0xff2420 : 0xff8835);
      }
      const progress = strike ? 1 - Math.min(1, Math.max(0, enemy.until - now) / strike.windup) : 0;
      if (cap) cap.scale.set(1 + progress * .36, 1 + progress * .16, 1 + progress * .36);
      if (reaper) body.scale.y = strike ? .79 - progress * .25 : 1;
      for (const { slab, side } of petals) {
        slab.rotation.y = side * (enemy.guarding ? .73 : .2);
        slab.position.x = side * (enemy.guarding ? .49 : .72);
      }
      pods.forEach((pod, i) => {
        const launch = strike ? Math.sin(Math.min(1, progress * 3) * Math.PI) : 0;
        pod.position.x = (i ? 1 : -1) * (.56 + launch * .34);
        pod.position.y = .74 + launch * .43;
      });
      crest.forEach((halo, i) => {
        const spread = Math.max(0, Math.min(1, progress * 3 - i));
        halo.scale.setScalar(1 + spread * .58);
        halo.position.y = 1.22 - i * .07 + spread * .22;
      });
      if (guard && steel) {
        steel.emissive.setHex(now < (enemy.blockUntil ?? 0) ? 0x61ebff : 0);
        guard.rotation.x = enemy.guarding ? 0 : 1.35;
        guard.position.set(0, enemy.guarding ? 0.76 : 0.22, strike ? 0.53 : 0.71);
        glow.color.setHex(enemy.guarding ? 0x65efff : 0x424b59);
      }
      warning.visible = !!strike;
      if (mine) {
        mine.visible = !!strike;
        for (const spark of sparks) spark.visible = false;
        const blast = enemy.blast;
        if (blast && now - blast.start < 0.24) {
          const t = (now - blast.start) / 0.24;
          for (const spark of sparks) {
            spark.visible = !combatMotion?.matches;
            const yaw = spark.rotation.y;
            spark.position.set(Math.sin(yaw)*t*.84, .06 + .3*Math.sin(t*Math.PI), Math.cos(yaw)*t*.84);
            spark.scale.set(.047, .49, .047).multiplyScalar(1 - t);
          }
          warning.visible = true;
          warning.position.set(blast.center.x - position.x, 0, blast.center.z - position.z);
          warning.scale.setScalar(blast.radius);
          countdown.scale.setScalar(t);
          ink.color.setHex(0xffcb49);
          ink.opacity = 0.8 * (1 - t);
        }
      }
      if (strike) {
        warning.position.set(strike.center.x - position.x, 0, strike.center.z - position.z);
        warning.scale.setScalar(strike.radius);
        disk.visible = !strike.innerRadius;
        band.visible = !!strike.innerRadius;
        const inner = (strike.innerRadius ?? 0) / strike.radius;
        const remaining = Math.max(0, (enemy.until - now) / strike.windup);
        countdown.scale.setScalar(inner + (1 - inner) * remaining);
        if (mine) {
          const t = Math.min(1, (1 - remaining) * 3);
          mine.position.set(warning.position.x * t, 0.18 + (1 - t) * (1.22 + 8 * t), warning.position.z * t);
          ink.color.setHex(0xff2020);
          ink.opacity = 0.21 + (1 - remaining) * 0.24;
          glow.color.setHex(remaining < 0.25 ? 0xff3820 : 0xffdb7d);
        }
      }
    },
    dispose() {
      bar.dispose();
      const geometries = new Set<BufferGeometry>();
      const materials = new Set<Material>();
      root.traverse(object => {
        if (object instanceof Mesh) {
          geometries.add(object.geometry);
          materials.add(object.material);
        }
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
    },
  };
}

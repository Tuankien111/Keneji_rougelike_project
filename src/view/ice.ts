import {
  BufferGeometry, ConeGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OctahedronGeometry,
} from 'three';
import type { GameState } from '../game/contracts';
import { hookAngle, hookRadius, hookReach, ridgeLife, ridgeRadius } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';

const segments = 32;

// A tapered ribbon following the knuckles, or winding up around the body in Băng vực.
function ribbon(inner: number, outer: number, spiral = false) {
  const vertices = [], indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = spiral ? t * 3.88 : hookAngle('right', t);
    const y = spiral ? t * 1.78 : 0.94 + t * 0.49;
    const width = Math.sin(Math.PI * t * 0.89) ** 0.55;
    for (const edge of [-1,1]) {
      const radius = (inner + outer + edge * (outer - inner) * width) / 2;
      vertices.push(radius * Math.sin(angle), y + edge * width * 0.094, radius * Math.cos(angle));
    }
    const a = 2 * i;
    if (i) indices.push(a-2,a-1,a, a-1,a+1,a);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function iceEffects(ground: Group) {
  const shard = new ConeGeometry(1, 1, 5);
  const fleck = new OctahedronGeometry(1);
  const white = new MeshBasicMaterial({ color: 0xe5ffff, side: DoubleSide });
  const blue = new MeshStandardMaterial({ color: 0x339eff, flatShading: true, emissive: 0x0659a6, roughness: 0.2 });
  const cyan = new MeshStandardMaterial({ color: 0x9ff8ff, flatShading: true, emissive: 0x2386bc, roughness: 0.17 });
  const mist = new MeshBasicMaterial({ color: 0x33ddff, side: DoubleSide, transparent: true, opacity: 0.65, depthWrite: false });
  const spiral = new MeshBasicMaterial({ color: 0x83ecff, side: DoubleSide, transparent: true, opacity: 0.56, depthWrite: false });
  const slash = new Group(), ridge = new Group(), fury = new Group();
  ground.add(slash, ridge, fury);
  const strips = [ribbon(hookReach - hookRadius, hookReach + hookRadius), ribbon(1.58, 1.86), ribbon(2.38, 2.48)];
  strips.forEach((strip,i) => slash.add(new Mesh(strip, i ? white : mist)));
  const tip = new Group();
  slash.add(tip);
  for (let i = 0; i < 9; i++) {
    const splinter = new Mesh(shard, i % 3 ? cyan : white);
    splinter.rotation.set(0.7 * Math.cos(i * 3.8), 0, i * 2.4);
    splinter.scale.set(0.102, 0.33 + i * 0.066, 0.125);
    splinter.translateY(splinter.scale.y * 0.41);
    tip.add(splinter);
  }

  const waves: Group[] = [];
  function cluster(index: number) {
    const group = new Group();
    for (let i = -2; i <= 2; i++) {
      const seed = Math.sin(index * 8.7 + i * 5.12);
      const blade = new Mesh(shard, i === 0 ? cyan : Math.abs(i) === 1 ? blue : white);
      const height = (2.18 - Math.abs(i) * 0.71) * (1 + seed * 0.37);
      const width = 0.4 - Math.abs(i) * 0.11;
      blade.position.set(i * ridgeRadius * 0.29, height * 0.43, 0.13 * seed);
      blade.rotation.set(0.22 + 0.38 * seed, seed * 2, -i * 0.29 + 0.14 * seed);
      blade.scale.set(width, height, width + 0.07);
      group.add(blade);
      const chip = new Mesh(fleck, i % 2 ? white : cyan);
      chip.scale.set(0.053, 0.126, 0.054);
      chip.position.set(0.86 * Math.sin(i * 4.1 + index), 0, seed * 0.46);
      chip.rotation.z = seed * 3;
      group.add(chip);
    }
    ridge.add(group);
    return group;
  }
  const helix = ribbon(0.86, 1.21, true);
  for (const angle of [0, Math.PI]) {
    const trail = new Mesh(helix, spiral);
    trail.rotation.y = angle;
    fury.add(trail);
  }
  const fragments = Array.from({ length: 14 }, (_, i) => {
    const bit = new Mesh(fleck, i % 2 ? white : cyan);
    fury.add(bit);
    return bit;
  });

  function update(player: PlayerEntity, state: GameState) {
    const { hook, ridge: cast } = player.caster!;
    const { x, z } = player.position;
    const { tick, timeSeconds: time } = state;
    slash.visible = !!hook;
    if (hook) {
      const age = tick - hook.start + 1;
      const t = Math.min(1, age / hook.ticks);
      const end = Math.ceil(segments * t);
      const start = Math.floor(segments * Math.max(0, (age - hook.ticks) / 7));
      for (const strip of strips) strip.setDrawRange(6 * start, 6 * (end - start));
      slash.position.set(x,0,z);
      slash.rotation.y = hook.facing;
      slash.scale.x = hook.type === 'right' ? 1 : -1;
      const theta = hookAngle('right', t);
      tip.position.set(hookReach * Math.sin(theta), 0.94 + t * 0.49, hookReach * Math.cos(theta));
      tip.scale.setScalar(Math.sin(Math.PI * age / (hook.ticks + 7)));
    }

    ridge.visible = !!cast;
    if (cast) {
      const dx = cast.to.x - cast.from.x, dz = cast.to.z - cast.from.z;
      const length = Math.hypot(dx,dz);
      ridge.position.set(cast.from.x,0,cast.from.z);
      ridge.rotation.y = Math.atan2(dx,dz);
      // Scale across and up only. Keep the endpoint and the wave speed fixed.
      ridge.scale.set(cast.scale, cast.scale, 1);
      for (const group of waves) group.visible = false;
      for (let i = 0; i < cast.ticks; i++) {
        const age = tick - cast.start - i;
        if (age < 0 || age >= ridgeLife) continue;
        const group = waves[i] ?? (waves[i] = cluster(i));
        group.visible = true;
        group.position.z = length * (i + 0.68) / cast.ticks;
        group.scale.y = Math.min(1,(age + 1) / 4,(ridgeLife - age) / 14);
        const arc = Math.sin(Math.PI * age / ridgeLife);
        for (let j = 1; j < group.children.length; j += 2) {
          group.children[j].position.y = arc * arc * (0.47 + j * 0.15);
          group.children[j].rotation.x = arc * 4;
        }
      }
    }

    fury.visible = !!state.frost;
    if (state.frost) {
      fury.position.set(x,0,z);
      fury.rotation.y = time * 3.7;
      fragments.forEach((bit,i) => {
        const phase = (i / fragments.length + time * 0.73) % 1;
        const theta = 2.4 * i;
        bit.position.set(1.04 * Math.sin(theta), phase * 2.35, 1.04 * Math.cos(theta));
        bit.rotation.set(0.63, theta, -0.37);
        bit.scale.set(0.05,0.18,0.07).multiplyScalar(Math.sin(Math.PI * phase));
      });
    }
  }

  return { update, dispose() {
    for (const resource of [shard, fleck, white, blue, cyan, mist, spiral, ...strips, helix]) resource.dispose();
  } };
}

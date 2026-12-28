import {
  DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, ShaderMaterial, Vector2,
} from 'three';
import { arenaConfig } from '../game/config';
import type { GameState, GroundPoint } from '../game/contracts';
import { channelTicks, flameRadius, rainDelay, rainGap, rainRadius } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';
import { fireFloor, fireParticle, fireVertex } from './fire-shaders';

const tau = 2 * Math.PI;
const floorKind = { mantle: 0, wave: 1, seal: 2 };
// The first three stretch along their flight path. The shader relies on this order.
const airKind = { shot: 0, lance: 1, arrow: 2, wisp: 3, burst: 4, ember: 5, slash: 6, bloom: 7, blaze: 8 };

// One draw per layer, including overlapping casts in training. Refill only the visible records.
function layer(parent: Group, floor: boolean, capacity: number) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([
    -1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0,
  ], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  function attribute(name: string, size: number) {
    const buffer = new InstancedBufferAttribute(new Float32Array(capacity * size), size);
    geometry.setAttribute(name, buffer.setUsage(DynamicDrawUsage));
    return buffer;
  }
  const anchor = attribute('anchor', 3);
  const tail = attribute('tail', 3);
  const params = attribute('params', 4);
  const uniforms = { time: { value: 0 }, bounds: { value: new Vector2() } };
  const material = new ShaderMaterial({
    defines: floor ? { ON_FLOOR: 1 } : {}, uniforms,
    vertexShader: fireVertex, fragmentShader: floor ? fireFloor : fireParticle,
    transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = floor ? 1 : 2;
  parent.add(mesh);
  let count = 0;
  return {
    add(kind: number, x: number, y: number, z: number, size: number, age: number, seed: number,
      dx = 0, dy = 0, dz = 0) {
      if (count >= capacity) return;
      anchor.setXYZ(count, x, y, z);
      params.setXYZW(count, size, kind, age, seed);
      tail.setXYZ(count, dx, dy, dz);
      count++;
    },
    finish(state: GameState) {
      const bounds = state.bounds ?? arenaConfig;
      uniforms.time.value = state.timeSeconds;
      uniforms.bounds.value.set(bounds.halfWidth, bounds.halfDepth);
      mesh.visible = count > 0;
      geometry.instanceCount = count;
      if (count) {
        for (const attr of [anchor, tail, params]) {
          attr.clearUpdateRanges();
          attr.addUpdateRange(0, count * attr.itemSize);
          attr.needsUpdate = true;
        }
      }
      count = 0;
    },
    dispose() {
      parent.remove(mesh);
      geometry.dispose();
      material.dispose();
    },
  };
}

export function fireEffects(ground: Group) {
  const floor = layer(ground, true, 96);
  const air = layer(ground, false, 1800);
  const { shot, lance, arrow, wisp, burst, ember, slash, bloom, blaze } = airKind;

  function scatter(center: GroundPoint, height: number, radius: number, life: number, count: number) {
    const fade = 1 - life;
    for (let i = 0; i < count; i++) {
      const a = i * 2.4;
      const r = radius * (0.44 + 0.56 * (i * .618 % 1)) * (1 - fade * fade);
      const dx = Math.sin(a), dz = Math.cos(a);
      const y = height + Math.sin(life * 2.85) * (0.42 + i % 5 * 0.23);
      air.add(ember, center.x + dx * r, y, center.z + dz * r, 0.075, fade, i,
        dx * fade * 0.5, fade * 0.23, dz * fade * 0.5);
    }
  }

  function update(player: PlayerEntity, state: GameState) {
    const c = player.caster!;
    const t = state.timeSeconds;
    const bounds = state.bounds ?? arenaConfig;
    const outside = (x: number, z: number) => Math.abs(x) > bounds.halfWidth || Math.abs(z) > bounds.halfDepth;

    for (const spark of c.sparks) {
      const { x, z } = spark.position;
      const dx = Math.sin(spark.angle), dz = Math.cos(spark.angle);
      const charged = spark.type === 'arrow';
      const trail = Math.min(charged ? 6.4 : 4, Math.hypot(x - spark.origin.x, z - spark.origin.z));
      air.add(charged ? lance : shot, x, 0.93, z, charged ? 1.36 : 1.04, 1, spark.end, -dx * trail, 0.08, -dz * trail);
      for (let i = 0; i < (charged ? 16 : 7); i++) {
        const life = (i * .618 + 3 * t) % 1;
        const spread = Math.cos(i * 3.72) * life * .6;
        air.add(ember, x - dx * life * trail + dz * spread, 1 + Math.sin(i) * life * .42,
          z - dz * life * trail - dx * spread, .066, 1 - life, i, -dx * .37, .045, -dz * .37);
      }
    }
    for (const hit of c.zones) {
      const life = (state.tick - hit.start) / (hit.end - hit.start);
      if (hit.type !== 'slam' && hit.blocked) air.add(burst, hit.center.x, .9 + life * .6, hit.center.z, hit.radius, life, hit.start);
      scatter(hit.center, .7, hit.type === 'arrow' ? 2.3 : 1.4, life, hit.type === 'arrow' ? 22 : 10);
    }

    for (const rain of c.rains) {
      const { x, z } = rain.center;
      const elapsed = state.tick - rain.start;
      // The two windows share one impact centre and meet halfway between volleys.
      const volley = elapsed < rainDelay + rainGap / 2 ? 0 : 1;
      const age = elapsed - rainDelay - volley * rainGap;
      const life = Math.max(0, age / 24);
      floor.add(floorKind.seal, x, .064, z, rainRadius, age / rainDelay, volley ? Math.min(1, 2 - 2 * life) : 1);
      for (let i = 0; i < 19; i++) {
        const a = i * 2.4 + volley * 1.1, r = rainRadius * Math.sqrt(i / 20);
        const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
        if (outside(px, pz)) continue;
        if (age < 0) {
          const h = -age * (.27 + .022 * (i % 7));
          air.add(arrow, px - h * .31, h + .16, pz + h * .1, .55, Math.min(1, (age + rainDelay + 1) / 6),
            a, -1.02, 3.3 + .4 * Math.sin(a), .33);
        } else {
          const fade = 1 - life;
          air.add(burst, px, .28 + life * .52, pz, .83 + .23 * Math.sin(i), life, i);
          air.add(wisp, px, .34, pz, .48, fade, i, Math.sin(a) * .27, fade * (1.15 + .48 * Math.sin(i)), Math.cos(a) * .27);
        }
      }
      if (age >= 0) scatter(rain.center, .18, rainRadius * 1.14, life, 34);
    }

    if (c.ring && c.pressed !== null) {
      // Only the visible rim grows. Damage still uses flameRadius for the entire channel.
      const charge = Math.min(1, (state.tick - c.pressed) / channelTicks.fire);
      const radius = 1.64 + (flameRadius - 1.64) * charge;
      floor.add(floorKind.mantle, player.position.x, .075, player.position.z, radius, charge, 1);
    }
    for (const wave of c.waves) {
      floor.add(floorKind.wave, wave.center.x, .075, wave.center.z, wave.radius, 0, 1);
    }
    for (const [enemy, burn] of c.burns) {
      const strong = state.tick < burn.strongUntil;
      const scale = strong ? 1.16 : 1;
      // Let the first hit read before its ring opens. It then swells as each burn tick lands.
      const spread = Math.min(1, Math.max(0, (state.tick - burn.start - 5) / 12)) ** .5;
      const flare = Math.max(0, 1 - (state.tick - burn.next + 30) / 12) + (strong ? .25 : 0);
      air.add(blaze, enemy.position.x, .42, enemy.position.z, (enemy.radius + .52) * scale / .6 * spread, Math.min(1, flare), enemy.radius);
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6 + t * 1.7;
        const x = enemy.position.x + Math.sin(a) * enemy.radius;
        const z = enemy.position.z + Math.cos(a) * enemy.radius;
        const life = (i * .618 + t * 1.85) % 1;
        air.add(ember, x, .54 + life * 1.26, z, .058, 1 - life, i, .05, .14);
      }
    }
    for (const hit of c.hits) {
      const { x, z } = hit.center;
      const life = (state.tick - hit.start) / (hit.end - hit.start);
      air.add(hit.strong ? bloom : slash, x, .95, z, hit.strong ? 1.5 + hit.radius : .95 + hit.radius * .8, life,
        hit.start % 7, Math.sin(hit.angle) * .01, 0, Math.cos(hit.angle) * .01);
    }
    floor.finish(state);
    air.finish(state);
  }
  return {
    update,
    dispose() {
      floor.dispose();
      air.dispose();
    },
  };
}

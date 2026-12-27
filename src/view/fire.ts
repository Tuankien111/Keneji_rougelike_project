import {
  DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, ShaderMaterial, Vector2,
} from 'three';
import { arenaConfig } from '../game/config';
import type { GameState, GroundPoint } from '../game/contracts';
import { flameRadius, rainDelay, rainGap, rainRadius } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';
import { fireFloor, fireParticle, fireVertex } from './fire-shaders';

const tau = 2 * Math.PI;
const floorKind = { mantle: 0, wave: 1, seal: 2 };
const airKind = { bolt: 0, arrow: 1, wisp: 2, burst: 3, ember: 4 };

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
  const { bolt, arrow, wisp, burst, ember } = airKind;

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
      const trail = Math.min(3.15, Math.hypot(x - spark.origin.x, z - spark.origin.z));
      air.add(bolt, x, 0.93, z, 0.97, 1, spark.end, -dx * trail, 0.08, -dz * trail);
      for (let i = 0; i < 9; i++) {
        const life = (i * .618 + 3 * t) % 1;
        const spread = Math.cos(i * 3.72) * life * .6;
        air.add(ember, x - dx * life * trail + dz * spread, 1 + Math.sin(i) * life * .42,
          z - dz * life * trail - dx * spread, .066, 1 - life, i, -dx * .37, .045, -dz * .37);
      }
    }
    for (const hit of c.zones) {
      const life = (state.tick - hit.start) / (hit.end - hit.start);
      air.add(burst, hit.center.x, .9 + life * .6, hit.center.z, hit.radius, life, hit.start);
      scatter(hit.center, .7, 1.6, life, 15);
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

    function inferno(center: GroundPoint, radius: number, held: boolean) {
      floor.add(held ? floorKind.mantle : floorKind.wave, center.x, .075, center.z, radius, 0, 1);
      const count = held ? 34 : Math.min(270, Math.ceil(radius * 9));
      for (let i = 0; i < count; i++) {
        const a = i * tau / count + (held ? t * 1.56 : 0); // Orbit only while channeling.
        const sin = Math.sin(a), cos = Math.cos(a);
        const x = center.x + sin * radius, z = center.z + cos * radius;
        if (outside(x,z)) continue;
        const life = (i * .618 + t * 1.63) % 1;
        const height = .66 + .5 * Math.sin(3 * a - 6.4 * t) + .19 * Math.cos(i * 2.4 + t * 12);
        const lean = held ? .41 : .15;
        air.add(wisp, x, .24, z, .49, held ? .82 : .69, i,
          cos * lean - sin * .23, height * (held ? 1.22 : .63), -sin * lean - cos * .23);
        const trail = held ? .2 * life : -life * 1.8;
        air.add(ember, x + sin * trail, .52 + life * 1.84, z + cos * trail,
          .075, 1 - life, i, cos * .14, .2, -sin * .14);
      }
    }
    if (c.ring) inferno(player.position, flameRadius, true);
    for (const wave of c.waves) {
      inferno(wave.center, wave.radius, false);
      const progress = (wave.radius - flameRadius) / 5;
      if (progress < 1) scatter(wave.center, .6, 4.9, progress, 33);
    }
    for (const [enemy, burn] of c.burns) {
      const strong = state.tick < burn.strongUntil;
      const scale = strong ? 1.22 : 1;
      const amount = Math.max(5, Math.ceil(enemy.radius * 7));
      for (let i = 0; i < amount; i++) {
        const a = i * tau / amount + t * 1.7;
        const x = enemy.position.x + Math.sin(a) * enemy.radius;
        const z = enemy.position.z + Math.cos(a) * enemy.radius;
        const life = (i * .618 + t * 1.85) % 1;
        air.add(wisp, x, .31, z, .39 * scale, .89, i, .12 * Math.sin(a), scale * (.51 + .25 * Math.sin(i + t * 8)));
        air.add(ember, x, .54 + life * 1.26, z, .058, 1 - life, i, .05, .14);
      }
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

import {
  BufferGeometry, Color, Float32BufferAttribute, ConeGeometry, DodecahedronGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OctahedronGeometry, RingGeometry, Vector3,
} from 'three';
import type { Material } from 'three';
import type { GameState, GroundPoint } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { arcCenter, natureSkill } from '../modules/fighter';
import type { Flourish } from '../modules/fighter';
import { offset } from '../modules/earth-wall';
import { leafGeometry } from './relics';

const up = new Vector3(0, 1, 0);

// Taper both tips and blend a pale leading edge into a translucent green wake.
function cuttingEdge() {
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const bands = [[1.035, 0xb9ff50, 0], [1, 0xfaffc0, 1], [0.957, 0xcaff6a, 1],
    [0.886, 0x52ff47, 0.8], [0.71, 0x00e897, 0]];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const a = (2 * t - 1) * natureSkill.halfAngle;
    const width = Math.sin(Math.PI * t);
    for (const [j, [r, tint, alpha]] of bands.entries()) {
      const d = 1 + width * (r - 1);
      positions.push(Math.sin(a) * d, 0, Math.cos(a) * d);
      const color = new Color(tint);
      colors.push(color.r, color.g, color.b, alpha);
      if (!i || !j) continue;
      const k = i * bands.length + j, prev = k - bands.length;
      indices.push(prev - 1, prev, k, k, k - 1, prev - 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  return geometry;
}

export function fighterEffects(nature: boolean) {
  const root = new Group();
  const ink = (color: number, opacity = 1) => new MeshBasicMaterial({
    color, side: DoubleSide, transparent: true, depthWrite: false, opacity,
  });
  const edge = cuttingEdge();
  const energy = new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false });
  const mint = ink(0x81ffcd, 0.93);
  const rim = ink(nature ? 0xe8ff95 : 0xffec9e);
  const glow = ink(nature ? 0x72ff37 : 0xff961f, 0.68);
  const haze = ink(nature ? 0x14da63 : 0xff5d14, 0.23);
  const shard = new MeshStandardMaterial({ color: nature ? 0x5ac838 : 0x8c5641,
    flatShading: true, side: DoubleSide, emissive: nature ? 0x174d0b : 0x321313 });
  const dark = new MeshStandardMaterial({ color: nature ? 0x307335 : 0x463947, flatShading: true });
  const stone = new DodecahedronGeometry(1);
  const chip = nature ? leafGeometry() : stone;
  const diamond = new OctahedronGeometry(1);
  const thorn = new ConeGeometry(1, 1, 5);
  const halo = new RingGeometry(0.96, 1, 64);
  const broad = new RingGeometry(0.77, 1, 64);
  const arc = new RingGeometry(0.86, 1, 48, 0, Math.PI * 2 / 3);
  const blade = new RingGeometry(0.973, 1, 48, 0, Math.PI * 2 / 3);
  const pool: Mesh[] = [];
  let used = 0;

  function draw(shape: BufferGeometry, ink: Material, p: GroundPoint, y: number,
    width: number, height = width, depth = width) {
    if (used === pool.length) {
      const mesh = new Mesh(shape, ink);
      root.add(mesh);
      pool.push(mesh);
    }
    const mesh = pool[used++];
    mesh.visible = true;
    mesh.geometry = shape;
    mesh.material = ink;
    mesh.position.set(p.x, y, p.z);
    mesh.scale.set(width, height, depth);
    mesh.rotation.set(0, 0, 0);
    return mesh;
  }

  function circle(p: GroundPoint, radius: number, y: number, material: Material, wide = false) {
    draw(wide ? broad : halo, material, p, y, radius).rotation.x = -Math.PI / 2;
  }

  function crescent(p: GroundPoint, facing: number, reach: number, y: number) {
    for (let i = 0; i < 3; i++) {
      const ribbon = draw(i === 0 ? blade : arc, [rim, glow, haze][i], p, y - i * 0.05, reach * (1 - 0.105 * i));
      ribbon.rotation.set(Math.PI / 2, facing + Math.PI / 3, 0, 'YXZ');
    }
  }

  function burst(fx: Flourish, age: number) {
    const { center, facing, move, radius } = fx;
    const t = age / fx.duration;
    const rise = Math.sin(Math.PI * t);
    if (move === 'sweep') {
      const r = radius * (0.81 + rise * 0.19);
      const angle = facing + (0.9 - 1.8 * t);
      crescent(center, angle, r, 0.6 + rise * 0.32);
      for (let i = 0; i < 9; i++) {
        const a = angle + i * 0.25 - 1;
        const p = offset(center, a, r * (0.78 + 0.14 * Math.cos(i * 5.5)));
        draw(chip, i % 2 ? shard : rim, p, 0.74 + rise * 0.48, 0.061 * rise, 0.29 * rise).rotation.set(t * 6, a, i);
      }
      return;
    }
    if (move === 'thorn') {
      const mid = offset(center, facing, radius / 2);
      const flash = Math.min(1, (1 - t) * 2.4);
      draw(diamond, mint, mid, 0.88, 0.29 * flash, 0.15 * flash, radius / 2).rotation.y = facing;
      const tip = offset(center, facing, radius);
      for (let i = 0; i < 7; i++) {
        const a = facing + (i - 3) * 0.81;
        const p = offset(tip, a, t * 1.25);
        draw(chip, i % 2 ? mint : rim, p, 0.85 + rise * (i % 3) * 0.44, 0.12 * flash, 0.52 * flash, 0.2 * flash)
          .rotation.set(0.78 + t, a, i + t * 4, 'YXZ');
      }
      draw(diamond, rim, mid, 0.94, 0.15 * flash, 0.12 * flash, radius / 2).rotation.y = facing;
      draw(diamond, glow, mid, 0.92, 0.48 * flash, 0.25 * flash, radius / 2).rotation.y = facing;
      for (const side of [-1, 1]) {
        const trail = offset(mid, facing + Math.PI / 2, side * (0.18 + t * 0.56));
        draw(diamond, glow, trail, 0.81, 0.048 * flash, 0.05 * flash, radius * 0.46).rotation.y = facing + side * 0.064;
        for (let i = 0; i < 12; i++) {
          const at = offset(center, facing, radius * ((i * 0.078 + t * 0.3) % 1));
          const p = offset(at, facing + Math.PI / 2, side * (0.28 + rise * (0.54 + 0.44 * Math.sin(i * 4))));
          const size = Math.sqrt(1 - t);
          draw(chip, i % 3 === 1 ? mint : i % 3 ? shard : rim, p, 0.92 + Math.cos(5 * i) * rise * 0.86, 0.18 * size, 0.65 * size, 0.3 * size)
            .rotation.set(1.22 + 0.5 * Math.sin(i * 2), facing + side * (0.44 + 0.7 * t), side * (i + t * 7), 'YXZ');
        }
      }
      return;
    }
    if (move === 'punch' || move === 'ram') {
      const point = offset(center, facing, radius * 0.55);
      draw(diamond, glow, point, 0.86, 0.45 * rise, 0.21 * rise, radius * 0.6).rotation.y = facing;
      draw(diamond, rim, point, 0.91, 0.12 * rise, 0.16 * rise, radius * 0.65).rotation.y = facing;
      for (let i = 0; i < 7; i++) {
        const p = offset(center, facing, radius * (i + 1) / 7);
        draw(thorn, shard, p, 0.34 * rise, 0.19 * rise, rise * 0.9).rotation.set(0.73, facing, 0, 'YXZ');
      }
      return;
    }
    const rooted = move === 'roots';
    const r = radius * (rooted ? 1 : Math.min(1, 0.12 + 2.3 * t));
    if (t < 0.76 || rooted) circle(center, r, 0.062, glow);
    circle(center, r * (0.8 + t * 0.2), 0.052, haze, true);
    for (let i = 0; i < 18; i++) {
      const angle = i * Math.PI / 9;
      const p = offset(center, angle, r * (0.87 + 0.1 * Math.sin(7 * i)));
      const size = rooted ? Math.min(1, 8 * t, 8 * (1 - t)) : rise;
      if (rooted || move === 'quake' || move === 'slam') {
        const spike = draw(thorn, i % 3 ? shard : dark, p, 0.27 * size, 0.19 * size, (0.91 + 0.46 * Math.cos(i)) * size);
        spike.rotation.set(rooted ? -0.55 : 0.33, angle, 0, 'YXZ');
      }
      draw(chip, i % 3 ? glow : rim, p, 0.13 + (0.72 + Math.cos(i) * 0.45) * rise,
        0.084 * size, 0.22 * size).rotation.set(i + 5 * t, angle, t * 6);
    }
  }

  return {
    root,
    update(player: PlayerEntity, state: GameState) {
      used = 0;
      const f = player.fighter!;
      const { position, facing } = player;
      const { tick, timeSeconds: time } = state;
      root.rotation.y = -facing;
      root.position.set(-position.x, 0, -position.z).applyAxisAngle(up, -facing);
      for (const fx of f.effects) burst(fx, tick - fx.start);
      for (const wave of f.waves) {
        const t = (tick - wave.start) / wave.duration;
        const center = arcCenter(wave, tick);
        const side = wave.move === 'reverse' || wave.move === 'spin' ? -1 : 1;
        const radius = natureSkill.arcRadius;
        const tilt = side * (wave.move === 'lash' ? 0.42 : 0.23);
        draw(edge, energy, center, 0.89, radius).rotation.set(0, wave.facing, tilt, 'YXZ');
        for (let i = 0; i < 12; i++) {
          const age = (t * 1.8 + i * 0.618) % 1;
          const a = (i / 11 - 0.5) * 1.96;
          const p = offset(center, wave.facing + a, radius - age * 0.82);
          const size = 1 - age;
          draw(chip, i % 3 ? shard : rim, p, 0.85 + tilt * Math.sin(a) * radius + age * 0.42,
            0.15 * size, 0.49 * size, 0.19 * size).rotation.set(1.23, wave.facing + a, 6 * age + i, 'YXZ');
        }
      }
      if (f.storm) {
        const { start, duration, radius, empowered, facing: initial } = f.storm;
        const age = tick - start;
        const spin = initial + age * Math.PI / 15;
        const fade = Math.min(1, (age + 1) / 5, (duration - age) / 8);
        const pulse = 1 - (age % natureSkill.pulseTicks) / natureSkill.pulseTicks;
        circle(position, radius, 0.065, haze);
        circle(position, radius * (1 - pulse * 0.23), 0.08, haze, true);
        for (let i = 0; i < (empowered ? 7 : 5); i++) {
          const ring = i < 3 ? radius * (0.94 + 0.045 * pulse) : i < 5 ? 3.45 : 2.36;
          const a = i < 3 ? spin + i * 2.095 : -spin * 0.76 + i * Math.PI + ring;
          const h = 0.8 + 0.32 * Math.sin(spin + i * 2.4) + (i >= 3 ? 0.42 : 0);
          draw(edge, energy, position, h, ring, ring, ring).rotation.set(0, a, (i % 2 ? 0.19 : -0.17) * fade, 'YXZ');
        }
        for (let i = 0; i < 3; i++) {
          const a = spin + i * 2.094 + 0.37;
          draw(blade, mint, position, 1.17, radius * 0.87)
            .rotation.set(Math.PI / 2 + 0.2 * Math.sin(a), a, 0, 'YXZ');
        }
        for (let i = 0; i < 44; i++) {
          const life = (age / 50 + i * 0.618) % 1;
          const angle = spin * (i % 2 ? 0.71 : 0.48) + i * 2.4;
          const reach = radius * (0.36 + 0.59 * life + 0.07 * Math.cos(3 * angle));
          const p = offset(position, angle, reach);
          const size = Math.sin(life * Math.PI) * fade;
          draw(chip, i % 4 === 0 ? rim : i % 4 === 1 ? glow : shard, p, 0.12 + life * 2.14,
            0.17 * size, 0.62 * size, 0.28 * size).rotation.set(1.09, angle + 1.34, life * 6 + i, 'YXZ');
        }
      }
      if (f.wall) {
        const remaining = f.wall.end - tick;
        const height = 0.13 + 0.08 * Math.sin(time * 5);
        const half = Math.min(1, remaining / 15) * 2.5;
        draw(diamond, glow, f.wall.center, height, half, 0.08, 0.42).rotation.y = f.wall.facing;
      }
      for (const [enemy, mark] of f.marks) {
        const p = enemy.position;
        const h = 1.1 + enemy.radius * 1.4 + Math.sin(time * 5) * 0.09;
        for (let i = 0; i < mark.count; i++) {
          const at = offset(p, 1.57, (i - (mark.count - 1) / 2) * 0.24);
          draw(diamond, rim, at, h, 0.104, 0.216).rotation.y = time * 3;
          draw(diamond, glow, at, h, 0.151, 0.29).rotation.y = time * 3;
        }
        if ((enemy.rootedUntil ?? 0) > time) {
          for (let i = 0; i < 5; i++) {
            const a = i * 1.257;
            draw(thorn, shard, offset(p, a, enemy.radius), 0.37, 0.12, 1).rotation.set(-0.29, a, 0, 'YXZ');
          }
        }
      }
      if (f.wall && state.earthWall) {
        const scale = Math.min(1, (f.wall.end - tick) / 15, (tick - f.wall.end + 241) / 10);
        for (const [i, pillar] of state.earthWall.entries()) {
          const h = (0.83 + 0.17 * Math.cos(i * 2.5)) * scale;
          draw(stone, dark, pillar.position, h * 0.65, 0.43, h, 0.38).rotation.y = pillar.facing;
          draw(stone, glow, pillar.position, h * 1.12, 0.41, h * 0.28, 0.36).rotation.y = pillar.facing;
          draw(stone, shard, pillar.position, h * 1.44, 0.409, h * 0.59, 0.35).rotation.y = pillar.facing;
        }
      }
      const held = f.pressed === null ? 0 : tick - f.pressed;
      const charging = held >= 10 && tick >= f.ultimate && (!nature || player.energy >= 30);
      const progress = charging ? Math.min(1, held / (nature ? natureSkill.chargeTicks : 150)) : 0;
      if (charging) circle(position, 0.83 + progress * 0.63, 0.086, glow);
      const orbit = charging ? 15 : f.sap === 5 ? 9 : 0;
      for (let i = 0; i < orbit; i++) {
        const angle = time * 4.5 + i * 2.4;
        const phase = (time * 1.6 + i / orbit) % 1;
        const p = offset(position, angle, 0.7 + (1 - phase) * (charging ? 1.4 : 0.34));
        draw(chip, i % 3 ? shard : rim, p, 0.15 + phase * 1.7, 0.085, 0.24).rotation.set(angle, angle, phase * 6);
      }
      if (player.dash.endTick !== null || (nature && Math.hypot(player.movement.x, player.movement.z))) {
        const dir = player.dash.endTick !== null ? player.dash.direction : player.movement;
        for (let i = 0; i < 7; i++) {
          const phase = (time * 3 + i / 7) % 1;
          const p = offset(position, Math.atan2(dir.x, dir.z), -phase * (player.dash.endTick ? 3.3 : 1.4));
          const size = (nature ? 0.08 : 0.19) * (1 - phase);
          draw(chip, shard, { x: p.x + 0.28 * Math.sin(i), z: p.z }, 0.12 + phase * 0.41, size, size * 2.6).rotation.z = i + phase * 4;
        }
      }
      if (!nature && player.armor === 0) {
        circle(position, 0.68 + Math.sin(time * 7) * 0.073, 0.09, glow);
      }
      for (let i = used; i < pool.length; i++) pool[i].visible = false;
    },
    dispose() {
      for (const item of new Set([edge, energy, mint, stone, chip, diamond, thorn, halo, broad, arc, blade, rim, glow, haze, shard, dark])) item.dispose();
    },
  };
}

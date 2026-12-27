import {
  BoxGeometry, CylinderGeometry, BufferGeometry, Color, Float32BufferAttribute, ConeGeometry, DodecahedronGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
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

// Forked fissures share a single mesh, scaled to each shock front.
function fissures() {
  const positions: number[] = [], colors: number[] = [];
  const hot = new Color(0xffed89), ember = new Color(0xf77813), crust = new Color(0x502618);
  function segment(a: GroundPoint, b: GroundPoint, width: number, y: number, color: Color) {
    const angle = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
    const left = offset(a, angle, -width), right = offset(a, angle, width);
    const tip = offset(b, angle, width * 0.38);
    for (const p of [left, right, tip, tip, b, left]) {
      positions.push(p.x, y, p.z);
      colors.push(color.r, color.g, color.b, 0.96);
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698 + 0.19 * Math.sin(7 * i);
    let prev = offset({ x: 0, z: 0 }, a, 0.07);
    for (let j = 1; j <= 6; j++) {
      const next = offset({ x: 0, z: 0 }, a + Math.sin(i * 4 + j * 3.85) * 0.13,
        0.07 + j * (0.136 + 0.018 * Math.cos(i)));
      const w = 0.024 - 0.0026 * j;
      segment(prev, next, w * 2, 0, crust);
      segment(prev, next, w, 0.004, (i + j) % 3 ? ember : hot);
      if (j === 3 || j === 5) segment(prev, offset(prev, a + Math.sin(i + j) * 1.47, 0.19), w * 0.75, 0.005, hot);
      prev = next;
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colors, 4));
  return shape;
}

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
  const tangent = new Vector3();
  const ink = (color: number, opacity = 1) => new MeshBasicMaterial({
    color, side: DoubleSide, transparent: true, depthWrite: false, opacity,
  });
  const cracks = fissures();
  const edge = cuttingEdge();
  const energy = new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false });
  const mint = ink(0x81ffcd, 0.93);
  const rim = ink(nature ? 0xe8ff95 : 0xffec9e);
  const glow = ink(nature ? 0x72ff37 : 0xff961f, 0.68);
  const haze = ink(nature ? 0x14da63 : 0xff5d14, 0.23);
  const shard = new MeshStandardMaterial({ color: nature ? 0x5ac838 : 0x8c5641,
    flatShading: true, side: DoubleSide, emissive: nature ? 0x174d0b : 0x321313 });
  const dark = new MeshStandardMaterial({ color: nature ? 0x307335 : 0x463947, flatShading: true });
  const cap = new MeshStandardMaterial({ color: 0xe5a454, flatShading: true, emissive: 0x632503 });
  const column = new CylinderGeometry(0.91, 1.08, 1, 6);
  const box = new BoxGeometry();
  const stone = new DodecahedronGeometry(1);
  const chip = nature ? leafGeometry() : stone;
  const diamond = new OctahedronGeometry(1);
  const thorn = new ConeGeometry(1, 1, 5);
  const halo = new RingGeometry(0.96, 1, 64);
  const broad = new RingGeometry(0.77, 1, 64);
  const halfRing = new RingGeometry(0.94, 1, 32, 1, 0, Math.PI);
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

  // Split rock shafts with a bright seam below the cap.
  function pillar(p: GroundPoint, angle: number, h: number, width: number, tilt: number) {
    if (h < 0.02) return;
    const base = draw(column, dark, p, h * 0.29, width, h * 0.76, width);
    base.rotation.set(tilt, angle, 0, 'YXZ');
    const joint = offset(p, angle, h * 0.36 * Math.sin(tilt));
    draw(column, glow, joint, h * 0.66, width, h * 0.13, width).rotation.copy(base.rotation);
    const top = offset(p, angle, h * 0.55 * Math.sin(tilt));
    draw(column, shard, top, h * 0.84, width * 0.98, h * 0.32, width * 0.98).rotation.copy(base.rotation);
    draw(column, cap, top, h, width * 0.87, 0.055, width * 0.88).rotation.copy(base.rotation);
  }

  function shock(fx: Flourish, t: number) {
    const { center, radius, move } = fx;
    const quake = move === 'quake';
    const r = radius * Math.min(1, 0.14 + t * 2.8);
    const pulse = Math.min(1, (1 - t) * 2.6);
    const lift = Math.sin(Math.PI * t);
    const count = quake ? 10 + radius * 2 : 12;
    draw(cracks, energy, center, 0.067, r, pulse, r).rotation.y = radius * 1.78;
    // The outer line is the actual damage radius. The inner front travels out to meet it.
    if (t < 0.82) circle(center, radius, 0.065, glow);
    if (t < 0.48) circle(center, r, 0.09, rim);
    circle(center, r, 0.055, haze, true);
    for (let i = 0; i < count; i++) {
      const a = i * 2 * Math.PI / count + radius * 0.42;
      const scale = 0.79 + Math.cos(i * 7.7) * 0.21;
      const size = Math.min(radius * 0.135, 0.53) * scale;
      const at = offset(center, a, r - size * 0.57);
      const h = lift * scale * (quake ? 1.25 : 0.72);
      draw(stone, dark, at, h * 0.19, size * pulse, h * 0.56, size * pulse).rotation.y = a;
      draw(stone, cap, at, h * 0.54, size * pulse, h * 0.28, size * pulse).rotation.y = a;
      if (quake && i % 3 !== 1) {
        const spike = offset(at, a - 0.16, -0.36);
        draw(thorn, shard, spike, h * 0.43, size * 0.88, h * 1.72).rotation.set(0.5, a, 0, 'YXZ');
      }
      const debris = offset(center, a + 0.12, r * (0.72 + 0.42 * t));
      draw(stone, i % 3 ? shard : rim, debris, 0.2 + h * 1.65, 0.12 * pulse, 0.19 * pulse)
        .rotation.set(i + t * 7, a, t * 9);
    }
  }

  function burst(fx: Flourish, age: number) {
    const { center, facing, move, radius } = fx;
    const t = age / fx.duration;
    const rise = Math.sin(Math.PI * t);
    if (move === 'slam' || move === 'quake' || move === 'crash') {
      shock(fx, t);
      return;
    }
    if (move === 'wall' || move === 'explode') {
      const blast = move === 'explode';
      const across = facing + Math.PI / 2;
      const reach = radius * Math.min(1, t * 3);
      if (blast) {
        draw(box, haze, center, 0.058, 4.4, 0.02, reach * 2).rotation.y = facing;
        for (let i = -1; i <= 1; i++) {
          const at = offset(center, across, i * 2.05);
          draw(cracks, energy, at, 0.072, reach).rotation.y = facing + i * 0.4;
          draw(thorn, glow, at, rise * 0.78, (1 - t) * 0.67, rise * 2.42).rotation.set(i * 0.24, across, 0, 'YXZ');
          draw(thorn, rim, at, rise * 0.49, (1 - t) * 0.49, rise * 1.53);
        }
      }
      // Two semicircles and the parallel seams outline the capsule across the wall.
      for (const side of [-1, 1]) {
        const end = offset(center, across, side * 2.2);
        draw(halfRing, glow, end, 0.084, reach).rotation.set(Math.PI / 2, facing + side * Math.PI / 2, 0, 'YXZ');
        draw(box, rim, offset(center, facing, side * reach), 0.06, 4.4, 0.04, 0.08 * rise).rotation.y = facing;
        for (let i = 0; i < 12; i++) {
          const p = offset(offset(center, across, (i - 5.5) * 0.4), facing, side * reach * (0.7 + 0.24 * Math.sin(i * 5)));
          const size = (blast ? 0.24 : 0.12) * (1 - t);
          draw(stone, i % 3 ? shard : rim, p, 0.09 + rise * (blast ? 2 : 0.74) * (1 + Math.sin(i) * 0.5),
            size, size * 1.57).rotation.set(i, facing, t * 9);
        }
      }
      return;
    }
    if (move === 'clap') {
      const mid = offset(center, facing, 1.35);
      for (const side of [-1, 1]) {
        const a = facing + side * Math.PI / 2;
        const at = offset(mid, a, 1.65 - 1.32 * Math.min(1, t * 2));
        pillar(at, a, 1.45 * rise, 0.42 * rise, -0.23);
        draw(halfRing, glow, at, 0.85, rise * 0.78).rotation.set(Math.PI / 2, a, 0, 'YXZ');
      }
      if (t > 0.36) {
        draw(diamond, rim, mid, 0.91, 0.25 * rise, 1.35 * rise, 0.22 * rise).rotation.y = facing;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          draw(diamond, i % 2 ? glow : rim, offset(mid, a, 1.9 * (t - 0.27)), 0.94 + 0.38 * Math.cos(i),
            0.072 * rise, 0.08 * rise, 0.7 * rise).rotation.y = a;
        }
      }
      return;
    }
    if (move === 'ram' || move === 'punch') {
      const ram = move === 'ram';
      for (let i = 0; i < 5; i++) {
        const local = Math.max(0, Math.min(1, (t - i * 0.075) / 0.7));
        const size = Math.sin(local * Math.PI);
        const at = offset(center, facing, ram ? 0.64 + i * 0.67 : radius - i * 0.43);
        if (ram) pillar(at, facing, size * (1.12 + i * 0.26), 0.5 * size, 0.42);
        for (const side of [-1, 1]) {
          const a = facing + side * (ram ? 0.8 : -0.78);
          const p = offset(at, facing + side * Math.PI / 2, (ram ? 0.62 : 0.44) * size);
          draw(diamond, i % 2 ? glow : rim, p, 0.12 + size * 0.52, 0.1 * size, 0.16 * size, 0.72 * size).rotation.y = a;
          draw(stone, shard, p, size * (0.95 + i * 0.13), 0.14 * size).rotation.set(t * 6, i, a);
        }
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
    const r = radius * Math.min(1, 0.12 + 2.3 * t);
    if (t < 0.76) circle(center, r, 0.062, glow);
    circle(center, r * (0.8 + t * 0.2), 0.052, haze, true);
    for (let i = 0; i < 18; i++) {
      const angle = i * Math.PI / 9;
      const p = offset(center, angle, r * (0.87 + 0.1 * Math.sin(7 * i)));
      const size = rise;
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
      if (f.vine) {
        const { start, target, tip } = f.vine;
        const age = tick - start;
        const end = target?.position ?? tip;
        const dx = end.x - position.x, dz = end.z - position.z;
        const angle = Math.atan2(dx, dz);
        const reach = Math.hypot(dx, dz) * Math.min(1, (age + 1) / 5, (25 - age) / 8);
        let prev = position;
        let y = 1.01;
        for (let i = 1; i <= 18; i++) {
          const u = i / 18;
          const wave = Math.sin(Math.PI * u);
          const a = u * 9 - age * 0.44;
          const point = offset(offset(position, angle, u * reach), angle + Math.PI / 2, Math.sin(a) * wave * 0.24);
          const height = 1.01 - u * 0.35 + Math.cos(a) * wave * 0.26;
          const length = Math.hypot(point.x - prev.x, height - y, point.z - prev.z);
          const mid = { x: (point.x + prev.x) / 2, z: (point.z + prev.z) / 2 };
          const link = draw(column, i % 2 ? shard : glow, mid, (y + height) / 2, 0.078, length + 0.026, 0.078);
          link.quaternion.setFromUnitVectors(up, tangent.set(point.x - prev.x, height - y, point.z - prev.z).normalize());
          if (i % 2) draw(chip, i % 4 === 1 ? mint : rim, point, height, 0.093, 0.36, 0.22)
            .rotation.set(1.25, angle + (i % 4 === 1 ? 1 : -1), age * 0.19, 'YXZ');
          prev = point;
          y = height;
        }
      }
      if (nature) for (const enemy of state.entities.values()) {
        if ((enemy.rootedUntil ?? 0) <= time) continue;
        for (let i = 0; i < 3; i++) {
          const ring = draw(broad, i === 1 ? shard : glow, enemy.position, 0.23 + i * 0.28, enemy.radius + 0.23);
          ring.rotation.set(Math.PI / 2 + 0.21, time * 3 + i * 2, 0, 'YXZ');
        }
      }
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
        for (const [i, block] of state.earthWall.entries()) {
          const h = (0.83 + 0.17 * Math.cos(i * 2.5)) * scale;
          pillar(block.position, block.facing, 2.16 * h, 0.41, 0);
          if (i % 2 === 0) {
            const crest = offset(block.position, block.facing, -0.075);
            draw(thorn, rim, crest, h * 2.22, 0.17, 0.48 * h).rotation.y = block.facing;
          }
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
      for (const item of new Set([edge, cracks, energy, mint, stone, chip, diamond, thorn, halo, broad, halfRing, column, box, cap, blade, rim, glow, haze, shard, dark])) item.dispose();
    },
  };
}

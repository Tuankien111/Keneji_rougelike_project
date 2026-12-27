import {
  CylinderGeometry, BufferGeometry, Color, Float32BufferAttribute, DodecahedronGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OctahedronGeometry, RingGeometry, Vector3,
} from 'three';
import type { Material } from 'three';
import type { GameState, GroundPoint } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { arcCenter, earthSkill, natureSkill } from '../modules/fighter';
import type { Flourish } from '../modules/fighter';
import { offset } from '../modules/ground-motion';
import { leafGeometry } from './relics';
import { dustCurl, earthSweep, splitRock } from './earth-geometry';
import { vineEffects } from './vine';

const up = new Vector3(0, 1, 0);

// Forked fissures share a single mesh, scaled to each shock front.
function fissures() {
  const positions: number[] = [], colors: number[] = [];
  const hot = new Color(0xffedaa), ember = new Color(0xffbc50), crust = new Color(0x38221d);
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

export function fighterEffects(nature: boolean, grip: Group) {
  const root = new Group();
  const vines = nature ? vineEffects(root, grip) : undefined;
  const ink = (color: number, opacity = 1) => new MeshBasicMaterial({
    color, side: DoubleSide, transparent: true, depthWrite: false, opacity,
  });
  const cracks = fissures();
  const edge = cuttingEdge();
  const energy = new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false });
  // Shared opacity steps keep overlapping impacts independent without per-frame material allocation.
  const fades = nature ? [] : Array.from({ length: 12 }, (_, i) => {
    const material = energy.clone();
    material.opacity = (i + 1) / 12;
    return material;
  });
  const fade = (opacity: number) => fades[Math.max(0, Math.ceil(opacity * 12) - 1)];
  const mint = ink(0x81ffcd, 0.93);
  const rim = ink(nature ? 0xe8ff95 : 0xffec9e);
  const glow = ink(nature ? 0x72ff37 : 0xffba54, 0.68);
  const haze = ink(nature ? 0x14da63 : 0xf0b474, 0.23);
  const shard = new MeshStandardMaterial({ color: nature ? 0x5ac838 : 0x8c5641,
    flatShading: true, side: DoubleSide, emissive: nature ? 0x174d0b : 0x321313 });
  const dark = new MeshStandardMaterial({ color: nature ? 0x307335 : 0x463947, flatShading: true });
  const cap = new MeshStandardMaterial({ color: 0xe5a454, flatShading: true, emissive: 0x632503 });
  const column = new CylinderGeometry(0.91, 1.08, 1, 6);
  const facets = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const curl = dustCurl(), basalt = splitRock(), lightArc = earthSweep(false), dustArc = earthSweep(true);
  const sand = ink(0xc7a07c, .32);
  const stone = new DodecahedronGeometry(1);
  const chip = nature ? leafGeometry() : stone;
  const diamond = new OctahedronGeometry(1);
  const halo = new RingGeometry(0.96, 1, 64);
  const broad = new RingGeometry(0.77, 1, 64);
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

  function sweep(p: GroundPoint, angle: number, y: number, width: number, depth: number, height: number, gold = false, ink = energy) {
    draw(gold ? lightArc : dustArc, ink, p, y, width, height, depth).rotation.y = angle;
  }

  function rock(p: GroundPoint, angle: number, h: number, width: number) {
    draw(basalt, facets, p, 0, width, h, width * .78).rotation.y = angle;
  }

  function rubble(fx: Flourish, t: number) {
    const { center, facing, radius, start } = fx;
    const rise = Math.min(1, t * 5, (1 - t) * 2.25);
    const side = Math.floor(start / 2) % 2 ? 1 : -1;
    const size = radius * (.87 + .17 * Math.cos(start * 2)) * rise;
    const normal = facing + side * Math.PI / 2;
    const at = offset(center, normal, .29);
    rock(at, normal + .64, size * 2.5, size);
    rock(offset(center, normal, -.26), normal + 3.5, size * 1.32, size * .84);
    draw(diamond, glow, center, .07, .085 * rise, .042, .45 * rise).rotation.y = facing;
    const dust = offset(at, normal, .08 + t * (.61 + .3 * Math.cos(start)));
    draw(stone, sand, dust, .13 + t * .32, .46 * rise, .35 * rise, .61 * rise).rotation.y = facing;
    if (start % 4 < 2) {
      draw(curl, energy, dust, .09, rise * .84, rise, rise * .94).rotation.y = normal - Math.PI / 2;
    }
    draw(stone, shard, dust, .17 + Math.sin(t * Math.PI) * .74, size * .37).rotation.set(t * 6, start, t * 4);
  }

  function contact(fx: Flourish, t: number) {
    const { center, facing, radius } = fx;
    const scale = radius * (1 - t * t);
    draw(diamond, rim, center, .98, scale * .45, scale * .8).rotation.y = facing;
    for (let i = 0; i < 7; i++) {
      const a = facing + i * 2 * Math.PI / 7;
      const size = scale * (i % 2 ? .66 : .98);
      const p = offset(center, a, radius * (.32 + t * .74));
      draw(diamond, i % 2 ? glow : rim, p, 1.01 + t * Math.cos(i), .12 * size, .16 * size, .74 * size)
        .rotation.set(-.48 * Math.cos(i), a, 0, 'YXZ');
    }
  }

  function shock(fx: Flourish, t: number) {
    const { center, radius, move } = fx;
    const quake = move === 'quake';
    const r = radius * Math.min(1, .17 + t * 2.72);
    const pulse = Math.min(1, (1 - t) * 2.6);
    const lift = Math.sin(Math.PI * Math.sqrt(t));
    const count = quake ? 9 + Math.round(radius * 1.8) : 10;
    const trace = fade(Math.min(1, (1 - t) ** 2 * 2.2));
    draw(cracks, trace, center, .067, r, 1, r).rotation.y = radius * 1.78;
    // The faint rim marks the actual hit radius while the dust catches up.
    if (t < .7) circle(center, radius, .065, haze);
    if (t < .36) circle(center, r, .09, rim);
    for (let i = 0; i < 3 && t < .81; i++) {
      const a = i * Math.PI * 2 / 3 + radius + t * .68;
      const dust = fade((.81 - t) * .89);
      sweep(center, a, .095, r, r, lift * 1.28, false, dust);
      sweep(center, a - t, .12, r * .86, r * .86, lift * .84, true, dust);
    }
    for (let i = 0; i < count; i++) {
      const a = (i + .19 * Math.sin(i * 4)) * 2 * Math.PI / count + radius * .42;
      const scale = .78 + Math.cos(i * 7.7) * .22;
      const size = Math.min(radius * .16, .72) * scale;
      const at = offset(center, a, r - size * .68);
      const h = lift * scale * (quake ? .85 + radius * .22 : radius * .32);
      rock(at, a + .48 * Math.cos(i * 3.7), h, size * pulse);
      const dust = offset(at, a + 1.28, size * .94);
      draw(stone, sand, dust, .09 + h * .22, size * 1.52 * pulse, h * .59, size * pulse).rotation.y = a;
      if (i % 3 === 0) {
        draw(curl, trace, dust, .08, size * 1.92, h * .92, size * 1.82).rotation.y = a - 1.19;
      }
      if (i % 2 === 0) {
        rock(offset(at, a - .92, -.52 * size), a - .49, h * .59, size * .77 * pulse);
        draw(diamond, rim, offset(at, a, -size), h * .54, .062 * pulse, h * .78, .09 * pulse)
          .rotation.set(.53, a, 0, 'YXZ');
      }
      const debris = offset(center, a + .12, r * (.72 + .42 * t));
      draw(stone, i % 3 ? shard : rim, debris, .2 + h * 1.56, .14 * pulse, .22 * pulse)
        .rotation.set(i + t * 7, a, t * 9);
    }
  }

  function burst(fx: Flourish, age: number, position: GroundPoint) {
    const { center, facing, move, radius } = fx;
    const t = age / fx.duration;
    const rise = Math.sin(Math.PI * t);
    if (move === 'rubble') return rubble(fx, t);
    if (move === 'stone-hit') return contact(fx, t);
    if (move === 'guard') {
      for (const side of [-1, 1]) {
        const r = radius * (.92 + .22 * rise);
        sweep(position, facing + side * Math.PI / 2 + t * 2, .12 + t * 1.6, r, r, rise * 1.65, true);
      }
      return;
    }
    if (move === 'slam' || move === 'quake' || move === 'crash') {
      shock(fx, t);
      return;
    }
    if (move === 'clap') {
      const mid = offset(center, facing, earthSkill.clapCenter);
      const span = radius - earthSkill.clapCenter;
      for (const side of [-1, 1]) {
        const a = facing + side * Math.PI / 2;
        const at = offset(mid, a, 0.33 + span * 1.15 * (1 - Math.min(1, t * 2)));
        pillar(at, a, 1.45 * rise, 0.42 * rise, -0.23);
        const outside = offset(at, a, (1 - t) * .76);
        sweep(outside, a + Math.PI, .48, rise * span, rise, rise * 1.6);
        sweep(outside, a + Math.PI, 1.1, rise * span, .92 * rise, rise, true);
        draw(curl, energy, outside, .12, rise, rise, rise).rotation.y = a + Math.PI / 2;
      }
      if (t > 0.36) {
        draw(diamond, rim, mid, 0.91, 0.25 * rise, 1.35 * rise, 0.22 * rise).rotation.y = facing;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          draw(diamond, i % 2 ? glow : rim, offset(mid, a, span * 1.65 * (t - 0.27)), 0.94 + 0.38 * Math.cos(i),
            0.072 * rise, 0.08 * rise, 0.7 * rise).rotation.y = a;
        }
      }
      return;
    }
    if (move === 'ram' || move === 'punch') {
      const ram = move === 'ram';
      if (!ram) {
        const reach = radius * (.52 + .48 * Math.sin(Math.PI * Math.sqrt(t)));
        const yaw = facing + .64 - 1.52 * t;
        sweep(center, yaw, .64, 1.64 * rise, reach, rise);
        sweep(center, yaw - .13, .84, 1.54 * rise, reach * .98, rise, true);
        sweep(center, facing, .08, 1.15 * rise, reach * .71, .58);
      }
      for (let i = 0; i < 5; i++) {
        const local = Math.max(0, Math.min(1, (t - i * 0.075) / 0.7));
        const size = Math.sin(local * Math.PI);
        const at = offset(center, facing, radius * (ram ? (i + 1) / 5 : 1 - i * 0.17));
        if (ram) {
          pillar(at, facing, size * (1.12 + i * .26), .5 * size, .42);
          const flank = offset(at, facing + Math.PI / 2, i % 2 ? .52 : -.52);
          rock(flank, facing, size * (1 + i * .21), .44 * size);
          sweep(at, facing, .11, size * 1.39, size * .83, size * 1.18);
          draw(curl, energy, flank, .08, size, 1.28 * size, size).rotation.y = facing - Math.PI / 2;
        }
        for (const side of [-1, 1]) {
          const a = facing + side * (ram ? 0.8 : -0.78);
          const p = offset(at, facing + side * Math.PI / 2, earthSkill.halfWidth * (ram ? 0.6 : 0.42) * size);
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
      vines?.update(f, state);
      if (f.rush) {
        const angle = f.rush.facing;
        const front = offset(position, angle, .18);
        sweep(front, angle, .36, 1.14, 1.15, 1.53);
        sweep(front, angle, .89, 1.08, 1.12, .74, true);
        for (const side of [-1, 1]) {
          const shoulder = offset(position, angle + Math.PI / 2, side * .76);
          sweep(shoulder, angle + side * .84, .1, .83, .56, 1.3);
        }
      }
      if (f.quake) {
        const beat = (tick - f.quake.start) / earthSkill.stompTicks - f.quake.index;
        const reach = earthSkill.quakeRadii[f.quake.index];
        circle(position, .74, .07, dark, true);
        const inward = reach * (1 - beat * .83);
        for (let i = 0; i < 3; i++) {
          sweep(position, beat * 2.6 + i * 2.094, .074, inward, inward, .38, true);
        }
        if (beat > .65) circle(position, reach, .075, haze);
      }
      for (const fx of f.effects) burst(fx, tick - fx.start, position);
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
      for (const [enemy, mark] of f.marks) {
        const p = enemy.position;
        const h = 1.1 + enemy.radius * 1.4 + Math.sin(time * 5) * 0.09;
        for (let i = 0; i < mark.count; i++) {
          const at = offset(p, 1.57, (i - (mark.count - 1) / 2) * 0.24);
          draw(diamond, rim, at, h, 0.104, 0.216).rotation.y = time * 3;
          draw(diamond, glow, at, h, 0.151, 0.29).rotation.y = time * 3;
        }
      }
      const held = f.pressed === null ? 0 : tick - f.pressed;
      const charging = nature && held >= 10 && tick >= f.ultimate && player.energy >= 30;
      const progress = charging ? Math.min(1, held / natureSkill.chargeTicks) : 0;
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
      vines?.dispose();
      for (const item of new Set([edge, cracks, energy, ...fades, mint, stone, chip, diamond, basalt, curl, lightArc, dustArc, facets, sand, halo, broad, column, cap, blade, rim, glow, haze, shard, dark])) item.dispose();
    },
  };
}

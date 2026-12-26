import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
} from 'three';
import { gustGeometry } from './gust';
import { capacity, chargeSize } from '../modules/wind';
import type { Wing } from '../modules/wind';
import type { PlayerEntity } from '../modules/player';

// Rows across the vane use a pale rachis and darker, split trailing edge.
// The tip flexes later than the root during each downstroke.
function createVane() {
  const rows = 32;
  const edges = [-1, -0.45, -0.11, -0.035, 0.035, 0.12, 0.56, 1];
  const tones = [0x076773, 0x14c29a, 0x15b895, 0xeafff2, 0xffffff, 0xafffe2, 0x5ffbc0, 0x14caae].map(c => new Color(c));
  const colors: number[] = [], indices: number[] = [];
  const position = new Float32BufferAttribute(new Float32Array((rows + 1) * edges.length * 3), 3);
  position.setUsage(DynamicDrawUsage);
  for (let i = 0; i <= rows; i++) {
    tones.forEach((tone, j) => {
      colors.push(tone.r, tone.g, tone.b);
      const a = i * edges.length + j, b = a - edges.length;
      if (i && j) indices.push(b - 1, b, a, a, a - 1, b - 1);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  function flex(phase: number, spread: number) {
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const sway = Math.sin(phase - t * 2.4);
      const bow = t * t * (0.09 + 0.25 * sway) * spread;
      const spine = Math.sin(Math.PI * t) * (0.038 + spread * 0.068 * Math.sin(t * 5 - phase));
      const half = 0.195 * Math.sin(Math.PI * t) ** 0.74 * (1.23 - 0.57 * t);
      // Narrow the entire trailing side at each split to keep the rows ordered.
      const split = i % 9;
      const fringe = split === 0 ? 0.38 : split === 1 ? 0.59 : split === 2 ? 0.81 : 1;
      for (let j = 0; j < edges.length; j++) {
        const k = edges[j];
        const x = half * k * (k < 0 ? fringe : 1);
        const y = 1.14 * t + half * Math.abs(k) * (k < 0 ? 1.06 : 0.36);
        position.setXYZ(i * edges.length + j, x + spine, y, bow + half * (0.29 - Math.abs(k) * 0.29));
      }
    }
    position.needsUpdate = true;
  }
  return { geometry, flex };
}

export function createWings() {
  const root = new Group();
  const ink = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const wind = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, transparent: true, depthWrite: false });
  wind.forceSinglePass = true;
  const gust = gustGeometry();
  const blades = Array.from({ length: capacity }, () => {
    const { geometry, flex } = createVane();
    const blade = new Mesh(geometry, ink);
    blade.frustumCulled = false;
    const trail = new Mesh(gust, wind);
    trail.visible = false;
    trail.position.y = 1.14;
    blade.add(trail);
    root.add(blade);
    return { blade, flex, trail };
  });
  return {
    root,
    update(time: number, wing?: Wing, player?: PlayerEntity, tick = 0) {
      const armed = wing?.pressed != null ? chargeSize(wing, tick) : 0;
      const moving = player && (player.movement.x || player.movement.z);
      for (const [i, { blade, trail, flex }] of blades.entries()) {
        const f = wing?.feathers[i];
        const side = i % 2 ? -1 : 1;
        const n = Math.floor(i / 2);
        const phase = time * 3.8 - n * 0.56;
        const lift = Math.sin(phase);
        trail.visible = false;
        if (f && player) {
          const dx = f.position.x - player.position.x;
          const dz = f.position.z - player.position.z;
          const cos = Math.cos(player.facing), sin = Math.sin(player.facing);
          blade.position.set(dx * cos - dz * sin, f.phase === 'waiting' ? 0.38 : 0.84, dx * sin + dz * cos);
          blade.rotation.set(Math.PI / 2, f.angle - player.facing, 0, 'YXZ');
          blade.scale.set(1.32, f.phase === 'waiting' ? 0.66 : 1.08, 1);
          blade.translateY(-blade.scale.y * 0.88);
          flex(0, 0);
          if (f.phase !== 'waiting') {
            const back = f.phase === 'back';
            const growth = Math.min(1, (tick - f.legStart + 1) / 9);
            trail.visible = true;
            trail.rotation.y = time * (back ? -10 : 10) + i * 2.4;
            const size = back ? 0.67 : 0.97;
            trail.scale.set(size, growth * size, size);
          }
        } else if (wing && i < wing.feathers.length + armed) {
          const index = i - wing.feathers.length;
          const angle = (index - (armed - 1) / 2) * 0.15;
          const progress = Math.min(1, Math.max(0, (tick - wing.pressed! - 15 * index) / 9));
          const sweep = Math.sin(progress * Math.PI);
          const ease = progress * progress * (3 - 2 * progress);
          flex(phase, 1 - ease);
          blade.position.set(side * ((0.2 + n * 0.04) * (1 - ease) + sweep * 1.18) + 1.7 * Math.sin(angle) * ease,
            1.45 - n * 0.09 * (1 - ease) + sweep * 0.65, 1.7 * Math.cos(angle) * ease - (1 - ease) * 0.23);
          blade.rotation.set(Math.PI * ease / 2 - 0.36 * (1 - ease), angle * ease + side * 0.53 * (1 - ease),
            -side * (0.69 + n * 0.43) * (1 - ease), 'YXZ');
          blade.scale.set(side * 1.2, 1.36, 1);
        } else {
          flex(phase, 1);
          const flutter = 0.21 * lift + 0.055 * Math.sin(phase * 2);
          blade.position.set(side * (0.2 + n * 0.04), 1.42 - n * 0.09 + lift * 0.085, -0.23);
          blade.rotation.set(-0.36 - flutter - (moving ? 0.21 : 0), side * (0.53 + lift * 0.16),
            -side * (0.69 + n * 0.43 - flutter * 0.54), 'YXZ');
          blade.scale.set(side * 1.35, 1.68 - n * 0.22, 1);
        }
      }
    },
    dispose() {
      for (const { blade } of blades) blade.geometry.dispose();
      ink.dispose();
      wind.dispose();
      gust.dispose();
    },
  };
}

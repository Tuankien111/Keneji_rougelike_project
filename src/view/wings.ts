import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Euler, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3,
} from 'three';
import { createTornadoes } from './tornado';
import { hub, sockets, wingFrameGeometry } from './wing-frame';
import { gustGeometry } from './gust';
import { capacity, chargeSize, featherSpacing } from '../modules/wind';
import type { Wing } from '../modules/wind';
import type { PlayerEntity } from '../modules/player';

// Rows across the vane use a pale rachis and darker, split trailing edge.
// The tip flexes later than the root during each downstroke.
function createVane() {
  const rows = 32;
  const edges = [-1, -0.83, -0.17, -0.02, 0.06, 0.22, 0.87, 1];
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
      const bow = t * t * (0.05 + 0.13 * sway) * spread;
      const spine = Math.sin(Math.PI*t) * (0.01 + 0.018 * spread * sway);
      const half = 0.145 * Math.min(t * 4, (1 - t) * 1.34);
      const fringe = i === 11 || i === 18 ? 0.57 : 1;
      for (let j = 0; j < edges.length; j++) {
        const k = edges[j];
        const x = half * k * (k < 0 ? fringe : 1);
        const y = 1.14 * t + half * Math.abs(k) * (k < 0 ? 0.85 : 0.33);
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
  const tornadoes = createTornadoes(root, wind);
  const frameGeometry = wingFrameGeometry();
  const frames = [1,-1].map(side => {
    const frame = new Mesh(frameGeometry, ink);
    frame.name = 'Aero frame';
    frame.position.set(side*0.19, 1.42, -0.235);
    frame.scale.x = side;
    root.add(frame);
    return frame;
  });
  const target = new Vector3();
  const facing = new Euler();
  const rotation = new Quaternion();
  const gust = gustGeometry(), line = gustGeometry(true);
  const blades = Array.from({ length: capacity }, () => {
    const { geometry, flex } = createVane();
    const blade = new Mesh(geometry, ink);
    blade.name = 'Aero feather';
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
      tornadoes.update(wing, player, tick);
      const beat = Math.min(1, (tick - (wing?.flap ?? -Infinity)) / 20);
      const stroke = Math.sin(beat * Math.PI) * Math.cos(beat * Math.PI * 1.6);
      const armed = wing?.pressed != null ? chargeSize(wing, tick) : 0;
      const moving = player && (player.movement.x || player.movement.z);
      for (const frame of frames) {
        const side = frame.scale.x;
        const flap = Math.sin(time * 3.8);
        frame.rotation.set(-0.18 - (moving ? 0.21 : 0), side * (0.28 + 0.14 * flap + 1.36 * stroke), side * (0.09 * flap + 0.48 * stroke), 'YXZ');
      }
      for (const [i, { blade, trail, flex }] of blades.entries()) {
        const f = wing?.feathers[i];
        const side = i % 2 ? -1 : 1;
        const n = Math.floor(i / 2);
        const phase = time * 3.8 - n * 0.56;
        trail.visible = false;
        if (f && player) {
          const dx = f.position.x - player.position.x;
          const dz = f.position.z - player.position.z;
          const cos = Math.cos(player.facing), sin = Math.sin(player.facing);
          blade.position.set(dx * cos - dz * sin, f.phase === 'waiting' ? 0.38 : 0.84, dx * sin + dz * cos);
          blade.rotation.set(Math.PI / 2, f.angle - player.facing, 0, 'YXZ');
          blade.scale.set(f.phase === 'waiting' ? 1.32 : 1.89, f.phase === 'waiting' ? .66 : 1.34, 1);
          blade.translateY(-blade.scale.y * 0.88);
          flex(0, 0);
          if (f.phase !== 'waiting') {
            const back = f.phase === 'back';
            const growth = Math.min(1, (tick - f.legStart + 1) / 9);
            trail.visible = true;
            const volley = !back && wing?.feathers.some(other => other !== f && other.legStart === f.legStart);
            trail.geometry = volley ? line : gust;
            trail.rotation.y = volley ? .3 * Math.sin(time * 8 + i) : time * (back ? -6 : 6) + i * 2.4;
            const size = back ? .63 : .95;
            trail.scale.set(size, growth * size, size);
          }
          continue;
        }

        // Anchor the vane in its socket until it peels away. The frame always stays on the back.
        const frame = frames[i % 2];
        const socket = sockets[n];
        const offset = socket.length * 0.53;
        blade.position.set(side * (hub.x + Math.sin(socket.angle) * offset),
          hub.y + Math.cos(socket.angle) * offset, 0).applyQuaternion(frame.quaternion).add(frame.position);
        blade.rotation.set(0, 0, -side * socket.angle);
        blade.quaternion.premultiply(frame.quaternion);
        blade.scale.set(side * (1.09 - 0.08 * n), (socket.reach - offset) / 1.14, 1);
        const index = i - (wing?.feathers.length ?? 0);
        if (wing && index >= 0 && index < armed) {
          const angle = (index - (armed - 1) / 2) * featherSpacing;
          const progress = Math.min(1, Math.max(0, (tick - wing.pressed! - 15 * index) / 9));
          const sweep = Math.sin(progress * Math.PI);
          const ease = progress * progress * (3 - 2 * progress);
          target.set(1.7 * Math.sin(angle), 1.45, 1.7 * Math.cos(angle));
          blade.position.lerp(target, ease);
          blade.position.x += side * sweep * 0.9;
          blade.position.y += sweep * 0.65;
          rotation.setFromEuler(facing.set(Math.PI/2, angle, 0, 'YXZ'));
          blade.quaternion.slerp(rotation, ease);
          blade.scale.lerp(target.set(side * 1.12, 1.36, 1), ease);
          flex(phase, 1 - ease);
        } else {
          flex(phase, 1);
        }
      }
    },
    dispose() {
      tornadoes.dispose();
      frameGeometry.dispose();
      for (const { blade } of blades) blade.geometry.dispose();
      ink.dispose();
      wind.dispose();
      gust.dispose();
      line.dispose();
    },
  };
}

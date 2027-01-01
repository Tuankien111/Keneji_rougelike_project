import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Euler, Float32BufferAttribute, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, Quaternion, Vector3,
} from 'three';
import { createTornadoes } from './tornado';
import { hub, sockets, wingFrameGeometry } from './wing-frame';
import { windCurrents } from './wind-currents';
import { capacity, chargeSize, featherSpacing, featherSpeed, gustFadeTicks, gustSkill } from '../modules/wind';
import type { Feather, Wing } from '../modules/wind';
import type { PlayerEntity } from '../modules/player';
import { simulationConfig } from '../game/config';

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

const trailLength = 4.3;
const fadeTicks = 14;
const burstTicks = 18;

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
  const currents = windCurrents(root);
  const blades = Array.from({ length: capacity }, () => {
    const { geometry, flex } = createVane();
    const blade = new Mesh(geometry, ink);
    blade.name = 'Aero feather';
    blade.frustumCulled = false;
    root.add(blade);
    return { blade, flex, landed: null as null | { feather: Feather; tick: number } };
  });
  const coreShape = new IcosahedronGeometry(1, 1);
  const coreInk = new MeshBasicMaterial({ color: 0xc9ffe8, transparent: true, opacity: 0.42, depthWrite: false });
  const cores: Mesh[] = [];
  let volley: null | { tick: number; x: number; z: number; angle: number; count: number } = null;

  // Wind spirals in from the floor as feathers gather. A full charge closes a bright collar around them.
  function gather(time: number, armed: number, held: number) {
    const power = Math.min(1, held / 12);
    // Three strokes at a time keep the spiral even on every side of Keneji.
    for (let i = 0; i < 9; i++) {
      const ring = Math.floor(i / 3);
      const travel = (time * 1.15 + ring / 3) % 1 * 1.6;
      currents.stroke({ x: 0, y: 0.12, z: 0, yaw: (i + ring / 3) * Math.PI * 2 / 3 - 3.5 * (travel - 0.8) + time * 6 },
        { span: 3.5, from: 2.7, to: 0.62, rise: 1.25 },
        { width: 0.36 + 0.03 * armed, opacity: power * 0.92, travel, seed: i });
    }
    if (armed < capacity) return;
    for (const side of [0, 1]) {
      currents.stroke({ x: 0, y: 1.05, z: 0, yaw: side * Math.PI + time * 9 },
        { span: 2.6, from: 1.02, to: 1.12, rise: 0.2 }, { width: 0.36, opacity: 0.9, travel: 3, seed: side + 9 });
    }
  }

  // The front follows the fan's direction. Loose strokes curl off behind Keneji.
  function release(burst: NonNullable<typeof volley>, x: number, z: number, yaw: number, age: number) {
    const fade = (1 - age) ** 0.8;
    const spread = (burst.count - 1) * featherSpacing + 0.9;
    const reach = 1 + 3.1 * (1 - (1 - age) ** 2);
    for (const [i, scale] of [1, 0.72].entries()) {
      currents.stroke({ x, y: 0.72 - i * 0.2, z, yaw }, { span: spread, from: reach * scale, to: reach * scale, rise: 0 },
        { width: 0.95 * (1 - 0.5 * age), opacity: fade * (1 - i * 0.3), travel: 3, seed: i });
    }
    for (let i = 0; i < 5; i++) {
      const radius = 0.7 + 2.1 * age;
      currents.stroke({ x, y: 0.3 + 0.2 * (i % 3), z, yaw: yaw + Math.PI + (i - 2) * 0.72 },
        { span: 1.5, from: radius, to: radius + 0.75, rise: 0.4 }, { width: 0.5, opacity: fade * 0.85, travel: 0.4 + age * 0.9, seed: i + 4 });
    }
  }
  // A tumbling ball of bands around a pale core. It bursts outwards where it stops.
  function gusts(wing: Wing | undefined, local: (x: number, z: number) => { x: number; z: number },
    facing: number, time: number, tick: number) {
    const flying = wing?.gusts ?? [];
    while (cores.length < flying.length) {
      const core = new Mesh(coreShape, coreInk);
      core.name = 'Aero gust';
      root.add(core);
      cores.push(core);
    }
    for (const [i, core] of cores.entries()) {
      const gust = flying[i];
      core.visible = !!gust;
      if (!gust) continue;
      const at = local(gust.position.x, gust.position.z);
      const burst = gust.burst === null ? 0 : (tick - gust.burst) / gustFadeTicks;
      const radius = gustSkill.radius * Math.min(1, (tick - gust.start + 3) / 8);
      const fade = 1 - burst;
      core.position.set(at.x, 1, at.z);
      core.rotation.set(time * 9, time * 13, 0);
      core.scale.setScalar(radius * 0.62 * fade + 0.01);
      for (let n = 0; n < 5; n++) {
        const height = (n - 2) / 2.6;
        const reach = radius * Math.sqrt(1 - height * height) * (1 + burst * 1.9);
        currents.stroke({ x: at.x, y: 1 + height * radius, z: at.z, yaw: time * 15 + n * 2.1 },
          { span: 3.6, from: reach, to: reach * 0.82, rise: 0.12 }, { width: 0.5, opacity: fade, travel: 3, seed: n + 12 });
      }
      if (gust.burst === null) currents.trail(at.x, 1, at.z, gust.angle - facing,
        Math.min(4.6, 0.4 + (tick - gust.start) * gustSkill.speed / 60), 1.5, 0.95, 7);
    }
  }

  return {
    root,
    update(time: number, wing?: Wing, player?: PlayerEntity, tick = 0) {
      tornadoes.update(wing, player, tick);
      const beat = Math.min(1, (tick - (wing?.flap ?? -Infinity)) / 20);
      const stroke = Math.sin(beat * Math.PI) * Math.cos(beat * Math.PI * 1.6);
      const armed = wing?.pressed != null ? chargeSize(wing, tick) : 0;
      const cos = Math.cos(player?.facing ?? 0), sin = Math.sin(player?.facing ?? 0);
      const local = (x: number, z: number) => {
        const dx = x - player!.position.x, dz = z - player!.position.z;
        return { x: dx * cos - dz * sin, z: dx * sin + dz * cos };
      };
      if (player) gusts(wing, local, player.facing, time, tick);
      const shot = wing?.feathers.at(-1);
      if (wing && player && shot && shot.phase !== 'back' && shot.legStart !== volley?.tick) {
        const fan = wing.feathers.filter(f => f.legStart === shot.legStart);
        if (fan.length > 1) {
          volley = { tick: shot.legStart, x: player.position.x, z: player.position.z,
            angle: (fan[0].angle + shot.angle) / 2, count: fan.length };
        }
      }
      if (volley && player) {
        const age = (tick - volley.tick) / burstTicks;
        const { x, z } = local(volley.x, volley.z);
        if (age >= 0 && age < 1) release(volley, x, z, volley.angle - player.facing, age);
      }
      if (armed && wing) gather(time, armed, tick - wing.pressed!);
      const moving = player && (player.movement.x || player.movement.z);
      for (const frame of frames) {
        const side = frame.scale.x;
        const flap = Math.sin(time * 3.8);
        frame.rotation.set(-0.18 - (moving ? 0.21 : 0), side * (0.28 + 0.14 * flap + 1.36 * stroke), side * (0.09 * flap + 0.48 * stroke), 'YXZ');
      }
      for (const [i, slot] of blades.entries()) {
        const { blade, flex } = slot;
        const f = wing?.feathers[i];
        const side = i % 2 ? -1 : 1;
        const n = Math.floor(i / 2);
        const phase = time * 3.8 - n * 0.56;
        if (f && player) {
          const at = local(f.position.x, f.position.z);
          blade.position.set(at.x, f.phase === 'waiting' ? 0.38 : 0.84, at.z);
          blade.rotation.set(Math.PI / 2, f.angle - player.facing, 0, 'YXZ');
          blade.scale.set(f.phase === 'waiting' ? 1.32 : 1.89, f.phase === 'waiting' ? .66 : 1.34, 1);
          blade.translateY(-blade.scale.y * 0.88);
          flex(0, 0);
          if (f.phase !== 'waiting') {
            slot.landed = { feather: f, tick };
            const back = f.phase === 'back';
            const flown = (tick - f.legStart + 1) * featherSpeed[f.phase] * simulationConfig.stepSeconds;
            // Neighbours leave from one point, so let each coil widen as the fan opens.
            const fan = !back && wing!.feathers.some(other => other !== f && other.legStart === f.legStart);
            const girth = back ? 0.62 : fan ? Math.min(0.92, 0.36 + flown * featherSpacing * 0.62) : 1.08;
            currents.trail(at.x, 0.88, at.z, f.angle - player.facing,
              Math.min(back ? 2.7 : trailLength, 0.35 + flown), girth, back ? 0.72 : 1, i * 2.4);
          } else if (slot.landed?.feather === f) {
            // Let the last coils catch up with a feather that has stopped.
            const age = (tick - slot.landed.tick) / fadeTicks;
            if (age < 1) currents.trail(at.x, 0.88 - 0.4 * age, at.z, f.angle - player.facing,
              trailLength * (1 - age) ** 2 + 0.2, 0.9 + 0.5 * age, (1 - age) * 0.8, i * 2.4);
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
          const reach = 1.7 + 1.18;
          currents.trail(reach * Math.sin(angle), 1.47, reach * Math.cos(angle), angle, 1.15 + 0.12 * armed, 0.34, ease * 0.8, i * 2.4);
        } else {
          flex(phase, 1);
        }
      }
      currents.finish(time);
    },
    dispose() {
      tornadoes.dispose();
      frameGeometry.dispose();
      for (const { blade } of blades) blade.geometry.dispose();
      ink.dispose();
      wind.dispose();
      coreShape.dispose();
      coreInk.dispose();
      currents.dispose();
    },
  };
}

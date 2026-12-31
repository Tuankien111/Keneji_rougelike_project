import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Vector3,
} from 'three';
import type { GameState } from '../game/contracts';
import { dragonSkill } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';
import { frostSeal } from './frost-seal';

type Triple = [number, number, number];
const joints = 30, sides = 6;
const flightLength = 7.6, coilLength = 3.9;
const deep = new Color(0x123c9c), pale = new Color(0xf1ffff);
const scales = [0xc9fbff, 0x4cc4f7, 0x1c63c4, 0x123c9c, 0x1f74d4, 0x6fdcff].map(hex => new Color(hex));

// The body is rebuilt every frame. Only its colours stay fixed.
function bodyGeometry() {
  const colors: number[] = [];
  const paint = (color: Color) => colors.push(color.r, color.g, color.b);
  for (let joint = 1; joint < joints; joint++) {
    for (let side = 0; side < sides; side++) {
      const base = scales[side].clone().lerp((joint + side) % 2 ? pale : deep, (joint * 7 + side * 3) % 5 * .07);
      const shade = base.clone().lerp((joint + side) % 3 ? deep : pale, .2);
      for (let i = 0; i < 3; i++) paint(base);
      for (let i = 0; i < 3; i++) paint(shade);
    }
    paint(scales[1]);
    paint(scales[1]);
    paint(pale);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(colors.length), 3).setUsage(DynamicDrawUsage));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

function headGeometry() {
  const points: number[] = [], colors: number[] = [];
  function face(color: Color, ...corners: Triple[]) {
    for (let i = 2; i < corners.length; i++) {
      for (const corner of [corners[0], corners[i - 1], corners[i]]) {
        points.push(...corner);
        colors.push(color.r, color.g, color.b);
      }
    }
  }
  function jaw([backWidth, backTop, backBottom]: Triple, [width, top, bottom]: Triple, drop: number, tints: number[]) {
    const back: Triple[] = [[-backWidth, backTop, -.35], [backWidth, backTop, -.35], [backWidth, backBottom, -.35], [-backWidth, backBottom, -.35]];
    const front: Triple[] = [[-width, top - drop, 1.12], [width, top - drop, 1.12], [width, bottom - drop, 1.12], [-width, bottom - drop, 1.12]];
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      face(scales[tints[i]], back[i], back[next], front[next], front[i]);
    }
    face(scales[1], ...front);
  }
  function spike([x, y, z]: Triple, tip: Triple, size: number) {
    const base: Triple[] = [[x - size, y, z], [x, y + size, z], [x + size, y, z], [x, y - size, z]];
    for (let i = 0; i < 4; i++) face(i % 2 ? scales[0] : pale, base[i], base[(i + 1) % 4], tip);
  }
  jaw([.4, .44, .06], [.17, .26, .06], 0, [0, 1, 3, 1]);
  jaw([.3, -.02, -.24], [.12, .02, -.1], .42, [2, 4, 3, 4]);
  for (const side of [-1, 1]) {
    spike([side * .22, .4, -.1], [side * .5, .95, -1.35], .13);
    spike([side * .36, .24, -.12], [side * 1.02, .42, -1.12], .12);
    spike([side * .32, 0, -.15], [side * .86, -.2, -.9], .1);
    spike([side * .1, .3, .72], [side * .12, .62, .42], .07);
    for (const z of [.42, .68, .92]) {
      spike([side * .2, .07, z], [side * .19, -.16, z + .03], .05);
      spike([side * .15, -.24 - z * .16, z], [side * .15, -.04 - z * .16, z + .02], .04);
    }
    face(new Color(0xffffff), [side * .36, .34, .1], [side * .3, .37, .42], [side * .34, .22, .3]);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

/** Three dragons circle Galacier while they wait, then follow the capsule that deals their damage. */
export function iceDragons(ground: Group) {
  const material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const head = headGeometry();
  const portal = frostSeal(true);
  portal.name = 'Dragon portal';
  portal.rotation.set(-.35, 0, 0);
  ground.add(portal);
  const pool: { root: Group; body: BufferGeometry; face: Mesh }[] = [];
  let used = 0;
  const spine = Array.from({ length: joints }, () => new Vector3());
  const along = new Vector3(), across = new Vector3(), over = new Vector3();
  const up = new Vector3(0, 1, 0), forward = new Vector3(0, 0, 1);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), tip = new Vector3();

  function draw(path: (distance: number, out: Vector3) => void, length: number, size: number) {
    if (used === pool.length) {
      const root = new Group();
      root.name = 'Ice dragon';
      const body = bodyGeometry();
      const tube = new Mesh(body, material);
      tube.frustumCulled = false;
      const face = new Mesh(head, material);
      root.add(tube, face);
      ground.add(root);
      pool.push({ root, body, face });
    }
    const { root, body, face } = pool[used++];
    root.visible = true;
    for (let i = 0; i < joints; i++) path(i / (joints - 1) * length, spine[i]);
    const position = body.getAttribute('position');
    let vertex = 0;
    const put = (point: Vector3) => position.setXYZ(vertex++, point.x, point.y, point.z);
    function rim(joint: number, side: number, out: Vector3) {
      const t = joint / (joints - 1);
      const radius = .4 * size * Math.min(1, .72 + t * 2.4) * (1 - t) ** .62;
      along.copy(spine[Math.max(0, joint - 1)]).sub(spine[Math.min(joints - 1, joint + 1)]);
      if (along.lengthSq() < 1e-8) along.copy(forward);
      across.crossVectors(up, along.normalize());
      if (across.lengthSq() < 1e-6) across.set(1, 0, 0);
      across.normalize();
      over.crossVectors(along, across);
      const angle = side * Math.PI * 2 / sides + Math.PI / sides;
      out.copy(spine[joint]).addScaledVector(across, Math.sin(angle) * radius).addScaledVector(over, Math.cos(angle) * radius);
    }
    for (let joint = 1; joint < joints; joint++) {
      for (let side = 0; side < sides; side++) {
        rim(joint - 1, side, a);
        rim(joint - 1, side + 1, b);
        rim(joint, side, c);
        rim(joint, side + 1, d);
        for (const corner of [a, b, c, c, b, d]) put(corner);
      }
      rim(joint - 1, sides - .5, a);
      rim(joint, sides - .5, b);
      // Joints still inside the portal collapse, including their fin.
      const open = spine[joint - 1].distanceTo(spine[joint]) >= 1e-3;
      tip.copy(b);
      if (open) tip.addScaledVector(over, size * (.34 + .24 * (joint % 3)) * (1 - joint / joints) ** .4).addScaledVector(along, -.34 * size);
      for (const corner of [a, b, tip]) put(corner);
    }
    position.needsUpdate = true;
    along.copy(spine[0]).sub(spine[1]);
    if (along.lengthSq() < 1e-8) along.copy(forward);
    face.position.copy(spine[0]);
    face.scale.setScalar(size * 1.05);
    const heading = ground.localToWorld(along).sub(ground.localToWorld(a.set(0, 0, 0))).normalize();
    face.lookAt(face.getWorldPosition(tip).add(heading));
  }

  return { update(player: PlayerEntity, { tick, timeSeconds: time }: GameState, still: boolean) {
    used = 0;
    const { dragons, flights } = player.caster!;
    const { x, z } = player.position;
    const last = flights.at(-1);
    const presence = dragons ? Math.min(1, (tick - dragons.start + 1) / 12, (dragons.end - tick) / 20)
      : last ? Math.max(0, 1 - (tick - last.start) / 24) : 0;
    portal.visible = presence > 0;
    if (portal.visible) {
      portal.position.set(x, 1.95, z - 1.15);
      portal.scale.setScalar(1.75 * presence);
      portal.rotation.z = still ? 0 : time * .8;
      portal.material.uniforms.charge.value = .95 * presence;
    }
    if (dragons) {
      const orbit = 2.35;
      for (let slot = dragonSkill.count - dragons.left; slot < dragonSkill.count; slot++) {
        const lead = (still ? 0 : time * 1.5) + slot * Math.PI * 2 / dragonSkill.count;
        draw((distance, out) => {
          const angle = lead - distance / orbit;
          const emerge = Math.max(0, Math.min(1, (tick - dragons.start + 1) / 26 * 1.6 - distance / coilLength * .6));
          out.set(x + Math.sin(angle) * orbit * emerge,
            1.75 + .5 * Math.sin(angle * 2 + slot * 2) + .3 * (1 - emerge), z + Math.cos(angle) * orbit * emerge * .86);
        }, coilLength, .86 * Math.min(1, presence * 1.4));
      }
    }
    for (const flight of flights) {
      const dx = flight.to.x - flight.from.x, dz = flight.to.z - flight.from.z;
      const range = Math.hypot(dx, dz) || .01;
      const front = (tick - flight.start + 1) / flight.ticks * range;
      const ux = dx / range, uz = dz / range;
      const bend = [0, 1, -1][flight.slot] ?? 0;
      draw((distance, out) => {
        const travelled = Math.max(0, Math.min(range, front - distance));
        const t = travelled / range;
        const arc = Math.sin(t * Math.PI);
        const wave = still ? 0 : Math.sin(travelled * 1.25 - time * 9 + flight.slot * 2) * .34 *
          Math.min(1, travelled, (range - travelled) * 1.2);
        const offset = bend * arc * Math.min(1.7, range * .17) + wave;
        out.set(flight.from.x + ux * travelled - uz * offset,
          1.7 + arc * .75 - 1.35 * t ** 3 + wave * .5, flight.from.z + uz * travelled + ux * offset);
      }, flightLength, 1.35);
    }
    for (let i = used; i < pool.length; i++) pool[i].root.visible = false;
  }, dispose() {
    for (const { body } of pool) body.dispose();
    for (const resource of [head, material, portal.geometry, portal.material]) resource.dispose();
  } };
}

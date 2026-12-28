import {
  BufferGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
  Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, RingGeometry, Shape, Vector3,
  type Material, type Object3D,
} from 'three';
import { progress, type Kharvex, type Footprint } from '../game/kharvex';
import type { EntityView } from './entities';
import { combatMotion } from './impact';

type V = [number, number, number];
const up = new Vector3(0, 1, 0);

function group(parent: Object3D, x = 0, y = 0, z = 0) {
  const node = new Group();
  parent.add(node);
  node.position.set(x, y, z);
  return node;
}

export function createKharvexView(): EntityView {
  const root = new Group();
  root.name = 'Kharvex · Đao Dực';
  const body = group(root);
  const black = new MeshStandardMaterial({ color: 0x152034, metalness: .3 });
  const shell = new MeshStandardMaterial({ color: 0x17847c, flatShading: true });
  const jade = new MeshStandardMaterial({ color: 0x45d8ba, flatShading: true });
  const brass = new MeshStandardMaterial({ color: 0xf9a546, flatShading: true });
  const glow = (color: number, opacity = 1) => new MeshBasicMaterial({
    color, transparent: opacity < 1, opacity, side: DoubleSide, depthWrite: opacity === 1,
  });
  const eyes = glow(0xfffaaf);
  const joint = glow(0xff8a34);
  const gem = new OctahedronGeometry();
  const spike = new ConeGeometry(1, 1, 5);
  const rod = new CylinderGeometry(.67, 1, 1, 6);
  function mesh(parent: Object3D, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) {
    const part = new Mesh(geo, mat);
    part.position.set(x, y, z);
    part.castShadow = mat instanceof MeshStandardMaterial;
    parent.add(part);
    return part;
  }
  function plate(parent: Object3D, mat: Material, p: V, size: V) {
    const part = mesh(parent, gem, mat, ...p);
    part.scale.set(...size);
    return part;
  }
  function limb(parent: Object3D, mat: Material, a: V, b: V, width: number, pointed = false) {
    const dir = new Vector3(...b).sub(new Vector3(...a));
    const part = mesh(parent, pointed ? spike : rod, mat);
    part.position.set(...a).addScaledVector(dir, .5);
    part.scale.set(width, dir.length(), width);
    part.quaternion.setFromUnitVectors(up, dir.normalize());
    return part;
  }
  // The carapace tapers into overlapping segments behind the raised thorax.
  plate(body, black, [0, 1.43, -.1], [1.08, .88, 1.44]);
  for (let i = 0; i < 4; i++) {
    plate(body, i === 3 ? brass : shell, [0, 1.6 - i * .19, -.6 - i * .49], [.96 - .14 * i, .69 - .08 * i, .95]);
    plate(body, jade, [0, 2.19 - i * .26, -.62 - i * .49], [.19, .17, .49]);
  }
  plate(body, shell, [0, 1.97, .2], [1.19, .93, .98]);
  const head = group(body, 0, 2.6, .65);
  plate(head, black, [0, 0, .14], [.91, .58, .83]);
  plate(head, jade, [0, .29, .1], [.98, .42, .86]);
  plate(head, brass, [0, .58, .12], [.23, .28, .82]);
  limb(head, shell, [0, .05, .52], [0, -.34, 1.17], .36, true);
  function forged(points: number[][], depth: number) {
    const path = new Shape();
    points.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
    return new ExtrudeGeometry(path, { depth, bevelThickness: .026, bevelSize: .026, bevelSegments: 1 });
  }
  // In local XY the blade curls back towards the centre line.
  const sickle = forged([[0, 0], [.3, .4], [.37, 1.14], [.07, 1.81], [-.68, 2.32],
    [-.22, 1.59], [-.16, 1.1], [-.34, 1.24], [-.19, .66], [-.3, .76]], .18);
  const edge = forged([[.04, .1], [.24, .48], [.29, 1.12], [.03, 1.74], [-.54, 2.19],
    [-.13, 1.6], [.01, 1.05]], .02);
  const sides = [-1, 1].map(sign => {
    const half = group(body);
    half.scale.x = sign;
    const mask = group(head);
    mask.scale.x = sign;
    plate(mask, joint, [.57, .13, .46], [.42, .27, .32]);
    plate(mask, eyes, [.53, .19, .64], [.28, .16, .2]).rotation.z = .46;
    limb(mask, black, [.25, .36, .13], [.92, 1.02, -.83], .07);
    limb(mask, brass, [.92, 1.02, -.83], [1.38, 1.4, -1.51], .105, true);
    limb(mask, brass, [.41, -.19, .58], [.2, -.46, 1.1], .14, true);
    const legs = [-1, 0, 1].map(i => {
      const leg = group(half, .37, 1.03, i * .63);
      const knee: V = [1.07, .24, i * .52];
      limb(leg, black, [0, 0, 0], knee, .18);
      plate(leg, shell, knee, [.32, .35, .45]);
      limb(leg, jade, knee, [1.45, .61, i * .81], .16, true);
      limb(leg, black, knee, [1.61, -1.04, i * .95], .2, true);
      return leg;
    });
    const wing = group(half, .59, 2.11, -.36);
    const amber = glow(0xe78832, .74);
    for (const i of [0, 1]) {
      const leaf = group(wing);
      leaf.rotation.y = -.28 * i;
      const tip: V = [.46, .58, -3.65 + i * .86];
      plate(leaf, amber, [.22, .33, tip[2] / 2], [.56, .11, -tip[2] / 2]).rotation.x = .16;
      limb(leaf, brass, [0, 0, 0], tip, .071);
      limb(leaf, black, [.68, .33, -1.32], tip, .067, true);
      for (let j = 1; j < 4; j++) limb(leaf, brass, [.12 * j, .13 * j, tip[2] * j / 5],
        [.53, .15 * j, tip[2] * (j + 1) / 5], .032, true);
    }
    const shoulder = group(half, .92, 2.05, .19);
    plate(shoulder, black, [0, 0, 0], [.65, .68, .65]);
    plate(shoulder, joint, [.05, .25, .05], [.47, .54, .46]);
    limb(shoulder, shell, [.21, .09, 0], [1.16, .81, -.92], .39, true);
    const arm = group(shoulder);
    limb(arm, shell, [0, 0, 0], [1.08, -.51, .88], .39);
    plate(arm, brass, [1.08, -.51, .88], [.34, .39, .39]);
    const blade = group(arm, 1.08, -.51, .88);
    const hot = glow(0x7dfae3);
    mesh(blade, sickle, black, 0, 0, -.09);
    for (const z of [-.133, .109]) mesh(blade, edge, hot, 0, 0, z);
    return { sign, legs, wing, arm, blade, hot, amber };
  });

  const disc = new CircleGeometry(1, 48);
  const shadow = mesh(root, disc, glow(0x040a10, .55), 0, .046, 0);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.64, 1.28, 1);
  // Reuse local vertices for the locked area and the fading trace of the previous hit.
  function trace(flash: boolean) {
    const node = group(root);
    const fill = glow(flash ? 0xffcf6d : 0xff3d25, .3);
    const line = glow(flash ? 0xfffaca : 0xff9c47, .96);
    const ring = mesh(node, new RingGeometry(.93, 1, 48), line, 0, .014, 0);
    ring.rotation.x = -Math.PI / 2;
    const danger = glow(0xff4424, .44);
    const spot = mesh(node, disc, danger);
    spot.rotation.x = -Math.PI / 2;
    const band = (material: Material, edge: boolean) => {
      const geo = new BufferGeometry();
      const positions = new Float32BufferAttribute(new Float32Array(33 * 6), 3);
      geo.setAttribute('position', positions);
      const indices = [];
      for (let i = 0; i < 64; i += 2) indices.push(i, i+1, i+2, i+2, i+1, i+3);
      geo.setIndex(indices);
      const strip = mesh(node, geo, material, 0, edge ? .013 : 0, 0);
      strip.frustumCulled = false;
      return (a: Footprint, fraction: number) => {
        for (let i = 0; i <= 32; i++) {
          const u = i / 16 - 1;
          const end = a.length * fraction;
          const start = edge ? Math.max(0, end - .095) : 0;
          if (a.shape === 'arc') {
            const theta = a.angle + u * a.spread;
            positions.setXYZ(i*2, Math.sin(theta)*start, 0, Math.cos(theta)*start);
            positions.setXYZ(i*2+1, Math.sin(theta)*end, 0, Math.cos(theta)*end);
          } else {
            positions.setXYZ(i*2, u*a.width/2, 0, start);
            positions.setXYZ(i*2+1, u*a.width/2, 0, end);
          }
        }
        positions.needsUpdate = true;
      };
    };
    const area = band(fill, false), border = band(line, true), sweep = band(line, true);
    const rails = [-1, 1].map(() => mesh(node, rod, line));
    return (boss: Kharvex, alpha: number, a?: Footprint, start = boss.start, facing = boss.facing) => {
      node.visible = !!a;
      if (!a) return;
      const dx = start.x - boss.position.x, dz = start.z - boss.position.z;
      node.position.set(dx*Math.cos(boss.facing)-dz*Math.sin(boss.facing), flash ? .14 : .084,
        dz*Math.cos(boss.facing)+dx*Math.sin(boss.facing));
      node.rotation.y = facing - boss.facing;
      const landing = a.shape === 'lane' && a.landing;
      ring.visible = spot.visible = landing;
      if (landing) {
        danger.opacity = flash ? alpha * .55 : .36 + .27 * alpha;
        ring.position.z = spot.position.z = a.length;
        ring.scale.setScalar(a.width / 2);
        spot.scale.setScalar(a.width / 2);
      }
      fill.opacity = flash ? .57 * alpha : landing ? .08 : .26 + .19 * alpha;
      line.opacity = flash ? alpha : .95;
      if (!flash) line.color.setHex(alpha > .78 ? 0xfff4bf : 0xff8942);
      area(a, 1);
      border(a, 1);
      sweep(a, alpha);
      rails.forEach((rail, i) => {
        const s = i * 2 - 1;
        const angle = a.shape === 'arc' ? a.angle + s * a.spread : 0;
        rail.rotation.set(Math.PI / 2, angle, 0, 'YXZ');
        rail.scale.set(.042, a.length, .042);
        rail.position.set(a.shape === 'lane' ? a.width * s / 2 : Math.sin(angle)*a.length/2,
          .02, Math.cos(angle)*a.length/2);
      });
    };
  }
  const warning = trace(false), burst = trace(true);
  return {
    root,
    update(entity, state) {
      const b = entity as Kharvex;
      const t = progress(b), still = combatMotion?.matches;
      const stage = b.stage, jump = stage === 'pounce', side = stage === 'side';
      const raised = stage === 'chop', embedded = stage === 'stuck';
      const attacking = stage === 'first' || stage === 'second' || stage === 'hook';
      const open = embedded || stage === 'recover';
      const breath = still ? 0 : Math.sin(state.timeSeconds * 4);
      const lift = side ? .58 * Math.sin(t * Math.PI) : jump && t > .8 ? Math.sin((t-.8)*5*Math.PI) : 0;
      body.position.y = lift + .035 * breath;
      body.rotation.x = embedded ? .34 : jump ? .25 * Math.min(1,t*2) : raised ? -.13 : 0;
      head.rotation.x = jump ? .42 * t : open ? .22 : -.09;
      joint.color.setHex(open ? 0xa1ffea : b.phase === 3 ? 0xff3f20 : 0xff9527);
      for (const { sign, arm, blade, wing, hot, legs, amber } of sides) {
        const active = raised || attacking && sign === b.side;
        const swing = active ? Math.max(0, (t - .79) / .21) ** 2 : 0;
        const flap = side && b.side === sign;
        amber.color.setHex(flap ? 0xffed7c : 0xe78832);
        wing.rotation.y = flap ? -1.37 : open ? -.2 : -.49 - .09*b.phase - breath*.056;
        wing.rotation.x = flap ? .24 : -.26;
        hot.color.setHex(active ? t > .78 ? 0xffffbe : 0xff7935 : embedded ? 0x559e98 : 0x8effef);
        arm.rotation.y = raised ? -.98 : embedded ? -1.06 : active ? .18 : -.17;
        arm.rotation.x = active ? -.45 - .28*t : embedded ? .22 : .18;
        blade.rotation.x = active ? .5 - .36*t : embedded ? 2.47 : jump ? 2.1 : 1.41;
        arm.rotation.x += swing * 1.04;
        if (active && !raised) arm.rotation.y -= 1.3 * swing;
        blade.rotation.x += swing * 1.64;
        blade.rotation.z = raised ? .27 : active ? -.39 : .22;
        legs.forEach((leg, i) => {
          leg.rotation.z = jump ? .2*t : 0;
          leg.rotation.y = stage === 'hunt' && !still ? .27*Math.sin(state.timeSeconds*20+i*3+sign) : 0;
        });
      }
      warning(b, t, b.area);
      burst(b, 1 - (b.impact?.age ?? 0)/.19, b.impact?.area, b.impact?.start, b.impact?.facing);
    },
    dispose() {
      const resources = new Set<BufferGeometry | Material>();
      root.traverse(child => {
        if (child instanceof Mesh) {
          resources.add(child.geometry);
          resources.add(child.material);
        }
      });
      resources.forEach(r => r.dispose());
    },
  };
}

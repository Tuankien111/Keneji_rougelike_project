import type { Form } from '../game/elements';
import type { Caster } from '../modules/casting';
import {
  BoxGeometry, CatmullRomCurve3, ConeGeometry, TubeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Shape, SphereGeometry, Vector3,
} from 'three';
import type { BufferGeometry, Material } from 'three';

type Dimensions = [number, number, number];
const up = new Vector3(0, 1, 0);
const down = new Vector3(0, -1, 0);

function createModelParts() {
  const materials = new Set<Material>();
  const geometries: BufferGeometry[] = [];

  function part(parent: Group, geometry: BufferGeometry, at: Dimensions, material: Material) {
    geometries.push(geometry);
    materials.add(material);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function box(parent: Group, size: Dimensions, at: Dimensions, material: Material) {
    return part(parent, new BoxGeometry(...size), at, material);
  }

  function plate(parent: Group, [width, height, depth]: Dimensions, at: Dimensions, material: Material) {
    const x = width / 2;
    const y = height / 2;
    const cut = Math.min(x, y) * 0.42;
    const shape = new Shape();
    shape.moveTo(-x + cut, -y);
    shape.lineTo(x - cut, -y);
    shape.lineTo(x, -y + cut);
    shape.lineTo(x, y - cut);
    shape.lineTo(x - cut, y);
    shape.lineTo(-x + cut, y);
    shape.lineTo(-x, y - cut);
    shape.lineTo(-x, -y + cut);
    shape.closePath();
    const geometry = new ExtrudeGeometry(shape, {
      depth, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1, steps: 1,
    });
    geometry.translate(0, 0, -depth / 2);
    return part(parent, geometry, at, material);
  }

  function dispose() {
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
  }

  return { box, plate, part, dispose };
}

const suitFinish = { color: 0x28343d, roughness: 0.95 };
const leatherFinish = { color: 0x7e3b2b, roughness: 0.91 };
const steelFinish = { color: 0x496b76, metalness: 0.4, roughness: 0.54 };
const silverFinish = { color: 0xa0c8cc, metalness: 0.22, roughness: 0.53 };
const lightColor = 0x9bffee;

function buildMjolnirParts() {
  const root = new Group();
  const { box, plate, part, dispose } = createModelParts();
  const suit = new MeshStandardMaterial(suitFinish);
  const leather = new MeshStandardMaterial(leatherFinish);
  const steel = new MeshStandardMaterial(steelFinish);
  const silver = new MeshStandardMaterial(silverFinish);
  const light = new MeshBasicMaterial({ color: lightColor });

  part(root, new CylinderGeometry(0.067, 0.057, 1.06, 8), [0, -0.48, 0], steel);
  part(root, new CylinderGeometry(0.09, 0.09, 0.32, 8), [0, -0.79, 0], leather);
  for (const y of [-0.99, -0.89, -0.69, -0.18]) {
    part(root, new CylinderGeometry(0.099, 0.099, 0.044, 8), [0, y, 0], silver);
  }
  plate(root, [0.83, 0.32, 0.45], [0, 0, 0], steel);
  plate(root, [0.36, 0.39, 0.5], [0, 0, 0], suit);
  for (const side of [-1, 1]) {
    const rune = box(root, [0.15, 0.15, 0.024], [0, 0, 0.28 * side], light);
    rune.name = 'Ấn sấm';
    rune.rotation.z = Math.PI / 4;
    box(root, [0.046, 0.28, 0.025], [0, 0, 0.282 * side], light).rotation.z = -0.38;
    plate(root, [0.15, 0.37, 0.53], [side * 0.43, 0, 0], silver);
    box(root, [0.16, 0.051, 0.48], [side * 0.27, 0.18, 0], light);
    box(root, [0.24, 0.055, 0.028], [side * 0.24, 0.015, 0.242], light);
  }

  return { root, dispose, users: 0 };
}

let sharedMjolnir: ReturnType<typeof buildMjolnirParts> | undefined;

export function createMjolnir() {
  // Each pose owns its transforms. The hand, flight and special trail use the same surfaces.
  const parts = sharedMjolnir ??= buildMjolnirParts();
  parts.users++;
  let disposed = false;
  return {
    root: parts.root.clone(),
    dispose() {
      if (disposed) return;
      disposed = true;
      parts.users--;
      if (parts.users === 0) {
        sharedMjolnir = undefined;
        parts.dispose();
      }
    },
  };
}

export function createKeneji() {
  const root = new Group();
  const torso = new Group();
  const hammer = createMjolnir();
  root.add(torso, hammer.root);

  const { box, part, dispose } = createModelParts();
  const matte = (color: number) => new MeshStandardMaterial({ color, roughness: 0.72 });
  const skin = matte(0xf6af77), hair = matte(0x25171d), shoe = matte(0x202336);
  const armor = matte(0xe83d1b), cap = matte(0xff7511), pants = matte(0x215597);
  const sole = matte(0xfff3df), iris = matte(0x673921), ink = matte(0x161320);
  const gold = matte(0xffcf44), blue = matte(0x36bdff);
  const light = new MeshBasicMaterial({ color: 0xd1ffff });
  const flame = new MeshBasicMaterial({ color: 0xffc449 });
  const ice = new MeshStandardMaterial({ color: 0x7ceafa, emissive: 0x1373ad, roughness: 0.2 });
  armor.emissive.setHex(0xff503b);
  function oval(parent: Group, at: Dimensions, size: Dimensions, mat: Material) {
    const m = part(parent, new SphereGeometry(1, 20, 14), at, mat);
    m.scale.set(...size);
    return m;
  }
  function stroke(parent: Group, points: Dimensions[], radius: number, mat: Material) {
    const path = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    return part(parent, new TubeGeometry(path, 12, radius, 6, false), [0, 0, 0], mat);
  }
  part(torso, new CylinderGeometry(0.305, 0.262, 0.55, 16), [0, 0.35, 0], armor).scale.z = 0.73;
  oval(torso, [0, 0.56, 0], [0.312, 0.115, 0.202], armor);
  oval(torso, [0, 0.61, 0.14], [0.143, 0.111, 0.074], shoe);
  box(torso, [0.028, 0.42, 0.024], [0, 0.31, 0.207], sole);
  box(torso, [0.047, 0.079, 0.036], [0, 0.46, 0.23], gold);
  for (const s of [-1, 1]) {
    stroke(torso, [[0, 0.5, 0.223], [s * 0.13, 0.64, 0.19], [s * 0.23, 0.67, 0.03]], 0.018, sole);
    oval(torso, [s * 0.18, 0.64, -0.065], [0.12, 0.093, 0.15], armor);
  }
  part(torso, new CylinderGeometry(0.27, 0.27, 0.085, 16), [0, 0.056, 0], shoe).scale.z = 0.73;
  box(torso, [0.146, 0.09, 0.037], [0, 0.052, 0.204], sole);
  part(torso, new CylinderGeometry(0.122, 0.13, 0.22, 12), [0, 0.69, 0], skin);

  const face = new Group();
  torso.add(face);
  face.position.set(0, 0.995, 0.028);
  face.rotation.x = -0.11;
  oval(face, [0, 0.027, -0.045], [0.39, 0.401, 0.366], hair);
  oval(face, [0, -0.032, 0.048], [0.36, 0.348, 0.342], skin);
  for (const s of [-1, 1]) {
    oval(face, [0.354 * s, -0.083, 0.045], [0.072, 0.094, 0.061], skin);
    oval(face, [0.36 * s, -0.079, 0.088], [0.039, 0.059, 0.026], matte(0xe78c63));
    oval(face, [s * 0.143, 0, 0.356], [0.079, 0.077, 0.026], sole).rotation.y = s * 0.39;
    oval(face, [s * 0.136, 0, 0.377], [0.046, 0.062, 0.017], iris);
    oval(face, [s * 0.134, -0.003, 0.388], [0.03, 0.044, 0.012], ink);
    oval(face, [s * 0.134 - 0.009, 0.019, 0.4], [0.011, 0.014, 0.005], light);
    stroke(face, [[0.067*s, 0.104, 0.36], [0.145*s, 0.125, 0.324], [0.207*s, 0.105, 0.302]], 0.016, hair);
    oval(face, [s * 0.307, 0.126, 0.113], [0.059, 0.16, 0.13], hair).rotation.z = s * 0.26;
  }
  oval(face, [0, -0.077, 0.387], [0.044, 0.034, 0.035], skin);
  stroke(face, [[-0.117,-0.153,0.345],[-0.034,-0.178,0.359],[0.076,-0.168,0.352],[0.132,-0.134,0.343]],0.01,hair);
  for (let i = -2; i <= 2; i++) {
    const fringe = oval(face, [i * 0.094, 0.205 + 0.022 * (i % 2), 0.297 - Math.abs(i) * 0.026],
      [0.07, 0.135, 0.057], hair);
    fringe.rotation.z = -0.66;
  }
  const hat = new Group();
  face.add(hat);
  hat.rotation.z = 0.06;
  hat.position.y = 0.185;
  part(hat, new SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0, 0], cap).scale.set(0.427, 0.295, 0.422);
  part(hat, new CylinderGeometry(0.424, 0.425, 0.084, 28), [0, 0.004, 0], cap);
  oval(hat, [0, -0.012, -0.397], [0.384, 0.046, 0.327], cap).rotation.x = -0.32;
  oval(hat, [0, 0.296, 0], [0.037, 0.027, 0.037], gold);
  stroke(hat, [[0.05,0.19,0.345],[-0.045,0.096,0.418],[0.042,0.102,0.422],[-0.028,0.004,0.435]],0.019,gold);

  const legs = [-1, 1].map(side => {
    const leg = new Group();
    root.add(leg);
    leg.position.set(side * 0.157, 0.7, 0);
    part(leg, new CylinderGeometry(0.151, 0.113, 0.51, 12), [0,-0.21,0], pants);
    oval(leg,[0,-0.31,0.026],[0.133,0.146,0.117],pants);
    part(leg,new CylinderGeometry(0.143,0.14,0.224,12),[0,-0.5,0],shoe);
    oval(leg,[0,-0.626,0.066],[0.154,0.067,0.232],sole);
    oval(leg,[0,-0.574,0.063],[0.155,0.095,0.225],shoe);
    oval(leg,[0,-0.574,0.214],[0.131,0.072,0.083],sole);
    for (const h of [-0.505,-0.466]) box(leg,[0.174,0.018,0.055],[0,h,0.128],sole);
    return leg;
  });

  const arms = [-1, 1].map(side => {
    const sleeve = new Group(), bracer = new Group(), fist = new Group();
    root.add(sleeve, bracer, fist);
    part(sleeve, new CylinderGeometry(0.117, 0.088, 1.1, 12), [0, -0.49, 0], ink);
    oval(sleeve,[0,0,0],[0.119,0.295,0.117],ink);
    const joint = oval(root,[0,0,0],[0.083,0.084,0.083],skin);
    part(bracer,new CylinderGeometry(0.078,0.07,1,12),[0,-0.5,0],skin);
    part(bracer,new CylinderGeometry(0.1,0.094,0.41,14),[0,-0.77,0],armor);
    oval(fist,[0,0,0],[0.093,0.118,0.094],skin);
    if (side > 0) {
      box(bracer,[0.173,0.36,0.16],[0,-0.67,0],shoe);
      oval(bracer,[0.065,-0.67,0.069],[0.066,0.179,0.056],light);
    }
    const glove = new Group();
    fist.add(glove);
    oval(glove,[0,0,0],[0.207,0.21,0.221],ice);
    for (const x of [-0.105,0,0.105]) {
      part(glove,new ConeGeometry(0.081,0.246,5),[x,0.184,0.054],light).rotation.x=0.34;
      box(glove,[0.085,0.116,0.118],[x,0,0.159],blue);
    }
    return { side, sleeve, bracer, joint, fist, glove };
  });
  const staff = new Group();
  root.add(staff);
  part(staff,new CylinderGeometry(0.048,0.062,1.92,10),[0,0,0],shoe);
  for (const h of [0.75,0.85,-0.89]) part(staff,new CylinderGeometry(0.077,0.077,0.076,10),[0,h,0],gold);
  for (const s of [-1,1]) stroke(staff,[[0,0.77,0],[0.18*s,1,0],[0.146*s,1.26,0]],0.034,cap);
  oval(staff,[0,1.084,0],[0.112,0.174,0.105],flame);
  part(staff,new ConeGeometry(0.105,0.32,7),[0,1.246,0],flame);
  const shoulder = new Vector3();
  const hammerAxis = new Vector3();
  const elbow = new Vector3();
  const hand = new Vector3();
  const limb = new Vector3();

  function placeLimb(segment: Group, from: Vector3, to: Vector3) {
    limb.subVectors(to, from);
    const length = limb.length();
    segment.position.copy(from);
    segment.quaternion.setFromUnitVectors(down, limb.normalize());
    segment.scale.y = length;
  }

  return {
    root,
    setHurt(fade: number) {
      armor.emissiveIntensity = fade * 0.78;
    },
    pose(head: Vector3, yaw: number, lean: number, drop: number, stride: number, hasHammer: boolean, watch = 0,
      form?: Form, cast?: Caster['pose'], tick = 0, charging = false) {
      torso.position.set(0, 0.68 - drop, drop * 1.2);
      torso.rotation.set(lean, yaw, 0, 'YXZ');
      staff.visible = form === 'fire';
      const progress = cast ? Math.min(1, (tick - cast.start) / 21) : 1;
      const swing = Math.sin(progress * Math.PI);
      const slam = cast?.type === 'slam';
      if (slam) torso.rotation.x += 0.55 * swing;
      hammer.root.visible = hasHammer;
      if (hasHammer) {
        hammer.root.position.copy(head);
        // Angle the handle towards Keneji's grip, including overhead and grounded poses.
        hammerAxis.copy(head).sub(shoulder.set(0.29, 1.13 - drop, 0.045 + torso.position.z)).normalize();
        hammer.root.quaternion.setFromUnitVectors(up, hammerAxis);
      }

      for (const [index, leg] of legs.entries()) {
        leg.position.y = 0.69 - drop * 0.65 + Math.max(0, stride * (index === 0 ? 1 : -1)) * 0.11;
        leg.rotation.x = (index === 0 ? stride : -stride) * 0.54 - drop * 1.15;
      }
      for (const { side, sleeve, bracer, joint, fist, glove } of arms) {
        shoulder.set(side * 0.32, 0.55, 0.015).applyQuaternion(torso.quaternion).add(torso.position);
        if (side > 0 && hasHammer) {
          hand.copy(head).addScaledVector(hammerAxis, -0.78);
        } else {
          hand.set(side * 0.36, 0.21, 0.2 + side * stride * 0.16).applyQuaternion(torso.quaternion).add(torso.position);
        }
        glove.visible = form === 'ice';
        if (glove.visible) {
          const hook = cast?.type === (side < 0 ? 'left' : 'right') || cast?.type === 'spire';
          hand.set(side * (0.41 - (hook ? swing * 0.23 : 0)),
            charging ? 1.53 : slam ? 1.11 - swing * 0.77 : 1.07 + (hook ? swing * 0.46 : 0),
            0.36 + (hook || slam ? swing * 0.37 : 0));
        } else if (staff.visible && side > 0) {
          hand.set(0.56, 1.06 + (charging ? 0.32 : 0), 0.23 + swing * 0.21);
          staff.position.copy(hand);
          staff.rotation.set(swing * 0.7,0,-0.15);
        }
        if (watch && side > 0) hand.lerp(limb.set(0.02, 1.19, 0.55), watch);
        fist.position.copy(hand);
        elbow.copy(shoulder).lerp(hand, 0.52).add(limb.set(side * 0.13, -0.11, -0.13));
        joint.position.copy(elbow);
        placeLimb(sleeve, shoulder, elbow);
        placeLimb(bracer, elbow, hand);
      }
    },
    dispose() {
      hammer.dispose();
      dispose();
    },
  };
}

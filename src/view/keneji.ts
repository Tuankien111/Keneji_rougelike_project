import { crystals } from './ice-crystals';
import { sylvaris, titanheart } from './relics';
import type { Fighter } from '../modules/fighter';
import { buildMijonia } from './mijonia';
import { pyroCloak } from './pyro-cloak';
import { createFireStaff } from './fire-staff';
import { simulationConfig } from '../game/config';
import type { Form } from '../game/elements';
import { hookAngle } from '../modules/casting';
import type { Caster, IceHook } from '../modules/casting';
import {
  BoxGeometry, BufferGeometry, Float32BufferAttribute, ConeGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Shape, SphereGeometry, Vector3,
} from 'three';
import type { Material } from 'three';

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

function buildMjolnirParts() {
  const root = new Group();
  const { part, dispose } = createModelParts();
  buildMijonia(root, part);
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

export function createKeneji(previewGrip?: Vector3, pixelBody = false) {
  const root = new Group();
  const torso = new Group();
  const hammer = createMjolnir();
  root.add(torso, hammer.root);

  const { part, plate, box, dispose } = createModelParts();
  const matte = (color: number) => new MeshStandardMaterial({ color, flatShading: true, roughness: 0.76 });
  const suit = matte(0x18283c), panel = matte(0x32435c), boot = matte(0x0b1929);
  const skin = matte(0xd58954), hair = matte(0x151626), fringe = matte(0x303049);
  const armor = matte(0xf48028), trim = matte(0xffce59), mantle = matte(0x9c2b27);
  const light = new MeshBasicMaterial({ color: 0xfff3b5 });
  armor.emissive.setHex(0xff4433);
  armor.emissiveIntensity = 0;
  const inks = [suit, panel, boot, skin, hair, fringe, armor, trim, mantle, light];
  const base = inks.map(ink => ink.color.getHex());
  const palette = {
    grass: [0x208454, 0xffdc70, 0x144d37, 0xe4ff9d],
    earth: [0x86583a, 0xf0963e, 0x523421, 0xffed88],
    storm: [0xff9826, 0xffdc57, 0xb33c21, 0xfffcac],
    wind: [0x16bea0, 0x99ffdb, 0x09635e, 0xcafff2],
    fire: [0xf13428, 0xffa620, 0x870e28, 0xffe259],
    ice: [0x297aed, 0x8cefff, 0x2235a1, 0xe0ffff],
  };
  const rageColors = [0x468ad0, 0x93defb, 0x36699e, 0xc6f6ff, 0x84d8ff, 0xb4ffff, 0xc9faff, 0xffffff, 0x44acef, 0xffffff];
  let outfit = '';
  function recolor(form: Form | undefined, rage: boolean) {
    const key = rage ? 'rage' : form ?? 'base';
    if (key === outfit) return;
    outfit = key;
    const stone = [0x362631, 0x5f4840, 0x231d26, 0x8f684c, 0x4a3228, 0x775039];
    const colors = form === 'earth' ? stone : base;
    inks.forEach((ink, i) => {
      const color = form && i >= 6 ? palette[form][i - 6] : colors[i];
      ink.color.setHex(rage ? rageColors[i] : color);
    });
  }
  // Each horizontal ring defines height, half-width, half-depth and forward offset.
  function sculpt(parent: Group, mat: Material, rings: [number, number, number, number?][]) {
    const mesh = new BufferGeometry();
    const points: number[] = [];
    const indices: number[] = [];
    const rim = [[-0.62,1],[0.62,1],[1,0.4],[1,-0.45],[0.6,-1],[-0.6,-1],[-1,-0.45],[-1,0.4]];
    for (const [y,w,d,z=0] of rings) {
      const start = points.length / 3;
      rim.forEach(([x,depth], i) => {
        points.push(w*x,y,z+d*depth);
        const a = start + i, b = start + (i+1)%8;
        if (start) indices.push(a-8,b-8,a, b-8,b,a);
      });
    }
    const last = points.length / 3 - 8;
    for (let j=1; j<7; j++) indices.push(0,j+1,j, last,last+j,last+j+1);
    mesh.setAttribute('position', new Float32BufferAttribute(points, 3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return part(parent, mesh, [0,0,0], mat);
  }
  function facet(parent: Group, mat: Material, ...corners: Dimensions[]) {
    const mesh = new BufferGeometry();
    mesh.setAttribute('position', new Float32BufferAttribute(corners.flat(), 3));
    const indices = [];
    for (let i=1; i<corners.length-1; i++) indices.push(0,i,i+1,0,i+1,i);
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return part(parent, mesh, [0,0,0], mat);
  }
  sculpt(torso, suit, [[-0.015,0.207,0.137],[0.2,0.204,0.139],[0.52,0.352,0.212],[0.655,0.313,0.158],[0.71,0.12,0.105]]);
  sculpt(torso, armor, [[0.368,0.275,0.18],[0.525,0.362,0.227],[0.632,0.321,0.186],[0.67,0.18,0.144]]);
  for (const side of [-1,1]) {
    facet(torso, trim, [0,0.365,0.21],[0.339*side,0.59,0.156],[0.265*side,0.473,0.203],[0,0.278,0.193]);
    facet(torso, mantle, [0,0.395,0.224],[0.271*side,0.614,0.174],[0,0.657,0.182]);
    for (let i=0;i<3;i++) {
      const y = 0.135+i*0.07, z = 0.15+i*0.019;
      facet(torso,panel, [0,y,z],[0.197*side,y+0.06,z-0.022],[0.207*side,y+0.115,z-0.01],[0,y+0.05,z+0.014]);
    }
  }
  facet(torso, light, [0,0.604,0.239],[-0.061,0.521,0.244],[0,0.427,0.243],[0.061,0.521,0.244]);
  sculpt(torso,boot,[[0.021,0.214,0.159],[0.103,0.212,0.153]]);
  box(torso,[0.143,0.074,0.037],[0,0.066,0.163],trim);
  sculpt(torso,skin,[[0.61,0.106,0.112],[0.82,0.098,0.099]]);
  sculpt(torso,mantle,[[0.624,0.211,0.174],[0.682,0.246,0.174],[0.749,0.157,0.142]]);
  const cape = new Group();
  torso.add(cape);
  cape.position.set(0,0.655,-0.15);
  for (const s of [-1,1]) {
    const outer: Dimensions = [s*0.354,0.044,-0.02], fold: Dimensions = [s*0.235,-0.926,-0.374];
    const hem: Dimensions = [s*0.497,-1.1,-0.237], mid: Dimensions = [0,-0.885,-0.452];
    facet(cape,mantle, [0,0,-0.06],outer,fold,mid);
    facet(cape,armor,outer,[s*0.464,-0.64,-0.12],hem,fold);
    facet(cape,trim,outer,[s*0.41,-0.595,-0.17],fold);
  }
  const face = new Group();
  torso.add(face);
  face.position.set(0,0.892,0.035);
  face.rotation.x = -0.14;
  sculpt(face,skin,[[-0.17,0.067,0.086,0.047],[-0.095,0.129,0.124,0.024],[0.088,0.155,0.142],[0.181,0.123,0.115]]);
  const spikes = new Group();
  face.add(spikes);
  sculpt(spikes,hair,[[0.055,0.158,0.136,-0.026],[0.147,0.18,0.167,-0.01],[0.23,0.134,0.129,-0.044]]);
  for (const s of [-1,1]) {
    facet(face,boot,[0,0.03,0.166],[s*0.158,0.077,0.095],[s*0.13,-0.018,0.125],[0,-0.054,0.165]);
    facet(face,light,[s*0.017,0,0.168],[s*0.118,0.029,0.14],[s*0.083,-0.012,0.15],[s*0.035,-0.017,0.165]);
    facet(spikes,hair,[s*0.152,0.123,0.105],[s*0.174,0.087,-0.097],[s*0.134,-0.086,0.028]);
    facet(face,trim,[s*0.095,0.034,0.146],[s*0.183,0.12,-0.038],[s*0.161,0.042,0.019]);
  }
  facet(face,skin,[-0.027,-0.056,0.149],[0,0.01,0.163],[0.026,-0.054,0.15],[0,-0.064,0.181]);
  box(face,[0.074,0.009,0.01],[0,-0.102,0.149],boot);
  const cloak = pyroCloak();
  const hood = part(face, cloak.hood, [0,0,0], cloak.fabric);
  const robe = part(torso, cloak.cape, [0,0.705,0], cloak.fabric);
  for (let i=-2;i<=2;i++) {
    const spike=part(spikes,new ConeGeometry(0.098,0.246-0.027*Math.abs(i),5),
      [i*0.067,0.192-0.012*Math.abs(i),0.066-0.017*Math.abs(i)],i%2 ? hair : fringe);
    spike.rotation.set(-0.47,0,-0.57+i*0.06);
    spike.scale.z=1.37;
  }
  const legs = [-1,1].map(side => {
    const leg = new Group();
    root.add(leg);
    leg.position.set(side*0.127,0.704,0);
    leg.rotation.z=side*0.152;
    sculpt(leg,suit,[[-0.434,0.069,0.079],[-0.213,0.106,0.099],[0.01,0.112,0.12]]);
    sculpt(leg,boot,[[-0.705,0.091,0.166,0.062],[-0.621,0.085,0.103],[-0.437,0.101,0.102],[-0.346,0.078,0.08]]);
    facet(leg,armor,[-0.084,-0.414,0.105],[0,-0.314,0.119],[0.084,-0.414,0.105],[0,-0.602,0.105]);
    facet(leg,trim,[-0.067,-0.412,0.109],[0,-0.366,0.126],[0.067,-0.412,0.109]);
    return leg;
  });

  const ice = new MeshStandardMaterial({ color: 0x30a5ed, emissive: 0x084994, roughness: 0.18, flatShading: true });
  const frost = new MeshStandardMaterial({ color: 0xa7faff, emissive: 0x2889a5, roughness: 0.24, flatShading: true });
  const glint = new MeshBasicMaterial({ color: 0xe1ffff });
  const claw = crystals([{ x: 0, z: 0, height: 1, radius: 1, leanX: 0, leanZ: 0, roll: .14 }]);
  const frozen = new MeshBasicMaterial({ vertexColors: true });
  const arms = [-1,1].map(side => {
    const sleeve = new Group(), bracer = new Group();
    root.add(sleeve,bracer);
    sculpt(sleeve,suit,[[-1,0.08,0.094],[-0.41,0.133,0.13],[0.09,0.097,0.108]]);
    sculpt(sleeve,armor,[[-0.4,0.134,0.136],[-0.025,0.153,0.157],[0.21,0.107,0.11]]);
    const joint = part(root,new SphereGeometry(0.092,6,5),[0,0,0],suit);
    sculpt(bracer,panel,[[-1,0.066,0.078],[-0.28,0.117,0.117],[0,0.078,0.084]]);
    sculpt(bracer,trim,[[-0.91,0.081,0.093],[-0.75,0.093,0.102]]);
    plate(bracer,[0.14,0.245,0.137],[0,-1,0.014],boot);
    // A closed fist, four knuckles and a crown of crystals sweeping back up the forearm.
    const glove = new Group();
    root.add(glove);
    plate(glove, [0.42, 0.36, 0.38], [0, 0, 0], ice);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.105;
      const h = 0.07 - 0.18 * Math.abs(x);
      plate(glove, [0.066, 0.18, 0.13], [x, h, 0.176], frost);
      box(glove, [0.074, 0.038, 0.08], [x, h + 0.11, 0.227], glint);
    }
    plate(glove, [0.15, 0.13, 0.21], [-side * 0.184, -0.068, 0.123], frost).rotation.z = side * 0.48;
    for (let i = 0; i < 7; i++) {
      const a = 2 * Math.PI * i / 7;
      const length = 0.37 + 0.25 * (0.5 + Math.sin(i * 4.6) * 0.5);
      const shard = part(glove, claw, [0.19 * Math.sin(a), 0.19 * Math.cos(a), -0.09], frozen);
      shard.quaternion.setFromUnitVectors(up, new Vector3(Math.sin(a) * 0.43, Math.cos(a) * 0.43, -1).normalize());
      shard.scale.set(.11, length, .11);
    }
    return { side, sleeve, bracer, joint, glove };
  });

  // This grip belongs only to the held model, never to a thrown hammer.
  if (!pixelBody) {
    const grip = plate(hammer.root, [0.158,0.151,0.16], [0,-0.78,0.014], boot);
    grip.rotation.y = 0.14;
    for (const y of [-0.84,-0.79,-0.74]) {
      box(hammer.root, [0.141,0.036,0.043], [0,y,0.112], panel);
    }
  }

  const nature = sylvaris(part);
  const earth = titanheart(part, legs, face);
  torso.add(nature.leaves, earth.body);
  root.add(nature.whip, ...earth.fists);
  const fireStaff = createFireStaff(part);
  const staff = fireStaff.root;
  root.add(staff);
  const shoulder = new Vector3();
  const hammerAxis = new Vector3();
  const elbow = new Vector3();
  const hand = new Vector3();
  const limb = new Vector3();
  const hands = pixelBody ? [new Vector3(), new Vector3()] as const : undefined;
  if (pixelBody) {
    root.remove(torso, ...legs);
    for (const { sleeve, bracer, joint } of arms) root.remove(sleeve, bracer, joint);
  }

  function placeLimb(segment: Group, from: Vector3, to: Vector3) {
    limb.subVectors(to, from);
    const length = limb.length();
    segment.position.copy(from);
    segment.quaternion.setFromUnitVectors(down, limb.normalize());
    segment.scale.y = length;
  }

  return {
    root,
    hands,
    vineGrip: nature.whip,
    setHurt(fade: number) {
      armor.emissiveIntensity = fade * 0.78;
    },
    pose(head: Vector3, yaw: number, lean: number, drop: number, stride: number, hasHammer: boolean, watch = 0,
      form?: Form, cast?: Caster['pose'], tick = 0, charging = false, rage = false, hook?: IceHook | null, fighter?: Fighter, broken = false) {
      recolor(form, rage);
      const pyro = form === 'fire';
      hood.visible = robe.visible = pyro;
      const rock = form === 'earth';
      const leaf = form === 'grass';
      nature.leaves.visible = nature.whip.visible = leaf;
      nature.cape.rotation.x = Math.abs(stride) * 0.32 + drop;
      nature.jade.emissiveIntensity = fighter?.sap === 5 ? 2.6 + 0.55 * Math.sin(tick * 0.14) : 0.64;
      earth.body.visible = earth.crown.visible = rock;
      earth.core.color.setHex(broken ? 0xfffcdd : 0xffda6a);
      for (const boot of earth.boots) boot.visible = rock;
      spikes.visible = !pyro && !rock;
      cape.visible = form !== 'wind' && !pyro && !rock && !leaf;
      root.scale.setScalar(rock ? 1.25 : 1);
      const pose = fighter?.pose;
      const move = pose?.move;
      const phase = pose ? Math.min(1, (tick - pose.start + 1) / pose.duration) : 0;
      const power = Math.sin(phase * Math.PI);
      const storm = move === 'storm';
      const sideSign = move === 'reverse' || move === 'spin' ? -1 : 1;
      const sweep = storm ? 0.6 + 0.42 * Math.cos(phase * 24 * Math.PI) : sideSign * (1.68 - 3.36 * phase);
      const thrust = move === 'thorn' || move === 'roots';
      const pound = move === 'slam';
      const stomp = move === 'quake' && fighter?.quake;
      const rush = move === 'rush';
      // Plant both feet between hops. The floor indicator stays on the ground.
      const beat = stomp ? (tick - stomp.start) / (pose!.duration / 3) - stomp.index : 0;
      const flight = Math.max(0, (beat - .17) / .83);
      const arc = 4 * flight * (1 - flight);
      const crouch = stomp ? 1 - Math.min(1, beat / .17) : 0;
      root.position.y = stomp ? arc * [1.12, 1.58, 2.38][stomp.index] : 0;
      if (stomp || rush) {
        drop += rush ? .16 : .25 * crouch;
        stride = rush ? .46 * Math.sin(phase * 4 * Math.PI) : 0;
        lean += rush ? .68 : .49 * crouch - .18 * arc;
      }
      robe.rotation.x = Math.abs(stride) * 0.29 + drop * 0.8;
      robe.scale.y = 1 - drop * 0.75;
      cape.rotation.x = 0.12 + Math.abs(stride) * 0.4 + drop * 0.6;
      torso.position.set(0, 0.68 - drop, drop * 1.2);
      torso.rotation.set(lean, yaw, 0, 'YXZ');
      if (leaf && pose) torso.rotation.y += storm ? sweep * 0.38 : thrust ? -power * 0.55 : sweep * power * 0.62;
      const smash = pound ? Math.sin(Math.PI * Math.max(0, phase - 0.26) / 0.74) : 0;
      if (rock && pound) torso.rotation.x += smash * 0.72 - power * 0.18;
      if (move === 'punch') torso.rotation.y -= 0.47 * power;
      if (move === 'ram') torso.rotation.x += power * 0.4;
      staff.visible = form === 'fire';
      if (staff.visible) fireStaff.update(tick * simulationConfig.stepSeconds, charging);
      const progress = cast ? Math.min(1, (tick - cast.start) / 21) : 1;
      const swing = Math.sin(progress * Math.PI);
      const progressHook = hook ? Math.min(1,(tick - hook.start + 1) / hook.ticks) : 0;
      const reach = hook ? Math.min(1, Math.max(0, (hook.start + hook.ticks + 5 - tick) / 6)) : 0;
      if (hook) torso.rotation.y += hookAngle(hook.type, progressHook) * reach * 0.48;
      const slam = cast?.type === 'slam';
      if (slam) torso.rotation.x += 0.55 * swing;
      hammer.root.visible = hasHammer;
      if (hasHammer) {
        hammer.root.position.copy(head);
        // Angle the handle towards Keneji's grip, including overhead and grounded poses.
        hammerAxis.copy(head).sub(previewGrip ?? shoulder.set(0.29, 1.13 - drop, 0.045 + torso.position.z)).normalize();
        hammer.root.quaternion.setFromUnitVectors(up, hammerAxis);
      }

      for (const [index, leg] of legs.entries()) {
        leg.position.x = (index ? 1 : -1) * (rock ? 0.186 : 0.127);
        leg.position.y = 0.69 - drop * 0.65 + Math.max(0, stride * (index === 0 ? 1 : -1)) * 0.11;
        leg.rotation.x = (index === 0 ? stride : -stride) * 0.54 - drop * 1.15 - .7 * arc;
        leg.rotation.z = (index ? 1 : -1) * (.17 * arc + .13 * crouch);
      }
      for (const { side, sleeve, bracer, joint, glove } of arms) {
        shoulder.set(side * 0.357, 0.55, 0.015).applyQuaternion(torso.quaternion).add(torso.position);
        if (side > 0 && hasHammer) {
          hand.copy(head).addScaledVector(hammerAxis, -0.78);
        } else {
          hand.set(side * 0.437, 0.042, 0.144 + side * stride * 0.16).applyQuaternion(torso.quaternion).add(torso.position);
        }
        const fist = earth.fists[side < 0 ? 0 : 1];
        fist.visible = rock;
        if (rock) {
          const hit = move === 'punch' && side > 0 ? Math.sin(Math.PI * Math.sqrt(phase)) : 0;
          hand.set(side * (0.572 - 0.38 * hit), 0.805 + hit * 0.29,
            0.29 + hit * 1.36 + stride * side * 0.12);
          if (move === 'clap') {
            const close = Math.sin(Math.PI * phase) ** 4;
            hand.set(side * (0.57 + 0.88 * power - 1.23 * close), 0.8 + power * 0.24, 0.29 + close * 0.66);
          } else if (pound) {
            const raised = Math.sin(Math.min(1, phase / 0.54) * Math.PI);
            hand.set(side * (0.57 - 0.36 * Math.min(1, power * 2.6)),
              0.81 + raised * 1.28 - smash * 0.53, 0.29 + power * 0.35 + smash * 0.35);
          } else if (move === 'ram') hand.set(side * 0.48, 0.86, 0.3 + 0.62 * power);
          if (stomp) hand.set(side * (.61 + .32 * arc), .68 + 1.21 * arc - .3 * crouch, .38);
          if (rush) hand.set(side * .39, 1.01, .92);
          if (charging) hand.set(side * 0.53, 1.56, 0.43);
          fist.position.copy(hand);
          fist.rotation.set(-0.26 + hit * 0.3 + smash, -side * 0.17, -side * 0.24);
          fist.scale.setScalar(charging ? 1.42 : 1 + (pound ? 0.48 : 0.15) * power + .24 * hit);
        }
        if (leaf && side > 0) {
          const extension = move === 'roots' ? Math.min(1, phase * 6, (1 - phase) * 1.45)
            : storm ? Math.min(1, phase * 36, (1 - phase) * 36) : power;
          hand.set(0.51, 0.84 + 0.045 * stride, 0.26);
          if (charging) hand.set(0.52, 1.19, 0.39);
          if (pose) hand.lerp(limb.set(thrust ? 0.15 : Math.sin(sweep) * 0.72,
            storm ? 1.05 + Math.sin(phase * Math.PI * 12) * 0.22 : 1.04, thrust ? 1.05 : Math.cos(sweep) * 0.72), extension);
          nature.whip.position.copy(hand);
          nature.whip.visible = move !== 'roots';
          const reach = storm ? 4.12 : thrust ? pose!.radius - 1.26 : 2.7;
          nature.lash(tick / 60, thrust ? 0 : sweep, extension, reach, storm ? -1.15 : thrust ? 0 : sideSign * 0.88);
        }
        glove.visible = form === 'ice';
        if (glove.visible) {
          const lift = cast && ['ridge', 'summon', 'dragon'].includes(cast.type) ? swing : 0;
          hand.set(side * 0.49, charging ? 1.6 : 1.004 + lift * 0.49 - (slam ? swing * 0.73 : 0),
            0.375 + lift * 0.28 + (slam ? swing * 0.29 : 0));
          const active = hook?.type === (side < 0 ? 'left' : 'right');
          const angle = active ? hookAngle(hook.type, progressHook) : 0;
          if (active) hand.lerp(limb.set(Math.sin(angle) * 0.85, 0.94 + 0.49 * progressHook, Math.cos(angle) * 0.94), reach);
          glove.position.copy(hand);
          glove.rotation.set(slam ? swing : -0.2, angle * reach + side * 0.12, side * 0.24);
          glove.scale.setScalar((rage ? 1.19 : 1) + (active ? 0.14 * reach : 0));
        } else if (staff.visible && side > 0) {
          hand.set(0.56, 1.06 + (charging ? 0.32 : 0), 0.23 + swing * 0.21);
          const arrow = cast?.type === 'arrow' && progress < 1;
          if (arrow) hand.z += .44 * swing;
          staff.rotation.set(arrow ? 1.38 * Math.sin(Math.PI * Math.sqrt(progress)) : swing * .7, 0, -.15);
          staff.rotateY(-0.32);
        }
        if (watch && side > 0) hand.lerp(limb.set(0.02, 1.19, 0.55), watch);
        if (watch && side > 0 && hasHammer) hammer.root.position.copy(hand).addScaledVector(hammerAxis, 0.78);
        if (staff.visible && side > 0) staff.position.copy(hand);
        if (hands) {
          hands[side < 0 ? 0 : 1].copy(hand);
          continue;
        }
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

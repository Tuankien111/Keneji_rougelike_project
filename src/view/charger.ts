import {
  BoxGeometry, CylinderGeometry, DodecahedronGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, RingGeometry, Shape, ShapeGeometry, SphereGeometry, Vector3,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { enemyHealth } from './enemy-health';
import { getCombatHealth } from '../game/combat';
import type { ChargerEntity } from '../modules/charger';
import type { EntityView } from './entities';
import { combatMotion, electricStatusColor } from './impact';

const up = new Vector3(0, 1, 0);

export function createChargerView(initial: Readonly<ChargerEntity>, range: number): EntityView {
  const root = new Group();
  const body = new Group();
  const head = new Group();
  const stars = new Group();
  body.add(head);
  root.add(body, stars);

  const armor = new MeshStandardMaterial({ color: 0x403d49, metalness: 0.48, roughness: 0.45, flatShading: true });
  const edge = new MeshStandardMaterial({ color: 0x846257, metalness: 0.55, roughness: 0.46, flatShading: true });
  const hide = new MeshStandardMaterial({ color: 0x242631, roughness: 0.74 });
  const eye = new MeshStandardMaterial({ color: 0xf6883d, emissive: 0xe64c12, emissiveIntensity: 0.8 });
  const gold = new MeshBasicMaterial({ color: 0xffe17c });
  const warning = new MeshBasicMaterial({ color: 0xffa632, opacity: 0.36, transparent: true,
    depthWrite: false, side: DoubleSide });
  const warningEdge = new MeshBasicMaterial({ color: 0xffcf64, opacity: 0.8, transparent: true,
    depthWrite: false, side: DoubleSide });
  const electricInk = new MeshBasicMaterial({ color: electricStatusColor, transparent: true, opacity: 0.74, depthWrite: false });
  const materials = [armor, edge, hide, eye, gold, warning, warningEdge, electricInk];

  function mesh(parent: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number) {
    const part = new Mesh(geometry, material);
    part.position.set(x, y, z);
    part.castShadow = part.receiveShadow = material instanceof MeshStandardMaterial;
    parent.add(part);
    return part;
  }

  const abdomen = mesh(body, new DodecahedronGeometry(1, 0), armor, 0, 0.82, -0.35);
  abdomen.scale.set(0.84, 0.58, 1.03);
  const thorax = mesh(body, new DodecahedronGeometry(1, 0), hide, 0, 0.69, 0.38);
  thorax.scale.set(0.67, 0.41, 0.7);
  const horn = mesh(head, new CylinderGeometry(.015, .26, 1.33, 6), gold, 0, 1.07, 1.35);
  horn.rotation.x = .94;
  const grit = Array.from({ length: 8 }, () => mesh(root, new DodecahedronGeometry(.12), edge, 0, 0, 0));
  const plates: Group[] = [];
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row += 1) {
      const shell = mesh(body, new DodecahedronGeometry(1, 0), row === 0 ? edge : armor,
        side * (0.47 - row * 0.06), 1.19 - row * 0.08, 0.31 - row * 0.49);
      shell.scale.set(0.55 - row * 0.065, 0.28, 0.55);
      shell.rotation.z = side * -0.28;
      mesh(body, new BoxGeometry(.3, .04, .09), edge, shell.position.x, shell.position.y + .25, shell.position.z).rotation.z = -.28 * side;
    }
    const plate = new Group();
    plate.position.set(side * 0.4, 0.53, 0.73);
    head.add(plate);
    plates.push(plate);
    const wedge = mesh(plate, new DodecahedronGeometry(1, 0), edge, 0, 0.1, 0.39);
    const tusk = mesh(plate, new CylinderGeometry(0.012, 0.137, 0.83, 6), gold, side * 0.14, 0.25, 0.89);
    tusk.rotation.set(1.23, 0, side * 0.23);
    wedge.scale.set(0.33, 0.31, 0.67);
    mesh(plate, new SphereGeometry(0.12, 8, 6), eye, side * 0.23, 0.26, 0.54);
  }

  const legs = [-1, 1].flatMap((side) => [0, 1, 2].map((row) => {
    const upper = mesh(root, new CylinderGeometry(0.13, 0.20, 1, 5), armor, 0, 0, 0);
    const lower = mesh(root, new CylinderGeometry(0.065, 0.13, 1, 5), edge, 0, 0, 0);
    return { side, row, upper, lower };
  }));
  const hip = new Vector3();
  const joint = new Vector3();
  const foot = new Vector3();
  const axis = new Vector3();
  function poseSegment(part: Mesh, from: Vector3, to: Vector3) {
    axis.subVectors(to, from);
    part.scale.y = axis.length();
    part.quaternion.setFromUnitVectors(up, axis.normalize());
    part.position.copy(from).lerp(to, 0.5);
  }

  const wedge = new Shape();
  wedge.moveTo(-initial.radius * 0.45, 0);
  wedge.lineTo(-initial.radius, -range);
  wedge.lineTo(initial.radius, -range);
  wedge.lineTo(initial.radius * 0.45, 0);
  const lane = mesh(root, new ShapeGeometry(wedge), warning, 0, 0.052, 0);
  lane.rotation.x = -Math.PI / 2;
  const laneEnd = mesh(root, new BoxGeometry(initial.radius * 2, 0.008, 0.095), warningEdge, 0, 0.052, range);
  const laneMarks = [-1, 1].map((side) => {
    const mark = mesh(root, new BoxGeometry(0.075, 0.008, range), warningEdge,
      side * initial.radius * 0.725, 0.053, range / 2);
    mark.rotation.y = Math.atan2(side * initial.radius * 0.55, range);
    return mark;
  });
  const rush = mesh(root, new RingGeometry(initial.radius, initial.radius + 0.14, 36, 1, Math.PI, Math.PI),
    warningEdge, 0, 0.052, 0);
  rush.rotation.x = -Math.PI / 2;
  const wakes = [-1, 1].map(side => {
    const wake = mesh(root, new CylinderGeometry(.085, 0, 1, 5), warningEdge,
      side * initial.radius * .86, .23, -.55);
    wake.rotation.set(Math.PI / 2, -side * .19, 0, 'YXZ');
    return wake;
  });
  for (let i = 0; i < 3; i += 1) {
    const angle = i * Math.PI * 2 / 3;
    const star = mesh(stars, new BoxGeometry(0.12, 0.12, 0.12), gold, Math.sin(angle) * 0.62, 1.64, Math.cos(angle) * 0.62);
    star.rotation.set(0.36, 0.48, 0.75);
  }
  const electric = mesh(root, new RingGeometry(initial.radius + 0.09, initial.radius + 0.18, 8), electricInk, 0, 0.049, 0);
  electric.rotation.x = -Math.PI / 2;
  const bar = enemyHealth(root, 'Charger', 1.07, 1.83, 1.83, 0xeb8f45);

  return {
    root,
    update(entity, state) {
      const charger = entity as ChargerEntity;
      const { kind, began } = charger.phase;
      const now = state.timeSeconds;
      const elapsed = now - began;
      const tracking = kind === 'windup';
      const locked = kind === 'locked';
      const braced = tracking || locked;
      const charging = kind === 'charging';
      const down = kind === 'defeated';
      const walking = kind === 'approach';
      const still = combatMotion?.matches ?? false;

      lane.visible = laneEnd.visible = braced;
      for (const mark of laneMarks) mark.visible = braced;
      rush.visible = charging;
      for (const wake of wakes) {
        wake.visible = charging;
        wake.scale.y = still ? 1 : 1.35 + .25 * Math.sin(elapsed * 25);
      }
      warning.color.setHex(locked ? 0xff5630 : 0xffae41);
      warning.opacity = locked ? 0.58 : still ? 0.4 : 0.27 + 0.14 * Math.sin(elapsed * 15) ** 2;
      warningEdge.color.setHex(locked || charging ? 0xff6b42 : 0xffca64);
      stars.visible = kind === 'stunned';
      stars.rotation.y = still ? 0 : elapsed * 5.2;
      electric.visible = !down && (charger.electrifiedUntil ?? 0) > now;
      const health = getCombatHealth(charger);
      const ratio = health ? health.hp / health.maxHp : 1;
      bar.update(down ? 0 : ratio);

      body.position.y = down ? -0.42 : braced ? -0.13 : walking && !still ? Math.sin(now * 13) * 0.055 : 0;
      body.rotation.x = down ? 0.21 : braced ? 0.17 : charging ? 0.12 : kind === 'recovering' ? -0.14 : 0;
      body.rotation.z = kind === 'stunned' && !still ? Math.sin(elapsed * 25) * 0.13 * Math.exp(-elapsed * 2) : 0;
      head.rotation.x = tracking && !still ? 0.095 * Math.sin(elapsed * 23) : 0;
      for (const [index, plate] of plates.entries()) {
        const side = index === 0 ? -1 : 1;
        plate.rotation.y = side * (braced || charging ? -0.23 : 0.19);
      }
      armor.emissive.setHex(charger.flashUntil > now ? 0xc56f47 : 0x000000);
      grit.forEach((chip, i) => {
        chip.visible = !still && (charging || tracking);
        if (!chip.visible) return;
        const t = (elapsed * 4 + i * .127) % 1;
        chip.position.set((i % 2 ? 1 : -1) * (.97 + .67 * t), .1 + .38 * Math.sin(t * Math.PI),
          charging ? -1 - 1.8 * t : .9 - t);
        chip.scale.setScalar(1 - t);
      });
      eye.emissiveIntensity = down ? 0.04 : locked || charging ? 2.8 : 0.85;

      for (const { row, side, upper, lower } of legs) {
        const cycle = now * (charging ? 27 : 12) + row * Math.PI + (side < 0 ? Math.PI : 0);
        const moving = !still && (walking || charging);
        const stride = moving ? Math.sin(cycle) * (charging ? 0.52 : 0.29) : 0;
        const lift = moving ? Math.max(0, Math.cos(cycle)) * 0.19 : 0;
        const scrape = !still && tracking && row === 0 ? Math.sin(elapsed * 26) * 0.21 : 0;
        const stem = 0.56 - row * 0.54;
        const spread = row === 1 ? 1.36 : 1.16;
        hip.set(side * 0.53, 0.64 + body.position.y, stem);
        joint.set(side * (down ? 0.86 : 1.02), down ? 0.18 : 0.49 + lift, stem + stride * 0.48);
        foot.set(side * (down ? 1.46 : spread), 0.085 + lift, stem + (1 - row) * 0.29 + stride + scrape);
        poseSegment(upper, hip, joint);
        poseSegment(lower, joint, foot);
      }
    },
    dispose() {
      bar.dispose();
      root.traverse((object) => { if (object instanceof Mesh) object.geometry.dispose(); });
      for (const material of materials) material.dispose();
    },
  };
}

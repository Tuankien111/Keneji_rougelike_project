import {
  BoxGeometry, DodecahedronGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  RingGeometry, Shape, ShapeGeometry,
} from 'three';
import { disposeMeshes, facets, pivot, sides } from './chitin';
import { insectModel } from './insect-model';
import type { BufferGeometry, Material } from 'three';
import { enemyHealth } from './enemy-health';
import { getCombatHealth } from '../game/combat';
import type { ChargerEntity } from '../modules/charger';
import type { EntityView } from './entities';
import { combatMotion, electricStatusColor } from './impact';

export function createChargerView(initial: Readonly<ChargerEntity>, range: number): EntityView {
  const root = new Group();
  const model = insectModel(root, 'charger');
  const stars = pivot(root, 'Stun');
  const dust = new MeshBasicMaterial({ color: 0xac8764 });
  const trails = pivot(root, 'Crimson wake');
  const blades = facets();
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const x = s * (.54 + .22 * i), y = 1.04 - .29 * i, z = -.29 - .37 * i;
      blades.plate(0xff2244, [x, y, z - .76], [[x * .74, y, z], [x, y + .16, z - .62],
      [x * 1.7, y + .31, z - 2.91 + i * .31], [x * 1.23, y - .04, z - .88]]);
      blades.rod(0xffabb0, [x, y + .1, z - .62], [x * 1.7, y + .31, z - 2.91 + i * .31], .042);
    }
  }
  blades.mount(trails, new MeshBasicMaterial({ vertexColors: true }), false);
  const gold = new MeshBasicMaterial({ color: 0xffe17c });
  const warning = new MeshBasicMaterial({
    color: 0xffa632, opacity: 0.36, transparent: true,
    depthWrite: false, side: DoubleSide
  });
  const warningEdge = new MeshBasicMaterial({
    color: 0xffcf64, opacity: 0.8, transparent: true,
    depthWrite: false, side: DoubleSide
  });
  const electricInk = new MeshBasicMaterial({ color: electricStatusColor, transparent: true, opacity: 0.74, depthWrite: false });
  function mesh(parent: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number) {
    const part = new Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }

  const grit = Array.from({ length: 8 }, () => mesh(root, new DodecahedronGeometry(.16), dust, 0, 0, 0));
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
      trails.visible = charging;
      trails.scale.z = still ? .75 : .95 + .12 * Math.sin(elapsed * 26);
      warning.color.setHex(locked ? 0xff5630 : 0xffae41);
      warning.opacity = locked ? 0.58 : still ? 0.4 : 0.27 + 0.14 * Math.sin(elapsed * 15) ** 2;
      warningEdge.color.setHex(locked || charging ? 0xff6b42 : 0xffca64);
      stars.visible = kind === 'stunned';
      stars.rotation.y = still ? 0 : elapsed * 5.2;
      electric.visible = !down && (charger.electrifiedUntil ?? 0) > now;
      const health = getCombatHealth(charger);
      const ratio = health ? health.hp / health.maxHp : 1;
      bar.update(down ? 0 : ratio);

      model.update({
        time: now, walk: walking || charging, flash: charger.flashUntil > now,
        still, windup: Number(braced), action: Number(charging)
      });
      model.body.position.y += down ? -.42 : braced ? -.13 : 0;
      model.body.rotation.x = down ? .21 : braced ? .13 : kind === 'recovering' ? -.14 : 0;
      model.body.rotation.z = kind === 'stunned' && !still ? Math.sin(elapsed * 25) * .13 * Math.exp(-elapsed * 2) : 0;
      grit.forEach((chip, i) => {
        chip.visible = !still && (charging || tracking);
        if (!chip.visible) return;
        const t = (elapsed * 4 + i * .127) % 1;
        chip.position.set((i % 2 ? 1 : -1) * (.97 + .67 * t), .1 + .38 * Math.sin(t * Math.PI),
          charging ? -1 - 1.8 * t : .9 - t);
        chip.scale.setScalar(1 - t);
      });
    },
    dispose() {
      bar.dispose();
      disposeMeshes(root);
    },
  };
}

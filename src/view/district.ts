import {
  Box3, BoxGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D, Vector3,
} from 'three';
import type { Camera, Scene } from 'three';
import { arenaConfig, districtConfig } from '../game/config';
import { roomSpec } from '../game/floor-zero';
import type { RunSnapshot } from '../game/run';
import { crossingIndex } from '../modules/run-rooms';

import { pixelArt } from './art-mode';
import { createPixelFloor } from './pixel-floor';
import type { FloorLayout } from './pixel-floor';
import { edgeHeight } from './varkha-arena';

const asphalt = 0x323e42;
const steel = 0x516469;
const glass = 0x183640;
const stone = 0x948d7f;
const amber = 0xda9850;
const verdigris = 0x3ba8a3;

export function buildDistrict(scene: Scene) {
  // Batch rigid pieces per landmark so each can lower independently at a shallow camera angle.
  const cube = new BoxGeometry();
  const surface = new MeshStandardMaterial({ roughness: 0.84 });
  const transform = new Object3D();
  const landmarks: { mesh: InstancedMesh; bounds: Box3 }[] = [];
  const pieces: { matrix: Object3D['matrix']; color: Color }[] = [];
  const root = new Group();
  root.name = 'Khu sơ tán';
  scene.add(root);

  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0, roll = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(0, yaw, roll);
    transform.updateMatrix();
    pieces.push({ matrix: transform.matrix.clone(), color: new Color(color) });
  }

  function batch(name: string, x = 0, z = 0, yaw = 0, raised = false) {
    const mesh = new InstancedMesh(cube, surface, pieces.length);
    mesh.name = name;
    pieces.forEach(({ matrix, color }, index) => {
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, color);
    });
    pieces.length = 0;
    mesh.receiveShadow = true;
    mesh.castShadow = raised;
    const sx = districtConfig.halfWidth / arenaConfig.halfWidth;
    const sz = districtConfig.halfDepth / arenaConfig.halfDepth;
    mesh.position.set(x * sx, raised ? -0.3 : 0, z * sz);
    if (!raised) mesh.scale.set(sx, 1, sz);
    mesh.rotation.y = yaw;
    root.add(mesh);
    if (raised) landmarks.push({ mesh, bounds: new Box3().setFromObject(mesh) });
    return mesh;
  }

  function wreck(x: number, z: number, yaw: number, paint: number) {
    box(0, 0.53, 0, 3.8, 0.65, 1.68, paint);
    box(-0.22, 1, 0, 2.2, 0.47, 1.44, glass);
    box(-0.27, 1.27, 0, 2.14, 0.12, 1.48, paint, 0, -0.04);
    box(1.45, 1.04, 0, 1.05, 0.1, 1.54, paint, 0, -0.37);
    for (const side of [-1, 1]) {
      box(-0.22, 1, side * 0.73, 0.11, 0.5, 0.05, steel);
      box(1.91, 0.59, side * 0.56, 0.05, 0.16, 0.35, 0xffcf74);
      for (const axle of [-1.21, 1.21]) {
        box(axle, 0.33, side * 0.82, 0.59, 0.59, 0.2, 0x23262c, 0, 0.26);
        box(axle, 0.33, side * 0.93, 0.32, 0.32, 0.05, steel);
      }
    }
    batch('Xe sơ tán', x, z, yaw, true);
  }

  wreck(-5, 12.6, 0.19, 0xae5536);
  wreck(15.6, -1, 1.41, 0x608888);
  wreck(-15.9, -2.2, 1.9, 0xb48347);

  for (const [x, z, yaw] of [[-8, -14, 0.08], [8, 14, Math.PI], [17, 7, -1.54], [-17, 7, 1.57]]) {
    for (let i = 0; i < 5; i++) {
      const offset = i * 1.26 - 2.5;
      const height = [2.4, 4.3, 4.1, 2.6, 1.2][i];
      box(offset, height / 2, 0, 0.26, height, 1.85, stone);
      box(offset, height, 0.44, 0.07, 1.1, 0.08, steel, 0, 0.13);
      if (i === 4) break;
      box(offset + 0.64, 0.49, 0, 1.12, 0.96, 1.7, 0x754f41);
      box(offset + 0.64, 1.82, 0, 1.36, 0.18, 2, steel, 0, (i - 1) * 0.16);
      if (i === 1) box(0, 3.48, 0, 3.8, 0.29, 2.26, stone, 0, -0.08);
    }
    batch('Dãy nhà vỡ', x, z, yaw, true);
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const height = 3.9 - i * 0.77;
      box(side * (1.25 + i * 0.5), height / 2, -0.18 * i, 0.37, height, 0.64, 0x28464f, 0, side * 0.28);
      box(side * (1.23 + i * 0.5), height * 0.8, 0.16 - 0.18 * i, 0.12, height * 0.38, 0.1, 0x72f6db, 0, side * 0.28);
    }
  }
  const breach = batch('Mảnh cổng vỡ', 2.3, -12.4, -0.16, true);
  const streetProps = landmarks.map(({ mesh }) => mesh).filter(mesh => mesh !== breach);
  const stationProps: InstancedMesh[] = [];
  for (const side of [-1, 1]) {
    // Platform roofs and hanging signal boards frame the hall beyond the rails.
    for (const z of [-6, 6]) {
      for (const i of [-1, 1]) {
        box(0, 1.57, 3.6 * i, .36, 3.14, .43, steel);
        box(0, 2.94, 3.6 * i, 3.27, .24, .35, glass);
        box(.86 * side, 2.56, 3.6 * i, .2, 1.3, .22, steel, 0, -.82 * side);
      }
      box(0, 3.28, 0, 3.7, .32, 10, 0x254555);
      box(-side * 1.78, 3.42, 0, .18, .25, 10, verdigris);
      box(-side * 1.63, 2.82, 0, .24, .64, 4, glass);
      for (let i = -2; i <= 2; i++) box(-side * 1.77, 2.8, i * .68, .08, .18, .44, amber);
      for (let i = -5; i <= 5; i++) box(0, 3.5, i * .92, 3.38, .08, .2, steel);
      stationProps.push(batch('Mái ga', 15.6 * side, z, 0, true));
    }
    for (const x of [-4, 4]) {
      for (const i of [-1, 1]) {
        box(i * 1.52, 1.9, 0, .35, 3.8, .56, steel);
        box(i * 1.52, .68, 0, .69, 1.36, .81, glass);
      }
      box(0, 3.72, 0, 3.8, .46, .7, 0x285059);
      box(0, 3.73, -side * .38, 2.8, .14, .1, amber);
      box(0, .36, 0, 2.36, .24, 2.57, glass);
      for (const i of [-1, 1]) box(i * .63, .52, 0, .12, .13, 2.57, steel);
      stationProps.push(batch('Cổng đường ray', x * arenaConfig.halfWidth / districtConfig.halfWidth, 11.42 * side, 0, true));
    }
  }

  const pylons: InstancedMesh[] = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    for (const sign of [-1, 1]) {
      box(sign * 1.1, 2.8, 0, .68, 5.6, 2, glass);
      box(sign * 1.1, 3, -z, .15, 4.5, .1, 0xffb84a);
      for (let i = 0; i < 4; i++) box(sign * 1.1, 1 + i, 0, .85, .28, 2.12, steel);
    }
    box(0, 5.6, 0, 3.6, .56, 2.6, steel);
    box(0, 5.94, 0, 2.9, .12, 2.3, amber);
    box(0, 3.4, 0, .52, 6.8, .52, verdigris);
    pylons.push(batch('Cáp nâng', 10.2 * x, 12 * z, 0, true));
  }

  function finish(name: string) {
    const mesh = batch(name);
    mesh.scale.setScalar(1);
    return mesh;
  }

  function outpostScrap() {
    box(-10, .14, -2, 4.2, .17, .17, steel, .4);
    box(-11.8, .31, -1.25, 1.5, .21, 1.1, 0x207c70, .4, .14);
    for (const s of [-1, 1]) box(-11.8, .48, -1.25 + s * .13, .58, .06, .09, stone, .4 + s * .57);
  }

  const floor = pixelArt
    ? createPixelFloor(districtConfig.halfWidth * 2, districtConfig.halfDepth * 2, 'outpost')
    : undefined;
  const classic = pixelArt ? undefined : classicMarkings();
  let scrap: InstancedMesh | undefined;
  if (floor) {
    root.add(floor.mesh);
    outpostScrap();
    scrap = finish('Thanh ray gãy');
  }
  const crossings = ['station', 'road'] as const;
  const layouts = ['post', 'blockade', ...crossings, 'rift', 'supplies', 'lanes', 'warehouse'] as const;
  const direction = new Vector3();

  return {
    update(snapshot: RunSnapshot, camera: Camera) {
      const { room, route, phase } = snapshot;
      const spec = roomSpec(snapshot);
      const template = classic && spec?.layout === 'varkha' ? undefined : spec?.layout;
      const fallback = room === 3 || room === 4 ? crossings[crossingIndex(room, route)] : layouts[room - 1];
      const selected: FloorLayout = phase === 'rest' ? (snapshot.floorZero ? 'infirmary' : 'supplies')
        : typeof template === 'number' ? layouts[template - 1] : template ?? fallback ?? 'court';
      if (classic) {
        for (const [layout, mesh] of Object.entries(classic)) mesh.visible = layout === selected;
      }
      floor?.setLayout(selected);
      if (scrap) scrap.visible = selected === 'outpost';
      const atStation = snapshot.floorZero && (phase === 'rest' || spec?.scene === 'Ga phủ tơ');
      for (const mesh of pylons) mesh.visible = selected === 'summit';
      for (const mesh of streetProps) mesh.visible = !atStation && selected !== 'summit';
      for (const mesh of stationProps) mesh.visible = !!atStation;
      breach.visible = selected !== 'summit' && !atStation && (room >= 3 || phase === 'rest');
      camera.getWorldDirection(direction);
      const { halfWidth, halfDepth } = districtConfig;
      for (const { mesh, bounds: { min, max } } of landmarks) {
        // Limit height only when the camera would project the prop onto the court.
        const clearance = Math.max(edgeHeight(min.x, max.x, halfWidth, direction.x),
          edgeHeight(min.z, max.z, halfDepth, direction.z));
        const ceiling = clearance * -direction.y;
        mesh.scale.y = Math.min(1, (ceiling + 0.28) / (max.y + 0.3));
      }
    },
  };

  function classicMarkings(): Partial<Record<FloorLayout, InstancedMesh>> {
    // All ground markings sit below the lowest attack indicator.
    function paint(x: number, z: number, width: number, depth: number, color: number, yaw = 0) {
      box(x, 0.011, z, width, 0.003, depth, color, yaw);
    }
    for (let i = 0; i < 14; i++) {
      const z = i * 1.34 - 8.7;
      paint(-7, z, 0.1, 0.86, 0x878675);
      paint(7, z, 0.1, 0.86, 0x878675);
    }
    for (let i = 0; i < 8; i++) paint(i * 0.7 - 2.5, -7, 0.39, 1.65, 0x79827c);
    const post = batch('Lối sơ tán');

    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) paint(side * 9, i * 1.52 - 7.6, 1.7, 0.22, 0x99825c, side * 0.52);
      paint(side * 7.9, 0, 0.07, 17, stone);
    }
    const blockade = batch('Vùng cách ly');

    for (const side of [-1, 1]) {
      const track = side * 6.3;
      for (let i = -10; i <= 10; i++) paint(track, i * 0.91, 2.54, 0.16, 0x394344);
      for (const rail of [-0.85, 0.85]) {
        box(track + rail, 0.016, 0, 0.105, 0.004, 19, 0x717c78);
      }
    }
    const station = batch('Đường ray');

    for (const z of [-4, 4]) {
      for (let i = -5; i <= 5; i++) paint(i * 2.3, z, 1.2, 0.12, 0x928b74);
    }
    for (const z of [-0.14, 0.14]) paint(0, z, 24.8, 0.065, 0x9d865e);
    const road = batch('Đường vành đai');

    for (const side of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const x = side * (9.4 - i * 0.34);
        const z = -9 + i * 0.68;
        paint(x, z, 0.28, 1.18, asphalt, side * (i % 2 ? -0.86 : 0.13));
        box(x, 0.016, z, 0.07, 0.003, 0.75, verdigris, side * (i % 2 ? -0.86 : 0.13));
      }
      paint(side * 8.4, 5, 2.7, 0.13, amber);
    }
    const rift = batch('Dấu nứt');
    for (const side of [-1, 1]) {
      paint(6 * side, 0, 2.9, 0.76, verdigris);
      paint(6 * side, 0, 0.76, 2.9, verdigris);
    }
    const supplies = batch('Trạm tiếp tế');
    // Floor 0 prototypes use world metres to align markings with colliders.
    for (const z of [-6.9, 2.2]) {
      for (const side of [-1,1]) {
        paint(0, z + 3.45 * side, 28, .1, 0x8c8461);
        for (let i = 0; i < 3; i++) {
          paint(side * (9.6 + i * 1.2), z, .27, 2.5, 0xca9a59, side * .41);
        }
      }
      for (let x = -7; x <= 7; x += 2) paint(x, z, 1.1, .11, 0xb0b7aa);
    }
    for (const side of [-1,1]) {
      paint(0, -2.8 + side * .53, 15, .12, amber);
      for (let x = -6; x <= 6; x += 3) paint(x, -2.8 + side * .85, .09, .56, amber);
    }
    const lanes = batch('Hai làn phong tỏa');
    lanes.scale.setScalar(1);
    for (const sx of [-1,1]) for (const sz of [-1,1]) {
      const x = sx * 5, z = sz * 3.8;
      for (const side of [-1,1]) {
        paint(x, z + side * 1.83, 4.6, .12, amber);
        paint(x + side * 2.26, z, .12, 3.6, amber);
        paint(sx * 11 + side * 1.6, sz * 6, .1, 10, steel);
      }
      for (let i = 0; i < 7; i++) paint(sx * 11, sz * (2 + i*1.3), 2.4, .16, 0x65726b, sx*sz*.4);
      paint(sx * 2.1, sz*6, .11, 10, verdigris);
    }
    const freight = batch('Kho nhựa cứng');
    freight.scale.setScalar(1);
    function rim(radius: number, width: number, color: number, cuts = 48) {
      for (let i = 0; i < cuts; i++) {
        const a = i * Math.PI * 2 / cuts;
        box(Math.sin(a) * radius, .021, Math.cos(a) * radius,
          radius * 6.22 / cuts, .004, width, color, a);
      }
    }
    function tiles() {
      for (let i = -5; i <= 5; i++) for (let j = -4; j <= 4; j++) {
        box(i * 3, .006, j * 2.8, 2.97, .004, 2.77, (i + j) % 2 ? 0x374a53 : 0x364750);
      }
      // Strands from the canopy gather at the corners, clear of the combat lane.
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        for (let i = 0; i <= 4; i++) {
          const a = .2 + i * .29;
          box(x * (16.6 - 2.4 * Math.cos(a)), .02, z * (12.6 - 2.4 * Math.sin(a)),
            4.8, .01, .048, 0x829099, -a * x * z);
        }
        for (let i = 1; i < 4; i++) box(x * (16.6 - i * .51), .018, z * (12.6 - i * .51),
          i * 1.36, .01, .055, 0x738792, x * z * .785);
      }
    }
    for (const side of [-1, 1]) {
      paint(side * 6.3, 0, .16, 25, stone);
      paint(side * 6.65, 0, .09, 25, amber);
      for (let j = -5; j <= 5; j++) paint(side * 12, j * 2.24, 6.5, .09, 0x838473);
    }
    for (let i = -6; i <= 6; i++) paint(i * .84, 6, .49, 2.27, 0xa5a695);
    for (let i = -4; i <= 1; i++) paint(0, i * 2.34, .14, 1.3, amber);
    outpostScrap();
    const street = finish('Trạm tiền tiêu');
    rim(11.6, .15, stone);
    rim(11.3, .07, amber);
    rim(9.9, .14, 0x888871, 24);
    for (const z of [-4.3, 2.2]) for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) paint(side * (5.5 + i * .47), z, .18, 2.4, amber, side * .32);
      paint(side * 3, z, 2.3, .11, stone);
    }
    const ringRoad = finish('Hố sụt');
    tiles();
    for (const sign of [-1, 1]) {
      const x = sign * 4;
      paint(x, 0, 2.2, 21.6, 0x162731);
      for (let i = -13; i <= 13; i++) box(x, .015, i * .79, 1.91, .005, .28, 0x49565b);
      for (const s of [-1, 1]) {
        box(x + s * .63, .023, 0, .125, .005, 21.5, 0x9daeb8);
        paint(x + s * 1.42, 0, .13, 21.5, amber);
        for (let i = -10; i <= 10; i++) paint(x + s * 1.74, i, .19, .55, 0xcca55a);
      }
      for (const z of [-7, 0, 7]) for (let i = -2; i <= 2; i++)
        paint(sign * 7, z + i * .35, 1.25, .18, stone);
    }
    const platform = finish('Sân ga');
    tiles();
    for (const s of [-1, 1]) {
      for (const z of [-4.5, 4.5]) {
        paint(11 * s, z, 10.5, .18, 0x418689);
        paint(11 * s, z + .36, 10.5, .08, 0x6c8d89);
        for (let i = 0; i < 4; i++) paint(s * (7 + i * .47), z, .18, 1.34, amber, .45 * s);
      }
      paint(5.5 * s, 0, .13, 22, 0x59817d);
    }
    rim(3.3, .12, verdigris, 12);
    const signals = finish('Phòng điều độ');
    tiles();
    for (const s of [-1, 1]) {
      for (const side of [-1, 1]) paint(9.6 * s, s * 3.8 + side * .75, 13.1, .16, steel);
      for (let i = 0; i < 11; i++) paint((4 + i) * s, 3.8 * s, .16, 2.18, 0x6e7772);
    }
    rim(10.9, .32, 0x876845);
    rim(10.5, .08, amber);
    rim(8.8, .16, 0x617074, 20);
    rim(4, .17, 0x907956, 12);
    const hall = finish('Chốt Khe Nứt');
    tiles();
    rim(5.6, .17, verdigris);
    rim(6, .08, 0x7ec4a9);
    for (const sign of [-1, 1]) {
      const x = 8.4 * sign;
      paint(x, 0, 3.1, .84, 0x65dcad);
      box(x, .016, 0, .84, .004, 3.1, 0x65dcad);
      for (let i = -3; i <= 3; i++) paint(12 * sign, i * .64, 2.2, .18, verdigris, .4 * sign);
    }
    const infirmary = finish('Trạm y tế sân ga');
    for (let i = -5; i <= 5; i++) {
      box(3 * i, .006, 0, 2.96, .005, 25.4, i % 2 ? 0x263944 : 0x293e48);
    }
    for (const s of [-1, 1]) {
      paint(16.65 * s, 0, .14, 25.5, amber);
      paint(0, 12.72 * s, 33.4, .14, amber);
      for (let i = -12; i <= 12; i++) {
        paint(15.99 * s, i * .94, .74, .29, 0xad824a, -.53 * s);
        paint(i * 1.24, 12.17 * s, .55, .15, steel);
      }
      for (const x of [-1, 1]) {
        paint(12.6 * x, s * 6.8, .18, 9.4, steel);
        paint(13.1 * x, s * 6.8, .06, 9.4, verdigris);
      }
    }
    rim(10.7, .26, steel, 32);
    rim(10.23, .09, 0xb89153, 32);
    rim(7.9, .12, steel, 16);
    rim(3, .14, 0x846947, 8);
    for (const sign of [-1, 1]) for (let i = -1; i <= 1; i++)
      paint(.65 * sign, i * .82, 1.55, .2, 0x97845c, -.56 * sign);
    const summit = finish('Thang nâng chiến hạm');
    return { post, blockade, station, road, rift, supplies, lanes, warehouse: freight, outpost: street,
      sinkhole: ringRoad, platform, signals, junction: hall, infirmary, summit };
  }
}

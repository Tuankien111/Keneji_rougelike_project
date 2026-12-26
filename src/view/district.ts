import {
  Box3, BoxGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D, Vector3,
} from 'three';
import type { Camera, Scene } from 'three';
import { arenaConfig, districtConfig } from '../game/config';
import type { RunSnapshot } from '../game/run';
import { crossingIndex } from '../modules/run-rooms';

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
  const markings = [post, blockade, station, road, rift, supplies];
  const direction = new Vector3();

  return {
    update({ room, route, phase }: RunSnapshot, camera: Camera) {
      const index = room === 3 || room === 4 ? 2 + crossingIndex(room, route) : room - 1;
      for (const [i, mesh] of markings.entries()) mesh.visible = (phase === 'rest' ? 5 : index) === i;
      breach.visible = room >= 3 || phase === 'rest';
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
}

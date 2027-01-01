import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Scene, Vector3 } from 'three';
import { districtConfig, defaultCamera } from '../src/game/config';
import { createRun } from '../src/game/run';
import { createArenaCamera } from '../src/view/camera';
import { buildDistrict } from '../src/view/district';

test('District props project outside combat space and recover their full height', () => {
  const scene = new Scene();
  const district = buildDistrict(scene);
  const view = createArenaCamera({} as HTMLCanvasElement);
  const status = createRun('2b').status();
  const { halfWidth, halfDepth } = districtConfig;
  const props = scene.children[0].children.filter(child => child.castShadow);
  assert.equal(props.filter(prop => prop.name === 'Mái ga').length, 4);
  assert.equal(props.filter(prop => prop.name === 'Cổng đường ray').length, 4);
  assert.equal(props.filter(prop => prop.name === 'Cáp nâng').length, 4);
  assert.equal(props.length, 20);
  for (let azimuth = -180; azimuth <= 180; azimuth += 10) {
    view.configure({ ...defaultCamera, azimuth, elevation: 30 });
    district.update(status, view.camera);
    const dir = view.camera.getWorldDirection(new Vector3());
    for (const prop of props) {
      const { min, max } = new Box3().setFromObject(prop);
      const dx = dir.x * max.y / -dir.y;
      const dz = dir.z * max.y / -dir.y;
      assert.ok(min.x + Math.min(dx, 0) > halfWidth || max.x + Math.max(dx, 0) < -halfWidth ||
        min.z + Math.min(dz, 0) > halfDepth || max.z + Math.max(dz, 0) < -halfDepth, prop.name);
    }
    assert.ok(props.some(child => child.scale.y === 1));
  }
  const floor = createRun('4b', Math.random, () => ({})).status();
  district.update({ ...floor, room: 14 }, view.camera);
  assert.ok(scene.getObjectByName('Thang nâng chiến hạm')?.visible);
  assert.ok(scene.getObjectByName('Cáp nâng')?.visible);
  assert.ok(!scene.getObjectByName('Xe sơ tán')?.visible);
  district.update({ ...floor, room: 3 }, view.camera);
  assert.ok(scene.getObjectByName('Xe sơ tán')?.visible);
  assert.ok(!scene.getObjectByName('Mái ga')?.visible);
  district.update({ ...floor, room: 4 }, view.camera);
  assert.ok(!scene.getObjectByName('Xe sơ tán')?.visible);
  assert.ok(scene.getObjectByName('Mái ga')?.visible);
  district.update({ ...floor, room: 6, phase: 'rest' }, view.camera);
  assert.ok(scene.getObjectByName('Trạm y tế sân ga')?.visible);
  assert.ok(!scene.getObjectByName('Chốt Khe Nứt')?.visible);
  district.update({ ...status, room: 5, phase: 'rest' }, view.camera);
  assert.ok(scene.getObjectByName('Trạm tiếp tế')?.visible);
  assert.ok(!scene.getObjectByName('Dấu nứt')?.visible);
});

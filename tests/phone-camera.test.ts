import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { defaultCamera, districtConfig, phoneCamera } from '../src/game/config';
import { createArenaCamera } from '../src/view/camera';

const screens = [
  { name: 'portrait', width: 390, height: 425, inset: phoneCamera.portraitInset },
  { name: 'landscape', width: 896, height: 270, inset: 0 },
];

function rigFor({ width, height }: { width: number; height: number }) {
  const rect = { left: 0, top: 0, width, height };
  const rig = createArenaCamera({ getBoundingClientRect: () => rect } as HTMLCanvasElement);
  rig.setBounds(districtConfig);
  rig.resize(width, height);
  return rig;
}

const frustum = ({ camera }: ReturnType<typeof rigFor>) => [camera.left, camera.right, camera.top, camera.bottom];

for (const screen of screens) {
  test(`The ${screen.name} camera keeps the player clear of the edges and touch controls`, () => {
    const rig = rigFor(screen);
    const { halfWidth, halfDepth } = districtConfig;
    for (const azimuth of [22, -120, 90]) {
      rig.configure({ ...defaultCamera, azimuth });
      for (const x of [-halfWidth, 0, halfWidth]) for (const z of [-halfDepth, 0, halfDepth]) {
        rig.follow({ x, z }, screen.inset);
        const spot = new Vector3(x, 0, z).project(rig.camera);
        assert.ok(Math.abs(spot.x) < 0.97, `x ${spot.x} at ${x}, ${z}, ${azimuth}`);
        assert.ok(spot.y < 0.97 && spot.y > -1 + 2 * screen.inset, `y ${spot.y} at ${x}, ${z}, ${azimuth}`);
        const aim = rig.projectPointer((spot.x + 1) * screen.width / 2, (1 - spot.y) * screen.height / 2);
        if (Math.abs(x) < halfWidth && Math.abs(z) < halfDepth) {
          assert.ok(aim && Math.hypot(aim.x - x, aim.z - z) < 1e-6);
        }
      }
    }
  });
}

for (const screen of screens) {
  test(`The ${screen.name} camera shows the whole arena without following the player`, () => {
    const rig = rigFor(screen);
    const { halfWidth, halfDepth } = districtConfig;
    const full = frustum(rig);
    rig.follow({ x: -halfWidth, z: -halfDepth }, screen.inset);
    const fighting = frustum(rig);
    assert.ok(Math.abs(fighting[1] - fighting[0] - (full[1] - full[0])) < 1e-9);
    for (const x of [-halfWidth, halfWidth]) for (const z of [-halfDepth, halfDepth]) {
      rig.follow({ x, z }, screen.inset);
      assert.deepEqual(frustum(rig), fighting);
      const corner = new Vector3(x, 0, z).project(rig.camera);
      assert.ok(Math.abs(corner.x) < 1 && corner.y < 1 && corner.y > -1 + 2 * screen.inset, `${corner.x}, ${corner.y}`);
    }
    rig.follow(null);
    assert.deepEqual(frustum(rig), full);
  });
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { sweepObstacle } from '../src/game/obstacles';
import { riftTypes } from '../src/modules/rift-enemy';
import { roomLayout } from '../src/modules/run-rooms';

test('2B · sáu bố cục, chỗ xuất phát và hai cổng thông thoáng với mọi đội hình', () => {
  const layouts = new Set<string>();
  for (let route = 0; route < 8; route++) {
    for (const room of [1, 2, 3, 4, 5] as const) {
      for (const reward of ['vitality', 'thunder'] as const) {
        const layout = roomLayout(room, reward, route);
        const { obstacles, chargers, shooters } = layout;
        layouts.add(obstacles.map(item => item.id).join(','));
        const positions = [
          { position: { x: 0, z: 0 }, radius: 0.45 },
          ...[-4.5, 4.5].map(x => ({ position: { x, z: -4 }, radius: 1.5 })),
          ...(layout.rift ?? []).map(({ position, species }) => ({ position, radius: riftTypes[species].radius })),
          ...[...chargers, ...shooters].map(({ position }) => ({ position, radius: 0.9 })),
        ];
        for (const { position, radius } of positions) {
          for (const item of obstacles) {
            assert.equal(sweepObstacle(position, position, radius, item), undefined, item.id);
          }
        }
        assert.deepEqual(layout, roomLayout(room, reward, route));
      }
    }
  }
  assert.equal(layouts.size, 6);
  assert.notDeepEqual(roomLayout(2, 'thunder', 1), roomLayout(2, 'thunder', 0));
});

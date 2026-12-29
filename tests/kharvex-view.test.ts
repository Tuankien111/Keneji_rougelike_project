import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mesh, type BufferGeometry, type Material } from 'three';
import { spawnKharvex, warningProgress } from '../src/game/kharvex';
import { createSimulation } from '../src/game/simulation';
import { createKharvexView } from '../src/view/kharvex';

test('4C · the dash countdown finishes at takeoff in both forms', () => {
  const b = spawnKharvex(createSimulation([], false).state);
  for (const phase of [1, 3] as const) {
    b.phase = phase;
    for (const stage of ['pounce', 'rush'] as const) {
      b.stage = stage;
      const start = stage === 'rush' ? 0 : phase === 3 ? 5 : 6;
      const launch = phase === 3 ? 20 : 25;
      b.elapsed = start / 60;
      assert.equal(warningProgress(b), 0);
      b.elapsed = (start + launch) / 120;
      assert.ok(Math.abs(warningProgress(b) - .5) < 1e-6);
      b.elapsed = launch / 60;
      assert.equal(warningProgress(b), 1);
    }
  }
});

test('4C · Kharvex shows a moving X, cancels the lane at molt and unfolds two wings', () => {
  const { state } = createSimulation([], false);
  const b = spawnKharvex(state);
  const view = createKharvexView();
  const wings = view.root.getObjectsByProperty('name', 'Chitin flight wing');
  const x = view.root.getObjectByName('kharvex-x-cut')!;
  const lane = view.root.getObjectByName('kharvex-warning')!;
  assert.equal(wings.length, 2);
  b.stage = 'bolt';
  b.end = { x: 0, z: 7 };
  b.area = { shape: 'lane', length: 15, width: 2.1, landing: false };
  b.travel = .4;
  view.update!(b, state);
  assert.ok(wings.every(w => !w.visible));
  assert.ok(x.visible && lane.visible);
  assert.equal(x.position.z, 6);
  b.phase = 3;
  b.stage = 'molt';
  b.area = undefined;
  b.travel = 0;
  view.update!(b, state);
  assert.ok(!x.visible && !lane.visible);
  assert.ok(wings.every(w => !w.visible));
  b.elapsed = 1.2;
  view.update!(b, state);
  assert.ok(wings.every(w => w.visible && w.scale.x === 1));

  const resources = new Set<BufferGeometry | Material>();
  view.root.traverse(child => {
    if (!(child instanceof Mesh)) return;
    resources.add(child.geometry);
    for (const mat of [child.material].flat()) resources.add(mat);
  });
  let disposed = 0;
  for (const r of resources) r.addEventListener('dispose', () => { disposed++; });
  view.dispose!();
  assert.equal(disposed, resources.size);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mesh, type BufferGeometry, type Material } from 'three';
import { spawnKharvex, warningProgress } from '../src/game/kharvex';
import { createSimulation } from '../src/game/simulation';
import { getPlayer, playerModule } from '../src/modules/player';
import { getWarning, playerStatus } from '../src/view/combat-hud';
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

test('4C · a cut in place leaves a fading blade without a second danger warning', () => {
  const { state } = createSimulation([], false);
  const b = spawnKharvex(state);
  const view = createKharvexView();
  const warning = view.root.getObjectByName('kharvex-warning')!;
  const blade = view.root.getObjectByName('kharvex-blade-rush') as Mesh<BufferGeometry, Material>;
  b.stage = 'rush';
  b.area = { shape: 'lane', length: 0, width: 2.2, landing: false };
  view.update!(b, state);
  assert.ok(warning.visible && !blade.visible && getWarning(state));
  b.area = undefined;
  b.travel = .5;
  view.update!(b, state);
  assert.ok(!warning.visible && blade.visible && !getWarning(state));
  assert.ok(blade.material.opacity < 1);
  b.end = { x: 0, z: 5 };
  b.area = { shape: 'lane', length: 13, width: 2.2, landing: false };
  view.update!(b, state);
  assert.ok(warning.visible && blade.visible && getWarning(state));
  assert.equal(blade.material.opacity, 1);
  view.dispose!();
});

test('4C · every strike draws its own trace and the marks follow a wounded player', () => {
  const sim = createSimulation([playerModule.simulation!], false);
  sim.reset();
  const { state } = sim;
  const b = spawnKharvex(state);
  const view = createKharvexView();
  const shown = (name: string) => {
    const node = view.root.getObjectByName(name)!;
    return node.visible && node.parent!.visible;
  };
  const arc = { shape: 'arc', angle: 0, spread: 1, length: 3 } as const;
  const traces = { first: 'kharvex-slash', second: 'kharvex-slash', cleave: 'kharvex-cleave',
    rift: 'kharvex-rift', bolt: 'kharvex-x-cut', chop: 'kharvex-smash' } as const;
  for (const [stage, name] of Object.entries(traces)) {
    b.impact = { stage: stage as keyof typeof traces, side: 1, start: b.position, facing: 0, age: .1,
      area: stage === 'chop' || stage === 'rift' || stage === 'bolt'
        ? { shape: 'lane', length: 3.9, width: 2.55, landing: false } : arc };
    view.update!(b, state);
    for (const other of new Set(Object.values(traces))) assert.equal(shown(other), other === name, stage + ' ' + other);
    assert.equal(shown('kharvex-rocks'), stage === 'chop');
  }
  const status = view.root.getObjectByName('kharvex-status')!;
  assert.ok(!status.visible);
  const player = getPlayer(state)!;
  player.position = { x: 3, z: 2 };
  player.wound = { stacks: 2, untilTick: state.tick + 60, nextTick: state.tick + 60 };
  player.stunnedUntilTick = state.tick + 9;
  player.slowUntil = state.timeSeconds + 1;
  view.update!(b, state);
  assert.ok(status.visible);
  assert.equal(status.position.x, 3 - b.position.x);
  assert.equal(status.position.z, 2 - b.position.z);
  assert.equal(playerStatus(player, state), 'Choáng · Vết thương ×2 · Chậm');
  view.dispose!();
});

test('4C · the X follows its damage front even when fired directly into a wall', () => {
  const { state } = createSimulation([], false);
  const b = spawnKharvex(state);
  const view = createKharvexView();
  const x = view.root.getObjectByName('kharvex-x-cut')!;
  for (const length of [1.08, 15]) {
    b.end = { x: b.start.x, z: b.start.z + length };
    b.area = { shape: 'lane', length, width: 5.6, landing: false };
    b.stage = 'cross';
    b.travel = 0;
    view.update!(b, state);
    assert.ok(x.position.z <= length);
    b.stage = 'bolt';
    for (let tick = 1; tick <= 27; tick++) {
      b.travel = tick / 27;
      view.update!(b, state);
      assert.equal(x.scale.x, 1);
      assert.ok(x.position.z - 1.9 * x.scale.z >= -1e-8);
      assert.ok(Math.abs(x.position.z + 1.9 * x.scale.z - length * b.travel) < 1e-8);
    }
    b.impact = { stage: 'bolt', side: 1, area: b.area, start: b.start, facing: b.facing, age: .1 };
    b.stage = 'recover';
    b.area = undefined;
    b.travel = 0;
    view.update!(b, state);
    assert.ok(Math.abs(x.position.z + 1.9 * x.scale.z - length) < 1e-8);
    b.impact = undefined;
  }
  view.dispose!();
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
  assert.ok(Math.abs(x.position.z - 4.1) < 1e-8); // The front tips lie on the damage line at 6 m.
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

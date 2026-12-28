import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh } from 'three';
import { createSimulation } from '../src/game/simulation';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import { spawnShooter } from '../src/game/shooter';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { createRiftModule, spawnRift } from '../src/modules/rift-enemy';
import type { RiftSpawn } from '../src/modules/rift-enemy';
import { createRiftView } from '../src/view/rift-enemy';
import { createShooterView } from '../src/view/shooter';
import { createChargerView } from '../src/view/charger';
import { chargerRange, spawnCharger } from '../src/modules/charger';

function fixture(species: RiftSpawn['species'], gap = 1, wounded = false) {
  const sim = createSimulation([createPlayerModule().simulation!, createRiftModule().simulation!], false);
  sim.reset();
  const { state } = sim;
  const player = getPlayer(state)!;
  ensureCombatHealth(player, 100);
  const enemy = spawnRift(state, { id: 'bug', species, position: { x: 0, z: -gap }, delay: 0 });
  if (wounded) getCombatHealth(enemy)!.hp /= 2;
  const view = createRiftView(enemy);
  function advance(n: number) {
    for (let i = 0; i < n; i++) sim.step();
    view.update!(enemy, state);
  }
  advance(1);
  return { enemy, player, view, advance, node: (name: string) => view.root.getObjectByName(name)! };
}

test('Húc Giáp chỉ kéo vệt khi lao, Gai Nhãn hạ từng gai sau mỗi viên', () => {
  const sim = createSimulation([], false);
  sim.reset();
  const { state } = sim;
  const charger = spawnCharger(state, { id: 'ram', position: { x: 0, z: 0 } });
  const ram = createChargerView(charger, chargerRange);
  const wake = ram.root.getObjectByName('Crimson wake')!;
  ram.update!(charger, state);
  assert.equal(wake.visible, false);
  charger.phase = { kind: 'charging', began: 0, attackId: 'charge', hits: new Map(), remaining: chargerRange };
  ram.update!(charger, state);
  assert.equal(wake.visible, true);
  ram.dispose!();
  const shooter = spawnShooter(state, 'shooter', { x: 3, z: 1 });
  const view = createShooterView();
  const spines = view.root.getObjectsByProperty('name', 'Dorsal quill');
  assert.equal(spines.length, 3);
  shooter.phase = 'volley';
  for (let i = 0; i <= 3; i++) {
    shooter.shotsFired = i;
    view.update!(shooter, state);
    assert.equal(spines.filter(node => node.rotation.x > 0).length, 3 - i);
  }
  view.dispose!();
});

for (const species of ['scythe', 'reaper', 'shield', 'miner', 'spore', 'warden'] as const) {
  test(species + ' · hiệu ứng bám điểm khóa, tự tắt và giải phóng hình học', () => {
    const { enemy, view, advance, node } = fixture(species);
    const strike = enemy.strike!;
    const position = node('Strike warning').position.clone();
    assert.equal(node('Strike resolved').visible, false);
    advance(Math.round(strike.windup * 60) + 4);
    const impact = node('Strike resolved');
    assert.ok(impact.visible);
    assert.ok(impact.position.equals(position));
    assert.equal(impact.scale.x, strike.radius);
    if (species === 'scythe') {
      assert.equal(enemy.strike?.slash, 2);
      assert.equal(enemy.blast?.slash, 1);
      assert.ok(node('Strike warning').visible);
      advance(33);
      assert.equal(enemy.blast?.slash, 2);
      assert.ok(node('scythe impact').scale.x < 0);
    }
    advance(24);
    assert.equal(impact.visible, false);
    const pending = new Set();
    view.root.traverse(part => {
      if (!(part instanceof Mesh)) return;
      const geometry = part.geometry;
      geometry.computeBoundingSphere();
      assert.ok(Number.isFinite(geometry.boundingSphere.radius));
      pending.add(geometry);
      geometry.addEventListener('dispose', () => pending.delete(geometry));
    });
    view.dispose!();
    assert.equal(pending.size, 0);
  });
}

test('Hộ Vệ · chuyển từ dấu sang vành gai, không phủ tâm an toàn', () => {
  const { node, advance, view } = fixture('warden', 4);
  assert.ok(node('Pincer mark').visible);
  advance(120);
  assert.ok(node('Hollow band').visible);
  assert.equal(node('Pincer mark').visible, false);
  advance(60);
  assert.ok(node('ring impact').visible);
  assert.equal(node('stomp impact').visible, false);
  const ring = node('ring impact') as Mesh;
  const points = ring.geometry.getAttribute('position');
  for (let i = 0; i < points.count; i++) {
    const r = Math.hypot(points.getX(i), points.getZ(i)) * ring.parent!.scale.x;
    assert.ok(r >= 2.4 && r <= 5.6, 'Spike outside the damaging band: ' + r);
  }
  view.dispose!();
});

test('Hộ Vệ · dấu cũ nổ đúng chỗ khi dấu tiếp theo đón đầu Keneji', () => {
  const { enemy, player, node, advance, view } = fixture('warden', 6, true);
  const first = enemy.strike!;
  assert.ok(first.followUp);
  player.position = { x: 4, z: 0 };
  advance(54);
  assert.ok(node('Strike resolved').visible && node('Strike warning').visible);
  assert.equal(node('Strike resolved').position.x, first.center.x);
  assert.equal(node('Strike warning').position.x, 4);
  advance(42);
  assert.equal(node('Strike resolved').position.x, 4);
  assert.equal(node('Strike warning').visible, false);
  view.dispose!();
});

test('Hộ Vệ · dậm giáp tạo vết nứt ở tâm thay vì vành gai', () => {
  const { node, advance, view } = fixture('warden');
  advance(120 + 49);
  assert.ok(node('Strike resolved').visible && node('stomp impact').visible);
  assert.equal(node('ring impact').visible, false);
  assert.equal(node('Strike resolved').scale.x, 3.4);
  view.dispose!();
});
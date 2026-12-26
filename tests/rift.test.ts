import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import { createSimulation } from '../src/game/simulation';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { createRiftModule, spawnRift } from '../src/modules/rift-enemy';
import type { RiftSpawn } from '../src/modules/rift-enemy';
import { getWarning } from '../src/view/combat-hud';
import { createRiftView } from '../src/view/rift-enemy';

test('Chân Liềm Tốc bước lệch nhịp rồi trụ lại khi vung liềm', () => {
  const f = duel('reaper', -5);
  const view = createRiftView(f.enemy);
  const joints = view.root.getObjectsByProperty('name', 'Khớp chân');
  assert.equal(joints.length, 6);
  view.update?.(f.enemy, f.state);
  assert.ok(joints.some(joint => joint.rotation.z !== 0));
  f.ticks(40);
  view.update?.(f.enemy, f.state);
  assert.equal(f.enemy.phase, 'windup');
  assert.ok(joints.every(joint => joint.rotation.z === 0));
  view.dispose?.();
});

function duel(species: RiftSpawn['species'], z = -1) {
  const sim = createSimulation([createPlayerModule().simulation!, createRiftModule().simulation!], false);
  sim.reset();
  const { state } = sim;
  const player = getPlayer(state)!;
  const hp = ensureCombatHealth(player, 100);
  const enemy = spawnRift(state, { id: 'foe', species, position: { x: 0, z }, delay: 0 });
  function ticks(count: number) {
    for (let i = 0; i < count; i++) sim.step();
  }
  function strike(damage: number, stunSeconds = 0) {
    sim.dispatch({ type: 'attack', attack: {
      id: 'hammer-' + state.tick, sourceId: player.id, damage, stunSeconds, impact: 'heavy',
      area: { shape: 'circle', center: enemy.position, radius: 1 },
    } });
    sim.step();
  }
  const view = createRiftView(enemy);
  sim.step();
  view.update?.(enemy, state);
  view.dispose?.();
  return { sim, state, player, hp, enemy, strike, ticks };
}

test('Liềm Tốc · đếm ngược, trúng một lần và hồi thế', () => {
  const f = duel('reaper');
  assert.match(getWarning(f.state)!.text, /Liềm Tốc/);
  f.ticks(26);
  assert.equal(f.hp.hp, 100);
  f.ticks(2);
  assert.equal(f.hp.hp, 91);
  assert.equal(f.enemy.phase, 'recovery');
  assert.equal(getWarning(f.state), undefined);
});

test('Liềm Tốc · tiếp cận, ngắt bằng choáng và loại bỏ khi gục', () => {
  const f = duel('reaper', -5);
  f.ticks(40);
  assert.ok(f.enemy.strike);
  f.strike(20, 0.5);
  assert.equal(getCombatHealth(f.enemy)?.hp, 25);
  assert.equal(f.enemy.phase, 'stunned');
  f.ticks(26);
  assert.equal(f.hp.hp, 100);
  f.strike(28);
  assert.equal(f.state.entities.has(f.enemy.id), false);
});

test('Bào Tử · khóa điểm, đi bộ ra khỏi vùng và đứng lại chịu đúng một lần sát thương', () => {
  const f = duel('spore', -9);
  assert.deepEqual(f.enemy.strike?.center, { x: 0, z: 0 });
  f.sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
  f.ticks(60);
  assert.equal(f.hp.hp, 100);
  const still = duel('spore', -9);
  still.ticks(59);
  assert.equal(still.hp.hp, 100);
  still.ticks(10);
  assert.equal(still.hp.hp, 87);
});

test('Bào Tử · hạ quái hoặc gây choáng hủy vùng nguy hiểm', () => {
  for (const damage of [20, 100]) {
    const f = duel('spore', -8);
    f.strike(damage, 1);
    assert.equal(getWarning(f.state), undefined);
    f.ticks(60);
    assert.equal(f.hp.hp, 100);
  }
});

test('Hộ Vệ · ngắt dấu cam, miễn choáng khi dậm và nhận thêm sát thương khi hồi thế', () => {
  const f = duel('warden');
  f.strike(20, 0.5);
  assert.equal(f.enemy.phase, 'stunned');
  f.ticks(30);
  assert.equal(f.enemy.strike?.armored, true);
  assert.equal(getWarning(f.state)?.phase, 'locked');
  f.strike(20, 1);
  assert.equal(f.enemy.phase, 'windup');
  f.ticks(47);
  assert.equal(f.hp.hp, 76);
  assert.ok(f.player.staggerUntilTick > f.state.tick);
  f.strike(20);
  assert.equal(getCombatHealth(f.enemy)?.hp, 410);
  f.strike(300);
  assert.equal(f.state.entities.has(f.enemy.id), false);
});

test('Hộ Vệ · vành gai ở tầm trung để trống tâm, tránh được bằng cách lùi xa', () => {
  for (const [gap, hp] of [[1.5, 84], [2.2, 65], [4, 65], [6.2, 84]]) {
    const f = duel('warden', -4);
    f.ticks(120);
    assert.equal(f.enemy.strike?.innerRadius, 2.4);
    assert.match(getWarning(f.state)!.text, /Vành gai/);
    f.player.position = { x: 0, z: gap - 4 };
    f.ticks(57);
    assert.equal(f.hp.hp, hp);
  }
});

test('Hộ Vệ · dưới nửa máu, dấu nối tiếp khóa hướng di chuyển và có thể ngắt', () => {
  const f = duel('warden', -6);
  f.strike(250);
  f.ticks(180);
  assert.equal(f.enemy.strike?.innerRadius, 2.4);
  f.player.position = { x: 0, z: 4 };
  while (!f.enemy.strike?.followUp && f.state.tick < 500) f.ticks(1);
  assert.ok(f.enemy.strike?.followUp);
  f.sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
  f.ticks(54);
  assert.match(f.enemy.strike!.warning, /lần hai/);
  assert.ok(f.enemy.strike!.center.x > f.player.position.x);
  f.strike(1, 0.8);
  assert.equal(f.enemy.strike, undefined);
  assert.equal(f.enemy.phase, 'stunned');
});

test('Hộ Vệ · Keneji đứng yên sẽ thua', () => {
  const f = duel('warden', -6);
  f.ticks(54);
  assert.equal(f.hp.hp, 84);
  f.ticks(1200);
  assert.equal(f.hp.hp, 0);
});

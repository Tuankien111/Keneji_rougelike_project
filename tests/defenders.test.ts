import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import { districtConfig } from '../src/game/config';
import type { Attack } from '../src/game/contracts';
import { newHero } from '../src/game/elements';
import { createWing, windSimulation } from '../src/modules/wind';
import { createSimulation } from '../src/game/simulation';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { createRiftModule, spawnRift } from '../src/modules/rift-enemy';
import { createRiftView } from '../src/view/rift-enemy';

function encounter(species: 'shield' | 'miner', x = 0) {
  const sim = createSimulation([createPlayerModule().simulation!, windSimulation, createRiftModule().simulation!], false);
  sim.reset();
  const { state } = sim;
  state.bounds = districtConfig;
  const player = getPlayer(state)!;
  player.position = { x, z: 0 };
  const hp = ensureCombatHealth(player, 100);
  const enemy = spawnRift(state, { id: 'foe', species, position: { x, z: species === 'shield' ? -1.6 : -9 }, delay: 0 });
  const health = getCombatHealth(enemy)!;
  const view = createRiftView(enemy);
  function advance(ticks: number) {
    for (let i = 0; i < ticks; i++) sim.step();
    view.update?.(enemy, state);
  }
  function attack(id: string, extra: Partial<Attack> = {}) {
    sim.dispatch({ type: 'attack', attack: {
      id, sourceId: player.id, damage: 10, impact: 'light',
      area: { shape: 'circle', center: enemy.position, radius: 0.1 }, ...extra,
    } });
    advance(1);
  }
  advance(1);
  return { sim, hp, health, player, enemy, advance, attack, view };
}

test('Khiên Thép chặn cả choáng khi thủ, hở lưng và hạ khiên sau cú húc', () => {
  const f = encounter('shield');
  f.attack('swing', { stunSeconds: 1 });
  assert.equal(f.enemy.phase, 'windup');
  assert.equal(f.health.hp, 90);
  f.player.position = { x: 0, z: -3 };
  f.attack('swing');
  assert.equal(f.health.hp, 90);
  f.attack('flank');
  assert.equal(f.health.hp, 80);
  f.advance(45);
  assert.equal(f.hp.hp, 100);
  assert.equal(f.enemy.phase, 'recovery');
  f.player.position = { x: 0, z: 0 };
  f.attack('counter');
  assert.equal(f.health.hp, 70);
  f.advance(96);
  assert.ok(f.enemy.guarding);
  f.advance(48);
  assert.equal(f.hp.hp, 88);
  f.view.dispose?.();
});

test('Khiên tính hướng đường bay, không cản mưa tên, sát thương duy trì và dọn phòng', () => {
  const f = encounter('shield');
  const from = { x: 0, z: -3 };
  const to = { x: 0, z: 0 };
  f.attack('out', { delivery: 'thrown-hammer', area: { shape: 'capsule', from: to, to: from, radius: 1 } });
  assert.equal(f.health.hp, 90);
  f.attack('back', { delivery: 'thrown-hammer', area: { shape: 'capsule', from, to, radius: 1 } });
  f.attack('rain:1');
  f.attack('burn:2');
  f.attack('special-impact-foe-tick-1');
  assert.equal(f.health.hp, 50);
  f.attack('test-clear-5', { damage: 9999 });
  assert.equal(f.health.hp, 0);
  f.view.dispose?.();
});

test('Khiên Thép chặn lông lượt đi nhưng bị hất khi thu từ sau lưng', t => {
  // No critical hits, so each blow has one exact value.
  t.mock.method(Math, 'random', () => .99);
  const f = encounter('shield');
  f.player.hero = newHero('wind');
  f.player.wing = createWing();
  const aim = { x: 0, z: -10 };
  f.sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  f.sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  f.advance(14);
  assert.equal(f.health.hp, 90);
  assert.equal(f.enemy.phase, 'windup');
  f.sim.dispatch({ type: 'secondary', aim });
  f.advance(15);
  // A recalled feather deals 40% of its shot when it returns from behind the shield.
  assert.equal(f.health.hp, 85.5);
  assert.equal(f.enemy.launch?.duration, 0.24);
  f.view.dispose?.();
});

test('Khiên xét hướng phát sóng kể cả khi Keneji đã di chuyển', () => {
  const f = encounter('shield');
  f.attack('wave:1', { origin: { x: 0, z: -3 } });
  assert.equal(f.health.hp, 80);
  f.player.position = { x: 0, z: -3 };
  f.attack('wave:2', { origin: { x: 0, z: 0 } });
  assert.equal(f.health.hp, 80);
  f.view.dispose?.();
});

test('Phóng Mìn khóa điểm ngắm trong sân rộng, nổ sau 1,5 giây đúng một lần', () => {
  const f = encounter('miner', 15);
  assert.deepEqual(f.enemy.strike?.center, { x: 15, z: 0 });
  f.advance(89);
  assert.equal(f.hp.hp, 100);
  f.advance(1);
  assert.equal(f.hp.hp, 86);
  assert.equal(f.enemy.phase, 'recovery');
  f.advance(90);
  assert.equal(f.hp.hp, 86);
  f.view.dispose?.();
});

test('Rời vòng mìn hoặc làm choáng Phóng Mìn đều tránh được vụ nổ', () => {
  const f = encounter('miner');
  f.player.position = { x: 4, z: 0 };
  f.advance(89);
  assert.deepEqual(f.enemy.strike?.center, { x: 0, z: 0 });
  f.advance(1);
  assert.equal(f.hp.hp, 100);
  f.advance(132);
  assert.ok(f.enemy.strike);
  f.attack('lift', { stunSeconds: 1 });
  assert.equal(f.enemy.strike, undefined);
  f.advance(90);
  assert.equal(f.hp.hp, 100);
  f.view.dispose?.();
});

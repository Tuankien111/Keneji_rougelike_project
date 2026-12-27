import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureCombatHealth } from '../src/game/combat';
import type { GameEntity } from '../src/game/contracts';
import { createSimulation } from '../src/game/simulation';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { nearestTarget, stickPosition } from '../src/modules/touch-input';

function arena() {
  const simulation = createSimulation([createPlayerModule().simulation!], false);
  simulation.reset();
  const player = getPlayer(simulation.state)!;
  return { simulation, player };
}

test('Cảm ứng · tự ngắm chuyển theo khoảng cách, bỏ qua vật cản và địch đã gục', () => {
  const { simulation: { state }, player } = arena();
  ensureCombatHealth(player, 100);
  const add = (kind: GameEntity['kind'], x: number) => {
    const entity = { kind, id: kind, position: { x, z: 0 }, facing: 0, radius: .5 };
    state.entities.set(entity.id, entity);
    return entity;
  };
  add('obstacle', 1);
  assert.equal(nearestTarget(state, player), null);
  const boss = add('boss', 5);
  const egg = add('egg', 2);
  ensureCombatHealth(boss, 100);
  const hp = ensureCombatHealth(egg, 100);
  assert.deepEqual(nearestTarget(state, player), egg.position);
  player.position = { x: 4, z: 0 };
  assert.deepEqual(nearestTarget(state, player), boss.position);
  player.position = { x: 0, z: 0 };
  hp.hp = 0;
  assert.deepEqual(nearestTarget(state, player), boss.position);
  state.entities.delete(boss.id);
  assert.equal(nearestTarget(state, player), null);
});

test('Cảm ứng · analog có vùng chết, tăng tốc theo độ kéo và giữ nguyên tốc độ WASD', () => {
  const { simulation, player } = arena();
  assert.equal(stickPosition(0, 0, 25).strength, 0);
  assert.equal(stickPosition(2, -1, 25).strength, 0);
  const stick = stickPosition(14, 0, 25);
  const direction = { x: stick.right, z: stick.down };
  simulation.dispatch({ type: 'move', direction, strength: stick.strength });
  simulation.step();
  const half = player.position.x;
  assert.ok(half > 0);
  simulation.dispatch({ type: 'move', direction });
  simulation.step();
  assert.ok(Math.abs(player.position.x - 3 * half) < 1e-8);
  const far = stickPosition(60, -80, 25);
  assert.equal(far.strength, 1);
  assert.equal(Math.hypot(far.right, far.down), 1);
});

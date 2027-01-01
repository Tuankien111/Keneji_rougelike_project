import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attackOverlaps, getCombatHealth } from '../src/game/combat';
import { floorRooms, floorZero, type RunRoom } from '../src/game/floor-zero';
import { firstObstacleContact, getEnemyObstacles } from '../src/game/obstacles';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { summonTicks } from '../src/modules/reinforcements';
import { clearTestRoom, createRunCombat } from '../src/modules/run-combat';
import { encounterLayout } from '../src/modules/run-rooms';
import { trapArea, type SpikeTrap } from '../src/modules/traps';
import { runOverlay } from '../src/ui/run';

function roomTest(room: RunRoom, random = () => 0, mode: '4b' | '3a' = '4b') {
  const run = createRun(mode, () => .5, () => ({}));
  run.transform('storm');
  if (room !== 1) assert.ok(run.jumpToRoom(room));
  const combat = createRunCombat(run.status, () => .5, random);
  const sim = createSimulation(combat.modules.flatMap(m => m.simulation ?? []), false);
  sim.reset();
  const { state } = sim;
  const intro = runOverlay(run.status(), combat.waveInfo());
  run.begin();
  const player = getPlayer(state)!;
  const living = () => [...state.entities.values()].filter(e => e.kind !== 'player' && getCombatHealth(e)?.hp);
  const markers = () => [...state.entities.values()].filter(e => e.kind === 'summon');
  function step(n: number) {
    for (let i = 0; i < n; i++) sim.step();
  }
  function defeat(n: number) {
    assert.ok(n <= living().length);
    for (const enemy of living().slice(0, n)) {
      sim.dispatch({ type: 'attack', attack: {
        sourceId: player.id, id: 'rain:hit-' + enemy.id, damage: 9999, impact: 'light', targetId: enemy.id,
        area: { shape: 'circle', center: enemy.position, radius: 1 },
      } });
    }
    sim.step();
  }
  return { sim, run, combat, intro, state, player, living, markers, step, defeat };
}

test('Normal rooms roll every total and opening size, and clear only after the final partial wave', () => {
  for (let total = 10; total <= 15; total++) for (let opening = 3; opening <= 5; opening++) {
    const rolls = [(total - 10 + .5) / 6, (opening - 3 + .5) / 3];
    const { combat, living, markers, step, defeat, intro } = roomTest(1, () => rolls.shift() ?? .53);
    assert.ok(intro.detail.includes(total + ' quái · Mở đầu ' + opening));
    assert.equal(living().length, opening);
    assert.equal(combat.remaining(), total);
    assert.equal(combat.stats().kills, 0);
    for (let kills = 1; kills <= total; kills++) {
      defeat(1);
      assert.equal(combat.stats().kills, kills);
      assert.equal(combat.remaining(), total - kills);
      const count = kills % 3 ? 0 : Math.min(3, total - kills - living().length);
      assert.equal(markers().length, count);
      if (count) {
        step(summonTicks - 1);
        assert.equal(markers().length, count);
        const survivors = living().length;
        step(1);
        assert.equal(living().length, survivors + count);
        assert.equal(markers().length, 0);
      }
      assert.ok(living().length <= opening);
      assert.equal(combat.result(), kills < total ? 'fighting' : 'cleared');
    }
  }
});

test('Only normal Floor 0 rooms get reinforcements, at open points away from player, terrain and traps', () => {
  for (const room of floorRooms) {
    const { run, state, combat, player, defeat, markers, living, step } = roomTest(room, () => .999);
    if (floorZero[room].role !== 'normal') {
      assert.equal(combat.waveInfo(), undefined);
      const layout = encounterLayout(run.status());
      const fixed = layout.chargers.length + layout.shooters.length + (layout.rift?.length ?? 0);
      assert.equal(combat.remaining(), room === 7 || room === 14 ? 1 : fixed);
      continue;
    }
    assert.equal(living().length, 5);
    defeat(5);
    assert.equal(markers().length, 3);
    assert.equal([...state.entities.values()].filter(e => e.kind === 'charger').length, 0);
    assert.equal(combat.remaining(), 10);
    for (const point of markers()) {
      const { position } = point;
      assert.equal(firstObstacleContact(position, position, 1, getEnemyObstacles(state)), undefined);
      assert.ok(Math.hypot(position.x - player.position.x, position.z - player.position.z) >= 5);
      for (const entity of state.entities.values()) {
        if (entity.kind === 'trap') assert.ok(!attackOverlaps(trapArea(entity as SpikeTrap), point));
      }
    }
    step(summonTicks);
    assert.equal(living().length, 3);
    defeat(1);
    assert.equal(markers().length, 3);
    assert.equal(combat.stats().kills, 6);
  }
  assert.equal(roomTest(1, () => .999, '3a').combat.waveInfo(), undefined);
});

test('Arrival pauses with the simulation and relocates if the player enters the warning ring', () => {
  const { state, player, sim, markers, living, defeat, step } = roomTest(4);
  defeat(3);
  const marker = markers()[0];
  const previous = marker.position;
  sim.setPaused(true);
  const tick = state.tick;
  step(summonTicks);
  assert.equal(state.tick, tick);
  sim.setPaused(false);
  step(summonTicks - 1);
  player.position = previous;
  step(1);
  assert.notDeepEqual(marker.position, previous);
  assert.equal(living().length, 2);
  step(summonTicks);
  assert.equal(living().length, 3);
});

test('Dọn quái cancels pending arrivals and reserves without crediting unspawned enemies', () => {
  const { state, sim, combat, defeat, markers, step } = roomTest(1, () => .999);
  defeat(3);
  assert.equal(markers().length, 3);
  clearTestRoom(state, sim.dispatch);
  step(1);
  assert.equal(combat.result(), 'cleared');
  assert.equal(combat.stats().kills, 5);
  assert.equal(combat.remaining(), 0);
  assert.equal(markers().length, 0);
  step(120);
  assert.equal(combat.stats().kills, 5);
});

test('Jumping rooms resets the wave and death during a summon never awards a gate', () => {
  const { state, run, sim, combat, defeat, markers, step } = roomTest(1);
  defeat(3);
  assert.equal(markers().length, 3);
  run.jumpToRoom(3);
  sim.reset();
  run.begin();
  assert.equal(combat.stats().kills, 0);
  assert.equal(markers().length, 0);
  defeat(3);
  getCombatHealth(getPlayer(state))!.hp = 0;
  step(1);
  assert.equal(combat.result(), 'defeat');
  assert.equal(markers().length, 0);
  assert.equal(combat.stats().kills, 3);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import { createSimulation } from '../src/game/simulation';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { createRiftModule, spawnRift } from '../src/modules/rift-enemy';
import type { RiftSpawn } from '../src/modules/rift-enemy';
import { getWarning } from '../src/view/combat-hud';
import { createRiftView } from '../src/view/rift-enemy';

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

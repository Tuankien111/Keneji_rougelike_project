import assert from 'node:assert/strict';
import test from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import type { Form } from '../src/game/elements';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { spawnRift } from '../src/modules/rift-enemy';
import { createTraining, roomResources } from '../src/modules/run-combat';
import { createSparring } from '../src/modules/sparring';
import { ultiCooldown, ultiProgress } from '../src/modules/ulti';

const forms: Form[] = ['storm', 'grass', 'earth', 'wind', 'fire'];

function duel(form: Form) {
  const run = createRun('3a');
  run.transform(form);
  run.begin();
  const room = createSparring();
  const sim = createSimulation(createTraining(run.status, room).flatMap(m => m.simulation ?? []), false);
  sim.reset();
  room.clear();
  const p = getPlayer(sim.state)!;
  p.training = false;
  // A warden is too heavy to pull, so every element hits the same target.
  const enemy = spawnRift(sim.state, { id: 'dummy', species: 'warden', position: { x: 0, z: p.position.z - 4 }, delay: 999 });
  const health = getCombatHealth(enemy)!;
  health.hp = health.maxHp = 1e6;
  sim.setAim(enemy.position);
  const step = (n = 1) => { for (let i = 0; i < n; i++) sim.step(); };
  const press = () => { sim.dispatch({ type: 'zone' }); step(); };
  return { sim, p, enemy, health, step, press };
}

for (const form of forms) {
  test('Ulti · ' + form + ' vận đúng 3 giây, khóa đòn khác, gây sát thương rồi hồi chiêu', () => {
    const { sim, p, health, step, press } = duel(form);
    press();
    assert.ok(p.ulti!.channel !== null);
    step(90);
    assert.ok(Math.abs(ultiProgress(p, sim.state.tick) - .5) < .02);
    assert.equal(p.damageTakenMultiplier, .5);
    sim.dispatch({ type: 'primary', phase: 'pressed', aim: { x: 0, z: 0 } });
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim: { x: 0, z: 0 } });
    sim.dispatch({ type: 'secondary', aim: { x: 0, z: 0 } });
    step(88);
    assert.equal(health.hp, health.maxHp);
    assert.equal(p.ulti!.cast, null);
    step(3);
    assert.ok(p.ulti!.cast);
    if (form !== 'earth' && form !== 'wind') assert.equal(p.energy, 0);
    press();
    assert.equal(p.ulti!.channel, null);
    step(460);
    assert.equal(p.ulti!.cast, null);
    const dealt = health.maxHp - health.hp;
    assert.ok(dealt > 500 && dealt < 2000, form + ' ' + dealt);
    assert.ok(roomResources(sim.state).zone! > 0);
    p.energy = p.maxEnergy;
    press();
    assert.equal(p.ulti!.channel, null);
    step(ultiCooldown - 460);
    press();
    assert.ok(p.ulti!.channel !== null);
  });
}

test('Ulti · lướt hủy vận chiêu mà không mất Mana hay hồi chiêu', () => {
  const { sim, p, step, press } = duel('storm');
  press();
  step(100);
  sim.dispatch({ type: 'dash' });
  step(120);
  assert.equal(p.ulti!.channel, null);
  assert.equal(p.ulti!.cast, null);
  assert.equal(p.ulti!.ready, 0);
  assert.equal(p.energy, p.maxEnergy);
});

test('Ulti · Earth nạp đầy Giáp, Nature gieo hạt khắp rừng gai', () => {
  const earth = duel('earth');
  earth.p.armor = 3;
  earth.press();
  earth.step(181);
  assert.equal(earth.p.armor, earth.p.hero!.armor);
  const grass = duel('grass');
  grass.press();
  grass.step(182);
  assert.ok(grass.p.fighter!.marks.has(grass.enemy));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import { forms, type Form } from '../src/game/elements';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createTraining } from '../src/modules/run-combat';
import { refillTicks, sparringSlots } from '../src/modules/sparring';

const species = ['charger', 'shooter', 'rift'];

function dodgeRoom(form: Form) {
  const run = createRun('3a');
  run.transform(form);
  run.begin();
  const hits: number[] = [];
  const sim = createSimulation([...createTraining(run.status, true).flatMap(m => m.simulation ?? []), {
    event(event) {
      if (event.type === 'hit' && event.targetId === 'keneji') hits.push(event.damage);
    },
  }], false);
  sim.reset();
  const step = (n = 1) => { for (let i = 0; i < n; i++) sim.step(); };
  const enemies = () => [...sim.state.entities.values()]
    .filter(e => species.includes(e.kind) && getCombatHealth(e)!.hp > 0);
  const p = getPlayer(sim.state)!;
  let serial = 0;
  function strike(sourceId: string, targetId: string, damage: number) {
    const target = sim.state.entities.get(targetId)!;
    const id = 'probe-' + ++serial;
    sim.dispatch({ type: 'attack', attack: {
      id, sourceId, targetId, damage, impact: 'light', area: { shape: 'circle', center: target.position, radius: 1 },
    } });
    sim.dispatch({ type: 'attack-ended', attackId: id });
  }
  return { sim, p, hits, step, enemies, strike, health: getCombatHealth(p)! };
}

for (const form of Object.keys(forms) as Form[]) {
  test(`Phòng né chiêu · ${forms[form].name} đứng yên 60 giây vẫn sống và được hồi đầy`, () => {
    const { sim, step, enemies, hits, health } = dodgeRoom(form);
    assert.equal(enemies().length, 5);
    let refills = 0;
    for (let i = 0, hp = health.hp; i < 3600; i++) {
      step();
      assert.ok(health.hp >= 1);
      if (hp < health.maxHp && health.hp === health.maxHp) refills++;
      hp = health.hp;
    }
    assert.ok(hits.some(damage => damage > 0));
    assert.ok(refills > 0);
    assert.equal(enemies().length, 5);
    assert.ok(![...sim.state.entities.values()].some(e => e.kind === 'target'));
  });
}

test('Phòng né chiêu · đòn chí tử để lại 1 HP rồi hồi đầy sau 1 giây', () => {
  const { step, p, health, hits, sim } = dodgeRoom('storm');
  // Keep the squad out of reach so only the shooter's own bullets are resolved.
  for (const { id } of sparringSlots) if (id !== 'spar-shooter') sim.state.entities.delete(id);
  health.hp = 2;
  for (let i = 0; i < 900 && !hits.length; i++) step();
  assert.deepEqual(hits, [1]);
  assert.equal(health.hp, 1);
  assert.ok(p.refillTick);
  step(refillTicks - 1);
  assert.equal(health.hp, 1);
  step();
  assert.equal(health.hp, health.maxHp);
  assert.equal(p.refillTick, undefined);
});

test('Phòng né chiêu · quái bị hạ trở lại sau 2 giây với đủ HP, có vòng báo trước', () => {
  const { sim, step, enemies, strike } = dodgeRoom('fire');
  for (const { id } of sparringSlots) strike('keneji', id, 9999);
  step();
  assert.equal(enemies().length, 0);
  step(90);
  assert.equal([...sim.state.entities.values()].filter(e => e.kind === 'summon').length, 5);
  assert.equal(enemies().length, 0);
  step(32);
  assert.equal(enemies().length, 5);
  for (const enemy of enemies()) {
    const { hp, maxHp } = getCombatHealth(enemy)!;
    assert.equal(hp, maxHp);
  }
});

test('Phòng né chiêu · giữ cơ chế hồi chiêu của Phòng tập', () => {
  const { sim, step, p } = dodgeRoom('fire');
  sim.dispatch({ type: 'secondary', aim: { x: 0, z: -6 } });
  step();
  assert.equal(p.energy, p.maxEnergy);
  assert.equal(p.caster!.secondary, 0);
  sim.dispatch({ type: 'dash' });
  step(13);
  assert.deepEqual(p.dash.readyTicks, [0, 0]);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import { forms, type Form } from '../src/game/elements';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createTraining } from '../src/modules/run-combat';
import { createSparring, refillTicks, sparringSlots } from '../src/modules/sparring';
import { getWarning } from '../src/view/combat-hud';
import type { Kharvex } from '../src/game/kharvex';

const species = ['charger', 'shooter', 'rift'];

test('Phòng tập · hạ Kharvex giữa cú vồ tắt ngay cảnh báo nhưng vẫn hồi sinh', () => {
  const { room, sim, p, step, strike } = dodgeRoom('storm');
  room.clear();
  room.add('kharvex');
  const boss = [...sim.state.entities.values()].find(e => e.kind === 'boss') as Kharvex;
  for (let i = 0; i < 600 && !(boss.stage === 'pounce' && boss.area); i++) step();
  assert.equal(boss.stage, 'pounce');
  assert.ok(getWarning(sim.state));
  strike(p.id, boss.id, 99999);
  step();
  assert.equal(getWarning(sim.state), undefined);
  assert.ok(!sim.state.entities.has(boss.id));
  step(90);
  assert.ok(sim.state.entities.has('summon-' + boss.id));
  step(31);
  const next = sim.state.entities.get(boss.id);
  assert.ok(next && next !== boss && getCombatHealth(next)!.hp > 0);
});

test('Phòng tập · Húc Giáp nở từ trứng không để lại xác qua ba đời Varkha', () => {
  const { room, sim, p, step, strike, enemies } = dodgeRoom('storm');
  room.clear();
  room.add('varkha');
  for (let cycle = 0; cycle < 3; cycle++) {
    const boss = [...sim.state.entities.values()].find(e => e.kind === 'boss')!;
    strike(p.id, boss.id, 99999);
    step(302);
    const brood = enemies();
    assert.equal(brood.length, 3);
    for (const child of brood) strike(p.id, child.id, 99999);
    strike(p.id, boss.id, 99999);
    step();
    assert.ok(![...sim.state.entities.values()].some(e => e.kind === 'charger'));
    step(122);
  }
});

test('Phòng tập · mỗi lượt mới có một Húc Giáp và hai Gai Nhãn', () => {
  const { sim, room, enemies } = dodgeRoom('storm');
  const opening = ['charger', 'shooter', 'shooter'];
  assert.deepEqual(enemies().map(e => e.kind), opening);
  assert.equal(room.add('charger'), 1);
  assert.equal(room.add('target', 2), 2);
  sim.reset();
  assert.deepEqual(enemies().map(e => e.kind), opening);
  assert.ok(![...sim.state.entities.values()].some(e => e.kind === 'target'));
});

test('Phòng tập · thêm nhiều loại khi tạm dừng, boss độc lập, dọn sạch và thêm lại', () => {
  const { sim, room, step, health, p } = dodgeRoom('fire');
  step(120);
  sim.setPaused(true);
  room.clear();
  for (const kind of ['charger', 'shooter', 'scythe', 'reaper', 'spore', 'miner', 'shield', 'warden',
    'varkha', 'kharvex', 'target'] as const) {
    assert.equal(room.add(kind, 2), 2);
  }
  const bots = [...sim.state.entities.values()].filter(e => e !== p && getCombatHealth(e));
  assert.equal(bots.length, 22);
  assert.equal(bots.filter(e => e.kind === 'boss').length, 4);
  for (const a of bots) for (const b of bots) {
    if (a !== b) assert.ok(Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) > a.radius + b.radius);
  }
  sim.setPaused(false);
  for (let i = 0; i < 600; i++) {
    step();
    getWarning(sim.state);
    assert.ok(health.hp > 0);
  }
  room.clear();
  const hp = health.hp;
  step(300);
  assert.ok(health.hp >= hp);
  assert.equal(getWarning(sim.state), undefined);
  assert.equal([...sim.state.entities.values()].filter(e => e !== p && getCombatHealth(e)).length, 0);
  assert.equal(room.add('kharvex'), 1);
  assert.equal(room.add('varkha'), 1);
  step(100);
  assert.equal([...sim.state.entities.values()].filter(e => e.kind === 'boss').length, 2);
});

test('Phòng tập · dọn cả vòng hồi sinh và đạn, giữ nguyên Keneji và giới hạn theo chỗ trống', () => {
  const { room, sim, p, step, strike, enemies } = dodgeRoom('wind');
  for (const slot of sparringSlots) strike(p.id, slot.id, 9999);
  step(90);
  const has = (kind: string) => [...sim.state.entities.values()].some(e => e.kind === kind);
  assert.ok(has('summon'));
  room.clear();
  step(200);
  assert.equal(enemies().length, 0);
  assert.ok(!has('summon'));
  assert.equal(room.add('shooter'), 1);
  for (let i = 0; !has('projectile') && i < 300; i++) step();
  assert.ok(has('projectile'));
  room.clear();
  assert.ok(!has('projectile'));
  assert.equal(getPlayer(sim.state), p);
  for (const n of [0, -1, 1.5, Infinity, NaN]) assert.equal(room.add('target', n), 0);
  const added = room.add('target', 10000);
  assert.ok(added > 0 && added < 10000);
  assert.equal(room.add('target'), 0);
});

function dodgeRoom(form: Form) {
  const run = createRun('3a');
  run.transform(form);
  run.begin();
  const hits: number[] = [];
  const room = createSparring();
  const sim = createSimulation([...createTraining(run.status, room).flatMap(m => m.simulation ?? []), {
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
  return { room, sim, p, hits, step, enemies, strike, health: getCombatHealth(p)! };
}

for (const form of Object.keys(forms) as Form[]) {
  test(`Phòng né chiêu · ${forms[form].name} đứng yên 60 giây vẫn sống và được hồi đầy`, () => {
    const { sim, step, enemies, hits, health } = dodgeRoom(form);
    assert.equal(enemies().length, 3);
    let refills = 0;
    for (let i = 0, hp = health.hp; i < 3600; i++) {
      step();
      assert.ok(health.hp >= 1);
      if (hp < health.maxHp && health.hp === health.maxHp) refills++;
      hp = health.hp;
    }
    assert.ok(hits.some(damage => damage > 0));
    assert.ok(refills > 0);
    assert.equal(enemies().length, 3);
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
  assert.equal([...sim.state.entities.values()].filter(e => e.kind === 'summon').length, 3);
  assert.equal(enemies().length, 0);
  step(32);
  assert.equal(enemies().length, 3);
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

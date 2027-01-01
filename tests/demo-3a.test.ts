import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { InstancedBufferGeometry, Mesh } from 'three';
import { createWings } from '../src/view/wings';
import { arenaConfig, districtConfig } from '../src/game/config';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import { applyUpgrade, createFloor, directDamage, newHero, setStat, upgrades } from '../src/game/elements';
import type { Playable } from '../src/game/elements';
import { getHammer } from '../src/game/hammer';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { createChargerModule } from '../src/modules/charger';
import { getPlayer } from '../src/modules/player';
import { clearTestRoom, createRunCombat } from '../src/modules/run-combat';
import { spawnTraps, trapModule } from '../src/modules/traps';
import { getWarning } from '../src/view/combat-hud';
import { chargeSize, createWing, readyFeathers, windSimulation } from '../src/modules/wind';
import { createPlayerModule } from '../src/modules/player';

test('3A · giữ cổng CR tới lần nâng cuối, CD chỉ áp dụng cho đánh thường', () => {
  for (const cr of [73, 74]) {
    const hero = setStat(newHero('wind'), 'cr', cr);
    assert.equal(applyUpgrade(hero, 'cr').cr, 75);
    assert.equal(directDamage(hero, 20, true, () => 0), 22.5);
    assert.equal(directDamage(hero, 20, false, () => 0), 15);
  }
  assert.equal(applyUpgrade(setStat(newHero('storm'), 'haste', 2.4), 'haste').haste, 2.5);
});

test('3A · mỗi tầng một Rare hợp lệ, tính cả cổng bỏ qua, không trùng và lọc theo hệ', () => {
  const hero = newHero('storm');
  const first = createFloor(() => 0);
  assert.ok(first.offer(hero, 1).includes('dash'));
  const second = createFloor(() => 0, first.rareShown());
  assert.ok(second.offer(hero, 1).includes('chain'));
  const none = createFloor(() => 0, 'chain');
  assert.ok(none.offer(applyUpgrade(hero, 'dash'), 1).every(key => upgrades[key][0] !== 'Rare'));
  const floor = createFloor(() => 0.999);
  for (let room = 1; room <= 5; room++) {
    const pair = floor.offer(hero, room);
    assert.equal(new Set(pair).size, 2);
    assert.equal(pair.includes('hp'), room <= 3);
    assert.equal(pair.includes('mana'), room <= 3);
  }
  const air = { ...newHero('wind'), cr: 75, haste: 2.5 };
  for (let i = 0; i < 100; i++) {
    const wind = createFloor(() => i / 100);
    const all = [1, 2, 3, 4, 5].flatMap(room => wind.offer(air, room));
    assert.equal(all.filter(k => upgrades[k][0] === 'Rare').length, 1);
    assert(!all.some(k => ['cr', 'haste', 'mana'].includes(k)));
  }
});

function setup(form: Playable) {
  const run = createRun('3a', () => 0);
  assert.equal(run.begin(), false);
  assert.ok(run.transform(form));
  const combat = createRunCombat(run.status);
  const sim = createSimulation(combat.modules.flatMap(m => m.simulation ?? []), false);
  return { run, combat, sim };
}

for (const form of ['wind', 'storm', 'fire', 'ice', 'grass', 'earth'] as const) {
  test('3A · dọn đủ sáu phòng, năm lần chọn, giữ chỉnh sửa và đặt lại ' + form, () => {
    const { run, combat, sim } = setup(form);
    run.edit('dmg', 200, run.status().hp);
    let dmg = 200;
    for (let room = 1; room <= 6; room++) {
      sim.reset();
      assert.ok(run.begin());
      assert.equal(sim.state.bounds, room === 6 ? arenaConfig : districtConfig);
      assert.equal(combat.remaining(), [3, 5, 6, 7, 8, 1][room - 1]);
      const traps = () => [...sim.state.entities.values()].filter(e => e.kind === 'trap').length;
      assert.equal(traps(), [2, 2, 3, 3, 4, 0][room - 1]);
      const player = getPlayer(sim.state)!;
      assert.equal(player.hero?.dmg, dmg);
      assert.equal(player.energy, player.hero!.mana);
      if (form === 'wind') assert.equal(readyFeathers(player.wing!), 8);
      const before = getCombatHealth(player)!.hp;
      clearTestRoom(sim.state, sim.dispatch);
      sim.step();
      assert.equal(combat.remaining(), 0);
      assert.equal(traps(), 0);
      assert.equal(combat.result(), 'cleared');
      assert.equal(getCombatHealth(player)!.hp, before);
      run.finish('cleared', before, combat.stats());
      if (room === 6) break;
      const { offers, choiceId } = run.status();
      assert.equal(offers?.length, 2);
      if (offers![0] === 'dmg') dmg += 10;
      assert.ok(run.chooseGate(0, choiceId));
      assert.equal(run.chooseGate(1, choiceId), false);
      if (room === 5) {
        assert.equal(run.status().phase, 'rest');
        assert.ok(run.depart());
      }
    }
    assert.equal(run.status().phase, 'victory');
    assert.equal(run.status().collected?.length, 5);
    run.reset();
    assert.equal(run.status().hero, undefined);
    assert.ok(run.transform(form));
    assert.equal(run.status().hero?.dmg, newHero(form).dmg);
  });
}

test('3A · bẫy báo đỏ một giây, chạm một lần mỗi đợt, Dash miễn sát thương', () => {
  const sim = createSimulation([createPlayerModule().simulation!, trapModule(() => 1).simulation!], false);
  sim.reset();
  spawnTraps(sim.state, 1);
  const p = getPlayer(sim.state)!;
  p.position = sim.state.entities.get('spikes-0')!.position;
  const hp = ensureCombatHealth(p, 100);
  function advance(to: number) {
    while (sim.state.tick < to) sim.step();
  }
  advance(154);
  assert.equal(getWarning(sim.state)?.text, 'Rời bẫy gai!');
  advance(212);
  assert.equal(hp.hp, 100);
  advance(239);
  assert.equal(hp.hp, 88);
  advance(451);
  sim.dispatch({ type: 'move', direction: { x: 0, z: 1 } });
  sim.dispatch({ type: 'dash' });
  advance(453);
  assert.equal(p.damageTakenMultiplier, 0);
  advance(480);
  assert.equal(hp.hp, 88);
  assert.equal(getWarning(sim.state), undefined);
});

const aim = { x: 0, z: -10 };
function windArena() {
  const sim = createSimulation([createPlayerModule().simulation!, windSimulation], false);
  sim.reset();
  const player = getPlayer(sim.state)!;
  player.hero = newHero('wind');
  const wing = player.wing = createWing();
  sim.setAim(aim);
  const steps = (n: number) => { for (let i = 0; i < n; i++) sim.step(); };
  const press = () => sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  const release = () => sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim });
  return { sim, wing, player, steps, press, release };
}

test('Gió · vệt gió có khi tụ và bắn, tắt sau khi dừng và thu gọn khi bay về', () => {
  const { sim, wing, player, steps, press, release } = windArena();
  const view = createWings();
  const frames = view.root.children.filter(child => child.name === 'Aero frame');
  const feathers = view.root.children.filter(child => child.name === 'Aero feather');
  const trail = view.root.children.find(child => child.name === 'Aero trail') as Mesh<InstancedBufferGeometry>;
  const current = view.root.children.find(child => child.name === 'Aero current')!;
  const shape = (i: number) => trail.geometry.getAttribute('shape').array.slice(i * 4, i * 4 + 4);
  assert.equal(frames.length, 2);
  assert.equal(feathers.length, 8);
  function render(n: number) {
    steps(n);
    view.update(sim.state.timeSeconds, wing, player, sim.state.tick);
    assert.ok(frames.every(frame => frame.visible && frame.parent === view.root && frame.position.z < 0));
    return trail.visible ? trail.geometry.instanceCount : 0;
  }
  press();
  assert.equal(render(117), 8);
  assert.ok(current.visible);
  assert.ok(feathers.every(blade => blade.position.z > 1));
  release();
  assert.equal(render(12), 8);
  const [length, girth] = shape(0);
  assert.equal(render(3), 8);
  assert.ok(shape(0)[1] > girth);
  assert.equal(render(40), 0);
  assert.ok(!current.visible);
  sim.dispatch({ type: 'secondary', aim });
  assert.equal(render(11), 8);
  assert.ok(feathers.every((_, i) => shape(i)[0] < length));
  assert.equal(render(23), 0);
  press();
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  assert.equal(render(4), 1);
  assert.ok(!current.visible);
  view.dispose();
});

test('Gió · nhịp đánh 1,2 và tốc độ chạy 150% độc lập', () => {
  const { sim, wing, player, steps, press } = windArena();
  assert.equal(player.hero!.haste, 1.2);
  assert.equal(player.hero!.spd, 150);
  press();
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  steps(1);
  assert.equal(wing.nextShot - sim.state.tick, 11);
});

test('Gió · hai đường thu lệch thời gian chỉ hất mỗi địch một lần mỗi đợt, từng lông gây 40% sát thương', t => {
  // No critical hits, so each blow has one exact value.
  t.mock.method(Math, 'random', () => .99);
  const spawns = [-1.5, -3].map((z, i) => ({ id: 'dummy-' + i, position: { x: 0, z }, startDelaySeconds: 10 }));
  const hits: string[] = [], cuts: string[] = [];
  const sim = createSimulation([createPlayerModule().simulation!, windSimulation,
    createChargerModule(spawns).simulation!, { event(e) {
      if (e.type !== 'hit') return;
      if (e.damage) {
        assert.equal(e.damage, 4.5);
        assert.equal(e.stunSeconds, 0);
        cuts.push(e.targetId);
        return;
      }
      assert.equal(e.stunSeconds, 0.24);
      hits.push(e.targetId);
    } }], false);
  sim.reset();
  const wing = getPlayer(sim.state)!.wing = createWing();
  for (let round = 1; round <= 2; round++) {
    for (const z of [-4, -10]) {
      wing.feathers.push({ id: 'quill-' + ++wing.serial, phase: 'waiting', legStart: 0, angle: 0, damage: 11.25, position: { x: 0, z } });
    }
    sim.dispatch({ type: 'secondary', aim });
    for (let i = 0; i < 25; i++) {
      if (i === 12) sim.dispatch({ type: 'secondary', aim });
      sim.step();
    }
    assert.equal(readyFeathers(wing), 8);
    for (const { id } of spawns) assert.equal(hits.filter(target => target === id).length, round);
    for (const { id } of spawns) assert.equal(cuts.filter(target => target === id).length, 2 * round);
  }
});

test('3A · giữ 1,75 giây đủ tám, 2 giây tự bắn một lần, chỉ thu khi bấm phải', () => {
  const { sim, wing, steps, press, release } = windArena();
  press();
  steps(1);
  for (let i = 0; i < 8; i++) {
    assert.equal(chargeSize(wing, sim.state.tick), i + 1);
    steps(15);
  }
  assert.equal(readyFeathers(wing), 0);
  release();
  steps(60);
  assert.equal(wing.serial, 8);
  assert.equal(wing.feathers.reduce((sum, f) => sum + f.damage, 0), 90);
  for (let i = 1; i < 8; i++) {
    assert.ok(Math.abs(wing.feathers[i].angle - wing.feathers[i - 1].angle - 0.15) < 1e-9);
  }
  assert.ok(wing.feathers.every(f => f.phase === 'waiting' && f.damage === 11.25));
  sim.dispatch({ type: 'secondary', aim });
  sim.dispatch({ type: 'secondary', aim });
  sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
  steps(48);
  assert.equal(readyFeathers(wing), 8);
  press();
  steps(31);
  release();
  steps(1);
  assert.equal(readyFeathers(wing), 5);
});

test('Aero · tăng DMG vẫn giữ tổng sát thương của bộ sáu lông cũ', () => {
  const { player, wing, steps, press } = windArena();
  player.hero = { ...player.hero!, dmg: 85, cr: 75 };
  press();
  steps(121);
  assert.equal(wing.feathers.length, 8);
  assert.equal(wing.feathers.reduce((sum, f) => sum + f.damage, 0), 6 * 17);
});

test('3A · bắn xuyên quái đến biên, thu hất nhẹ gây 40% sát thương và không ném búa', t => {
  // No critical hits, so each blow has one exact value.
  t.mock.method(Math, 'random', () => .99);
  const { sim, run } = setup('wind');
  run.edit('cr', 0, 75);
  sim.reset();
  const player = getPlayer(sim.state)!;
  const enemy = [...sim.state.entities.values()].find(e => e.kind === 'charger')!;
  const hp = getCombatHealth(enemy)!;
  const start = hp.hp;
  sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  sim.dispatch({ type: 'primary', phase: 'released', aim, gesture: 'tap' });
  for (let i = 0; i < 34; i++) sim.step();
  assert.equal(hp.hp, start - 11.25);
  assert.equal(player.wing!.feathers[0].position.z, -13);
  sim.dispatch({ type: 'secondary', aim });
  for (let i = 0; i < 34; i++) sim.step();
  assert.equal(hp.hp, start - 11.25 * 1.4);
  assert.ok(enemy.launch);
  assert.equal(readyFeathers(player.wing!), 8);
  assert.equal(getHammer(sim.state), undefined);
});

test('3A · đổi tốc độ đánh thường Điện, đòn đầu giữ sát thương theo DMG', () => {
  const { sim, run } = setup('storm');
  run.edit('cr', 0, 100);
  run.edit('dmg', 150, 100);
  run.edit('haste', 2.5, 100);
  sim.reset();
  sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  sim.dispatch({ type: 'primary', phase: 'released', aim, gesture: 'tap' });
  sim.step();
  const attack = getPlayer(sim.state)!.melee!;
  assert.equal(attack.profile.durationTicks, 6);
  assert.equal(attack.profile.damage, 30);
});
test('3A · cản lông ở tường và hủy vận chiêu khi tạm dừng', () => {
  const { run, sim } = setup('wind');
  run.edit('cr', 0, 75);
  sim.reset();
  const target = { x: 0, z: 7 };
  const wing = getPlayer(sim.state)!.wing!;
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: target });
  sim.dispatch({ type: 'primary', phase: 'released', aim: target, gesture: 'tap' });
  for (let i = 0; i < 15; i++) sim.step();
  assert.equal(wing.feathers[0].phase, 'waiting');
  assert.ok(wing.feathers[0].position.z > 1 && wing.feathers[0].position.z < 1.9);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: target });
  sim.step();
  sim.setPaused(true);
  assert.equal(wing.pressed, null);
  sim.setPaused(false);
  sim.dispatch({ type: 'primary', phase: 'released', aim: target, gesture: 'hold' });
  sim.step();
  assert.equal(wing.feathers.length, 1);
});

test('3A · giữ khi chỉ còn một lông không thể chí mạng, đổi phòng nhận đủ 8', () => {
  const { player, press, release, wing, steps } = windArena();
  player.hero = { ...player.hero!, cr: 75, haste: 2.5 };
  press();
  steps(91);
  release();
  steps(15);
  assert.equal(readyFeathers(wing), 1);
  press();
  steps(64);
  release();
  steps(1);
  assert.equal(wing.feathers.length, 8);
  assert.ok(wing.feathers.every(f => f.damage === 11.25));
  const { run, sim: journey } = setup('wind');
  run.begin();
  journey.reset();
  journey.dispatch({ type: 'primary', phase: 'pressed', aim });
  journey.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  journey.step();
  assert.equal(readyFeathers(getPlayer(journey.state)!.wing!), 7);
  run.finish('cleared', 75);
  run.chooseGate(0, run.status().choiceId);
  journey.reset();
  assert.equal(readyFeathers(getPlayer(journey.state)!.wing!), 8);
});

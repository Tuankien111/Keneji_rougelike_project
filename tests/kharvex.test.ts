import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import { upgrades, type Playable } from '../src/game/elements';
import { getKharvex, inStrike, kharvexHp, progress, warningProgress, type Kharvex, type Move } from '../src/game/kharvex';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createRunCombat } from '../src/modules/run-combat';

function duel(form: Playable = 'storm', withRewards = false) {
  let seed = 31;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const run = createRun('4c', random);
  assert.ok(run.transform(form));
  if (!withRewards) assert.ok(run.jumpToRoom(14));
  else {
    const prefer = ['haste', 'dmg', 'cr', 'spd', 'hp', 'cd', 'mana', 'armor'];
    for (let room = 1; room <= 13; room++) {
      assert.ok(run.begin());
      assert.ok(run.finish('cleared', run.status().hp));
      const { offers, choiceId } = run.status();
      const pick = prefer.find(key => offers!.some(o => o === key));
      assert.ok(pick);
      assert.ok(run.chooseGate(offers![0] === pick ? 0 : 1, choiceId));
      if (room === 6) assert.ok(run.depart());
    }
    assert.equal(run.status().collected!.length, 13);
    assert.ok(run.status().collected!.every(key => upgrades[key][0] !== 'Rare'));
  }
  const combat = createRunCombat(run.status);
  const sim = createSimulation(combat.modules.flatMap(m => m.simulation ?? []), false);
  sim.reset();
  assert.ok(run.begin());
  const { state } = sim;
  const boss = getKharvex(state)!;
  const player = getPlayer(state)!;
  const hp = getCombatHealth(player)!;
  const enemy = getCombatHealth(boss)!;
  assert.equal(enemy.hp, kharvexHp);
  const step = (n: number) => { for (let i = 0; i < n; i++) sim.step(); };
  return { run, combat, sim, state, boss, enemy, player, hp, step, random };
}

for (const form of ['wind', 'ice', 'storm', 'grass', 'earth', 'fire'] as const) {
  test('4C · ' + form + ' hạ Kharvex sau 13 lượt thưởng không Rare', t => {
    const { run, combat, sim, boss, player, hp, state, random } = duel(form, true);
    t.mock.method(Math, 'random', random);
    const ranged = form === 'wind' || form === 'fire';
    const seen = new Set<Move>();
    for (let tick = 0; tick < 60 * 180 && combat.result() === 'fighting'; tick++) {
      if (tick % 5 === 0) {
        const aim = boss.position;
        const dx = aim.x - player.position.x, dz = aim.z - player.position.z;
        const distance = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx) + (distance < (ranged ? 5 : 1.45) ? 1.61 : .31);
        sim.dispatch({ type: 'move', direction: { x: Math.cos(angle), z: Math.sin(angle) } });
        sim.setAim(aim);
        if (form === 'wind' && tick % 95 === 0) sim.dispatch({ type: 'secondary', aim });
        if (ranged || distance < 3.2) {
          sim.dispatch({ type: 'primary', phase: 'pressed', aim });
          sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
        }
      }
      const dodgeSlash = boss.stage === 'second' && player.staggerUntilTick === state.tick + 1;
      const dodgeLane = (boss.stage === 'cross' || boss.stage === 'rush') && boss.travel === 0 && warningProgress(boss) >= .85;
      if ((dodgeSlash || dodgeLane) && inStrike(boss, player) &&
          player.staggerUntilTick <= state.tick + 1 && player.dash.readyTicks.some(ready => ready <= state.tick + 1)) {
        const x = Math.sin(boss.facing), z = Math.cos(boss.facing);
        const inward = player.position.x * z - player.position.z * x > 0 ? -1 : 1;
        sim.dispatch({ type: 'move', direction: dodgeSlash ? { x: -x, z: -z } : { x: inward * z, z: -inward * x } });
        sim.dispatch({ type: 'dash' });
      }
      sim.step();
      seen.add(boss.stage);
    }
    t.diagnostic(form + ' ' + (state.tick / 60).toFixed(1) + ' s · ' + hp.hp + '/' + hp.maxHp + ' HP · boss ' + getCombatHealth(boss)?.hp);
    assert.equal(combat.result(), 'cleared');
    for (const stage of ['first', 'pounce', 'bolt', 'quake', 'rush'] as const) {
      assert.ok(seen.has(stage), form + ' gặp chiêu ' + stage);
    }
    assert.ok(run.finish('cleared', hp.hp, combat.stats()));
    assert.equal(run.status().phase, 'victory');
    assert.equal(run.status().offers, undefined);
  });
}

function until(step: (ticks: number) => void, condition: () => boolean, limit = 1200) {
  for (let tick = 0; tick < limit && !condition(); tick++) step(1);
  assert.ok(condition(), 'expected condition within ' + limit + ' ticks');
}

function local(boss: Kharvex, forward: number, lateral = 0) {
  return {
    x: boss.start.x + Math.sin(boss.facing) * forward + Math.cos(boss.facing) * lateral,
    z: boss.start.z + Math.cos(boss.facing) * forward - Math.sin(boss.facing) * lateral,
  };
}

function exitStage({ boss, step }: ReturnType<typeof duel>) {
  const { stage, index } = boss;
  until(step, () => boss.stage !== stage || boss.index !== index);
}

test('4C · bước 7,5 m/s và chém thường tầm 2,82 m sau đúng 11 tick', () => {
  const { boss, player, step } = duel();
  player.position = { x: 0, z: 9 };
  step(8);
  assert.equal(boss.stage, 'hunt');
  assert.equal(boss.position.z, -7);

  const close = duel();
  close.boss.position = { x: 0, z: -2.82 };
  close.step(1);
  assert.equal(close.boss.stage, 'first');
  assert.equal(close.boss.area?.length, 2.82);
  const { facing, side } = close.boss;
  close.step(10);
  assert.equal(close.hp.hp, close.hp.maxHp);
  close.step(1);
  assert.equal(close.hp.hp, close.hp.maxHp - 8);
  assert.equal(close.boss.stage, 'second');
  assert.equal(close.boss.side, -side);
  assert.equal(close.boss.facing, facing);
  assert.equal(close.player.staggerUntilTick, close.state.tick + 4);
  close.player.position = local(close.boss, 2.82 + close.player.radius + .01);
  close.step(11);
  assert.equal(close.hp.hp, close.hp.maxHp - 8);
  assert.equal(close.boss.stage, 'recover');
  assert.equal(close.boss.impact?.stage, 'second');
  close.step(14);
  assert.equal(close.boss.impact, undefined);
});

test('4C · cả hai nhát Song liềm gây 8 HP và khựng đúng 4 tick', () => {
  const { boss, player, hp, sim, state, step } = duel();
  boss.position = { x: 0, z: -2.4 };
  step(1);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  step(10);
  assert.equal(hp.hp, hp.maxHp);
  assert.notEqual(player.primaryPressedTick, null);
  step(1);
  assert.equal(hp.hp, hp.maxHp - 8);
  assert.equal(player.staggerUntilTick, state.tick + 4);
  assert.equal(player.primaryPressedTick, null);

  step(3);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  step(7);
  assert.notEqual(player.primaryPressedTick, null);
  assert.equal(hp.hp, hp.maxHp - 8);
  step(1);
  assert.equal(hp.hp, hp.maxHp - 16);
  assert.equal(player.staggerUntilTick, state.tick + 4);
  assert.equal(player.primaryPressedTick, null);
});

for (const phase of [1, 3]) {
  test('4C · Dash né nhát Song liềm thứ hai sau khi chịu nhát đầu ở pha ' + phase, () => {
    const { boss, enemy, player, hp, sim, state, step } = duel();
    if (phase === 1) boss.position = { x: 0, z: -2.4 };
    else enemy.hp = 1960;
    until(step, () => boss.stage === 'first');
    assert.equal(boss.phase, phase);
    player.position = local(boss, 2.4);
    const before = hp.hp;
    const slashTicks = phase === 1 ? 11 : 8;
    step(slashTicks);
    assert.equal(hp.hp, before - 8);
    assert.equal(boss.stage, 'second');
    const readyAt = state.tick + 4;
    assert.equal(player.staggerUntilTick, readyAt);
    player.dash.readyTicks[1] = readyAt + 85;
    sim.dispatch({ type: 'move', direction: { x: -Math.sin(boss.facing), z: -Math.cos(boss.facing) } });
    sim.dispatch({ type: 'dash' });
    step(3);
    assert.equal(player.dash.endTick, null);
    sim.dispatch({ type: 'dash' });
    step(1);
    assert.equal(player.dash.lastStartTick, readyAt);
    step(slashTicks - 4);
    assert.equal(hp.hp, before - 8);
    assert.equal(boss.impact?.stage, 'second');
  });
}

test('4C · pha 3 áp sát ở 10,5 m/s sau khi lột xác', () => {
  const { boss, enemy, player, step } = duel();
  enemy.hp = .35 * kharvexHp;
  player.position = { x: 0, z: 9 };
  step(76);
  assert.equal(boss.stage, 'hunt');
  const start = boss.position.z;
  step(8);
  assert.equal(boss.stage, 'hunt');
  assert.ok(Math.abs(boss.position.z - start - 8 * 10.5 / 60) < 1e-8);
});

test('4C · ba lượt vồ khóa riêng từng đường, không gây sát thương khi lướt', () => {
  const fight = duel('earth');
  const { boss, player, hp, step } = fight;
  player.armor = 0;
  for (const index of [1, 2, 3]) {
    until(step, () => boss.stage === 'pounce' && boss.index === index);
    const beforeSetup = boss.position;
    assert.equal(Boolean(boss.area), false);
    assert.equal(boss.travel, 0);
    until(step, () => !!boss.area);
    const { start, end, facing, area } = boss;
    assert.notDeepEqual(start, beforeSetup);
    assert.ok(area?.shape === 'lane' && area.landing);
    assert.ok(area.length > 0 && area.length <= 5 + 1e-8);
    player.position = local(boss, area.length / 2);
    const beforeHit = hp.hp;
    until(step, () => boss.travel > 0);
    assert.ok(boss.travel < 1);
    assert.equal(boss.facing, facing);
    assert.deepEqual(boss.start, start);
    assert.deepEqual(boss.end, end);
    exitStage(fight);
    assert.deepEqual(boss.position, end);
    assert.equal(boss.stage, 'cleave');
    assert.equal(boss.facing, facing);
    assert.equal(boss.index, index);
    assert.equal(hp.hp, beforeHit);
    player.position = local(boss, 2);
    step(15);
    assert.equal(hp.hp, beforeHit);
    step(1);
    assert.equal(hp.hp, beforeHit - 10);
    assert.equal(boss.impact?.stage, 'cleave');
  }
  assert.equal(boss.stage, 'recover');
});

test('4C · kiếm khí chữ X khóa trục, bay qua mục tiêu và chỉ trúng một lần', () => {
  const fight = duel();
  const { boss, player, hp, step } = fight;
  until(step, () => boss.stage === 'cross');
  const { start, end, facing, area } = boss;
  assert.ok(area?.shape === 'lane' && !area.landing && area.length > 8);
  const before = hp.hp;
  player.position = local(boss, area.length * .68);
  step(32);
  assert.equal(hp.hp, before);
  step(1);
  assert.equal(boss.stage, 'bolt');
  assert.equal(boss.facing, facing);
  assert.equal(boss.travel, 0);
  assert.deepEqual(boss.start, start);
  assert.deepEqual(boss.end, end);
  step(8);
  assert.equal(hp.hp, before);
  until(step, () => hp.hp < before);
  assert.equal(hp.hp, before - 14);
  assert.equal(boss.stage, 'bolt');
  assert.deepEqual(boss.position, start);
  exitStage(fight);
  assert.equal(hp.hp, before - 14);
  assert.equal(boss.stage, 'recover');
});

test('4C · mục tiêu trúng X lúc phóng không nhận thêm sát thương lúc X bay qua', () => {
  const fight = duel();
  const { boss, player, hp, step } = fight;
  until(step, () => boss.stage === 'cross');
  player.position = local(boss, 1);
  const before = hp.hp;
  step(32);
  assert.equal(hp.hp, before);
  step(1);
  assert.equal(hp.hp, before - 14);
  player.position = local(boss, 4);
  exitStage(fight);
  assert.equal(hp.hp, before - 14);
});

test('4C · bổ dọc khóa hướng và địa chấn 90° đánh đúng ba vành mới', () => {
  const fight = duel();
  const { boss, player, hp, step } = fight;
  until(step, () => boss.stage === 'chop');
  hp.hp = hp.maxHp;
  const { facing, start } = boss;
  player.position = local(boss, 3);
  step(39);
  assert.equal(hp.hp, hp.maxHp);
  step(1);
  assert.equal(hp.hp, hp.maxHp - 18);
  assert.ok(player.staggerUntilTick > fight.state.tick);
  assert.equal(boss.impact?.stage, 'chop');
  assert.equal(boss.stage, 'quake');

  const radii = [0, 3.9, 6.5, 9.1];
  const samples = [
    { position: local(boss, 3.9), damage: 10 },
    { position: local(boss, 3.9), damage: 0 },
    { position: local(boss, 8), damage: 16 },
  ];
  for (const [i, { position, damage }] of samples.entries()) {
    assert.equal(boss.stage, 'quake');
    assert.equal(boss.index, i + 1);
    assert.equal(boss.facing, facing);
    assert.deepEqual(boss.start, start);
    const area = boss.area;
    assert.equal(area?.shape, 'arc');
    assert.deepEqual(area, { shape: 'arc', length: radii[i + 1], inner: radii[i], angle: 0, spread: Math.PI / 4 });
    const middle = (radii[i] + radii[i + 1]) / 2;
    assert.ok(inStrike(boss, { ...player, position: local(boss, middle) }));
    assert.ok(!inStrike(boss, { ...player, position: local(boss, 0, middle) }));
    player.position = position;
    const before = hp.hp;
    step(24);
    assert.equal(hp.hp, before);
    step(1);
    assert.equal(hp.hp, before - damage);
    assert.equal(boss.impact?.stage, 'quake');
    assert.equal(boss.impact?.area, area);
  }
  assert.equal(boss.stage, 'stuck');
  step(155);
  assert.equal(boss.stage, 'stuck');
  step(1);
  assert.equal(boss.stage, 'hunt');
});

for (const { pulse, edge, from, direction, previousDamage, damage } of [
  { pulse: 2, edge: 3.9, from: 5.4, direction: -1, previousDamage: 0, damage: 13 },
  { pulse: 2, edge: 3.9, from: 3.05, direction: 1, previousDamage: 10, damage: 13 },
  { pulse: 3, edge: 6.5, from: 7.95, direction: -1, previousDamage: 0, damage: 16 },
]) {
  test('4C · địa chấn nhịp ' + pulse + ' trúng người vừa bước từ ' + from + ' m vào mép trong', () => {
    const fight = duel();
    const { boss, player, hp, sim, step } = fight;
    until(step, () => boss.stage === 'quake' && boss.index === pulse - 1);
    player.position = local(boss, from);
    assert.equal(inStrike(boss, player), previousDamage > 0);
    const before = hp.hp;
    exitStage(fight);
    assert.equal(hp.hp, before - previousDamage);
    assert.equal(boss.index, pulse);
    sim.dispatch({ type: 'move', direction: { x: direction * Math.sin(boss.facing), z: direction * Math.cos(boss.facing) } });
    step(14);
    sim.dispatch({ type: 'move', direction: { x: 0, z: 0 } });
    const distance = Math.hypot(player.position.x - boss.start.x, player.position.z - boss.start.z);
    assert.ok(distance > edge && distance < edge + player.radius);
    assert.ok(inStrike(boss, player));
    step(10);
    assert.equal(hp.hp, before - previousDamage);
    step(1);
    assert.equal(hp.hp, before - previousDamage - damage);
  });
}

test('4C · làn lao không gây sát thương khi báo, chỉ đánh trúng một lần khi lướt', () => {
  const fight = duel();
  const { boss, enemy, player, hp, step } = fight;
  enemy.hp = .7 * kharvexHp;
  until(step, () => boss.stage === 'rush');
  assert.equal(boss.phase, 2);
  const { area, facing, start, end } = boss;
  assert.ok(area?.shape === 'lane' && !area.landing && area.length >= 11);
  player.position = local(boss, area.length * .74);
  const before = hp.hp;
  step(25);
  assert.equal(boss.travel, 0);
  assert.deepEqual(boss.position, start);
  assert.equal(hp.hp, before);
  step(3);
  assert.ok(boss.travel > 0 && boss.travel < .5);
  assert.equal(hp.hp, before);
  until(step, () => hp.hp < before);
  assert.equal(hp.hp, before - 18);
  assert.equal(boss.facing, facing);
  exitStage(fight);
  assert.equal(hp.hp, before - 18);
  assert.deepEqual(boss.position, end);
  assert.equal(boss.stage, 'recover');
});

for (const stage of ['bolt', 'rush'] as const) {
  test('4C · ' + stage + ' trúng mép vùng quét giữa hai tick', () => {
    const { boss, player, enemy, hp, step } = duel();
    if (stage === 'rush') {
      enemy.hp = 3920;
    } else {
      until(step, () => boss.stage === 'cross');
      player.position = local(boss, 4);
    }
    until(step, () => boss.stage === stage);
    if (stage === 'rush') step(25);
    const { area } = boss;
    assert.ok(area?.shape === 'lane');
    const halfStep = area.length / (stage === 'rush' ? 18 : 27) / 2;
    const reach = area.width / 2 + player.radius;
    const lateral = Math.sqrt(reach ** 2 - halfStep ** 2 / 2);
    assert.ok(lateral < reach && Math.hypot(lateral, halfStep) > reach);
    player.position = local(boss, halfStep, lateral);
    const before = hp.hp;
    step(1);
    assert.equal(hp.hp, before - (stage === 'rush' ? 18 : 14));
  });
}

for (const position of [{ x: 0, z: 0 }, { x: 16.55, z: 0 }, { x: 16.55, z: 12.55 }]) {
  test('4C · một Dash né Song liềm tại (' + position.x + ', ' + position.z + ')', () => {
    const { boss, player, hp, step, sim } = duel('wind');
    player.position = position;
    boss.position = { x: Math.min(15.92, position.x), z: position.z - 2.5 };
    player.dash.readyTicks[1] = 85;
    step(6);
    assert.equal(boss.stage, 'first');
    sim.dispatch({ type: 'move', direction: { x: -1, z: 0 } });
    sim.dispatch({ type: 'dash' });
    step(17);
    assert.ok(player.position.x < position.x - 3.5);
    assert.equal(hp.hp, hp.maxHp);
    assert.equal(boss.stage, 'recover');
  });
}

test('4C · đường lao khóa hướng kể cả khi điểm cuối chạm biên sàn', () => {
  const fight = duel('wind');
  const { boss, player, enemy, state, hp, step, sim } = fight;
  enemy.hp = .7 * kharvexHp;
  boss.position = { x: 12, z: 9 };
  player.position = { x: 16.55, z: 12 };
  step(1);
  const { area, end, facing } = boss;
  assert.ok(area?.shape === 'lane' && area.length < 13);
  assert.equal(end.x, state.bounds!.halfWidth - boss.radius);
  assert.ok(Math.abs(end.z - local(boss, area.length).z) < 1e-8);
  step(19);
  sim.dispatch({ type: 'move', direction: { x: 0, z: -1 } });
  sim.dispatch({ type: 'dash' });
  exitStage(fight);
  assert.equal(boss.facing, facing);
  assert.deepEqual(boss.position, end);
  assert.equal(hp.hp, hp.maxHp);
});

for (const { z, damage } of [{ z: 0, damage: 18 }, { z: 2, damage: 0 }]) {
  test('4C · lao xuyên từ ngay biên sàn, mục tiêu cách trục z ' + z + ' m', () => {
    const fight = duel();
    const { boss, player, enemy, state, hp, step } = fight;
    enemy.hp = 3920;
    boss.position = { x: state.bounds!.halfWidth - boss.radius, z: 0 };
    player.position = { x: state.bounds!.halfWidth - player.radius, z };
    step(1);
    assert.equal(boss.stage, 'rush');
    assert.equal(boss.area?.length, 0);
    const start = boss.position;
    step(25);
    assert.equal(boss.travel, 0);
    assert.equal(hp.hp, hp.maxHp);
    step(1);
    assert.equal(hp.hp, hp.maxHp - damage);
    assert.ok(boss.travel > 0);
    assert.equal(boss.area, undefined);
    exitStage(fight);
    assert.deepEqual(boss.position, start);
    assert.equal(hp.hp, hp.maxHp - damage);
    assert.equal(boss.stage, 'recover');
  });
}

test('4C · mốc 70% đổi nhịp sau chuỗi, 35% ngắt đòn đang bay để lột xác một lần', () => {
  const fight = duel();
  const { boss, player, enemy, hp, step } = fight;
  boss.position = { x: 0, z: -1.8 };
  step(1);
  enemy.hp = 3920;
  step(11);
  assert.equal(boss.stage, 'second');
  assert.equal(boss.phase, 1);
  step(11);
  assert.equal(boss.stage, 'recover');
  step(1);
  assert.equal(boss.phase, 2);
  until(step, () => boss.stage === 'rush');
  step(28);
  assert.ok(boss.travel > 0);
  const before = hp.hp;
  const where = boss.position;
  enemy.hp = 1960;
  step(1);
  assert.equal(boss.stage, 'molt');
  assert.equal(boss.phase, 3);
  assert.equal(progress(boss), 0);
  assert.equal(boss.travel, 0);
  assert.equal(boss.index, 1);
  assert.equal(boss.area, undefined);
  assert.equal(boss.impact, undefined);
  step(74);
  assert.equal(boss.stage, 'molt');
  assert.equal(hp.hp, before);
  assert.deepEqual(boss.position, where);
  step(1);
  assert.equal(boss.stage, 'hunt');

  until(step, () => boss.stage === 'pounce');
  step(33);
  assert.equal(boss.stage, 'pounce');
  step(1);
  assert.equal(boss.stage, 'cleave');
  for (const index of [1, 2, 3]) {
    if (index !== 1) until(step, () => boss.stage === 'cleave' && boss.index === index);
    player.position = local(boss, 0, 4);
    step(12);
  }
  assert.equal(boss.stage, 'cross');
  assert.equal(boss.phase, 3);
  player.position = local(boss, -3);
  exitStage(fight);
  exitStage(fight);
  assert.equal(boss.stage, 'recover');
  step(64);
  assert.equal(boss.stage, 'hunt');
});

test('4C · Galacier vận đủ Băng vực lúc kẹt càng và làm chậm đường lao', () => {
  const fight = duel('ice');
  const { boss, player, state, step, sim, hp } = fight;
  until(step, () => boss.stage === 'chop');
  player.position = local(boss, -2);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  step(182);
  assert.ok(state.frost);
  assert.equal(boss.stage, 'stuck');
  until(step, () => boss.stage === 'rush');
  assert.ok(state.frost);
  player.position = local(boss, 0, -4);
  const before = hp.hp;
  step(25);
  assert.equal(boss.travel, 0);
  assert.equal(hp.hp, before);
  until(step, () => boss.travel > 0);
  assert.ok(state.frost);
  assert.equal(hp.hp, before);
});

test('4C · Nature gieo hạt nhưng không kéo hay trói Kharvex', () => {
  const { boss, player, enemy, sim, step } = duel('grass');
  const control = duel('grass');
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(12);
  control.step(12);
  assert.ok(enemy.hp < enemy.maxHp);
  assert.equal(player.fighter?.marks.get(boss)?.count, 1);
  assert.equal(boss.rootedUntil, undefined);
  assert.deepEqual(boss.position, control.boss.position);
});

test('4C · bị hạ thì dừng, vào thử lại giữ chỉ số và làm mới toàn bộ chuỗi', () => {
  const { sim, run, combat, state, hp, step } = duel();
  hp.hp = 8;
  until(step, () => combat.result() === 'defeat');
  assert.ok(run.jumpToRoom(14, 39));
  sim.reset();
  assert.equal(combat.result(), 'fighting');
  assert.equal(getCombatHealth(getPlayer(state))!.hp, 39);
  assert.equal(getCombatHealth(getKharvex(state))!.hp, kharvexHp);
  const fresh = getKharvex(state)!;
  assert.equal(fresh.stage, 'hunt');
  assert.equal(fresh.phase, 1);
  assert.equal(fresh.index, 1);
  assert.equal(fresh.travel, 0);
  assert.equal(fresh.impact, undefined);
});

test('4C · hạ Kharvex khi lấy đà thì nhát lao không còn gây sát thương', () => {
  const { boss, combat, enemy, player, hp, sim, step } = duel();
  enemy.hp = 3920;
  step(26);
  assert.equal(boss.stage, 'rush');
  assert.equal(boss.travel, 0);
  player.position = local(boss, 1.4);
  sim.dispatch({ type: 'attack', attack: { id: 'last-hit', sourceId: player.id, targetId: boss.id,
    damage: 3920, impact: 'light', area: { shape: 'circle', center: boss.position, radius: 0 } } });
  step(1);
  assert.equal(combat.result(), 'cleared');
  assert.equal(boss.travel, 0);
  assert.equal(hp.hp, hp.maxHp);
});

test('4C · Thunder còn 5 Mana vẫn ném và thu búa qua boss đang lấy đà', () => {
  const { sim, step, boss, player, enemy } = duel();
  player.energy = 5;
  boss.position = { x: 0, z: -3.2 };
  until(step, () => boss.stage === 'pounce' && !!boss.area);
  sim.dispatch({ type: 'secondary', aim: local(boss, -1.1) });
  step(17);
  const afterThrow = enemy.hp;
  assert.equal(afterThrow, kharvexHp - 28);
  assert.equal(boss.travel, 0);
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(10);
  assert.equal(enemy.hp, afterThrow - 14);
  assert.ok(boss.stage === 'pounce' || boss.stage === 'cleave');
  assert.equal(player.energy, 5);
});

test('4C · Pyro đánh trúng cả hai đợt mưa tên khi boss hở sườn, thiêu đốt qua mốc 70%', () => {
  const { sim, step, boss, player, enemy, state } = duel('fire');
  boss.position = { x: 0, z: -2 };
  enemy.hp = .7 * kharvexHp + 5;
  step(23);
  assert.equal(boss.stage, 'recover');
  step(player.staggerUntilTick - state.tick - 1);
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(26);
  assert.ok(enemy.hp < .7 * kharvexHp);
  const first = enemy.hp;
  step(47);
  const beforeSecond = enemy.hp;
  assert.ok(beforeSecond < first);
  step(1);
  assert.ok(enemy.hp < beforeSecond);
  step(12);
  assert.equal(boss.phase, 2);
  assert.ok(player.caster!.burns.has(boss));
  assert.ok(boss.burningUntil! > state.timeSeconds);
});

test('4C · Earth húc trúng Kharvex chỉ gây sát thương, không đẩy hay ngắt chuỗi', () => {
  const { sim, step, boss, enemy } = duel('earth');
  boss.position = { x: 0, z: -4 };
  until(step, () => boss.stage === 'pounce' && !!boss.area);
  const { start, facing, end } = boss;
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(15);
  assert.equal(enemy.hp, kharvexHp - 15);
  assert.equal(boss.stage, 'pounce');
  assert.equal(boss.facing, facing);
  assert.deepEqual(boss.position, start);
  assert.deepEqual(boss.end, end);
});

test('4C · thu lông và lốc Aero không gây thêm sát thương, không hất boss', () => {
  const { sim, step, boss, enemy } = duel('wind');
  const aim = boss.position;
  sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  step(24);
  const afterFeather = enemy.hp;
  assert.ok(afterFeather < kharvexHp);
  sim.dispatch({ type: 'secondary', aim });
  step(24);
  assert.equal(enemy.hp, afterFeather);
  sim.dispatch({ type: 'move', direction: { x: 0, z: -1 } });
  sim.dispatch({ type: 'dash' });
  step(12);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim: boss.position });
  step(20);
  assert.equal(enemy.hp, afterFeather);
  assert.equal(boss.launch, undefined);
});

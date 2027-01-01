import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attackOverlaps, getCombatHealth } from '../src/game/combat';
import { upgrades, type Playable } from '../src/game/elements';
import { getKharvex, inStrike, kharvexHp, progress, warningProgress, type Kharvex, type Move } from '../src/game/kharvex';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer, type PlayerEntity } from '../src/modules/player';
import { createRunCombat } from '../src/modules/run-combat';

function duel(form: Playable = 'storm', withRewards = false, seed = 31) {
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

function inDodgeArea(boss: Kharvex, player: PlayerEntity) {
  if (boss.stage === 'rush' && boss.area?.shape === 'lane') {
    return attackOverlaps({ shape: 'capsule', from: boss.start, to: boss.end, radius: boss.area.width / 2 }, player);
  }
  return inStrike(boss, player);
}

for (const form of ['wind', 'ice', 'storm', 'grass', 'earth', 'fire'] as const) {
  // The scripted player wins only some duels. Each form needs one win within four fixed seeds.
  test('4C · ' + form + ' hạ Kharvex sau 13 lượt thưởng không Rare', t => {
    for (const seed of [31, 131, 231, 331]) {
      const { run, combat, sim, boss, player, hp, state, random } = duel(form, true, seed);
      t.mock.restoreAll();
      t.mock.method(Math, 'random', random);
      const ranged = form === 'wind' || form === 'fire';
      const seen = new Set<Move>();
      for (let tick = 0; tick < 60 * 180 && combat.result() === 'fighting'; tick++) {
        if (tick % 5 === 0) {
          const aim = boss.position;
          const dx = aim.x - player.position.x, dz = aim.z - player.position.z;
          const distance = Math.hypot(dx, dz);
          const angle = Math.atan2(dz, dx) + (distance < (ranged ? 5 : 1.45) ? 1.61 : .31);
          if (boss.stage === 'leap' || boss.stage === 'volley') {
            // Back off, then circle: each wave flies to where Keneji stood.
            const ring = Math.atan2(dz, dx) + (distance < 9 ? 2.3 : 1.57);
            sim.dispatch({ type: 'move', direction: { x: Math.cos(ring), z: Math.sin(ring) } });
          } else if (boss.stage === 'bolt') {
            // The X follows Keneji until release. Leave its lane as soon as it flies.
            const x = Math.sin(boss.facing), z = Math.cos(boss.facing);
            const lateral = (player.position.x - boss.start.x) * z - (player.position.z - boss.start.z) * x;
            const away = lateral >= 0 ? 1 : -1;
            const clear = Math.abs(lateral) > 3.6;
            sim.dispatch({ type: 'move', direction: clear ? { x: 0, z: 0 } : { x: away * z, z: -away * x } });
          } else sim.dispatch({ type: 'move', direction: { x: Math.cos(angle), z: Math.sin(angle) } });
          sim.setAim(aim);
          if (form === 'wind' && tick % 95 === 0) sim.dispatch({ type: 'secondary', aim });
          if (ranged || distance < 3.2) {
            sim.dispatch({ type: 'primary', phase: 'pressed', aim });
            sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
          }
        }
        const dodgeSlash = boss.stage === 'second' && player.staggerUntilTick === state.tick + 1;
        // Aero and Pyro keep their distance and Dash past Kharvex when it closes in.
        const ready = player.dash.readyTicks.filter(at => at <= state.tick + 1).length;
        // The shield is a safe moment to channel the Ulti. The last Dash stays ready for tracking moves.
        if (boss.stage === 'leap') sim.dispatch({ type: 'zone' });
        const evade = ranged && ready > 1 && boss.stage === 'hunt' &&
          Math.hypot(boss.position.x - player.position.x, boss.position.z - player.position.z) < 3.7;
        const dodgeLane = (boss.stage === 'chop' || boss.stage === 'rift' || boss.stage === 'rush') && boss.travel === 0 && warningProgress(boss) >= .95 ||
          // The X still turns while it charges, so wait for the release.
          boss.stage === 'bolt' && boss.travel < .12;
        const dodgeDive = boss.stage === 'dive' && boss.travel > 0;
        if ((evade || (dodgeSlash || dodgeLane || dodgeDive) && inDodgeArea(boss, player)) &&
            player.staggerUntilTick <= state.tick + 1 && ready) {
          const x = Math.sin(boss.facing), z = Math.cos(boss.facing);
          const inward = player.position.x * z - player.position.z * x > 0 ? -1 : 1;
          sim.dispatch({ type: 'move', direction: dodgeSlash ? { x: -x, z: -z }
            : evade ? { x: x * .5 + inward * z, z: z * .5 - inward * x } : { x: inward * z, z: -inward * x } });
          sim.dispatch({ type: 'dash' });
        }
        sim.step();
        seen.add(boss.stage);
      }
      t.diagnostic(form + ' seed ' + seed + ' · ' + (state.tick / 60).toFixed(1) + ' s · ' + hp.hp + '/' + hp.maxHp + ' HP · boss ' + getCombatHealth(boss)?.hp);
      if (combat.result() !== 'cleared') continue;
      for (const stage of ['first', 'pounce', 'bolt', 'rift', 'rush', 'volley', 'dive'] as const) {
        assert.ok(seen.has(stage), form + ' gặp chiêu ' + stage);
      }
      assert.ok(run.finish('cleared', hp.hp, combat.stats()));
      assert.equal(run.status().phase, 'victory');
      assert.equal(run.status().offers, undefined);
      return;
    }
    assert.fail(form + ' không thắng lượt nào');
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

// Long scripted fights stand in the open. Give Keneji enough HP for the X and leave bleeding to its own test.
function sturdy<T extends ReturnType<typeof duel>>(fight: T) {
  fight.hp.hp = fight.hp.maxHp = 900;
  for (const effect of ['wound', 'toxin']) Object.defineProperty(fight.player, effect, { get: () => undefined, set() {} });
  return fight;
}

// Play the shielded volley at 70% HP, then put both fighters back where the test placed them.
function afterVolley({ boss, enemy, player, hp, step }: ReturnType<typeof duel>, bossHp = .7 * kharvexHp) {
  const saved = [player.position, boss.position, hp.hp, hp.maxHp] as const;
  hp.hp = hp.maxHp = 9999;
  enemy.hp = bossHp;
  until(step, () => boss.stage === 'volley');
  until(step, () => boss.stage === 'hunt');
  boss.waves = [];
  player.toxin = undefined;
  [player.position, boss.position, hp.hp, hp.maxHp] = saved;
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
  close.step(17);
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
    const fight = sturdy(duel());
    const { boss, player, hp, sim, state, step } = fight;
    if (phase === 1) boss.position = { x: 0, z: -2.4 };
    else afterVolley(fight, 1960);
    until(step, () => boss.stage === 'first');
    player.staggerUntilTick = 0;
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
  const fight = duel();
  const { boss, player, step } = fight;
  player.position = { x: 0, z: 9 };
  afterVolley(fight, .35 * kharvexHp);
  step(76);
  assert.equal(boss.stage, 'hunt');
  const start = boss.position.z;
  step(8);
  assert.equal(boss.stage, 'hunt');
  assert.ok(Math.abs(boss.position.z - start - 8 * 10.5 / 60) < 1e-8);
});

test('4C · ba lượt vồ bám theo người chơi tới lúc phóng, không gây sát thương khi lướt', () => {
  const fight = duel('earth');
  const { boss, player, hp, step } = fight;
  player.armor = 0;
  for (const index of [1, 2, 3]) {
    until(step, () => boss.stage === 'pounce' && boss.index === index);
    const beforeSetup = boss.position;
    assert.equal(Boolean(boss.area), false);
    assert.equal(boss.travel, 0);
    until(step, () => !!boss.area);
    const { start, area } = boss;
    assert.notDeepEqual(start, beforeSetup);
    assert.ok(area?.shape === 'lane' && area.landing);
    assert.ok(area.length > 0 && area.length <= 5 + 1e-8);
    player.position = local(boss, area.length / 2);
    const beforeHit = hp.hp;
    player.position = local(boss, 3, 1);
    const aim = player.position;
    until(step, () => boss.travel > 0);
    assert.ok(boss.travel < 1);
    const { end, facing } = boss;
    assert.ok(Math.abs(facing - Math.atan2(aim.x - start.x, aim.z - start.z)) < 1e-8);
    assert.deepEqual(boss.start, start);
    player.position = local(boss, 2, -2);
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
  player.wound = undefined;
  player.position = local(boss, area.length * .68);
  step(65);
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
  assert.equal(hp.hp, before - 60);
  assert.equal(player.staggerUntilTick, fight.state.tick + 48);
  assert.equal(player.stunnedUntilTick, player.staggerUntilTick);
  assert.equal(fight.player.wound?.stacks, 3);
  player.wound = undefined;
  assert.equal(boss.stage, 'bolt');
  assert.deepEqual(boss.position, start);
  exitStage(fight);
  assert.equal(hp.hp, before - 60);
  assert.equal(boss.stage, 'recover');
});

test('4C · mục tiêu trúng X lúc phóng không nhận thêm sát thương lúc X bay qua', () => {
  const fight = sturdy(duel());
  const { boss, player, hp, step } = fight;
  until(step, () => boss.stage === 'cross');
  player.position = local(boss, .3);
  const before = hp.hp;
  step(65);
  assert.equal(hp.hp, before);
  step(1);
  assert.equal(hp.hp, before - 60);
  player.position = local(boss, 4);
  exitStage(fight);
  assert.equal(hp.hp, before - 60);
});

test('4C · Bổ dọc rồi đường nứt chạy thẳng tới chỗ người chơi, chỉ trúng một lần', () => {
  const fight = sturdy(duel());
  const { boss, player, hp, step } = fight;
  until(step, () => boss.stage === 'chop');
  hp.hp = hp.maxHp;
  const { start } = boss;
  player.position = local(boss, 3);
  step(39);
  assert.equal(hp.hp, hp.maxHp);
  player.position = local(boss, 6, 4);
  const target = player.position;
  step(1);
  assert.equal(hp.hp, hp.maxHp);
  assert.equal(boss.impact?.stage, 'chop');
  assert.equal(boss.stage, 'rift');
  assert.deepEqual(boss.start, start);
  assert.ok(Math.abs(boss.facing - Math.atan2(target.x - start.x, target.z - start.z)) < 1e-8);
  const { area, facing } = boss;
  assert.ok(area?.shape === 'lane' && area.width === 2.7 && area.length > 8);
  step(22);
  assert.equal(boss.travel, 0);
  assert.equal(hp.hp, hp.maxHp);
  until(step, () => hp.hp < hp.maxHp);
  assert.equal(hp.hp, hp.maxHp - 26);
  assert.ok(player.staggerUntilTick > fight.state.tick);
  exitStage(fight);
  assert.equal(boss.facing, facing);
  assert.equal(hp.hp, hp.maxHp - 26);
  assert.equal(boss.impact?.stage, 'rift');
  assert.equal(boss.stage, 'stuck');
  step(155);
  assert.equal(boss.stage, 'stuck');
  step(1);
  assert.equal(boss.stage, 'hunt');
});

for (const [lateral, damage] of [[1.7, 26], [1.9, 0]] as const) {
  test('4C · đường nứt rộng 2,7 m, mục tiêu cách trục ' + lateral + ' m', () => {
    const fight = sturdy(duel());
    const { boss, player, hp, step } = fight;
    until(step, () => boss.stage === 'rift' && boss.travel > 0);
    player.position = local(boss, 6, lateral);
    const before = hp.hp;
    exitStage(fight);
    assert.equal(hp.hp, before - damage);
  });
}

test('4C · vòng ra sau lưng khi hai càng đã cắm thì đường nứt chỉ xoay tối đa 60 độ', () => {
  const fight = sturdy(duel());
  const { boss, player, hp, step } = fight;
  until(step, () => boss.stage === 'rift');
  const { facing } = boss;
  player.position = local(boss, -4, 1);
  const before = hp.hp;
  step(21);
  assert.ok(Math.abs(Math.abs(boss.facing - facing) - Math.PI / 3) < 1e-8);
  exitStage(fight);
  assert.equal(hp.hp, before);
});

test('4C · làn lao không gây sát thương khi báo, chỉ đánh trúng một lần khi lướt', () => {
  const fight = duel();
  const { boss, player, hp, step } = fight;
  afterVolley(fight);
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

test('4C · đầu tròn Lao xuyên trúng mục tiêu đứng sau gốc 1 m', () => {
  const fight = duel();
  const { boss, player, hp, step } = fight;
  afterVolley(fight);
  step(1);
  assert.equal(boss.stage, 'rush');
  assert.ok(boss.area?.shape === 'lane' && boss.area.length > 0);
  step(25);
  player.position = local(boss, -1);
  assert.equal(inStrike(boss, player), false);
  assert.ok(inDodgeArea(boss, player));
  const before = hp.hp;
  assert.equal(boss.travel, 0);
  step(1);
  assert.ok(boss.travel > 0);
  assert.equal(hp.hp, before - 18);
  exitStage(fight);
  assert.equal(hp.hp, before - 18);
});

for (const stage of ['bolt', 'rush'] as const) {
  test('4C · ' + stage + ' trúng mép vùng quét giữa hai tick', () => {
    const { boss, player, enemy, hp, step } = sturdy(duel());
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
    assert.equal(hp.hp, before - (stage === 'rush' ? 18 : 60));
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

test('4C · đường lao khóa hướng lúc phóng kể cả khi điểm cuối chạm biên sàn', () => {
  const fight = duel('wind');
  const { boss, player, state, hp, step, sim } = fight;
  boss.position = { x: 12, z: 9 };
  player.position = { x: 16.55, z: 12 };
  afterVolley(fight);
  step(26);
  assert.equal(boss.travel, 0);
  const { area, end, facing } = boss;
  assert.ok(area?.shape === 'lane' && area.length < 13);
  assert.equal(end.x, state.bounds!.halfWidth - boss.radius);
  assert.ok(Math.abs(end.z - local(boss, area.length).z) < 1e-8);
  sim.dispatch({ type: 'move', direction: { x: 0, z: -1 } });
  sim.dispatch({ type: 'dash' });
  exitStage(fight);
  assert.equal(boss.facing, facing);
  assert.deepEqual(boss.position, end);
  assert.equal(hp.hp, hp.maxHp);
});

for (const { z, damage } of [{ z: 0, damage: 18 }, { z: 2.2, damage: 0 }]) {
  test('4C · lao xuyên từ ngay biên sàn, mục tiêu cách trục z ' + z + ' m', () => {
    const fight = duel();
    const { boss, player, state, hp, step } = fight;
    boss.position = { x: state.bounds!.halfWidth - boss.radius, z: 0 };
    player.position = { x: state.bounds!.halfWidth - player.radius, z: 0 };
    afterVolley(fight);
    step(1);
    assert.equal(boss.stage, 'rush');
    assert.equal(boss.area?.length, 0);
    const start = boss.position;
    step(25);
    assert.equal(boss.travel, 0);
    assert.equal(hp.hp, hp.maxHp);
    player.position = { x: player.position.x, z };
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

test('4C · chữ X rộng 5,6 m, không trúng sau lưng boss và Dash ngang lúc phóng vẫn né kịp', () => {
  for (const [forward, lateral, damage] of [[4, 3.2, 60], [4, 3.3, 0], [-.5, 0, 0]] as const) {
    const fight = sturdy(duel());
    const { boss, player, hp, step } = fight;
    until(step, () => boss.stage === 'cross');
    player.position = local(boss, 4);
    exitStage(fight);
    player.position = local(boss, forward, lateral);
    const before = hp.hp;
    exitStage(fight);
    assert.ok(damage ? hp.hp <= before - damage : hp.hp === before);
  }
  const fight = sturdy(duel());
  const { boss, player, hp, step, sim } = fight;
  until(step, () => boss.stage === 'cross');
  player.position = local(boss, 5);
  const before = hp.hp;
  exitStage(fight);
  sim.dispatch({ type: 'move', direction: { x: Math.cos(boss.facing), z: -Math.sin(boss.facing) } });
  sim.dispatch({ type: 'dash' });
  exitStage(fight);
  assert.equal(hp.hp, before);
});

test('4C · vết thương cộng tối đa ba tầng, rút máu mỗi giây và không kết liễu', () => {
  const { boss, player, hp, step, state } = duel();
  for (const index of [1, 2, 3]) {
    until(step, () => boss.stage === 'cleave' && boss.index === index);
    player.position = local(boss, 2);
    until(step, () => boss.stage !== 'cleave');
    assert.equal(player.wound?.stacks, index);
  }
  const afterHits = hp.hp;
  const { untilTick, nextTick } = player.wound!;
  assert.equal(untilTick, state.tick + 240);
  player.position = local(boss, -9);
  step(nextTick - state.tick);
  assert.equal(hp.hp, afterHits - 3);
  hp.hp = 1.5;
  player.position = local(boss, -9);
  step(60);
  assert.equal(hp.hp, 1);
});

test('4C · Liệt địa trảm làm chậm 30% trong 1 giây, Dash không bị chậm', () => {
  const fight = sturdy(duel());
  const { boss, player, state, sim, step } = fight;
  until(step, () => boss.stage === 'rift');
  player.position = local(boss, 6);
  until(step, () => (player.slowUntil ?? 0) > 0);
  player.staggerUntilTick = 0;
  assert.ok(Math.abs(player.slowUntil! - state.timeSeconds - 1) < 1e-8);
  player.position = local(boss, -2);
  const direction = { x: -Math.sin(boss.facing), z: -Math.cos(boss.facing) };
  const travelled = () => {
    const from = player.position;
    step(1);
    return Math.hypot(player.position.x - from.x, player.position.z - from.z);
  };
  sim.dispatch({ type: 'move', direction });
  const slowed = travelled();
  sim.dispatch({ type: 'dash' });
  assert.ok(Math.abs(travelled() - 18 / 60) < 1e-8);
  step(100);
  player.position = local(boss, -2);
  assert.ok(Math.abs(slowed / travelled() - .7) < 1e-8);
});

test('4C · Lao xuyên gây choáng 0,4 giây', () => {
  const fight = duel();
  const { boss, player, state, step } = fight;
  afterVolley(fight);
  until(step, () => boss.stage === 'rush');
  until(step, () => state.tick < (player.stunnedUntilTick ?? 0));
  assert.equal(player.staggerUntilTick, state.tick + 24);
});

test('4C · mốc 70% đổi nhịp sau chuỗi, 35% ngắt đòn đang bay để lột xác một lần', () => {
  const fight = sturdy(duel());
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
  assert.equal(boss.stage, 'leap');
  until(step, () => boss.stage === 'hunt');
  boss.waves = [];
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
  sim.dispatch({ type: 'zone' });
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

test('4C · Nature gieo hạt, không kéo hay trói Kharvex mà tự kéo mình tới', () => {
  const { boss, player, enemy, sim, step } = duel('grass');
  const control = duel('grass');
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(12);
  control.step(12);
  assert.ok(enemy.hp < enemy.maxHp);
  assert.equal(player.fighter?.marks.get(boss)?.count, 1);
  assert.equal(boss.rootedUntil, undefined);
  const gap = (d: typeof control) => Math.hypot(d.boss.position.x - d.player.position.x, d.boss.position.z - d.player.position.z);
  assert.ok(gap({ ...control, boss, player }) < gap(control));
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
  const fight = duel();
  const { boss, combat, player, hp, sim, step } = fight;
  afterVolley(fight);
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

test('4C · mưa tên Pyro hạ boss qua mốc 70% thì khiên chặn đợt tên sau', () => {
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
  assert.equal(boss.stage, 'leap');
  step(60);
  assert.equal(enemy.hp, first);
  assert.equal(boss.phase, 2);
  assert.ok(player.caster!.burns.has(boss));
  assert.ok(boss.burningUntil! > state.timeSeconds);
});

test('4C · Earth húc trúng Kharvex chỉ gây sát thương, không đẩy hay ngắt chuỗi', () => {
  const { sim, step, boss, enemy } = duel('earth');
  boss.position = { x: 0, z: -4 };
  until(step, () => boss.stage === 'pounce' && !!boss.area);
  const { start } = boss;
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(15);
  assert.equal(enemy.hp, kharvexHp - 15);
  assert.equal(boss.stage, 'pounce');
  assert.deepEqual(boss.position, start);
});

test('4C · đòn vận chiêu bám theo người chơi đến đúng lúc tung', () => {
  const fight = sturdy(duel());
  const { boss, player, step } = fight;
  const aim = () => Math.atan2(player.position.x - boss.start.x, player.position.z - boss.start.z);
  for (const [stage, ticks] of [['cross', 65], ['chop', 39]] as const) {
    until(step, () => boss.stage === stage);
    for (const [forward, lateral] of [[4, 3], [3, -4], [5, 2]]) {
      player.position = local(boss, forward, lateral);
      step(Math.floor(ticks / 3));
      assert.equal(boss.stage, stage);
      assert.ok(Math.abs(Math.sin(boss.facing - aim())) < 1e-8);
    }
  }
  until(step, () => boss.stage === 'bolt');
  const { facing } = boss;
  player.position = local(boss, 4, 6);
  step(5);
  assert.equal(boss.facing, facing);
});

test('4C · mốc 70% bật khiên, nhảy về giữa sàn rồi chém kiếm khí độc trong 3 giây', () => {
  const fight = duel();
  const { boss, enemy, player, hp, sim, step } = fight;
  hp.hp = hp.maxHp = 9999;
  boss.position = { x: 9, z: -6 };
  player.position = { x: 0, z: 9 };
  enemy.hp = 3900;
  step(1);
  assert.equal(boss.stage, 'leap');
  until(step, () => boss.stage === 'volley');
  assert.deepEqual(boss.position, { x: 0, z: 0 });
  sim.dispatch({ type: 'attack', attack: { id: 'shielded', sourceId: player.id, damage: 50, impact: 'heavy',
    area: { shape: 'circle', center: boss.position, radius: 2 } } });
  const ids = new Set<string>();
  let reach = 0;
  player.position = { x: 15, z: 0 };
  for (let tick = 0; tick < 180; tick++) {
    assert.equal(boss.stage, 'volley');
    step(1);
    for (const wave of boss.waves) { ids.add(wave.id); reach = Math.max(reach, wave.distance); }
  }
  assert.equal(boss.stage, 'hunt');
  assert.equal(enemy.hp, 3900);
  assert.ok(ids.size >= 11 && ids.size <= 13);
  assert.equal(player.toxin?.stacks, 3);
  assert.ok(reach > 16);
  assert.ok(hp.hp < hp.maxHp - 50);
  until(step, () => !boss.waves.length, 120);
  boss.position = { x: 0, z: -10 };
  // The poison never lands the killing blow.
  hp.hp = 1.5;
  enemy.hp = 0;
  step(70);
  assert.ok(hp.hp >= 1);
});

test('4C · khiên đẩy người đứng sát ra ngoài nên ôm boss không né được kiếm khí', () => {
  const fight = duel();
  const { boss, enemy, player, hp, step } = fight;
  hp.hp = hp.maxHp = 9999;
  player.position = { x: 0, z: 0 };
  enemy.hp = 3900;
  until(step, () => boss.stage === 'volley');
  player.position = { ...boss.position };
  const before = hp.hp;
  step(40);
  assert.ok(Math.hypot(player.position.x - boss.position.x, player.position.z - boss.position.z) >= 2.6 - 1e-6);
  assert.ok(hp.hp < before);
  assert.ok(player.toxin);
});

test('4C · đi vòng liên tục né được kiếm khí độc', () => {
  const fight = duel();
  const { boss, enemy, player, hp, sim, step } = fight;
  player.position = { x: 0, z: 10 };
  enemy.hp = 3900;
  until(step, () => boss.stage === 'volley');
  hp.hp = hp.maxHp;
  const turn = () => {
    const angle = Math.atan2(player.position.x, player.position.z) + Math.PI / 2;
    sim.dispatch({ type: 'move', direction: { x: Math.sin(angle), z: Math.cos(angle) } });
    step(1);
  };
  while (boss.stage === 'volley') turn();
  assert.equal(hp.hp, hp.maxHp);
  assert.equal(player.toxin, undefined);
});

test('4C · mọc cánh xong thì bay lên và giáng địa chấn xuống chỗ người chơi', () => {
  const fight = sturdy(duel());
  const { boss, player, hp, sim, step } = fight;
  afterVolley(fight, 1900);
  until(step, () => boss.stage === 'dive');
  assert.equal(boss.phase, 3);
  player.position = { x: -5, z: 4 };
  step(41);
  assert.deepEqual(boss.end, player.position);
  const target = boss.end, before = hp.hp;
  step(2);
  assert.ok(boss.travel > 0);
  assert.equal(hp.hp, before);
  exitStage(fight);
  assert.deepEqual(boss.position, target);
  assert.equal(hp.hp, before - 30);
  assert.equal(boss.impact?.stage, 'dive');

  until(step, () => boss.stage === 'dive');
  player.staggerUntilTick = 0;
  player.dash.readyTicks = [0, 0];
  until(step, () => boss.travel > 0);
  const safe = hp.hp;
  sim.dispatch({ type: 'move', direction: { x: player.position.x > 0 ? -1 : 1, z: 0 } });
  sim.dispatch({ type: 'dash' });
  exitStage(fight);
  assert.equal(hp.hp, safe);
});

test('4C · thu lông Aero gây 40% sát thương, lốc không gây sát thương, không hất boss', () => {
  const { sim, step, boss, enemy } = duel('wind');
  const aim = boss.position;
  sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  step(24);
  const afterFeather = enemy.hp;
  assert.ok(afterFeather < kharvexHp);
  sim.dispatch({ type: 'secondary', aim });
  step(24);
  const afterRecall = enemy.hp;
  assert.ok(Math.abs((afterFeather - afterRecall) / (kharvexHp - afterFeather) - 0.4) < 1e-9);
  sim.dispatch({ type: 'move', direction: { x: 0, z: -1 } });
  sim.dispatch({ type: 'dash' });
  step(12);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim: boss.position });
  step(20);
  assert.equal(enemy.hp, afterRecall);
  assert.equal(boss.launch, undefined);
});

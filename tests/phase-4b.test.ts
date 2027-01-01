import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBoss } from '../src/game/boss';
import { getCombatHealth } from '../src/game/combat';
import type { GameEntity, GroundPoint } from '../src/game/contracts';
import type { Playable } from '../src/game/elements';
import type { RunRoom } from '../src/game/floor-zero';
import { firstObstacleContact, getEnemyObstacles, getObstacles } from '../src/game/obstacles';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { clearTestRoom, createRunCombat, roomResources } from '../src/modules/run-combat';
import type { SpikeTrap } from '../src/modules/traps';

function start(room: RunRoom, form: Playable = 'storm') {
  const run = createRun('4b', () => .55, () => ({}));
  assert.ok(run.transform(form));
  if (room !== 1) assert.ok(run.jumpToRoom(room));
  const combat = createRunCombat(run.status);
  const sim = createSimulation(combat.modules.flatMap(m => m.simulation ?? []), false);
  sim.reset();
  assert.ok(run.begin());
  const { state } = sim;
  const player = getPlayer(state)!;
  const step = (ticks: number) => { for (let i = 0; i < ticks; i++) sim.step(); };
  function hit(center: GroundPoint, radius: number) {
    sim.dispatch({ type: 'attack', attack: { id: 'control-' + state.tick, sourceId: getPlayer(state)!.id,
      damage: 5000, impact: 'light', area: { shape: 'circle', center, radius } } });
    sim.step();
  }
  return { run, sim, state, combat, player, step, hit };
}

for (const room of [3, 4] as const) {
  test('4B · phòng ' + room + ' có hai lối cảnh báo luân phiên và chỉ trúng một lần mỗi đợt', () => {
    const { state, player, step } = start(room);
    const [a, b] = [...state.entities.values()].filter(e => e.kind === 'trap') as SpikeTrap[];
    assert.equal(a.style, room === 3 ? 'mine' : 'rail');
    step(34);
    assert.ok(b.warning > 0 && !b.active && !a.warning);
    step(58);
    player.position = { x: b.position.x, z: room === 3 ? b.position.z : 8 };
    const hp = getCombatHealth(player)!;
    const before = hp.hp;
    step(1);
    assert.ok(b.active && !a.active);
    assert.equal(hp.hp, before - 12);
    step(8);
    assert.equal(hp.hp, before - 12);
    step(112);
    assert.ok(!b.active && a.active);
  });
}

for (const x of [-5.5, 5.5]) {
  test('4B · tơ cản quái lao, làm chậm người và đứt riêng từng dây khi phá ổ ' + x, () => {
    const { state, step, hit, player, sim } = start(5);
    const from = { x: 0, z: 0 }, to = { x: 0, z: 7 };
    assert.equal(firstObstacleContact(from, to, 1, getEnemyObstacles(state))?.obstacle.surface, 'silk');
    assert.equal(firstObstacleContact(from, to, 1, getObstacles(state)), undefined);
    player.position = { x: 0, z: 4.5 };
    step(1);
    assert.ok(player.webbedUntilTick);
    sim.dispatch({ type: 'move', direction: { x: 0, z: 1 } });
    step(1);
    assert.ok(Math.abs(player.position.z - 4.5 - 5 * .75 / 60) < 1e-8);
    hit({ x, z: 4.5 }, .1);
    assert.equal(firstObstacleContact(from, to, 1, getEnemyObstacles(state)), undefined);
    assert.equal(getEnemyObstacles(state).filter(w => w.surface === 'silk').length, 1);
  });
}

test('Varkha · axit khóa hướng sau 90 tick, báo 47 tick, chỉ gây chậm và độc, Dash không tẩy độc', () => {
  const { state, player, sim, step } = start(7);
  const boss = getBoss(state)!;
  player.position = { x: 12, z: 9 };
  step(89);
  assert.notEqual(boss.pose.attack, 'acid');
  step(1);
  assert.equal(boss.pose.attack, 'acid');
  assert.equal(boss.telegraphs[0].state, 'warning');
  step(46);
  assert.equal(boss.pose.stage, 'locked');
  step(1);
  assert.equal(boss.telegraphs[0].state, 'active');
  for (let i = 0; i < 35 && !boss.poison; i++) step(1);
  assert.ok(player.webbedUntilTick! > state.tick);
  assert.equal(boss.poison?.stacks, 1);
  assert.ok(boss.acidSplash);
  const health = getCombatHealth(player)!;
  assert.equal(health.hp, health.maxHp);
  sim.dispatch({ type: 'move', direction: { x: -1, z: 0 } });
  sim.dispatch({ type: 'dash' });
  step(1);
  assert.equal(player.damageTakenMultiplier, 0);
  step(10);
  assert.equal(health.hp, health.maxHp);
  step(1);
  assert.equal(player.damageTakenMultiplier, 0);
  assert.equal(health.hp, health.maxHp - 1);
  step(48);
  assert.equal(health.hp, health.maxHp - 5);
  assert.equal(boss.poison, undefined);
  for (let i = 0; i < 300; i++) {
    step(1);
    assert.ok(!boss.telegraphs.some(t => t.attack === 'acid' && t.id !== 'acid-1'));
  }
});

test('Varkha · Galacier vận chiêu vẫn mất đúng 5 HP sau một lần dính axit', () => {
  const { state, player, sim, step } = start(7, 'ice');
  const boss = getBoss(state)!;
  player.position = { x: 12, z: 9 };
  step(90);
  assert.equal(boss.pose.attack, 'acid');
  sim.dispatch({ type: 'zone' });
  for (let i = 0; i < 90 && !boss.poison; i++) step(1);
  assert.equal(boss.poison?.stacks, 1);
  const health = getCombatHealth(player)!;
  for (let pulse = 1; pulse <= 5; pulse++) {
    step(12);
    assert.equal(player.damageTakenMultiplier, .5);
    assert.equal(health.hp, health.maxHp - pulse);
  }
  assert.equal(boss.poison, undefined);
});

test('Varkha · bước ngang né axit, vào gần ngắt bộ đếm', () => {
  const { state, player, step } = start(7);
  const boss = getBoss(state)!;
  player.position = { x: -12, z: 9 };
  step(70);
  player.position = { x: boss.position.x, z: boss.position.z + 7 };
  step(1);
  player.position = { x: 12, z: 9 };
  step(89);
  assert.notEqual(boss.pose.attack, 'acid');
  step(1);
  assert.equal(boss.pose.attack, 'acid');
  player.position = { x: 5, z: 9 };
  step(90);
  assert.equal(player.webbedUntilTick, undefined);
  assert.equal(boss.poison, undefined);
});

for (const form of ['wind', 'ice', 'storm', 'grass', 'earth', 'fire'] as const) {
  test('4B · ' + form + ' đánh từ phòng 1 đến hết Varkha bằng thao tác di chuyển và Strike với chỉ số test', t => {
    // High test stats isolate reachability and input handling from player skill and balance.
    let seed = 31;
    t.mock.method(Math, 'random', () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    const { run, combat, sim, state } = start(1, form);
    const stats = { hp: 500, spd: 170, dmg: 500, haste: 2.5, cr: 75, cd: 4 };
    for (const key of Object.keys(stats) as (keyof typeof stats)[]) run.edit(key, stats[key], run.status().hp);
    for (let room = 1; room <= 7; room++) {
      sim.reset();
      if (room > 1) assert.ok(run.begin());
      const p = getPlayer(state)!;
      for (let tick = 0; tick < 3000 && combat.result() === 'fighting'; tick++) {
        if (tick % 5 === 0) {
          const walls = getObstacles(state);
          const from = p.position;
          const targets = [...state.entities.values()].filter(e => e !== p && getCombatHealth(e)?.hp &&
            !(e.kind === 'boss' && getBoss(state)?.pose.stage === 'breaking'));
          const range = (e: GameEntity) => Math.hypot(e.position.x - from.x, e.position.z - from.z);
          const cost = (e: GameEntity) => range(e) + (firstObstacleContact(from, e.position, .15, walls) ? 10 : 0);
          const target = targets.sort((a, b) => cost(a) - cost(b))[0];
          if (target) {
            const aim = target.position;
            // A reinforcement may be across multiple pits. Walk the ring road while still aiming at it.
            let waypoint = aim;
            if (firstObstacleContact(from, aim, p.radius, walls)?.obstacle.surface === 'pit') {
              const corners = [-6.1, 6.1].flatMap(x => [-10.3, -4.3, 1.5, 8.6].map(z => ({ x, z })));
              const distance = (a: GroundPoint, b: GroundPoint) => Math.hypot(a.x - b.x, a.z - b.z);
              const clear = (a: GroundPoint, b: GroundPoint) => !firstObstacleContact(a, b, p.radius, walls);
              let shortest = Infinity;
              for (const a of corners) for (const b of corners) {
                const length = distance(from, a) + distance(a, b) + distance(b, aim);
                if (length >= shortest || !clear(from, a) || !clear(a, b) || !clear(b, aim)) continue;
                shortest = length;
                waypoint = distance(from, a) < .45 ? b : a;
              }
            }
            const angle = Math.atan2(waypoint.z - from.z, waypoint.x - from.x) + (range(target) < 1.1 ? 1.48 : 0);
            for (const turn of [0, .8, -.8, 1.57, -1.57, 2.35, -2.35]) {
              const x = Math.cos(angle + turn), z = Math.sin(angle + turn);
              const next = { x: from.x + .72 * x, z: from.z + .72 * z };
              if (firstObstacleContact(from, next, p.radius, walls)) continue;
              sim.dispatch({ type: 'move', direction: { x, z } });
              break;
            }
            sim.setAim(aim);
            // The ridge reaches past cover that the bot cannot path around.
            if (form === 'ice' && tick % 200 === 0) sim.dispatch({ type: 'secondary', aim });
            if (form === 'wind' && tick % 55 === 0) sim.dispatch({ type: 'secondary', aim });
            if (range(target) < 4 || ['fire', 'wind', 'grass'].includes(form)) {
              sim.dispatch({ type: 'primary', phase: 'pressed', aim });
              sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
            }
          }
        }
        sim.step();
      }
      assert.equal(combat.result(), 'cleared', 'Phòng ' + room);
      assert.ok(run.finish('cleared', getCombatHealth(p)!.hp, combat.stats(), roomResources(state)));
      assert.ok(run.chooseGate(0, run.status().choiceId));
      if (room === 6) assert.ok(run.depart());
    }
    assert.equal(run.status().room, 8);
  });

  test('4B · ' + form + ' có thể dùng Strike để mở đường ở phòng điều độ', () => {
    const { player, sim, state, step } = start(5, form);
    const aim = { x: 5.5, z: 4.5 };
    player.position = { x: 5.5, z: 2.9 };
    sim.setAim(aim);
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    step(2);
    sim.dispatch({ type: 'primary', phase: 'released', aim, gesture: 'tap' });
    step(40);
    assert.equal(getEnemyObstacles(state).filter(w => w.surface === 'silk').length, 1);
  });

  test('4B · ' + form + ' qua sáu cổng, nghỉ, phá trứng trong giáp 5 giây và sang phòng 8', () => {
    const { run, combat, sim, state, step, hit } = start(1, form);
    for (let i = 1; i <= 7; i++) {
      const player = getPlayer(state)!;
      if (i < 7) {
        clearTestRoom(state, sim.dispatch);
        step(1);
      } else {
        const boss = getBoss(state)!;
        player.position = { x: 12, z: 9 };
        step(91);
        assert.equal(boss.pose.attack, 'acid');
        hit(boss.position, 2);
        const hp = getCombatHealth(boss)!;
        const eggs = () => [...state.entities.values()].filter(e => e.kind === 'egg');
        assert.equal(eggs().length, 3);
        assert.ok(eggs().every(egg => getCombatHealth(egg)?.hp === 100));
        hit(boss.position, 30);
        assert.equal(eggs().length, 0);
        step(298);
        assert.equal(hp.hp, hp.maxHp / 2);
        assert.equal(boss.pose.stage, 'breaking');
        assert.ok(!boss.telegraphs.length && !player.webbedUntilTick);
        step(1);
        assert.notEqual(boss.pose.stage, 'breaking');
        hit(boss.position, 2);
      }
      assert.equal(combat.result(), 'cleared');
      assert.ok(run.finish('cleared', getCombatHealth(player)!.hp, combat.stats(), roomResources(state)));
      assert.ok(run.chooseGate(0, run.status().choiceId));
      if (i === 6) {
        assert.equal(run.status().phase, 'rest');
        sim.reset();
        assert.equal(combat.remaining(), 0);
        assert.ok(run.depart());
      }
      sim.reset();
      assert.ok(run.begin());
    }
    assert.equal(run.status().room, 8);
    assert.equal(run.status().collected?.length, 7);
    assert.ok(!getBoss(state) && !getPlayer(state)!.webbedUntilTick);
  });
}

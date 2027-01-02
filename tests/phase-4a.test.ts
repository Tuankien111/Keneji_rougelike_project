import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBoss } from '../src/game/boss';
import { getCombatHealth } from '../src/game/combat';
import { arenaConfig, districtConfig } from '../src/game/config';
import { fightVarkha } from './control-varkha';
import { upgrades } from '../src/game/elements';
import type { Playable, Upgrade } from '../src/game/elements';
import { floorRooms, rewardCount, rewardRooms } from '../src/game/floor-zero';
import { getObstacles } from '../src/game/obstacles';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { spawnRift } from '../src/modules/rift-enemy';
import { clearTestRoom, createRunCombat, roomResources } from '../src/modules/run-combat';
import { encounterLayout } from '../src/modules/run-rooms';
import { readyFeathers } from '../src/modules/wind';
import { runOverlay } from '../src/ui/run';

function setup(form: Playable, random = () => .999) {
  const run = createRun('4a', random, () => ({}));
  assert.ok(!run.begin() && !run.jumpToRoom(7));
  assert.ok(run.transform(form));
  const combat = createRunCombat(run.status);
  const sim = createSimulation(combat.modules.flatMap(m => m.simulation ?? []), false);
  const step = (n: number) => { for (let i = 0; i < n; i++) sim.step(); };
  return { run, combat, sim, step };
}

for (const form of ['wind', 'storm', 'fire', 'ice', 'grass', 'earth'] as const) {
  test('4A · ' + form + ' qua trạm, Varkha và 14 trận với 13 lần nhận thưởng', () => {
    const { run, combat, sim } = setup(form);
    assert.equal(floorRooms.length, 14);
    assert.equal(rewardRooms.length, 13);
    run.edit('dmg', 200, run.status().hp);
    const uncommon = new Map<Upgrade, number>();
    const rare: number[] = [];
    let lastChoice = -1;
    for (const room of floorRooms) {
      const before = run.status();
      assert.equal(before.room, room);
      assert.equal(before.phase, 'intro');
      assert.doesNotMatch(runOverlay(before).detail, /undefined/);
      sim.reset();
      assert.ok(run.begin());
      assert.equal(!!getBoss(sim.state), room === 7);
      assert.equal(sim.state.bounds, room === 7 ? arenaConfig : districtConfig);
      assert.ok(combat.remaining() > 0);
      const player = getPlayer(sim.state)!;
      const health = getCombatHealth(player)!;
      assert.equal(health.hp, before.hp);
      assert.ok(player.hero!.dmg >= 200);
      assert.equal(player.energy, player.hero!.mana);
      assert.equal(player.dash.readyTicks.length, before.dashCapacity);
      if (form === 'wind') assert.equal(readyFeathers(player.wing!), 8);
      if (form === 'earth') assert.equal(player.armor, player.hero!.armor);
      if (room === 6) health.hp = 5;
      clearTestRoom(sim.state, sim.dispatch);
      sim.step();
      assert.equal(combat.result(), 'cleared');
      assert.equal(combat.remaining(), 0);
      assert.ok(!getBoss(sim.state));
      assert.ok([...sim.state.entities.values()].every(e => !['trap','egg','projectile','obstacle'].includes(e.kind)));
      assert.ok(run.finish('cleared', health.hp, combat.stats(), roomResources(sim.state)));
      assert.ok(!run.finish('cleared', health.hp));
      const { choiceId, offers, phase } = run.status();
      if (room === 14) {
        assert.equal(phase, 'victory');
        assert.equal(offers, undefined);
        break;
      }
      assert.equal(phase, 'choice');
      assert.equal(new Set(offers).size, 2);
      for (const key of offers!) {
        if (upgrades[key][0] === 'Rare') rare.push(room);
        if (upgrades[key][0] === 'Uncommon') uncommon.set(key, 1 + (uncommon.get(key) ?? 0));
        if (key === 'mana') assert.ok(before.hero!.mana > 0);
        if (key === 'armor') assert.equal(form, 'earth');
      }
      assert.ok(!run.chooseGate(1, lastChoice));
      assert.ok(run.chooseGate(0, choiceId));
      assert.ok(!run.chooseGate(1, choiceId));
      assert.equal(run.status().collected!.length, room);
      lastChoice = choiceId;
      if (room === 6) {
        const rest = run.status();
        assert.equal(rest.phase, 'rest');
        assert.equal(rest.hp, 5 + (rest.maxHp - before.maxHp) + Math.round(rest.maxHp * .3));
        sim.reset();
        assert.equal(combat.remaining(), 0);
        assert.ok(!run.begin());
        assert.ok(run.depart() && !run.depart());
        assert.equal(run.status().hp, rest.hp);
      } else assert.equal(run.status().phase, 'intro');
    }
    assert.deepEqual(rare, [13]);
    for (const count of uncommon.values()) assert.ok(count <= 3);
    assert.equal(run.status().collected!.length, 13);
    run.reset();
    assert.equal(run.status().hero, undefined);
    assert.equal(run.status().room, 1);
    assert.equal(run.status().combatTicks, 0);
  });
}

test('4A · vào thẳng phòng không nhận thưởng giả, không dùng lại mã chọn và không rò trạng thái', () => {
  const { run, sim } = setup('ice');
  run.edit('hp', 300, 150);
  assert.ok(run.begin());
  assert.ok(run.finish('cleared', 100));
  const stale = run.status().choiceId;
  assert.ok(run.jumpToRoom(7));
  assert.equal(run.status().hero?.hp, 300);
  assert.equal(run.status().hp, 100);
  assert.equal(rewardCount(run.status()), 7);
  sim.reset();
  assert.ok(getBoss(sim.state));
  assert.ok(run.begin() && run.finish('cleared', 150));
  assert.ok(!run.chooseGate(0, stale));
  assert.ok(run.chooseGate(0, run.status().choiceId));
  assert.equal(run.status().room, 8);
  assert.equal(run.status().testStart, 7);
  assert.equal(run.status().collected!.length, 1);
  assert.ok(run.jumpToRoom(14));
  assert.equal(run.status().collected!.length, 1);
  assert.equal(rewardCount(run.status()), 0);
  sim.reset();
  assert.ok(!getBoss(sim.state));
  assert.ok(run.begin() && run.finish('defeat', 0));
  assert.equal(run.status().phase, 'defeat');
  run.reset();
  assert.equal(run.status().testStart, undefined);
  const demo = createRun('3a');
  demo.transform('fire');
  assert.ok(!demo.jumpToRoom(11));
});

test('4A · cùng đội hình, hai địa hình và rào chắn vỡ theo từng đoạn', () => {
  const { run, sim } = setup('wind');
  run.jumpToRoom(2);
  const { obstacles: walls, ...first } = encounterLayout(run.status());
  sim.reset();
  run.begin();
  const player = getPlayer(sim.state)!;
  sim.dispatch({ type: 'attack', attack: {
    id: 'strike', sourceId: player.id, area: { shape: 'circle', center: { x: 0, z: -2.8 }, radius: .3 },
    damage: 15, impact: 'light',
  } });
  sim.step();
  assert.equal(walls.length, 5);
  assert.equal(getObstacles(sim.state).length, 4);
  assert.ok(!sim.state.entities.has('shutter-0'));
  run.jumpToRoom(11);
  sim.reset();
  const { obstacles: crates, ...second } = encounterLayout(run.status());
  assert.deepEqual(first, second);
  assert.equal(crates.length, 4);
  assert.ok(crates.every(c => !c.breakable));
  assert.ok(!sim.state.entities.has('shutter-1'));
});

test('4A · Liềm Gác chém hai nhát cùng trục, lách qua hông tránh được nhát sau', () => {
  const { run, sim, step } = setup('earth');
  run.jumpToRoom(11);
  sim.reset();
  run.begin();
  const enemy = spawnRift(sim.state, { id: 'scythe', species: 'scythe', position: { x: 0, z: -1.6 }, delay: 0 });
  const player = getPlayer(sim.state)!;
  step(1);
  assert.equal(enemy.strike?.slash, 1);
  const point = enemy.strike!.center;
  step(42);
  assert.equal(enemy.strike?.slash, 2);
  assert.deepEqual(enemy.strike!.center, point);
  const armor = player.armor!;
  assert.ok(armor < 50);
  player.position = { x: 2.4, z: -1.6 };
  step(33);
  assert.equal(enemy.phase, 'recovery');
  assert.equal(player.armor, armor);
});

test('4A · Varkha ngủ đông, bị hạ bằng kỹ năng Thunder và mở cổng sang 8', () => {
  const { run, sim, combat } = setup('storm');
  run.jumpToRoom(7);
  run.edit('hp', 500, 100);
  run.edit('dmg', 400, run.status().hp);
  sim.reset();
  run.begin();
  let hibernated = false;
  fightVarkha(sim, () => {
    if (getBoss(sim.state)?.pose.stage === 'breaking') hibernated = true;
    return combat.result() === 'fighting';
  });
  assert.ok(hibernated);
  assert.equal(combat.result(), 'cleared');
  assert.ok(run.finish('cleared', getCombatHealth(getPlayer(sim.state))!.hp, combat.stats(), roomResources(sim.state)));
  assert.ok(run.chooseGate(1, run.status().choiceId));
  sim.reset();
  assert.equal(run.status().room, 8);
  assert.ok(!getBoss(sim.state));
});

for (const form of ['wind', 'storm', 'fire', 'ice', 'grass', 'earth'] as const) {
  test('4A · Strike phá rào · ' + form, () => {
    const { run, sim, step } = setup(form);
    run.jumpToRoom(2);
    sim.reset();
    run.begin();
    getPlayer(sim.state)!.position = { x: 0, z: -1.18 };
    const aim = { x: 0, z: -7 };
    sim.setAim(aim);
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
    step(24);
    assert.ok(!sim.state.entities.has('shutter-0'));
  });
}

test('4A · Aero gets eight feathers after a gate, a test jump and the supply station', t => {
  // A fixed wave: a random charger could otherwise interrupt the held volley.
  t.mock.method(Math, 'random', () => .99);
  const { run, sim, step } = setup('wind');
  const aim = { x: 0, z: -7 };
  const ready = () => readyFeathers(getPlayer(sim.state)!.wing!);
  const fire = (volley: boolean) => {
    sim.reset();
    assert.ok(run.begin());
    assert.equal(ready(), 8);
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    if (volley) step(120);
    sim.dispatch({ type: 'primary', phase: 'released', gesture: volley ? 'hold' : 'tap', aim });
    step(2);
    assert.equal(ready(), volley ? 0 : 7);
  };
  const clear = () => {
    assert.ok(run.finish('cleared', 30, undefined, roomResources(sim.state)));
    assert.ok(run.chooseGate(0, run.status().choiceId));
  };
  fire(false);
  clear();
  fire(true);
  assert.ok(run.jumpToRoom(6, 30, roomResources(sim.state)));
  fire(false);
  clear();
  assert.match(runOverlay(run.status()).detail, /8\/8 lông vũ/);
  assert.ok(run.depart());
  sim.reset();
  assert.equal(ready(), 8);
  sim.dispatch({ type: 'secondary', aim: null });
  step(2);
  assert.equal(ready(), 8);
});

test('Earth · hết Giáp trước trạm, chọn Địa tầng và vào phòng boss với Giáp đầy', () => {
  const { run, sim } = setup('earth');
  assert.ok(run.jumpToRoom(6, 90));
  run.edit('armor', 80, 90);
  sim.reset();
  assert.ok(run.begin());
  const player = getPlayer(sim.state)!;
  assert.equal(player.armor, 80);
  player.armor = 0;
  player.fighter!.secondary = 47;
  assert.ok(run.finish('cleared', 90, undefined, roomResources(sim.state)));
  const { offers, choiceId } = run.status();
  assert.ok(offers!.includes('armor'));
  assert.ok(run.chooseGate(offers![0] === 'armor' ? 0 : 1, choiceId));
  assert.match(runOverlay(run.status()).detail, /95\/95 Giáp/);
  assert.ok(run.depart());
  sim.reset();
  const next = getPlayer(sim.state)!;
  assert.equal(next.armor, 95);
  assert.equal(next.fighter!.hadArmor, true);
  assert.equal(next.fighter!.secondary, 47);
  next.armor = 3;
  assert.ok(run.jumpToRoom(14, 61, roomResources(sim.state)));
  sim.reset();
  assert.equal(getPlayer(sim.state)!.armor, 95);
  assert.equal(getCombatHealth(getPlayer(sim.state))!.hp, 61);
});

for (const form of ['earth', 'ice', 'grass'] as const) {
  test('4A · ' + form + ' giữ chỉ số qua cổng và khi vào thử, nạp đầy Mana', () => {
    const { run, sim } = setup(form, () => .2);
    sim.reset();
    run.begin();
    const player = getPlayer(sim.state)!;
    if (form === 'earth') player.armor = 11;
    if (form === 'grass') {
      player.fighter!.sap = 3;
      player.fighter!.decay = 120;
    }
    if (player.caster) player.caster.secondary = sim.state.tick + 45;
    player.energy = 0;
    player.dash.readyTicks[0] = sim.state.tick + 37;
    assert.ok(run.finish('cleared', 23, undefined, roomResources(sim.state)));
    assert.ok(run.chooseGate(1, run.status().choiceId));
    const hero = run.status().hero!;
    for (const room of [2, 11] as const) {
      if (room === 11) assert.ok(run.jumpToRoom(room, 19, roomResources(sim.state)));
      sim.reset();
      const p = getPlayer(sim.state)!;
      assert.equal(getCombatHealth(p)!.hp, room === 2 ? 23 : 19);
      assert.equal(p.hero, hero);
      assert.equal(p.energy, hero.mana);
      assert.equal(p.dash.readyTicks[0], 37);
      if (p.caster) assert.equal(p.caster.secondary, 45);
      if (form === 'earth') {
        assert.equal(p.armor, hero.armor);
        p.armor = 0;
      }
      if (form === 'grass') assert.equal(p.fighter!.sap, 3);
    }
  });
}

test('4A · trạm chỉ hồi một lần, nhảy lùi vẫn giữ các thưởng và giới hạn Rare', () => {
  const { run } = setup('storm', () => 0);
  run.begin();
  run.finish('cleared', 12);
  assert.ok(run.status().offers!.includes('dash'));
  run.chooseGate(0, run.status().choiceId);
  for (const hp of [42, 12]) {
    assert.ok(run.jumpToRoom(6, 12));
    run.begin();
    run.finish('cleared', 12);
    assert.ok(run.status().offers!.every(key => upgrades[key][0] !== 'Rare'));
    run.chooseGate(0, run.status().choiceId);
    assert.equal(run.status().hp, hp);
    assert.equal(run.status().dashCapacity, 3);
    run.depart();
  }
  assert.equal(run.status().collected?.length, 3);
  run.begin();
  run.finish('defeat', 0);
  assert.ok(!run.jumpToRoom(6));
});

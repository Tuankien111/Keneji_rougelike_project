import assert from 'node:assert/strict';
import test from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import { getBoss } from '../src/game/boss';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createRunCombat } from '../src/modules/run-combat';
import { runTime } from '../src/ui/run';
import { createRun } from '../src/game/run';

test('2B · thời gian và số quái chỉ cộng một lần mỗi phòng, kể cả khi thua', () => {
  const run = createRun('2b');
  assert.equal(runTime(run.status(), 90), '00:00');
  run.begin();
  assert.equal(runTime(run.status(), 3599), '00:59');
  assert.equal(run.finish('cleared', 75, { ticks: -1, kills: 2 }), false);
  assert.ok(run.finish('cleared', 75, { ticks: 3600, kills: 2 }));
  assert.equal(run.finish('cleared', 75, { ticks: 3600, kills: 2 }), false);
  assert.equal(runTime(run.status(), 3600), '01:00');
  assert.ok(run.choose('thunder', run.status().choiceId));
  run.begin();
  assert.equal(runTime(run.status(), 120), '01:02');
  assert.ok(run.finish('defeat', 0, { ticks: 123, kills: 1 }));
  assert.equal(runTime(run.status(), 125), '01:02');
  assert.equal(run.status().kills, 3);
  run.reset();
  assert.equal(run.status().kills, 0);
  assert.equal(run.status().combatTicks, 0);
});

test('2B · bốn cổng độc lập, HP xuyên phòng, nghỉ sau phòng năm và xóa thưởng khi chơi lại', () => {
  const run = createRun('2b', () => 0);
  let previous = -1;
  for (let room = 1; room <= 5; room++) {
    assert.equal(run.status().room, room);
    assert.equal(run.begin(), true);
    assert.equal(run.finish('cleared', 40), true);
    if (room === 5) break;
    const { choiceId, phase } = run.status();
    assert.equal(phase, 'choice');
    assert.equal(run.choose('vitality', previous), false);
    const reward = room === 1 ? 'thunder' : 'vitality';
    assert.equal(run.choose(reward, choiceId), true);
    assert.equal(run.choose(reward, choiceId), false);
    assert.equal(run.status().dashCapacity, 3);
    assert.equal(run.status().hp, room === 1 ? 40 : 65);
    previous = choiceId;
  }
  assert.equal(run.status().phase, 'rest');
  assert.equal(run.status().hp, 93);
  assert.equal(run.status().recoveredHp, 53);
  assert.equal(run.begin(), false);
  assert.equal(run.finish('cleared', 15), false);
  assert.equal(run.choose('vitality', previous), false);
  assert.equal(run.depart(), true);
  assert.equal(run.depart(), false);
  assert.equal(run.status().room, 6);
  assert.equal(run.status().phase, 'intro');
  assert.equal(run.status().hp, 93);
  run.reset();
  assert.equal(run.status().room, 1);
  assert.equal(run.status().maxHp, 100);
  assert.equal(run.status().dashCapacity, 2);
  assert.equal(run.begin(), true);
  assert.equal(run.finish('cleared', 0), true);
  assert.equal(run.status().phase, 'defeat');
});

test('2B · cả 16 tổ hợp cổng, thưởng, đội tinh anh và hồi phục khi chơi lại', () => {
  for (let path = 0; path < 16; path++) {
    const run = createRun('2b', () => (path % 8) / 8);
    const combat = createRunCombat(run.status);
    const sim = createSimulation(combat.modules.flatMap(mod => mod.simulation ?? []), false);
    let rank = 0;
    for (let room = 1; room <= 5; room++) {
      sim.reset();
      const player = getPlayer(sim.state)!;
      assert.equal(player.energy, 70);
      assert.equal(player.hammerState, 'held');
      assert.equal(player.dash.readyTicks.length, rank ? 3 : 2);
      assert.equal(player.dash.intervalTicks, rank >= 3 ? 21 : 30);
      assert.equal(player.hammerBonus, Math.floor(rank / 2) * 4);
      const hp = getCombatHealth(player)!;
      assert.equal(hp.maxHp, 100 + (room - 1 - rank) * 25);
      assert.equal(hp.hp, hp.maxHp - (room - 1));
      assert.ok(run.begin());
      function hit(targetId?: string) {
        sim.dispatch({ type: 'attack', attack: {
          id: 'clear-' + sim.state.tick, sourceId: player.id, targetId, impact: 'light',
          area: { shape: 'circle', center: player.position, radius: 30 }, damage: 600,
        } });
        sim.step();
      }
      if (room === 5) {
        assert.equal(combat.remaining(), 2);
        hit('warden');
        assert.equal(combat.remaining(), 1);
        assert.equal(combat.result(), 'fighting');
      }
      hit();
      assert.equal(combat.result(), 'cleared');
      assert.ok([...sim.state.entities.values()].every(entity => entity.kind !== 'charger'));
      const stats = combat.stats();
      sim.step();
      assert.deepEqual(combat.stats(), stats);
      assert.ok(run.finish('cleared', hp.hp - 1, stats));
      if (room < 5) {
        const thunder = path & (1 << (room - 1));
        assert.ok(run.choose(thunder ? 'thunder' : 'vitality', run.status().choiceId));
        if (thunder) rank++;
      }
    }
    assert.equal(run.status().phase, 'rest');
    assert.equal(run.status().kills, 18);
    assert.equal(run.status().recoveredHp, 5);
    sim.reset();
    assert.equal(combat.remaining(), 0);
    assert.equal(getCombatHealth(getPlayer(sim.state))!.hp, run.status().maxHp);
    assert.equal(sim.state.entities.size, 1);
    assert.ok(run.depart());
    sim.reset();
    const hero = getPlayer(sim.state)!;
    const boss = getBoss(sim.state)!;
    assert.equal(combat.remaining(), 1);
    assert.equal(sim.state.entities.size, 2);
    assert.equal(getCombatHealth(hero)!.hp, run.status().maxHp);
    assert.equal(hero.hammerBonus, Math.floor(rank / 2) * 4);
    assert.equal(hero.dash.readyTicks.length, rank ? 3 : 2);
    assert.equal(hero.dash.intervalTicks, rank >= 3 ? 21 : 30);
    assert.equal(hero.energy, 70);
    assert.equal(hero.hammerState, 'held');
    assert.equal(boss.pose.phase, 1);
    assert.ok(run.begin());
    for (const damage of [1600, 3000]) {
      sim.dispatch({ type: 'attack', attack: {
        id: 'hit-' + damage, sourceId: hero.id, impact: 'heavy', damage,
        area: { shape: 'circle', center: boss.position, radius: 2 },
      } });
      sim.step();
      assert.equal(boss.pose.phase, 2);
      if (damage === 1600) assert.equal(combat.result(), 'fighting');
    }
    assert.equal(combat.result(), 'cleared');
    assert.ok(run.finish('cleared', getCombatHealth(hero)!.hp));
    assert.equal(run.status().phase, 'victory');
    run.reset();
    sim.reset();
    assert.equal(getBoss(sim.state), undefined);
    assert.equal(getPlayer(sim.state)!.hammerBonus, 0);
    assert.equal(getPlayer(sim.state)!.dash.readyTicks.length, 2);
    assert.equal(getCombatHealth(getPlayer(sim.state))!.hp, 100);
  }
});

test('2B · búa sấm cấp cuối trừ 36 rồi 18 HP lên Hộ Vệ và thua nếu đứng yên', () => {
  const combat = createRunCombat(() => ({
    room: 5, hp: 100, maxHp: 100, reward: 'thunder', route: 0, dashCapacity: 3, thunderRank: 4,
  }));
  const sim = createSimulation(combat.modules.flatMap(mod => mod.simulation ?? []), false);
  sim.reset();
  const health = getCombatHealth(sim.state.entities.get('warden'))!;
  sim.dispatch({ type: 'secondary', aim: { x: 0, z: -6 } });
  for (let i = 0; i < 24; i++) sim.step();
  assert.equal(health.hp, 444);
  sim.dispatch({ type: 'secondary', aim: null });
  for (let i = 0; i < 26; i++) sim.step();
  assert.equal(health.hp, 426);
  for (let i = 0; i < 2400; i++) sim.step();
  assert.equal(combat.result(), 'defeat');
});

test('2B · vào trận Varkha với HP thấp rồi gục khi đứng yên', () => {
  const combat = createRunCombat(() => ({
    room: 6, hp: 7, maxHp: 175, reward: 'vitality', route: 1, dashCapacity: 3, thunderRank: 1,
  }));
  const sim = createSimulation(combat.modules.flatMap(mod => mod.simulation ?? []), false);
  sim.reset();
  const hp = getCombatHealth(getPlayer(sim.state))!;
  assert.equal(hp.hp, 7);
  assert.equal(hp.maxHp, 175);
  for (let i = 0; i < 900; i++) sim.step();
  assert.equal(hp.hp, 0);
  assert.equal(combat.result(), 'defeat');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { bossMaxHp, getBoss } from '../src/game/boss';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import type { Attack, GameEntity } from '../src/game/contracts';
import { newHero } from '../src/game/elements';
import { createSimulation } from '../src/game/simulation';
import { createBossEncounter, bossPracticeEnemies } from '../src/modules/boss';
import { casting, createCaster } from '../src/modules/casting';
import { createChargerModule } from '../src/modules/charger';
import { createPlayerModule, getPlayer } from '../src/modules/player';

function practice(form: 'ice' | 'fire') {
  const attacks: Attack[] = [];
  const charger = createChargerModule([{ id: 'target', startDelaySeconds: 10, position: { x: 0, z: -1.5 } }]);
  const sim = createSimulation([createPlayerModule().simulation!, casting, charger.simulation!, {
    command(command) {
      if (command.type === 'attack') attacks.push(command.attack);
    },
  }], false);
  sim.reset();
  const p = getPlayer(sim.state)!;
  p.position = { x: 0, z: 0 };
  p.caster = createCaster();
  p.hero = { ...newHero(form), cr: 0 };
  p.energy = p.maxEnergy = 100;
  const target = sim.state.entities.get('target')!;
  const hp = getCombatHealth(target)!;
  hp.hp = hp.maxHp = 200;
  const aim = target.position;
  sim.setAim(aim);
  const step = (n = 1) => { for (let i = 0; i < n; i++) sim.step(); };
  const press = () => sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  const tap = () => {
    press();
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
    step();
  };
  const secondary = (point = aim) => { sim.dispatch({ type: 'secondary', aim: point }); step(); };
  return { p, c: p.caster, target, sim, step, press, tap, secondary, attacks };
}

test('Băng · luân phiên cột, khóa tầm 13 m, hồi chiêu và đập đất sau Dash', () => {
  const { p, c, target, sim, step, tap, secondary, attacks } = practice('ice');
  tap();
  assert.equal(c.pose?.type, 'left');
  assert.equal(c.zones[0].center.z, -1.52);
  step(30);
  tap();
  assert.equal(c.pose?.type, 'right');
  p.position = { x: -10, z: 0 };
  secondary({ x: 12, z: 0 });
  assert.equal(c.zones.at(-1)?.center.x, 3);
  assert.equal(c.secondary, sim.state.tick + 180);
  secondary();
  assert.equal(attacks.filter(a => a.id.startsWith('spire:')).length, 1);
  sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
  sim.dispatch({ type: 'dash' });
  step(15);
  target.position = p.position;
  tap();
  step();
  assert.equal(c.pose?.type, 'slam');
  assert.equal(target.launch?.duration, 0.55);
  assert.equal(p.energy, 100);
});

test('Băng · giữ 3 giây, giảm sát thương, tiêu 100 Mana, đòn 30 thành 80, vùng tồn tại 10 giây', () => {
  const { p, c, target, sim, step, press, tap, attacks } = practice('ice');
  sim.state.entities.delete(target.id);
  press();
  step(180);
  assert.equal(p.damageTakenMultiplier, 0.5);
  assert.equal(p.energy, 100);
  step();
  assert.equal(p.energy, 0);
  assert.equal(p.damageTakenMultiplier, 1);
  assert.equal(sim.state.frost?.slow, 0.3);
  tap();
  assert.equal(c.next - sim.state.tick, 15);
  step();
  assert.equal(attacks[0].damage, 80);
  step(298);
  assert.ok(Math.abs(sim.state.frost!.slow - 0.6) < 0.001);
  step(299);
  assert.ok(Math.abs(sim.state.frost!.slow - 0.9) < 1e-6);
  step();
  assert.equal(sim.state.frost, undefined);
  tap();
  step();
  assert.equal(attacks.at(-1)?.damage, 30);
});

test('Lửa · đạn nhẹ, hồi Mana khi trúng, làm mới đốt không chồng hoặc hoãn nhịp', () => {
  const { p, c, target, step, tap, secondary, attacks } = practice('fire');
  p.energy = 40;
  const hp = getCombatHealth(target)!;
  const start = hp.hp;
  tap();
  step(8);
  assert.equal(hp.hp, start - 9.75);
  assert.equal(p.energy, 43);
  const next = c.burns.get(target)!.next;
  secondary();
  secondary();
  assert.equal(p.energy, 31);
  assert.equal(c.burns.get(target)!.next, next);
  assert.equal(c.burns.size, 1);
  step(30);
  const burns = attacks.filter(a => a.id.startsWith('burn:'));
  assert.equal(burns.length, 1);
  assert.equal(burns[0].damage, 2 + hp.maxHp * 0.012);
  assert.equal(p.energy, 31);
});

test('Lửa · giữ 1,25 giây, chỉ tiêu 30 Mana một lần, đốt mạnh có hạn, hồi 7 giây', () => {
  const { p, c, target, sim, step, press, attacks } = practice('fire');
  press();
  step(75);
  assert.equal(p.energy, 100);
  step();
  assert.equal(p.energy, 70);
  assert.equal(c.ultimate, sim.state.tick + 420);
  step();
  assert.equal(c.burns.get(target)?.strongUntil, sim.state.tick + 300);
  press();
  step(80);
  assert.equal(attacks.filter(a => a.id.startsWith('sun:')).length, 1);
});

for (const destroyed of [0, 1, 3]) {
  test('Varkha · ngủ đúng 300 bước kể cả trong vùng Băng, số trứng phá ' + destroyed, () => {
    let roll = 0;
    const boss = createBossEncounter(() => roll++ / 4);
    const sim = createSimulation([createPlayerModule().simulation!,
      ...bossPracticeEnemies().map(m => m.simulation!), boss.module.simulation!], false);
    sim.reset();
    const p = getPlayer(sim.state)!;
    ensureCombatHealth(p, 100);
    const enemy = getBoss(sim.state)!;
    let serial = 0;
    const hit = (target: GameEntity, damage: number) => sim.dispatch({ type: 'attack', attack: {
      id: 'test-' + ++serial, sourceId: p.id, targetId: target.id, damage, impact: 'heavy',
      area: { shape: 'circle', center: target.position, radius: 0.5 },
    } });
    hit(enemy, 9000);
    sim.step();
    const eggs = [...sim.state.entities.values()].filter(e => e.kind === 'egg');
    assert.equal(eggs.length, 3);
    assert.ok(eggs.every(egg => getCombatHealth(egg)?.hp === 100));
    for (const egg of eggs.slice(0, destroyed)) hit(egg, 100);
    sim.state.frost = { start: 1, end: 601, slow: 0.8, bonus: 50 };
    hit(enemy, 9000);
    for (let i = 0; i < 299; i++) sim.step();
    assert.equal(enemy.pose.stage, 'breaking');
    assert.equal(getCombatHealth(enemy)!.hp, bossMaxHp / 2);
    assert.equal(roll, 0);
    hit(enemy, 20);
    sim.step();
    assert.notEqual(enemy.pose.stage, 'breaking');
    assert.ok(getCombatHealth(enemy)!.hp < bossMaxHp / 2);
    assert.ok(eggs.every(egg => !sim.state.entities.has(egg.id)));
    assert.equal(roll, 3 - destroyed);
    assert.deepEqual([...sim.state.entities.values()].filter(e => e.id.startsWith('hatch-')).map(e => e.kind),
      ['charger', 'shooter', 'rift'].slice(0, 3 - destroyed));
  });
}

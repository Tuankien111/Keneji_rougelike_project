import assert from 'node:assert/strict';
import test from 'node:test';
import { createBossSimulation, getBoss } from '../src/game/boss';
import { ensureCombatHealth, getCombatHealth, resolveAttackHit } from '../src/game/combat';
import { applyUpgrade, createFloor, newHero } from '../src/game/elements';
import { createShooterSimulation } from '../src/game/shooter';
import type { ShooterProjectile } from '../src/game/shooter';
import { createSimulation } from '../src/game/simulation';
import { createFighter, fighterSimulation } from '../src/modules/fighter';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { createRiftModule, spawnRift } from '../src/modules/rift-enemy';

function practice(form: 'grass' | 'earth') {
  const hits: string[] = [];
  let incoming = 0;
  const sim = createSimulation([
    createPlayerModule().simulation!, fighterSimulation, createRiftModule().simulation!,
    createShooterSimulation(getPlayer), {
      event(event) {
        if (event.type === 'hit') hits.push(event.attackId.split(':')[0]);
      },
      step(_dt, ctx) {
        if (!incoming) return;
        const player = getPlayer(ctx.state)!;
        resolveAttackHit({ id: 'heavy', sourceId: 'enemy', damage: incoming,
          area: { shape: 'circle', center: player.position, radius: 1 }, impact: 'heavy' }, player, new Map(), ctx);
        incoming = 0;
      },
    },
  ], false);
  sim.reset();
  const p = getPlayer(sim.state)!;
  p.hero = { ...newHero(form), cr: 0 };
  p.energy = p.maxEnergy = p.hero.mana;
  if (form === 'earth') p.armor = 50;
  const f = p.fighter = createFighter(form);
  const health = ensureCombatHealth(p, p.hero.hp);
  const aim = { x: 0, z: 10 };
  sim.setAim(aim);
  function enemy(z: number, id = 'enemy') {
    const target = spawnRift(sim.state, { species: 'reaper', id, position: { x: 0, z }, delay: 60 });
    const hp = getCombatHealth(target)!;
    hp.hp = hp.maxHp = 1000;
    return target;
  }
  function step(n = 1) {
    for (let i = 0; i < n; i++) sim.step();
  }
  function tap() {
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
    step(2);
  }
  function hold(n: number) {
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    step(n);
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim });
    step(2);
  }
  function special(z: number) {
    sim.dispatch({ type: 'secondary', aim: { x: 0, z } });
    step(2);
  }
  return { sim, p, health, f, hits, step, enemy, tap, hold, special, take(amount: number) { incoming = amount; step(); } };
}

test('Nature · combo trúng hai mục tiêu chỉ hồi một lần, hao Nhựa và nổ hạt một lần', () => {
  const { f, p, enemy, health, step, tap, special, hits } = practice('grass');
  const target = enemy(1);
  enemy(2, 'other');
  health.hp -= 10;
  special(1);
  special(1);
  assert.equal(p.energy, 60);
  assert.ok(target.rootedUntil);
  tap();
  step(4);
  assert.equal(f.sap, 1);
  assert.equal(p.energy, 62);
  assert.equal(f.marks.size, 0);
  // Only the selected enemy carried a seed. Its single burst still hits both enemies.
  assert.equal(hits.filter(h => h === 'seed').length, 2);
  for (let i = 0; i < 4; i++) { step(20); tap(); }
  step(3);
  assert.deepEqual(hits.slice(-8), ['reverse', 'reverse', 'lash', 'lash', 'spin', 'spin', 'cut', 'cut']);
  assert.equal(f.sap, 5);
  assert.equal(health.hp, 82);
  step(240);
  assert.equal(f.sap, 4);
  step(60);
  assert.equal(f.sap, 3);
});

test('Nature · dây chỉ kéo mục tiêu gần tâm ngắm trong 10 m, choáng 1,5 giây và gieo hạt', () => {
  const { p, f, enemy, hits, step, special } = practice('grass');
  const near = enemy(9, 'near');
  const target = enemy(10);
  special(9.9);
  assert.equal(p.energy, 60);
  assert.deepEqual(hits, ['roots']);
  assert.equal(target.phase, 'stunned');
  assert.ok(target.rootedUntil);
  assert.equal(near.rootedUntil, undefined);
  assert.equal(f.marks.size, 1);
  step(26);
  assert.ok(target.position.z < 1.5 && target.position.z >= p.radius + target.radius);
  assert.equal(near.position.z, 9);
  const end = target.position;
  step(58);
  assert.deepEqual(target.position, end);
  assert.equal(target.phase, 'stunned');
  step(8);
  assert.notEqual(target.phase, 'stunned');
});

test('Nature · trượt ngoài tầm vẫn mất Mana và hồi chiêu, Elite chỉ nhận sát thương và hạt', () => {
  const { sim, f, p, hits, step, special, enemy } = practice('grass');
  enemy(10.1);
  special(10.1);
  assert.equal(p.energy, 60);
  assert.ok(f.vine);
  assert.equal(hits.length, 0);
  const elite = spawnRift(sim.state, { species: 'warden', id: 'elite', position: { x: 0, z: 6 }, delay: 60 });
  special(6);
  assert.equal(hits.length, 0);
  step(240);
  const hp = getCombatHealth(elite)!.hp;
  special(6);
  step(30);
  assert.equal(p.energy, 45);
  assert.equal(getCombatHealth(elite)!.hp, hp - 17 * 0.8);
  assert.equal(f.marks.get(elite)?.count, 1);
  assert.equal(elite.rootedUntil, undefined);
  assert.equal(elite.slowUntil, undefined);
  assert.notEqual(elite.phase, 'stunned');
  assert.equal(elite.position.z, 6);
});

test('Nature · roi gây sát thương và gieo hạt lên Varkha, không kéo, trói hoặc choáng', () => {
  const boss = createBossSimulation(getPlayer);
  const sim = createSimulation([createPlayerModule().simulation!, fighterSimulation, boss.simulation], false);
  sim.reset();
  const p = getPlayer(sim.state)!;
  p.hero = newHero('grass');
  p.energy = 75;
  p.fighter = createFighter('grass');
  const target = getBoss(sim.state)!;
  target.position = { x: 0, z: 6 };
  const before = getCombatHealth(target)!.hp;
  sim.dispatch({ type: 'secondary', aim: target.position });
  sim.step();
  sim.step();
  assert.ok(getCombatHealth(target)!.hp < before);
  assert.equal(p.fighter.marks.get(target)?.count, 1);
  assert.equal(p.fighter.pulls.size, 0);
  assert.equal(target.rootedUntil, undefined);
  assert.equal(target.slowUntil, undefined);
  assert.notEqual(target.pose.stage, 'staggered');
});

test('Earth · đấm kéo phía trước, ép hai bên và đập quanh Keneji, không kéo Elite', () => {
  const { sim, enemy, tap, step, f } = practice('earth');
  const unit = enemy(3.6);
  const behind = enemy(-4.2, 'behind');
  const far = enemy(4.5, 'far');
  const outside = enemy(3.8, 'outside');
  const elite = spawnRift(sim.state, { species: 'warden', id: 'elite', position: { x: 0, z: 2 }, delay: 60 });
  tap();
  step(27);
  assert.ok(unit.position.z < 1.5);
  assert.equal(elite.position.z, 2);
  assert.equal(getCombatHealth(behind)!.hp, 1000);
  assert.equal(getCombatHealth(outside)!.hp, 1000);
  unit.position = { x: 1.8, z: 1.75 };
  tap();
  assert.equal(f.pose?.move, 'clap');
  assert.equal(getCombatHealth(outside)!.hp, 1000);
  step(27);
  assert.ok(Math.abs(unit.position.x) < 0.01);
  assert.equal(elite.position.z, 2);
  tap();
  assert.equal(f.pose?.move, 'slam');
  assert.equal(getCombatHealth(behind)!.hp, 960);
  assert.equal(getCombatHealth(far)!.hp, 1000);
  assert.equal(f.marks.get(behind)?.count, 1);
});

test('Nature · mỗi kiếm khí xuyên tới 8 m, trúng một lần, chỉ hồi tài nguyên một lần', () => {
  const { p, f, step, enemy, tap, hits } = practice('grass');
  const near = enemy(1);
  const far = enemy(8, 'far');
  const beyond = enemy(10, 'beyond');
  const behind = enemy(-1.5, 'behind');
  p.energy = 40;
  tap();
  assert.equal(getCombatHealth(near)!.hp, 983);
  assert.equal(getCombatHealth(far)!.hp, 1000);
  step(23);
  assert.equal(getCombatHealth(far)!.hp, 983);
  assert.equal(getCombatHealth(beyond)!.hp, 1000);
  assert.equal(getCombatHealth(behind)!.hp, 1000);
  assert.deepEqual(hits, ['cut', 'cut']);
  assert.equal(f.sap, 1);
  assert.equal(p.energy, 42);
  assert.equal(f.rewarded.size, 0);
});

test('Nature · hai lưỡi liềm cùng bay không cộng lặp Nhựa Sống khi trúng xen kẽ', () => {
  const { p, f, step, enemy, tap, hits } = practice('grass');
  p.hero = { ...p.hero!, haste: 2.5 };
  p.energy = 40;
  enemy(1);
  enemy(8, 'far');
  tap();
  step(7);
  tap();
  step(24);
  assert.deepEqual(hits, ['cut', 'reverse', 'cut', 'reverse']);
  assert.equal(f.sap, 2);
  assert.equal(p.energy, 44);
  assert.equal(f.rewarded.size, 0);
});

test('Nature · Dash-Strike đâm xuyên tới 7 m tính từ cuối cú lướt và gieo hạt', () => {
  const { sim, f, enemy, step, tap } = practice('grass');
  const target = enemy(10.4);
  const far = enemy(12, 'far');
  sim.dispatch({ type: 'dash' });
  tap();
  step(15);
  assert.equal(f.marks.get(target)?.count, 1);
  assert.equal(getCombatHealth(target)!.hp, 1000 - 17 * 1.4);
  assert.equal(getCombatHealth(far)!.hp, 1000);
});

test('Nature · bão kiếm 5 m, 12 nhịp trong 3 giây, tiêu Nhựa và hồi 6 giây', () => {
  const { p, f, enemy, step, hold, hits, tap, special } = practice('grass');
  const front = enemy(4.95);
  const behind = enemy(-4, 'behind');
  const far = enemy(6, 'far');
  f.sap = 5;
  f.decay = 999;
  hold(120);
  assert.equal(f.sap, 0);
  assert.equal(f.storm?.empowered, true);
  assert.equal(p.energy, 45);
  tap();
  special(4);
  step(170);
  assert.ok(f.storm);
  step(5);
  assert.equal(f.storm, null);
  assert.equal(hits.length, 24);
  assert.ok(hits.every(h => h === 'storm'));
  assert.equal(getCombatHealth(front)!.hp, 1000 - 12 * 17);
  assert.equal(getCombatHealth(behind)!.hp, 1000 - 12 * 17);
  assert.equal(getCombatHealth(far)!.hp, 1000);
  hold(20);
  assert.equal(p.energy, 45);
  assert.equal(f.storm, null);
  step(160);
  hold(20);
  assert.equal(p.energy, 15);
});

test('Nature · bão di chuyển theo Keneji cả khi Dash, thả sớm yếu hơn', () => {
  const { sim, f, enemy, step, hold, p } = practice('grass');
  const near = enemy(-4);
  const far = enemy(7, 'far');
  hold(20);
  assert.ok(f.storm!.damage < 17 * 0.75);
  sim.dispatch({ type: 'dash' });
  step(13);
  const hp = getCombatHealth(near)!.hp;
  assert.ok(p.position.z > 3);
  assert.ok(hp < 1000);
  step(50);
  assert.equal(getCombatHealth(near)!.hp, hp);
  assert.ok(getCombatHealth(far)!.hp < 1000);
});

test('Earth · giáp chặn 15%, chống ngắt, tràn vào HP, liên quyền hồi Giáp và gây Rạn Nứt', () => {
  const { p, f, health, take, tap, step, enemy } = practice('earth');
  const target = enemy(1);
  take(40);
  assert.equal(p.armor, 16);
  assert.equal(health.hp, 175);
  take(20);
  assert.equal(p.armor, 0);
  assert.equal(health.hp, 174);
  assert.equal(p.staggerUntilTick, 0);
  for (let i = 0; i < 3; i++) { tap(); step(28); }
  assert.equal(p.armor, 9);
  assert.equal(f.marks.get(target)?.count, 1);
  const before = getCombatHealth(target)!.hp;
  tap();
  assert.equal(before - getCombatHealth(target)!.hp, 27);
  step(301);
  assert.equal(f.marks.size, 0);
});

test('Earth · tường chặn đạn, húc gây choáng, kích nổ và hồi từ lúc dựng', () => {
  const { p, f, enemy, step, tap, special, sim, hits } = practice('earth');
  const target = enemy(5);
  special(7);
  const shot: ShooterProjectile = { id: 'bullet', kind: 'projectile', position: { x: 0, z: 8 }, radius: 0.13,
    direction: { x: 0, z: -1 }, distanceTravelled: 0, sourceId: 'enemy', facing: Math.PI };
  sim.state.entities.set(shot.id, shot);
  sim.dispatch({ type: 'dash' });
  tap();
  step(20);
  assert.equal(sim.state.entities.has(shot.id), false);
  assert.equal(p.armor, 50);
  assert.equal(target.phase, 'stunned');
  assert.deepEqual(hits, ['ram', 'crash']);
  special(1);
  special(1);
  assert.equal(sim.state.earthWall, undefined);
  assert.equal(hits.at(-1), 'explode');
  assert.equal(f.secondary, 421);
  step(420);
  p.position = { x: 0, z: -4 };
  special(20);
  assert.equal(f.wall?.center.z, p.position.z + 13);
  step(240);
  assert.equal(sim.state.earthWall, undefined);
});

test('Earth · ba chấn động cách nhau 24 bước, cộng 15 sát thương khi tiêu 30 Giáp', () => {
  const { p, enemy, hold, step, hits } = practice('earth');
  const close = enemy(4.2);
  const middle = enemy(6.8, 'middle');
  const far = enemy(9.4, 'far');
  const outside = enemy(9.7, 'outside');
  hold(150);
  assert.equal(p.armor, 20);
  assert.equal(hits.length, 1);
  step(23);
  assert.equal(hits.length, 1);
  step(1);
  assert.equal(hits.length, 3);
  step(24);
  assert.equal(getCombatHealth(close)!.hp, 880);
  assert.equal(getCombatHealth(middle)!.hp, 920);
  assert.equal(getCombatHealth(outside)!.hp, 1000);
  assert.equal(getCombatHealth(far)!.hp, 960);
  hold(20);
  assert.equal(p.armor, 20);
});

test('Earth · Dash-Strike reaches 3.25 m after the dash and still pushes 3 m', () => {
  const { sim, p, tap, step, enemy } = practice('earth');
  p.position = { x: 0, z: -4 };
  sim.dispatch({ type: 'dash' });
  step(14);
  const origin = p.position.z;
  const target = enemy(origin + 3.6);
  const outside = enemy(origin + 3.8, 'outside');
  tap();
  assert.ok(Math.abs(target.position.z - origin - 6.6) < 1e-6);
  assert.equal(getCombatHealth(outside)!.hp, 1000);
});

test('Earth · wall eruption and detonation reach different bands and stop at the arena edge', () => {
  const { f, enemy, special } = practice('earth');
  const close = enemy(8.3);
  const blast = enemy(6.8, 'blast');
  const outside = enemy(6.5, 'outside');
  special(20);
  assert.equal(f.wall?.center.z, 10);
  assert.equal(getCombatHealth(close)!.hp, 980);
  assert.equal(getCombatHealth(blast)!.hp, 1000);
  special(0);
  assert.equal(getCombatHealth(blast)!.hp, 970);
  assert.equal(getCombatHealth(outside)!.hp, 1000);
});

test('Earth · cổng Giáp thay Mana tối đa ba lần mỗi tầng', () => {
  const floor = createFloor(() => 0.999);
  const earth = newHero('earth');
  const choices = Array.from({ length: 5 }, (_, i) => floor.offer(earth, i + 1)).flat();
  assert.equal(choices.filter(key => key === 'armor').length, 3);
  assert.ok(!choices.includes('mana'));
  assert.equal(applyUpgrade(earth, 'armor').armor, 65);
  assert.equal(applyUpgrade(newHero('grass'), 'armor').armor, 0);
});

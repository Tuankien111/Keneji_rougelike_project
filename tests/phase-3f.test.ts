import assert from 'node:assert/strict';
import test from 'node:test';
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
  step();
  assert.equal(f.sap, 1);
  assert.equal(p.energy, 62);
  assert.equal(f.marks.size, 0);
  assert.equal(hits.filter(h => h === 'seed').length, 4);
  for (let i = 0; i < 4; i++) { step(20); tap(); }
  assert.deepEqual(hits.slice(-8), ['reverse', 'reverse', 'thrust', 'thrust', 'spin', 'spin', 'cut', 'cut']);
  assert.equal(f.sap, 5);
  assert.equal(health.hp, 82);
  step(240);
  assert.equal(f.sap, 4);
  step(60);
  assert.equal(f.sap, 3);
});

test('Nature · đâm sau lướt, ba sóng xuyên mục tiêu, hết Nhựa, khóa 6 giây', () => {
  const { sim, p, f, enemy, step, tap, hold, hits } = practice('grass');
  const target = enemy(7);
  enemy(14, 'far');
  enemy(-1, 'behind');
  sim.dispatch({ type: 'dash' });
  tap();
  step(15);
  assert.equal(f.marks.get(target)?.count, 1);
  f.sap = 5;
  f.decay = 999;
  hold(125);
  hold(20);
  step(50);
  assert.equal(f.sap, 0);
  assert.equal(p.energy, 45);
  assert.equal(hits.filter(h => h === 'blossom').length, 6);
  assert.equal(getCombatHealth(target)!.hp, 1000 - 17 * 1.4 - 17 * 5);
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
  p.position = { x: 0, z: -2 };
  special(20);
  assert.equal(f.wall?.center.z, p.position.z + 10);
  step(240);
  assert.equal(sim.state.earthWall, undefined);
});

test('Earth · ba chấn động cách nhau 24 bước, cộng 15 sát thương khi tiêu 30 Giáp', () => {
  const { p, enemy, hold, step, hits } = practice('earth');
  const close = enemy(2);
  const far = enemy(6, 'far');
  hold(150);
  assert.equal(p.armor, 20);
  assert.equal(hits.length, 1);
  step(23);
  assert.equal(hits.length, 1);
  step(1);
  assert.equal(hits.length, 2);
  step(24);
  assert.equal(getCombatHealth(close)!.hp, 880);
  assert.equal(getCombatHealth(far)!.hp, 960);
  hold(20);
  assert.equal(p.armor, 20);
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

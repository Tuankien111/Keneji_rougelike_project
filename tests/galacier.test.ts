import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import type { GameEntity, GroundPoint } from '../src/game/contracts';
import { newHero } from '../src/game/elements';
import { createSimulation } from '../src/game/simulation';
import { casting, castHint, createCaster, dragonSkill } from '../src/modules/casting';
import { createChargerModule } from '../src/modules/charger';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { mountPlayerInput } from '../src/modules/player-input';
import { createSkillPad } from '../src/ui/skill-pad';
import { createSpellView } from '../src/view/spells';

function duel({ mana = 75, energy = mana, enemies = [200] }: { mana?: number; energy?: number; enemies?: number[] } = {}) {
  const hits: { id: string; damage: number }[] = [];
  const spawns = enemies.map((_, i) => ({ id: 'enemy-' + i, position: { x: i * 1.2, z: -5 }, startDelaySeconds: 999 }));
  const sim = createSimulation([createPlayerModule().simulation!, casting, createChargerModule(spawns).simulation!, {
    event(event) { if (event.type === 'hit') hits.push({ id: event.attackId, damage: event.damage }); },
  }], false);
  sim.reset();
  const p = getPlayer(sim.state)!;
  p.position = { x: 0, z: 0 };
  p.caster = createCaster();
  p.hero = { ...newHero('ice'), mana, cr: 0 };
  p.maxEnergy = mana;
  p.energy = energy;
  const targets: GameEntity[] = enemies.map((hp, i) => {
    const target = sim.state.entities.get('enemy-' + i)!;
    const health = getCombatHealth(target) ?? ensureCombatHealth(target, hp);
    health.hp = health.maxHp = hp;
    return target;
  });
  const aim: GroundPoint = { x: 0, z: -5 };
  sim.setAim(aim);
  const step = (n = 1) => { for (let i = 0; i < n; i++) sim.step(); };
  const omega = () => {
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    step(dragonSkill.chargeTicks + 1);
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim });
    step();
  };
  const tap = () => {
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
    step();
  };
  const zone = () => { sim.dispatch({ type: 'zone' }); step(181); };
  return { sim, p, c: p.caster, targets, hits, step, omega, tap, zone };
}

test('Galacier · sát thương cộng từ Mana dừng ở 50 cho Băng vực và rồng băng', () => {
  for (const [mana, bonus] of [[75, 37.5], [100, 50], [110, 50], [350, 50]]) {
    const domain = duel({ mana });
    domain.zone();
    assert.equal(domain.sim.state.frost!.bonus, bonus);
    assert.equal(domain.p.energy, 0);

    const dragons = duel({ mana });
    dragons.omega();
    dragons.tap();
    assert.equal(dragons.c.flights[0].damage, 30 + bonus);
  }
});

test('Galacier · trần Mana áp dụng trước chí mạng', () => {
  const { p, c, omega, tap } = duel({ mana: 350 });
  p.hero = { ...p.hero!, cr: 100, cd: 2 };
  omega();
  tap();
  assert.equal(c.flights[0].damage, 160);
});

test('Galacier · không gọi hoặc phóng rồng trong Băng vực, dùng lại được khi Băng vực tắt', () => {
  const { sim, p, c, step, omega, tap, zone } = duel();
  omega();
  assert.equal(c.dragons?.left, 3);
  tap();
  assert.equal(c.flights.length, 1);
  zone();
  assert.ok(sim.state.frost);
  // Dragons called before the domain cannot be saved for it.
  assert.equal(c.dragons, null);
  const flights = c.serial;
  tap();
  assert.ok(c.pose?.type === 'left' || c.pose?.type === 'right');
  assert.equal(c.serial, flights + 1);

  p.energy = p.maxEnergy;
  c.ultimate = 0;
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: null });
  step(30);
  assert.equal(castHint(p, sim.state), 'Khóa gọi rồng trong Băng vực');
  assert.equal(p.damageTakenMultiplier, 1);
  step(60);
  assert.equal(c.dragons, null);
  assert.equal(p.energy, 75);

  while (sim.state.frost) step();
  omega();
  assert.equal((c as ReturnType<typeof createCaster>).dragons?.left, 3);
  assert.equal(p.energy, 45);
});

test('Galacier · rồng không hồi Mana khi địch còn sống', () => {
  const { p, hits, step, omega, tap } = duel({ enemies: [1000] });
  omega();
  for (let i = 0; i < 3; i++) { tap(); step(30); }
  assert.deepEqual(hits.map(hit => hit.damage), [67.5, 67.5, 67.5]);
  assert.equal(p.energy, 45);
});

test('Galacier · rồng hạ địch hồi nửa sát thương, mỗi con tối đa 15 Mana dù hạ nhiều địch', () => {
  for (const [enemies, gained] of [[[20], 10], [[60], 15], [[60, 60], 15], [[10, 1000], 5]] as const) {
    const { p, hits, step, omega, tap } = duel({ enemies: [...enemies] });
    omega();
    assert.equal(p.energy, 45);
    tap();
    step(40);
    assert.equal(hits.length, enemies.length);
    assert.equal(p.energy, 45 + gained);
  }
  // The limit belongs to one dragon, so the next one can refund again.
  const { p, targets, step, omega, tap } = duel({ enemies: [60, 100] });
  targets[1].position = { x: 0, z: -5 };
  omega();
  tap();
  step(40);
  assert.equal(p.energy, 60);
  tap();
  step(40);
  assert.equal(p.energy, 75);
});

test('Galacier · hiệu ứng rồng hiện khi chờ và khi bay, tự thu sau chiêu', () => {
  const { sim, p, c, step, omega, tap } = duel();
  const view = createSpellView(true);
  const dragons = () => {
    view.update(p, sim.state);
    let count = 0;
    view.root.traverse(node => { if (node.name === 'Ice dragon' && node.visible) count++; });
    return count;
  };
  assert.equal(dragons(), 0);
  omega();
  step(20);
  assert.equal(dragons(), 3);
  tap();
  assert.equal(dragons(), 3);
  view.root.traverse(node => {
    if (node.name !== 'Ice dragon') return;
    const body = node.children[0] as unknown as { geometry: { getAttribute(name: string): { array: ArrayLike<number> } } };
    assert.ok(Array.from(body.geometry.getAttribute('position').array).every(Number.isFinite));
  });
  step(20); tap(); step(20); tap(); step(80);
  assert.equal(c.flights.length, 0);
  assert.equal(dragons(), 0);
  view.dispose();
});

test('Galacier · phím F gửi lệnh Ulti, gợi ý nhắc F và nút cảm ứng hiện', t => {
  const { sim, p } = duel();
  assert.match(castHint(p, sim.state), /F sẵn sàng/);

  const attributes: Record<string, boolean | undefined> = {};
  const node = { dataset: {}, style: { setProperty() {} }, querySelector: () => ({}), setAttribute() {} };
  createSkillPad({ querySelector: () => node, toggleAttribute: (name: string, on?: boolean) => { attributes[name] = on; } } as never)
    .update(p, sim.state);
  assert.equal(attributes['data-zone'], true);

  const listeners: Record<string, (event: unknown) => void> = {};
  const scope = globalThis as unknown as Record<string, unknown>;
  const saved = { window: scope.window, select: scope.HTMLSelectElement };
  t.after(() => { scope.window = saved.window; scope.HTMLSelectElement = saved.select; });
  scope.window = { addEventListener: (name: string, run: (event: unknown) => void) => { listeners[name] = run; } };
  scope.HTMLSelectElement = class {};
  const sent: string[] = [];
  mountPlayerInput({
    canvas: { addEventListener() {} }, dispatch: (command: { type: string }) => sent.push(command.type),
    isPaused: () => false, canPressPrimary: () => true, getAim: () => null, screenToWorldDirection: () => ({ x: 0, z: 0 }),
    touch: { aim: () => null, pad: { querySelector: () => node, querySelectorAll: () => [] } },
  } as never);
  listeners.keydown({ code: 'KeyF' });
  assert.deepEqual(sent, ['zone']);
  listeners.keydown({ code: 'KeyW' });
  assert.deepEqual(sent, ['zone', 'move']);
});

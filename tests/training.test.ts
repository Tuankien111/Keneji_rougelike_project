import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { createPlayerView } from '../src/view/player';
import { getCombatHealth } from '../src/game/combat';
import type { Form } from '../src/game/elements';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createSparring } from '../src/modules/sparring';
import { createTraining } from '../src/modules/run-combat';
import { readyFeathers } from '../src/modules/wind';

function practice(form: Form) {
  const run = createRun('3a');
  run.transform(form);
  run.begin();
  const hits: string[] = [];
  const room = createSparring();
  const modules = createTraining(run.status, room).flatMap(m => m.simulation ?? []);
  const sim = createSimulation([...modules, {
    event(event) {
      if (event.type === 'hit' && event.targetId === 'practice-target-1') hits.push(event.attackId.split(':')[0]);
    },
  }], false);
  sim.reset();
  room.clear();
  room.add('target', 3);
  const p = getPlayer(sim.state)!;
  const target = sim.state.entities.get('practice-target-1')!;
  const aim = { x: 0, z: -6 };
  target.position = { x: 0, z: -1.5 };
  sim.setAim(aim);
  function step(n = 1) {
    for (let i = 0; i < n; i++) sim.step();
  }
  function primary(duration = 0) {
    sim.dispatch({ type: 'primary', phase: 'pressed', aim });
    step(duration);
    sim.dispatch({ type: 'primary', phase: 'released', gesture: duration ? 'hold' : 'tap', aim });
    step(2);
  }
  function special(point = aim) {
    sim.dispatch({ type: 'secondary', aim: point });
    step(2);
  }
  return { sim, p, target, hits, step, primary, special };
}

test('Phòng tập · Dash tiếp ngay sau hoạt ảnh, không ngắt cú đang lướt', () => {
  const { sim, p, step } = practice('storm');
  const dash = () => { sim.dispatch({ type: 'dash' }); step(); };
  dash();
  const first = p.dash.lastStartTick;
  dash();
  assert.equal(p.dash.lastStartTick, first);
  step(10);
  dash();
  assert.equal(p.dash.lastStartTick, first + 12);
  assert.deepEqual(p.dash.readyTicks, [0, 0]);
});

test('Thunder · mỗi mục tiêu mất máu bởi Strike hồi 3 Mana mỗi nhát, không vượt trần', () => {
  const { sim, p, target, primary, step } = practice('storm');
  p.training = false;
  p.energy = 5;
  const second = sim.state.entities.get('practice-target-2')!;
  second.position = { x: .22, z: -1.25 };
  for (const expected of [11, 17, 23]) {
    primary();
    step(24);
    assert.equal(p.energy, expected);
  }
  p.energy = p.maxEnergy - 2;
  primary();
  step(24);
  assert.equal(p.energy, p.maxEnergy);
  target.position = second.position = { x: 8, z: 8 };
  p.energy = 7;
  primary();
  step(24);
  assert.equal(p.energy, 7);
});

test('Thunder · không hồi Mana từ Dash-Strike, ném và thu búa', () => {
  const { sim, p, target, hits, primary, special, step } = practice('storm');
  p.training = false;
  p.energy = 5;
  target.position = { x: 0, z: -4.5 };
  sim.dispatch({ type: 'dash' });
  step(13);
  primary();
  step(30);
  assert.equal(p.energy, 5);
  assert.ok(hits.length > 0);
  special({ x: 0, z: -9 });
  step(29);
  special();
  step(32);
  assert.equal(p.energy, 5);
  assert.ok(hits.length >= 3);
});

test('Phòng tập · Thunder ném lại ngay khi thu búa, lao không hao Mana', () => {
  const { p, step, primary, special } = practice('storm');
  special();
  step(30);
  assert.equal(p.hammerState, 'grounded');
  special();
  step(26);
  assert.equal(p.hammerState, 'held');
  special();
  assert.equal(p.hammerState, 'outbound');
  step(30);
  special();
  step(26);
  primary(20);
  assert.ok(p.specialFlight);
  assert.equal(p.energy, 75);
});

test('Phòng tập · Pyro giữ đủ hai đợt mỗi lần gọi mưa, có thể phát sóng liên tiếp', () => {
  const { p, target, hits, special, primary, step } = practice('fire');
  special(target.position);
  special(target.position);
  assert.equal(p.energy, 75);
  step(76);
  assert.equal(hits.filter(hit => hit === 'rain').length, 4);
  primary(18);
  primary(18);
  assert.equal(p.energy, 75);
  assert.equal(p.caster!.waves.length, 2);
});

test('Phòng tập · Galacier vẫn vận đủ 3 giây, tính thưởng Mana trước khi nạp lại', () => {
  const { p, sim, step, special } = practice('ice');
  sim.dispatch({ type: 'zone' });
  step(165);
  assert.ok(!sim.state.frost);
  step(17);
  const frost = () => sim.state.frost!;
  assert.equal(frost().bonus, 37.5);
  assert.equal(p.energy, 75);
  const start = frost().start;
  special();
  special();
  assert.deepEqual(p.caster!.ridges.map(r => r.scale), [1.5, 1.5]);
  sim.dispatch({ type: 'zone' });
  step(182);
  assert.ok(frost().start > start);
  step(600);
  assert.ok(!sim.state.frost);
});

test('Nature · roi nối cổ tay với bia suốt cú kéo, dây quấn giữ tới hết choáng', () => {
  const { p, sim, step, special, target } = practice('grass');
  const view = createPlayerView(p);
  p.position = { x: -2, z: 1 };
  target.position = { x: 5, z: -2 };
  special(target.position);
  const render = (ticks: number) => {
    step(ticks);
    view.root.position.set(p.position.x, 0, p.position.z);
    view.root.rotation.y = p.facing;
    view.update!(p, sim.state);
  };
  render(6);
  const whip = view.root.getObjectByName('Sylvaris')!;
  const tether = view.root.getObjectByName('Sylvaris tether')!;
  const bind = view.root.getObjectByName('Sylvaris bind')!;
  for (const ticks of [0, 10, 8]) {
    render(ticks);
    assert.ok(tether.visible && bind.visible);
    assert.ok(tether.getWorldPosition(new Vector3()).distanceTo(whip.getWorldPosition(new Vector3())) < 1e-6);
    const tip = tether.localToWorld(new Vector3(1, 0, 0));
    assert.ok(Math.hypot(tip.x - target.position.x, tip.z - target.position.z) < 1e-6);
    assert.equal(bind.position.x, target.position.x);
    assert.equal(bind.position.z, target.position.z);
  }
  render(14);
  assert.ok(!tether.visible && bind.visible);
  render(60);
  assert.ok(!bind.visible);
  view.dispose?.();
});

test('Phòng tập · Nature trói liên tiếp, hồi đầy Mana, giữ nhịp liên trảm', () => {
  const { p, target, hits, primary, special, step } = practice('grass');
  special(target.position);
  special(target.position);
  assert.equal(hits.filter(hit => hit === 'roots').length, 2);
  assert.equal(p.energy, 75);
  primary();
  primary();
  assert.equal(p.fighter!.sap, 1);
  primary(30);
  assert.ok(p.fighter!.storm);
  step(180);
  primary(30);
  assert.ok(p.fighter!.storm);
  assert.equal(p.fighter!.ultimate, 0);
  assert.equal(p.energy, 75);
});

test('Pyro · Dash-Strike trúng địch gần trước, chỉ nổ lên địch khác và không kích hoạt đốt, chí mạng hoặc Mana', () => {
  const { p, sim, step, primary, target, hits } = practice('fire');
  p.hero = { ...p.hero!, cr: 100, cd: 4 };
  p.energy = 0;
  p.position = { x: 0, z: 5 };
  const first = sim.state.entities.get('practice-target-2')!;
  const outside = sim.state.entities.get('practice-target-3')!;
  // Both candidates enter the same sweep. The more distant target is registered first.
  first.position = { x: 0, z: -1.5 };
  target.position = { x: 0, z: -1.69 };
  outside.position = { x: 3, z: -1.5 };
  sim.dispatch({ type: 'dash' });
  step(13);
  const origin = p.position.z;
  primary();
  const c = p.caster!;
  assert.equal(c.sparks[0].type, 'arrow');
  assert.ok(Math.abs(origin - c.sparks[0].position.z - 2) < 1e-6);
  step(5);
  assert.equal(getCombatHealth(first)!.hp, 77.5);
  assert.equal(getCombatHealth(target)!.hp, 91);
  assert.equal(getCombatHealth(outside)!.hp, 100);
  assert.equal(c.zones[0].radius, 2);
  assert.deepEqual(c.hits.map(hit => [hit.center.z, hit.strong]), [[-1.5, true], [-1.69, false]]);
  assert.equal(c.burns.size, 0);
  assert.equal(p.energy, 0);
  assert.deepEqual(hits, ['arrow']);
  c.next = 0;
  primary();
  assert.equal(c.sparks[0].type, 'bolt');
});

test('Phòng tập · Earth tiêu Giáp, hồi khi đánh trúng và giữ đủ các đợt địa chấn', () => {
  const { p, target, step, primary, special } = practice('earth');
  primary(12);
  assert.equal(p.armor, 20);
  assert.equal(p.fighter!.ultimate, 0);
  primary(18);
  assert.equal(p.armor, 20);
  step(180);
  assert.equal(getCombatHealth(target)?.hp, 100);
  primary();
  assert.equal(p.armor, 23);
  special();
  assert.ok(p.fighter!.rush);
  assert.equal(p.fighter!.secondary, 0);
  step(22);
  assert.equal(p.fighter!.rush, null);
  special({ x: 0, z: 5 });
  assert.ok(p.fighter!.rush);
});

test('Aero · lốc sau Dash cuốn từng bia một lần, không gây sát thương hoặc tốn lông', () => {
  const { sim, p, target, step, hits, primary } = practice('wind');
  p.position = { x: 0, z: 5 };
  target.position = { x: 0, z: -1 };
  const second = sim.state.entities.get('practice-target-2')!;
  second.position = { x: 0.8, z: -5 };
  const outside = sim.state.entities.get('practice-target-3')!;
  outside.position = { x: 3, z: -3 };
  sim.dispatch({ type: 'dash' });
  primary();
  step(24);
  assert.ok(target.launch);
  assert.ok(target.position.z < -1);
  assert.equal(p.wing!.tornadoes.length, 1);
  assert.equal(readyFeathers(p.wing!), 8);
  step(28);
  assert.ok(second.launch);
  assert.equal(outside.launch, undefined);
  assert.equal(getCombatHealth(target)!.hp, 100);
  assert.equal(getCombatHealth(second)!.hp, 100);
  assert.deepEqual(hits, ['tornado']);
  assert.ok(Math.abs(p.wing!.tornadoes[0].position.z - (p.position.z - 10)) < 0.001);
  step(22);
  assert.equal(p.wing!.tornadoes.length, 0);
});

test('Aero · dùng một lần sau Dash cả khi hết lông và hủy thao tác đang đệm khi tạm dừng', () => {
  const { sim, p, step, primary } = practice('wind');
  primary(120);
  assert.equal(readyFeathers(p.wing!), 0);
  sim.dispatch({ type: 'dash' });
  primary();
  sim.setPaused(true);
  sim.setPaused(false);
  step(12);
  assert.equal(p.wing!.tornadoes.length, 0);
  primary();
  primary();
  assert.equal(p.wing!.tornadoes.length, 1);
  assert.equal(readyFeathers(p.wing!), 0);
});

test('Phòng tập · Aero vẫn phải thu lông thủ công', () => {
  const { p, step, primary, special } = practice('wind');
  primary(120);
  step(100);
  assert.equal(readyFeathers(p.wing!), 0);
  special();
  step(60);
  assert.equal(readyFeathers(p.wing!), 8);
});

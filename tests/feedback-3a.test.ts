import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, InstancedBufferGeometry, Mesh } from 'three';
import { createSpellView } from '../src/view/spells';
import { fireEffects } from '../src/view/fire';
import { districtConfig } from '../src/game/config';
import { bossMaxHp, getBoss } from '../src/game/boss';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import type { Attack, GameEntity } from '../src/game/contracts';
import { newHero } from '../src/game/elements';
import type { ObstacleEntity } from '../src/game/obstacles';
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
  const zone = () => sim.dispatch({ type: 'zone' });
  return { p, c: p.caster, target, sim, step, press, tap, secondary, zone, attacks };
}

test('Galacier · ấn hoàn tất sau 3 giây, vòng nổ thuần hình ảnh và hơi lạnh chỉ trong Băng vực', () => {
  const { p, sim, target, step, zone, tap, attacks } = practice('ice');
  const view = createSpellView(true);
  const visible = (name: string) => !!view.root.getObjectByName(name)?.visible;
  const render = () => view.update(p, sim.state);
  tap();
  step(5);
  render();
  assert.ok(visible('Hook splinter'));
  assert.ok(!visible('Frozen breath'));
  step(30);
  const hp = getCombatHealth(target)!.hp;
  attacks.length = 0;
  zone();
  step(180);
  render();
  assert.ok(visible('Galacier seal'));
  assert.ok(!visible('Frost awakening'));
  step();
  render();
  assert.ok(!visible('Galacier seal'));
  assert.ok(visible('Frost awakening'));
  step(40);
  render();
  assert.ok(!visible('Frost awakening'));
  assert.equal(attacks.length, 0);
  assert.equal(getCombatHealth(target)!.hp, hp);
  tap();
  step(5);
  render();
  assert.ok(visible('Frozen breath'));
  step(20);
  render();
  assert.ok(!visible('Frozen breath'));
  view.dispose();
});

test('Galacier · trụ Dash-Strike và dãy Special là hai hiệu ứng riêng, tự thu khi hết chiêu', () => {
  const { p, sim, step, tap, secondary } = practice('ice');
  const view = createSpellView(true);
  const sample = (name: string) => {
    view.update(p, sim.state);
    return view.root.getObjectByName(name);
  };
  sim.dispatch({ type: 'dash' });
  step(15);
  tap();
  step(6);
  assert.ok(sample('Dash spire')?.visible);
  step(32);
  assert.ok(!sample('Dash spire')?.visible);
  secondary({ x: 9, z: 0 });
  step(6);
  const ridge = sample('Ice ridge')!;
  assert.ok(ridge.visible);
  assert.equal(ridge.scale.x, 1);
  step(60);
  assert.ok(!sample('Ice ridge')?.visible);
  view.dispose();
});

test('Băng · móc luân phiên, khóa tầm 13 m, hồi chiêu và đập đất sau Dash', () => {
  const { p, c, target, sim, step, tap, secondary, attacks } = practice('ice');
  tap();
  assert.equal(c.pose?.type, 'left');
  assert.equal(c.zones.length, 0);
  step(30);
  assert.equal(getCombatHealth(target)?.hp, 170);
  assert.ok(attacks.every(a => a.area.shape === 'capsule'));
  tap();
  assert.equal(c.pose?.type, 'right');
  step(10);
  assert.equal(getCombatHealth(target)?.hp, 140);
  p.position = { x: -10, z: 0 };
  secondary({ x: 12, z: 0 });
  assert.equal(c.ridge?.to.x, 3);
  const ridge = c.ridge;
  assert.equal(c.secondary, sim.state.tick + 180);
  secondary();
  assert.equal(c.ridge, ridge);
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

test('Băng · dãy mọc đến điểm ngắm, hất mỗi mục tiêu trên đường một lần', () => {
  const spawns = [[0,-2], [0,-5], [0,-8], [3,-2]].map(([x,z],i) =>
    ({ id: 'target-' + i, position: { x,z }, startDelaySeconds: 10 }));
  const hits: string[] = [];
  const sim = createSimulation([createPlayerModule().simulation!, casting, createChargerModule(spawns).simulation!,
    { event(e) { if (e.type === 'hit') hits.push(e.targetId); } }], false);
  sim.reset();
  const player = getPlayer(sim.state)!;
  player.caster = createCaster();
  player.hero = newHero('ice');
  const aim = { x: 0, z: -5 };
  sim.dispatch({ type: 'secondary', aim });
  sim.step();
  assert.deepEqual(player.caster.ridge?.to, aim);
  sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
  for (let i=0; i<12; i++) sim.step();
  assert.deepEqual(hits, ['target-0', 'target-1']);
  assert.equal(sim.state.entities.get('target-0')?.launch?.duration, 0.55);
  assert.ok(sim.state.entities.get('target-0')!.launch!.start < sim.state.entities.get('target-1')!.launch!.start);
  for (let i=0; i<40; i++) sim.step();
  assert.equal(player.caster.ridge, null);
});

test('Băng · dãy cuồng nộ mở rộng vùng trúng và tính toàn bộ 30 + 50 DMG đúng một lần', () => {
  for (const fury of [false, true]) {
    const { sim, target, zone, step, secondary, c, attacks } = practice('ice');
    target.position = { x: target.radius + 1.02, z: -5 };
    if (fury) {
      zone();
      step(181);
    }
    secondary({ x: 0, z: -9 });
    assert.equal(c.ridge?.scale, fury ? 1.5 : 1);
    assert.equal(c.secondary, sim.state.tick + 180);
    step(18);
    assert.ok(attacks.length > 2);
    for (const attack of attacks) {
      assert.equal(attack.damage, fury ? 80 : 13.5);
      assert.equal(attack.area.radius, fury ? 1.23 : 0.82);
    }
    assert.equal(getCombatHealth(target)!.hp, fury ? 120 : 200);
    assert.equal(target.launch?.duration, fury ? 0.55 : undefined);
  }
});

test('Băng · khóa kích thước và sát thương lúc bấm, kể cả bước cuối của Băng vực', () => {
  for (const lastTick of [true, false]) {
    const { sim, c, step, secondary, attacks } = practice('ice');
    sim.state.frost = { start: -598, end: lastTick ? 2 : 1, bonus: 37.5, slow: 0.9 };
    secondary({ x: 30, z: 0 });
    assert.equal(c.ridge?.to.x, 13);
    step(20);
    assert.equal(sim.state.frost, undefined);
    assert.equal(c.ridge?.scale, lastTick ? 1.5 : 1);
    assert.equal(attacks.length, 16);
    assert.ok(attacks.every(a => a.damage === (lastTick ? 67.5 : 13.5)));
    step(160);
    secondary({ x: 30, z: 0 });
    assert.equal(c.ridge?.scale, 1);
    assert.equal(c.ridge?.damage, 13.5);
  }
});

test('Băng · nhấn F vận 3 giây, giảm sát thương, tiêu 100 Mana, đòn 30 thành 80, vùng tồn tại 10 giây', () => {
  const { p, c, target, sim, step, zone, tap, attacks } = practice('ice');
  sim.state.entities.delete(target.id);
  zone();
  step(180);
  assert.equal(p.damageTakenMultiplier, 0.5);
  assert.equal(p.energy, 100);
  step();
  assert.equal(p.energy, 0);
  assert.equal(p.damageTakenMultiplier, 1);
  assert.equal(sim.state.frost?.slow, 0.3);
  tap();
  assert.equal(c.next - sim.state.tick, 11);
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
  assert.equal(p.energy, 28);
  assert.equal(c.burns.get(target)!.next, next);
  assert.equal(c.burns.size, 1);
  step(30);
  const burns = attacks.filter(a => a.id.startsWith('burn:'));
  assert.equal(burns.length, 1);
  assert.equal(burns[0].damage, 19.5);
  assert.equal(p.energy, 31);
});

test('Pyro · điểm nổ của mũi tên thường đứng yên sau va chạm và tự tắt, không gây thêm đòn', () => {
  const { c, target, step, tap, attacks } = practice('fire');
  tap();
  step(7);
  assert.equal(c.sparks.length, 0);
  assert.equal(c.zones.length, 1);
  const impact = c.zones[0];
  const center = { ...impact.center };
  assert.equal(impact.type, 'bolt');
  assert.ok(!impact.blocked);
  assert.deepEqual(c.hits.map(hit => hit.strong), [false]);
  assert.ok(center.z < 0 && center.z > target.position.z);
  target.position = { x: 6, z: 0 };
  step(12);
  assert.deepEqual(c.zones[0].center, center);
  step(9);
  assert.equal(c.zones.length, 0);
  assert.equal(c.hits.length, 0);
  assert.equal(attacks.length, 1);
});

test('Pyro · ngoài Phòng tập, mũi tên chỉ gây sát thương tức thì và giữ nguyên Mana', () => {
  const { p, sim, step, target, tap, c, attacks } = practice('fire');
  p.position = { x: 0, z: 5 };
  p.energy = 17;
  sim.dispatch({ type: 'dash' });
  step(13);
  tap();
  step(185);
  assert.equal(getCombatHealth(target)!.hp, 177.5);
  assert.equal(p.energy, 17);
  assert.equal(c.burns.size, 0);
  assert.equal(attacks.length, 1);
});

test('Pyro · tên sau Dash bị chặn ở tường, hết thời gian nối chiêu sẽ bắn mũi tên thường', () => {
  const { p, sim, step, target, tap, c, attacks } = practice('fire');
  p.position = { x: 0, z: 6 };
  const wall: ObstacleEntity = { kind: 'obstacle', id: 'wall', position: { x: 0, z: 0 }, facing: 0, radius: .5, breakable: false };
  sim.state.entities.set(wall.id, wall);
  sim.dispatch({ type: 'dash' });
  step(13);
  tap();
  assert.equal(c.sparks[0].type, 'arrow');
  step(5);
  assert.equal(c.sparks.length, 0);
  assert.equal(attacks.length, 0);
  assert.equal(c.burns.size, 0);
  assert.equal(getCombatHealth(target)!.hp, 200);
  step(30);
  p.position = { x: 0, z: 5 };
  sim.dispatch({ type: 'dash' });
  step(30);
  tap();
  assert.equal(c.sparks[0].type, 'bolt');
});

test('Pyro · va tường chỉ tạo đốm lửa, không đốt hoặc hồi Mana', () => {
  const { p, sim, c, target, step, tap, attacks } = practice('fire');
  target.position = { x: 0, z: -6 };
  const wall: ObstacleEntity = { kind: 'obstacle', id: 'wall', position: { x: 0, z: -2 }, facing: 0, radius: .5, breakable: false };
  sim.state.entities.set(wall.id, wall);
  p.energy = 15;
  tap();
  step(15);
  assert.equal(c.zones.length, 1);
  assert.ok(Math.abs(c.zones[0].center.z + 1.38) < 0.001);
  assert.ok('blocked' in c.zones[0] && c.zones[0].blocked);
  assert.equal(c.hits.length, 0);
  assert.equal(c.sparks.length, 0);
  assert.equal(attacks.length, 0);
  assert.equal(p.energy, 15);
  assert.equal(c.burns.size, 0);
});

test('Pyro · một vòng tăng kích thước, vùng đốt giữ nguyên và chuyển thành sóng khi thả', () => {
  const { sim, p, c, step, press, target } = practice('fire');
  const ground = new Group();
  const view = fireEffects(ground);
  const [floor, air] = ground.children;
  assert.ok(floor instanceof Mesh && floor.geometry instanceof InstancedBufferGeometry);
  const params = floor.geometry.getAttribute('params');
  const sample = (ticks: number) => {
    step(ticks);
    view.update(p, sim.state);
    assert.equal(floor.geometry.instanceCount, 1);
    return params.getX(0);
  };
  target.position = { x: 0, z: -6 };
  press();
  const early = sample(15);
  assert.ok(!air.visible);
  target.position = { x: 0, z: -2.9 };
  sample(1);
  assert.ok(c.burns.has(target));
  const middle = sample(104);
  const late = sample(115);
  assert.ok(early < middle && middle < late && late <= 2.95);
  assert.equal(params.getY(0), 0);
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim: null });
  assert.ok(sample(1) > late);
  assert.equal(params.getY(0), 1);
  step(60);
  view.update(p, sim.state);
  assert.ok(!floor.visible);
  view.dispose();
});

test('Pyro · nhiều đợt mưa dùng lại hai lớp hiệu ứng và tự ẩn khi tắt', () => {
  const { sim, p, step, secondary } = practice('fire');
  p.training = true;
  const ground = new Group();
  const view = fireEffects(ground);
  secondary({ x: 6, z: 0 });
  secondary({ x: -6, z: 0 });
  view.update(p, sim.state);
  assert.equal(ground.children.length, 2);
  const meshes = [...ground.children];
  for (const mesh of meshes) {
    assert.ok(mesh instanceof Mesh && mesh.geometry instanceof InstancedBufferGeometry);
    assert.ok(mesh.geometry.instanceCount >= 2);
    assert.ok(mesh.geometry.getAttribute('anchor').array.every(Number.isFinite));
  }
  step(24);
  view.update(p, sim.state);
  assert.deepEqual(ground.children, meshes);
  step(80);
  view.update(p, sim.state);
  assert.ok(meshes.every(m => !m.visible));
  view.dispose();
  assert.equal(ground.children.length, 0);
});

test('Băng · cú móc quét trúng mục tiêu ở 2,9 m', () => {
  const { target, step, tap } = practice('ice');
  target.position = { x: 0, z: -2.9 };
  tap();
  step(15);
  assert.equal(getCombatHealth(target)!.hp, 170);
});

test('Lửa · mưa tên khóa tâm, hai lần trúng cách nhau 48 bước, không thể gọi liên tục', () => {
  const { p, sim, step, secondary, attacks } = practice('fire');
  const center = { x: 0, z: -1.5 };
  secondary(center);
  p.position = { x: -7, z: 0 };
  sim.setAim({ x: 10, z: -5 });
  secondary({ x: 10, z: -5 });
  const arrows = () => attacks.filter(a => a.id.startsWith('rain:'));
  step(23);
  assert.equal(arrows().length, 0);
  step();
  assert.equal(arrows().length, 1);
  step(47);
  assert.equal(arrows().length, 1);
  step();
  assert.equal(arrows().length, 2);
  assert.equal(p.energy, 91);
  assert.ok(arrows().every(a => a.area.shape === 'circle' && a.area.center.z === center.z && a.area.center.x === center.x));
  step(60);
  assert.equal(arrows().length, 2);
});

test('Lửa · vòng đốt theo người, trả 30 Mana một lần, tự quét sau 4 giây, hồi 7 giây', () => {
  const { p, c, target, sim, step, press, attacks } = practice('fire');
  p.position = { x: -8, z: 0 };
  press();
  step(30);
  assert.equal(c.ring, true);
  assert.equal(p.energy, 70);
  assert.equal(c.burns.size, 0);
  p.position = { x: 0, z: 0 };
  step(210);
  assert.equal(p.energy, 70);
  assert.equal(c.burns.size, 1);
  assert.ok(getCombatHealth(target)!.hp < 200);
  assert.equal(c.wave, null);
  step();
  assert.equal(c.ring, false);
  assert.equal(c.ultimate, sim.state.tick + 420);
  step();
  assert.equal(c.burns.get(target)?.strongUntil, sim.state.tick + 120);
  press();
  step(80);
  assert.equal(c.ring, false);
  assert.equal(attacks.filter(a => a.id.startsWith('wave:')).length, 1);
});

test('Pyro · sóng Omega chỉ đốt mạnh 4 nhịp trong hai giây, không còn đốt ở giây thứ ba', () => {
  const { c, target, sim, step, press, attacks } = practice('fire');
  target.position = { x: 0, z: -8 };
  press();
  step(18);
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim: null });
  step(34);
  const burn = c.burns.get(target)!;
  assert.equal(burn.end, burn.strongUntil);
  assert.equal(burn.end - burn.next, 90);
  step(180);
  const ticks = attacks.filter(a => a.id.startsWith('burn:'));
  assert.equal(ticks.length, 4);
  assert.ok(ticks.every(a => Math.abs(a.damage - 34.125) < 1e-6));
  assert.equal(c.burns.size, 0);
});

test('Lửa · thả sớm phát sóng từ vị trí thả tới góc đối diện, chỉ trúng một lần', () => {
  const { p, c, target, sim, step, press, attacks } = practice('fire');
  sim.state.bounds = districtConfig;
  target.position = { x: 16, z: 12 };
  press();
  step(30);
  p.position = { x: -16, z: -12 };
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim: null });
  step();
  assert.deepEqual(c.wave?.center, p.position);
  assert.equal(c.ultimate, sim.state.tick + 420);
  step(65);
  assert.equal(getCombatHealth(target)!.hp, 200);
  step(45);
  assert.equal(attacks.filter(a => a.id.startsWith('wave:')).length, 1);
  assert.equal(c.wave, null);
  assert.equal(p.energy, 73);
});

test('Lửa · Dash trước khi thả hoặc đúng lúc tự quét sẽ hủy vòng, thả trước Dash vẫn quét', () => {
  for (const order of ['auto', 'dash-first', 'release-first']) {
    const { p, c, sim, step, press } = practice('fire');
    press();
    step(order === 'auto' ? 240 : 30);
    assert.ok(c.ring);
    const release = () => sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim: null });
    if (order === 'release-first') release();
    sim.dispatch({ type: 'dash' });
    if (order === 'dash-first') release();
    step();
    assert.equal(c.ring, false);
    assert.equal(p.damageTakenMultiplier, 0);
    assert.equal(c.ultimate, sim.state.tick + 420);
    assert.equal(!!c.wave, order === 'release-first');
  }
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

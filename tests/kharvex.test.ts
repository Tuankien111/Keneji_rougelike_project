import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import { upgrades, type Playable } from '../src/game/elements';
import { getKharvex, kharvexHp } from '../src/game/kharvex';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createRunCombat } from '../src/modules/run-combat';

function duel(form: Playable = 'storm', withRewards = false) {
  let seed = 31;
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

for (const form of ['wind', 'ice', 'storm', 'grass', 'earth', 'fire'] as const) {
  test('4C · ' + form + ' hạ Kharvex sau 13 lượt thưởng không Rare', t => {
    const { run, combat, sim, boss, player, hp, state, random } = duel(form, true);
    t.mock.method(Math, 'random', random);
    const ranged = form === 'wind' || form === 'fire';
    for (let tick = 0; tick < 60 * 180 && combat.result() === 'fighting'; tick++) {
      if (tick % 5 === 0) {
        const aim = boss.position;
        const dx = aim.x - player.position.x, dz = aim.z - player.position.z;
        const distance = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx) + (distance < (ranged ? 5 : 1.45) ? 1.61 : .31);
        sim.dispatch({ type: 'move', direction: { x: Math.cos(angle), z: Math.sin(angle) } });
        sim.setAim(aim);
        if (form === 'wind' && tick % 95 === 0) sim.dispatch({ type: 'secondary', aim });
        if (ranged || distance < 3.2) {
          sim.dispatch({ type: 'primary', phase: 'pressed', aim });
          sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
        }
      }
      sim.step();
    }
    t.diagnostic(form + ' ' + (state.tick / 60).toFixed(1) + ' s · ' + hp.hp + '/' + hp.maxHp + ' HP · boss ' + getCombatHealth(boss)?.hp);
    assert.equal(combat.result(), 'cleared');
    assert.ok(run.finish('cleared', hp.hp, combat.stats()));
    assert.equal(run.status().phase, 'victory');
    assert.equal(run.status().offers, undefined);
  });
}

test('4C · cả chuỗi dài đúng 68 HP, không khóa di chuyển sau đòn nhẹ, càng kẹt đủ 216 tick', () => {
  const { boss, enemy, player, hp, step, state } = duel('wind');
  enemy.hp *= .35;
  step(1);
  const sequence = [
    ['pounce', 54, 8], ['first', 36, 8], ['second', 33, 8], ['side', 21, 0],
    ['hook', 36, 8], ['first', 36, 8], ['second', 33, 8], ['chop', 51, 20],
  ] as const;
  for (const [stage, ticks, damage] of sequence) {
    const before = hp.hp;
    assert.equal(boss.stage, stage);
    step(ticks - 1);
    assert.equal(hp.hp, before);
    assert.ok(player.staggerUntilTick <= state.tick);
    step(1);
    assert.equal(hp.hp, before - damage);
  }
  assert.equal(hp.hp, 7);
  assert.ok(player.staggerUntilTick > state.tick);
  step(215);
  assert.equal(boss.stage, 'stuck');
  step(1);
  assert.equal(boss.stage, 'hunt');
});

test('4C · hai chuỗi ngắn rồi Bổ dọc, đổi pha khi chọn chuỗi tiếp theo', () => {
  const { boss, enemy, step } = duel('ice');
  boss.position = { x: 0, z: -1.6 };
  for (let i = 0; i < 2; i++) {
    step(1 + 36 + 33);
    assert.equal(boss.stage, 'recover');
    step(84);
  }
  step(1);
  enemy.hp *= .70;
  step(36 + 33);
  assert.equal(boss.stage, 'chop');
  assert.equal(boss.phase, 1);
  step(51 + 216 + 1);
  assert.equal(boss.phase, 2);
  enemy.hp *= .5;
  step(36 + 33);
  assert.equal(boss.stage, 'side');
  assert.equal(boss.phase, 2);
});

test('4C · Earth có thể tránh cú vồ sau 250 ms, đường bay không gây sát thương', () => {
  for (const lane of [true, false]) {
    const { step, boss, sim, hp, player } = duel('earth');
    step(16);
    const landed = boss.end;
    if (lane) player.position = { x: 0, z: -4 };
    else sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
    step(39);
    assert.deepEqual(boss.position, landed);
    if (!lane) assert.ok(player.position.x > 2.27);
    assert.equal(hp.hp, hp.maxHp);
    assert.equal(player.armor, 50);
  }
});

test('4C · Song liềm giữ trục thân, lách qua càng gập tránh cả hai nhát', () => {
  const { boss, step, sim, hp } = duel();
  boss.position = { x: 0, z: -1.4 };
  step(1);
  const axis = boss.facing;
  const side = boss.side;
  sim.dispatch({ type: 'move', direction: { x: -side, z: -1 } });
  step(36);
  assert.equal(boss.side, -side);
  assert.equal(boss.facing, axis);
  step(33);
  assert.equal(hp.hp, hp.maxHp);
  assert.equal(boss.stage, 'recover');
});

for (const position of [{ x: 0, z: 0 }, { x: 16.55, z: 0 }, { x: 16.55, z: 12.55 }]) {
  for (const ready of [1, 2]) {
    test('4C · thoát ở (' + position.x + ', ' + position.z + ') với ' + ready + ' Dash sẵn sàng', () => {
      for (const fraction of [1, .7, .35]) {
        const { boss, player, enemy, hp, step, sim } = duel('wind');
        enemy.hp *= fraction;
        player.position = position;
        boss.position = { x: Math.min(15.92, position.x), z: position.z - 2 };
        if (ready === 1) player.dash.readyTicks[1] = 85;
        step(1);
        const delay = boss.stage === 'pounce' ? 54 : 36;
        step(delay);
        assert.equal(hp.hp, 67);
        sim.dispatch({ type: 'move', direction: { x: -1, z: 0 } });
        sim.dispatch({ type: 'dash' });
        step(12);
        assert.ok(player.position.x < position.x - 3.5);
        step(48);
        assert.equal(hp.hp, 67);
        assert.equal(boss.stage, 'recover');
      }
    });
  }
}

test('4C · bỏ bước đảo bị chắn, bổ theo trục cũ dù Keneji đã thoát', () => {
  for (const wall of [false, true]) {
    const { boss, player, enemy, state, step, hp, sim } = duel();
    enemy.hp *= .7;
    const x = wall ? 0 : -15.9;
    player.position = { x, z: 0 };
    boss.position = { x, z: -2 };
    if (wall) state.earthWall = [{ id: 'pillar', kind: 'obstacle', facing: 0,
      position: { x: -2, z: -2 }, radius: .3, breakable: false }];
    step(70);
    assert.equal(boss.stage, 'chop');
    const aim = boss.facing;
    sim.dispatch({ type: 'move', direction: { x: 1, z: 0 } });
    step(51);
    assert.equal(boss.facing, aim);
    assert.equal(boss.stage, 'stuck');
    assert.equal(hp.hp, 84);
  }
});

test('4C · Galacier vận đủ Băng vực lúc kẹt càng, làm chậm cả chuyển động và va chạm', () => {
  const { enemy, boss, state, step, sim, hp } = duel('ice');
  enemy.hp *= .35;
  step(301 + 20); // Let the 0.32 s stagger from the last hit expire.
  assert.equal(boss.stage, 'stuck');
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  step(182);
  assert.ok(state.frost);
  assert.equal(boss.stage, 'stuck');
  for (let i = 0; i < 100 && String(boss.stage) !== 'pounce'; i++) step(1);
  assert.equal(boss.stage, 'pounce');
  const before = hp.hp;
  step(54);
  assert.equal(hp.hp, before);
  assert.equal(boss.stage, 'pounce');
  for (let i = 0; i < 200 && String(boss.stage) === 'pounce'; i++) step(1);
  assert.equal(hp.hp, before - 8);
});

test('4C · Nature gieo hạt nhưng không kéo hay trói Kharvex', () => {
  const { boss, player, enemy, sim, step } = duel('grass');
  const before = boss.position;
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(12);
  assert.ok(enemy.hp < enemy.maxHp);
  assert.equal(player.fighter?.marks.get(boss)?.count, 1);
  assert.equal(boss.rootedUntil, undefined);
  assert.deepEqual(boss.position, before);
});

test('4C · bị hạ thì dừng, vào thử lại giữ chỉ số và làm mới toàn bộ chuỗi', () => {
  const { sim, run, combat, state, hp, step } = duel();
  hp.hp = 8;
  step(60);
  assert.equal(combat.result(), 'defeat');
  assert.ok(run.jumpToRoom(14, 39));
  sim.reset();
  assert.equal(combat.result(), 'fighting');
  assert.equal(getCombatHealth(getPlayer(state))!.hp, 39);
  assert.equal(getCombatHealth(getKharvex(state))!.hp, kharvexHp);
  assert.equal(getKharvex(state)!.stage, 'hunt');
});

test('4C · Thunder còn 5 Mana vẫn ném và thu búa qua boss đang lấy đà', () => {
  const { sim, step, boss, player, enemy } = duel();
  player.energy = 5;
  boss.position = { x: 0, z: -5 };
  sim.dispatch({ type: 'secondary', aim: { x: 0, z: -8 } });
  step(31);
  const afterThrow = enemy.hp;
  assert.ok(afterThrow <= kharvexHp - 28);
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(18);
  assert.equal(enemy.hp, afterThrow - 14);
  assert.equal(boss.stage, 'pounce');
  assert.equal(player.energy, 5);
});

test('4C · Pyro đánh trúng cả hai đợt mưa tên khi boss hở sườn, thiêu đốt qua mốc 70%', () => {
  const { sim, step, boss, player, enemy, state } = duel('fire');
  boss.position = { x: 0, z: -2 };
  enemy.hp = .7 * kharvexHp + 5;
  step(70);
  assert.equal(boss.stage, 'recover');
  sim.dispatch({ type: 'secondary', aim: boss.position });
  step(26);
  assert.ok(enemy.hp < .7 * kharvexHp);
  const first = enemy.hp;
  step(47);
  const beforeSecond = enemy.hp;
  assert.ok(beforeSecond < first);
  step(1);
  assert.ok(enemy.hp < beforeSecond);
  step(12);
  assert.equal(boss.phase, 2);
  assert.ok(player.caster!.burns.has(boss));
  assert.ok(boss.burningUntil! > state.timeSeconds);
});

test('4C · Earth dựng và nổ tường, lưỡi chém vẫn xuyên tường và trừ Giáp', () => {
  const { sim, step, boss, player, enemy, state } = duel('earth');
  boss.position = { x: 0, z: -2 };
  const aim = { x: 0, z: -1 };
  sim.dispatch({ type: 'secondary', aim });
  step(37);
  const afterWall = enemy.hp;
  assert.ok(afterWall < kharvexHp);
  assert.ok(player.armor! < 50);
  assert.ok(state.earthWall?.length);
  sim.dispatch({ type: 'secondary', aim });
  step(2);
  assert.ok(enemy.hp < afterWall);
  assert.equal(state.earthWall, undefined);
  assert.deepEqual(boss.position, { x: 0, z: -2 });
});

test('4C · thu lông và lốc Aero không gây thêm sát thương, không hất boss', () => {
  const { sim, step, boss, enemy } = duel('wind');
  const aim = boss.position;
  sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
  step(24);
  const afterFeather = enemy.hp;
  assert.ok(afterFeather < kharvexHp);
  sim.dispatch({ type: 'secondary', aim });
  step(24);
  assert.equal(enemy.hp, afterFeather);
  sim.dispatch({ type: 'move', direction: { x: 0, z: -1 } });
  sim.dispatch({ type: 'dash' });
  step(12);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim: boss.position });
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim: boss.position });
  step(20);
  assert.equal(enemy.hp, afterFeather);
  assert.equal(boss.launch, undefined);
});

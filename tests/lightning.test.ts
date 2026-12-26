import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, type Object3D } from 'three';
import { newHero } from '../src/game/elements';
import { createSimulation } from '../src/game/simulation';
import { hammerModule } from '../src/modules/hammer';
import { getPlayer, playerModule } from '../src/modules/player';
import { createSpecialModule } from '../src/modules/special';
import { targetsModule } from '../src/modules/targets';
import { createEntityViews } from '../src/view/entities';
import { createCombatImpacts } from '../src/view/impact';

function visible(root: Object3D, name: string) {
  const found: Object3D[] = [];
  root.traverseVisible(obj => { if (obj.name === name) found.push(obj); });
  return found;
}

function fixture() {
  const impacts = createCombatImpacts(() => false);
  const special = createSpecialModule();
  const modules = [playerModule, hammerModule, special, targetsModule];
  const sim = createSimulation([impacts.observer, ...modules.flatMap(m => m.simulation ?? [])], false);
  // Keep the real hit receivers and skip only the practice target's DOM label.
  const views = createEntityViews({ ...playerModule.views, ...hammerModule.views, ...special.views,
    target: () => ({ root: new Group() }) });
  const { state } = sim;
  sim.reset();
  const player = getPlayer(state)!;
  player.hero = newHero('storm');
  const target = state.entities.get('practice-target-1')!;
  const aim = target.position;
  function advance(steps: number) {
    for (let i = 0; i < steps; i++) sim.step();
    impacts.update(state);
    views.sync(state);
  }
  const strikes = () => visible(impacts.root, 'lightning-strike');
  const effects = (name: string) => visible(views.root, name);
  return { sim, impacts, advance, player, target, aim, strikes, effects, views };
}

test('Điện · sét đánh từng mục tiêu mất máu, bỏ qua hiệu ứng không sát thương, hệ khác và Dọn quái', () => {
  const { sim, player, advance, strikes, impacts } = fixture();
  function attack(id: string, damage: number) {
    sim.dispatch({ type: 'attack', attack: {
      id, sourceId: player.id, damage, stunSeconds: 0.2, impact: 'light',
      area: { shape: 'circle', center: { x: 0, z: -3.4 }, radius: 1.5 },
    } });
    advance(1);
  }
  attack('field', 0);
  assert.equal(strikes().length, 0);
  for (const form of ['wind', 'fire', 'ice'] as const) {
    player.hero = newHero(form);
    attack(form, 5);
    assert.equal(strikes().length, 0);
  }
  player.hero = newHero('storm');
  attack('swing', 20);
  assert.deepEqual(strikes().map(b => b.parent!.position.x).sort(), [-0.95, 0.95]);
  advance(18);
  assert.equal(strikes().length, 0);
  attack('test-clear-29', 9999);
  assert.equal(strikes().length, 0);
  impacts.clear();
  assert.equal(strikes().length, 0);
});

test('Điện · ném và thu đều gọi sét khi trúng, bãi điện có viền riêng và tự tắt', () => {
  const { sim, advance, strikes, effects } = fixture();
  const aim = { x: -1.6, z: -5.7 };
  sim.dispatch({ type: 'secondary', aim });
  advance(1);
  assert.equal(strikes().length, 0);
  advance(12);
  assert.equal(strikes().length, 1);
  advance(20);
  assert.equal(strikes().length, 0);
  assert.equal(effects('electric-perimeter').length, 1);
  sim.dispatch({ type: 'secondary', aim });
  advance(9);
  assert.equal(strikes().length, 1);
  advance(180);
  assert.equal(effects('electric-perimeter').length, 0);
});

test('Điện · hóa sét khi lao, hiện lại lúc đáp, nhiễm điện giữ hai nhịp riêng và hết dòng điện sau 2 giây', () => {
  const { sim, aim, player, advance, strikes, effects, impacts, views } = fixture();
  sim.setAim(aim);
  sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  advance(15);
  assert.equal(effects('lightning-flight').length, 0);
  const stance = views.root.children[0].children[0];
  assert.ok(stance.visible);
  sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim });
  advance(3);
  assert.ok(!stance.visible);
  assert.equal(effects('lightning-flight').length, 1);
  assert.equal(strikes().length, 0);
  advance(player.specialFlight!.landingTick - sim.state.tick);
  assert.ok(stance.visible);
  assert.equal(effects('lightning-flight').length, 0);
  assert.equal(effects('lightning-landing').length, 1);
  advance(1);
  assert.ok(strikes().length > 0);
  const count = strikes().length;
  assert.equal(effects('electric-current').length, count);
  for (let beat = 1; beat <= 2; beat++) {
    advance(60);
    assert.equal(visible(impacts.root, 'electric').length, count);
    assert.equal(strikes().length, 0);
    assert.equal(effects('electric-current').length, beat === 1 ? count : 0);
  }
  sim.reset();
  advance(1);
  assert.equal(effects('electric-current').length, 0);
  assert.equal(strikes().length, 0);
});

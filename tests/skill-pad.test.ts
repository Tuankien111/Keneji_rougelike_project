import assert from 'node:assert/strict';
import test from 'node:test';
import type { Form } from '../src/game/elements';
import { createRun } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';
import { createSparring } from '../src/modules/sparring';
import { createTraining } from '../src/modules/run-combat';
import { skillStates } from '../src/ui/skill-pad';

const aim = { x: 0, z: -6 };

function duel(form: Form) {
  const run = createRun('3a');
  run.transform(form);
  run.begin();
  // Isolate skill timing from enemy staggers in the unified practice room.
  const room = createSparring();
  const sim = createSimulation(createTraining(run.status, room).flatMap(m => m.simulation ?? []), false);
  sim.reset();
  room.clear();
  const p = getPlayer(sim.state)!;
  // Training refills every skill, so use the rules of a real room.
  p.training = false;
  sim.setAim(aim);
  const step = (n = 1) => { for (let i = 0; i < n; i++) sim.step(); };
  const special = () => { sim.dispatch({ type: 'secondary', aim }); step(); };
  const press = () => sim.dispatch({ type: 'primary', phase: 'pressed', aim });
  const release = (gesture: 'tap' | 'hold') => { sim.dispatch({ type: 'primary', phase: 'released', gesture, aim }); step(); };
  // '/' locked, a number of seconds while cooling, '~' short of mana.
  const show = () => {
    const skills = skillStates(p, sim.state);
    return (['primary', 'secondary', 'dash', 'omega', ...(p.hero?.form === 'ice' ? ['zone'] as const : [])] as const).map(name => {
      const { locked, until, poor } = skills[name];
      return (locked ? '/' : until ? Math.ceil((until - sim.state.tick) / 60) : '') + (poor ? '~' : '') || '+';
    }).join(' ');
  };
  return { sim, p, step, special, press, release, show };
}

test('Nút chiêu · Aero khóa thu lông khi đủ lông, hết lông thì bắn được cầu gió hoặc gọi lốc', () => {
  const { sim, step, special, press, release, show } = duel('wind');
  assert.equal(show(), '+ / + +');
  press();
  release('tap');
  assert.equal(show(), '+ + + +');
  step(20);
  press();
  step(125);
  assert.equal(show(), '+ + + /');
  sim.dispatch({ type: 'dash' });
  step(13);
  assert.equal(show(), '+ + + /');
  step(30);
  special();
  assert.equal(show(), '/ / + /');
  step(120);
  assert.equal(show(), '+ / + +');
});

test('Nút chiêu · Thunder đánh được để lao tới búa rời tay, khóa khi búa bay về', () => {
  const { p, step, special, show } = duel('storm');
  assert.equal(show(), '+ + + +');
  special();
  assert.equal(show(), '+ / + /');
  while (p.hammerState === 'outbound') step();
  assert.equal(show(), '+ + + /');
  special();
  assert.equal(show(), '/ / + /');
  while (p.hammerState !== 'held') step();
  assert.equal(show(), '+ 1 + +');
  step(60);
  assert.equal(show(), '+ + + +');
  p.energy = 34;
  assert.equal(show(), '+ + + ~');
});

test('Nút chiêu · Pyro, Galacier và Nature hiện hồi chiêu riêng với thiếu Mana', () => {
  const fire = duel('fire');
  fire.special();
  assert.equal(fire.show(), '+ 4 + +');
  fire.step(240);
  assert.equal(fire.show(), '+ + + +');
  fire.press();
  fire.step(30);
  assert.equal(fire.show(), '+ / + +');
  fire.release('hold');
  fire.p.energy = 14;
  assert.equal(fire.show(), '+ ~ + 7~');

  const ice = duel('ice');
  ice.special();
  assert.equal(ice.show(), '+ 3 + + +');
  ice.step(180);
  ice.sim.dispatch({ type: 'zone' });
  ice.step();
  assert.equal(ice.show(), '/ / + / +');
  ice.step(181);
  assert.equal(ice.show(), '+ + + /~ /~');

  const grass = duel('grass');
  grass.special();
  assert.equal(grass.show(), '+ 4 + +');
  grass.press();
  grass.step(20);
  grass.release('hold');
  assert.equal(grass.show(), '/ / + /');
  grass.step(180);
  assert.equal(grass.show(), '+ 1 + 3');
});

test('Nút chiêu · Earth khóa cả bốn khi húc, nút lướt chỉ hồi khi hết lượt', () => {
  const { sim, p, step, special, show } = duel('earth');
  special();
  assert.equal(show(), '/ / / /');
  while (p.fighter!.rush) step();
  assert.equal(show(), '+ 5 + +');
  step(300);
  sim.dispatch({ type: 'dash' });
  step(31);
  assert.equal(show(), '+ + + +');
  sim.dispatch({ type: 'dash' });
  step();
  assert.equal(show(), '+ + 1 +');
});

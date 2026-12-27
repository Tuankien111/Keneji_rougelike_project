import assert from 'node:assert/strict';
import test from 'node:test';
import { Sprite } from 'three';
import { createShooterSimulation, shooterMaxHp, spawnShooter } from '../src/game/shooter';
import { createSimulation } from '../src/game/simulation';
import { createPlayerModule, getPlayer } from '../src/modules/player';
import { createEntityViews } from '../src/view/entities';
import { createShooterView } from '../src/view/shooter';

test('Gai Nhãn shows independent health bars before aiming, after hits, and until defeat', () => {
  const sim = createSimulation([createPlayerModule().simulation!, createShooterSimulation(getPlayer)], false);
  sim.reset();
  const target = spawnShooter(sim.state, 'near', { x: 0, z: -2 });
  spawnShooter(sim.state, 'far', { x: 8, z: -2 });
  const views = createEntityViews({ shooter: createShooterView });
  views.sync(sim.state);
  const [near, far] = views.root.children;
  const bar = near.getObjectByName('Shooter health fill');
  const other = far.getObjectByName('Shooter health fill');
  assert.ok(bar instanceof Sprite && other instanceof Sprite);
  assert.ok(bar.visible && bar.scale.x > 0);
  const full = bar.scale.x;
  const left = -bar.center.x * full;

  function hit(id: string) {
    sim.dispatch({ type: 'attack', attack: {
      id, sourceId: getPlayer(sim.state)!.id, damage: shooterMaxHp / 2, impact: 'light',
      area: { shape: 'circle', center: target.position, radius: 1 },
    } });
    sim.step();
    views.sync(sim.state);
  }

  target.facing = Math.PI / 2;
  hit('first');
  assert.ok(bar.visible);
  assert.equal(bar.scale.x, full / 2);
  assert.equal(-bar.center.x * bar.scale.x, left);
  assert.equal(other.scale.x, full);
  hit('second');
  assert.equal(near.parent, null);
  assert.equal(far.parent, views.root);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { getCombatHealth } from '../src/game/combat';
import type { GroundPoint } from '../src/game/contracts';
import { createRun, secondGate } from '../src/game/run';
import { createSimulation } from '../src/game/simulation';
import type { ChargerEntity } from '../src/modules/charger';
import { getPlayer } from '../src/modules/player';
import type { RiftEnemy } from '../src/modules/rift-enemy';
import { createRunCombat } from '../src/modules/run-combat';
import { fightVarkha } from './control-varkha';

// Use only player controls. Read enemy positions and warning times every five ticks.
function play(route: number, mask: number) {
  const run = createRun('2b', () => route / 8);
  const combat = createRunCombat(run.status, () => route / 8);
  const sim = createSimulation(combat.modules.flatMap(mod => mod.simulation ?? []), false);
  const fighting = () => combat.result() === 'fighting';
  let bossSeconds = 0;

  for (let room = 1; room <= 6; room++) {
    sim.reset();
    assert.ok(run.begin());
    const player = getPlayer(sim.state)!;
    const distance = (p: GroundPoint) => Math.hypot(player.position.x - p.x, player.position.z - p.z);
    if (room === 6) {
      fightVarkha(sim, fighting);
      bossSeconds = sim.state.timeSeconds;
    } else {
      let chargingAt: number | null = null;
      while (sim.state.tick < 4800 && fighting()) {
        const enemies = [...sim.state.entities.values()]
          .filter(e => e !== player && (getCombatHealth(e)?.hp ?? 0) > 0)
          .sort((a, b) => distance(a.position) - distance(b.position));
        const target = enemies[0];
        if (target && sim.state.tick % 5 === 0) {
          const aim = target.position;
          const d = distance(aim);
          sim.setAim(aim);
          const danger = enemies.some(e => {
            if (e.kind === 'charger') return (e as ChargerEntity).phase.kind === 'charging' && distance(e.position) < 3.8;
            if (e.kind !== 'rift') return false;
            const { strike, until } = e as RiftEnemy;
            return strike && distance(strike.center) < strike.radius + player.radius && until - sim.state.timeSeconds < 0.16;
          });
          const x = aim.x - player.position.x;
          const z = aim.z - player.position.z;
          const direction = danger ? { x: z, z: -x } : d > 1.3 ? { x, z } : { x: 0, z: 0 };
          sim.dispatch({ type: 'move', direction });
          if (danger) sim.dispatch({ type: 'dash' });
          if (chargingAt !== null) {
            if (sim.state.tick - chargingAt >= 15) {
              sim.dispatch({ type: 'primary', phase: 'released', aim, gesture: 'hold' });
              chargingAt = null;
            }
          } else if (!danger && player.hammerState === 'held' && d > 3 && d < 8 && player.energy >= 35 && !player.melee) {
            sim.dispatch({ type: 'primary', phase: 'pressed', aim });
            chargingAt = sim.state.tick;
          } else if (player.hammerState === 'grounded' || (player.hammerState === 'held' && sim.state.tick >= player.nextThrowTick && d > 2.1 && d < 8)) {
            sim.dispatch({ type: 'secondary', aim });
          } else if (d <= 2.1) {
            sim.dispatch({ type: 'primary', phase: 'pressed', aim });
            sim.dispatch({ type: 'primary', phase: 'released', aim, gesture: 'tap' });
          }
        }
        sim.step();
      }
    }
    const result = combat.result();
    assert.ok(result !== 'fighting', `Lộ trình ${route}, cổng ${mask} kẹt ở phòng ${room}`);
    assert.ok(run.finish(result, getCombatHealth(player)!.hp, combat.stats()));
    if (result === 'defeat') break;
    if (room < 5) assert.ok(run.choose(mask & (1 << (room - 1)) ? secondGate(run.status()) : 'vitality', run.status().choiceId));
    if (room === 5) {
      sim.reset();
      assert.equal(combat.remaining(), 0);
      assert.ok(run.depart());
    }
  }
  const { phase, room, combatTicks, kills } = run.status();
  if (phase === 'victory') assert.ok(kills! >= 19 && kills! <= 22);
  return { phase, room, seconds: combatTicks! / 60, bossSeconds };
}

test('2B · 24 lượt điều khiển từ phòng đầu qua cả hai pha Varkha', context => {
  for (const mask of [0, 5, 15]) {
    const results = Array.from({ length: 8 }, (_, route) => play(route, mask));
    const wins = results.filter(result => result.phase === 'victory');
    const losses = results.filter(result => result.phase === 'defeat').map(result => result.room);
    const durations = wins.map(result => result.seconds);
    assert.ok(wins.length > 0);
    assert.equal(wins.length + losses.length, 8);
    context.diagnostic(`Cổng ${mask} · thắng ${wins.length}/8 · ${Math.min(...durations).toFixed(1)}–${Math.max(...durations).toFixed(1)} s · Varkha ${wins[0].bossSeconds.toFixed(1)} s · thua ở phòng ${losses.join(', ') || '—'}`);
  }
});

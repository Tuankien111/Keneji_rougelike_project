import assert from 'node:assert/strict';
import test from 'node:test';
import { bossMaxHp, type BossEntity } from '../src/game/boss';
import { ensureCombatHealth, getCombatHealth } from '../src/game/combat';
import { simulationConfig } from '../src/game/config';
import type { GameCommand, GameContext, GameEntity, GameEvent, GroundPoint } from '../src/game/contracts';
import { kharvexHp, type Kharvex } from '../src/game/kharvex';
import { getPlayer, playerModule } from '../src/modules/player';
import { spawnPracticeBoss } from '../src/modules/practice-boss';

function fixture() {
  const state = { entities: new Map<string, GameEntity>(), timeSeconds: 20, tick: 1200, paused: false, aim: null };
  const events: GameEvent[] = [];
  const context: GameContext = {
    state,
    dispatch() {},
    emit(event) { events.push(event); },
  };
  playerModule.simulation!.reset!(context);
  const player = getPlayer(state)!;
  const health = ensureCombatHealth(player, 400);
  health.hp = 350;
  const bosses: ReturnType<typeof spawnPracticeBoss>[] = [];

  return {
    state, events, player, health,
    spawn<Kind extends 'varkha' | 'kharvex'>(kind: Kind, id: string, position: GroundPoint) {
      const boss = spawnPracticeBoss(context, kind, id, position);
      bosses.push(boss);
      return boss.entity as Kind extends 'varkha' ? BossEntity : Kharvex;
    },
    step(ticks: number) {
      for (let i = 0; i < ticks; i++) {
        state.tick++;
        state.timeSeconds = state.tick * simulationConfig.stepSeconds;
        for (const boss of bosses) boss.simulation.step?.(simulationConfig.stepSeconds, context);
      }
    },
    attack(target: GameEntity, damage: number) {
      const command: GameCommand = {
        type: 'attack', attack: { id: 'player-' + events.length, sourceId: player.id, targetId: target.id,
          area: { shape: 'circle', center: target.position, radius: 0 }, damage, impact: 'heavy' },
      };
      for (const boss of bosses) boss.simulation.command?.(command, context);
    },
  };
}

test('practice Varkha spawn at the current tick and publish separate acid telegraphs', () => {
  const fight = fixture();
  fight.player.position = { x: 0, z: 10 };
  const position = { x: -1, z: -6 };
  const first = fight.spawn('varkha', 'varkha-left', position);
  const second = fight.spawn('varkha', 'varkha-right', { x: 1, z: -6 });
  assert.deepEqual(first.position, position);
  assert.equal(fight.state.entities.get(second.id), second);
  assert.deepEqual(fight.health, { hp: 350, maxHp: 400 });
  assert.equal(getCombatHealth(first)?.hp, bossMaxHp);

  assert.equal(first.pose.stageStartedAt, 20);
  assert.equal(first.pose.stageEndsAt, 20.95);
  fight.step(90);
  assert.equal(first.pose.attack, 'acid');
  assert.equal(second.pose.attack, 'acid');
  assert.notEqual(first.telegraphs[0].id, second.telegraphs[0].id);
  fight.player.minHp = 350;
  fight.step(75);
  assert.ok((fight.player.webbedUntilTick ?? 0) > fight.state.tick);
  assert.equal(fight.health.hp, 350);
});

test('practice Varkha only wake and hatch their own eggs', () => {
  const fight = fixture();
  const first = fight.spawn('varkha', 'varkha-left', { x: -1, z: -6 });
  const second = fight.spawn('varkha', 'varkha-right', { x: 1, z: -6 });
  fight.attack(first, 5000);
  fight.step(30);
  fight.attack(second, 5000);
  assert.equal(first.pose.stage, 'breaking');
  assert.equal(second.pose.stage, 'breaking');

  const firstEgg = fight.state.entities.get('varkha-left:1200:egg-0')!;
  const secondEgg = fight.state.entities.get('varkha-right:1200:egg-0')!;
  assert.equal([...fight.state.entities.values()].filter(entity => entity.kind === 'egg').length, 6);
  fight.attack(firstEgg, 500);
  assert.ok(!fight.state.entities.has(firstEgg.id));
  assert.equal(getCombatHealth(secondEgg)?.hp, 100);

  fight.step(270);
  assert.equal(first.pose.stage, 'approach');
  assert.equal(second.pose.stage, 'breaking');
  assert.ok(!fight.state.entities.has('varkha-left:1200:hatch-0'));
  assert.equal(fight.state.entities.get('varkha-left:1200:hatch-1')?.kind, 'charger');
  assert.equal(fight.state.entities.get(secondEgg.id), secondEgg);
  fight.step(30);
  assert.equal(fight.state.entities.get('varkha-right:1200:hatch-0')?.kind, 'charger');

  const hatchling = fight.state.entities.get('varkha-left:1200:hatch-1');
  fight.attack(first, 5000);
  const respawned = fight.spawn('varkha', first.id, first.position);
  fight.attack(respawned, 5000);
  fight.step(300);
  assert.equal(fight.state.entities.get('varkha-left:1200:hatch-1'), hatchling);
  assert.equal(fight.state.entities.get('varkha-left:1530:hatch-1')?.kind, 'charger');
});

test('practice Kharvex use independent combo and hit histories alongside Varkha', () => {
  const fight = fixture();
  fight.player.position = { x: 0, z: 0 };
  const first = fight.spawn('kharvex', 'kharvex-left', { x: -1, z: -1 });
  const second = fight.spawn('kharvex', 'kharvex-right', { x: 1, z: -1 });
  const varkha = fight.spawn('varkha', 'varkha-far', { x: 0, z: -10 });
  assert.equal(getCombatHealth(first)?.hp, kharvexHp);
  fight.step(12);
  const attacks = fight.events.filter(event => event.type === 'hit').filter(event => event.targetId === fight.player.id);
  assert.deepEqual(attacks.map(event => event.sourceId), [first.id, second.id]);
  assert.notEqual(attacks[0].attackId, attacks[1].attackId);

  fight.attack(first, kharvexHp * 0.7);
  fight.step(1);
  assert.equal(first.phase, 3);
  assert.equal(first.stage, 'molt');
  assert.equal(second.phase, 1);
  assert.equal(second.stage, 'second');
  assert.equal(getCombatHealth(varkha)?.hp, bossMaxHp);
});

import { createKharvexSimulation, kharvexId, spawnKharvex } from '../game/kharvex';
import { createKharvexView } from '../view/kharvex';
import { createFighter, fighterSimulation } from './fighter';
import { arenaConfig, districtConfig } from '../game/config';
import { casting, createCaster } from './casting';
import { createUlti, ultiSimulation } from './ulti';
import { createWing, windSimulation } from './wind';
import { getBoss } from '../game/boss';
import { broodSpawns, createBossEncounter } from './boss';
import { thunderUpgrades } from '../game/run';
import type { RoomResources, RoomStats, RunSnapshot } from '../game/run';
import { ensureCombatHealth, getCombatHealth } from '../game/combat';
import type { GameCommand, GameEntity, GameState, GroundPoint } from '../game/contracts';
import { createRiftModule, spawnRift } from './rift-enemy';
import { spawnCrossings, spawnTraps, trapModule } from './traps';
import { hasVarkha, roomSpec } from '../game/floor-zero';
import { createReinforcements, type WaveInfo } from './reinforcements';
import { createSummonView } from '../view/summon';
import { encounterLayout, roomLayout } from './run-rooms';
import { createShooterSimulation, spawnShooter } from '../game/shooter';
import { createShooterProjectileView, createShooterView } from '../view/shooter';
import { attacksModule } from './attacks';
import { createChargerModule, spawnCharger } from './charger';
import type { ArenaModule } from './extension';
import { hammerModule } from './hammer';
import { createObstaclesModule } from './obstacles';
import { createPlayerModule, enterPlayerRoom, getPlayer, upgradePlayerDash } from './player';
import { hasShooterProjectiles } from './shooter-encounter';
import { createSpecialModule } from './special';
import { targetsModule } from './targets';
import { createSparring } from './sparring';

type RunLoadout = Omit<RunSnapshot, 'phase' | 'choiceId'> & { phase?: RunSnapshot['phase'] };

export function roomResources(state: GameState): RoomResources {
  const player = getPlayer(state)!;
  const skill = player.fighter ?? player.caster;
  const remaining = (tick = 0) => Math.max(0, tick - state.tick);
  return {
    sap: player.fighter?.sap ?? 0,
    decay: remaining(player.fighter?.decay),
    dash: player.dash.readyTicks.map(remaining),
    secondary: remaining(skill?.secondary),
    ultimate: remaining(skill?.ultimate),
    zone: remaining(player.ulti?.ready ?? player.caster?.zoneReady),
    hammer: remaining(player.nextThrowTick),
  };
}

function equipHero(state: GameState, loadout: RunLoadout, training: boolean) {
  const { room, hero, hp, maxHp, maxEnergy, dashCapacity, thunderRank } = loadout;
  const player = getPlayer(state)!;
  ensureCombatHealth(player, maxHp).hp = hp;
  player.facing = Math.PI;
  player.training = training;
  if (maxEnergy !== undefined) player.maxEnergy = maxEnergy;
  enterPlayerRoom(state, training ? 'practice' : `run-room-${room}`);
  if (hero) {
    player.hero = hero;
    if (hero.form === 'grass' || hero.form === 'earth') player.fighter = createFighter(hero.form);
    if (hero.form === 'earth') player.armor = hero.armor;
    if (hero.form === 'wind') player.wing = createWing();
    if (hero.form === 'ice' || hero.form === 'fire') player.caster = createCaster();
    if (hero.form !== 'ice') player.ulti = createUlti(hero.form);
    upgradePlayerDash(player, { capacity: hero.dash === 3 ? 3 : undefined, minIntervalSeconds: training || hero.chain ? 0 : 0.5 });
    const saved = loadout.resources;
    if (saved) {
      if (player.fighter) {
        player.fighter.hadArmor = !!player.armor;
        player.fighter.sap = saved.sap;
        player.fighter.decay = saved.decay;
      }
      player.dash.readyTicks = player.dash.readyTicks.map((_, i) => saved.dash[i] ?? 0);
      player.nextThrowTick = saved.hammer;
      const skill = player.fighter ?? player.caster;
      if (skill) {
        skill.secondary = saved.secondary;
        skill.ultimate = saved.ultimate;
      }
      if (player.ulti) player.ulti.ready = saved.zone ?? 0;
      else if (player.caster) player.caster.zoneReady = saved.zone ?? 0;
    }
  } else if (dashCapacity === 3) {
    const upgrade = thunderUpgrades[(thunderRank ?? 1) - 1];
    player.hammerBonus = upgrade.hammerBonus;
    upgradePlayerDash(player, { capacity: 3, minIntervalSeconds: upgrade.interval });
  }
  return player;
}

function heroSkills(): ArenaModule[] {
  return [attacksModule, hammerModule, { simulation: fighterSimulation }, { simulation: windSimulation },
    { simulation: casting }, createSpecialModule(), { simulation: ultiSimulation }];
}

export function createTraining(getLoadout: () => RunLoadout, practice = createSparring()): ArenaModule[] {
  const entry: ArenaModule = {
    simulation: {
      reset({ state }) {
        state.bounds = arenaConfig;
        equipHero(state, getLoadout(), true);
      },
    },
  };
  return [
    createPlayerModule(), entry, createObstaclesModule(() => []), ...heroSkills(),
    createRiftModule(), createChargerModule('dynamic'),
    {
      simulation: createShooterSimulation(getPlayer),
      views: { shooter: createShooterView, projectile: createShooterProjectileView },
    },
    { views: targetsModule.views, simulation: { command: targetsModule.simulation!.command, step: targetsModule.simulation!.step } },
    practice.module,
  ];
}

// Use the combat receivers so that deaths, the boss result and the rewards still
// follow the normal path. Stray shots must not kill the tester after clearing a room.
export function clearTestRoom(state: GameState, dispatch: (cmd: GameCommand) => void) {
  const player = getPlayer(state);
  if (!player?.hero || state.paused) return;
  for (const entity of state.entities.values()) {
    if (entity.kind === 'projectile' && 'distanceTravelled' in entity) state.entities.delete(entity.id);
  }
  const id = 'test-clear-' + state.tick;
  dispatch({ type: 'attack', attack: {
    id, sourceId: player.id, impact: 'heavy', area: { shape: 'circle', center: { x: 0, z: 0 }, radius: 50 }, damage: 9999,
  } });
  dispatch({ type: 'attack-ended', attackId: id });
}

type RunCombatResult = 'fighting' | 'cleared' | 'defeat';

function facing(from: GroundPoint, to: GroundPoint) {
  return Math.atan2(to.x - from.x, to.z - from.z);
}

export function createRunCombat(getLoadout: () => RunLoadout, hatchRandom = Math.random, waveRandom = Math.random): {
  modules: ArenaModule[];
  boss: ReturnType<typeof createBossEncounter>;
  result: () => RunCombatResult;
  remaining: () => number;
  waveInfo: () => WaveInfo | undefined;
  stats: () => RoomStats;
} {
  let ticks = 0;
  let outcome: RunCombatResult = 'fighting';
  let layout = roomLayout(1, null);
  let enemies: GameEntity[] = [];
  let waves: ReturnType<typeof createReinforcements> | undefined;
  let expanded = false;
  let inVarkhaArena = false;
  const boss = createBossEncounter(hatchRandom);
  const bossSimulation = boss.module.simulation!;
  const varkhaModule: ArenaModule = {
    views: {
      ...boss.module.views,
      boss: entity => entity.id === kharvexId ? createKharvexView() : boss.module.views!.boss!(entity),
    },
    simulation: {
      reset(context) {
        if (!inVarkhaArena) return;
        bossSimulation.reset?.(context);
        const varkha = getBoss(context.state)!;
        varkha.acidEnabled = expanded;
        enemies.push(varkha);
      },
      command(command, context) {
        if (inVarkhaArena) bossSimulation.command?.(command, context);
      },
      step(dt, context) {
        if (!inVarkhaArena) return;
        bossSimulation.step?.(dt, context);
        for (const { id } of broodSpawns) {
          const hatchling = context.state.entities.get(id);
          if (hatchling && !enemies.includes(hatchling)) enemies.push(hatchling);
        }
      },
    },
  };

  const roomEntry: ArenaModule = {
    views: { summon: createSummonView },
    simulation: {
      command(command) {
        if (command.type === 'attack' && command.attack.id.startsWith('test-clear-')) waves?.cancel();
      },
      reset({ state }) {
        const loadout = getLoadout();
        const { room, phase, hero } = loadout;
        expanded = !!loadout.floorZero;
        const template = roomSpec(loadout)?.layout ?? room;
        inVarkhaArena = hasVarkha(loadout) && phase !== 'rest';
        state.bounds = hero && !inVarkhaArena ? districtConfig : arenaConfig;
        layout = phase === 'rest' ? { obstacles: [], chargers: [], shooters: [] } : encounterLayout(loadout);
        if (hero && !inVarkhaArena && phase !== 'rest' && typeof template === 'number') spawnTraps(state, template);
        if (phase !== 'rest' && (template === 'sinkhole' || template === 'platform')) spawnCrossings(state, template);
        outcome = 'fighting';
        ticks = 0;
        enemies = [];

        // Initialize HP before the charger module can supply its default maximum.
        const player = equipHero(state, loadout, false);
        waves = undefined;
        if (template === 'summit' && phase !== 'rest') {
          enemies.push(spawnKharvex(state));
          return;
        }
        if (hero && phase !== 'rest' && roomSpec(loadout)?.role === 'normal') {
          waves = createReinforcements(state, layout, enemies, waveRandom);
          return;
        }

        for (const spawn of layout.rift ?? []) enemies.push(spawnRift(state, spawn));
        for (const spawn of layout.chargers) {
          enemies.push(spawnCharger(state, { ...spawn, facing: facing(spawn.position, player.position) }, player.position));
        }
        for (const { id, position, firstAimSeconds } of layout.shooters) {
          const shooter = spawnShooter(state, id, position, facing(position, player.position));
          shooter.phaseEndsAt = state.timeSeconds + firstAimSeconds;
          shooter.lastSeen = player.position;
          enemies.push(shooter);
        }
      },
    },
  };

  // Freeze combat as soon as the detector latches, even before the next render can pause the loop.
  // Keep reset and input-cancelled delivery available for room transitions.
  function whileFighting(module: ArenaModule): ArenaModule {
    const simulation = module.simulation;
    if (!simulation) return module;
    return {
      ...module,
      simulation: {
        ...simulation,
        command(command, context) {
          if (outcome === 'fighting') simulation.command?.(command, context);
        },
        step(dt, context) {
          if (outcome === 'fighting') simulation.step?.(dt, context);
        },
      },
    };
  }

  function living() {
    let count = 0;
    for (const enemy of enemies) {
      if ((getCombatHealth(enemy)?.hp ?? 0) > 0) count++;
    }
    return count;
  }

  function remaining() {
    return living() + (waves?.reserves() ?? 0);
  }

  const endDetector: ArenaModule = {
    simulation: {
      step(_dt, { state }) {
        if (outcome !== 'fighting') return;
        ticks = state.tick;
        // Check after charges and projectiles resolve. A lethal last shot takes precedence.
        if (getCombatHealth(getPlayer(state))?.hp === 0) {
          outcome = 'defeat';
          waves?.cancel();
          return;
        }
        waves?.step(enemies.length - living());
        if ((inVarkhaArena && boss.result() === 'victory') || (remaining() === 0 && !hasShooterProjectiles(state))) {
          // Downed chargers can cover the gate apertures while the scene is paused.
          if (!inVarkhaArena || expanded) for (const enemy of enemies) state.entities.delete(enemy.id);
          for (const entity of state.entities.values()) {
            if (entity.kind === 'trap' || (expanded && ['obstacle', 'projectile', 'egg'].includes(entity.kind))) {
              state.entities.delete(entity.id);
            }
          }
          outcome = 'cleared';
        }
      },
    },
  };

  const modules = [
    createPlayerModule(), roomEntry, createObstaclesModule(() => layout.obstacles), ...heroSkills(),
    createRiftModule(), createChargerModule(() => inVarkhaArena ? broodSpawns : waves?.chargers ?? layout.chargers, { spawnOnReset: false }),
    {
      simulation: createShooterSimulation(getPlayer),
      views: { shooter: createShooterView, projectile: createShooterProjectileView },
    },
    trapModule(remaining), varkhaModule, { simulation: createKharvexSimulation(getPlayer) },
  ].map(whileFighting);
  return {
    boss, modules: [...modules, endDetector], result: () => outcome, remaining,
    waveInfo: () => waves?.info(),
    stats: () => ({ ticks, kills: enemies.length - living() }),
  };
}

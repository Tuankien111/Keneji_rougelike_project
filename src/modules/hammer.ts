import { directDamage } from '../game/elements';
import type { RiftEnemy } from './rift-enemy';
import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { BossEntity } from '../game/boss';
import { arenaConfig, simulationConfig } from '../game/config';
import type { GameContext, GameState, GroundPoint, HitArea } from '../game/contracts';
import { getElectricField, getHammer, hammerId } from '../game/hammer';
import type { ElectricFieldEntity, HammerEntity, HammerPhase } from '../game/hammer';
import { getObstacles, moveAgainstObstacles } from '../game/obstacles';
import { createElectricFieldView, createHammerView } from '../view/hammer';
import { isMeleeActive } from './attacks';
import { getCharger } from './charger';
import type { ArenaModule } from './extension';
import { cooldownUntil, getPlayer, isSpecialFlying, startPickup } from './player';
import type { PlayerEntity } from './player';

const throwCooldownTicks = Math.round(1 / simulationConfig.stepSeconds);
const throwRange = 8;
const throwSpeed = 17;
const returnSpeed = 15;
const throwDamage = 28;
const returnDamage = 14;
const flightRadius = 0.34;
const pickupRadius = 0.6;
const fieldRadius = 2.2;
const fieldDurationTicks = Math.round(3 / simulationConfig.stepSeconds);
const fieldStunSeconds = 0.35;
const slowableKinds: ReadonlySet<string> = new Set(['target', 'charger', 'shooter', 'boss', 'rift']);

function launchHammer(player: PlayerEntity, aim: GroundPoint, { state }: GameContext) {
  const bounds = state.bounds ?? arenaConfig;
  const x = Math.max(-bounds.halfWidth, Math.min(bounds.halfWidth, aim.x)) - player.position.x;
  const z = Math.max(-bounds.halfDepth, Math.min(bounds.halfDepth, aim.z)) - player.position.z;
  const distance = Math.hypot(x, z);
  if (!Number.isFinite(distance) || distance < 0.001) return;
  const reach = Math.min(1, throwRange / distance);
  // Concrete stops the throw. Slatted barriers and the recall flight do not.
  const walls = getObstacles(state).filter((obstacle) => !obstacle.breakable);
  const target = { x: player.position.x + x * reach, z: player.position.z + z * reach };
  const hammer: HammerEntity = {
    id: hammerId,
    kind: 'hammer',
    position: player.position,
    facing: Math.atan2(x, z),
    radius: flightRadius,
    throwId: `mjolnir-${state.tick}`,
    landingPoint: moveAgainstObstacles(player.position, target, flightRadius, walls),
    phase: 'outbound',
    phaseStartedAt: state.timeSeconds,
    pickupQueued: false,
  };
  state.entities.set(hammer.id, hammer);
}

function setPhase(hammer: HammerEntity, phase: HammerPhase, now: number) {
  hammer.phase = phase;
  hammer.phaseStartedAt = now;
}

function createField(hammer: HammerEntity, state: GameState) {
  const field: ElectricFieldEntity = {
    id: `${hammer.throwId}-field`,
    kind: 'electric-field',
    position: hammer.position,
    radius: fieldRadius,
    facing: 0,
    createdAt: state.timeSeconds,
    expiresAt: (state.tick + fieldDurationTicks) * simulationConfig.stepSeconds,
    contacts: new Map(),
  };
  state.entities.set(field.id, field);
  return field;
}

function advanceHammer(hammer: HammerEntity, player: PlayerEntity, dt: number, context: GameContext): boolean {
  if (hammer.phase === 'grounded') return false;

  const outbound = hammer.phase === 'outbound';
  const goal = outbound ? hammer.landingPoint : player.position;
  const from = hammer.position;
  const x = goal.x - from.x;
  const z = goal.z - from.z;
  const distance = Math.hypot(x, z);
  const travel = (outbound ? throwSpeed : returnSpeed) * dt;
  const arrived = distance <= travel;
  const attackId = `${hammer.throwId}-${hammer.phase}`;

  if (distance > 0) {
    const to = arrived ? goal : { x: from.x + x / distance * travel, z: from.z + z / distance * travel };
    hammer.position = to;
    hammer.facing = Math.atan2(x, z);
    context.dispatch({
      type: 'attack',
      attack: {
        id: attackId,
        sourceId: player.id,
        area: { shape: 'capsule', from, to, radius: hammer.radius },
        damage: directDamage(player.hero, outbound ? throwDamage + player.hammerBonus : returnDamage + player.hammerBonus / 2),
        impact: 'light',
        delivery: 'thrown-hammer',
      },
    });
  }
  if (!arrived) return false;

  context.dispatch({ type: 'attack-ended', attackId });
  if (outbound) {
    setPhase(hammer, 'grounded', context.state.timeSeconds);
    return true;
  }
  player.nextThrowTick = cooldownUntil(player, context.state.tick, throwCooldownTicks);
  context.state.entities.delete(hammer.id);
  return false;
}

function updateField(field: ElectricFieldEntity, player: PlayerEntity, dt: number, context: GameContext) {
  const { state } = context;
  const area: HitArea = { shape: 'circle', center: field.position, radius: field.radius };
  const slowUntil = Math.min((state.tick + 1) * dt, field.expiresAt);
  for (const target of state.entities.values()) {
    if (!slowableKinds.has(target.kind)) continue;
    const contact = field.contacts.get(target.id);
    if (contact === 'exited') continue;
    const health = getCombatHealth(target);
    if (!health || health.hp <= 0 || !attackOverlaps(area, target)) {
      if (contact === 'inside') field.contacts.set(target.id, 'exited');
      continue;
    }

    // The slow expires on the next tick unless this first visit continues.
    target.slowUntil = Math.max(target.slowUntil ?? 0, slowUntil);
    if (contact === 'inside') continue;
    field.contacts.set(target.id, 'inside');

    // A charge can end before the queued impact resolves on the next tick.
    const guarded = getCharger(state, target.id)?.phase.kind === 'charging' ||
      (target.kind === 'rift' && (target as RiftEnemy).strike?.armored) ||
      (target.kind === 'boss' && !('pose' in target && (target as BossEntity).pose.interruptible));
    const stunSeconds = guarded ? 0 : fieldStunSeconds;
    const attackId = `${field.id}-${target.id}`;
    context.dispatch({
      type: 'attack',
      attack: {
        id: attackId,
        sourceId: player.id,
        targetId: target.id,
        // Contact was sampled above. Use that target's position for the queued impact.
        area: { shape: 'circle', center: target.position, radius: 0 },
        damage: 0,
        impact: 'light',
        stunSeconds,
      },
    });
    context.dispatch({ type: 'attack-ended', attackId });
  }
}

function pickUp(player: PlayerEntity, hammer: HammerEntity, state: GameState) {
  hammer.pickupQueued = false;
  if (isSpecialFlying(player, state.tick) || player.damageTakenMultiplier !== 1 || state.tick < player.staggerUntilTick) return;
  startPickup(player, hammer.position, state, throwDamage + player.hammerBonus);
}

export const hammerModule: ArenaModule = {
  simulation: {
    command(command, context) {
      if (command.type === 'primary' && command.phase === 'pressed') {
        const player = getPlayer(context.state);
        const hammer = getHammer(context.state);
        if (!player || !hammer || player.hero?.form !== 'storm') return;
        if (hammer.phase === 'grounded') pickUp(player, hammer, context.state);
        else if (hammer.phase === 'outbound') hammer.pickupQueued = true;
        return;
      }
      if (command.type !== 'secondary') return;
      const { state } = context;
      const player = getPlayer(state);
      if (!player || (player.hero && player.hero.form !== 'storm')) return;
      if (isSpecialFlying(player, state.tick) || player.ulti?.channel != null) return;
      const hammer = getHammer(state);
      if (hammer?.phase === 'grounded') setPhase(hammer, 'returning', state.timeSeconds);
      else if (!hammer && state.tick >= player.nextThrowTick && command.aim && !isMeleeActive(state) && player.primaryPressedTick === null &&
          !isSpecialFlying(player, state.tick) && state.tick >= player.staggerUntilTick) {
        launchHammer(player, command.aim, context);
      }
    },
    step(dt, context) {
      const { state } = context;
      let field = getElectricField(state);
      // A landing on the expiration tick can create a new field.
      if (field && state.timeSeconds >= field.expiresAt) {
        state.entities.delete(field.id);
        field = undefined;
      }

      const player = getPlayer(state);
      if (!player) return;
      const hammer = getHammer(state);
      if (hammer && advanceHammer(hammer, player, dt, context)) {
        field ??= createField(hammer, state);
        if (hammer.pickupQueued) pickUp(player, hammer, state);
      }
      const flight = player.specialFlight;
      if (hammer && flight?.pickup) {
        context.dispatch({ type: 'attack', attack: {
          id: flight.id, sourceId: player.id, impact: 'light', ...flight.pickup,
          area: { shape: 'capsule', from: flight.sampledPosition, to: player.position, radius: pickupRadius },
        } });
        flight.sampledPosition = player.position;
        if (state.tick >= flight.landingTick) {
          context.dispatch({ type: 'attack-ended', attackId: flight.id });
          const { x, z } = hammer.position;
          // Cover can stop the lunge short. The hammer then flies the rest of the way.
          if (Math.hypot(x - player.position.x, z - player.position.z) > player.radius + 0.6) {
            setPhase(hammer, 'returning', state.timeSeconds);
          } else {
            state.entities.delete(hammer.id);
            player.nextThrowTick = cooldownUntil(player, state.tick, throwCooldownTicks);
          }
        }
      }
      if (field) updateField(field, player, dt, context);
    },
  },
  views: { hammer: createHammerView, 'electric-field': createElectricFieldView },
};

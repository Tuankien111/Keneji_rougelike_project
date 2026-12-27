import { arenaConfig, simulationConfig } from '../game/config';
import { getCombatHealth } from '../game/combat';
import { bounded, offset } from './earth-wall';
import type { GameContext, GameEntity, GameModule, GroundPoint } from '../game/contracts';
import { directDamage } from '../game/elements';
import { firstObstacleContact, getObstacles, moveAgainstObstacles, pointAlong } from '../game/obstacles';
import { canUsePrimary, getPlayer } from './player';
import type { PlayerEntity } from './player';

type Feather = {
  id: string; position: GroundPoint; angle: number; phase: 'out' | 'waiting' | 'back';
  damage: number;
  legStart: number;
};
const tornadoRange = 10;
const travelTicks = 40;
const fadeTicks = 10;
type Tornado = {
  id: string; start: number; end: number; position: GroundPoint; angle: number;
  carried: Map<GameEntity, { start: number; phase: number }>;
};

export function createWing() {
  return {
    tornadoes: [] as Tornado[], flap: -Infinity, bufferedDash: null as GroundPoint | null,
    spent: 0, feathers: [] as Feather[], pressed: null as number | null, nextShot: 0, serial: 0,
  };
}
export type Wing = ReturnType<typeof createWing>;
export const capacity = 8;
export const featherSpacing = 0.15;
// Eight hits share the previous full volley's power (six times 20 before hero modifiers).
const featherPower = 6 * 20 / capacity;
export const readyFeathers = (wing: Wing) => capacity - wing.spent - wing.feathers.length;
export const chargeSize = (wing: Wing, tick: number) => Math.min(readyFeathers(wing),
  1 + Math.floor((tick - (wing.pressed ?? tick)) * simulationConfig.stepSeconds / 0.25));

function release(player: PlayerEntity, context: GameContext, aim: GroundPoint | null, normal: boolean) {
  const wing = player.wing!;
  const { tick } = context.state;
  if (wing.pressed === null) return;
  const count = normal ? Math.min(1, readyFeathers(wing)) : chargeSize(wing, tick);
  wing.pressed = null;
  if (!count || !canUsePrimary(player, tick) || (normal && tick < wing.nextShot)) return;
  const origin = player.position;
  const facing = aim && (aim.x !== origin.x || aim.z !== origin.z)
    ? Math.atan2(aim.x - origin.x, aim.z - origin.z) : player.facing;
  const damage = directDamage(player.hero, featherPower, normal);
  for (let i = 0; i < count; i++) {
    wing.feathers.push({
      id: 'quill-' + ++wing.serial, position: { ...origin }, phase: 'out', legStart: tick,
      angle: facing + (i - (count - 1) / 2) * featherSpacing,
      damage,
    });
  }
  wing.nextShot = tick + Math.ceil(13 / (normal ? player.hero!.haste : 1));
}

function endLeg(f: Feather, context: GameContext) {
  context.dispatch({ type: 'attack-ended', attackId: f.id + '-' + f.phase });
}

export function windDashReady(p: PlayerEntity, tick: number) {
  const start = p.dash.lastStartTick;
  return !!p.wing && !p.wing.bufferedDash && p.wing.flap < start && tick >= start && tick <= start + 27;
}

function launch(p: PlayerEntity, tick: number, aim: GroundPoint) {
  const wing = p.wing!;
  const dx = aim.x - p.position.x, dz = aim.z - p.position.z;
  const angle = dx || dz ? Math.atan2(dx, dz) : p.facing;
  wing.bufferedDash = null;
  wing.flap = tick;
  wing.tornadoes.push({
    id: 'tornado:' + ++wing.serial, start: tick, end: tick + travelTicks + fadeTicks, position: p.position,
    angle, carried: new Map(),
  });
}

function advanceTornadoes(ctx: GameContext, player: PlayerEntity) {
  const wing = player.wing!;
  const { state } = ctx;
  const obstacles = getObstacles(state);
  for (const storm of wing.tornadoes) {
    const from = storm.position;
    if (state.tick < storm.end - fadeTicks) {
      const next = offset(from, storm.angle, tornadoRange / travelTicks);
      const to = moveAgainstObstacles(from, bounded(next, state), 0.15, obstacles);
      storm.position = to;
      if (to.x !== next.x || to.z !== next.z) storm.end = state.tick + 1 + fadeTicks;
      ctx.dispatch({ type: 'attack', attack: {
        id: storm.id, sourceId: player.id, delivery: 'tornado', damage: 0, impact: 'heavy',
        area: { shape: 'capsule', from, to, radius: 1.25 }, lift: 0.6, stunSeconds: 0.6,
      } });
      if (state.tick + 1 === storm.end - fadeTicks) ctx.dispatch({ type: 'attack-ended', attackId: storm.id });
    }
    for (const [enemy, { start, phase }] of storm.carried) {
      const age = state.tick - start;
      if (age > 30 || !getCombatHealth(enemy)?.hp || state.entities.get(enemy.id) !== enemy) {
        storm.carried.delete(enemy);
        continue;
      }
      const orbit = offset(storm.position, storm.angle + phase + age * 0.27, 0.53);
      const dest = pointAlong(enemy.position, bounded(orbit, state, enemy.radius), 0.36);
      enemy.position = moveAgainstObstacles(enemy.position, dest, enemy.radius, obstacles);
    }
  }
  wing.tornadoes = wing.tornadoes.filter(s => s.end > state.tick);
}

export const windSimulation: GameModule = {
  command(cmd, context) {
    const { state } = context;
    const player = getPlayer(state);
    const wing = player?.wing;
    if (!player || !wing) return;
    if (cmd.type === 'dash' && player.dash.lastStartTick === state.tick) {
      wing.pressed = null;
      wing.bufferedDash = null;
    }
    if (cmd.type === 'secondary') {
      // Feathers left in another room have no return path through this arena.
      wing.spent = 0;
      for (const f of wing.feathers) {
        if (f.phase === 'back') continue;
        if (f.phase === 'out') endLeg(f, context);
        // All paths in this recall share one hit record per target.
        f.id = 'recall-' + wing.serial;
        f.phase = 'back';
        f.legStart = state.tick;
      }
    }
    if (cmd.type !== 'primary') return;
    if (cmd.phase === 'pressed') {
      if (windDashReady(player, state.tick) || (readyFeathers(wing) && canUsePrimary(player, state.tick))) {
        wing.pressed ??= state.tick;
      }
    } else if (cmd.phase === 'cancelled') wing.pressed = null;
    else if (cmd.phase === 'released') {
      if (cmd.gesture === 'tap' && wing.pressed !== null && windDashReady(player, wing.pressed)) {
        wing.pressed = null;
        const aim = cmd.aim ?? offset(player.position, player.facing, 10);
        if (canUsePrimary(player, state.tick)) launch(player, state.tick, aim);
        else wing.bufferedDash = aim;
      } else release(player, context, cmd.aim, cmd.gesture === 'tap');
    }
  },
  event(event, { state }) {
    const player = getPlayer(state);
    const wing = player?.wing;
    if (!player || !wing) return;
    if (event.type === 'input-cancelled' ||
        (event.type === 'hit' && event.targetId === player.id && event.impact === 'heavy')) {
      wing.pressed = null;
      wing.bufferedDash = null;
    }
    if (event.type === 'hit' && event.sourceId === player.id && event.stunSeconds > 0) {
      const target = state.entities.get(event.targetId);
      if (target && target.kind !== 'egg' && target.kind !== 'boss') {
        const storm = wing.tornadoes.find(s => s.id === event.attackId);
        if (storm) storm.carried.set(target, { start: state.tick, phase: storm.carried.size * 2.4 });
      }
    }
  },
  step(dt, context) {
    const { state } = context;
    const player = getPlayer(state);
    const wing = player?.wing;
    if (!player || !wing) return;
    if (wing.bufferedDash && canUsePrimary(player, state.tick)) launch(player, state.tick, wing.bufferedDash);
    if (wing.tornadoes.length) advanceTornadoes(context, player);
    if (wing.pressed !== null && (state.tick - wing.pressed) * simulationConfig.stepSeconds >= 2) {
      release(player, context, state.aim, false);
    }
    if (!wing.feathers.length) return;
    const bounds = state.bounds ?? arenaConfig;
    const obstacles = getObstacles(state);
    for (let i = wing.feathers.length - 1; i >= 0; i--) {
      const f = wing.feathers[i];
      if (f.phase === 'waiting') continue;
      const from = f.position;
      const back = f.phase === 'back';
      const dx = player.position.x - from.x, dz = player.position.z - from.z;
      if (back) f.angle = Math.atan2(dx, dz);
      const step = (back ? 26 : 24) * dt;
      const vx = Math.sin(f.angle) * step, vz = Math.cos(f.angle) * step;
      const end = { x: from.x + vx, z: from.z + vz };
      const edge = (pos: number, delta: number, bound: number) =>
        Math.abs(delta) < 1e-9 ? Infinity : (Math.sign(delta) * bound - pos) / delta;
      const fraction = back ? Math.hypot(dx, dz) / step : Math.min(
        edge(from.x, vx, bounds.halfWidth), edge(from.z, vz, bounds.halfDepth),
        firstObstacleContact(from, end, 0.08, obstacles)?.fraction ?? Infinity);
      f.position = pointAlong(from, end, Math.max(0, Math.min(1, fraction)));
      context.dispatch({ type: 'attack', attack: {
        id: f.id + '-' + f.phase, sourceId: player.id, impact: 'light', delivery: 'feather',
        area: { shape: 'capsule', from, to: f.position, radius: 0.13 }, damage: back ? 0 : f.damage,
        ...(back && { lift: 0.24, stunSeconds: 0.24 }),
      } });
      if (fraction <= 1) {
        if (back) {
          wing.feathers.splice(i, 1);
          if (!wing.feathers.some(other => other.id === f.id)) endLeg(f, context);
        } else {
          endLeg(f, context);
          f.phase = 'waiting';
        }
      }
    }
  },
};

import { arenaConfig, simulationConfig } from '../game/config';
import type { GameContext, GameModule, GroundPoint } from '../game/contracts';
import { directDamage } from '../game/elements';
import { firstObstacleContact, getObstacles, pointAlong } from '../game/obstacles';
import { canUsePrimary, getPlayer } from './player';
import type { PlayerEntity } from './player';

type Feather = {
  id: string; position: GroundPoint; angle: number; phase: 'out' | 'waiting' | 'back';
  damage: number;
  legStart: number;
};
export function createWing() {
  return { feathers: [] as Feather[], pressed: null as number | null, nextShot: 0, serial: 0 };
}
export type Wing = ReturnType<typeof createWing>;
export const capacity = 8;
export const featherSpacing = 0.15;
// Eight hits share the previous full volley's power (six times 20 before hero modifiers).
const featherPower = 6 * 20 / capacity;
export const readyFeathers = (wing: Wing) => capacity - wing.feathers.length;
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

export const windSimulation: GameModule = {
  command(cmd, context) {
    const { state } = context;
    const player = getPlayer(state);
    const wing = player?.wing;
    if (!player || !wing) return;
    if (cmd.type === 'secondary') {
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
      if (readyFeathers(wing) && canUsePrimary(player, state.tick)) wing.pressed ??= state.tick;
    } else if (cmd.phase === 'cancelled') wing.pressed = null;
    else if (cmd.phase === 'released') release(player, context, cmd.aim, cmd.gesture === 'tap');
  },
  event(event, { state }) {
    const player = getPlayer(state);
    if (player?.wing && (event.type === 'input-cancelled' || event.type === 'dash-started' ||
        (event.type === 'hit' && event.targetId === player.id && event.impact === 'heavy'))) player.wing.pressed = null;
  },
  step(dt, context) {
    const { state } = context;
    const player = getPlayer(state);
    const wing = player?.wing;
    if (!player || !wing) return;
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

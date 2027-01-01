import { getCombatHealth } from '../game/combat';
import type { GameContext, GameEntity, GameModule, GameState, GroundPoint } from '../game/contracts';
import { directDamage } from '../game/elements';
import type { Form } from '../game/elements';
import { getObstacles, moveAgainstObstacles } from '../game/obstacles';
import { isMeleeActive } from './attacks';
import { bonusFromMana, channelTicks, igniteStrong } from './casting';
import { bounded, isHeavy, offset } from './ground-motion';
import { canUsePrimary, cooldownUntil, getPlayer, spendMana } from './player';
import type { PlayerEntity } from './player';
import { recallFeathers } from './wind';

/** Galacier keeps its Frost domain in the caster module. Every other element shares this life cycle. */
export type UltiForm = Exclude<Form, 'ice'>;
export const ultiCooldown = 1800;
export const ultiNames: Record<Form, string> = {
  storm: 'Lôi Phạt', grass: 'Rừng Gai Cổ', earth: 'Sơn Băng', wind: 'Nhãn Bão', fire: 'Nhật Trụy', ice: 'Băng vực',
};
// Ratios scale the power fixed at release: base damage plus the Mana (or armor) bonus.
export const ultiSkill = {
  storm: { ticks: 360, gap: 24, range: 15, radius: 1.6, ratio: 1, stun: .25, finalRadius: 3.6, finalRatio: 3, finalStun: 1 },
  grass: { ticks: 420, gap: 30, radius: 6, ratio: .9, root: 1.5 },
  earth: { ticks: 300, gap: 30, count: 8, fall: 26, range: 15, radius: 2.6, ratio: 2, stun: .75, finalFall: 44, finalRadius: 6, finalRatio: 4 },
  wind: { ticks: 360, gap: 15, radius: 3.2, ratio: 2.2, pullRadius: 7.5, pull: 4.2, speed: 3.6 },
  fire: { range: 12, fall: 48, radius: 5.5, ratio: 5, burnTicks: 360, gap: 30, groundRatio: .8 },
} as const;

/** A blow that lands at `at`. The view draws the fall from `start` and the burst after `at`. */
export type UltiBlow = { center: GroundPoint; radius: number; start: number; at: number; final: boolean };
export interface UltiCast {
  form: UltiForm; start: number; end: number; power: number;
  center: GroundPoint; blows: UltiBlow[]; hits: Map<GameEntity, number>;
}
export function createUlti(form: UltiForm) {
  return { form, channel: null as number | null, ready: 0, serial: 0, cast: null as UltiCast | null };
}
export type Ulti = ReturnType<typeof createUlti>;
const burstTicks = 34;

export function usesMana(player: PlayerEntity) {
  return player.armor === undefined && !player.wing;
}

export function canChannel(player: PlayerEntity, { tick }: GameState) {
  const { ulti, fighter } = player;
  return !!ulti && ulti.channel === null && tick >= ulti.ready && (!ulti.cast || !!player.training) &&
    (!usesMana(player) || player.energy > 0) && canUsePrimary(player, tick) &&
    !fighter?.rush && !fighter?.quake && !fighter?.storm;
}

function living(state: GameState) {
  return [...state.entities.values()].filter(entity =>
    entity.kind !== 'player' && entity.kind !== 'obstacle' && !!getCombatHealth(entity)?.hp);
}

const gap = (a: GroundPoint, b: GroundPoint) => Math.hypot(a.x - b.x, a.z - b.z);

/** Spread blows across the group: fewest hits first, then the closest. */
function pick(state: GameState, cast: UltiCast, from: GroundPoint, range: number) {
  let best: GameEntity | undefined;
  for (const enemy of living(state)) {
    if (gap(from, enemy.position) > range) continue;
    if (!best) { best = enemy; continue; }
    const order = (cast.hits.get(enemy) ?? 0) - (cast.hits.get(best) ?? 0);
    if (order < 0 || (!order && gap(from, enemy.position) < gap(from, best.position))) best = enemy;
  }
  if (best) cast.hits.set(best, (cast.hits.get(best) ?? 0) + 1);
  return best;
}

function nearest(state: GameState, from: GroundPoint) {
  let best: GameEntity | undefined;
  for (const enemy of living(state)) if (!best || gap(from, enemy.position) < gap(from, best.position)) best = enemy;
  return best;
}

function strike(ctx: GameContext, player: PlayerEntity, center: GroundPoint, radius: number, damage: number, stun = 0, heavy = false) {
  const id = 'ulti:' + ++player.ulti!.serial;
  ctx.dispatch({ type: 'attack', attack: {
    id, sourceId: player.id, origin: center, area: { shape: 'circle', center, radius }, damage,
    impact: heavy ? 'heavy' : 'light', stunSeconds: stun,
  } });
  ctx.dispatch({ type: 'attack-ended', attackId: id });
}

function release(ctx: GameContext, player: PlayerEntity) {
  const ulti = player.ulti!;
  const { state } = ctx;
  const { tick } = state;
  ulti.channel = null;
  if (!canChannel(player, state)) return;
  const { form } = ulti;
  const mana = player.energy;
  let power = directDamage(player.hero, 20);
  if (usesMana(player)) {
    spendMana(player, mana);
    power += bonusFromMana(mana);
  } else if (player.armor !== undefined) {
    player.armor = player.hero!.armor;
    power += bonusFromMana(player.armor);
  }
  ulti.ready = cooldownUntil(player, tick, ultiCooldown);
  let center = player.position;
  if (form === 'fire') {
    const aim = state.aim ?? nearest(state, center)?.position ?? offset(center, player.facing, 5);
    const reach = Math.min(1, ultiSkill.fire.range / (gap(center, aim) || 1));
    center = bounded({ x: center.x + (aim.x - center.x) * reach, z: center.z + (aim.z - center.z) * reach }, state);
  }
  if (form === 'wind') {
    center = bounded(offset(center, player.facing, 3), state);
    recallFeathers(player, ctx);
  }
  const { fire } = ultiSkill;
  const ticks = form === 'fire' ? fire.fall + fire.burnTicks : ultiSkill[form].ticks;
  ulti.cast = { form, start: tick, end: tick + ticks, power, center, blows: [], hits: new Map() };
  if (form === 'fire') ulti.cast.blows.push({ center, radius: fire.radius, start: tick, at: tick + fire.fall, final: true });
}

// Open ground near Keneji keeps the spectacle going while no enemy is in range.
function scatter(player: PlayerEntity, cast: UltiCast, state: GameState, reach: number) {
  const i = cast.blows.length + state.tick;
  return bounded(offset(player.position, i * 2.4, reach * (.4 + .6 * (i * .618 % 1))), state);
}

function advance(ctx: GameContext, player: PlayerEntity, cast: UltiCast) {
  const { state } = ctx;
  const { tick } = state;
  const age = tick - cast.start;
  const last = tick === cast.end;
  // Past the end, only blows already falling still land.
  if (tick <= cast.end) switch (cast.form) {
    case 'storm': {
      const s = ultiSkill.storm;
      if (!last && age % s.gap) break;
      const target = pick(state, cast, player.position, s.range);
      cast.blows.push({ center: target?.position ?? scatter(player, cast, state, 6), start: tick, at: tick,
        radius: last ? s.finalRadius : s.radius, final: last });
      break;
    }
    case 'earth': {
      const s = ultiSkill.earth;
      const index = age / s.gap;
      if (!Number.isInteger(index) || index > s.count) break;
      const final = index === s.count;
      const target = final ? nearest(state, player.position) : pick(state, cast, player.position, s.range);
      cast.blows.push({ center: target?.position ?? scatter(player, cast, state, 6), start: tick,
        at: tick + (final ? s.finalFall : s.fall), radius: final ? s.finalRadius : s.radius, final });
      break;
    }
    case 'grass': {
      const s = ultiSkill.grass;
      if (age % s.gap || last) break;
      const fighter = player.fighter!;
      for (const enemy of living(state)) {
        if (gap(enemy.position, cast.center) > s.radius + enemy.radius) continue;
        // The grove plants seeds, so every whip stroke inside it sets one off.
        fighter.marks.set(enemy, { count: 1, end: tick + 300 });
        enemy.slowUntil = Math.max(enemy.slowUntil ?? 0, state.timeSeconds + .6);
        if (!age && !isHeavy(enemy) && enemy.kind !== 'egg') enemy.rootedUntil = state.timeSeconds + s.root;
      }
      strike(ctx, player, cast.center, s.radius, cast.power * s.ratio);
      break;
    }
    case 'wind': {
      const s = ultiSkill.wind;
      const target = nearest(state, cast.center);
      if (target) {
        const distance = gap(cast.center, target.position);
        const step = Math.min(distance, s.speed / 60);
        if (distance > .05) cast.center = bounded({ x: cast.center.x + (target.position.x - cast.center.x) * step / distance,
          z: cast.center.z + (target.position.z - cast.center.z) * step / distance }, state);
      }
      const walls = getObstacles(state);
      for (const enemy of living(state)) {
        const distance = gap(enemy.position, cast.center);
        if (isHeavy(enemy) || enemy.kind === 'egg' || distance > s.pullRadius || distance < .8) continue;
        const step = s.pull / 60 / distance;
        enemy.position = moveAgainstObstacles(enemy.position, {
          x: enemy.position.x + (cast.center.x - enemy.position.x) * step,
          z: enemy.position.z + (cast.center.z - enemy.position.z) * step }, enemy.radius, walls);
      }
      if (!(age % s.gap) && !last) strike(ctx, player, cast.center, s.radius, cast.power * s.ratio);
      break;
    }
    case 'fire': {
      const s = ultiSkill.fire;
      const burning = age - s.fall;
      if (burning < 0 || burning % s.gap || last) break;
      for (const enemy of living(state)) {
        if (gap(enemy.position, cast.center) <= s.radius + enemy.radius) igniteStrong(player.caster!, enemy, tick);
      }
      if (burning) strike(ctx, player, cast.center, s.radius, cast.power * s.groundRatio);
      break;
    }
  }
  for (const blow of cast.blows) {
    if (blow.at !== tick) continue;
    if (cast.form === 'storm') {
      const s = ultiSkill.storm;
      strike(ctx, player, blow.center, blow.radius, cast.power * (blow.final ? s.finalRatio : s.ratio),
        blow.final ? s.finalStun : s.stun, blow.final);
    } else if (cast.form === 'earth') {
      const s = ultiSkill.earth;
      strike(ctx, player, blow.center, blow.radius, cast.power * (blow.final ? s.finalRatio : s.ratio), s.stun, true);
    } else strike(ctx, player, blow.center, blow.radius, cast.power * ultiSkill.fire.ratio, .5, true);
  }
  cast.blows = cast.blows.filter(blow => tick < blow.at + burstTicks);
}

export const ultiSimulation: GameModule = {
  command(cmd, { state }) {
    const player = getPlayer(state);
    if (cmd.type !== 'zone' || !player?.ulti) return;
    const pressed = player.fighter?.pressed ?? player.wing?.pressed ?? player.caster?.pressed ?? player.primaryPressedTick;
    if (pressed === null && !isMeleeActive(state) && canChannel(player, state)) player.ulti.channel = state.tick;
  },
  event(event, { state }) {
    const player = getPlayer(state);
    if (!player?.ulti) return;
    if (event.type === 'input-cancelled' || event.type === 'dash-started' ||
        (event.type === 'hit' && event.targetId === player.id && event.impact === 'heavy' && player.damageTakenMultiplier === 1)) {
      player.ulti.channel = null;
    }
  },
  step(_dt, ctx) {
    const player = getPlayer(ctx.state);
    const ulti = player?.ulti;
    if (!player || !ulti) return;
    const { tick } = ctx.state;
    if (ulti.channel !== null && tick - ulti.channel >= channelTicks.ice) release(ctx, player);
    const { cast } = ulti;
    if (!cast) return;
    if (tick <= cast.end || cast.blows.length) advance(ctx, player, cast);
    if (tick > cast.end && !cast.blows.length) ulti.cast = null;
  },
};

/** Share of the three-second channel, for whichever module owns it. */
export function ultiProgress(player: PlayerEntity, tick: number) {
  const began = player.ulti?.channel ?? player.caster?.zone ?? null;
  return began === null ? 0 : Math.min(1, (tick - began) / channelTicks.ice);
}

/** Replaces the ordinary hint while the element channels or its Ulti is active. */
export function ultiHint(player: PlayerEntity, { tick }: GameState) {
  const { ulti } = player;
  if (!ulti) return;
  const name = ultiNames[ulti.form];
  if (ulti.channel !== null) return name + ' ' + Math.floor(ultiProgress(player, tick) * 100) + '%';
  if (ulti.cast && tick <= ulti.cast.end) return name + ' · ' + ((ulti.cast.end - tick) / 60).toFixed(1) + ' s';
}

export function ultiCooldownHint(player: PlayerEntity, { tick }: GameState) {
  const ready = player.ulti?.ready ?? player.caster?.zoneReady ?? 0;
  return ready > tick ? ' · F ' + ((ready - tick) / 60).toFixed(1) + ' s' : ' · F sẵn sàng';
}

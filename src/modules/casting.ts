import { primaryHoldSeconds } from './player-input';
import { arenaConfig } from '../game/config';
import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { GameContext, GameEntity, GameModule, GameState, GroundPoint } from '../game/contracts';
import { directDamage, rollDamage } from '../game/elements';
import { circleContact, canShatter, shatterPanel, firstObstacleContact, getObstacles, pointAlong } from '../game/obstacles';
import { canUsePrimary, cooldownUntil, getPlayer, spendMana } from './player';
import type { PlayerEntity } from './player';

type Hook = 'left' | 'right';
type Cast = Hook | 'slam' | 'ridge' | 'bolt' | 'arrow' | 'rain' | 'wave' | 'summon' | 'dragon';
type Zone = { center: GroundPoint; radius: number; start: number; end: number } &
  ({ type: 'slam' | 'dragon'; facing: number } | { type: 'bolt' | 'arrow'; blocked?: boolean });
// Where Pyro's damage landed. Only the view reads these.
type FlameHit = { center: GroundPoint; radius: number; angle: number; strong: boolean; start: number; end: number };
type Sweep = { id: string; start: number; ticks: number; damage: number; critical?: boolean };
export type IceHook = Sweep & { type: Hook; facing: number };
export type IceRidge = Sweep & { scale: number; from: GroundPoint; to: GroundPoint };
export type DragonFlight = Sweep & { slot: number; from: GroundPoint; to: GroundPoint; refunded: number };
export const dragonSkill = {
  count: 3, mana: 30, chargeTicks: 60, cooldown: 600, waitTicks: 600, gapTicks: 16,
  speed: 17, pathRadius: .8, blastRadius: 2.2, manaReturn: .5, maxManaReturn: 15, tailTicks: 28,
} as const;
/** Galacier turns Mana into flat damage for both the Frost domain and the ice dragons. */
export const manaDamage = { perMana: .5, max: 50 } as const;
export const bonusFromMana = (mana: number) => Math.min(manaDamage.max, mana * manaDamage.perMana);
export const ridgeRadius = 0.82;
export const ridgeLife = 36;
export const hookReach = 1.68;
export const hookRadius = 1.14;

export function hookAngle(type: Hook, progress: number) {
  return (type === 'left' ? -1 : 1) * (1.06 - 1.92 * progress);
}

function hookPoint(center: GroundPoint, hook: IceHook, progress: number) {
  const angle = hook.facing + hookAngle(hook.type, progress);
  return { x: center.x + hookReach * Math.sin(angle), z: center.z + hookReach * Math.cos(angle) };
}

const boltSpeed = 21;
export const dashArrow = { speed: 60, radius: 2, direct: 1.5, splash: .6 } as const;
type Spark = { type: 'arrow' | 'bolt'; origin: GroundPoint; position: GroundPoint; angle: number; damage: number; critical?: boolean; end: number };
type Burn = { start: number; next: number; end: number; strongUntil: number };

export function createCaster() {
  return {
    pressed: null as number | null, next: 0, secondary: 0, ultimate: 0, dashUntil: 0, dashSpent: false,
    ring: false,
    rains: [] as { center: GroundPoint; start: number; damage: number }[],
    waves: [] as { center: GroundPoint; radius: number; damage: number; hit: Set<GameEntity> }[],
    zone: null as number | null, zoneReady: 0,
    dragons: null as null | { left: number; start: number; end: number },
    flights: [] as DragonFlight[],
    ridges: [] as IceRidge[],
    get wave() { return this.waves.at(-1) ?? null; },
    get ridge() { return this.ridges.at(-1) ?? null; },
    hook: null as IceHook | null,
    left: true, serial: 0, pose: null as null | { type: Cast; start: number },
    zones: [] as Zone[], hits: [] as FlameHit[], sparks: [] as Spark[], burns: new Map<GameEntity, Burn>(),
  };
}
export type Caster = ReturnType<typeof createCaster>;
export const channelTicks = { ice: 180, fire: 240 };
export const holdThreshold = Math.ceil(primaryHoldSeconds * 60);
export const fireMana = { rain: 15, ring: 30 } as const;
export const rainRadius = 3.15, rainDelay = 24, rainGap = 48, flameRadius = 2.95;

function strike(ctx: GameContext, type: Cast | 'burn', center: GroundPoint, radius: number, damage: number,
  lift = 0, target?: GameEntity, origin?: GroundPoint, critical = false) {
  const player = getPlayer(ctx.state)!;
  const id = type + ':' + ++player.caster!.serial;
  ctx.dispatch({ type: 'attack', attack: {
    id, sourceId: player.id, targetId: target?.id, origin, area: { shape: 'circle', center, radius },
    impact: lift ? 'heavy' : 'light', stunSeconds: lift, lift, damage, critical,
  } });
  ctx.dispatch({ type: 'attack-ended', attackId: id });
}

function point(player: PlayerEntity, aim: GroundPoint | null, range: number, bounds = arenaConfig) {
  const { x, z } = player.position;
  const dx = aim ? aim.x - x : Math.sin(player.facing) * 2;
  const dz = aim ? aim.z - z : Math.cos(player.facing) * 2;
  const k = Math.min(1, range / (Math.hypot(dx, dz) || 1));
  return {
    x: Math.max(-bounds.halfWidth, Math.min(bounds.halfWidth, x + dx * k)),
    z: Math.max(-bounds.halfDepth, Math.min(bounds.halfDepth, z + dz * k)),
  };
}

export function canOpenZone(player: PlayerEntity, c: Caster, { tick, frost }: GameState) {
  return tick >= c.zoneReady && player.energy > 0 && (!frost || !!player.training);
}

function openZone(player: PlayerEntity, c: Caster, state: GameState) {
  const { tick } = state;
  if (!canOpenZone(player, c, state) || !canUsePrimary(player, tick)) return;
  const mana = player.energy;
  spendMana(player, mana);
  state.frost = { start: tick, end: tick + 600, bonus: bonusFromMana(mana), slow: 0.3 };
  c.zoneReady = cooldownUntil(player, tick, 600);
  // Waiting dragons would otherwise bypass the Omega lock during the domain.
  c.dragons = null;
  c.next = tick;
  c.pose = { type: 'slam', start: tick };
}

export function canSummonDragons(player: PlayerEntity, c: Caster, { tick, frost }: GameState) {
  return !frost && tick >= c.ultimate && player.energy >= dragonSkill.mana;
}

function summonDragons(player: PlayerEntity, c: Caster, state: GameState) {
  const { tick } = state;
  if (!canSummonDragons(player, c, state) || !canUsePrimary(player, tick)) return;
  spendMana(player, dragonSkill.mana);
  c.ultimate = cooldownUntil(player, tick, dragonSkill.cooldown);
  c.dragons = { left: dragonSkill.count, start: tick, end: tick + dragonSkill.waitTicks };
  c.pose = { type: 'summon', start: tick };
}

function launchDragon(player: PlayerEntity, c: Caster, tick: number, to: GroundPoint) {
  const dragons = c.dragons!;
  const from = player.position;
  const hero = player.hero!;
  const { damage, critical } = rollDamage(hero, 20);
  c.flights.push({ id: 'dragon:' + ++c.serial, slot: dragonSkill.count - dragons.left, start: tick, from, to, refunded: 0,
    ticks: Math.max(6, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / dragonSkill.speed * 60)),
    damage: damage + bonusFromMana(hero.mana) * (critical ? hero.cd : 1), critical });
  c.next = tick + dragonSkill.gapTicks;
  c.pose = { type: 'dragon', start: tick };
  if (!--dragons.left) c.dragons = null;
}

function cast(ctx: GameContext, action: 'tap' | 'secondary', aim: GroundPoint | null, pressedAt = ctx.state.tick) {
  const { state } = ctx;
  const { tick, frost } = state;
  const player = getPlayer(state)!;
  const c = player.caster!;
  if (!canUsePrimary(player, tick) || c.zone !== null) return;
  const hero = player.hero!;
  const ice = hero.form === 'ice';
  const target = point(player, aim, ice ? 13 : 48, state.bounds);
  const fury = frost && tick < frost.end ? frost : undefined;
  const base = directDamage(hero, 20) + (fury?.bonus ?? 0);

  if (action === 'secondary') {
    if (tick < c.secondary || c.pressed !== null) return;
    if (ice) {
      c.secondary = cooldownUntil(player, tick, 180);
      const from = player.position;
      const distance = Math.hypot(target.x - from.x, target.z - from.z);
      c.pose = { type: 'ridge', start: tick };
      c.ridges.push({ id: 'ridge:' + ++c.serial, start: tick, from, to: target,
        ticks: Math.max(1, Math.ceil(distance / 0.85)), scale: fury ? 1.5 : 1, damage: fury ? base : base * 0.45 });
    } else if (player.energy >= fireMana.rain) {
      spendMana(player, fireMana.rain);
      c.secondary = cooldownUntil(player, tick, 240);
      c.rains.push({ center: target, start: tick, damage: base * 0.65 });
      c.pose = { type: 'rain', start: tick };
    }
    return;
  }
  const dashEnd = player.dash.endTick;
  const followUp = !c.dashSpent && (pressedAt < c.dashUntil || (dashEnd !== null && pressedAt === dashEnd));
  if (!followUp && tick < c.next) return;
  if (!followUp && c.dragons) {
    launchDragon(player, c, tick, target);
    return;
  }
  c.next = tick + Math.ceil((ice ? 22 : 19) / (hero.haste * (fury ? 2 : 1)));
  const arrow = followUp && !ice;
  const critical = !arrow && Math.random() * 100 < hero.cr;
  const damage = base * (critical ? hero.cd : 1);
  const dx = target.x - player.position.x, dz = target.z - player.position.z;
  const facing = dx || dz ? Math.atan2(dx, dz) : player.facing;
  if (followUp) {
    c.dashSpent = true;
    c.dashUntil = 0;
  }
  if (followUp && ice) {
    const radius = 2.4;
    c.pose = { type: 'slam', start: tick };
    c.zones.push({ type: 'slam', center: player.position, facing, radius, start: tick, end: tick + 31 });
    strike(ctx, 'slam', player.position, radius, damage * 1.25, .55, undefined, undefined, critical);
  } else if (ice) {
    const type = c.left ? 'left' : 'right';
    c.pose = { type, start: tick };
    c.hook = { type, id: type + ':' + ++c.serial, start: tick, damage, critical,
      ticks: Math.min(8, c.next - tick), facing };
    c.left = !c.left;
  } else {
    const type = arrow ? 'arrow' : 'bolt';
    c.pose = { type, start: tick };
    c.sparks.push({ type, origin: player.position, position: player.position, angle: facing,
      damage: arrow ? base : damage * 0.65, critical, end: tick + 130 });
  }
}

// Consecutive capsules share one hit record, even when the ridge is several metres long.
function iceStep(ctx: GameContext, player: PlayerEntity, c: Caster) {
  const tick = ctx.state.tick;
  function sweep(move: Sweep, from: GroundPoint, to: GroundPoint, radius: number, lift = 0, origin?: GroundPoint) {
    ctx.dispatch({ type: 'attack', attack: {
      id: move.id, sourceId: player.id, origin, area: { shape: 'capsule', from, to, radius },
      impact: lift ? 'heavy' : 'light', damage: move.damage, critical: move.critical, stunSeconds: lift, lift,
    } });
    if (tick - move.start + 1 === move.ticks) ctx.dispatch({ type: 'attack-ended', attackId: move.id });
  }
  const hook = c.hook;
  if (hook) {
    const elapsed = tick - hook.start;
    if (elapsed < hook.ticks) {
      sweep(hook, hookPoint(player.position, hook, elapsed / hook.ticks),
        hookPoint(player.position, hook, (elapsed + 1) / hook.ticks), hookRadius);
    } else if (elapsed >= hook.ticks + 6) c.hook = null;
  }
  for (const ridge of c.ridges) {
    const elapsed = tick - ridge.start;
    if (elapsed < ridge.ticks) {
      sweep(ridge, pointAlong(ridge.from, ridge.to, elapsed / ridge.ticks),
        pointAlong(ridge.from, ridge.to, (elapsed + 1) / ridge.ticks), ridgeRadius * ridge.scale, 0.55, ridge.from);
    }
  }
  for (const dragon of c.flights) {
    const elapsed = tick - dragon.start;
    if (elapsed >= dragon.ticks) continue;
    const attack = { id: dragon.id, sourceId: player.id, origin: dragon.from, impact: 'light', damage: dragon.damage, critical: dragon.critical } as const;
    const from = pointAlong(dragon.from, dragon.to, elapsed / dragon.ticks);
    const to = pointAlong(dragon.from, dragon.to, (elapsed + 1) / dragon.ticks);
    ctx.dispatch({ type: 'attack', attack: { ...attack, area: { shape: 'capsule', from, to, radius: dragonSkill.pathRadius } } });
    if (elapsed + 1 < dragon.ticks) continue;
    // The blast shares the flight's hit record, so each enemy takes one hit per dragon.
    ctx.dispatch({ type: 'attack', attack: { ...attack, area: { shape: 'circle', center: to, radius: dragonSkill.blastRadius } } });
    ctx.dispatch({ type: 'attack-ended', attackId: dragon.id });
    c.zones.push({ type: 'dragon', center: to, radius: dragonSkill.blastRadius, start: tick, end: tick + 34,
      facing: Math.atan2(dragon.to.x - dragon.from.x, dragon.to.z - dragon.from.z) });
  }
  if (c.flights.length) c.flights = c.flights.filter(dragon => tick - dragon.start < dragon.ticks + dragonSkill.tailTicks);
  if (c.dragons && tick >= c.dragons.end) c.dragons = null;
  if (c.ridges.length) c.ridges = c.ridges.filter(ridge => tick - ridge.start < ridge.ticks + ridgeLife);
}

const omegaBurnTicks = 120;
// Shares of Pyro's base damage dealt by each half-second pulse.
export const burnPower = { normal: 1.3, strong: 1.3 * 1.75 } as const;
function ignite(c: Caster, enemy: GameEntity, tick: number, source: 'ring' | 'wave' | 'bolt' | 'rain') {
  const prev = c.burns.get(enemy);
  const end = tick + (source === 'wave' || source === 'ring' ? omegaBurnTicks : 180);
  c.burns.set(enemy, { start: prev?.start ?? tick, next: prev?.next ?? tick + 30, end: Math.max(end, prev?.end ?? 0),
    strongUntil: source === 'wave' ? end : prev?.strongUntil ?? 0 });
  enemy.burningUntil = Math.max(enemy.burningUntil ?? 0, end / 60);
}

/** Pyro's sun leaves the same strong burn as a released ring of fire. */
export const igniteStrong = (c: Caster, enemy: GameEntity, tick: number) => ignite(c, enemy, tick, 'wave');

function openRing(p: PlayerEntity, c: Caster, tick: number) {
  if (c.ring || tick < c.ultimate || p.energy < fireMana.ring || !canUsePrimary(p,tick)) return;
  spendMana(p, fireMana.ring);
  c.ring = true;
}

function closeRing(p: PlayerEntity, c: Caster, tick: number, release: boolean) {
  if (!c.ring) return;
  c.ring = false;
  c.ultimate = cooldownUntil(p, tick, 420);
  // Dash starts immediately, but its cancellation event arrives at the end of the tick.
  if (!release || !canUsePrimary(p, tick)) return;
  c.pose = { type: 'wave', start: tick };
  c.waves.push({ center: { ...p.position }, radius: flameRadius, damage: directDamage(p.hero, 20) * 1.4, hit: new Set() });
}

// Resolve the earliest point on this tick's path, independently of entity insertion order.
function arrowHit(ctx: GameContext, c: Caster, from: GroundPoint, to: GroundPoint, base: number) {
  const { tick, entities } = ctx.state;
  let first: GameEntity | undefined;
  let fraction = Infinity;
  const delta = { x: to.x - from.x, z: to.z - from.z };
  for (const enemy of entities.values()) {
    if (enemy.kind === 'player' || !getCombatHealth(enemy)?.hp) continue;
    const origin = { x: from.x - enemy.position.x, z: from.z - enemy.position.z };
    const t = circleContact(origin, delta, enemy.radius + .12);
    if (t <= 1 && t < fraction) {
      first = enemy;
      fraction = t;
    }
  }
  if (!first) return false;
  const center = { ...first.position }, radius = dashArrow.radius;
  c.zones.push({ type: 'arrow', center, radius, start: tick, end: tick + 19 });
  strike(ctx, 'arrow', center, .12, base * dashArrow.direct, 0, first, from);
  for (const enemy of entities.values()) {
    if (enemy === first || enemy.kind === 'player' || !getCombatHealth(enemy)?.hp) continue;
    if (attackOverlaps({ shape: 'circle', center, radius }, enemy)) {
      strike(ctx, 'arrow', center, radius, base * dashArrow.splash, 0, enemy, center);
    }
  }
  return true;
}

function fireStep(ctx: GameContext, c: Caster, dt: number) {
  const { state } = ctx;
  const tick = state.tick;
  const bounds = state.bounds ?? arenaConfig;
  const p = getPlayer(state)!;
  for (const rain of c.rains) {
    const age = tick - rain.start;
    if (age === rainDelay || age === rainDelay + rainGap) strike(ctx, 'rain', rain.center, rainRadius, rain.damage);
  }
  if (c.rains.length) c.rains = c.rains.filter(rain => tick - rain.start <= rainDelay + rainGap + 24);
  if (c.ring || c.waves.length) {
    for (const enemy of state.entities.values()) {
      if (enemy === p || !getCombatHealth(enemy)?.hp) continue;
      if (c.ring) {
        if (Math.hypot(enemy.position.x - p.position.x, enemy.position.z - p.position.z) <= flameRadius + enemy.radius)
          ignite(c, enemy, tick, 'ring');
      }
      for (const wave of c.waves) {
        if (wave.hit.has(enemy)) continue;
        const d = Math.hypot(enemy.position.x - wave.center.x, enemy.position.z - wave.center.z);
        const inner = wave.radius === flameRadius ? 0 : wave.radius - 0.65;
        if (d + enemy.radius >= inner && d - enemy.radius <= wave.radius) {
          wave.hit.add(enemy);
          strike(ctx, 'wave', enemy.position, 0.1, wave.damage, 0, enemy, wave.center);
        }
      }
    }
    c.waves = c.waves.filter(wave => {
      wave.radius += 24 * dt;
      const reach = Math.hypot(bounds.halfWidth + Math.abs(wave.center.x), bounds.halfDepth + Math.abs(wave.center.z));
      return wave.radius <= reach + 1;
    });
  }
  c.sparks = c.sparks.filter(spark => {
    const from = spark.position;
    const distance = (spark.type === 'arrow' ? dashArrow.speed : boltSpeed) * dt;
    const end = { x: from.x + Math.sin(spark.angle) * distance, z: from.z + Math.cos(spark.angle) * distance };
    const block = firstObstacleContact(from, end, 0.12, getObstacles(state));
    const to = spark.position = pointAlong(from, end, block?.fraction ?? 1);
    // Keep a short visual at the contact point even if the projectile and target disappear this tick.
    const burst = (blocked = false) => c.zones.push({ type: 'bolt', center: to, radius: 1.42, start: tick, end: tick + 26, blocked });
    if (spark.type === 'arrow') {
      if (arrowHit(ctx, c, from, to, spark.damage)) return false;
    } else {
      for (const enemy of state.entities.values()) {
        if (enemy.kind === 'player' || !getCombatHealth(enemy)?.hp ||
            !attackOverlaps({ shape: 'capsule', from, to, radius: 0.18 }, enemy)) continue;
        burst();
        strike(ctx, 'bolt', enemy.position, 0.2, spark.damage, 0, enemy, from, spark.critical);
        return false;
      }
    }
    if (block) {
      if (canShatter(block.obstacle)) shatterPanel(state, block.obstacle);
      burst(true);
    }
    return !block && tick < spark.end && Math.abs(to.x) < bounds.halfWidth && Math.abs(to.z) < bounds.halfDepth;
  });
  for (const [target, burn] of c.burns) {
    const hp = getCombatHealth(target);
    if (tick > burn.end || !hp?.hp || state.entities.get(target.id) !== target) {
      c.burns.delete(target);
      continue;
    }
    if (tick >= burn.next) {
      // Refreshing a burn never postpones its tick or creates a second damage stream.
      burn.next += 30;
      // An existing burn due on the exact impact tick is still the previous pulse.
      const empowered = tick > burn.strongUntil - omegaBurnTicks && tick <= burn.strongUntil;
      const damage = directDamage(p.hero, 20) * (empowered ? burnPower.strong : burnPower.normal);
      strike(ctx, 'burn', target.position, 0.1, damage, 0, target);
    }
  }
}

export const casting: GameModule = {
  command(cmd, ctx) {
    const p = getPlayer(ctx.state);
    const c = p?.caster;
    if (!p || !c) return;
    const tick = ctx.state.tick;
    if (cmd.type === 'zone' && p.hero?.form === 'ice' && c.zone === null && c.pressed === null &&
      canUsePrimary(p, tick) && canOpenZone(p, c, ctx.state)) c.zone = tick;
    if (cmd.type === 'secondary') cast(ctx, 'secondary', cmd.aim);
    if (cmd.type !== 'primary') return;
    if (cmd.phase === 'pressed') {
      if (canUsePrimary(p, tick) && c.zone === null) c.pressed = tick;
    } else {
      const began = c.pressed;
      c.pressed = null;
      if (began === null) return;
      if (cmd.phase !== 'released') {
        closeRing(p,c,tick,false);
        return;
      }
      if (cmd.gesture === 'tap' && !c.ring) cast(ctx, 'tap', cmd.aim, began);
      else if (p.hero?.form === 'fire') {
        openRing(p,c,tick);
        closeRing(p,c,tick,true);
      } else if (tick - began >= dragonSkill.chargeTicks) summonDragons(p, c, ctx.state);
    }
  },
  event(event, { state }) {
    const p = getPlayer(state);
    const c = p?.caster;
    if (!p || !c) return;
    if (event.type === 'dash-started' && event.entityId === p.id) {
      c.dashSpent = false;
      c.dashUntil = 0;
    }
    if (event.type === 'dash-ended' && event.entityId === p.id && !c.dashSpent) c.dashUntil = state.tick + 15;
    if (event.type === 'input-cancelled' || event.type === 'dash-started' ||
      (event.type === 'hit' && event.targetId === p.id && event.impact === 'heavy' && p.damageTakenMultiplier === 1)) {
      c.pressed = c.zone = null;
      closeRing(p,c,state.tick,false);
    }
    if (event.type !== 'hit' || event.sourceId !== p.id || event.damage <= 0) return;
    const dragon = c.flights.find(flight => flight.id === event.attackId);
    if (dragon) {
      // Only a killing blow returns Mana, and one dragon shares its limit across every enemy it defeats.
      if (getCombatHealth(state.entities.get(event.targetId))?.hp !== 0) return;
      const mana = Math.min(dragonSkill.maxManaReturn - dragon.refunded, event.damage * dragonSkill.manaReturn);
      dragon.refunded += mana;
      p.energy = Math.min(p.maxEnergy, p.energy + mana);
      return;
    }
    if (p.hero?.form !== 'fire') return;
    const type = event.attackId.split(':')[0];
    if (type !== 'bolt' && type !== 'rain' && type !== 'wave' && type !== 'arrow') return;
    const enemy = state.entities.get(event.targetId);
    if (!enemy) return;
    const { tick } = state;
    // A Dash arrow strikes its main target before the splash reaches anyone else.
    const strong = type === 'wave' || (type === 'arrow' && !c.hits.some(hit => hit.strong && hit.start === tick));
    c.hits.push({ center: { ...enemy.position }, radius: enemy.radius, strong, start: tick, end: tick + (strong ? 27 : 17),
      angle: Math.atan2(enemy.position.x - p.position.x, enemy.position.z - p.position.z) });
    if (type === 'arrow') return;
    ignite(c, enemy, state.tick, type);
    p.energy = Math.min(p.maxEnergy, p.energy + 3);
  },
  step(dt, ctx) {
    const { state } = ctx;
    const p = getPlayer(state);
    const c = p?.caster;
    if (!p || !c) return;
    if (state.frost && state.tick >= state.frost.end) delete state.frost;
    if (state.frost) state.frost.slow = 0.3 + 0.6 * (state.tick - state.frost.start) / 599;
    const ice = p.hero?.form === 'ice';
    if (!ice && c.pressed !== null && state.tick - c.pressed >= holdThreshold) openRing(p,c,state.tick);
    if (c.zone !== null && state.tick - c.zone >= channelTicks.ice) {
      c.zone = null;
      openZone(p, c, state);
    }
    if (c.pressed !== null && state.tick - c.pressed >= (ice ? dragonSkill.chargeTicks : channelTicks.fire)) {
      c.pressed = null;
      if (ice) summonDragons(p, c, state);
      else closeRing(p,c,state.tick,true);
    }
    c.zones = c.zones.filter(zone => zone.end > state.tick);
    c.hits = c.hits.filter(hit => hit.end > state.tick);
    if (ice) iceStep(ctx, p, c);
    else fireStep(ctx, c, dt);
  },
};

export function castHint(p: PlayerEntity, state: GameState) {
  const c = p.caster!;
  const ice = p.hero?.form === 'ice';
  const duration = ice ? dragonSkill.chargeTicks : channelTicks.fire;
  const time = (until: number) => ((until - state.tick) / 60).toFixed(1);
  if (c.zone !== null) return 'Băng vực ' + Math.floor((state.tick - c.zone) * 100 / channelTicks.ice) + '%';
  if (c.pressed !== null) {
    if (ice && state.frost) return 'Khóa gọi rồng trong Băng vực';
    if (c.ring) return 'Vòng lửa · Thả để quét · ' + time(c.pressed + channelTicks.fire) + ' s';
    if (c.ultimate > state.tick) return 'Hồi chiêu · ' + time(c.ultimate) + ' s';
    if (p.energy < (ice ? dragonSkill.mana : fireMana.ring)) return 'Thiếu Mana';
    return (ice ? 'Gọi rồng ' : 'Vòng lửa ') + Math.floor((state.tick - c.pressed) * 100 / duration) + '%';
  }
  if (c.dragons) return 'Trái · Phóng rồng · Còn ' + c.dragons.left + '/' + dragonSkill.count;
  if (state.frost) return 'Cuồng nộ ' + time(state.frost.end) + ' s · +' + state.frost.bonus.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' DMG';
  if (c.dashUntil > state.tick) return ice ? 'Chạm trái · Đập đất' : 'Chạm trái · Tên lửa';
  return (c.secondary > state.tick ? 'Phải ' + time(c.secondary) + ' s' : 'Phải sẵn sàng') +
    (c.ultimate > state.tick ? ' · Giữ ' + time(c.ultimate) + ' s' : ' · Giữ sẵn sàng') +
    (ice ? c.zoneReady > state.tick ? ' · F ' + time(c.zoneReady) + ' s' : ' · F sẵn sàng' : '');
}

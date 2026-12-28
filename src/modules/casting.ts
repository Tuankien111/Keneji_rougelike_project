import { primaryHoldSeconds } from './player-input';
import { arenaConfig } from '../game/config';
import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { GameContext, GameEntity, GameModule, GameState, GroundPoint } from '../game/contracts';
import { directDamage } from '../game/elements';
import { circleContact, canShatter, shatterPanel, firstObstacleContact, getObstacles, pointAlong } from '../game/obstacles';
import { canUsePrimary, cooldownUntil, getPlayer, spendMana } from './player';
import type { PlayerEntity } from './player';

type Hook = 'left' | 'right';
type Cast = Hook | 'slam' | 'ridge' | 'bolt' | 'arrow' | 'rain' | 'wave';
type Zone = { center: GroundPoint; radius: number; start: number; end: number } &
  ({ type: 'slam'; facing: number } | { type: 'bolt' | 'arrow'; blocked?: boolean });
// Where Pyro's damage landed. Only the view reads these.
type FlameHit = { center: GroundPoint; radius: number; angle: number; strong: boolean; start: number; end: number };
type Sweep = { id: string; start: number; ticks: number; damage: number };
export type IceHook = Sweep & { type: Hook; facing: number };
export type IceRidge = Sweep & { scale: number; from: GroundPoint; to: GroundPoint };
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
type Spark = { type: 'arrow' | 'bolt'; origin: GroundPoint; position: GroundPoint; angle: number; damage: number; end: number };
type Burn = { start: number; next: number; end: number; strongUntil: number };

export function createCaster() {
  return {
    pressed: null as number | null, next: 0, secondary: 0, ultimate: 0, dashUntil: 0, dashSpent: false,
    ring: false,
    rains: [] as { center: GroundPoint; start: number; damage: number }[],
    waves: [] as { center: GroundPoint; radius: number; damage: number; hit: Set<GameEntity> }[],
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
  lift = 0, target?: GameEntity, origin?: GroundPoint) {
  const player = getPlayer(ctx.state)!;
  const id = type + ':' + ++player.caster!.serial;
  ctx.dispatch({ type: 'attack', attack: {
    id, sourceId: player.id, targetId: target?.id, origin, area: { shape: 'circle', center, radius },
    impact: lift ? 'heavy' : 'light', stunSeconds: lift, lift, damage,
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

function cast(ctx: GameContext, action: 'tap' | 'secondary' | 'hold', aim: GroundPoint | null, pressedAt = ctx.state.tick) {
  const { state } = ctx;
  const { tick, frost } = state;
  const player = getPlayer(state)!;
  const c = player.caster!;
  if (!canUsePrimary(player, tick)) return;
  const hero = player.hero!;
  const ice = hero.form === 'ice';
  const target = point(player, aim, ice ? 13 : 48, state.bounds);
  const fury = frost && tick < frost.end ? frost : undefined;
  const base = directDamage(hero, 20) + (fury?.bonus ?? 0);

  if (action === 'hold') {
    if (tick < c.ultimate) return;
    if (ice) {
      if (!player.energy || (frost && !player.training)) return;
      const mana = player.energy;
      spendMana(player, mana);
      state.frost = { start: tick, end: tick + 600, bonus: mana / 2, slow: 0.3 };
      c.ultimate = cooldownUntil(player, tick, 600);
      c.next = tick;
      c.pose = { type: 'slam', start: tick };

    }
    return;
  }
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
  c.next = tick + Math.ceil((ice ? 22 : 19) / (hero.haste * (fury ? 2 : 1)));
  const arrow = followUp && !ice;
  const damage = base * (!arrow && Math.random() * 100 < hero.cr ? hero.cd : 1);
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
    strike(ctx, 'slam', player.position, radius, damage * 1.25, .55);
  } else if (ice) {
    const type = c.left ? 'left' : 'right';
    c.pose = { type, start: tick };
    c.hook = { type, id: type + ':' + ++c.serial, start: tick, damage,
      ticks: Math.min(8, c.next - tick), facing };
    c.left = !c.left;
  } else {
    const type = arrow ? 'arrow' : 'bolt';
    c.pose = { type, start: tick };
    c.sparks.push({ type, origin: player.position, position: player.position, angle: facing,
      damage: arrow ? base : damage * 0.65, end: tick + 130 });
  }
}

// Consecutive capsules share one hit record, even when the ridge is several metres long.
function iceStep(ctx: GameContext, player: PlayerEntity, c: Caster) {
  const tick = ctx.state.tick;
  function sweep(move: Sweep, from: GroundPoint, to: GroundPoint, radius: number, lift = 0, origin?: GroundPoint) {
    ctx.dispatch({ type: 'attack', attack: {
      id: move.id, sourceId: player.id, origin, area: { shape: 'capsule', from, to, radius },
      impact: lift ? 'heavy' : 'light', damage: move.damage, stunSeconds: lift, lift,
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
  if (c.ridges.length) c.ridges = c.ridges.filter(ridge => tick - ridge.start < ridge.ticks + ridgeLife);
}

const omegaBurnTicks = 120;
function ignite(c: Caster, enemy: GameEntity, tick: number, source: 'ring' | 'wave' | 'bolt' | 'rain') {
  const prev = c.burns.get(enemy);
  const end = tick + (source === 'wave' || source === 'ring' ? omegaBurnTicks : 180);
  c.burns.set(enemy, { start: prev?.start ?? tick, next: prev?.next ?? tick + 30, end: Math.max(end, prev?.end ?? 0),
    strongUntil: source === 'wave' ? end : prev?.strongUntil ?? 0 });
  enemy.burningUntil = Math.max(enemy.burningUntil ?? 0, end / 60);
}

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
        strike(ctx, 'bolt', enemy.position, 0.2, spark.damage, 0, enemy, from);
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
      const damage = (2 + Math.min(12, hp.maxHp * 0.012)) * (empowered ? 1.75 : 1);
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
    if (cmd.type === 'secondary') cast(ctx, 'secondary', cmd.aim);
    if (cmd.type !== 'primary') return;
    if (cmd.phase === 'pressed') {
      if (canUsePrimary(p, tick)) c.pressed = tick;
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
      } else if (tick - began >= channelTicks.ice) cast(ctx, 'hold', cmd.aim);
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
      c.pressed = null;
      closeRing(p,c,state.tick,false);
    }
    if (event.type !== 'hit' || event.sourceId !== p.id || event.damage <= 0 || p.hero?.form !== 'fire') return;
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
    if (c.pressed !== null && state.tick - c.pressed >= (ice ? channelTicks.ice : channelTicks.fire)) {
      c.pressed = null;
      if (ice) cast(ctx, 'hold', state.aim);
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
  const duration = ice ? channelTicks.ice : channelTicks.fire;
  const time = (until: number) => ((until - state.tick) / 60).toFixed(1);
  if (c.pressed !== null) {
    if (c.ring) return 'Vòng lửa · Thả để quét · ' + time(c.pressed + channelTicks.fire) + ' s';
    if (c.ultimate > state.tick) return 'Hồi chiêu · ' + time(c.ultimate) + ' s';
    if (p.energy < (ice ? 1 : 30)) return 'Thiếu Mana';
    return (ice ? 'Băng vực ' : 'Vòng lửa ') + Math.floor((state.tick - c.pressed) * 100 / duration) + '%';
  }
  if (state.frost) return 'Cuồng nộ ' + time(state.frost.end) + ' s · +' + state.frost.bonus + ' DMG';
  if (c.dashUntil > state.tick) return ice ? 'Chạm trái · Đập đất' : 'Chạm trái · Tên lửa';
  return (c.secondary > state.tick ? 'Phải ' + time(c.secondary) + ' s' : 'Phải sẵn sàng') +
    (c.ultimate > state.tick ? ' · Giữ ' + time(c.ultimate) + ' s' : ' · Giữ sẵn sàng');
}

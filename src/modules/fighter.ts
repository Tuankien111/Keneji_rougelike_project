import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { GameContext, GameEntity, GameModule, GroundPoint, HitArea } from '../game/contracts';
import { canShatter, shatterPanel, firstObstacleContact, getObstacles, isObstacle, moveAgainstObstacles, pointAlong, sweepObstacle } from '../game/obstacles';
import { directDamage, rollDamage } from '../game/elements';
import { bounded, isHeavy, knockBack, offset } from './ground-motion';
import { primaryHoldSeconds } from './player-input';
import { canUsePrimary, cooldownUntil, getPlayer, spendMana } from './player';
import type { PlayerEntity } from './player';

type Move = 'cut' | 'reverse' | 'lash' | 'spin' | 'thorn' | 'roots' | 'seed' | 'storm' |
  'punch' | 'clap' | 'slam' | 'ram' | 'crash' | 'rush' | 'quake' | 'shatter' | 'rubble' | 'stone-hit' | 'guard';
export type Flourish = {
  move: Move; center: GroundPoint; facing: number; radius: number; start: number; duration: number;
};
type Wave = Flourish & { id: string; damage: number; critical: boolean; hit: Set<GameEntity> };
type Storm = Flourish & { damage: number; empowered: boolean };
export const earthSkill = {
  reach: 3.25, halfWidth: 1.365, clapCenter: 1.75, slamRadius: 3.9,
  rushDistance: 5, rushTicks: 24, rushRadius: .78, rushCooldown: 300, rushDamage: .6, rushStun: .75,
  holdTicks: Math.ceil(primaryHoldSeconds * 60), stompTicks: 24, stompPower: [.7, .9, 1.4],
  quakeRadii: [3.9, 6.5, 9.1],
} as const;

export const natureSkill = {
  vineRange: 10, vineMana: 15, vineStun: 1.5, vineVisualTicks: 34,
  range: 8, thrust: 7, waveTicks: 20, arcRadius: 2.2, halfAngle: Math.PI / 3,
  reelSpeed: 24, reelDelay: 4, reelTicks: 34, seedHeal: 5, maxHeal: 5,
  chargeTicks: 120, stormRadius: 5, stormTicks: 180, pulseTicks: 15, mana: 30,
} as const;

// The center of the curved cutting edge moves along the original aim, independently of Keneji.
export function arcCenter(wave: Flourish, tick: number) {
  const front = 1.3 + (wave.radius - 1.3) * (tick - wave.start) / wave.duration;
  return offset(wave.center, wave.facing, front - natureSkill.arcRadius);
}
type Mark = { end: number; count: number };

export function createFighter(form: 'grass' | 'earth') {
  return {
    nature: form === 'grass', pressed: null as number | null, bufferedDash: null as GroundPoint | null,
    dashSpent: false, combo: 0, comboEnd: 0, next: 0, secondary: 0, ultimate: 0,
    sap: 0, hadArmor: form === 'earth', decay: 0, serial: 0, rewarded: new Set<string>(), storm: null as Storm | null, ramAngle: 0,
    pulls: new Map<GameEntity, { start: number; duration: number; destination: GroundPoint }>(),
    // A target too heavy to drag pulls Keneji in instead.
    reel: null as { start: number; target: GameEntity } | null,
    vine: null as { start: number; tip: GroundPoint; target?: GameEntity } | null,
    healed: 0,
    marks: new Map<GameEntity, Mark>(), effects: [] as Flourish[], waves: [] as Wave[],
    pose: null as Flourish | null,
    rush: null as (Flourish & { speed: number; hit: Set<GameEntity>; previous: GroundPoint; damage: number }) | null,
    quake: null as { start: number; index: number; damage: number } | null,
  };
}
export type Fighter = ReturnType<typeof createFighter>;

function effect(f: Fighter, move: Move, center: GroundPoint, facing: number, radius: number, start: number, duration = 22) {
  const visual = { move, center, facing, radius, start, duration };
  f.effects.push(visual);
  return visual;
}

function direction(player: PlayerEntity, aim: GroundPoint | null) {
  const { x, z } = player.position;
  return aim && (aim.x !== x || aim.z !== z) ? Math.atan2(aim.x - x, aim.z - z) : player.facing;
}

function attack(ctx: GameContext, move: Move, area: HitArea, damage: number, target?: GameEntity, critical = false) {
  const p = getPlayer(ctx.state)!;
  const f = p.fighter!;
  const id = move + ':' + ++f.serial;
  // Share an attack id across all receivers so cleaving a group grants one resource proc.
  for (const enemy of target ? [target] : ctx.state.entities.values()) {
    if (isObstacle(enemy) && canShatter(enemy)) {
      const from = area.shape === 'circle' ? area.center : area.from;
      const to = area.shape === 'circle' ? area.center : area.to;
      if (sweepObstacle(from, to, area.radius, enemy) !== undefined) shatterPanel(ctx.state, enemy);
      continue;
    }
    if (enemy === p || !getCombatHealth(enemy)?.hp || !attackOverlaps(area, enemy)) continue;
    if (move === 'punch' && area.shape === 'capsule' &&
        (enemy.position.x - area.from.x) * (area.to.x - area.from.x) +
        (enemy.position.z - area.from.z) * (area.to.z - area.from.z) < 0) continue;
    const mark = f.marks.get(enemy);
    const fracture = !f.nature && mark && mark.end > ctx.state.tick ? mark.count : 0;
    ctx.dispatch({ type: 'attack', attack: {
      id, sourceId: p.id, targetId: enemy.id, area, damage: damage * (1 + 0.08 * fracture), critical,
      origin: area.shape === 'circle' ? area.center : area.from,
      impact: move === 'slam' || move === 'quake' || move === 'ram' ? 'heavy' : 'light',
      stunSeconds: move === 'roots' && movable(enemy) ? natureSkill.vineStun
        : move === 'rush' && movable(enemy) ? earthSkill.rushStun : move === 'crash' ? 0.75 : 0,
      ...(move === 'roots' && { delivery: 'vine' }),
    } });
  }
  ctx.dispatch({ type: 'attack-ended', attackId: id });
}

const leafCombo = ['cut', 'reverse', 'lash', 'spin'] as const;
const stoneCombo = ['punch', 'clap', 'slam'] as const;

export function fighterDashReady(p: PlayerEntity, tick: number) {
  return !!p.fighter && !p.fighter.rush && !p.fighter.quake && !p.fighter.storm && !p.fighter.dashSpent && tick >= p.dash.lastStartTick && tick <= p.dash.lastStartTick + 27;
}

function strike(ctx: GameContext, p: PlayerEntity, aim: GroundPoint | null, dash: boolean) {
  const f = p.fighter!;
  const { tick } = ctx.state;
  if (!canUsePrimary(p, tick) || (!dash && tick < f.next)) return;
  const combo = f.nature ? leafCombo : stoneCombo;
  const index = tick < f.comboEnd ? f.combo : 0;
  const move = dash ? (f.nature ? 'thorn' : 'ram') : combo[index];
  const ratio = dash ? (f.nature ? 1.4 : 1.5) : (f.nature ? [1, 1, 1.2, 1.5] : [1, 1.1, 1.6])[index];
  const haste = Math.min(2.5, p.hero!.haste * (1 + f.sap * 0.05));
  const interval = Math.ceil(22 / haste);
  f.next = tick + interval;
  f.comboEnd = f.next + 48;
  f.combo = dash ? 0 : (index + 1) % combo.length;
  if (dash) f.dashSpent = true;
  const facing = direction(p, aim);
  const center = p.position;
  if (move === 'ram') f.ramAngle = facing;
  const { damage: rolled, critical } = rollDamage(p.hero, 20);
  const damage = rolled * ratio;
  if (f.nature && !dash) {
    const wave: Flourish = { move, center, facing, radius: natureSkill.range, start: tick, duration: natureSkill.waveTicks };
    f.pose = { ...wave, duration: Math.min(24, interval) };
    f.waves.push({ ...wave, id: move + ':' + ++f.serial, damage, critical, hit: new Set() });
    return;
  }
  const radial = move === 'slam';
  const reach = f.nature ? natureSkill.thrust : radial ? earthSkill.slamRadius : earthSkill.reach;
  const radius = move === 'thorn' ? 0.62 : earthSkill.halfWidth;
  f.pose = effect(f, move, center, facing, reach, tick, Math.min(24, interval));
  const area: HitArea = radial ? { shape: 'circle', center, radius: reach }
    : move === 'clap' ? { shape: 'circle', center: offset(center, facing, earthSkill.clapCenter), radius: reach - earthSkill.clapCenter }
    : { shape: 'capsule', from: center, to: offset(center, facing, reach - radius), radius };
  attack(ctx, move, area, damage, undefined, critical);
}

function movable(enemy: GameEntity) {
  return (enemy.kind === 'target' || enemy.kind === 'charger' || enemy.kind === 'shooter' || enemy.kind === 'rift')
    && !isHeavy(enemy) && !!getCombatHealth(enemy)?.hp;
}

function vineTarget(ctx: GameContext, p: PlayerEntity, aim: GroundPoint | null) {
  if (!aim) return;
  let best: GameEntity | undefined;
  let nearest = Infinity;
  const obstacles = getObstacles(ctx.state);
  for (const enemy of ctx.state.entities.values()) {
    if (enemy === p || !getCombatHealth(enemy)?.hp || enemy.kind === 'obstacle') continue;
    const { x, z } = enemy.position;
    const distance = Math.hypot(x - aim.x, z - aim.z);
    if (distance >= nearest || distance > enemy.radius + 0.85 ||
        Math.hypot(x - p.position.x, z - p.position.z) > natureSkill.vineRange ||
        firstObstacleContact(p.position, enemy.position, 0.05, obstacles)) continue;
    best = enemy;
    nearest = distance;
  }
  return best;
}

function special(ctx: GameContext, p: PlayerEntity, aim: GroundPoint | null) {
  const f = p.fighter!;
  const { state } = ctx;
  const tick = state.tick;
  if (!canUsePrimary(p, tick)) return;
  const damage = directDamage(p.hero, 20);
  if (tick < f.secondary || (f.nature && p.energy < natureSkill.vineMana)) return;
  const facing = direction(p, aim);
  if (f.nature) {
    const target = vineTarget(ctx, p, aim);
    const range = aim ? Math.min(natureSkill.vineRange, Math.hypot(aim.x - p.position.x, aim.z - p.position.z))
      : natureSkill.vineRange;
    const tip = target?.position ?? moveAgainstObstacles(p.position, bounded(offset(p.position, facing, range), state),
      0.05, getObstacles(state));
    f.vine = { start: tick, tip, target };
    spendMana(p, natureSkill.vineMana);
    f.secondary = cooldownUntil(p, tick, 240);
    f.pose = { move: 'roots', center: p.position, facing, radius: 1, start: tick, duration: natureSkill.vineVisualTicks };
    f.reel = target && !movable(target) ? { start: tick, target } : null;
    if (target) attack(ctx, 'roots', { shape: 'circle', center: target.position, radius: 0.6 }, damage * 0.8, target);
  } else {
    f.secondary = cooldownUntil(p, tick, earthSkill.rushCooldown);
    f.bufferedDash = null;
    f.pressed = null;
    f.dashSpent = true;
    f.rush = {
      move: 'rush', start: tick, center: p.position, previous: p.position, facing, damage: damage * earthSkill.rushDamage,
      duration: earthSkill.rushTicks, radius: earthSkill.rushRadius, hit: new Set(),
      speed: earthSkill.rushDistance / earthSkill.rushTicks,
    };
    f.ramAngle = facing;
    f.pose = f.rush;
  }
}

function omega(ctx: GameContext, p: PlayerEntity, aim: GroundPoint | null, held: number) {
  const f = p.fighter!;
  const { tick } = ctx.state;
  if (!canUsePrimary(p, tick) || tick < f.ultimate) return;
  const facing = direction(p, aim);
  const damage = directDamage(p.hero, 20);
  if (f.nature) {
    if (p.energy < natureSkill.mana) return;
    spendMana(p, natureSkill.mana);
    f.ultimate = cooldownUntil(p, tick, 360);
    const empowered = f.sap === 5;
    if (empowered) f.sap = 0;
    const charge = Math.min(1, held / natureSkill.chargeTicks);
    f.bufferedDash = null;
    f.storm = {
      move: 'storm', center: p.position, facing, radius: natureSkill.stormRadius,
      start: tick, duration: natureSkill.stormTicks, empowered,
      damage: damage * (0.4 + 0.35 * charge + (empowered ? 0.25 : 0)),
    };
    f.pose = f.storm;
  } else {
    f.ultimate = cooldownUntil(p, tick, 480);
    const armor = p.armor ?? 0;
    const spent = Math.min(armor, 30);
    p.armor = armor - spent;
    f.bufferedDash = null;
    f.dashSpent = true;
    f.quake = { start: tick, index: 0, damage: damage + spent * .5 };
    f.pose = { move: 'quake', center: p.position, facing, radius: 0, start: tick, duration: earthSkill.stompTicks * 3 };
    if (spent && !p.armor) effect(f, 'shatter', p.position, 0, 1.6, tick);
  }
}

function advanceWaves(ctx: GameContext, f: Fighter, sourceId: string) {
  const { tick, entities } = ctx.state;
  for (const wave of f.waves) {
    const center = arcCenter(wave, tick);
    const sin = Math.sin(wave.facing), cos = Math.cos(wave.facing);
    for (const enemy of entities.values()) {
      const shutter = isObstacle(enemy) && canShatter(enemy);
      if (enemy.kind === 'player' || wave.hit.has(enemy) || (!shutter && !getCombatHealth(enemy)?.hp)) continue;
      const dx = enemy.position.x - center.x, dz = enemy.position.z - center.z;
      const angle = Math.atan2(dx * cos - dz * sin, dx * sin + dz * cos);
      const limit = natureSkill.halfAngle;
      const point = offset(center, wave.facing + Math.max(-limit, Math.min(limit, angle)), natureSkill.arcRadius);
      const area: HitArea = { shape: 'circle', center: point, radius: 0.2 };
      if (shutter) {
        if (sweepObstacle(point, point, area.radius, enemy) !== undefined) shatterPanel(ctx.state, enemy);
        continue;
      }
      if (!attackOverlaps(area, enemy)) continue;
      wave.hit.add(enemy);
      ctx.dispatch({ type: 'attack', attack: {
        id: wave.id, sourceId, targetId: enemy.id, area,
        origin: wave.center, damage: wave.damage, critical: wave.critical, impact: 'light',
      } });
    }
    if (tick === wave.start + wave.duration) ctx.dispatch({ type: 'attack-ended', attackId: wave.id });
  }
  f.waves = f.waves.filter(wave => tick < wave.start + wave.duration);
}

function onContact(ctx: GameContext, p: PlayerEntity, enemy: GameEntity, id: string) {
  const f = p.fighter!;
  const { tick, timeSeconds } = ctx.state;
  const move = id.split(':')[0] as Move;
  if ((move === 'roots' || move === 'punch' || move === 'clap') && movable(enemy)) {
    const distance = Math.hypot(enemy.position.x - p.position.x, enemy.position.z - p.position.z);
    const stop = p.radius + enemy.radius + 0.14;
    const destination = move === 'clap' ? offset(p.position, f.pose?.facing ?? p.facing, Math.max(stop, earthSkill.clapCenter))
      : pointAlong(p.position, enemy.position, Math.min(1, stop / Math.max(distance, 0.01)));
    f.pulls.set(enemy, { start: tick, duration: move === 'roots' ? 24 : 10, destination });
  }
  const normal = leafCombo.some(name => name === move) || stoneCombo.some(name => name === move);
  if (!f.nature && (normal || move === 'ram' || move === 'rush' || move === 'quake' || move === 'crash')) {
    const heavy = move === 'slam' || move === 'ram' || move === 'quake';
    effect(f, 'stone-hit', enemy.position, direction(p, enemy.position), heavy ? 1.1 : .8, tick, 12);
  }
  if (normal && !f.rewarded.has(id)) {
    f.rewarded.add(id);
    if (f.nature) {
      f.sap = Math.min(5, f.sap + 1);
      f.decay = tick + 240;
      p.energy = Math.min(p.maxEnergy, p.energy + 2);
    } else if (p.armor! < p.hero!.armor) {
      p.armor = Math.min(p.hero!.armor, p.armor! + 3);
      effect(f, 'guard', p.position, p.facing, .91, tick, 17);
    }
  }
  const mark = f.marks.get(enemy);
  if (f.nature) {
    if (move === 'roots' || move === 'thorn') f.marks.set(enemy, { count: 1, end: tick + 300 });
    if (move === 'roots' && movable(enemy)) enemy.rootedUntil = timeSeconds + natureSkill.vineStun;
    if (move === 'seed') {
      // Each fight starts with a new fighter, so the limit resets with the room.
      const hp = getCombatHealth(p)!;
      const healed = Math.min(natureSkill.seedHeal, natureSkill.maxHeal - f.healed, hp.maxHp - hp.hp);
      f.healed += healed;
      hp.hp += healed;
    }
    if (normal && mark && tick < mark.end) {
      f.marks.delete(enemy);
      effect(f, 'seed', enemy.position, 0, 2, tick);
      attack(ctx, 'seed', { shape: 'circle', center: enemy.position, radius: 2 }, directDamage(p.hero, 12));
    }
  } else if (move === 'rush') {
    f.pulls.delete(enemy);
    if (movable(enemy)) knockBack(ctx.state, enemy, f.ramAngle);
  } else if (move === 'slam' || move === 'ram') {
    const count = mark && tick < mark.end ? mark.count : 0;
    f.marks.set(enemy, { count: Math.min(3, count + 1), end: tick + 300 });
    if (move === 'ram') f.pulls.delete(enemy);
    if (move === 'ram' && knockBack(ctx.state, enemy, f.ramAngle)) {
      effect(f, 'crash', enemy.position, 0, 1.4, tick);
      attack(ctx, 'crash', { shape: 'circle', center: enemy.position, radius: 0.3 }, directDamage(p.hero, 10), enemy);
    }
  }
}

export const fighterSimulation: GameModule = {
  command(cmd, ctx) {
    const p = getPlayer(ctx.state);
    const f = p?.fighter;
    if (!p || !f) return;
    const tick = ctx.state.tick;
    if (cmd.type === 'attack-ended') f.rewarded.delete(cmd.attackId);
    if (f.quake || f.rush) return;
    if (f.storm && tick < f.storm.start + f.storm.duration) return;
    if (cmd.type === 'secondary') special(ctx, p, cmd.aim);
    if (cmd.type === 'dash' && p.dash.lastStartTick === tick) {
      f.dashSpent = false;
      f.bufferedDash = null;
      f.pressed = null;
    }
    if (cmd.type !== 'primary') return;
    if (cmd.phase === 'pressed') {
      if (tick >= p.staggerUntilTick) f.pressed ??= tick;
      return;
    }
    const began = f.pressed;
    f.pressed = null;
    if (began === null || cmd.phase !== 'released') return;
    const dash = fighterDashReady(p, began);
    if (cmd.gesture === 'hold') omega(ctx, p, cmd.aim, tick - began);
    else if (dash && tick < (p.dash.endTick ?? 0)) f.bufferedDash = cmd.aim ?? offset(p.position, p.facing, 10);
    else strike(ctx, p, cmd.aim, dash);
  },
  event(event, ctx) {
    const p = getPlayer(ctx.state);
    const f = p?.fighter;
    if (!p || !f) return;
    if (event.type === 'input-cancelled' || (event.type === 'hit' && event.targetId === p.id && event.impact === 'heavy')) {
      f.pressed = null;
      f.bufferedDash = null;
      f.reel = null;
    }
    if (event.type !== 'hit') return;
    if (event.targetId === p.id && p.armor === 0 && f.hadArmor) {
      effect(f, 'shatter', p.position, 0, 1.6, ctx.state.tick);
      f.hadArmor = false;
    }
    if (event.sourceId !== p.id || event.damage <= 0) return;
    const target = ctx.state.entities.get(event.targetId);
    if (target) onContact(ctx, p, target, event.attackId);
  },
  step(dt, ctx) {
    const { state } = ctx;
    const { tick } = state;
    const p = getPlayer(state);
    const f = p?.fighter;
    if (!p || !f) return;
    f.hadArmor = !!p.armor;
    if (f.reel) {
      const { start, target } = f.reel;
      const distance = Math.hypot(target.position.x - p.position.x, target.position.z - p.position.z);
      const gap = distance - (p.radius + target.radius + 0.14);
      const age = tick - start;
      if (gap <= 0.01 || p.damageTakenMultiplier === 0 || age >= natureSkill.reelTicks ||
          !getCombatHealth(target)?.hp || state.entities.get(target.id) !== target) f.reel = null;
      else if (age >= natureSkill.reelDelay) {
        const next = pointAlong(p.position, target.position, Math.min(gap, natureSkill.reelSpeed * dt) / distance);
        const to = moveAgainstObstacles(p.position, bounded(next, state, p.radius), p.radius, getObstacles(state));
        if (to.x !== next.x || to.z !== next.z) f.reel = null;
        p.position = to;
      }
    }
    if (f.bufferedDash && canUsePrimary(p, tick)) {
      strike(ctx, p, f.bufferedDash, true);
      f.bufferedDash = null;
    }
    if (f.pressed !== null && tick - f.pressed >= (f.nature ? natureSkill.chargeTicks : earthSkill.holdTicks)) {
      omega(ctx, p, state.aim, tick - f.pressed);
      f.pressed = null;
    }
    if (f.storm) {
      const storm = f.storm;
      const age = tick - storm.start;
      if (age >= storm.duration) f.storm = null;
      else {
        storm.center = p.position;
        if (age % natureSkill.pulseTicks === 0) {
          attack(ctx, 'storm', { shape: 'circle', center: p.position, radius: storm.radius }, storm.damage);
        }
      }
    }
    if (f.vine && tick - f.vine.start >= natureSkill.vineVisualTicks) f.vine = null;
    for (const [enemy, pull] of f.pulls) {
      const remaining = pull.duration + 1 - (tick - pull.start);
      if (remaining <= 0 || state.entities.get(enemy.id) !== enemy || !getCombatHealth(enemy)?.hp) {
        f.pulls.delete(enemy);
        continue;
      }
      // Keep the vine taut briefly before reeling in. Resolve every step against cover.
      if (f.nature && tick < pull.start + 4) continue;
      const dest = pointAlong(enemy.position, bounded(pull.destination, state, enemy.radius), 1 / remaining);
      enemy.position = moveAgainstObstacles(enemy.position, dest, enemy.radius, getObstacles(state));
    }
    if (f.sap && tick >= f.decay) {
      f.sap--;
      f.decay += 60;
    }
    for (const [enemy, mark] of f.marks) {
      if (tick >= mark.end || !getCombatHealth(enemy)?.hp || state.entities.get(enemy.id) !== enemy) f.marks.delete(enemy);
    }
    if (f.rush) {
      const rush = f.rush;
      const area = { shape: 'capsule' as const, from: rush.previous, to: p.position, radius: rush.radius };
      const obstacles = getObstacles(state);
      for (const enemy of state.entities.values()) {
        if (enemy === p || rush.hit.has(enemy) || !getCombatHealth(enemy)?.hp || !attackOverlaps(area, enemy)) continue;
        const along = (enemy.position.x - rush.center.x) * Math.sin(rush.facing) +
          (enemy.position.z - rush.center.z) * Math.cos(rush.facing);
        if (along < 0 || firstObstacleContact(p.position, enemy.position, .01, obstacles)) continue;
        rush.hit.add(enemy);
        attack(ctx, 'rush', area, rush.damage, enemy);
      }
      // Anchor the wake to actual travel, including charges clipped by obstacles.
      if ((tick - rush.start) % 2 === 0 && Math.hypot(p.position.x - rush.previous.x, p.position.z - rush.previous.z) > .001) {
        effect(f, 'rubble', rush.previous, rush.facing, .36, tick, 32);
      }
      rush.previous = p.position;
      const expected = (tick - rush.start + 1) * rush.speed;
      const travelled = Math.hypot(p.position.x - rush.center.x, p.position.z - rush.center.z);
      if (travelled + 1e-6 < expected || tick - rush.start + 1 >= rush.duration) {
        effect(f, 'crash', p.position, rush.facing, 1.2, tick, 14);
        f.pose = f.rush = null;
      }
    }
    const quake = f.quake;
    if (quake && tick - quake.start >= (quake.index + 1) * earthSkill.stompTicks) {
      const radius = earthSkill.quakeRadii[quake.index];
      const damage = quake.damage * earthSkill.stompPower[quake.index];
      attack(ctx, 'quake', { shape: 'circle', center: p.position, radius }, damage);
      effect(f, 'quake', p.position, 0, radius, tick, quake.index === 2 ? 34 : 23);
      if (++quake.index === earthSkill.quakeRadii.length) f.quake = null;
    }
    if (f.waves.length) advanceWaves(ctx, f, p.id);
    if (f.pose && tick >= f.pose.start + f.pose.duration) f.pose = null;
    f.effects = f.effects.filter(fx => tick < fx.start + fx.duration);
  },
};

export function fighterHint(p: PlayerEntity, tick: number) {
  const f = p.fighter!;
  const time = (end: number) => end > tick ? ((end - tick) / 60).toFixed(1) + 's' : '✓';
  const status = f.nature ? 'Nhựa ' + f.sap + '/5' : 'Giáp ' + Math.ceil(p.armor!);
  if (f.rush) return 'Húc thẳng';
  if (f.quake) return f.quake.index === 2 ? 'Giậm 3/3 · Di chuyển chậm' : 'Giậm tại chỗ · ' + (f.quake.index + 1) + '/3';
  if (f.storm) return 'Bão kiếm' + (f.storm.empowered ? ' cường hóa' : '') + ' · ' + time(f.storm.start + f.storm.duration);
  if (fighterDashReady(p, tick)) {
    return f.nature ? 'Trái · Đâm gieo hạt' : 'Trái · Cột đá';
  }
  if (f.pressed !== null && tick >= f.pressed + 10) {
    if (tick < f.ultimate) return 'Hồi chiêu ' + time(f.ultimate);
    if (f.nature && p.energy < natureSkill.mana) return 'Cần 30 Mana';
    return f.nature ? 'Bão kiếm ' + Math.floor(100 * (tick - f.pressed) / natureSkill.chargeTicks) + '%' : 'Chuẩn bị giậm';
  }
  const special = (f.nature ? 'Phải ' : 'Húc ') + time(f.secondary);
  return status + ' · ' + special + ' · Giữ ' + time(f.ultimate);
}

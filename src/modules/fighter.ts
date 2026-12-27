import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { GameContext, GameEntity, GameModule, GroundPoint, HitArea } from '../game/contracts';
import { canShatter, shatterPanel, firstObstacleContact, getObstacles, isObstacle, moveAgainstObstacles, pointAlong, sweepObstacle } from '../game/obstacles';
import { directDamage } from '../game/elements';
import { bounded, isHeavy, knockBack, offset, raiseWall } from './earth-wall';
import { canUsePrimary, cooldownUntil, getPlayer, spendMana } from './player';
import type { PlayerEntity } from './player';

type Move = 'cut' | 'reverse' | 'lash' | 'spin' | 'thorn' | 'roots' | 'seed' | 'storm' |
  'punch' | 'clap' | 'slam' | 'ram' | 'crash' | 'wall' | 'explode' | 'quake' | 'shatter';
export type Flourish = {
  move: Move; center: GroundPoint; facing: number; radius: number; start: number; duration: number;
};
type Wave = Flourish & { id: string; damage: number; hit: Set<GameEntity> };
type Storm = Flourish & { damage: number; empowered: boolean };
export const earthSkill = {
  reach: 3.25, halfWidth: 1.365, clapCenter: 1.75, slamRadius: 3.9,
  wallRange: 13, wallRadius: 1.3, blastRadius: 2.86,
  quakeRadii: [3.9, 6.5, 9.1],
} as const;

export const natureSkill = {
  vineRange: 10, vineStun: 1.5, vineVisualTicks: 34,
  range: 8, thrust: 7, waveTicks: 20, arcRadius: 2.2, halfAngle: Math.PI / 3,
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
    vine: null as { start: number; tip: GroundPoint; target?: GameEntity } | null,
    marks: new Map<GameEntity, Mark>(), effects: [] as Flourish[], waves: [] as Wave[],
    wall: null as ReturnType<typeof raiseWall> | null, pose: null as Flourish | null,
    quakes: [] as { center: GroundPoint; next: number; index: number; damage: number }[],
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

function attack(ctx: GameContext, move: Move, area: HitArea, damage: number, target?: GameEntity) {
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
      id, sourceId: p.id, targetId: enemy.id, area, damage: damage * (1 + 0.08 * fracture),
      origin: area.shape === 'circle' ? area.center : area.from,
      impact: move === 'slam' || move === 'quake' || move === 'ram' ? 'heavy' : 'light',
      stunSeconds: move === 'roots' && movable(enemy) ? natureSkill.vineStun : move === 'crash' ? 0.75 : 0,
      ...(move === 'roots' && { delivery: 'vine' }),
    } });
  }
  ctx.dispatch({ type: 'attack-ended', attackId: id });
}

const leafCombo = ['cut', 'reverse', 'lash', 'spin'] as const;
const stoneCombo = ['punch', 'clap', 'slam'] as const;

export function fighterDashReady(p: PlayerEntity, tick: number) {
  return !!p.fighter && !p.fighter.storm && !p.fighter.dashSpent && tick >= p.dash.lastStartTick && tick <= p.dash.lastStartTick + 27;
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
  const damage = directDamage(p.hero, 20, true) * ratio;
  if (f.nature && !dash) {
    const wave: Flourish = { move, center, facing, radius: natureSkill.range, start: tick, duration: natureSkill.waveTicks };
    f.pose = { ...wave, duration: Math.min(24, interval) };
    f.waves.push({ ...wave, id: move + ':' + ++f.serial, damage, hit: new Set() });
    return;
  }
  const radial = move === 'slam';
  const reach = f.nature ? natureSkill.thrust : radial ? earthSkill.slamRadius : earthSkill.reach;
  const radius = move === 'thorn' ? 0.62 : earthSkill.halfWidth;
  f.pose = effect(f, move, center, facing, reach, tick, Math.min(24, interval));
  const area: HitArea = radial ? { shape: 'circle', center, radius: reach }
    : move === 'clap' ? { shape: 'circle', center: offset(center, facing, earthSkill.clapCenter), radius: reach - earthSkill.clapCenter }
    : { shape: 'capsule', from: center, to: offset(center, facing, reach - radius), radius };
  attack(ctx, move, area, damage);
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
  if (f.wall) {
    const { center, from, to, facing } = f.wall;
    f.wall = null;
    delete state.earthWall;
    effect(f, 'explode', center, facing, earthSkill.blastRadius, tick);
    attack(ctx, 'explode', { shape: 'capsule', from, to, radius: earthSkill.blastRadius }, damage * 1.2);
    return;
  }
  if (tick < f.secondary || (f.nature && p.energy < 15)) return;
  const facing = direction(p, aim);
  if (f.nature) {
    const target = vineTarget(ctx, p, aim);
    const range = aim ? Math.min(natureSkill.vineRange, Math.hypot(aim.x - p.position.x, aim.z - p.position.z))
      : natureSkill.vineRange;
    const tip = target?.position ?? moveAgainstObstacles(p.position, bounded(offset(p.position, facing, range), state),
      0.05, getObstacles(state));
    f.vine = { start: tick, tip, target };
    spendMana(p, 15);
    f.secondary = cooldownUntil(p, tick, 240);
    f.pose = { move: 'roots', center: p.position, facing, radius: 1, start: tick, duration: natureSkill.vineVisualTicks };
    if (target) attack(ctx, 'roots', { shape: 'circle', center: target.position, radius: 0.6 }, damage * 0.8, target);
  } else {
    const distance = aim ? Math.hypot(aim.x - p.position.x, aim.z - p.position.z) : 3;
    const center = bounded(offset(p.position, facing, Math.min(distance, earthSkill.wallRange)), state);
    f.secondary = cooldownUntil(p, tick, 420);
    f.wall = raiseWall(state, center, facing);
    const { from, to } = f.wall;
    effect(f, 'wall', center, facing, earthSkill.wallRadius, tick);
    attack(ctx, 'wall', { shape: 'capsule', from, to, radius: earthSkill.wallRadius }, damage * 0.8);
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
    const charge = Math.min(1, held / 150);
    const armor = p.armor ?? 0;
    const spent = Math.min(armor, 30 * charge);
    p.armor = armor - spent;
    f.quakes.push({ center: p.position, index: 0, next: tick, damage: damage * (0.5 + 0.5 * charge) + spent * 0.5 });
    f.pose = { move: 'quake', center: p.position, facing, radius: 0, start: tick, duration: 28 };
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
        origin: wave.center, damage: wave.damage, impact: 'light',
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
  if (normal && !f.rewarded.has(id)) {
    f.rewarded.add(id);
    if (f.nature) {
      f.sap = Math.min(5, f.sap + 1);
      f.decay = tick + 240;
      p.energy = Math.min(p.maxEnergy, p.energy + 2);
      const hp = getCombatHealth(p)!;
      if (f.sap === 5) hp.hp = Math.min(hp.maxHp, hp.hp + 2);
    } else p.armor = Math.min(p.hero!.armor, p.armor! + 3);
  }
  const mark = f.marks.get(enemy);
  if (f.nature) {
    if (move === 'roots' || move === 'thorn') f.marks.set(enemy, { count: 1, end: tick + 300 });
    if (move === 'roots' && movable(enemy)) enemy.rootedUntil = timeSeconds + natureSkill.vineStun;
    if (normal && mark && tick < mark.end) {
      f.marks.delete(enemy);
      effect(f, 'seed', enemy.position, 0, 2, tick);
      attack(ctx, 'seed', { shape: 'circle', center: enemy.position, radius: 2 }, directDamage(p.hero, 12));
    }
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
  step(_dt, ctx) {
    const { state } = ctx;
    const { tick } = state;
    const p = getPlayer(state);
    const f = p?.fighter;
    if (!p || !f) return;
    f.hadArmor = !!p.armor;
    if (f.bufferedDash && canUsePrimary(p, tick)) {
      strike(ctx, p, f.bufferedDash, true);
      f.bufferedDash = null;
    }
    if (f.pressed !== null && tick - f.pressed >= (f.nature ? natureSkill.chargeTicks : 150)) {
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
    if (f.wall && tick >= f.wall.end) {
      delete state.earthWall;
      f.wall = null;
    }
    for (const quake of f.quakes) {
      if (tick < quake.next) continue;
      const radius = earthSkill.quakeRadii[quake.index];
      attack(ctx, 'quake', { shape: 'circle', center: quake.center, radius }, quake.damage);
      effect(f, 'quake', quake.center, 0, radius, tick, 32);
      quake.next += 24;
      quake.index++;
    }
    if (f.quakes.length) f.quakes = f.quakes.filter(quake => quake.index < earthSkill.quakeRadii.length);
    if (f.waves.length) advanceWaves(ctx, f, p.id);
    if (f.pose && tick >= f.pose.start + f.pose.duration) f.pose = null;
    f.effects = f.effects.filter(fx => tick < fx.start + fx.duration);
  },
};

export function fighterHint(p: PlayerEntity, tick: number) {
  const f = p.fighter!;
  const time = (end: number) => end > tick ? ((end - tick) / 60).toFixed(1) + 's' : '✓';
  const status = f.nature ? 'Nhựa ' + f.sap + '/5' : 'Giáp ' + Math.ceil(p.armor!);
  if (f.storm) return 'Bão kiếm' + (f.storm.empowered ? ' cường hóa' : '') + ' · ' + time(f.storm.start + f.storm.duration);
  if (fighterDashReady(p, tick)) {
    return f.nature ? 'Trái · Đâm gieo hạt' : 'Trái · Húc vào tường';
  }
  if (f.pressed !== null && tick >= f.pressed + 10) {
    if (tick < f.ultimate) return 'Hồi chiêu ' + time(f.ultimate);
    if (f.nature && p.energy < natureSkill.mana) return 'Cần 30 Mana';
    return (f.nature ? 'Bão kiếm ' : 'Địa chấn ') + Math.floor(100 * (tick - f.pressed) / (f.nature ? natureSkill.chargeTicks : 150)) + '%';
  }
  const special = f.wall ? 'Phải nổ' : 'Phải ' + time(f.secondary);
  return status + ' · ' + special + ' · Giữ ' + time(f.ultimate);
}

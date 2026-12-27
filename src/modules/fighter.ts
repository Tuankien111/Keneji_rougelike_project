import { attackOverlaps, getCombatHealth } from '../game/combat';
import type { GameContext, GameEntity, GameModule, GroundPoint, HitArea } from '../game/contracts';
import { directDamage } from '../game/elements';
import { bounded, isHeavy, knockBack, offset, raiseWall } from './earth-wall';
import { canUsePrimary, cooldownUntil, getPlayer, spendMana } from './player';
import type { PlayerEntity } from './player';

type Move = 'cut' | 'reverse' | 'thrust' | 'spin' | 'thorn' | 'roots' | 'seed' | 'blossom' |
  'punch' | 'sweep' | 'slam' | 'ram' | 'crash' | 'wall' | 'explode' | 'quake' | 'shatter';
export type Flourish = {
  move: Move; center: GroundPoint; facing: number; radius: number; start: number; duration: number;
};
type Wave = Flourish & { damage: number; hit: Set<GameEntity> };
type Mark = { end: number; count: number };

export function createFighter(form: 'grass' | 'earth') {
  return {
    nature: form === 'grass', pressed: null as number | null, bufferedDash: null as GroundPoint | null,
    dashSpent: false, combo: 0, comboEnd: 0, next: 0, secondary: 0, ultimate: 0,
    sap: 0, hadArmor: form === 'earth', decay: 0, serial: 0, lastReward: '', ramAngle: 0,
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
    if (enemy === p || !getCombatHealth(enemy)?.hp || !attackOverlaps(area, enemy)) continue;
    const mark = f.marks.get(enemy);
    const fracture = !f.nature && mark && mark.end > ctx.state.tick ? mark.count : 0;
    ctx.dispatch({ type: 'attack', attack: {
      id, sourceId: p.id, targetId: enemy.id, area, damage: damage * (1 + 0.08 * fracture),
      origin: area.shape === 'circle' ? area.center : area.from,
      impact: move === 'slam' || move === 'quake' || move === 'ram' ? 'heavy' : 'light',
      stunSeconds: move === 'crash' ? 0.75 : 0,
    } });
  }
  ctx.dispatch({ type: 'attack-ended', attackId: id });
}

const leafCombo = ['cut', 'reverse', 'thrust', 'spin'] as const;
const stoneCombo = ['punch', 'sweep', 'slam'] as const;

export function fighterDashReady(p: PlayerEntity, tick: number) {
  return !!p.fighter && !p.fighter.dashSpent && tick >= p.dash.lastStartTick && tick <= p.dash.lastStartTick + 27;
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
  const radial = move === 'spin' || move === 'slam';
  const reach = f.nature ? (dash ? 4.5 : radial ? 3.2 : 2.7) : radial ? 3 : 2.5;
  const radius = move === 'thorn' || move === 'thrust' ? 0.52 : 1.05;
  f.pose = effect(f, move, center, facing, reach, tick, Math.min(24, interval));
  const area: HitArea = radial ? { shape: 'circle', center, radius: reach }
    : { shape: 'capsule', from: center, to: offset(center, facing, reach - radius), radius };
  attack(ctx, move, area, directDamage(p.hero, 20, true) * ratio);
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
    effect(f, 'explode', center, facing, 2.2, tick);
    attack(ctx, 'explode', { shape: 'capsule', from, to, radius: 2.2 }, damage * 1.2);
    return;
  }
  if (tick < f.secondary || (f.nature && p.energy < 15)) return;
  const facing = direction(p, aim);
  const distance = aim ? Math.hypot(aim.x - p.position.x, aim.z - p.position.z) : 3;
  const center = bounded(offset(p.position, facing, Math.min(distance, f.nature ? 12 : 10)), state);
  if (f.nature) {
    spendMana(p, 15);
    f.secondary = cooldownUntil(p, tick, 240);
    effect(f, 'roots', center, facing, 3, tick, 90);
    attack(ctx, 'roots', { shape: 'circle', center, radius: 3 }, damage * 0.8);
  } else {
    f.secondary = cooldownUntil(p, tick, 420);
    f.wall = raiseWall(state, center, facing);
    const { from, to } = f.wall;
    effect(f, 'wall', center, facing, 1, tick);
    attack(ctx, 'wall', { shape: 'capsule', from, to, radius: 1 }, damage * 0.8);
  }
}

function omega(ctx: GameContext, p: PlayerEntity, aim: GroundPoint | null, held: number) {
  const f = p.fighter!;
  const { tick } = ctx.state;
  if (!canUsePrimary(p, tick) || tick < f.ultimate) return;
  const facing = direction(p, aim);
  const damage = directDamage(p.hero, 20);
  if (f.nature) {
    if (p.energy < 30) return;
    spendMana(p, 30);
    f.ultimate = cooldownUntil(p, tick, 360);
    const ratios = [1.5 + 2 * Math.min(1, held / 120)];
    if (f.sap === 5) {
      f.sap = 0;
      ratios.push(0.75, 0.75);
    }
    const release: Flourish = { move: 'blossom', center: p.position, facing, radius: 0, start: tick, duration: 24 };
    f.pose = release;
    ratios.forEach((ratio, i) => {
      f.waves.push({ ...release, radius: 16, duration: 40, start: tick + i * 10, damage: damage * ratio, hit: new Set() });
    });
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

function advanceWaves(ctx: GameContext, f: Fighter) {
  const { tick, entities } = ctx.state;
  for (const wave of f.waves) {
    const age = tick - wave.start;
    if (age < 0 || age > wave.duration) continue;
    const radius = wave.radius * age / wave.duration;
    for (const enemy of entities.values()) {
      if (enemy.kind === 'player' || wave.hit.has(enemy) || !getCombatHealth(enemy)?.hp) continue;
      const dx = enemy.position.x - wave.center.x;
      const dz = enemy.position.z - wave.center.z;
      const distance = Math.hypot(dx, dz);
      if (Math.abs(distance - radius) > enemy.radius + 0.24 ||
          dx * Math.sin(wave.facing) + dz * Math.cos(wave.facing) < distance * 0.5 - enemy.radius) continue;
      wave.hit.add(enemy);
      attack(ctx, 'blossom', { shape: 'circle', center: wave.center, radius: radius + 0.24 }, wave.damage, enemy);
    }
  }
  f.waves = f.waves.filter(wave => tick < wave.start + wave.duration);
}

function onContact(ctx: GameContext, p: PlayerEntity, enemy: GameEntity, id: string) {
  const f = p.fighter!;
  const { tick, timeSeconds } = ctx.state;
  const move = id.split(':')[0] as Move;
  const normal = leafCombo.some(name => name === move) || stoneCombo.some(name => name === move);
  if (normal && f.lastReward !== id) {
    f.lastReward = id;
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
    if (move === 'roots') {
      if (isHeavy(enemy)) enemy.slowUntil = timeSeconds + 1.5;
      else enemy.rootedUntil = timeSeconds + 1.5;
    }
    if (normal && mark && tick < mark.end) {
      f.marks.delete(enemy);
      effect(f, 'seed', enemy.position, 0, 2, tick);
      attack(ctx, 'seed', { shape: 'circle', center: enemy.position, radius: 2 }, directDamage(p.hero, 12));
    }
  } else if (move === 'slam' || move === 'ram') {
    const count = mark && tick < mark.end ? mark.count : 0;
    f.marks.set(enemy, { count: Math.min(3, count + 1), end: tick + 300 });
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
    if (f.pressed !== null && tick - f.pressed >= (f.nature ? 120 : 150)) {
      omega(ctx, p, state.aim, tick - f.pressed);
      f.pressed = null;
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
      const radius = 3 + 2 * quake.index;
      attack(ctx, 'quake', { shape: 'circle', center: quake.center, radius }, quake.damage);
      effect(f, 'quake', quake.center, 0, radius, tick, 32);
      quake.next += 24;
      quake.index++;
    }
    if (f.quakes.length) f.quakes = f.quakes.filter(quake => quake.index < 3);
    if (f.waves.length) advanceWaves(ctx, f);
    if (f.pose && tick >= f.pose.start + f.pose.duration) f.pose = null;
    f.effects = f.effects.filter(fx => tick < fx.start + fx.duration);
  },
};

export function fighterHint(p: PlayerEntity, tick: number) {
  const f = p.fighter!;
  const time = (end: number) => end > tick ? ((end - tick) / 60).toFixed(1) + 's' : '✓';
  const status = f.nature ? 'Nhựa ' + f.sap + '/5' : 'Giáp ' + Math.ceil(p.armor!);
  if (fighterDashReady(p, tick)) {
    return f.nature ? 'Trái · Đâm gieo hạt' : 'Trái · Húc vào tường';
  }
  if (f.pressed !== null && tick >= f.pressed + 10) {
    if (tick < f.ultimate) return 'Hồi chiêu ' + time(f.ultimate);
    if (f.nature && p.energy < 30) return 'Cần 30 Mana';
    return (f.nature ? 'Sóng kiếm ' : 'Địa chấn ') + Math.floor(100 * (tick - f.pressed) / (f.nature ? 120 : 150)) + '%';
  }
  const special = f.wall ? 'Phải nổ' : 'Phải ' + time(f.secondary);
  return status + ' · ' + special + ' · Giữ ' + time(f.ultimate);
}

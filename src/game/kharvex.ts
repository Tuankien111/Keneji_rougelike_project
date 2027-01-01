import { ensureCombatHealth, getCombatHealth, resolveAttackHit, type AttackHits } from './combat';
import { districtConfig, simulationConfig } from './config';
import type { Attack, GameContext, GameEntity, GameModule, GameState, GroundPoint, HitArea } from './contracts';
import { getObstacles, moveAgainstObstacles, pointAlong } from './obstacles';

export const kharvexHp = 5600;
export const kharvexId = 'kharvex';
const seconds = (ticks: number) => ticks * simulationConfig.stepSeconds;

export const moves = {
  hunt: ['Áp sát', 0],
  first: ['Song liềm I', seconds(11)],
  second: ['Song liềm II', seconds(11)],
  pounce: ['Vồ mồi', seconds(43)],
  cleave: ['Quét càng', seconds(16)],
  cross: ['Tụ Thập Tự Trảm', seconds(66)],
  bolt: ['Thập Tự Trảm', seconds(27)],
  chop: ['Bổ dọc', seconds(40)],
  rift: ['Liệt địa trảm', seconds(56)],
  rush: ['Lao xuyên', seconds(43)],
  molt: ['Lột xác', seconds(75)],
  leap: ['Nhảy về giữa sàn', seconds(42)],
  volley: ['Mưa kiếm khí độc', seconds(180)],
  dive: ['Giáng địa chấn', seconds(66)],
  recover: ['Hở sườn', seconds(84)],
  stuck: ['Kẹt càng', seconds(156)],
} as const;

export type Move = keyof typeof moves;
export type Footprint =
  | { shape: 'lane'; length: number; width: number; landing: boolean }
  | { shape: 'arc'; length: number; angle: number; spread: number };

type Phase = 1 | 2 | 3;
type Index = 1 | 2 | 3;
type Strike = Pick<Attack, 'damage' | 'impact' | 'staggerTicks'> & {
  stun?: boolean; // Label a long stagger as a stun in the HUD and views.
  wound?: number;
  slow?: boolean;
};

/** A poison crescent that keeps flying after the boss moves on. */
export interface BladeWave { id: string; origin: GroundPoint; angle: number; distance: number }

export interface Kharvex extends GameEntity {
  kind: 'boss';
  stage: Move;
  phase: Phase;
  elapsed: number;
  side: -1 | 1;
  index: Index;
  travel: number;
  waves: BladeWave[];
  start: GroundPoint;
  end: GroundPoint;
  area?: Footprint;
  impact?: { stage: Move; side: number; area: Footprint; start: GroundPoint; facing: number; age: number };
}

const wingedTicks: Partial<Record<Move, number>> = {
  first: 8, second: 8, pounce: 34, cleave: 12, cross: 50, bolt: 20, chop: 31,
  rift: 46, rush: 34, recover: 64, stuck: 111,
};
const walkSpeed = 7.5;
const wingedWalkSpeed = 10.5;
const meleeReach = 2.82;
const normalSlash: Strike = { damage: 8, impact: 'heavy', staggerTicks: 4 };
const cleaveSlash: Strike = { damage: 10, impact: 'light', wound: 1 };
const crossSlash: Strike = { damage: 60, impact: 'heavy', staggerTicks: 48, stun: true, wound: 3 };
const rushSlash: Strike = { damage: 18, impact: 'heavy', staggerTicks: 24, stun: true };
export const woundConfig = { maxStacks: 3, durationTicks: 240, intervalTicks: 60 } as const;
const lameSeconds = 1;
const widths = { cross: 5.6, chop: 2.55, rift: 2.7, rush: 3.3 } as const;
export const spreads = { slash: 1.35, cleave: 1.545 } as const;
const riftSlash: Strike = { damage: 26, impact: 'heavy', slow: true };
const riftTurn = Math.PI / 3; // The planted axes can only steer the rift this far from the chop.
export const waveConfig = { gapTicks: 15, speed: 15, width: 3, depth: .7 } as const;
const waveSlash = { damage: 10, impact: 'light' } as const;
// The ward is solid, so nobody can stand inside Kharvex behind the waves.
export const ward = { radius: 2.6, pushSpeed: 14 } as const;
export const toxinConfig = { maxStacks: 3, durationTicks: 300, intervalTicks: 60 } as const;
// The dive borrows the area of Earth's third hit.
export const diveRadius = 3.9;
const diveSlam: Strike = { damage: 30, impact: 'heavy', staggerTicks: 30, stun: true };
const diveLaunch = seconds(42);
/** Share of the dive spent falling. Zero while Kharvex still hovers and tracks. */
export const divePlunge = (b: Kharvex) => b.stage === 'dive' ? clamp((b.elapsed - diveLaunch) / (duration(b) - diveLaunch)) : 0;
export const shielded = (b: Kharvex) => b.stage === 'leap' || b.stage === 'volley';
export const impactLifetime = (stage: Move) => stage === 'dive' ? .6 : stage === 'rift' ? .7 : stage === 'bolt' ? .5 : stage === 'chop' ? .36 : .28;
const sidestepTime = (b: Kharvex) => seconds(b.phase === 3 ? 5 : 6);
const launchTime = (b: Kharvex) => b.stage === 'rift'
  ? seconds(b.phase === 3 ? 18 : 22) : seconds(b.phase === 3 ? 20 : 25);
const timeTolerance = 1e-8;

type Opener = 'first' | 'pounce' | 'cross' | 'chop' | 'rush' | 'dive';
const combos: Record<Phase, readonly (readonly Opener[])[]> = {
  1: [['first'], ['pounce'], ['cross'], ['chop'], ['rush']],
  2: [['rush'], ['pounce'], ['chop'], ['first'], ['cross']],
  3: [['dive', 'first'], ['pounce', 'cross'], ['dive', 'rush'], ['first', 'rush'], ['dive', 'cross'], ['chop', 'rush']],
};
const engageRange: Record<Opener, number> = { first: meleeReach, pounce: 7.6, cross: 13, chop: 5.8, rush: 11, dive: 14 };

export function getKharvex(state: GameState) {
  return state.entities.get(kharvexId) as Kharvex | undefined;
}

export function spawnKharvex(state: GameState, id = kharvexId, position: GroundPoint = { x: 0, z: -8 }) {
  const boss: Kharvex = {
    kind: 'boss', id, position, start: position, end: position, radius: 1.08,
    facing: 0, stage: 'hunt', phase: 1, elapsed: 0, side: 1, index: 1, travel: 0, waves: [],
    get damageTakenMultiplier() { return shielded(this) ? 0 : 1; },
  };
  ensureCombatHealth(boss, kharvexHp);
  state.entities.set(boss.id, boss);
  return boss;
}

function duration(boss: Kharvex) {
  const ticks = boss.phase === 3 ? wingedTicks[boss.stage] : undefined;
  return ticks === undefined ? moves[boss.stage][1] : seconds(ticks);
}

const clamp = (t: number) => Math.max(0, Math.min(1, t));

export function progress(boss: Kharvex) {
  const total = duration(boss);
  return total > 0 ? clamp(boss.elapsed / total) : 0;
}

const distance = (a: GroundPoint, b: GroundPoint) => Math.hypot(a.x - b.x, a.z - b.z);

// The lane countdown ends at launch, before the travel animation finishes.
export function warningProgress(b: Kharvex) {
  if (b.stage === 'bolt') return 1;
  if (b.stage !== 'pounce' && b.stage !== 'rush' && b.stage !== 'rift') return progress(b);
  const start = b.stage === 'pounce' ? sidestepTime(b) : 0;
  return clamp((b.elapsed - start) / (launchTime(b) - start));
}

function offset(p: GroundPoint, angle: number, length: number) {
  return { x: p.x + Math.sin(angle) * length, z: p.z + Math.cos(angle) * length };
}

function aimAt(boss: Kharvex, target: GroundPoint) {
  const { x, z } = boss.position;
  return x === target.x && z === target.z ? boss.facing : Math.atan2(target.x - x, target.z - z);
}

function walk(boss: Kharvex, angle: number, dt: number, state: GameState) {
  const slow = state.timeSeconds < (boss.slowUntil ?? 0) ? .73 : 1;
  const speed = boss.phase === 3 ? wingedWalkSpeed : walkSpeed;
  const { halfWidth, halfDepth } = state.bounds ?? districtConfig;
  const p = offset(boss.position, angle, dt * speed * slow);
  const r = boss.radius;
  const end = { x: Math.max(r - halfWidth, Math.min(halfWidth - r, p.x)),
    z: Math.max(r - halfDepth, Math.min(halfDepth - r, p.z)) };
  boss.position = moveAgainstObstacles(boss.position, end, r, getObstacles(state));
}

function setLane(b: Kharvex, state: GameState, range: number, width: number, landing: boolean, solid: boolean) {
  const { halfWidth, halfDepth } = state.bounds ?? districtConfig;
  const margin = solid ? b.radius : 0;
  const rayLimit = (coordinate: number, direction: number, halfExtent: number) => {
    if (Math.abs(direction) < 1e-9) return Infinity;
    return ((halfExtent - margin) * Math.sign(direction) - coordinate) / direction;
  };
  // Clip along the locked ray so the travel, warning and hurtbox stay on the same axis.
  const length = Math.max(0, Math.min(range,
    rayLimit(b.start.x, Math.sin(b.facing), halfWidth), rayLimit(b.start.z, Math.cos(b.facing), halfDepth)));
  const end = offset(b.start, b.facing, length);
  b.end = solid ? moveAgainstObstacles(b.start, end, b.radius, getObstacles(state)) : end;
  b.area = { shape: 'lane', length: distance(b.start, b.end), width, landing };
}

function overlaps(area: Footprint, start: GroundPoint, facing: number, player: GameEntity) {
  const dx = player.position.x - start.x, dz = player.position.z - start.z;
  const angle = facing + (area.shape === 'arc' ? area.angle : 0);
  const x = Math.abs(dx * Math.cos(angle) - dz * Math.sin(angle));
  const z = dz * Math.cos(angle) + dx * Math.sin(angle);
  if (area.shape === 'lane') {
    return !area.landing &&
      Math.hypot(Math.max(0, x - area.width / 2), Math.max(0, -z, z - area.length)) <= player.radius;
  }
  // Project onto the nearest ray of the sector and clamp onto its radial interval.
  const delta = Math.max(0, Math.atan2(x, z) - area.spread);
  const d = Math.hypot(x, z);
  const along = d * Math.cos(delta);
  const nearest = Math.max(0, Math.min(area.length, along));
  return Math.hypot(d * Math.sin(delta), along - nearest) <= player.radius;
}

export function inStrike(boss: Kharvex, player: GameEntity) {
  return !!boss.area && overlaps(boss.area, boss.start, boss.facing, player);
}

const woundSources = new WeakMap<NonNullable<GameEntity['wound']>, { id: string; attackPrefix: string }>();

export function createKharvexSimulation(getPlayer: (state: GameState) => GameEntity | undefined,
  practice?: { boss: Kharvex; spawnTick: number }): GameModule {
  const attackPrefix = practice ? 'kharvex-' + practice.boss.id + ':' + practice.spawnTick + ':' : 'kharvex-';
  const findBoss = (state: GameState) => practice
    ? (state.entities.get(practice.boss.id) === practice.boss ? practice.boss : undefined)
    : getKharvex(state);
  const hits: AttackHits = new Map();
  const strikeHits: AttackHits = new Map();
  let queue: Opener[] = [];
  let comboIndex = 0;
  let attackSerial = 0;
  let opened = false;
  let riftBase = 0;
  let waveSerial = 0;
  const waveHits: AttackHits = new Map();

  function begin(b: Kharvex, stage: Move, index: Index = 1) {
    b.stage = stage;
    b.elapsed = b.travel = 0;
    b.index = index;
    b.area = undefined;
    b.start = b.end = b.position;
    attackSerial++;
    strikeHits.clear();
  }

  function melee(b: Kharvex, stage: 'first' | 'second' | 'cleave', index: Index = 1) {
    begin(b, stage, index);
    b.area = stage === 'cleave'
      ? { shape: 'arc', angle: 0, spread: spreads.cleave, length: 3.25 }
      : { shape: 'arc', angle: .42 * b.side, spread: spreads.slash, length: meleeReach };
  }

  function nextOpener(b: Kharvex, player: GameEntity, state: GameState, fallback: 'recover' | 'stuck' = 'recover') {
    const opener = queue.shift();
    if (!opener) return begin(b, fallback);
    b.facing = aimAt(b, player.position);
    b.side = b.side === 1 ? -1 : 1;
    if (opener === 'first') return melee(b, 'first');
    begin(b, opener);
    switch (opener) {
      case 'cross': setLane(b, state, 15, widths.cross, false, false); break;
      case 'chop': b.area = { shape: 'lane', length: 3.9, width: widths.chop, landing: false }; break;
      case 'rush': setLane(b, state, 13, widths.rush, false, true); break;
      case 'dive': track(b, player, state); break;
    }
  }

  /** Charged moves keep their aim and their warning on the player until the moment of release. */
  function track(b: Kharvex, player: GameEntity, state: GameState) {
    if (b.stage === 'dive') {
      if (b.elapsed >= diveLaunch - timeTolerance) return;
      const { halfWidth, halfDepth } = state.bounds ?? districtConfig;
      const r = b.radius;
      b.facing = aimAt(b, player.position);
      b.end = { x: Math.max(r - halfWidth, Math.min(halfWidth - r, player.position.x)),
        z: Math.max(r - halfDepth, Math.min(halfDepth - r, player.position.z)) };
      b.start = b.end;
      b.area = { shape: 'arc', angle: 0, spread: Math.PI, length: diveRadius };
      return;
    }
    if (b.stage !== 'cross' && b.stage !== 'chop' && b.elapsed >= launchTime(b) - timeTolerance) return;
    switch (b.stage) {
      case 'cross': b.facing = aimAt(b, player.position); setLane(b, state, 15, widths.cross, false, false); break;
      case 'chop': b.facing = aimAt(b, player.position); break;
      case 'rush': b.facing = aimAt(b, player.position); setLane(b, state, 13, widths.rush, false, true); break;
      case 'rift': {
        const turn = aimAt(b, player.position) - riftBase;
        const near = Math.atan2(Math.sin(turn), Math.cos(turn));
        b.facing = riftBase + Math.max(-riftTurn, Math.min(riftTurn, near));
        setLane(b, state, 13, widths.rift, false, false);
        break;
      }
      case 'pounce':
        if (!b.area) break;
        b.facing = aimAt(b, player.position);
        setLane(b, state, Math.min(5, Math.max(0, distance(b.position, player.position) - 1.05)), 2.6, true, true);
        break;
    }
  }

  function hunt(b: Kharvex, player: GameEntity, dt: number, state: GameState) {
    const d = distance(b.position, player.position);
    b.facing = aimAt(b, player.position);
    const rotation = combos[b.phase];
    const combo = rotation[comboIndex];
    if (d > engageRange[combo[0]]) {
      walk(b, b.facing, dt, state);
      b.start = b.end = b.position;
      return;
    }
    comboIndex = (comboIndex + 1) % rotation.length;
    queue = [...combo];
    nextOpener(b, player, state);
  }

  // The cut leaves the axes and runs along the floor towards the player's position at impact.
  function startRift(b: Kharvex, player: GameEntity, state: GameState) {
    riftBase = b.facing;
    begin(b, 'rift');
    track(b, player, state);
  }

  function volley(b: Kharvex, player: GameEntity, previous: number, dt: number) {
    b.facing = aimAt(b, player.position);
    const gapToWard = ward.radius - distance(b.position, player.position);
    if (gapToWard > 0) player.position = offset(player.position, b.facing, Math.min(gapToWard, ward.pushSpeed * dt));
    const gap = seconds(waveConfig.gapTicks);
    if (Math.floor((b.elapsed - timeTolerance) / gap) === Math.floor((previous - timeTolerance) / gap)) return;
    b.side = b.side === 1 ? -1 : 1;
    b.waves.push({ id: attackPrefix + 'wave-' + ++waveSerial, origin: b.position, angle: b.facing, distance: b.radius });
  }

  // Waves cross the whole arena and outlive the stage that threw them.
  function advanceWaves(b: Kharvex, player: GameEntity, dt: number, context: GameContext) {
    const { state } = context;
    const { halfWidth, halfDepth } = state.bounds ?? districtConfig;
    b.waves = b.waves.filter(wave => {
      const from = offset(wave.origin, wave.angle, wave.distance - waveConfig.depth);
      wave.distance += waveConfig.speed * dt;
      const length = waveConfig.depth + waveConfig.speed * dt;
      if (overlaps({ shape: 'lane', length, width: waveConfig.width, landing: false }, from, wave.angle, player)) {
        const hit = resolveAttackHit({ ...waveSlash, id: wave.id, sourceId: b.id, targetId: player.id,
          area: { shape: 'circle', center: player.position, radius: 0 } }, player, waveHits, context);
        if (hit && getCombatHealth(player)?.hp) {
          const active = player.toxin && state.tick < player.toxin.untilTick ? player.toxin : undefined;
          player.toxin = { stacks: Math.min(toxinConfig.maxStacks, (active?.stacks ?? 0) + 1),
            untilTick: state.tick + toxinConfig.durationTicks, nextTick: active?.nextTick ?? state.tick + toxinConfig.intervalTicks };
        }
      }
      const tip = offset(wave.origin, wave.angle, wave.distance);
      const inside = Math.abs(tip.x) < halfWidth + 1.5 && Math.abs(tip.z) < halfDepth + 1.5;
      if (!inside) waveHits.delete(wave.id);
      return inside;
    });
  }

  function deal(b: Kharvex, player: GameEntity, context: GameContext, area: HitArea, strike: Strike) {
    const id = attackPrefix + attackSerial;
    const { stun, wound, slow, ...attack } = strike;
    const { state } = context;
    const staggers = player.damageTakenMultiplier === 1;
    const hit = resolveAttackHit({
      ...attack, id, sourceId: b.id, targetId: player.id, area,
    }, player, strikeHits, context);
    if (hit && getCombatHealth(player)?.hp) {
      if (stun && staggers) player.stunnedUntilTick = state.tick + (attack.staggerTicks ?? 0);
      if (slow) player.slowUntil = state.timeSeconds + lameSeconds;
      // Armor that absorbs the whole cut also prevents the wound.
      if (wound && hit.damage > 0) {
        const open = player.wound && state.tick < player.wound.untilTick ? player.wound : undefined;
        const effect = {
          stacks: Math.min(woundConfig.maxStacks, (open?.stacks ?? 0) + wound),
          untilTick: state.tick + woundConfig.durationTicks,
          nextTick: open?.nextTick ?? state.tick + woundConfig.intervalTicks,
        };
        player.wound = effect;
        woundSources.set(effect, { id: b.id, attackPrefix });
      }
    }
  }

  function poison(b: Kharvex, player: GameEntity, context: GameContext) {
    const { toxin } = player;
    const { tick } = context.state;
    if (!toxin) return;
    if (tick >= toxin.nextTick) {
      toxin.nextTick += toxinConfig.intervalTicks;
      const health = getCombatHealth(player)!;
      const damage = Math.min(toxin.stacks * 2, health.hp - Math.max(1, player.minHp ?? 0));
      if (damage > 0) {
        health.hp -= damage;
        context.emit({ type: 'hit', attackId: attackPrefix + 'toxin-' + tick, sourceId: b.id, targetId: player.id,
          damage, impact: 'light', stunSeconds: 0 });
      }
    }
    if (tick >= toxin.untilTick) player.toxin = undefined;
  }

  function bleed(b: Kharvex, player: GameEntity, context: GameContext) {
    const { wound } = player;
    const { tick } = context.state;
    if (!wound) return;
    if (tick >= wound.nextTick) {
      wound.nextTick += woundConfig.intervalTicks;
      // Bleeding never lands the killing blow.
      const health = getCombatHealth(player)!;
      const damage = Math.min(wound.stacks, health.hp - Math.max(1, player.minHp ?? 0));
      if (damage > 0) {
        health.hp -= damage;
        const source = woundSources.get(wound);
        context.emit({ type: 'hit', attackId: (source?.attackPrefix ?? attackPrefix) + 'wound-' + tick,
          sourceId: source?.id ?? b.id, targetId: player.id,
          damage, impact: 'light', stunSeconds: 0 });
      }
    }
    if (tick >= wound.untilTick) player.wound = undefined;
  }

  function leaveTrace(b: Kharvex, area: Footprint) {
    b.impact = { stage: b.stage, side: b.side, area, facing: b.facing, start: b.start, age: 0 };
  }

  function strike(b: Kharvex, player: GameEntity, context: GameContext, attack: Strike) {
    const area = b.area;
    if (!area) return;
    leaveTrace(b, area);
    if (inStrike(b, player)) deal(b, player, context, { shape: 'circle', center: player.position, radius: 0 }, attack);
  }

  function pounce(b: Kharvex, player: GameEntity, previous: number, state: GameState) {
    const setup = sidestepTime(b);
    const launch = launchTime(b);
    if (!b.area) {
      const aim = aimAt(b, player.position);
      const repositionTime = Math.min(b.elapsed, setup) - Math.min(previous, setup);
      walk(b, aim + b.side * Math.PI / 2, repositionTime, state);
      b.start = b.end = b.position;
      b.facing = aimAt(b, player.position);
      if (b.elapsed < setup - timeTolerance) return;
      const range = Math.max(0, distance(b.position, player.position) - 1.05);
      setLane(b, state, Math.min(5, range), 2.6, true, true);
    } else track(b, player, state);
    b.travel = clamp((b.elapsed - launch) / (duration(b) - launch));
    b.position = pointAlong(b.start, b.end, b.travel);
  }

  function sweep(b: Kharvex, player: GameEntity, from: GroundPoint, to: GroundPoint, context: GameContext) {
    const rush = b.stage === 'rush';
    if (b.area?.shape !== 'lane' || (!rush && b.area.length <= 1e-6)) return;
    if (rush) {
      deal(b, player, context, { shape: 'capsule', from, to, radius: b.area.width / 2 }, rushSlash);
    } else if (overlaps({ ...b.area, length: distance(from, to) }, from, b.facing, player)) {
      // The X and the rift are wide and thin. A capsule would also strike far ahead of them and behind the boss.
      deal(b, player, context, { shape: 'circle', center: player.position, radius: 0 },
        b.stage === 'rift' ? riftSlash : crossSlash);
    }
  }

  function moveSweep(b: Kharvex, player: GameEntity, context: GameContext) {
    const rush = b.stage === 'rush';
    const launch = b.stage === 'bolt' ? 0 : launchTime(b);
    if (b.elapsed <= launch + timeTolerance) return;
    const from = pointAlong(b.start, b.end, b.travel);
    b.travel = clamp((b.elapsed - launch) / (duration(b) - launch));
    const to = pointAlong(b.start, b.end, b.travel);
    if (rush) b.position = to;
    sweep(b, player, from, to, context);
    if (rush && b.area?.length === 0) b.area = undefined;
  }

  return {
    reset() {
      hits.clear();
      strikeHits.clear();
      waveHits.clear();
      waveSerial = 0;
      queue = [];
      comboIndex = attackSerial = 0;
      opened = false;
    },
    command(cmd, context) {
      if (cmd.type === 'attack-ended') hits.delete(cmd.attackId);
      if (cmd.type !== 'attack') return;
      const boss = findBoss(context.state);
      if (!boss || cmd.attack.targetId && cmd.attack.targetId !== boss.id) return;
      resolveAttackHit({ ...cmd.attack, stunSeconds: 0 }, boss, hits, context);
    },
    step(dt, context) {
      const { state } = context;
      const boss = findBoss(state);
      const health = getCombatHealth(boss);
      const player = getPlayer(state);
      if (!boss || !health?.hp || !player || getCombatHealth(player)?.hp === 0) return;

      bleed(boss, player, context);
      poison(boss, player, context);
      const delta = dt * (1 - (state.frost?.slow ?? 0));
      if (boss.waves.length) advanceWaves(boss, player, delta, context);
      const hpPercent = 100 * health.hp / health.maxHp;
      if (boss.impact) {
        boss.impact.age += delta;
        if (boss.impact.age >= impactLifetime(boss.impact.stage)) boss.impact = undefined;
      }
      if (boss.phase === 2 && hpPercent <= 35 && !shielded(boss)) {
        boss.phase = 3;
        boss.impact = undefined;
        comboIndex = 0;
        opened = true;
        queue = [];
        return begin(boss, 'molt');
      }
      // A burst past both thresholds still plays the shielded volley first.
      if (boss.phase === 1 && (hpPercent <= 35 || (hpPercent <= 70 &&
          (boss.stage === 'hunt' || boss.stage === 'recover' || boss.stage === 'stuck')))) {
        boss.phase = 2;
        comboIndex = 0;
        opened = true;
        queue = [];
        return begin(boss, 'leap');
      }
      if (boss.stage === 'hunt') {
        if (!opened) {
          comboIndex = distance(boss.position, player.position) > meleeReach ? 1 : 0;
          opened = true;
        }
        return hunt(boss, player, delta, state);
      }
      const previous = boss.elapsed;
      const end = duration(boss);
      boss.elapsed = previous + delta >= end - timeTolerance ? end : previous + delta;
      if (boss.stage === 'leap') {
        boss.facing = aimAt(boss, player.position);
        boss.travel = progress(boss);
        boss.position = pointAlong(boss.start, { x: 0, z: 0 }, boss.travel);
      }
      if (boss.stage === 'volley') volley(boss, player, previous, delta);
      if (boss.stage === 'dive') {
        track(boss, player, state);
        const plunge = divePlunge(boss);
        // Close the remaining gap each tick, so the fall always ends on the locked point.
        if (plunge > 0) {
          const before = clamp((previous - diveLaunch) / (end - diveLaunch));
          boss.position = pointAlong(boss.position, boss.end, plunge >= 1 ? 1 : (plunge - before) / (1 - before));
        }
        boss.travel = plunge;
      }
      if (boss.stage === 'cross' || boss.stage === 'chop' || boss.stage === 'rush' || boss.stage === 'rift') track(boss, player, state);
      if (boss.stage === 'pounce') pounce(boss, player, previous, state);
      if (boss.stage === 'rush' || boss.stage === 'bolt' || boss.stage === 'rift') moveSweep(boss, player, context);
      if (boss.elapsed < end) return;

      switch (boss.stage) {
        case 'recover': case 'stuck': case 'molt': return begin(boss, 'hunt');
        case 'leap':
          leaveTrace(boss, { shape: 'arc', angle: 0, spread: Math.PI, length: 2.6 });
          return begin(boss, 'volley');
        case 'volley': return begin(boss, 'hunt');
        case 'dive':
          strike(boss, player, context, diveSlam);
          return nextOpener(boss, player, state);
        case 'pounce': return melee(boss, 'cleave', boss.index);
        case 'cleave':
          strike(boss, player, context, cleaveSlash);
          if (boss.index === 3) return nextOpener(boss, player, state);
          boss.side = boss.side === 1 ? -1 : 1;
          return begin(boss, 'pounce', boss.index === 1 ? 2 : 3);
        case 'first':
          strike(boss, player, context, normalSlash);
          boss.side = boss.side === 1 ? -1 : 1;
          return melee(boss, 'second');
        case 'second':
          strike(boss, player, context, normalSlash);
          return nextOpener(boss, player, state);
        case 'cross':
          // The X first contacts at release, then carries that same hit history along its flight.
          boss.stage = 'bolt';
          boss.elapsed = 0;
          return sweep(boss, player, boss.start, boss.start, context);
        case 'chop':
          strike(boss, player, context, { damage: 18, impact: 'heavy' });
          return startRift(boss, player, state);
        case 'rift':
          if (boss.area) leaveTrace(boss, boss.area);
          return nextOpener(boss, player, state, 'stuck');
        case 'bolt':
          if (boss.area) leaveTrace(boss, boss.area);
          return nextOpener(boss, player, state);
        case 'rush': return nextOpener(boss, player, state);
      }
    },
  };
}

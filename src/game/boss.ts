import { attackOverlaps, ensureCombatHealth, getCombatHealth, playerMaxHp, resolveAttackHit } from './combat';
import type { AttackHits } from './combat';
import { arenaConfig, silkSlow, simulationConfig } from './config';
import type { Attack, GameContext, GameEntity, GameModule, GameState, GroundPoint, HitArea } from './contracts';

export const bossId = 'varkha';
export const bossName = 'Varkha, Mẫu Chúa Khe Nứt';
export const bossMaxHp = 1650;
export const bossBreakRatio = 0.5;

export type BossAttack = 'charge' | 'fissures' | 'quake' | 'acid';
export type BossPhase = 1 | 2;
export type BossStage = 'approach' | 'windup' | 'locked' | 'striking' | 'recovery' |
  'staggered' | 'breaking' | 'defeated';
export type BossResult = 'fighting' | 'victory' | 'defeat';

export type BossArea = HitArea | {
  readonly shape: 'annulus';
  readonly center: GroundPoint;
  readonly innerRadius: number;
  readonly radius: number;
};

// World-space metres (XZ). Active areas are exactly the samples used for damage.
export interface BossTelegraph {
  readonly id: string;
  readonly area: BossArea;
  readonly attack: BossAttack;
  readonly state: 'interruptible' | 'warning' | 'active';
  readonly startsAt: number;
  readonly endsAt: number;
  readonly resolvesAt: number;
}

export interface BossPose {
  readonly phase: BossPhase;
  readonly stage: BossStage;
  readonly attack: BossAttack | null;
  readonly direction: GroundPoint;
  readonly stageStartedAt: number;
  readonly stageEndsAt: number;
  readonly attackStartedAt: number | null;
  readonly hurtUntil: number;
  readonly electrifiedUntil: number;
  readonly moving: boolean;
  readonly interruptible: boolean;
  readonly guarded: boolean;
  readonly exposedCore: boolean;
}

export interface BossEntity extends GameEntity {
  readonly kind: 'boss';
  acidEnabled?: boolean;
  poison?: { stacks: number; nextTick: number; untilTick: number };
  acidSplash?: { start: number; center: GroundPoint };
  eruption?: { id: string; start: number; center: GroundPoint };
  pose: BossPose;
  telegraphs: readonly BossTelegraph[];
}

interface Strike {
  id: string;
  area: HitArea;
  shownAt: number;
  impactAt: number;
  endsAt: number;
  damage: number;
}

interface Cast {
  attack: BossAttack;
  start: number;
  impact: number;
  activeEnd: number;
  end: number;
  id: string;
  origin: GroundPoint;
  direction: GroundPoint;
  destination: GroundPoint | null;
  strikes: Strike[];
  nextFissureAt: number;
  acidContact?: boolean;
}

const attackOrder: readonly BossAttack[] = ['charge', 'fissures', 'quake'];
const tempo = 1.1;
const acid = { range: 8, wait: 1.5, lock: .85 / tempo, cooldown: 7, radius: .52, speed: 32 * tempo } as const;
const poisonInterval = Math.round(.2 / simulationConfig.stepSeconds);
const bossStart = { x: 0, z: -5.2 };
const chargeRadius = 1.28;
const bossInset = 1.45;
const quakeInner = 2.35;
const quakeReach = 10.5;
const quakeWidth = 0.65;
const quakeTravel = 1.02 / tempo;
const pulsePeriod = 1.58 / tempo;
const fissurePattern = {
  1: { count: 5, interval: 0.55 / tempo, radius: 1.56 },
  2: { count: 7, interval: 0.5 / tempo, radius: 1.72 },
};
export const eggSites = [{ x: -5.2, z: -2.7 }, { x: 5.2, z: -2.7 }, { x: 0, z: 4.3 }];
export const eggHp = 100;
export const sleepSeconds = 5;
const shellThrowMultiplier = 0.5;
const hammerHitCapacity = 2;
const hammerHitRechargeSeconds = 0.32;
const epsilon = 1e-8;
const up = { x: 0, z: 1 };

export function getBoss(state: GameState): BossEntity | undefined {
  const entity = state.entities.get(bossId);
  return entity?.kind === 'boss' ? entity as BossEntity : undefined;
}

export function getBossPose(boss: BossEntity): BossPose {
  return boss.pose;
}

function unit(from: GroundPoint, to: GroundPoint, fallback: GroundPoint): GroundPoint {
  const x = to.x - from.x;
  const z = to.z - from.z;
  const length = Math.hypot(x, z);
  return length > epsilon ? { x: x / length, z: z / length } : fallback;
}

function along(from: GroundPoint, direction: GroundPoint, distance: number): GroundPoint {
  return { x: from.x + direction.x * distance, z: from.z + direction.z * distance };
}

// Stop along the ray when it meets an inset edge. Clamping each axis would bend the charge.
function boundedDistance(from: GroundPoint, direction: GroundPoint, distance: number) {
  const x = arenaConfig.halfWidth - bossInset;
  const z = arenaConfig.halfDepth - bossInset;
  const toEdge = (start: number, component: number, limit: number) =>
    Math.abs(component) < epsilon ? Infinity : ((component > 0 ? limit : -limit) - start) / component;
  return Math.max(0, Math.min(distance, toEdge(from.x, direction.x, x), toEdge(from.z, direction.z, z)));
}

function clampToArena(point: GroundPoint): GroundPoint {
  const x = arenaConfig.halfWidth - bossInset;
  const z = arenaConfig.halfDepth - bossInset;
  return { x: Math.max(-x, Math.min(x, point.x)), z: Math.max(-z, Math.min(z, point.z)) };
}

function chargeLockSeconds(phase: BossPhase) {
  return (phase === 2 ? 0.46 : 0.54) / tempo;
}

export function bossAreaOverlaps(area: BossArea, position: GroundPoint, radius: number) {
  if (area.shape !== 'annulus') return attackOverlaps(area, { position, radius });
  const distance = Math.hypot(position.x - area.center.x, position.z - area.center.z);
  return distance + radius + epsilon >= area.innerRadius && distance - radius - epsilon <= area.radius;
}

export function createBossSimulation(findPlayer: (state: GameState) => GameEntity | undefined,
  hatch?: (state: GameState, position: GroundPoint, index: number) => void,
  practice?: { id: string; position: GroundPoint }) {
  let enemy: BossEntity;
  let result: BossResult = 'fighting';
  let cast: Cast | null = null;
  let order = 0;
  let serial = 0;
  let distantSeconds = 0;
  let nextAcid = 0;
  let nextAt = 0;
  let hammerHitBudget = hammerHitCapacity;
  let hammerBudgetAt = 0;
  const hits: AttackHits = new Map();
  const outgoing: AttackHits = new Map();
  let spawnTick = 0;

  function attackId(name: string, number: number) {
    return practice ? name + '-' + practice.id + ':' + spawnTick + ':' + number : name + '-' + number;
  }

  function eggId(index: number) {
    return practice ? practice.id + ':' + spawnTick + ':egg-' + index : 'egg-' + index;
  }

  function stage(kind: BossStage, now: number, end: number, changes: Partial<BossPose> = {}) {
    const previous = enemy.pose;
    enemy.pose = {
      ...previous, ...changes, stage: kind,
      stageStartedAt: previous.stage === kind ? previous.stageStartedAt : now,
      stageEndsAt: end,
      interruptible: kind === 'windup' && cast?.attack === 'charge',
      guarded: kind === 'breaking' || kind === 'locked' || kind === 'striking' || (kind === 'windup' && cast?.attack !== 'charge'),
    };
  }

  function cancelCast() {
    cast = null;
    outgoing.clear();
    enemy.telegraphs = [];
    enemy.pose = { ...enemy.pose, attack: null, attackStartedAt: null, exposedCore: false, moving: false };
  }

  function finish(winner: BossResult, now: number) {
    result = winner;
    delete enemy.poison;
    delete enemy.acidSplash;
    delete enemy.eruption;
    cancelCast();
    stage(winner === 'victory' ? 'defeated' : 'approach', now, now);
  }

  function face(direction: GroundPoint) {
    enemy.facing = Math.atan2(direction.x, direction.z);
    enemy.pose = { ...enemy.pose, direction };
  }

  function beginAcid(now: number) {
    const origin = enemy.position;
    const direction = enemy.pose.direction;
    const impact = now + acid.lock;
    const distance = Math.min(...(['x', 'z'] as const).map(axis => {
      const limit = axis === 'x' ? arenaConfig.halfWidth : arenaConfig.halfDepth;
      const d = direction[axis];
      return Math.abs(d) < epsilon ? Infinity : (Math.sign(d) * limit - origin[axis]) / d;
    }));
    const activeEnd = impact + distance / acid.speed;
    cast = {
      id: attackId('acid', ++serial), attack: 'acid', start: now, impact, activeEnd, end: activeEnd + .45,
      origin, direction, destination: along(origin, direction, distance), strikes: [], nextFissureAt: now,
    };
    stage('locked', now, impact, { attack: 'acid', attackStartedAt: now, moving: false });
    distantSeconds = 0;
  }

  function begin(attack: BossAttack, now: number) {
    const phaseTwo = enemy.pose.phase === 2;
    const windup = attack === 'charge' ? (phaseTwo ? 0.69 : 0.79) : attack === 'quake'
      ? (phaseTwo ? 0.84 : 1.03) : (phaseTwo ? 0.74 : 0.83);
    const impact = now + windup / tempo;
    const pattern = fissurePattern[enemy.pose.phase];
    const activeEnd = impact + (attack === 'charge' ? (phaseTwo ? 0.27 : 0.34) / tempo :
      attack === 'quake' ? quakeTravel + 0.11 + pulsePeriod * (phaseTwo ? 2 : 1) : (pattern.count - 1) * pattern.interval + 0.15);
    const end = activeEnd + (attack === 'quake' ? (phaseTwo ? 1.62 : 1.93) : phaseTwo ? 0.63 : 0.86);
    cast = {
      attack, start: now, impact, activeEnd, end, id: attackId('varkha', ++serial),
      origin: enemy.position, direction: enemy.pose.direction, destination: null, strikes: [],
      nextFissureAt: now,
    };
    stage('windup', now, attack === 'charge' ? impact - chargeLockSeconds(enemy.pose.phase) : impact,
      { attack, attackStartedAt: now, moving: false });
  }

  function infect(tick: number) {
    // Refresh without postponing a pulse already due on the current schedule.
    const stacks = Math.min(3, (enemy.poison?.stacks ?? 0) + 1);
    enemy.poison = { stacks, nextTick: enemy.poison?.nextTick ?? tick + poisonInterval,
      untilTick: tick + stacks * 5 * poisonInterval };
  }

  function tickPoison(player: GameEntity, context: GameContext) {
    const tick = context.state.tick;
    const effect = enemy.poison;
    if (!effect) return;
    if (tick >= effect.nextTick) {
      effect.nextTick += poisonInterval;
      const health = getCombatHealth(player)!;
      const floor = practice ? (player.minHp ?? 0) : 0;
      const damage = Math.min(effect.stacks === 3 ? 2 : 1, Math.max(0, health.hp - floor));
      if (damage > 0) {
        health.hp -= damage;
        context.emit({ type: 'hit', attackId: attackId('venom', tick), sourceId: enemy.id,
          targetId: player.id, damage, impact: 'light', stunSeconds: 0 });
        if (health.hp === 0) context.emit({ type: 'entity-defeated', entityId: player.id });
      }
    }
    if (tick >= effect.untilTick) delete enemy.poison;
  }

  function hitPlayer(id: string, area: BossArea, damage: number, player: GameEntity, context: GameContext,
    impact: Attack['impact'] = 'heavy') {
    if (area.shape === 'annulus' && !bossAreaOverlaps(area, player.position, player.radius)) return;
    const hitArea: HitArea = area.shape === 'annulus'
      ? { shape: 'circle', center: area.center, radius: area.radius } : area;
    const hit = resolveAttackHit({
      id, sourceId: enemy.id, targetId: player.id, area: hitArea, damage, impact,
    }, player, outgoing, context);
    if (hit) infect(context.state.tick);
  }

  function charge(plan: Cast, player: GameEntity, now: number): BossTelegraph[] {
    const phaseTwo = enemy.pose.phase === 2;
    const lockAt = plan.impact - chargeLockSeconds(enemy.pose.phase);
    if (!plan.destination) {
      plan.direction = unit(plan.origin, player.position, plan.direction);
      face(plan.direction);
      const distance = Math.hypot(player.position.x - plan.origin.x, player.position.z - plan.origin.z);
      const reach = boundedDistance(plan.origin, plan.direction, Math.max(4.2, Math.min(12, distance + 2.2)));
      const end = along(plan.origin, plan.direction, reach);
      if (now + epsilon >= lockAt) {
        plan.destination = end;
        if (phaseTwo) {
          const impactAt = plan.activeEnd + 0.95;
          plan.strikes.push({
            id: `${plan.id}-echo`, area: { shape: 'circle', center: end, radius: 2.6 }, damage: 17,
            shownAt: plan.activeEnd, impactAt, endsAt: impactAt + 0.10,
          });
          plan.end = impactAt + 0.64;
        }
      }
      if (!plan.destination) return [{
        id: plan.id, area: { shape: 'capsule', from: plan.origin, to: end, radius: chargeRadius },
        attack: plan.attack, state: 'interruptible', startsAt: plan.start, endsAt: lockAt, resolvesAt: plan.impact,
      }];
    }
    if (now < plan.impact - epsilon) {
      stage('locked', now, plan.impact);
      return [{
        id: plan.id, area: { shape: 'capsule', from: plan.origin, to: plan.destination, radius: chargeRadius },
        attack: plan.attack, state: 'warning', startsAt: lockAt, endsAt: plan.impact, resolvesAt: plan.impact,
      }];
    }
    return [];
  }

  function fissures(plan: Cast, player: GameEntity, now: number) {
    const phaseTwo = enemy.pose.phase === 2;
    const index = plan.strikes.length;
    const { count, interval, radius } = fissurePattern[enemy.pose.phase];
    if (now + epsilon >= plan.nextFissureAt && index < count) {
      const impactAt = plan.impact + index * interval;
      const center = player.position;
      plan.strikes.push({
        id: `${plan.id}-${index}`, area: { shape: 'circle', center, radius },
        shownAt: now, impactAt, endsAt: impactAt + 0.11, damage: phaseTwo ? 16 : 14,
      });
      face(unit(enemy.position, center, plan.direction));
      plan.nextFissureAt = plan.start + (index + 1) * interval;
    }
    if (now >= plan.impact - epsilon && now < plan.activeEnd + epsilon) stage('striking', now, plan.activeEnd);
  }

  function shockwave(plan: Cast, now: number): BossTelegraph[] {
    if (now >= plan.activeEnd - epsilon) return [];
    const wave = Math.max(0, Math.floor((now - plan.impact + pulsePeriod - quakeTravel - 0.11 + epsilon) / pulsePeriod));
    const impact = plan.impact + wave * pulsePeriod;
    const start = wave ? impact - pulsePeriod + quakeTravel + 0.11 : plan.start;
    const id = plan.id + '-wave-' + wave;
    if (now < impact - epsilon) return [
      {
        id: id + '-sweep', area: { shape: 'annulus', center: plan.origin, innerRadius: quakeInner, radius: quakeReach },
        attack: plan.attack, state: 'warning', startsAt: start, endsAt: impact, resolvesAt: impact,
      },
      {
        id, area: { shape: 'circle', center: plan.origin, radius: quakeInner },
        attack: plan.attack, state: 'warning', startsAt: start, endsAt: impact, resolvesAt: impact,
      },
    ];
    stage('striking', now, plan.activeEnd);
    const elapsed = now - impact;
    const innerRadius = quakeInner + Math.max(0, (elapsed - 0.11) / quakeTravel) * (quakeReach - quakeInner);
    return [{
      id,
      area: elapsed < 0.11 ? { shape: 'circle', center: plan.origin, radius: quakeInner } : {
        shape: 'annulus', center: plan.origin, innerRadius,
        radius: Math.min(quakeReach, innerRadius + quakeWidth),
      },
      attack: plan.attack, state: 'active', startsAt: impact, endsAt: impact + quakeTravel + 0.11, resolvesAt: impact,
    }];
  }

  function updateCast(plan: Cast, player: GameEntity, dt: number, context: GameContext) {
    const now = context.state.timeSeconds;
    let telegraphs: BossTelegraph[] = [];
    if (plan.attack === 'acid') {
      const active = now >= plan.impact - epsilon;
      if (active && enemy.pose.stage === 'locked') {
        nextAcid = now + acid.cooldown;
        stage('striking', now, plan.activeEnd);
      }
      if (now <= plan.activeEnd + dt && !plan.acidContact) {
        const elapsed = Math.max(0, now - plan.impact);
        const area: HitArea = {
          shape: 'capsule', radius: acid.radius,
          from: active ? along(plan.origin, plan.direction, Math.max(0, elapsed - dt) * acid.speed) : plan.origin,
          to: active ? along(plan.origin, plan.direction, elapsed * acid.speed) : plan.destination!,
        };
        telegraphs.push({ id: plan.id, attack: 'acid', area, state: active ? 'active' : 'warning',
          startsAt: plan.start, endsAt: active ? plan.activeEnd : plan.impact, resolvesAt: plan.impact });
        if (active && bossAreaOverlaps(area, player.position, player.radius)) {
          plan.acidContact = true;
          enemy.acidSplash = { start: now, center: player.position };
          if (player.damageTakenMultiplier !== 0) {
            player.webbedUntilTick = context.state.tick + silkSlow.ticks;
            infect(context.state.tick);
          }
        } else if (active && now >= plan.activeEnd - epsilon) {
          plan.acidContact = true;
          enemy.acidSplash = { start: now, center: plan.destination! };
        }
      }
    } else if (plan.attack === 'charge') {
      telegraphs = charge(plan, player, now);
      if (plan.destination && now >= plan.impact - epsilon && now <= plan.activeEnd + dt + epsilon &&
          (now <= plan.activeEnd + epsilon || enemy.position !== plan.destination)) {
        stage('striking', now, plan.activeEnd);
        const from = enemy.position;
        const distance = Math.hypot(plan.destination.x - plan.origin.x, plan.destination.z - plan.origin.z);
        const progress = Math.max(0, Math.min(1, (now - plan.impact) / (plan.activeEnd - plan.impact)));
        enemy.position = progress === 1 ? plan.destination : along(plan.origin, plan.direction, progress * distance);
        const area: HitArea = { shape: 'capsule', from, to: enemy.position, radius: chargeRadius };
        hitPlayer(plan.id, area, enemy.pose.phase === 2 ? 25 : 22, player, context);
        telegraphs.push({
          id: plan.id, area, attack: plan.attack, state: 'active',
          startsAt: plan.impact, endsAt: plan.activeEnd, resolvesAt: plan.impact,
        });
        if (progress < 1) telegraphs.push({
          id: `${plan.id}-path`,
          area: { shape: 'capsule', from: enemy.position, to: plan.destination, radius: chargeRadius },
          attack: plan.attack, state: 'warning', startsAt: plan.impact, endsAt: plan.activeEnd, resolvesAt: plan.activeEnd,
        });
      } else if (plan.destination && now >= plan.activeEnd) {
        enemy.position = plan.destination;
        outgoing.delete(plan.id);
      }
    } else if (plan.attack === 'fissures') {
      fissures(plan, player, now);
    } else {
      telegraphs = shockwave(plan, now);
      if (telegraphs[0]?.state === 'active') {
        hitPlayer(telegraphs[0].id, telegraphs[0].area, enemy.pose.phase === 2 ? 24 : 21, player, context);
      }
    }

    for (const strike of plan.strikes) {
      if (now + epsilon < strike.shownAt) continue;
      if (now >= strike.endsAt - epsilon) {
        outgoing.delete(strike.id);
        continue;
      }
      const active = now >= strike.impactAt - epsilon;
      if (active) {
        // Preserve the onset across render frames, even on a miss or a short 0.1 s blast.
        if (strike.area.shape === 'circle' && enemy.eruption?.id !== strike.id) {
          enemy.eruption = { id: strike.id, start: now, center: strike.area.center };
        }
        hitPlayer(strike.id, strike.area, strike.damage, player, context,
          plan.attack === 'fissures' ? 'light' : 'heavy');
      }
      telegraphs.push({
        id: strike.id, area: strike.area, attack: plan.attack, state: active ? 'active' : 'warning',
        startsAt: strike.shownAt, endsAt: active ? strike.endsAt : strike.impactAt, resolvesAt: strike.impactAt,
      });
    }
    enemy.telegraphs = telegraphs;
    if (now < plan.activeEnd - epsilon) return;

    const echo = plan.attack === 'charge' && plan.strikes[0];
    if (echo && now >= echo.impactAt - epsilon && now < echo.endsAt - epsilon) {
      stage('striking', now, echo.endsAt);
    } else {
      stage('recovery', now, echo && now < echo.impactAt ? echo.impactAt : plan.end, { exposedCore: plan.attack === 'quake' });
    }
    if (now < plan.end - epsilon) return;
    cancelCast();
    nextAt = now + (enemy.pose.phase === 2 ? 0.43 : 0.62) / tempo;
    stage('approach', now, nextAt);
  }

  function wake(state: GameState) {
    const now = state.timeSeconds;
    if (enemy.pose.stage !== 'breaking' || now + epsilon < nextAt) return;
    eggSites.forEach((_, index) => {
      const egg = state.entities.get(eggId(index));
      if (!egg) return;
      state.entities.delete(egg.id);
      hatch?.(state, egg.position, index);
    });
    stage('approach', now, now);
  }

  function spawn(state: GameState) {
    const now = state.timeSeconds;
    result = 'fighting';
    cast = null;
    order = serial = 0;
    distantSeconds = 0;
    nextAcid = now;
    nextAt = now + 0.95;
    spawnTick = state.tick;
    hammerHitBudget = hammerHitCapacity;
    hammerBudgetAt = now;
    hits.clear();
    outgoing.clear();
    enemy = {
      id: practice?.id ?? bossId, kind: 'boss', position: practice?.position ?? bossStart,
      facing: 0, radius: 1.15, telegraphs: [],
      pose: {
        phase: 1, stage: 'approach', attack: null, direction: up, stageStartedAt: now, stageEndsAt: nextAt,
        attackStartedAt: null, hurtUntil: 0, electrifiedUntil: 0, moving: false, interruptible: false,
        guarded: false, exposedCore: false,
      },
      get damageTakenMultiplier() {
        if (this.pose.exposedCore) return 1.5;
        if (this.pose.interruptible || this.pose.stage === 'staggered' || this.pose.stage === 'breaking') return 0.9;
        return this.pose.phase === 1 ? 0.55 : 0.65;
      },
    };
    if (practice) enemy.acidEnabled = true;
    ensureCombatHealth(enemy, bossMaxHp);
    state.entities.set(enemy.id, enemy);
    return enemy;
  }

  const simulation: GameModule = {
    reset({ state }) {
      const player = findPlayer(state);
      if (!practice && player) ensureCombatHealth(player, playerMaxHp);
      spawn(state);
    },
    command(command, context) {
      if (command.type === 'attack-ended') {
        hits.delete(command.attackId);
        return;
      }
      if (result !== 'fighting' || command.type !== 'attack' ||
          (practice && context.state.entities.get(enemy.id) !== enemy)) return;
      const { attack } = command;
      const { state } = context;
      const now = state.timeSeconds;
      wake(state);
      const clear = attack.id.startsWith('test-clear-');
      if (enemy.pose.stage === 'breaking') {
        for (const [index] of eggSites.entries()) {
          const egg = state.entities.get(eggId(index));
          if (!egg || (attack.targetId && egg.id !== attack.targetId)) continue;
          resolveAttackHit(attack, egg, hits, context);
          if (getCombatHealth(egg)?.hp === 0) state.entities.delete(egg.id);
        }
        if (!clear) return;
      }
      if (attack.targetId && attack.targetId !== enemy.id) return;
      // Commands arrive before this tick's movement and windup updates.
      const frost = state.frost;
      const delay = frost && state.tick < frost.end ? frost.slow * simulationConfig.stepSeconds : 0;
      const interruptible = enemy.pose.interruptible && now < enemy.pose.stageEndsAt + delay - epsilon;
      const received = !interruptible && (attack.stunSeconds ?? 0) > 0 ? { ...attack, stunSeconds: 0 } : attack;

      // Two contacts cover both legs of a fresh throw. Refilling is independent of throw and recall speed.
      const thrown = attack.delivery === 'thrown-hammer';
      const available = Math.min(hammerHitCapacity, hammerHitBudget + (now - hammerBudgetAt) / hammerHitRechargeSeconds);
      const armor = thrown && !enemy.pose.exposedCore ? shellThrowMultiplier : 1;
      const damageScale = thrown && available < 1 - epsilon ? 0 : armor;
      // Stop even a lethal regular hit at half HP before emitting defeat events.
      const hp = getCombatHealth(enemy)!;
      const scale = damageScale * (enemy.damageTakenMultiplier ?? 1);
      const capped = enemy.pose.phase === 1 && !clear && scale > 0
        ? Math.min(received.damage, (hp.hp - hp.maxHp * bossBreakRatio) / scale) : received.damage;
      const hit = resolveAttackHit({ ...received, damage: capped }, enemy, hits, context, damageScale);
      if (!hit) return;
      if (thrown && hit.damage > 0) {
        hammerHitBudget = Math.max(0, available - 1);
        hammerBudgetAt = now;
      }
      const health = getCombatHealth(enemy)!;
      if (health.hp === 0) {
        finish('victory', now);
        return;
      }
      if (hit.damage > 0) enemy.pose = { ...enemy.pose, hurtUntil: now + 0.18 };
      const breakHp = health.maxHp * bossBreakRatio;
      if (enemy.pose.phase === 1 && health.hp <= breakHp + epsilon) {
        health.hp = Math.min(health.hp, breakHp);
        cancelCast();
        delete enemy.eruption;
        delete enemy.acidSplash;
        order = 0;
        nextAt = now + sleepSeconds;
        eggSites.forEach((site, index) => {
          const nearBoss = Math.hypot(site.x - enemy.position.x, site.z - enemy.position.z) < 2.5;
          const position = nearBoss ? { x: site.x, z: site.z + (site.z < 0 ? 4 : -4) } : site;
          const egg: GameEntity = { id: eggId(index), kind: 'egg', position, radius: 0.72, facing: 0 };
          ensureCombatHealth(egg, eggHp);
          state.entities.set(egg.id, egg);
        });
        stage('breaking', now, nextAt, { phase: 2 });
      } else if (hit.stunSeconds > 0) {
        cancelCast();
        nextAt = now + Math.max(0.68, Math.min(1, hit.stunSeconds));
        stage('staggered', now, nextAt);
      }
    },
    step(dt, context) {
      if (result !== 'fighting') return;
      const { state } = context;
      if (practice && state.entities.get(enemy.id) !== enemy) return;
      const now = state.timeSeconds;
      const player = findPlayer(state);
      if (!player) return;
      if (getCombatHealth(player)?.hp) tickPoison(player, context);
      if (getCombatHealth(player)?.hp === 0) {
        if (!practice) finish('defeat', now);
        return;
      }
      const electrifiedUntil = enemy.electrifiedUntil ?? 0;
      if (enemy.pose.electrifiedUntil !== electrifiedUntil) enemy.pose = { ...enemy.pose, electrifiedUntil };
      wake(state);
      if (enemy.pose.stage === 'breaking') {
        distantSeconds = 0;
        return;
      }
      const distance = Math.hypot(player.position.x - enemy.position.x, player.position.z - enemy.position.z);
      distantSeconds = enemy.acidEnabled && distance > acid.range ? distantSeconds + dt : 0;
      const delay = dt * (state.frost?.slow ?? 0);
      if (delay) {
        dt -= delay;
        nextAt += delay;
        if (cast) {
          const pose = enemy.pose;
          enemy.pose = {
            ...pose, stageStartedAt: pose.stageStartedAt + delay, stageEndsAt: pose.stageEndsAt + delay,
          };
          cast.start += delay;
          cast.impact += delay;
          cast.end += delay;
          cast.activeEnd += delay;
          cast.nextFissureAt += delay;
          for (const strike of cast.strikes) {
            strike.shownAt += delay;
            strike.impactAt += delay;
            strike.endsAt += delay;
          }
        }
      }
      if (cast) {
        updateCast(cast, player, dt, context);
        if (!practice && getCombatHealth(player)?.hp === 0) finish('defeat', now);
        return;
      }
      if (enemy.pose.stage === 'staggered' && now < nextAt - epsilon) return;

      const attack = attackOrder[order % attackOrder.length];
      const direction = unit(enemy.position, player.position, enemy.pose.direction);
      const preferredRange = attack === 'fissures' ? 4.25 : attack === 'charge' ? 4.0 : 2.35;
      // A fleeing player can still be pressured. All aim points stay inside the arena.
      const ready = now >= nextAt - epsilon;
      const maxPursuit = 2.05;
      face(direction);
      if (distantSeconds >= acid.wait - epsilon && now >= nextAcid - epsilon) {
        beginAcid(now);
        if (cast) updateCast(cast, player, dt, context);
        return;
      }
      if (ready && (distance <= preferredRange || now >= nextAt + maxPursuit)) {
        order += 1;
        begin(attack, now);
        if (cast) updateCast(cast, player, dt, context);
        return;
      }
      const slowed = now < (enemy.slowUntil ?? 0);
      const speed = (enemy.pose.phase === 2 ? 5.2 : 4.5) * tempo * (slowed ? 0.73 : 1);
      const travel = Math.min(speed * dt, Math.max(0, distance - preferredRange + 0.04));
      const destination = clampToArena(along(enemy.position, direction, travel));
      const moving = Math.hypot(destination.x - enemy.position.x, destination.z - enemy.position.z) > epsilon;
      enemy.position = destination;
      stage('approach', now, Math.max(nextAt, now), { moving });
    },
  };

  return { simulation, spawn, result: () => result };
}

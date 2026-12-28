import { ensureCombatHealth, getCombatHealth, resolveAttackHit, type AttackHits } from './combat';
import type { GameContext, GameEntity, GameModule, GameState, GroundPoint } from './contracts';
import { districtConfig } from './config';
import { firstObstacleContact, getObstacles, pointAlong } from './obstacles';

export const kharvexHp = 5600;
export const kharvexId = 'kharvex';
export const moves = {
  hunt: ['Áp sát', 0], pounce: ['Vồ mồi', .9], first: ['Song liềm I', .6], second: ['Song liềm II', .55],
  side: ['Đảo sườn', .35], hook: ['Móc sườn', .6], chop: ['Bổ dọc', .85],
  recover: ['Hở sườn', 1.4], stuck: ['Kẹt càng', 3.6],
} as const;
type Move = keyof typeof moves;
export type Footprint =
  | { shape: 'lane'; length: number; width: number; landing: boolean }
  | { shape: 'arc'; length: number; angle: number; spread: number };

export interface Kharvex extends GameEntity {
  kind: 'boss';
  stage: Move;
  phase: number;
  elapsed: number;
  side: number;
  start: GroundPoint;
  end: GroundPoint;
  area?: Footprint;
  impact?: { area: Footprint; start: GroundPoint; facing: number; age: number };
}

export function getKharvex(state: GameState) {
  return state.entities.get(kharvexId) as Kharvex | undefined;
}

function phaseOf(percent: number) {
  return percent <= 35 ? 3 : percent <= 70 ? 2 : 1;
}

export function spawnKharvex(state: GameState) {
  const position = { x: 0, z: -8 };
  const boss: Kharvex = {
    kind: 'boss', id: kharvexId, position, start: position, end: position, radius: 1.08,
    facing: 0, stage: 'hunt', phase: 1, elapsed: 0, side: 1,
  };
  ensureCombatHealth(boss, kharvexHp);
  state.entities.set(boss.id, boss);
  return boss;
}

export function progress(boss: Kharvex) {
  return Math.min(1, boss.elapsed / (moves[boss.stage][1] || 1));
}

const distance = (a: GroundPoint, b: GroundPoint) => Math.hypot(a.x - b.x, a.z - b.z);
function offset(p: GroundPoint, angle: number, length: number) {
  return { x: p.x + Math.sin(angle) * length, z: p.z + Math.cos(angle) * length };
}

function inside(p: GroundPoint, r: number) {
  const { halfWidth, halfDepth } = districtConfig;
  return { x: Math.max(r - halfWidth, Math.min(halfWidth - r, p.x)), z: Math.max(r - halfDepth, Math.min(halfDepth - r, p.z)) };
}

// Test the player disk against the exact footprint drawn on the deck.
export function inStrike(boss: Kharvex, player: GameEntity) {
  const a = boss.area;
  if (!a) return false;
  if (a.shape === 'lane' && a.landing) return distance(boss.end, player.position) <= a.width / 2 + player.radius;
  const dx = player.position.x - boss.start.x, dz = player.position.z - boss.start.z;
  const angle = boss.facing + (a.shape === 'arc' ? a.angle : 0);
  const x = Math.abs(dx * Math.cos(angle) - dz * Math.sin(angle));
  const z = dz * Math.cos(angle) + dx * Math.sin(angle);
  if (a.shape === 'lane') {
    return Math.hypot(Math.max(0, x - a.width / 2), Math.max(0, -z, z - a.length)) <= player.radius;
  }
  const delta = Math.max(0, Math.atan2(x, z) - a.spread);
  const d = Math.hypot(x, z);
  const nearest = Math.max(0, Math.min(a.length, d * Math.cos(delta)));
  return Math.hypot(d * Math.sin(delta), d * Math.cos(delta) - nearest) <= player.radius;
}

export function createKharvexSimulation(getPlayer: (state: GameState) => GameEntity | undefined): GameModule {
  const hits: AttackHits = new Map();
  let queue: Move[] = [];
  let short = 0;
  let opener = -1;

  function begin(b: Kharvex, move: Move) {
    b.stage = move;
    b.elapsed = 0;
    b.area = undefined;
    b.start = b.end = b.position;
  }

  function advance(b: Kharvex, player: GameEntity, state: GameState): void {
    const move = queue.shift();
    const target = player.position;
    const d = distance(b.position, target);
    const aim = Math.atan2(target.x - b.position.x, target.z - b.position.z);
    if (!move || (move === 'first' || move === 'second' || move === 'hook' || move === 'chop')
        && d > (move === 'chop' ? 4 : move === 'hook' ? 3.6 : 3) + player.radius) {
      queue = [];
      return begin(b, 'recover');
    }
    begin(b, move);
    if (move === 'side') {
      const lateral = Math.sin(aim - b.facing);
      b.side = Math.abs(lateral) > .05 ? Math.sign(lateral) : -opener;
      const end = offset(b.position, b.facing + b.side * Math.PI / 2, 3);
      if (distance(end, inside(end, b.radius)) > 1e-6 || firstObstacleContact(b.position, end, b.radius, getObstacles(state))) {
        queue.shift(); // No airborne turn, so skip its hook too.
        return advance(b, player, state);
      }
      b.end = end;
      return;
    }
    if (move !== 'second') b.facing = aim;
    if (move === 'pounce') {
      b.end = inside(offset(b.position, aim, Math.max(0, d - 1.1)), b.radius);
      if (distance(b.start, b.end) > 1e-6) b.facing = Math.atan2(b.end.x - b.start.x, b.end.z - b.start.z);
      b.area = { shape: 'lane', length: distance(b.start, b.end), width: 2.6, landing: true };
    } else if (move === 'chop') {
      b.area = { shape: 'lane', length: 4, width: 1.8, landing: false };
    } else {
      b.side = move === 'hook' || move === 'second' ? -b.side : opener;
      b.area = move === 'hook'
        ? { shape: 'arc', angle: 0, spread: .43, length: 3.6 }
        : { shape: 'arc', angle: .52 * b.side, spread: .92, length: 3 };
    }
  }

  function hunt(b: Kharvex, player: GameEntity, dt: number, state: GameState) {
    const health = getCombatHealth(b)!;
    b.phase = phaseOf(100 * health.hp / health.maxHp);
    const d = distance(b.position, player.position);
    const angle = Math.atan2(player.position.x - b.position.x, player.position.z - b.position.z);
    const lateral = Math.sin(angle - b.facing);
    b.facing = angle;
    if (d > (b.phase === 2 ? 2.85 : 9)) {
      const slow = state.timeSeconds < (b.slowUntil ?? 0) ? .73 : 1;
      b.position = inside(offset(b.position, angle, dt * 8.4 * slow), b.radius);
      return;
    }
    opener = Math.abs(lateral) > .12 ? Math.sign(lateral) : -opener;
    queue = ['first', 'second'];
    if (b.phase === 3 || b.phase === 1 && d > 3) queue.unshift('pounce');
    if (b.phase >= 2) queue.push('side', 'hook');
    if (b.phase === 3) queue.push('first', 'second');
    if (b.phase > 1 || short >= 2) queue.push('chop');
    else short++;
    advance(b, player, state);
  }

  function strike(b: Kharvex, player: GameEntity, context: GameContext) {
    if (!b.area) return;
    b.impact = { area: b.area, facing: b.facing, start: b.start, age: 0 };
    if (!inStrike(b, player)) return;
    const heavy = b.stage === 'chop';
    resolveAttackHit({
      id: 'kharvex-' + context.state.tick, sourceId: b.id, targetId: player.id,
      area: { shape: 'circle', center: b.start, radius: b.area.length + 1.3 },
      damage: heavy ? 20 : 8, impact: heavy ? 'heavy' : 'light',
    }, player, new Map(), context);
  }

  return {
    reset() {
      queue = [];
      short = 0;
      opener = -1;
      hits.clear();
    },
    command(cmd, context) {
      if (cmd.type === 'attack-ended') hits.delete(cmd.attackId);
      if (cmd.type !== 'attack') return;
      const boss = getKharvex(context.state);
      if (!boss || cmd.attack.targetId && cmd.attack.targetId !== boss.id) return;
      resolveAttackHit({ ...cmd.attack, stunSeconds: 0 }, boss, hits, context);
    },
    step(dt, context) {
      const { state } = context;
      const boss = getKharvex(state);
      if (!boss || !getCombatHealth(boss)?.hp) return;
      const player = getPlayer(state);
      if (!player) return;
      const delta = dt * (1 - (state.frost?.slow ?? 0));
      if (boss.impact) {
        boss.impact.age += delta;
        if (boss.impact.age >= .19) boss.impact = undefined;
      }
      if (boss.stage === 'hunt') return hunt(boss, player, delta, state);
      boss.elapsed += delta;
      const t = progress(boss);
      if (boss.stage === 'side' || boss.stage === 'pounce') {
        boss.position = pointAlong(boss.start, boss.end, boss.stage === 'side' ? t : Math.max(0, 5 * t - 4));
      }
      if (t < 1 - 1e-8) return;
      if (boss.stage === 'recover' || boss.stage === 'stuck') return begin(boss, 'hunt');
      strike(boss, player, context);
      if (boss.stage === 'chop') {
        short = 0;
        return begin(boss, 'stuck');
      }
      advance(boss, player, state);
    },
  };
}

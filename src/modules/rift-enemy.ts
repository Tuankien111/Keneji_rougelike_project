import { arenaConfig, wardenRing } from '../game/config';
import type { PlayerEntity } from './player';
import { ensureCombatHealth, getCombatHealth, resolveAttackHit } from '../game/combat';
import type { AttackHits } from '../game/combat';
import type { Attack, GameContext, GameEntity, GameState, GroundPoint } from '../game/contracts';
import { firstObstacleContact, getEnemyObstacles } from '../game/obstacles';
import { createRiftView } from '../view/rift-enemy';
import { advanceToward } from './charger';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';

export const riftTypes = {
  warden: { name: 'Hộ Vệ Khe Nứt', hp: 480, radius: 1.1, speed: 3.8, reach: 12 },
  spore: { name: 'Bào Tử', hp: 70, radius: 0.74, speed: 2.4, reach: 12 },
  scythe: { name: 'Liềm Gác', hp: 85, radius: .62, speed: 4.7, reach: 2.2 },
  reaper: { name: 'Liềm Tốc', hp: 45, radius: 0.48, speed: 6.2, reach: 1.5 },
  shield: { name: 'Khiên Thép', hp: 90, radius: 0.76, speed: 3.1, reach: 1.9 },
  miner: { name: 'Phóng Mìn', hp: 60, radius: 0.68, speed: 2.45, reach: 14 },
};

export interface RiftSpawn {
  id: string;
  species: keyof typeof riftTypes;
  position: GroundPoint;
  delay: number;
}

interface Strike {
  innerRadius?: number;
  followUp?: boolean;
  slash?: 1 | 2;
  center: GroundPoint;
  radius: number;
  damage: number;
  windup: number;
  recovery: number;
  warning: string;
  armored?: boolean;
}

export interface RiftEnemy extends GameEntity {
  readonly kind: 'rift';
  species: RiftSpawn['species'];
  phase: 'approach' | 'windup' | 'recovery' | 'stunned';
  until: number;
  flashUntil: number;
  readonly guarding: boolean;
  blockUntil?: number;
  blast?: Pick<Strike, 'center' | 'radius' | 'innerRadius' | 'slash' | 'armored'> & { start: number; facing: number };
  strike?: Strike;
  lastAttack?: 'mark' | 'stomp' | 'ring';
}

export function spawnRift(state: GameState, spawn: RiftSpawn) {
  const { radius, hp } = riftTypes[spawn.species];
  const enemy: RiftEnemy = {
    id: spawn.id, species: spawn.species, kind: 'rift', position: spawn.position,
    facing: Math.atan2(-spawn.position.x, -spawn.position.z), radius,
    phase: 'approach', until: state.timeSeconds + spawn.delay, flashUntil: 0,
    get guarding() {
      return this.species === 'shield' && (this.phase === 'approach' || this.phase === 'windup');
    },
    get damageTakenMultiplier() {
      return this.species === 'warden' && this.phase === 'recovery' ? 1.5 : 1;
    },
  };
  ensureCombatHealth(enemy, hp);
  state.entities.set(enemy.id, enemy);
  return enemy;
}

function shieldBlocks(enemy: RiftEnemy, attack: Attack, player: PlayerEntity) {
  if (!enemy.guarding || attack.delivery === 'tornado' || attack.delivery === 'gust' || attack.delivery === 'vine') return false;
  const { id, area } = attack;
  if (id.startsWith('test-clear-') || id.startsWith('burn:') || id.startsWith('ulti:') || id.includes('-tick-') || id.startsWith('rain:')) return false;
  // Returning feathers and hammers can hit the back even if Keneji is in front.
  const projectile = area.shape === 'capsule' && (attack.delivery === 'thrown-hammer' || attack.delivery === 'feather');
  const origin = attack.origin ?? player.position;
  const dx = projectile ? area.from.x - area.to.x : origin.x - enemy.position.x;
  const dz = projectile ? area.from.z - area.to.z : origin.z - enemy.position.z;
  return Math.sin(enemy.facing) * dx + Math.cos(enemy.facing) * dz > 0.5 * Math.hypot(dx, dz);
}

function predictedTarget(player: PlayerEntity, bounds = arenaConfig) {
  const { halfWidth, halfDepth } = bounds;
  const { position, movement } = player;
  return {
    x: Math.max(-halfWidth, Math.min(halfWidth, position.x + movement.x * 1.5)),
    z: Math.max(-halfDepth, Math.min(halfDepth, position.z + movement.z * 1.5)),
  };
}

function prepareStrike(enemy: RiftEnemy, player: PlayerEntity, distance: number, bounds = arenaConfig): Strike {
  const { x, z } = enemy.position;
  enemy.facing = Math.atan2(player.position.x - x, player.position.z - z);
  if (enemy.species === 'scythe') {
    return {
      center: { x: x + Math.sin(enemy.facing) * 1.46, z: z + Math.cos(enemy.facing) * 1.46 },
      slash: 1, radius: 1.27, damage: 8, windup: .7, recovery: 1.4, warning: 'Liềm Gác · Vòng qua hông',
    };
  }
  if (enemy.species === 'warden') {
    if (enemy.lastAttack && enemy.lastAttack !== 'stomp' && distance <= 2.8) {
      enemy.lastAttack = 'stomp';
      return {
        center: enemy.position, radius: 3.4, damage: 24, windup: 0.8, recovery: 1.65,
        armored: true, warning: 'Dậm giáp · Né vòng đỏ',
      };
    }
    if (enemy.lastAttack && enemy.lastAttack !== 'ring' && distance > 2.8 && distance <= wardenRing.outer) {
      enemy.lastAttack = 'ring';
      return {
        center: enemy.position, innerRadius: wardenRing.inner, radius: wardenRing.outer,
        damage: 19, windup: 0.95, recovery: 1.25, armored: true,
        warning: 'Vành gai · Vào tâm hoặc ra xa',
      };
    }
    const health = getCombatHealth(enemy)!;
    const followUp = health.hp <= health.maxHp / 2;
    const center = enemy.lastAttack ? predictedTarget(player, bounds) : { ...player.position };
    enemy.lastAttack = 'mark';
    return {
      center, radius: 2.55, damage: 16, windup: 0.9, recovery: 1.1, followUp,
      warning: followUp ? 'Dấu kép · Có thể ngắt' : 'Hộ Vệ đánh dấu · Có thể ngắt',
    };
  }
  if (enemy.species === 'spore') {
    return {
      center: { ...player.position }, radius: 2.25, damage: 13,
      windup: 1, recovery: 1.9, warning: 'Bào Tử · Rời vòng tím',
    };
  }
  if (enemy.species === 'miner') {
    return {
      center: predictedTarget(player, bounds), radius: 2.1, damage: 14,
      windup: 1.5, recovery: 2.2, warning: 'Phóng Mìn · Rời vòng đỏ',
    };
  }
  if (enemy.species === 'shield') {
    return {
      center: { x: x + Math.sin(enemy.facing) * 1.1, z: z + Math.cos(enemy.facing) * 1.1 },
      radius: 1.18, damage: 12, windup: 0.8, recovery: 1.6, warning: 'Khiên Thép · Né rồi phản công',
    };
  }
  return {
    center: { x: x + Math.sin(enemy.facing) * 0.8, z: z + Math.cos(enemy.facing) * 0.8 },
    radius: 1.05, damage: 9, windup: 0.45, recovery: 1.1, warning: 'Liềm Tốc sắp chém',
  };
}

function stepEnemy(enemy: RiftEnemy, player: PlayerEntity, dt: number, context: GameContext) {
  const { state } = context;
  const now = state.timeSeconds;
  const slow = state.frost?.slow ?? 0;
  const melee = enemy.species === 'scythe' || enemy.species === 'reaper' || enemy.species === 'shield';
  if (enemy.phase === 'windup' || enemy.phase === 'recovery') enemy.until += slow * dt;
  dt *= 1 - slow;
  if (now + 1e-8 < enemy.until) return;
  const obstacles = getEnemyObstacles(state);
  const { strike } = enemy;
  if (strike) {
    const blocked = melee && firstObstacleContact(enemy.position, player.position, 0, obstacles);
    const safeCore = strike.innerRadius !== undefined &&
      Math.hypot(player.position.x - strike.center.x, player.position.z - strike.center.z) + player.radius < strike.innerRadius;
    if (!blocked && !safeCore) {
      resolveAttackHit({
        id: enemy.id + '-strike-' + state.tick, sourceId: enemy.id,
        area: { shape: 'circle', center: strike.center, radius: strike.radius },
        impact: strike.armored ? 'heavy' : 'light', damage: strike.damage,
      }, player, new Map(), context);
    }
    // The view may render after the next slash or mark has already begun.
    enemy.blast = {
      center: { ...strike.center }, radius: strike.radius, innerRadius: strike.innerRadius,
      slash: strike.slash, armored: strike.armored, start: now, facing: enemy.facing,
    };
    if (strike.slash === 1) {
      // Neither the body nor the strike pivots to track the player on the return cut.
      enemy.strike = { ...strike, slash: 2, windup: .55, warning: 'Liềm Gác · Chém ngược' };
      enemy.until = now + enemy.strike.windup;
      return;
    }
    if (strike.followUp) {
      enemy.strike = {
        center: predictedTarget(player, state.bounds), radius: 1.95, damage: 12, windup: 0.7, recovery: 1.25,
        warning: 'Dấu kép · Né lần hai',
      };
      enemy.until = now + enemy.strike.windup;
      return;
    }
    enemy.strike = undefined;
    enemy.phase = 'recovery';
    enemy.until = now + strike.recovery;
    return;
  }

  enemy.phase = 'approach';
  const distance = Math.hypot(player.position.x - enemy.position.x, player.position.z - enemy.position.z);
  // Briefly pursue ranged players, then switch to leading their movement if they keep kiting.
  const pursue = enemy.lastAttack === 'mark' && now - enemy.until < 1.1;
  const reach = pursue ? wardenRing.outer : riftTypes[enemy.species].reach;
  if (distance > reach || (melee && firstObstacleContact(enemy.position, player.position, 0, obstacles))) {
    if ((enemy.rootedUntil ?? 0) > now) return;
    const speed = riftTypes[enemy.species].speed * ((enemy.slowUntil ?? 0) > now ? 0.5 : 1);
    advanceToward(enemy, player.position, obstacles, speed * dt, state.bounds);
    return;
  }
  enemy.phase = 'windup';
  enemy.strike = prepareStrike(enemy, player, distance, state.bounds);
  enemy.until = now + enemy.strike.windup;
}

export function createRiftModule(): ArenaModule {
  const hits: AttackHits = new Map();
  return {
    views: { rift: createRiftView },
    simulation: {
      reset() { hits.clear(); },
      command(command, context) {
        if (command.type === 'attack-ended') hits.delete(command.attackId);
        if (command.type !== 'attack') return;
        const player = getPlayer(context.state);
        if (!player || command.attack.sourceId !== player.id) return;
        const { attack } = command;
        const now = context.state.timeSeconds;
        for (const entity of context.state.entities.values()) {
          if (entity.kind !== 'rift' || (attack.targetId && attack.targetId !== entity.id)) continue;
          const enemy = entity as RiftEnemy;
          const incoming = enemy.strike?.armored ? { ...attack, stunSeconds: 0 } : attack;
          if (shieldBlocks(enemy, attack, player)) {
            // Consume this contact once, without triggering on-hit effects.
            if (!hits.get(attack.id)?.has(enemy.id)) {
              resolveAttackHit(incoming, enemy, hits, context, 0);
              if (hits.get(attack.id)?.has(enemy.id)) enemy.blockUntil = now + 0.15;
            }
            continue;
          }
          const hit = resolveAttackHit(incoming, enemy, hits, context);
          if (!hit) continue;
          if (hit.damage > 0) enemy.flashUntil = now + 0.13;
          if (getCombatHealth(enemy)?.hp === 0) {
            context.state.entities.delete(enemy.id);
          } else if (hit.stunSeconds > 0) {
            const lastStun = enemy.phase === 'stunned' ? enemy.until : 0;
            enemy.phase = 'stunned';
            enemy.until = Math.max(lastStun, now + hit.stunSeconds);
            enemy.strike = undefined;
          }
        }
      },
      step(dt, context) {
        const player = getPlayer(context.state);
        if (!player) return;
        for (const entity of context.state.entities.values()) {
          if (entity.kind === 'rift') stepEnemy(entity as RiftEnemy, player, dt, context);
        }
      },
    },
  };
}

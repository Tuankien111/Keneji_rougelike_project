import { arenaConfig, wardenRing } from '../game/config';
import type { PlayerEntity } from './player';
import { ensureCombatHealth, getCombatHealth, resolveAttackHit } from '../game/combat';
import type { AttackHits } from '../game/combat';
import type { GameContext, GameEntity, GameState, GroundPoint } from '../game/contracts';
import { firstObstacleContact, getObstacles } from '../game/obstacles';
import { createRiftView } from '../view/rift-enemy';
import { advanceToward } from './charger';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';

export const riftTypes = {
  warden: { name: 'Hộ Vệ Khe Nứt', hp: 480, radius: 1.1, speed: 3.8 },
  spore: { name: 'Bào Tử', hp: 70, radius: 0.74, speed: 2.4 },
  reaper: { name: 'Liềm Tốc', hp: 45, radius: 0.48, speed: 6.2 },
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
  strike?: Strike;
  lastAttack?: 'mark' | 'stomp' | 'ring';
}

export function spawnRift(state: GameState, spawn: RiftSpawn) {
  const { radius, hp } = riftTypes[spawn.species];
  const enemy: RiftEnemy = {
    id: spawn.id, species: spawn.species, kind: 'rift', position: spawn.position,
    facing: Math.atan2(-spawn.position.x, -spawn.position.z), radius,
    phase: 'approach', until: state.timeSeconds + spawn.delay, flashUntil: 0,
    get damageTakenMultiplier() {
      return this.species === 'warden' && this.phase === 'recovery' ? 1.5 : 1;
    },
  };
  ensureCombatHealth(enemy, hp);
  state.entities.set(enemy.id, enemy);
  return enemy;
}

function predictedTarget(player: PlayerEntity) {
  const { halfWidth, halfDepth } = arenaConfig;
  const { position, movement } = player;
  return {
    x: Math.max(-halfWidth, Math.min(halfWidth, position.x + movement.x * 1.5)),
    z: Math.max(-halfDepth, Math.min(halfDepth, position.z + movement.z * 1.5)),
  };
}

function prepareStrike(enemy: RiftEnemy, player: PlayerEntity, distance: number): Strike {
  const { x, z } = enemy.position;
  enemy.facing = Math.atan2(player.position.x - x, player.position.z - z);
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
    const center = enemy.lastAttack ? predictedTarget(player) : { ...player.position };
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
  return {
    center: { x: x + Math.sin(enemy.facing) * 0.8, z: z + Math.cos(enemy.facing) * 0.8 },
    radius: 1.05, damage: 9, windup: 0.45, recovery: 1.1, warning: 'Liềm Tốc sắp chém',
  };
}

function stepEnemy(enemy: RiftEnemy, player: PlayerEntity, dt: number, context: GameContext) {
  const { state } = context;
  const now = state.timeSeconds;
  const slow = state.frost?.slow ?? 0;
  if (enemy.phase === 'windup' || enemy.phase === 'recovery') enemy.until += slow * dt;
  dt *= 1 - slow;
  if (now + 1e-8 < enemy.until) return;
  const obstacles = getObstacles(state);
  const { strike } = enemy;
  if (strike) {
    const blocked = enemy.species === 'reaper' && firstObstacleContact(enemy.position, player.position, 0, obstacles);
    const safeCore = strike.innerRadius !== undefined &&
      Math.hypot(player.position.x - strike.center.x, player.position.z - strike.center.z) + player.radius < strike.innerRadius;
    if (!blocked && !safeCore) {
      resolveAttackHit({
        id: enemy.id + '-strike-' + state.tick, sourceId: enemy.id,
        area: { shape: 'circle', center: strike.center, radius: strike.radius },
        impact: strike.armored ? 'heavy' : 'light', damage: strike.damage,
      }, player, new Map(), context);
    }
    if (strike.followUp) {
      enemy.strike = {
        center: predictedTarget(player), radius: 1.95, damage: 12, windup: 0.7, recovery: 1.25,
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
  const melee = enemy.species === 'reaper';
  // Briefly pursue ranged players, then switch to leading their movement if they keep kiting.
  const pursue = enemy.lastAttack === 'mark' && now - enemy.until < 1.1;
  const reach = melee ? 1.5 : pursue ? wardenRing.outer : 12;
  if (distance > reach || (melee && firstObstacleContact(enemy.position, player.position, 0, obstacles))) {
    const speed = riftTypes[enemy.species].speed * ((enemy.slowUntil ?? 0) > now ? 0.5 : 1);
    advanceToward(enemy, player.position, obstacles, speed * dt);
    return;
  }
  enemy.phase = 'windup';
  enemy.strike = prepareStrike(enemy, player, distance);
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
        if (command.type !== 'attack' || command.attack.sourceId !== getPlayer(context.state)?.id) return;
        const { attack } = command;
        const now = context.state.timeSeconds;
        for (const entity of context.state.entities.values()) {
          if (entity.kind !== 'rift' || (attack.targetId && attack.targetId !== entity.id)) continue;
          const enemy = entity as RiftEnemy;
          const incoming = enemy.strike?.armored ? { ...attack, stunSeconds: 0 } : attack;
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

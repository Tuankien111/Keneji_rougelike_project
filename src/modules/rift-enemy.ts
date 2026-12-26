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
  stompNext: boolean;
}

export function spawnRift(state: GameState, spawn: RiftSpawn) {
  const { radius, hp } = riftTypes[spawn.species];
  const enemy: RiftEnemy = {
    id: spawn.id, species: spawn.species, kind: 'rift', position: spawn.position,
    facing: Math.atan2(-spawn.position.x, -spawn.position.z), radius,
    phase: 'approach', stompNext: false, until: state.timeSeconds + spawn.delay, flashUntil: 0,
    get damageTakenMultiplier() {
      return this.species === 'warden' && this.phase === 'recovery' ? 1.5 : 1;
    },
  };
  ensureCombatHealth(enemy, hp);
  state.entities.set(enemy.id, enemy);
  return enemy;
}

function prepareStrike(enemy: RiftEnemy, player: GameEntity): Strike {
  const { x, z } = enemy.position;
  enemy.facing = Math.atan2(player.position.x - x, player.position.z - z);
  if (enemy.species === 'warden') {
    enemy.stompNext = !enemy.stompNext;
    if (!enemy.stompNext) {
      return {
        center: enemy.position, radius: 3.4, damage: 24, windup: 0.8, recovery: 1.65,
        armored: true, warning: 'Dậm giáp · Né vòng đỏ',
      };
    }
    return {
      center: { ...player.position }, radius: 2.55, damage: 16, windup: 0.9, recovery: 1.1,
      warning: 'Hộ Vệ đánh dấu · Có thể ngắt',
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

function stepEnemy(enemy: RiftEnemy, player: GameEntity, dt: number, context: GameContext) {
  const { state } = context;
  const now = state.timeSeconds;
  if (now + 1e-8 < enemy.until) return;
  const obstacles = getObstacles(state);
  const { strike } = enemy;
  if (strike) {
    const blocked = enemy.species === 'reaper' && firstObstacleContact(enemy.position, player.position, 0, obstacles);
    if (!blocked) {
      resolveAttackHit({
        id: enemy.id + '-strike-' + state.tick, sourceId: enemy.id,
        area: { shape: 'circle', center: strike.center, radius: strike.radius },
        impact: strike.armored ? 'heavy' : 'light', damage: strike.damage,
      }, player, new Map(), context);
    }
    enemy.strike = undefined;
    enemy.phase = 'recovery';
    enemy.until = now + strike.recovery;
    return;
  }

  enemy.phase = 'approach';
  const distance = Math.hypot(player.position.x - enemy.position.x, player.position.z - enemy.position.z);
  const melee = enemy.species === 'reaper';
  const reach = melee ? 1.5 : enemy.stompNext ? 2.8 : 12;
  if (distance > reach || (melee && firstObstacleContact(enemy.position, player.position, 0, obstacles))) {
    const speed = riftTypes[enemy.species].speed * ((enemy.slowUntil ?? 0) > now ? 0.5 : 1);
    advanceToward(enemy, player.position, obstacles, speed * dt);
    return;
  }
  enemy.phase = 'windup';
  enemy.strike = prepareStrike(enemy, player);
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

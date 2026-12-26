import { playerMaxHp } from './combat';

export type RunRoom = 1 | 2 | 3 | 4 | 5 | 6;
export type RunReward = 'vitality' | 'thunder';
type RunPhase = 'intro' | 'fighting' | 'choice' | 'rest' | 'victory' | 'defeat';

export type RoomStats = Readonly<{ ticks: number; kills: number }>;

export type RunSnapshot = Readonly<{
  room: RunRoom;
  route?: number;
  thunderRank?: number;
  recoveredHp?: number;
  combatTicks?: number;
  kills?: number;
  phase: RunPhase;
  reward: RunReward | null;
  hp: number;
  maxHp: number;
  dashCapacity: 2 | 3;
  choiceId: number;
}>;

const vitalityBonus = 25;

export const thunderUpgrades = [
  { name: 'Bước sấm', benefit: '+1 lượt Dash (3 lượt)', hammerBonus: 0, interval: 0.5 },
  { name: 'Búa sấm I', benefit: 'Ném 32 · Thu 16 sát thương', hammerBonus: 4, interval: 0.5 },
  { name: 'Chớp nhoáng', benefit: 'Chờ giữa hai Dash còn 0,35 giây', hammerBonus: 4, interval: 0.35 },
  { name: 'Búa sấm II', benefit: 'Ném 36 · Thu 18 sát thương', hammerBonus: 8, interval: 0.35 },
] as const;

export function nextRoom(room: RunRoom): RunRoom {
  if (room >= 5) throw new Error('Đã tới phòng cuối');
  return (room + 1) as RunRoom;
}

function startRun(choiceId: number, route?: number): RunSnapshot {
  return Object.freeze({
    room: 1,
    ...(route === undefined ? {} : { route, thunderRank: 0, combatTicks: 0, kills: 0 }),
    phase: 'intro',
    reward: null,
    hp: playerMaxHp,
    maxHp: playerMaxHp,
    dashCapacity: 2,
    choiceId,
  });
}

export function createRun(mode: '2a' | '2b' = '2a', random = Math.random) {
  const lastRoom = mode === '2b' ? 6 : 2;
  const newRoute = () => mode === '2b' ? Math.floor(random() * 8) : undefined;
  let current = startRun(1, newRoute());

  return {
    status(): RunSnapshot {
      return current;
    },
    begin(): boolean {
      if (current.phase !== 'intro') return false;
      current = Object.freeze({ ...current, phase: 'fighting' });
      return true;
    },
    finish(result: 'cleared' | 'defeat', hp: number, stats: RoomStats = { ticks: 0, kills: 0 }): boolean {
      if (current.phase !== 'fighting' || (result !== 'cleared' && result !== 'defeat')) return false;
      if (!Number.isFinite(hp) || hp < 0 || hp > current.maxHp) return false;

      if (mode === '2b') {
        if (![stats.ticks, stats.kills].every(value => Number.isSafeInteger(value) && value >= 0)) return false;
        current = Object.freeze({
          ...current,
          combatTicks: current.combatTicks! + stats.ticks,
          kills: current.kills! + stats.kills,
        });
      }
      const cleared = result === 'cleared' && hp > 0;
      if (cleared && mode === '2b' && current.room === 5) {
        const recoveredHp = Math.min(current.maxHp - hp, Math.round(current.maxHp * 0.3));
        current = Object.freeze({ ...current, phase: 'rest', hp: hp + recoveredHp, recoveredHp });
        return true;
      }
      const clearedPhase = current.room === lastRoom ? 'victory' : 'choice';
      const phase = cleared ? clearedPhase : 'defeat';
      const choiceId = current.choiceId + (phase === 'choice' && current.room > 1 ? 1 : 0);
      current = Object.freeze({ ...current, phase, hp, choiceId });
      return true;
    },
    choose(reward: RunReward, choiceId: number): boolean {
      if (current.phase !== 'choice' || choiceId !== current.choiceId) return false;
      if (reward !== 'vitality' && reward !== 'thunder') return false;

      const bonus = reward === 'vitality' ? vitalityBonus : 0;
      const thunderRank = (current.thunderRank ?? 0) + (reward === 'thunder' ? 1 : 0);
      current = Object.freeze({
        ...current,
        ...(mode === '2b' ? { thunderRank } : {}),
        room: nextRoom(current.room),
        phase: 'intro',
        reward,
        hp: current.hp + bonus,
        maxHp: current.maxHp + bonus,
        dashCapacity: reward === 'thunder' ? 3 : current.dashCapacity,
      });
      return true;
    },
    depart(): boolean {
      if (current.phase !== 'rest') return false;
      current = Object.freeze({ ...current, room: 6, phase: 'intro' });
      return true;
    },
    reset(): void {
      current = startRun(current.choiceId + 1, newRoute());
    },
  };
}

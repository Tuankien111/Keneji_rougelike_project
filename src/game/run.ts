import { playerMaxHp } from './combat';

export type RunRoom = 1 | 2 | 3 | 4 | 5;
export type RunReward = 'vitality' | 'thunder';
type RunPhase = 'intro' | 'fighting' | 'choice' | 'victory' | 'defeat';

export type RunSnapshot = Readonly<{
  room: RunRoom;
  route?: number;
  phase: RunPhase;
  reward: RunReward | null;
  hp: number;
  maxHp: number;
  dashCapacity: 2 | 3;
  choiceId: number;
}>;

const vitalityBonus = 25;

function startRun(choiceId: number, route?: number): RunSnapshot {
  return Object.freeze({
    room: 1,
    ...(route === undefined ? {} : { route }),
    phase: 'intro',
    reward: null,
    hp: playerMaxHp,
    maxHp: playerMaxHp,
    dashCapacity: 2,
    choiceId,
  });
}

export function createRun(mode: '2a' | '2b' = '2a', random = Math.random) {
  const lastRoom = mode === '2b' ? 5 : 2;
  const newRoute = () => mode === '2b' ? Math.floor(random() * 256) : undefined;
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
    finish(result: 'cleared' | 'defeat', hp: number): boolean {
      if (current.phase !== 'fighting' || (result !== 'cleared' && result !== 'defeat')) return false;
      if (!Number.isFinite(hp) || hp < 0 || hp > current.maxHp) return false;

      const cleared = result === 'cleared' && hp > 0;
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
      current = Object.freeze({
        ...current,
        room: (current.room + 1) as RunRoom,
        phase: 'intro',
        reward,
        hp: current.hp + bonus,
        maxHp: current.maxHp + bonus,
        dashCapacity: reward === 'thunder' ? 3 : current.dashCapacity,
      });
      return true;
    },
    reset(): void {
      current = startRun(current.choiceId + 1, newRoute());
    },
  };
}

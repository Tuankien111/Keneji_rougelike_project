import { applyUpgrade, createFloor, forms, newHero, setStat } from './elements';
import type { Hero, Playable, Stat, Upgrade } from './elements';
import { specialConfig } from './special';
import { playerMaxHp } from './combat';

import { floorRooms, floorZero, hasSupply, rewardRooms, roomCount } from './floor-zero';
import type { RunRoom } from './floor-zero';
export type { RunRoom } from './floor-zero';
export type RunReward = 'vitality' | 'thunder' | 'hammer' | 'mana';
type RunPhase = 'intro' | 'fighting' | 'choice' | 'rest' | 'victory' | 'defeat';

export type RoomStats = Readonly<{ ticks: number; kills: number }>;

// Timers are relative to the next room's tick zero. Never carry entities or attack IDs.
export type RoomResources = Readonly<{
  armor?: number;
  sap: number;
  decay: number;
  dash: readonly number[];
  secondary: number;
  ultimate: number;
  hammer: number;
}>;

export type RunSnapshot = Readonly<{
  room: RunRoom;
  floorZero?: true;
  testStart?: RunRoom;
  resources?: RoomResources;
  usedSupply?: boolean;
  hero?: Hero;
  offers?: readonly Upgrade[];
  collected?: readonly Upgrade[];
  route?: number;
  thunderRank?: number;
  maxEnergy?: number;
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
export const manaBonus = 35;

export function secondGate({ dashCapacity }: RunSnapshot) {
  return dashCapacity === 3 ? 'hammer' : 'thunder';
}

export const thunderUpgrades = [
  { name: 'Bước sấm', benefit: '+1 lượt Dash (3 lượt)', hammerBonus: 0, interval: 0.5 },
  { name: 'Búa sấm I', benefit: 'Ném 32 · Thu 16 sát thương', hammerBonus: 4, interval: 0.5 },
  { name: 'Búa sấm II', benefit: 'Ném 34 · Thu 17 · Nhịp Dash 0,35 s', hammerBonus: 6, interval: 0.35 },
  { name: 'Búa sấm III', benefit: 'Ném 36 · Thu 18 sát thương', hammerBonus: 8, interval: 0.35 },
] as const;

export function nextRoom(room: RunRoom, expanded = false): RunRoom {
  const next = floorRooms[floorRooms.indexOf(room) + 1];
  if (!next || (!expanded && room >= 6)) throw new Error('Đã tới phòng cuối');
  return next;
}

function startRun(choiceId: number, route?: number): RunSnapshot {
  return Object.freeze({
    room: 1,
    ...(route === undefined ? {} : { route, maxEnergy: specialConfig.maxEnergy, thunderRank: 0, combatTicks: 0, kills: 0 }),
    phase: 'intro',
    reward: null,
    hp: playerMaxHp,
    maxHp: playerMaxHp,
    dashCapacity: 2,
    choiceId,
  });
}

export function createRun(mode: '2a' | '2b' | '3a' | '4a' | '4b' | '4c' = '2a', random = Math.random) {
  const expanded = mode === '4a' || mode === '4b' || mode === '4c';
  const demo = mode === '3a' || expanded;
  let floor: ReturnType<typeof createRewards> | undefined;
  const newRoute = () => mode !== '2a' ? Math.floor(random() * 8) : undefined;
  function fresh(choiceId: number): RunSnapshot {
    const start = startRun(choiceId, newRoute());
    return expanded ? Object.freeze({ ...start, floorZero: true as const }) : start;
  }
  let current = fresh(1);
  function createRewards() {
    const rooms = expanded ? rewardRooms : floorRooms.slice(0, 5);
    const floor = createFloor(random, undefined, rooms.length);
    return { ...floor, offer: (hero: Hero, room: RunRoom) => floor.offer(hero, rooms.indexOf(room) + 1) };
  }

  return {
    status(): RunSnapshot {
      return current;
    },
    transform(form: Playable) {
      if (!demo || current.hero || current.phase !== 'intro' || !Object.hasOwn(forms, form)) return false;
      const hero = newHero(form);
      floor = createRewards();
      current = Object.freeze({ ...current, hero, hp: hero.hp, maxHp: hero.hp, maxEnergy: hero.mana, collected: [] });
      return true;
    },
    jumpToRoom(room: RunRoom, hp = current.hp, resources = current.resources) {
      if (!expanded || !current.hero || !floorRooms.includes(room) || current.phase === 'defeat' ||
          !Number.isFinite(hp) || hp <= 0 || hp > current.maxHp) return false;
      current = Object.freeze({
        ...current, room, testStart: room, hp, resources, phase: 'intro', offers: undefined,
        choiceId: current.choiceId + 1, combatTicks: 0, kills: 0, recoveredHp: undefined,
      });
      return true;
    },
    edit(key: Stat, value: number, hp: number) {
      if (!current.hero || !['intro', 'fighting'].includes(current.phase) || !Number.isFinite(hp) || hp <= 0) return;
      const hero = setStat(current.hero, key, value);
      const adjusted = Math.min(hero.hp, Math.max(Math.min(1, hp), hp + hero.hp - current.maxHp));
      current = Object.freeze({ ...current, hero, hp: adjusted, maxHp: hero.hp, maxEnergy: hero.mana });
      return current;
    },
    chooseGate(index: number, choiceId: number) {
      const { offers, hero, room } = current;
      if (current.phase !== 'choice' || current.choiceId !== choiceId || !hero || !offers || (index !== 0 && index !== 1)) return false;
      const key = offers[index];
      const next = applyUpgrade(hero, key);
      const hp = current.hp + (next.hp - hero.hp);
      const rest = hasSupply(current);
      const resources = current.resources;
      const recoveredHp = rest && !current.usedSupply ? Math.min(next.hp - hp, Math.round(next.hp * 0.3)) : 0;
      current = Object.freeze({
        ...current, hero: next, usedSupply: current.usedSupply || rest,
        resources: resources?.armor === undefined ? resources : {
          ...resources, armor: resources.armor + next.armor - hero.armor,
        },
        collected: [...current.collected!, key], offers: undefined,
        maxHp: next.hp, maxEnergy: next.mana, dashCapacity: next.dash, hp: hp + recoveredHp, recoveredHp,
        phase: rest ? 'rest' : 'intro', room: rest ? room : nextRoom(room, expanded),
      });
      return true;
    },
    begin(): boolean {
      if (demo && !current.hero) return false;
      if (current.phase !== 'intro') return false;
      current = Object.freeze({ ...current, phase: 'fighting' });
      return true;
    },
    finish(result: 'cleared' | 'defeat', hp: number, stats: RoomStats = { ticks: 0, kills: 0 }, resources?: RoomResources): boolean {
      if (current.phase !== 'fighting' || (result !== 'cleared' && result !== 'defeat')) return false;
      if (!Number.isFinite(hp) || hp < 0 || hp > current.maxHp) return false;

      if (mode !== '2a') {
        if (![stats.ticks, stats.kills].every(value => Number.isSafeInteger(value) && value >= 0)) return false;
        current = Object.freeze({
          ...current,
          combatTicks: current.combatTicks! + stats.ticks,
          kills: current.kills! + stats.kills,
        });
      }
      const cleared = result === 'cleared' && hp > 0;
      if (cleared && mode === '2b' && hasSupply(current)) {
        const recoveredHp = Math.min(current.maxHp - hp, Math.round(current.maxHp * 0.3));
        current = Object.freeze({ ...current, phase: 'rest', hp: hp + recoveredHp, recoveredHp });
        return true;
      }
      const endsRun = expanded ? floorZero[current.room].exit === 'end' : current.room === roomCount(current);
      const clearedPhase = endsRun ? 'victory' : 'choice';
      const phase = cleared ? clearedPhase : 'defeat';
      const choiceId = current.choiceId + (phase === 'choice' && current.room > 1 ? 1 : 0);
      const offers = phase === 'choice' && current.hero ? floor!.offer(current.hero, current.room) : undefined;
      current = Object.freeze({ ...current, phase, hp, choiceId, ...(expanded && { resources }), ...(offers && { offers }) });
      return true;
    },
    choose(reward: RunReward, choiceId: number): boolean {
      if (demo || current.phase !== 'choice' || choiceId !== current.choiceId) return false;
      if (reward !== 'vitality' && reward !== secondGate(current) && !(mode === '2b' && reward === 'mana')) return false;

      const bonus = reward === 'vitality' ? vitalityBonus : 0;
      const thunderRank = (current.thunderRank ?? 0) + (reward === secondGate(current) ? 1 : 0);
      const maxEnergy = (current.maxEnergy ?? specialConfig.maxEnergy) + (reward === 'mana' ? manaBonus : 0);
      current = Object.freeze({
        ...current,
        ...(mode === '2b' ? { thunderRank, maxEnergy } : {}),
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
      current = Object.freeze({ ...current, room: nextRoom(current.room, expanded), phase: 'intro' });
      return true;
    },
    reset(): void {
      floor = undefined;
      current = fresh(current.choiceId + 1);
    },
  };
}

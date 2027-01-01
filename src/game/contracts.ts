export type GroundPoint = Readonly<{ x: number; z: number }>;
export type EntityId = string;
export type EntityKind = 'player' | 'target' | 'charger' | 'shooter' | 'boss' | 'obstacle' | 'projectile' | 'effect' | 'hammer' |
  'trap' | 'electric-field' | 'special-landing' | 'rift' | 'egg' | 'summon';

export interface GameEntity {
  readonly id: EntityId;
  readonly kind: EntityKind;
  position: GroundPoint;
  radius: number;
  facing: number;
  launch?: { start: number; duration: number };
  armor?: number;
  /** Attacks cannot take HP below this floor. Used by the dodge training room. */
  minHp?: number;
  rootedUntil?: number;
  webbedUntilTick?: number;
  stunnedUntilTick?: number;
  /** Deep cuts from Kharvex. Each stack drains HP once per second and ignores armor. */
  wound?: { stacks: number; untilTick: number; nextTick: number };
  /** Poison from Kharvex's blade waves. It ticks like a wound but leaves bleeding stacks alone. */
  toxin?: { stacks: number; untilTick: number; nextTick: number };
  burningUntil?: number;
  slowUntil?: number; // Simulation seconds. Movement receivers choose their slow speed.
  electrifiedUntil?: number; // Simulation seconds. Used by views.
  // Damage receivers use 1 when the entity has no modifier.
  readonly damageTakenMultiplier?: number;
}

export interface GameState {
  bounds?: typeof import('./config').arenaConfig;
  readonly entities: Map<EntityId, GameEntity>;
  frost?: { start: number; end: number; bonus: number; slow: number };
  readonly paused: boolean;
  readonly aim: GroundPoint | null;
  readonly tick: number;
  readonly timeSeconds: number;
}

export type HitArea =
  | { shape: 'circle'; center: GroundPoint; radius: number }
  | { shape: 'capsule'; from: GroundPoint; to: GroundPoint; radius: number };

export interface Attack {
  readonly id: string;
  readonly sourceId: EntityId;
  readonly targetId?: EntityId; // Restrict an area attack to one receiver after selecting its zone.
  readonly area: HitArea;
  readonly damage: number;
  readonly impact: 'light' | 'heavy';
  /** Override the player's normal hit recovery for short heavy combos. */
  readonly staggerTicks?: number;
  readonly delivery?: 'thrown-hammer' | 'feather' | 'tornado' | 'gust' | 'vine';
  readonly origin?: GroundPoint; // Fixed source of a traveling spell, even if the player moves.
  readonly lift?: number;
  readonly stunSeconds?: number;
  readonly critical?: boolean;
}

export type GameCommand =
  | { type: 'move'; direction: GroundPoint; strength?: number }
  | { type: 'dash' }
  | { type: 'primary'; phase: 'pressed' | 'cancelled'; aim: GroundPoint | null }
  | { type: 'primary'; phase: 'released'; aim: GroundPoint | null; gesture: 'tap' | 'hold' }
  | { type: 'secondary'; aim: GroundPoint | null }
  | { type: 'zone' }
  | { type: 'attack'; attack: Attack }
  | { type: 'attack-ended'; attackId: string };

export type GameEvent =
  | { type: 'input-cancelled' }
  | { type: 'dash-started'; entityId: EntityId }
  | { type: 'dash-ended'; entityId: EntityId }
  | { type: 'hit'; attackId: string; sourceId: EntityId; targetId: EntityId; damage: number;
      impact: Attack['impact']; stunSeconds: number; staggerTicks?: number; critical?: true }
  | { type: 'entity-defeated'; entityId: EntityId };

export interface GameContext {
  readonly state: GameState;
  dispatch(command: GameCommand): void;
  emit(event: GameEvent): void;
}

export interface GameModule {
  reset?(context: GameContext): void;
  command?(command: GameCommand, context: GameContext): void;
  step?(dt: number, context: GameContext): void;
  event?(event: GameEvent, context: GameContext): void;
}

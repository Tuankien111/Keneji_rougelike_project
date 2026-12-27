import type { GameCommand, GameModule, GroundPoint } from '../game/contracts';
import type { EntityViewFactories } from '../view/entities';

export interface ArenaInput {
  canvas: HTMLCanvasElement;
  dispatch(command: GameCommand): void;
  getAim(pointer?: Pick<MouseEvent, 'clientX' | 'clientY'>): GroundPoint | null;
  isPaused(): boolean;
  canPressPrimary(): boolean;
  screenToWorldDirection(right: number, down: number): GroundPoint;
  touch: {
    pad: HTMLElement;
    media: MediaQueryList;
    aim(consume?: boolean): GroundPoint | null;
  };
}

export interface ArenaModule {
  simulation?: GameModule;
  views?: EntityViewFactories;
  mountInput?(input: ArenaInput): { refreshMovement(): void } | void;
}

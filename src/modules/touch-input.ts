import { getCombatHealth } from '../game/combat';
import type { GameEntity, GameState, GroundPoint } from '../game/contracts';
import type { ArenaInput } from './extension';

export function nearestTarget(state: GameState, player?: GameEntity): GroundPoint | null {
  if (!player) return null;
  let closest: GroundPoint | null = null;
  let best = Infinity;
  for (const entity of state.entities.values()) {
    if (entity.kind === 'player' || !getCombatHealth(entity)?.hp) continue;
    const dx = entity.position.x - player.position.x;
    const dz = entity.position.z - player.position.z;
    const distance = dx * dx + dz * dz;
    if (distance < best) {
      best = distance;
      closest = entity.position;
    }
  }
  return closest;
}

export function stickPosition(x: number, y: number, radius: number) {
  const distance = Math.hypot(x, y);
  const fraction = Math.min(1, distance / radius);
  const strength = Math.max(0, (fraction - .12) / .88);
  const scale = strength ? fraction / distance : 0;
  return { right: x * scale, down: y * scale, strength };
}

export function mountTouchInput(input: ArenaInput, handlers: {
  move: (stick: ReturnType<typeof stickPosition> | null) => void;
  press: (time: number) => void;
  release: (time: number, cancelled: boolean) => void;
}) {
  const { pad, media, aim } = input.touch;
  const knob = pad.querySelector<HTMLElement>('[data-pad="move"] span')!;
  // Each button owns one finger, even when that finger slides off the edge.
  const held = new Map<HTMLButtonElement, number>();

  function move(button: HTMLButtonElement, event: PointerEvent) {
    const { left, top, width, height } = button.getBoundingClientRect();
    const radius = width * .27;
    const stick = stickPosition(event.clientX - left - width / 2, event.clientY - top - height / 2, radius);
    knob.style.transform = `translate(${stick.right * radius}px, ${stick.down * radius}px)`;
    handlers.move(stick);
  }

  function finish(button: HTMLButtonElement, event?: PointerEvent) {
    const id = held.get(button);
    if (id === undefined || (event && id !== event.pointerId)) return;
    held.delete(button);
    delete button.dataset.down;
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    if (button.dataset.pad === 'move') {
      knob.style.transform = '';
      handlers.move(null);
    } else if (button.dataset.pad === 'primary') {
      handlers.release(event?.timeStamp ?? 0, event?.type !== 'pointerup');
    }
  }

  for (const button of pad.querySelectorAll('button')) {
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || pad.hidden || input.isPaused()) return;
      event.preventDefault();
      if (held.has(button)) return;
      button.setPointerCapture(event.pointerId);
      held.set(button, event.pointerId);
      button.dataset.down = '';
      switch (button.dataset.pad) {
        case 'move': move(button, event); break;
        case 'primary': handlers.press(event.timeStamp); break;
        case 'secondary': input.dispatch({ type: 'secondary', aim: aim(true) }); break;
        case 'dash': input.dispatch({ type: 'dash' }); break;
      }
    });
    button.addEventListener('pointermove', event => {
      if (button.dataset.pad === 'move' && held.get(button) === event.pointerId) move(button, event);
    });
    button.addEventListener('pointerup', event => finish(button, event));
    button.addEventListener('pointercancel', event => finish(button, event));
    button.addEventListener('lostpointercapture', event => finish(button, event));
  }
  function reset() {
    for (const button of held.keys()) finish(button);
  }
  media.addEventListener('change', reset);
  return reset;
}

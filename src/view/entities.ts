import { Group } from 'three';
import { combatMotion } from './impact';
import { lightning } from './lightning';
import type { Object3D } from 'three';
import type { EntityId, EntityKind, GameEntity, GameState } from '../game/contracts';

export interface EntityView {
  root: Object3D;
  update?(entity: Readonly<GameEntity>, state: Readonly<GameState>): void;
  dispose?(): void;
}

export type EntityViewFactories = Partial<Record<EntityKind, (entity: Readonly<GameEntity>) => EntityView>>;

export function createEntityViews(factories: EntityViewFactories) {
  const root = new Group();
  const active = new Map<EntityId, { entity: GameEntity; view: EntityView; charge?: ReturnType<typeof lightning> }>();

  return {
    root,
    sync(state: GameState) {
      for (const [id, { entity, view, charge }] of active) {
        if (state.entities.get(id) === entity) continue;
        root.remove(view.root);
        charge?.dispose();
        view.dispose?.();
        active.delete(id);
      }

      for (const entity of state.entities.values()) {
        let entry = active.get(entity.id);
        if (!entry) {
          const view = factories[entity.kind]?.(entity);
          if (!view) continue;
          entry = { entity, view };
          active.set(entity.id, entry);
          root.add(view.root);
        }
        entry.view.root.position.set(entity.position.x, 0, entity.position.z);
        entry.view.root.rotation.y = entity.facing;
        entry.view.update?.(entity, state);
        if ((entity.electrifiedUntil ?? 0) > state.timeSeconds) {
          entry.charge ??= lightning(entry.view.root, 'electric-current');
          entry.charge.current(combatMotion?.matches ? 0 : state.timeSeconds, Math.max(0.81, entity.radius + 0.2));
        } else if (entry.charge) entry.charge.root.visible = false;
        if (entity.launch) {
          const t = (state.timeSeconds - entity.launch.start) / entity.launch.duration;
          if (t >= 0 && t < 1) entry.view.root.position.y += 4 * t * (1 - t) * entity.launch.duration * 1.8;
        }
      }
    },
  };
}

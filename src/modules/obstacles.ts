import type { GameState, GroundPoint } from '../game/contracts';
import { getObstacles, moveAgainstObstacles, sweepObstacle } from '../game/obstacles';
import type { ObstacleEntity } from '../game/obstacles';
import { createObstacleView } from '../view/obstacles';
import type { ArenaModule } from './extension';
import { getPlayer } from './player';

export interface ObstaclesModule extends ArenaModule {
  // Rebuilds broken obstacles and accepts Keneji's current position without sweeping from the old one.
  restore(state: GameState): void;
}

type ObstacleLayout = ReadonlyArray<Readonly<ObstacleEntity>>;

export function createObstaclesModule(layout: ObstacleLayout | (() => ObstacleLayout)): ObstaclesModule {
  let shutters: ObstacleLayout | undefined;
  let previousPlayerPosition: GroundPoint | undefined;
  const getLayout = typeof layout === 'function' ? layout : () => layout;
  return {
    restore(state) {
      for (const obstacle of getLayout()) {
        if (!state.entities.has(obstacle.id)) state.entities.set(obstacle.id, { ...obstacle });
      }
      previousPlayerPosition = getPlayer(state)?.position;
    },
    simulation: {
      reset({ state }) {
        const panels = getLayout().filter(wall => wall.surface === 'shutter');
        shutters = panels.length ? panels : undefined;
        for (const obstacle of getLayout()) state.entities.set(obstacle.id, { ...obstacle });
        previousPlayerPosition = getPlayer(state)?.position;
      },
      command(command, { state }) {
        if (command.type !== 'attack' || !shutters) return;
        const { area, damage, sourceId, targetId, id } = command.attack;
        if (sourceId !== getPlayer(state)?.id || damage <= 0 || targetId || id.startsWith('test-clear-')) return;
        const from = area.shape === 'circle' ? area.center : area.from;
        const to = area.shape === 'circle' ? area.center : area.to;
        for (const panel of shutters) {
          if (sweepObstacle(from, to, area.radius, panel) !== undefined) state.entities.delete(panel.id);
        }
      },
      step(_dt, { state }) {
        const player = getPlayer(state);
        if (!player) return;
        // Special flight already swept its whole route at launch. Only ground movement can slide.
        if (!player.specialFlight && previousPlayerPosition && previousPlayerPosition !== player.position) {
          const from = previousPlayerPosition;
          const to = player.position;
          const obstacles = getObstacles(state, false);
          const contact = moveAgainstObstacles(from, to, player.radius, obstacles);
          if (contact !== to) {
            const slideX = moveAgainstObstacles(contact, { x: to.x, z: contact.z }, player.radius, obstacles);
            const slideZ = moveAgainstObstacles(contact, { x: contact.x, z: to.z }, player.radius, obstacles);
            player.position = Math.abs(slideX.x - contact.x) > Math.abs(slideZ.z - contact.z) ? slideX : slideZ;
          }
        }
        previousPlayerPosition = player.position;
      },
    },
    views: { obstacle: (entity) => createObstacleView(entity as ObstacleEntity) },
  };
}

import { BoxGeometry, CircleGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { GameEntity, GameState } from '../game/contracts';
import { getObstacles } from '../game/obstacles';
import { combatMotion } from './impact';
import { lightning, thunderGold } from './lightning';
import { getSpecialAim, specialConfig } from '../game/special';
import type { SpecialLanding } from '../game/special';
import type { PlayerEntity } from '../modules/player';
import type { EntityView } from './entities';
import { createMjolnir } from './keneji';

const gold = thunderGold;

export function createSpecialPlayerEffects() {
  const root = new Group();
  const preview = new Group();
  const trail = new Group();
  root.add(preview, trail);

  const guideInk = new MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.78, depthWrite: false });
  const guide = new Mesh(new BoxGeometry(0.045, 0.009, 1), guideInk);
  const goal = new Group();
  preview.add(guide, goal);
  for (const radius of [specialConfig.landingCore, specialConfig.landingOuter]) {
    const ring = new Mesh(new RingGeometry(radius - 0.045, radius, 48), guideInk);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.062;
    goal.add(ring);
  }

  const surge = lightning(trail, 'lightning-flight');
  const hammer = createMjolnir();
  trail.add(hammer.root);

  return {
    root,
    update(player: PlayerEntity, state: Readonly<GameState>) {
      const flight = player.specialFlight;
      trail.visible = !!flight && state.tick < flight.landingTick;
      if (flight && trail.visible) {
        const remaining = Math.hypot(flight.destination.x - player.position.x, flight.destination.z - player.position.z);
        const front = Math.min(remaining, 1.2);
        const length = Math.min(4.7, Math.hypot(flight.origin.x - player.position.x, flight.origin.z - player.position.z));
        surge.flight(combatMotion?.matches ? 0 : state.timeSeconds, front, length);
        hammer.root.visible = !flight.pickup;
        hammer.root.position.set(0, 0.85, front);
        hammer.root.rotation.x = -Math.PI / 2 + state.timeSeconds * 19;
      }

      const trajectory = player.primaryHeld ? getSpecialAim(player, state.aim, getObstacles(state), state.bounds).trajectory : null;
      preview.visible = trajectory !== null;
      if (!trajectory) return;
      const { distance, facing } = trajectory;
      preview.rotation.y = facing - player.facing;
      guide.position.set(0, 0.062, distance / 2);
      guide.scale.z = distance;
      goal.position.z = distance;
    },
    dispose() {
      guide.geometry.dispose();
      surge.dispose();
      for (const ring of goal.children) if (ring instanceof Mesh) ring.geometry.dispose();
      guideInk.dispose();
      hammer.dispose();
    },
  };
}

export function createSpecialLandingView(entity: Readonly<GameEntity>): EntityView {
  const landing = entity as SpecialLanding;
  const root = new Group();
  const bolts = lightning(root, 'lightning-landing');
  bolts.root.position.y = 0.12;
  const rim = new RingGeometry(specialConfig.landingCore, landing.radius, 64);
  const core = new CircleGeometry(specialConfig.landingCore, 48);
  const edge = new RingGeometry(landing.radius - 0.08, landing.radius, 64);
  const rimInk = new MeshBasicMaterial({ color: 0xffbe15, transparent: true, depthWrite: false });
  const coreInk = new MeshBasicMaterial({ color: 0xfff67c, transparent: true, depthWrite: false });
  const edgeInk = new MeshBasicMaterial({ color: gold, transparent: true, depthWrite: false });
  const layers = [new Mesh(rim, rimInk), new Mesh(core, coreInk), new Mesh(edge, edgeInk)];
  for (const [index, mesh] of layers.entries()) {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.042 + index * 0.003;
    root.add(mesh);
  }

  return {
    root,
    update(_entity, { timeSeconds }) {
      const fade = Math.max(0, 1 - (timeSeconds - landing.createdAt) / specialConfig.landingFlashSeconds);
      bolts.erupt(timeSeconds, landing.radius, 1 - fade, combatMotion?.matches ?? false);
      rimInk.opacity = fade * 0.31;
      coreInk.opacity = fade * 0.68;
      edgeInk.opacity = fade;
    },
    dispose() {
      bolts.dispose();
      for (const geometry of [rim, core, edge]) geometry.dispose();
      for (const material of [rimInk, coreInk, edgeInk]) material.dispose();
    },
  };
}

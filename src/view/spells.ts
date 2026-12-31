import { BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, Vector3 } from 'three';
import { arenaConfig } from '../game/config';
import type { GameState } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { fireEffects } from './fire';
import { iceEffects } from './ice';
import { canOpenZone, canSummonDragons, channelTicks, dragonSkill } from '../modules/casting';
import { frostSeal } from './frost-seal';

export function createSpellView(ice: boolean) {
  const root = new Group();
  const ground = new Group();
  root.add(ground);
  const up = new Vector3(0, 1, 0);
  function align(player: PlayerEntity) {
    ground.rotation.y = -player.facing;
    ground.position.set(-player.position.x, 0, -player.position.z).applyAxisAngle(up, -player.facing);
  }
  if (!ice) {
    const fire = fireEffects(ground);
    return { root, update(player: PlayerEntity, state: GameState) {
      align(player);
      fire.update(player, state);
    }, dispose: fire.dispose };
  }
  const frostEffects = iceEffects(ground);
  const surface = new PlaneGeometry(arenaConfig.halfWidth * 2, arenaConfig.halfDepth * 2);
  const frostInk = new MeshBasicMaterial({ color: 0x72ddff, transparent: true, opacity: 0.22, depthWrite: false });
  const field = new Mesh(surface, frostInk);
  field.rotation.x = -Math.PI / 2;
  field.position.y = 0.042;
  const snow = new BufferGeometry().setFromPoints(Array.from({ length: 390 }, (_, i) =>
    new Vector3(Math.sin(i * 85.7) * 12.7, (i % 83) * 0.04, Math.cos(i * 47.6) * 9.6)));
  const flakes = new Points(snow, new PointsMaterial({ color: 0xd4ffff, size: 0.085, transparent: true, opacity: 0.78 }));
  ground.add(field, flakes);
  const seal = frostSeal();
  const domain = frostSeal(true);
  ground.add(seal, domain);
  function update(player: PlayerEntity, state: GameState) {
    const c = player.caster!;
    align(player);
    frostEffects.update(player, state);
    const t = state.timeSeconds;
    field.visible = flakes.visible = domain.visible = !!state.frost;
    if (state.frost) {
      const age = state.tick - state.frost.start;
      const fade = Math.min(1, (state.frost.end - state.tick)/22);
      domain.position.set(player.position.x, .073, player.position.z);
      domain.scale.setScalar(2.35 + .3*Math.min(1, age/18));
      domain.material.uniforms.charge.value = (.48 + .52*Math.max(0,1-age/60))*fade;
      const bounds = state.bounds ?? arenaConfig;
      field.scale.set(bounds.halfWidth / arenaConfig.halfWidth, bounds.halfDepth / arenaConfig.halfDepth, 1);
      flakes.scale.set(field.scale.x, 1, field.scale.y);
      frostInk.opacity = 0.12 + state.frost.slow * 0.17;
      flakes.position.y = -(t % 2) * 0.75;
    }
    const progress = c.zone !== null ? Math.min(1, (state.tick - c.zone) / channelTicks.ice)
      : c.pressed === null ? 0 : Math.min(1, (state.tick - c.pressed) / dragonSkill.chargeTicks);
    seal.visible = progress > 0 && (c.zone !== null ? canOpenZone(player, c, state) : canSummonDragons(player, c, state));
    if (seal.visible) {
      seal.position.set(player.position.x, .085, player.position.z);
      seal.scale.setScalar(1.55 + .73 * progress);
      seal.material.uniforms.charge.value = progress;
    }
  }
  return { root, update, dispose() {
    frostEffects.dispose();
    for (const resource of [domain.geometry, domain.material, seal.geometry, seal.material, surface, frostInk, flakes.material, snow]) resource.dispose();
  } };
}

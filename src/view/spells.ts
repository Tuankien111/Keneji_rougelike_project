import { BufferGeometry, ConeGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OctahedronGeometry, PlaneGeometry, Points, PointsMaterial, RingGeometry, Vector3 } from 'three';
import { arenaConfig } from '../game/config';
import type { GameState } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { fireEffects } from './fire';
import { iceEffects } from './ice';
import { channelTicks } from '../modules/casting';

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
  const color = 0x81eaff;
  const bright = new MeshBasicMaterial({ color: 0xe1ffff });
  const glow = new MeshBasicMaterial({ color, side: DoubleSide, transparent: true, opacity: 0.82, depthWrite: false });
  const crystal = new MeshStandardMaterial({ color: 0x65d5ff, flatShading: true, emissive: 0x135892, roughness: 0.2 });
  const prism = new ConeGeometry(0.42, 1, 5);
  const ember = new OctahedronGeometry(0.19);
  const circle = new RingGeometry(0.94, 1, 60);
  const line = new RingGeometry(0.98, 1, 72);
  const surface = new PlaneGeometry(arenaConfig.halfWidth * 2, arenaConfig.halfDepth * 2);
  const frostInk = new MeshBasicMaterial({ color: 0x72ddff, transparent: true, opacity: 0.22, depthWrite: false });
  const field = new Mesh(surface, frostInk);
  field.rotation.x = -Math.PI / 2;
  field.position.y = 0.042;
  const snow = new BufferGeometry().setFromPoints(Array.from({ length: 390 }, (_, i) =>
    new Vector3(Math.sin(i * 85.7) * 12.7, (i % 83) * 0.04, Math.cos(i * 47.6) * 9.6)));
  const flakes = new Points(snow, new PointsMaterial({ color: 0xd4ffff, size: 0.085, transparent: true, opacity: 0.78 }));
  ground.add(field, flakes);
  const charge = new Group();
  root.add(charge);
  const halo = new Mesh(circle, glow);
  halo.rotation.x = -Math.PI / 2;
  charge.add(halo);
  const motes = Array.from({ length: 12 }, (_, i) => {
    const m = new Mesh(ember, i % 2 ? glow : bright);
    charge.add(m);
    return m;
  });
  const zones: Group[] = [];
  function zoneGroup() {
    const zone = new Group();
    const disc = new Mesh(line, glow);
    disc.rotation.x = -Math.PI / 2;
    zone.add(disc);
    const count = 9;
    for (let i = 0; i < count; i++) {
      const shard = new Mesh(prism, i % 4 === 1 ? bright : crystal);
      const theta = Math.PI * 2 * i / (count - 1);
      const distance = i ? 0.61 : 0;
      shard.position.set(Math.sin(theta) * distance, 0.5, Math.cos(theta) * distance);
      shard.rotation.set(shard.position.z * 0.54, theta / 2, -shard.position.x * 0.54);
      zone.add(shard);
    }
    ground.add(zone);
    return zone;
  }
  function update(player: PlayerEntity, state: GameState) {
    const c = player.caster!;
    align(player);
    frostEffects.update(player, state);
    const t = state.timeSeconds;
    field.visible = flakes.visible = !!state.frost;
    if (state.frost) {
      const bounds = state.bounds ?? arenaConfig;
      field.scale.set(bounds.halfWidth / arenaConfig.halfWidth, bounds.halfDepth / arenaConfig.halfDepth, 1);
      flakes.scale.set(field.scale.x, 1, field.scale.y);
      frostInk.opacity = 0.12 + state.frost.slow * 0.17;
      flakes.position.y = -(t % 2) * 0.75;
    }
    const progress = c.pressed === null ? 0 : Math.min(1, (state.tick - c.pressed) / channelTicks.ice);
    charge.visible = progress > 0 && state.tick >= c.ultimate && player.energy >= 1;
    if (charge.visible) {
      halo.position.y = 0.09;
      halo.scale.setScalar(0.85 + progress);
      motes.forEach((m, i) => {
        const angle = i * Math.PI / 6 + t * 4;
        m.position.set(Math.sin(angle) * (1.2 - 0.55 * progress), 0.2 + (i % 4) * 0.25 + progress, Math.cos(angle));
        m.scale.setScalar(i / 12 < progress ? 0.61 : 0.24);
      });
    }
    for (const mesh of zones) mesh.visible = false;
    c.zones.forEach((item, i) => {
      const z = zones[i] ?? (zones[i] = zoneGroup());
      z.visible = true;
      z.position.set(item.center.x, 0.08, item.center.z);
      const age = (state.tick - item.start) / (item.end - item.start);
      const rise = Math.min(1, 6 * age, (1 - age) * 1.9);
      z.scale.set(item.radius, Math.max(0.01, rise * 1.65), item.radius);
    });
  }
  return { root, update, dispose() {
    frostEffects.dispose();
    for (const resource of [bright, glow, crystal, prism, ember, circle, line, surface, frostInk, flakes.material, snow]) resource.dispose();
  } };
}

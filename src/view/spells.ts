import { BufferGeometry, ConeGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OctahedronGeometry, PlaneGeometry, Points, PointsMaterial, RingGeometry, Vector3 } from 'three';
import { arenaConfig } from '../game/config';
import type { GameState } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { iceEffects } from './ice';
import { channelTicks } from '../modules/casting';

export function createSpellView(ice: boolean) {
  const root = new Group();
  const ground = new Group();
  root.add(ground);
  const frostEffects = ice ? iceEffects(ground) : undefined;
  const color = ice ? 0x81eaff : 0xff7134;
  const bright = new MeshBasicMaterial({ color: ice ? 0xe1ffff : 0xffed87 });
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
  const bolts: Mesh[] = [];
  const burning: Group[] = [];
  const zones: Group[] = [];
  function zoneGroup() {
    const zone = new Group();
    const disc = new Mesh(line, glow);
    disc.rotation.x = -Math.PI / 2;
    zone.add(disc);
    const count = ice ? 9 : 25;
    for (let i = 0; i < count; i++) {
      const shard = new Mesh(prism, ice ? (i % 4 === 1 ? bright : crystal) : (i % 2 ? bright : glow));
      const theta = Math.PI * 2 * i / (count - 1);
      const distance = i ? ice ? 0.61 : 0.68 + 0.16 * Math.sin(i * 7.4) : 0;
      shard.position.set(Math.sin(theta) * distance, 0.5, Math.cos(theta) * distance);
      shard.rotation.set(shard.position.z * 0.54, theta / 2, -shard.position.x * 0.54);
      if (!ice) {
        shard.scale.set(0.16, 1, 0.21);
        shard.rotation.set(0.2 * Math.cos(theta), theta, -0.28 * Math.sin(theta));
      }
      zone.add(shard);
    }
    ground.add(zone);
    return zone;
  }
  function update(player: PlayerEntity, state: GameState) {
    const c = player.caster!;
    frostEffects?.update(player, state);
    const t = state.timeSeconds;
    ground.rotation.y = -player.facing;
    ground.position.set(-player.position.x, 0, -player.position.z).applyAxisAngle(up, -player.facing);
    field.visible = flakes.visible = !!state.frost;
    if (state.frost) {
      frostInk.opacity = 0.12 + state.frost.slow * 0.17;
      flakes.position.y = -(t % 2) * 0.75;
    }
    const progress = c.pressed === null ? 0 : Math.min(1, (state.tick - c.pressed) / (ice ? channelTicks.ice : channelTicks.fire));
    charge.visible = progress > 0 && state.tick >= c.ultimate && player.energy >= (ice ? 1 : 30);
    if (charge.visible) {
      halo.position.y = 0.09;
      halo.scale.setScalar(0.85 + progress);
      motes.forEach((m, i) => {
        const angle = i * Math.PI / 6 + t * 4;
        m.position.set(Math.sin(angle) * (1.2 - 0.55 * progress), 0.2 + (i % 4) * 0.25 + progress, Math.cos(angle));
        m.scale.setScalar(i / 12 < progress ? 0.61 : 0.24);
      });
    }
    for (const mesh of bolts) mesh.visible = false;
    c.sparks.forEach((s, i) => {
      if (!bolts[i]) {
        const bolt = new Mesh(ember, bright);
        const trail = new Mesh(prism, glow);
        trail.rotation.x = -Math.PI / 2;
        trail.position.z = -0.41;
        trail.scale.set(0.42, 0.87, 0.42);
        bolt.add(trail);
        ground.add(bolt);
        bolts.push(bolt);
      }
      const b = bolts[i];
      b.visible = true;
      b.position.set(s.position.x, 0.85, s.position.z);
      b.rotation.y = s.angle;
    });
    for (const mesh of zones) mesh.visible = false;
    c.zones.forEach((item, i) => {
      const z = zones[i] ?? (zones[i] = zoneGroup());
      z.visible = true;
      z.position.set(item.center.x, 0.08, item.center.z);
      const age = (state.tick - item.start) / (item.end - item.start);
      const rise = Math.min(1, 6 * age, (1 - age) * 1.9);
      const height = item.type === 'sun' ? 2.5 : 1.65;
      z.scale.set(item.radius, Math.max(0.01, rise * height), item.radius);
      if (!ice) {
        z.rotation.y = t * 2;
        z.children.forEach((tongue, index) => {
          if (index === 0) return;
          const flame = 0.35 + 0.62 * (0.5 + 0.5 * Math.sin(index * 8 + age * 18));
          tongue.scale.y = flame;
          tongue.position.y = 0.5 * flame + age * age * 1.5;
        });
      }
    });
    for (const flame of burning) flame.visible = false;
    let slot = 0;
    for (const [enemy] of c.burns) {
      if (!burning[slot]) {
        const group = new Group();
        for (let i = 0; i < 6; i++) {
          const flame = new Mesh(prism, i % 2 ? glow : bright);
          flame.position.set(Math.sin(i * 1.047) * 0.47, 0, Math.cos(i * 1.047) * 0.47);
          group.add(flame);
        }
        burning.push(group);
        ground.add(group);
      }
      const group = burning[slot++];
      group.visible = true;
      group.position.set(enemy.position.x, 0.65, enemy.position.z);
      group.rotation.y = t;
      group.children.forEach((node, i) => node.scale.set(0.42, 0.66 + 0.41 * Math.sin(t * 14 + i), 0.42));
    }
  }
  const up = new Vector3(0, 1, 0);
  return { root, update, dispose() {
    frostEffects?.dispose();
    for (const resource of [bright, glow, crystal, prism, ember, circle, line, surface, frostInk, flakes.material, snow]) resource.dispose();
  } };
}

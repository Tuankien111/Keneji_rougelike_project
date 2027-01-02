import { BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, ShaderMaterial, Vector2, Vector3 } from 'three';
import { arenaConfig } from '../game/config';
import type { GameState } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { fireEffects } from './fire';
import { iceEffects } from './ice';
import { canOpenZone, canSummonDragons, channelTicks, dragonSkill } from '../modules/casting';
import { frostSeal } from './frost-seal';
import { prism, ridgeCluster } from './ice-crystals';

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
  // Frozen floor: dark violet glass, bright fracture lines and a pink glow towards the walls.
  const frostInk = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { spread: { value: 0 }, strength: { value: 0 }, size: { value: new Vector2(1, 1) }, heart: { value: new Vector2() }, time: { value: 0 } },
    vertexShader: `
      varying vec2 at;
      uniform vec2 size;
      void main() { at = position.xy * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      varying vec2 at;
      uniform vec2 size, heart;
      uniform float spread, strength, time;
      vec2 seed(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      void main() {
        vec2 p = at / 2.9, cell = floor(p), f = fract(p), near = vec2(0.), id = vec2(0.);
        float best = 9.;
        for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
          vec2 g = vec2(x, y), o = g + seed(cell + g) - f;
          if (dot(o, o) < best) { best = dot(o, o); near = o; id = cell + g; }
        }
        float edge = 9.;
        for (int y = -2; y < 3; y++) for (int x = -2; x < 3; x++) {
          vec2 g = vec2(x, y), o = g + seed(cell + g) - f, d = o - near;
          if (dot(d, d) > .0001) edge = min(edge, dot(.5 * (near + o), normalize(d)));
        }
        vec2 wall = abs(at) / (size * vec2(${arenaConfig.halfWidth.toFixed(1)}, ${arenaConfig.halfDepth.toFixed(1)}));
        float rim = pow(max(wall.x, wall.y), 5.);
        float away = length(at - heart);
        float line = 1. - smoothstep(.008, .034, edge);
        float shard = seed(id + 7.).x;
        float pulse = .5 + .5 * sin(time * 2. - away * .9);
        vec3 glass = mix(vec3(.008, .012, .085), vec3(.05, .018, .17), shard);
        vec3 tint = mix(glass, vec3(.30, .05, .46), rim * .6);
        tint = mix(tint, mix(vec3(.45, .5, 1.), vec3(1., .58, 1.), shard), line * (.16 + .22 * pulse));
        float front = smoothstep(0., 1.6, spread - away);
        float wave = (1. - smoothstep(0., .5, abs(spread - away))) * step(spread, 21.);
        gl_FragColor = vec4(mix(tint, vec3(1., .75, 1.), wave), (.66 + .1 * rim + .2 * line) * strength * front + .7 * wave * strength);
      }`,
  });
  const field = new Mesh(surface, frostInk);
  field.rotation.x = -Math.PI / 2;
  field.position.y = 0.042;
  const snow = new BufferGeometry().setFromPoints(Array.from({ length: 390 }, (_, i) =>
    new Vector3(Math.sin(i * 85.7) * 12.7, (i % 83) * 0.04, Math.cos(i * 47.6) * 9.6)));
  const flakes = new Points(snow, new PointsMaterial({ color: 0xf2d4ff, size: 0.095, transparent: true, opacity: 0.78 }));
  ground.add(field, flakes);
  // The channel starts icy blue and turns violet as it fills.
  const deep: [number, number, number] = [.045, .39, .95], bright: [number, number, number] = [.45, .96, 1];
  const seal = frostSeal(false, { folds: 6, deep, bright });
  const domain = frostSeal(true, { folds: 6, deep: [.5, .2, .95], bright: [1, .84, 1] });
  // Large crystals rise just outside the walkable floor, so none of them looks like an obstacle.
  const gem = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const shapes = [0, 1, 2, 3].map(i => ridgeCluster(i, prism));
  const border = Array.from({ length: 26 }, (_, i) => {
    const mesh = new Mesh(shapes[i % 4], gem);
    ground.add(mesh);
    return mesh;
  });
  ground.add(seal, domain);
  function update(player: PlayerEntity, state: GameState) {
    const c = player.caster!;
    align(player);
    frostEffects.update(player, state);
    const t = state.timeSeconds;
    field.visible = flakes.visible = domain.visible = !!state.frost;
    for (const mesh of border) mesh.visible = !!state.frost;
    if (state.frost) {
      const age = state.tick - state.frost.start;
      const fade = Math.min(1, (state.frost.end - state.tick)/22);
      domain.position.set(player.position.x, .073, player.position.z);
      domain.scale.setScalar(2.35 + .3*Math.min(1, age/18));
      domain.material.uniforms.charge.value = (.2 + .8*Math.max(0,1-age/60))*fade;
      const bounds = state.bounds ?? arenaConfig;
      field.scale.set(bounds.halfWidth / arenaConfig.halfWidth, bounds.halfDepth / arenaConfig.halfDepth, 1);
      flakes.scale.set(field.scale.x, 1, field.scale.y);
      border.forEach((mesh, i) => {
        // Ten along the far wall, eight down each side.
        const far = i < 10, side = i % 2 ? 1 : -1;
        const u = far ? (i + .5) / 10 * 2 - 1 : Math.floor((i - 10) / 2) / 7 * 2 - 1;
        const wobble = Math.sin(i * 5.3);
        mesh.position.set(far ? u * bounds.halfWidth : side * (bounds.halfWidth + .75), 0, far ? -bounds.halfDepth - .7 : u * bounds.halfDepth);
        mesh.rotation.y = far ? Math.PI + wobble * .5 : side * Math.PI / 2 + wobble * .4;
        const rise = Math.max(0, Math.min(1, (age - 6 - (i * 7 % 26)) / 12)) * fade;
        const size = 1.05 + .36 * wobble;
        mesh.scale.set(size * 1.15, size * rise + .001, size);
      });
      const ink = frostInk.uniforms;
      ink.spread.value = age * .62;
      ink.strength.value = fade;
      ink.time.value = t;
      ink.size.value.set(field.scale.x, field.scale.y);
      ink.heart.value.set(player.position.x, -player.position.z);
      flakes.position.y = -(t % 2) * 0.75;
    }
    const progress = c.zone !== null ? Math.min(1, (state.tick - c.zone) / channelTicks.ice)
      : c.pressed === null ? 0 : Math.min(1, (state.tick - c.pressed) / dragonSkill.chargeTicks);
    seal.visible = progress > 0 && (c.zone !== null ? canOpenZone(player, c, state) : canSummonDragons(player, c, state));
    if (seal.visible) {
      seal.position.set(player.position.x, .085, player.position.z);
      seal.scale.setScalar(1.55 + .73 * progress);
      const turn = c.zone !== null ? progress : 0;
      seal.material.uniforms.deep.value = [.045 + .5*turn, .39 - .2*turn, .95];
      seal.material.uniforms.bright.value = [.45 + .55*turn, .96 - .22*turn, 1];
      seal.material.uniforms.charge.value = progress;
    }
  }
  return { root, update, dispose() {
    frostEffects.dispose();
    for (const resource of [gem, ...shapes, domain.geometry, domain.material, seal.geometry, seal.material, surface, frostInk, flakes.material, snow]) resource.dispose();
  } };
}

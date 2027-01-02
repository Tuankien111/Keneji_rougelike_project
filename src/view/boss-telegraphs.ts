import { Color, GreaterDepth, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';
import { arenaConfig } from '../game/config';
import type { BossPhase, BossTelegraph } from '../game/boss';

const vertex = /* glsl */ `
  varying vec2 worldXZ;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldXZ = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  varying vec2 worldXZ;
  uniform vec2 arenaLimit;
  uniform vec2 from;
  uniform vec2 to;
  uniform float radius;
  uniform float innerRadius;
  uniform vec3 tint;
  uniform float progress;
  uniform float clock;
  uniform bool isActive;
  uniform bool interruptible;
  uniform bool sweep;
  uniform bool behindModel;
  uniform int motif;

  void main() {
    if (any(greaterThan(abs(worldXZ), arenaLimit))) discard;
    vec2 line = to - from;
    float lengthSquared = dot(line, line);
    vec2 local = worldXZ - from;
    float projection = clamp(dot(local, line) / max(lengthSquared, 0.00001), 0.0, 1.0);
    float dist = length(local - line * projection);
    float edge = max(dist - radius, innerRadius - dist);
    if (innerRadius <= 0.0) edge = dist - radius;
    float antialias = max(fwidth(edge), 0.01);
    float coverage = 1.0 - smoothstep(-antialias, antialias, edge);
    if (coverage < 0.01) discard;

    float rim = smoothstep(-0.125, -0.055, edge);
    float detail = 0.0;
    if (motif == 0 && lengthSquared > 0.001) {
      // Chevrons orient along the locked centerline.
      vec2 dir = line * inversesqrt(lengthSquared);
      float across = dot(local, vec2(-dir.y, dir.x));
      float along = dot(local, dir);
      float notch = abs(fract((along + abs(across) * 0.65) / 1.15) - 0.5);
      detail = (1.0 - smoothstep(0.045, 0.10, notch)) * step(abs(across), radius * 0.68);
      detail *= step(0.0, along) * step(along * along, lengthSquared);
    } else if (motif == 3) {
      vec2 dir = line * inversesqrt(max(lengthSquared, 0.00001));
      float crossLine = dot(local, vec2(-dir.y, dir.x));
      float bead = length(vec2(fract(dot(local, dir) - clock * 1.8) - .5, crossLine));
      detail = isActive ? 1.0 : 1.0 - smoothstep(.09, .17, bead);
    } else if (motif == 1) {
      // A shrinking interior ring gives each floor marker its own deadline.
      float fuse = dist - mix(radius * 0.87, radius * 0.18, progress);
      detail = 1.0 - smoothstep(0.035, 0.09, abs(fuse));
      detail = max(detail, (1.0 - smoothstep(0.03, 0.075, min(abs(local.x), abs(local.y)))) *
        (1.0 - step(radius * 0.25, dist)));
    } else if (sweep) {
      float angle = atan(local.y, local.x);
      float pulse = fract((dist - innerRadius) / (radius - innerRadius) - progress);
      detail = (1.0 - smoothstep(.01,.034,abs(pulse-.5))) * .56;
      detail += step(.88, cos(angle * 16.0)) * .25;
    } else if (motif == 2 && innerRadius <= 0.0) {
      detail = 1.0 - smoothstep(0.05, 0.13, abs(dist - mix(radius * 0.88, radius * 0.15, progress)));
    }

    if (interruptible) rim *= mix(0.39, 1.0, step(0.0, sin((worldXZ.x + worldXZ.y) * 9.0)));
    float fill = sweep ? .09 : .15 + progress * .23;
    float opacity = max(fill, max(rim * .96, detail * .86));
    vec3 color = mix(tint * .35, tint, max(rim, detail));
    if (isActive) {
      // Broken, bubbling filaments stay inside the actual annulus, including its safe interior.
      float a = atan(local.y, local.x + .00001);
      float wave = sin(15.0*a + clock*4.0) + .48*sin(27.0*a - clock*6.0);
      float depth = innerRadius > 0.0 ? (dist-innerRadius)/max(.01,radius-innerRadius) : dist/radius;
      float vein = abs(depth - .58 - wave*.19);
      float filament = 1.0 - smoothstep(.035,.18,vein);
      float fizz = smoothstep(.78,.99,cos(27.0*a + 5.0*depth - clock*5.0));
      detail = max(filament, fizz);
      opacity = .5 + .49 * max(rim,detail);
      color = mix(tint*.38, tint*1.6, max(detail,rim));
      color = mix(color,vec3(1.0), filament * .4);
    }
    if (behindModel) opacity = max(rim * 0.68, detail * 0.28);
    gl_FragColor = vec4(color, opacity * coverage);
    #include <colorspace_fragment>
  }
`;

const colors = [new Color(0xb4ff19), new Color(0xcd56ff)];
// Violet warnings would vanish on the violet floor of the Frost domain.
const amber = new Color(0xffae2e);
const motifs = { acid: 3, charge: 0, fissures: 1, quake: 2 } as const;

export function createBossTelegraphView() {
  const root = new Group();
  root.name = 'Vùng báo Varkha';
  const geometry = new PlaneGeometry(1, 1);
  geometry.rotateX(-Math.PI / 2);
  const pool: { floor: Mesh<PlaneGeometry, ShaderMaterial>; outline: Mesh<PlaneGeometry, ShaderMaterial> }[] = [];

  function makeMesh() {
    const floorMaterial = new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: {
        arenaLimit: { value: new Vector2(arenaConfig.halfWidth, arenaConfig.halfDepth) },
        from: { value: new Vector2() }, to: { value: new Vector2() },
        radius: { value: 0 }, innerRadius: { value: 0 }, tint: { value: new Color() },
        progress: { value: 0 }, clock: { value: 0 }, isActive: { value: false }, interruptible: { value: false },
        sweep: { value: false }, motif: { value: 0 }, behindModel: { value: false },
      },
    });
    // Draw faint contours through the creature only where opaque geometry covers the floor marker.
    const outline = new Mesh(geometry, new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false,
      depthFunc: GreaterDepth, uniforms: { ...floorMaterial.uniforms, behindModel: { value: true } },
    }));
    const floor = new Mesh(geometry, floorMaterial);
    floor.name = 'Mặt vùng báo';
    outline.name = 'Viền vùng báo bị che';
    root.add(floor, outline);
    return { floor, outline };
  }

  return {
    root,
    update(zones: readonly BossTelegraph[], now: number, phase: BossPhase = 1, still = false, frozen = false) {
      while (pool.length < zones.length) pool.push(makeMesh());
      for (const [index, { floor, outline }] of pool.entries()) {
        const zone = zones[index];
        floor.visible = outline.visible = !!zone;
        if (!zone) continue;
        const { area } = zone;
        const from = area.shape === 'capsule' ? area.from : area.center;
        const to = area.shape === 'capsule' ? area.to : area.center;
        const active = zone.state === 'active';
        const interruptible = zone.state === 'interruptible';
        const echo = zone.attack === 'charge' && area.shape === 'circle';
        const sweep = !active && area.shape === 'annulus';
        const uniforms = floor.material.uniforms;
        uniforms.from.value.set(from.x, from.z);
        uniforms.to.value.set(to.x, to.z);
        uniforms.radius.value = area.radius;
        uniforms.innerRadius.value = area.shape === 'annulus' ? area.innerRadius : 0;
        uniforms.tint.value.copy(frozen && phase === 2 ? amber : colors[phase - 1]);
        uniforms.clock.value = still ? 0 : now;
        uniforms.progress.value = Math.max(0, Math.min(1, (now - zone.startsAt) /
          Math.max(0.001, zone.resolvesAt - zone.startsAt)));
        uniforms.isActive.value = active;
        uniforms.interruptible.value = interruptible;
        uniforms.sweep.value = sweep;
        uniforms.motif.value = echo ? motifs.fissures : motifs[zone.attack];
        floor.renderOrder = active ? 6 : sweep ? 4 : 5;
        outline.renderOrder = floor.renderOrder + 3;
        const padding = 2 * (area.radius + 0.075);
        floor.position.set((from.x + to.x) / 2, 0.059, (from.z + to.z) / 2);
        floor.scale.set(Math.abs(to.x - from.x) + padding, 1, Math.abs(to.z - from.z) + padding);
        outline.position.copy(floor.position);
        outline.scale.copy(floor.scale);
      }
    },
  };
}

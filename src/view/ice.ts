import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, OctahedronGeometry, RingGeometry,
} from 'three';
import type { GameState, GroundPoint } from '../game/contracts';
import { hookAngle, hookRadius, hookReach, ridgeLife } from '../modules/casting';
import { crescent, indicesPerStep } from './element-stroke';
import { crystals, eruption, prism, ridgeCluster } from './ice-crystals';
import { pixelArt } from './art-mode';
import { combatMotion } from './impact';
import { iceDragons } from './ice-dragon';
import type { PlayerEntity } from '../modules/player';

const segments = 32;

// Two restrained spirals wrap the empowered gloves.
function helixGeometry() {
  const vertices = [], indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    for (const side of [-1,1]) {
      const r = 1 + side * .075 * Math.sin(t * Math.PI);
      vertices.push(r * Math.sin(t*3.88), t*1.78, r * Math.cos(t*3.88));
    }
    const a = 2 * i;
    if (i) indices.push(a-2,a-1,a, a-1,a+1,a);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return geometry;
}

// A curled strip with soft edges rises behind the strike. Vertex alpha keeps
// the centre of the arc readable through the cold vapour.
function vaporTrail() {
  const points: number[] = [], colors: number[] = [], indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = -2.4 + t * 7.6;
    const width = Math.sin(t * Math.PI);
    for (let j = 0; j < 5; j++) {
      const r = .86 - .76 * t + (j - 2) * .127 * width;
      points.push(Math.cos(a)*r, t*.58 + Math.sin(a)*r*.44, Math.sin(a)*r);
      colors.push(.46 + j*.12, .93, 1, [0,.26,.7,.37,0][j] * width);
      const k = i*5 + j;
      if (i && j) indices.push(k-6,k-5,k,k,k-1,k-6);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points,3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  return geometry;
}

export function iceEffects(ground: Group) {
  const crystal = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const chip = crystals([{ x: 0, z: 0, height: 1, radius: .38, leanX: .18, leanZ: -.22, roll: .34 }]);
  const spire = eruption(false), crown = eruption(true);
  const clusters = [0,1,2,3].map(i => ridgeCluster(i));
  const violet = new Map<BufferGeometry, BufferGeometry>([[chip, crystals([{ x: 0, z: 0, height: 1, radius: .38, leanX: .18, leanZ: -.22, roll: .34 }], prism)],
    [spire, eruption(false, prism)], [crown, eruption(true, prism)],
    ...clusters.map((cluster, i) => [cluster, ridgeCluster(i, prism)] as const)]);
  let awake = false;
  const curl = vaporTrail();
  const vapour = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, transparent: true, depthWrite: false });
  vapour.forceSinglePass = true;
  const ring = new RingGeometry(.97,1,72);
  const fleck = new OctahedronGeometry(1);
  const white = new MeshBasicMaterial({ color: 0xe5ffff, side: DoubleSide });
  const mist = new MeshBasicMaterial({ color: 0x33ddff, side: DoubleSide, transparent: true, opacity: .53, depthWrite: false });
  const spiral = new MeshBasicMaterial({ color: 0x83ecff, side: DoubleSide, transparent: true, opacity: .38, depthWrite: false });
  const slash = new Group(), fury = new Group();
  const edge = crescent('ice', segments, hookAngle('right', 0), hookAngle('right', 1),
    hookReach + hookRadius, 1.05, .52);
  const slashMesh = new Mesh(edge, vapour);
  slashMesh.name = 'Galacier hook';
  slash.add(slashMesh);
  const helix = helixGeometry();
  for (const angle of [0, Math.PI]) {
    const trail = new Mesh(helix, spiral);
    trail.rotation.y = angle;
    fury.add(trail);
  }
  ground.add(slash, fury);
  const dragons = iceDragons(ground);

  // Reuse meshes across attacks, including simultaneous Special casts in training.
  const pool: Mesh<BufferGeometry, MeshBasicMaterial>[] = [];
  let used = 0;
  function draw(name: string, geometry: BufferGeometry, material: MeshBasicMaterial,
    x: number, y: number, z: number, width: number, height = width, depth = width) {
    if (used === pool.length) {
      const mesh = new Mesh(geometry, material);
      pool.push(mesh);
      ground.add(mesh);
    }
    const mesh = pool[used++];
    mesh.name = name;
    mesh.visible = true;
    mesh.geometry = awake && violet.get(geometry) || geometry;
    mesh.material = material;
    mesh.position.set(x,y,z);
    mesh.scale.set(width,height,depth);
    mesh.rotation.set(0,0,0);
    return mesh;
  }

  function burst(center: GroundPoint, radius: number, age: number, open: boolean, facing = 0) {
    const { x, z } = center;
    const rise = Math.min(1, (age+.04)*5);
    const size = Math.min(rise, (1-age)*2.4);
    // Move only the peak towards the punch. The fissures still mark the full radial hit.
    const lead = open ? 0 : 1.27;
    draw(open ? 'Frost awakening' : 'Dash spire', open ? crown : spire, crystal,
      x+lead*Math.sin(facing),0,z+lead*Math.cos(facing), .7+.3*rise, size, .7+.3*rise).rotation.y = facing;
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9;
      const reach = radius * (.78 + .21 * Math.cos(4*i)) * rise;
      draw('Frost fissure', fleck, i % 2 ? white : mist, x+Math.sin(a)*reach*.5,.083,
        z+Math.cos(a)*reach*.5, .095*size, .033, reach*.5).rotation.y = a;
    }
    if (age < .76) draw('Frost pulse', ring, mist, x,.08,z, radius * Math.min(1,.21+age*2)).rotation.x = -Math.PI/2;
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, reach = radius * (.36 + .75 * (1 - (1-age)**3));
      const h = Math.sin(age * Math.PI);
      const dx = Math.sin(a) * reach, dz = Math.cos(a) * reach;
      const s = (.26 + .11 * (i%4)) * size;
      draw('Ice debris', chip, crystal, x+dx, .08+h*(1.14+.48*(i%5)), z+dz, s,1.27*s,s)
        .rotation.set(age*6+i,a,.67,'YXZ');
      if (!(i%3)) draw('Frost gust', curl, vapour, x+dx*.81, .16+h*.6, z+dz*.81, 1.16*size)
        .rotation.y = a-age*2;
    }
  }

  function update(player: PlayerEntity, state: GameState) {
    used = 0;
    const { hook, ridges, zones } = player.caster!;
    const { x, z } = player.position;
    const { tick, timeSeconds: time, frost } = state;
    awake = !!frost;
    vapour.color.setHex(awake ? 0xe59bff : 0xffffff);
    mist.color.setHex(awake ? 0xb657ff : 0x33ddff);
    white.color.setHex(awake ? 0xffe3ff : 0xe5ffff);
    slash.visible = !!hook;
    if (hook) {
      const age = tick - hook.start + 1;
      const t = Math.min(1, age / hook.ticks);
      const end = Math.ceil(segments * t);
      const start = Math.floor(segments * Math.max(0, (age - hook.ticks) / 7));
      edge.setDrawRange(indicesPerStep * start, indicesPerStep * (end - start));
      slash.position.set(x,.81,z);
      slash.rotation.y = hook.facing;
      slash.scale.x = hook.type === 'right' ? 1 : -1;
      for (let i = 0; i < 11; i++) {
        const u = i / 11;
        const life = (age - u * hook.ticks) / (hook.ticks + 7 - u * hook.ticks);
        if (life <= 0 || life >= 1) continue;
        const angle = hook.facing + hookAngle(hook.type, u);
        const r = hookReach + .27 + .42*Math.cos(i*2.4) + life*(.7+.3*Math.sin(i));
        const px = x+r*Math.sin(angle), pz = z+r*Math.cos(angle);
        const h = .88 + u*.54 + Math.sin(life*Math.PI)*(.14+.22*(i%4));
        const s = (.31 + .13*(i%3)) * Math.sin(Math.PI * life)**.6;
        draw('Hook splinter',chip,crystal,px,h,pz,s,1.28*s,s)
          .rotation.set(.52+life*.5,angle,slash.scale.x*(1.08+life*.94),'YXZ');
        if (frost && i%4 === 0) {
          draw('Frozen breath',curl,vapour,px,h*.85,pz,3.52*s)
            .rotation.set(.12,angle+life*2,.14,'YXZ');
        }
      }
    }

    for (const zone of zones) {
      if (zone.type === 'slam' || zone.type === 'dragon') burst(zone.center, zone.radius, (tick-zone.start)/(zone.end-zone.start), false, zone.facing);
    }
    dragons.update(player, state, combatMotion?.matches ?? false);
    // The pixel view shows the crystal form instead of this helix.
    fury.visible = !!frost && !pixelArt;
    if (frost) {
      const elapsed = tick - frost.start;
      if (elapsed < 40) burst(player.position, 3, elapsed/40, true);
      fury.position.set(x,0,z);
      fury.rotation.y = time * 3.7;
      for (let i = 0; i < 8; i++) {
        const phase = (i/8 + time * .73) % 1;
        const theta = 2.4*i + fury.rotation.y;
        const s = .06 * Math.sin(Math.PI * phase);
        draw('Frost mote', fleck, white, x+Math.sin(theta), phase*2.35, z+Math.cos(theta), s,3*s,s)
          .rotation.set(.63,theta,-.37);
      }
    }

    for (const cast of ridges) {
      const dx = cast.to.x - cast.from.x, dz = cast.to.z - cast.from.z;
      const yaw = Math.atan2(dx,dz);
      const scale = cast.scale;
      for (let i = 0; i < cast.ticks; i++) {
        const age = tick - cast.start - i;
        if (age < 0 || age >= ridgeLife) continue;
        const fraction = (i + .68) / cast.ticks;
        const px = cast.from.x + dx*fraction, pz = cast.from.z + dz*fraction;
        const rise = Math.min(1, (age+1)/4, (ridgeLife-age)/14);
        draw('Ice ridge', clusters[i%4], crystal, px,.02,pz, scale,scale*rise,1).rotation.y = yaw;
        const arc = Math.sin(Math.PI * age / ridgeLife);
        const side = (i%2 ? -1 : 1) * (.42 + .6*arc) * scale;
        const h = arc * (1.36 + .35*(i%4)) * scale;
        const s = .36 * arc * scale;
        draw('Ridge splinter', chip, crystal, px+side*Math.cos(yaw), h, pz-side*Math.sin(yaw), s,1.6*s,s)
          .rotation.set(age*.21,yaw,i,'YXZ');
        if (scale > 1 && i%2 === 0) {
          draw('Ridge gust', curl, vapour, px,.25+arc,pz,1.9*arc).rotation.y = yaw + age*.13;
        }
      }
    }
    for (let i = used; i < pool.length; i++) pool[i].visible = false;
  }

  return { update, dispose() {
    dragons.dispose();
    for (const resource of [crystal, ...violet.values(), chip, spire, crown, ...clusters, curl, vapour, ring, fleck,
      white, mist, spiral, edge, helix]) resource.dispose();
  } };
}

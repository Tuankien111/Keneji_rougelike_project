import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  ShaderMaterial, Vector2, Vector3,
} from 'three';
import type { GameState } from '../game/contracts';
import { dragonSkill } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';
import { ease, sculpt, type P, type Shade } from './sculpt';

const joints = 42, sides = 10;
const flightLength = 7.6, throat = .36;
const scale: Shade = [0x0f4a78, 0x3ba6d2, 0xc4eef4];
const ridge: Shade = [0x0e3a63, 0x2380b4, 0x7fd0e8];
const horn: Shade = [0x2b7fb0, 0x8fd6e8, 0xf4ffff];
// From the back down to the belly.
const bands = [0xd2f3f6, 0x86d5e9, 0x3fb0d8, 0x1f7fb2, 0x124f7e].map(hex => new Color(hex));

// The body is rebuilt every frame. Only its colours stay fixed.
function bodyGeometry() {
  const colors: number[] = [];
  const paint = (color: Color, count: number) => { for (let i = 0; i < count; i++) colors.push(color.r, color.g, color.b); };
  const spine = [new Color(ridge[1]), new Color(ridge[2])];
  for (let joint = 1; joint < joints; joint++) {
    for (let side = 0; side < sides; side++) {
      const back = Math.cos((side + .5) * Math.PI * 2 / sides);
      const band = back > .75 ? 0 : back > .25 ? 1 : back > -.3 ? 2 : back > -.8 ? 3 : 4;
      // Every third ring is a shade darker, which reads as rows of scales.
      paint(joint % 3 ? bands[band] : bands[band].clone().lerp(bands[Math.min(4, band + 1)], .55), 6);
    }
    if (joint % 2) for (let side = 0; side < 4; side++) paint(spine[side % 2], 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(colors.length), 3).setUsage(DynamicDrawUsage));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

// Long snout, heavy brow, swept horns, beard and whiskers. The neck joins at the origin and +z is forward.
function dragonHead(material: MeshBasicMaterial) {
  const root = new Group(), skull = sculpt(), jaw = sculpt();
  skull.orb([0, .08, .02], [.37, .33, .46], scale, -.08);
  skull.tube([[0, .12, .2], [0, .09, .62], [0, .07, 1.0], [0, .12, 1.3]], [.31, .235, .19, .17], scale, false, 9);
  skull.orb([0, .15, 1.36], [.2, .13, .15], scale, -.04);
  for (const s of [-1, 1]) {
    skull.orb([s * .1, .25, 1.38], [.06, .05, .07], ridge, .1);
    // Brow ridge over a narrow glowing eye.
    skull.tube([[s * .12, .3, .68], [s * .25, .37, .38], [s * .33, .36, .02], [s * .36, .46, -.28]], [.04, .085, .085, .02], ridge, false, 6);
    skull.patch([[s * .235, .29, .62], [s * .33, .28, .36], [s * .345, .2, .36], [s * .27, .2, .58]], 0xffffff);
    skull.patch([[s * .29, .28, .5], [s * .32, .28, .42], [s * .33, .2, .42], [s * .3, .2, .5]], 0x12385c);
    skull.tube([[s * .2, .32, -.12], [s * .3, .62, -.52], [s * .38, .78, -1.0], [s * .36, 1.0, -1.42]], [.105, .085, .055, .008], horn, false, 6);
    skull.tube([[s * .3, .54, -.44], [s * .44, .76, -.62], [s * .5, .96, -.68]], [.05, .035, .006], horn, false, 5);
    // Cheek fins swept back.
    for (const [y, z, out, lift, back] of [[.14, -.1, .5, .16, .82], [-.03, -.12, .46, -.08, .72], [-.16, -.08, .34, -.26, .6]] as const) {
      const tip: P = [s * (.24 + out), y + lift, z - back];
      skull.patch([[s * .3, y + .1, z + .1], tip, [s * .28, y - .08, z]], ridge[2], ridge[1]);
      skull.patch([[s * .28, y - .08, z], tip, [s * .22, y + .02, z - .16]], ridge[0], ridge[1]);
    }
    for (const z of [.72, .9, 1.08, 1.26]) skull.patch([[s * .17, .0, z - .05], [s * .17, .0, z + .05], [s * .165, z > 1.2 ? -.2 : -.13, z]], 0xffffff);
  }
  for (const [z, high] of [[-.3, .3], [-.02, .24], [.24, .15]] as const) skull.tube([[0, .32, z + .08], [0, .38 + high, z - .2]], [.06, .006], ridge, false, 5);
  jaw.tube([[0, -.02, -.05], [0, -.05, .4], [0, -.03, .82], [0, .0, 1.08]], [.2, .165, .125, .07], scale, false, 8);
  jaw.orb([0, .045, .55], [.1, .035, .42], [0x2c5f9a, 0x7c9fe0, 0xc9d6ff]);
  for (const s of [-1, 1]) {
    for (const z of [.6, .82, 1.0]) jaw.patch([[s * .11, .03, z - .04], [s * .11, .03, z + .04], [s * .11, .14, z]], 0xffffff);
    jaw.tube([[s * .14, -.08, .15], [s * .2, -.24, -.12], [s * .22, -.3, -.42]], [.06, .04, .005], ridge, false, 5);
  }
  for (const [z, drop] of [[.95, .42], [.72, .3]] as const) jaw.tube([[0, -.06, z], [0, -.06 - drop * .6, z - .05], [0, -.06 - drop, z - .24]], [.06, .045, .005], horn, false, 5);
  const upperMesh = skull.mount(root, material);
  const lower = new Group();
  lower.position.set(0, -.13, .12);
  root.add(lower);
  const lowerMesh = jaw.mount(lower, material);
  const whiskers = [-1, 1].map(s => {
    const pivot = new Group(), hair = sculpt();
    pivot.position.set(s * .17, .08, 1.22);
    hair.tube([[0, 0, 0], [s * .22, -.06, -.18], [s * .42, -.02, -.62], [s * .5, .1, -1.15], [s * .66, .08, -1.7]], [.036, .034, .03, .024, .006], horn, false, 5);
    root.add(pivot);
    return { s, pivot, mesh: hair.mount(pivot, material) };
  });
  const meshes = [upperMesh, lowerMesh, ...whiskers.map(w => w.mesh)];
  // The body casts no shadow either, so a lone head on the floor would look wrong.
  for (const mesh of meshes) mesh.castShadow = false;
  return { root, lower, whiskers, geometries: meshes.map(mesh => mesh.geometry) };
}

// A barrel of fast water. Its mouth opens towards +y and the streaks run around it.
function whirlpool() {
  const profile = [[.02, -.5], [.4, -.46], [.78, -.3], [1.02, .0], [1.16, .3], [1.3, .38], [1.42, .2], [1.49, -.1], [1.46, -.42], [1.33, -.7], [1.08, -.92], [.74, -1.04]];
  const geometry = new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 40);
  const material = new ShaderMaterial({
    transparent: true, side: DoubleSide,
    uniforms: { time: { value: 0 }, charge: { value: 0 }, dark: { value: new Color(0x1b7fb0) }, mid: { value: new Color(0x38b2d8) }, light: { value: new Color(0x93daec) }, foam: { value: new Color(0xe2f8f9) } },
    vertexShader: `varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      varying vec2 at;
      uniform float time, charge;
      uniform vec3 dark, mid, light, foam;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      // Wraps after "around" cells, so the seam of the barrel stays invisible.
      float streak(vec2 p, float around) {
        vec2 c = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        float l = mod(c.x, around), r = mod(c.x + 1., around);
        return mix(mix(hash(vec2(l, c.y)), hash(vec2(r, c.y)), f.x), mix(hash(vec2(l, c.y + 1.)), hash(vec2(r, c.y + 1.)), f.x), f.y);
      }
      void main() {
        float flow = .62 * streak(vec2(at.x * 5. - time * 1.5 + at.y * 2., at.y * 24.), 5.)
          + .38 * streak(vec2(at.x * 9. - time * 2.6, at.y * 47.), 9.);
        float rim = smoothstep(.36, .42, at.y) * (1. - smoothstep(.47, .54, at.y));
        // Gaps open between the currents on the outside and tear the far end apart.
        float torn = .3 * smoothstep(.55, .62, at.y) + .42 * smoothstep(.74, 1., at.y);
        if (flow < torn || flow > charge * 1.6) discard;
        float heart = smoothstep(.38, .05, at.y);
        float tone = flow + rim * .1 - heart * .24;
        vec3 color = tone > .74 ? foam : tone > .59 ? light : tone > .3 ? mid : dark;
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.rotation.x = Math.PI / 2;
  const root = new Group();
  root.name = 'Dragon portal';
  root.add(mesh);
  return { root, geometry, material };
}

/** Three dragons rear out of a whirlpool behind Galacier, then lunge along the capsule that deals their damage. */
export function iceDragons(ground: Group) {
  const material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const water = whirlpool(), portal = water.root;
  ground.add(portal);
  const pool: { root: Group; body: BufferGeometry; face: ReturnType<typeof dragonHead> }[] = [];
  let used = 0, heading: number | null = null, seen = -1;
  const spine = Array.from({ length: joints }, () => new Vector3());
  const across = spine.map(() => new Vector3()), over = spine.map(() => new Vector3());
  const along = new Vector3(), lift = new Vector3();
  const up = new Vector3(0, 1, 0);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), tip = new Vector3(), rest = new Vector3();
  const bends = [0, 1, 2, 3].map(() => new Vector3());

  function draw(path: (share: number, out: Vector3) => void, size: number, open: number, time: number, tail: boolean) {
    if (used === pool.length) {
      const root = new Group();
      root.name = 'Ice dragon';
      const body = bodyGeometry();
      const tube = new Mesh(body, material);
      tube.frustumCulled = false;
      const face = dragonHead(material);
      root.add(tube, face.root);
      ground.add(root);
      pool.push({ root, body, face });
    }
    const { root, body, face } = pool[used++];
    root.visible = true;
    for (let i = 0; i < joints; i++) path(i / (joints - 1), spine[i]);
    // Carry the frame down the body, so the back never flips where the neck stands upright.
    lift.copy(up);
    along.set(0, 0, 1);
    for (let i = 0; i < joints; i++) {
      tip.copy(spine[Math.max(0, i - 1)]).sub(spine[Math.min(joints - 1, i + 1)]);
      if (tip.lengthSq() > 1e-6) along.copy(tip).normalize();
      lift.addScaledVector(up, .12 * (1 - Math.abs(along.y))).addScaledVector(along, -lift.dot(along));
      lift.addScaledVector(along, -lift.dot(along));
      if (lift.lengthSq() < 1e-6) lift.set(along.y, along.z, along.x);
      over[i].copy(lift.normalize());
      across[i].crossVectors(lift, along).normalize();
    }
    const width = (t: number) => throat * size * (.74 + .26 * ease(t * 4)) * (tail ? Math.min(1, (1 - t) / .6) ** .75 : 1);
    const rim = (i: number, side: number, out: Vector3) => {
      const radius = width(i / (joints - 1)), angle = side * Math.PI * 2 / sides;
      return out.copy(spine[i]).addScaledVector(across[i], Math.sin(angle) * radius).addScaledVector(over[i], Math.cos(angle) * radius);
    };
    const position = body.getAttribute('position');
    let vertex = 0;
    const put = (...corners: Vector3[]) => { for (const k of corners) position.setXYZ(vertex++, k.x, k.y, k.z); };
    for (let i = 1; i < joints; i++) {
      for (let side = 0; side < sides; side++) {
        rim(i - 1, side, a);
        rim(i - 1, side + 1, b);
        rim(i, side, c);
        rim(i, side + 1, d);
        put(a, b, c, c, b, d);
      }
      if (i % 2 === 0) continue;
      // Thorn on the back. Joints still inside the water collapse, including their thorn.
      const grown = spine[i - 1].distanceTo(spine[i]) < 1e-3 ? 0 : width(i / (joints - 1));
      along.copy(spine[i - 1]).sub(spine[i]).normalize();
      rest.copy(spine[i]).addScaledVector(over[i], grown * .86);
      a.copy(rest).addScaledVector(across[i], grown * .3);
      b.copy(rest).addScaledVector(along, grown * .55);
      c.copy(rest).addScaledVector(across[i], -grown * .3);
      d.copy(rest).addScaledVector(along, -grown * .35);
      tip.copy(rest).addScaledVector(over[i], grown * (i % 4 === 1 ? 1.05 : .75)).addScaledVector(along, -grown * .8);
      put(a, b, tip, b, c, tip, c, d, tip, d, a, tip);
    }
    position.needsUpdate = true;
    along.copy(spine[0]).sub(spine[2]);
    if (along.lengthSq() < 1e-8) along.set(0, 0, 1);
    face.root.position.copy(spine[0]);
    face.root.scale.setScalar(size * .92);
    const target = ground.localToWorld(along).sub(ground.localToWorld(a.set(0, 0, 0))).normalize();
    face.root.lookAt(face.root.getWorldPosition(tip).add(target));
    face.lower.rotation.x = open;
    for (const { s, pivot } of face.whiskers) pivot.rotation.set(.16 * Math.sin(time * 4 + s), s * .14 * Math.sin(time * 3.1 + s * .7), 0);
  }

  return { update(player: PlayerEntity, { tick, timeSeconds }: GameState, still: boolean) {
    used = 0;
    const time = still ? 0 : timeSeconds;
    const { dragons, flights } = player.caster!;
    const { x, z } = player.position;
    // The whirlpool stays until the last body has left it, then drains.
    const waiting = dragons ? Math.min(1, (tick - dragons.start + 1) / 14, (dragons.end - tick) / 20) : 0;
    const presence = flights.reduce((most, flight) => {
      const range = Math.hypot(flight.to.x - flight.from.x, flight.to.z - flight.from.z) || .01;
      const gone = Math.min(flight.ticks, flightLength / range * flight.ticks) + 10;
      return Math.max(most, Math.min(1, 1 - (tick - flight.start - gone) / 14));
    }, waiting);
    portal.visible = presence > 0;
    if (!portal.visible) heading = null;
    else {
      const turn = heading === null ? 0 : Math.atan2(Math.sin(player.facing - heading), Math.cos(player.facing - heading));
      if (heading === null) heading = player.facing;
      else if (tick !== seen) heading += turn * .16;
      const swell = .55 + .45 * presence;
      // Always on the far side of Galacier, so the water never covers the hero.
      portal.position.set(x - Math.sin(heading) * 1.05, 1.95, z - 1.05 - (Math.cos(heading) > 0 ? .3 : -.95) * Math.cos(heading));
      portal.rotation.y = heading;
      portal.scale.setScalar(swell);
      water.material.uniforms.time.value = time;
      water.material.uniforms.charge.value = presence;
    }
    seen = tick;
    const yaw = heading ?? 0, fx = Math.sin(yaw), fz = Math.cos(yaw);
    // An S-shaped neck: it climbs out of the water, arches back and brings the head over the shoulder.
    function neck(slot: number, share: number, grown: number, out: Vector3) {
      const side = [0, -1, 1][slot] ?? 0;
      const sway = Math.sin(time * 1.9 + slot * 2.1), nod = Math.sin(time * 2.6 + slot * 1.7);
      const [p0, p1, p2, p3] = bends;
      const place = (point: Vector3, front: number, right: number, rise: number) =>
        point.set(portal.position.x + fx * front + fz * right, portal.position.y + rise, portal.position.z + fz * front - fx * right);
      place(p0, -.15, side * .25, side ? -.1 : .1);
      const wide = side * (.95 + .6 * Math.abs(fz) + .12 * sway);
      // Aimed at the camera, the middle head pulls back and up to keep Galacier's face clear.
      const near = Math.max(0, fz);
      place(p1, .9, wide * .9, side ? .1 : .3);
      place(p2, -.95 + .12 * nod, wide * 1.3, side ? 2.1 : 2.4 + .5 * near);
      place(p3, (side ? .85 - .3 * near : 1.5 - 1.1 * near) + .16 * nod, wide, (side ? 1.35 : 1.5 + .6 * near) + .12 * sway);
      const t = (1 - share) * grown, k = 1 - t;
      out.copy(p0).multiplyScalar(k * k * k).addScaledVector(p1, 3 * k * k * t).addScaledVector(p2, 3 * k * t * t).addScaledVector(p3, t * t * t);
    }
    if (dragons) {
      for (let slot = dragonSkill.count - dragons.left; slot < dragonSkill.count; slot++) {
        const grown = ease((tick - dragons.start + 1 - slot * 4) / 24) * Math.min(1, (dragons.end - tick) / 16);
        const roar = Math.max(0, Math.sin(time * 1.3 + slot * 2.3) - .55);
        draw((share, out) => neck(slot, share, Math.max(.02, grown), out), .78 * (.4 + .6 * grown), .1 + .7 * roar, time, false);
      }
    }
    for (const flight of flights) {
      const dx = flight.to.x - flight.from.x, dz = flight.to.z - flight.from.z;
      const range = Math.hypot(dx, dz) || .01;
      const age = tick - flight.start + 1;
      const front = age / flight.ticks * range;
      const ux = dx / range, uz = dz / range;
      const bend = [0, 1, -1][flight.slot] ?? 0;
      const lunge = ease(age / 8);
      draw((share, out) => {
        const distance = share * flightLength;
        const travelled = Math.max(0, Math.min(range, front - distance));
        const t = travelled / range;
        const arc = Math.sin(t * Math.PI);
        const wave = still ? 0 : Math.sin(travelled * 1.15 - time * 8 + flight.slot * 2) * .4 *
          Math.min(1, travelled, (range - travelled) * 1.2);
        const offset = bend * arc * Math.min(1.7, range * .17) + wave;
        out.set(flight.from.x + ux * travelled - uz * offset,
          1.7 + arc * .75 - 1.2 * t ** 3 + wave * .5, flight.from.z + uz * travelled + ux * offset);
        // The body still pours out of the whirlpool before it joins the line of fire.
        if (portal.visible) out.lerp(portal.position, 1 - ease(travelled / 1.8));
        if (lunge < 1) out.lerp(neckPoint(flight.slot, share), 1 - lunge);
      }, .78 + .5 * lunge, .1 + .62 * lunge * (1 - ease((age - flight.ticks) / 6)), time, true);
    }
    function neckPoint(slot: number, share: number) { neck(slot, share, 1, tip); return tip; }
    for (let i = used; i < pool.length; i++) pool[i].root.visible = false;
  }, dispose() {
    for (const { body, face } of pool) for (const geometry of [body, ...face.geometries]) geometry.dispose();
    for (const resource of [material, water.geometry, water.material]) resource.dispose();
  } };
}

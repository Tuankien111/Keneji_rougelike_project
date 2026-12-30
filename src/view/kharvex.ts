import {
  BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Mesh,
  MeshBasicMaterial, Object3D, OctahedronGeometry, RingGeometry, type Material,
} from 'three';
import { impactLifetime, progress, spreads, warningProgress, type Footprint, type Kharvex } from '../game/kharvex';
import type { GroundPoint } from '../game/contracts';
import { getPlayer } from '../modules/player';
import { dustCurl, splitRock } from './earth-geometry';
import { crescent, strokeBuilder } from './element-stroke';
import { ridgeCluster } from './ice-crystals';
import { crackLine, glow, paintedSlash, repaint } from './kharvex-slash';
import { lightning } from './lightning';
import { createKharvexBody } from './kharvex-body';
import type { EntityView } from './entities';
import { combatMotion } from './impact';

const pi = Math.PI;
const fade = (t: number) => Math.max(0, 1 - t);
const ink = (color: number, opacity = 1) => new MeshBasicMaterial({
  color, opacity, transparent: true, side: DoubleSide, depthWrite: false,
});

function glyph(parent: Group, name: string, shape: BufferGeometry) {
  const mat = ink(0xffffff);
  mat.vertexColors = true;
  const mesh = new Mesh(shape, mat);
  mesh.name = name;
  mesh.renderOrder = 4;
  parent.add(mesh);
  return mesh;
}

// Pooled debris: one draw call per shape, with a colour for each piece.
function swarm(parent: Group, name: string, shape: BufferGeometry, material: MeshBasicMaterial, capacity: number) {
  const mesh = new InstancedMesh(shape, material, capacity);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const item = new Object3D();
  item.rotation.order = 'YXZ';
  const color = new Color();
  let used = 0;
  return {
    put(x: number, y: number, z: number, width: number, height: number, depth: number, yaw = 0, pitch = 0, tint = 0xffffff) {
      if (used === capacity) return;
      item.position.set(x, y, z);
      item.scale.set(width, height, depth);
      item.rotation.set(pitch, yaw, 0);
      item.updateMatrix();
      mesh.setMatrixAt(used, item.matrix);
      mesh.setColorAt(used++, color.setHex(tint));
    },
    flush() {
      mesh.count = used;
      mesh.visible = used > 0;
      used = 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}

const bladeSteps = 32;
// Anchored effects keep the locked world-space heading if the boss turns or moves.
function anchor(group: Group, boss: Kharvex, start: GroundPoint, facing: number, height: number) {
  const dx = start.x - boss.position.x, dz = start.z - boss.position.z;
  const sin = Math.sin(boss.facing), cos = Math.cos(boss.facing);
  group.position.set(dx*cos - dz*sin, height, dx*sin + dz*cos);
  group.rotation.y = facing - boss.facing;
}

// Three strips share the exact inner and outer edges of the simulation's footprint.
// The thin travelling strip is a timer. The end of the warning never moves with the player.
function warningLayer(root: Group) {
  const field = new Group();
  field.name = 'kharvex-warning';
  root.add(field);
  const steps = 36;
  const rails = [-1, 1].map(() => {
    const edge = new Mesh(new CircleGeometry(1, 12), ink(0xffa465));
    edge.rotation.order = 'YXZ';
    edge.rotation.x = -pi / 2;
    field.add(edge);
    return edge;
  });
  function strip(order: number) {
    const shape = new BufferGeometry();
    const pos = new Float32BufferAttribute(new Float32Array((steps + 1)*6), 3);
    shape.setAttribute('position', pos);
    const indices: number[] = [];
    for (let i=0; i<steps*2; i+=2) indices.push(i, i+1, i+2, i+2, i+1, i+3);
    shape.setIndex(indices);
    const mesh = new Mesh(shape, ink(0xffffff));
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    field.add(mesh);
    return {
      mat: mesh.material,
      draw(a: Footprint, near: number, far: number) {
        for (let i=0; i<=steps; i++) {
          const v = 2*i/steps - 1;
          if (a.shape === 'lane') {
            pos.setXYZ(i*2, v*a.width/2, 0, near);
            pos.setXYZ(i*2+1, v*a.width/2, 0, far);
          } else {
            const theta = a.angle + v*a.spread;
            const s = Math.sin(theta), c = Math.cos(theta);
            pos.setXYZ(i*2, s*near, 0, c*near);
            pos.setXYZ(i*2+1, s*far, 0, c*far);
          }
        }
        pos.needsUpdate = true;
      },
    };
  }
  const fill = strip(1), border = strip(2), clock = strip(3);
  // The charge sweeps a capsule, including its rounded ends.
  const caps = [-1, 1].map(sign => {
    const cap = new Mesh(new CircleGeometry(1, 24, sign < 0 ? 0 : pi, pi), fill.mat);
    cap.rotation.x = -pi/2;
    cap.renderOrder = 1;
    field.add(cap);
    return cap;
  });
  const ring = new Mesh(new RingGeometry(.91, 1, 48), ink(0xffbe67));
  ring.rotation.x = -pi/2;
  field.add(ring);
  return (b: Kharvex, t: number) => {
    const a = b.area;
    field.visible = !!a;
    if (!a) return;
    anchor(field, b, b.start, b.facing, .09);
    const cross = b.stage === 'cross' || b.stage === 'bolt';
    const landing = b.stage === 'pounce';
    const near = a.shape === 'arc' ? 0 : a.length*b.travel;
    const end = a.length;
    const tick = near + Math.max(0, end-near)*t;
    const hot = t > .77;
    const tint = cross ? 0xe38aff : landing ? 0xffca65 : 0xff8754;
    fill.mat.color.setHex(cross ? 0xb539ff : landing ? 0xffb942 : 0xff3820);
    fill.mat.opacity = landing ? .13 : b.travel > 0 ? .14 : .18 + .19*t;
    border.mat.color.setHex(hot ? 0xfff4c8 : tint);
    clock.mat.color.setHex(hot ? 0xffffff : tint);
    clock.mat.opacity = b.travel > 0 ? 0 : .84;
    fill.draw(a, near, end);
    border.draw(a, Math.max(near, end-.095), end);
    clock.draw(a, Math.max(near, tick-.068), tick);
    for (let i=0; i<caps.length; i++) {
      const cap = caps[i];
      cap.visible = b.stage === 'rush';
      if (cap.visible && a.shape === 'lane') {
        cap.scale.setScalar(a.width/2);
        cap.position.z = i ? end : near;
      }
    }
    ring.visible = landing;
    if (landing && a.shape === 'lane') {
      ring.position.z = end;
      ring.scale.setScalar(a.width / 2);
    }
    for (let i=0; i<rails.length; i++) {
      const rail = rails[i], sign = i*2-1;
      const angle = a.shape === 'arc' ? a.angle + sign*a.spread : 0;
      const mid = (near + end)/2;
      rail.material.color.setHex(tint);
      rail.rotation.y = angle;
      rail.scale.set(.049, Math.max(0, end-near)/2, 1);
      rail.position.set(a.shape === 'lane' ? sign*a.width/2 : Math.sin(angle)*mid, .006, Math.cos(angle)*mid);
    }
  };
}

function rushShape() {
  const slash = strokeBuilder('ember');
  slash.add(44, 1, (t, edge) => {
    const u = 2*t-1, v = Math.sin(pi*t)**.6;
    return [u*1.27, .11 + 1.26*t + v*.18, 1.18 - 1.48*u*u - (1-edge)*.96*v];
  });
  // Tapered red splinters comb backwards along the path of the moving blade.
  for (let i=0; i<13; i++) {
    const u = (i-6)/7;
    const length = .7 + (1-u*u)*.5 + (i*5%7)*.3;
    slash.add(12, 1, (t, edge) => [
      u*1.2*(1-.24*t) + (1-t)*.14*(edge-.5),
      .75 + .58*u + .15*Math.sin(t*pi) + t*.8 + .17*edge*(1-t),
      1.02 - 1.48*u*u - t*length,
    ]);
  }
  for (const side of [-1, 1]) {
    // The outside edges remain visible when viewing the charge from behind.
    for (let i = 0; i < 4; i++) {
      slash.add(14, .91, (t, edge) => {
        const r = .76 + i*.085 + .13*Math.sin(pi*t) + .16*edge*(1-t);
        return [side*r, .82 + i*.13 + .37*edge - .39*t, -.24 - t*(3.7 + .57*i)];
      });
    }
  }
  return slash.finish();
}

// Half extents of the flying X. Its front tips ride on the line that deals damage.
const crossReach = { x: 2.8, z: 1.9 };
const riftClusters = 26, armClusters = 7;

export function createKharvexView(): EntityView {
  const root = new Group();
  root.name = 'Kharvex · Đao Dực';
  const animate = createKharvexBody(root);
  const shadow = new Mesh(new CircleGeometry(1, 40), ink(0x040a10, .52));
  shadow.rotation.x = -pi/2;
  shadow.position.y = .046;
  shadow.scale.set(1.54, 1.27, 1);
  root.add(shadow);
  const warning = warningLayer(root);
  const trace = new Group();
  root.add(trace);
  const cuts = {
    slash: paintedSlash(trace, 'kharvex-slash', 'dusk', -spreads.slash - .85, spreads.slash, .74, .42),
    cleave: paintedSlash(trace, 'kharvex-cleave', 'blood', -spreads.cleave - .5, spreads.cleave, .66, .3),
  };
  // Black lacquer blades fall from overhead. The side blades keep the cut readable from above.
  const smash = new Group();
  smash.name = 'kharvex-smash';
  trace.add(smash);
  const smashBlades = [0, -.4, .4].map((lean, i) => {
    const blade = paintedSlash(smash, 'kharvex-smash-blade', 'ink', 2.7, .02, i ? .42 : .6, i ? .12 : .3);
    blade.mesh.rotation.z = pi/2 + lean;
    blade.mesh.scale.setScalar(i ? .8 : 1);
    return blade;
  });
  const rocks = swarm(trace, 'kharvex-rocks', splitRock(),
    new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), 22);
  const shards = swarm(trace, 'kharvex-shards', new OctahedronGeometry(), ink(0xffffff), 12);
  const dustInk = new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false });
  const dust = swarm(trace, 'kharvex-dust', dustCurl(), dustInk, 8);
  // The travelling cuts keep the lane they were fired along after Kharvex turns away.
  const lane = new Group();
  root.add(lane);
  const crystalInk = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const rift = new Group();
  rift.name = 'kharvex-rift';
  lane.add(rift);
  const seam = glyph(rift, 'kharvex-rift-seam', crackLine(0x07070b, 0xf2f7ff, 22, 1.25));
  const obsidian = swarm(rift, 'kharvex-obsidian', repaint(ridgeCluster(1), [0x030306, 0x1b1e2a, 0xe6eeff]), crystalInk, riftClusters);
  const splash = swarm(rift, 'kharvex-ink', new OctahedronGeometry(), ink(0xffffff), 20);
  const crest = paintedSlash(rift, 'kharvex-rift-crest', 'ink', 2.5, .05, .62, .34);
  crest.mesh.rotation.z = pi/2;
  const cross = new Group();
  cross.name = 'kharvex-x-cut';
  lane.add(cross);
  const armYaw = Math.atan2(crossReach.x, crossReach.z), armLength = Math.hypot(crossReach.x, crossReach.z);
  const armCrack = crackLine(0x12041f, 0xe79bff, 9, .95), armInk = ink(0xffffff);
  armInk.vertexColors = true;
  const hook = crescent('prism', 22, -1.15, 1.15, 1, .42);
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    const yaw = Math.atan2(side*crossReach.x, end*crossReach.z);
    const arm = new Mesh(armCrack, armInk);
    arm.rotation.y = yaw;
    arm.position.y = .04;
    arm.scale.set(1, 1, armLength);
    // An upright crescent caps each arm, curling away from the core.
    const cap = new Mesh(hook, armInk);
    cap.rotation.set(0, yaw, pi/2, 'YXZ');
    cap.position.set(side*(crossReach.x - .5), .75, end*(crossReach.z - .34));
    cap.scale.setScalar(1.15);
    arm.renderOrder = cap.renderOrder = 4;
    cross.add(arm, cap);
  }
  const flame = swarm(cross, 'kharvex-x-crystals', repaint(ridgeCluster(2), [0x23045e, 0x7d1ff2, 0xf3b8ff]), crystalInk, armClusters*4);
  const core = [glow(cross, 0xc77bff), glow(cross, 0xffffff), glow(cross, 0xb45cff)];
  core[0].rotation.x = core[1].rotation.x = -pi/2;
  core[0].position.y = .16;
  core[1].position.y = .9;
  core[2].position.y = .8;
  const rush = glyph(root, 'kharvex-blade-rush', rushShape());
  const halo = new Mesh(new RingGeometry(.94, 1, 52), ink(0xffcd68));
  halo.rotation.x = -pi/2;
  halo.position.y = .12;
  root.add(halo);
  const rushEdge = glyph(root, 'kharvex-rush-edge', crescent('ember', bladeSteps, -1.25, 1.25, 1, .5, .1));
  const chips = swarm(root, 'kharvex-chips', new OctahedronGeometry(), ink(0xffffff, .95), 44);
  const charge = lightning(root, 'electric-current');
  // Status marks follow Keneji even while the boss moves elsewhere.
  const status = new Group();
  status.name = 'kharvex-status';
  root.add(status);
  const gash = crescent('ember', 12, -.8, .8, .62, .17);
  const gashInk = new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false, depthTest: false });
  const gashes = [0, 1, 2].map(i => {
    const mark = new Mesh(gash, gashInk);
    mark.rotation.set(0, i*2.1, 0);
    mark.position.y = .55 + i*.34;
    mark.renderOrder = 5;
    status.add(mark);
    return mark;
  });
  const drops = swarm(status, 'kharvex-status-chips', new OctahedronGeometry(), ink(0xffffff), 12);

  return {
    root,
    update(entity, state) {
      const b = entity as Kharvex;
      const t = progress(b), still = !!combatMotion?.matches;
      animate(b, state.timeSeconds, still);
      warning(b, warningProgress(b));

      const hit = b.impact;
      const slash = !!hit && (hit.stage === 'first' || hit.stage === 'second');
      const cleave = hit?.stage === 'cleave', chop = hit?.stage === 'chop';
      trace.visible = slash || cleave || chop;
      cuts.slash.mesh.visible = slash;
      cuts.cleave.mesh.visible = cleave;
      smash.visible = chop;
      if (trace.visible && hit) {
        const a = hit.area, age = Math.min(1, hit.age / impactLifetime(hit.stage));
        const rise = still ? .6 : Math.min(1, age*6, (1-age)*2.2);
        dustInk.opacity = fade(age);
        anchor(trace, b, hit.start, hit.facing + (a.shape === 'arc' ? a.angle : 0), .1);
        if (slash || cleave) {
          const blade = slash ? cuts.slash : cuts.cleave;
          const spread = slash ? spreads.slash : spreads.cleave;
          blade.mesh.scale.set(hit.side*a.length, a.length*.62, a.length);
          blade.mesh.position.y = .7;
          blade.play(age, state.timeSeconds, still);
          for (let i=0; i<12 && !still; i++) {
            const u = i/11, life = age*1.35 - u*.35;
            if (life <= 0 || life >= 1) continue;
            const angle = hit.side*(2*u-1)*spread, r = a.length*(.86 + .22*life);
            const size = Math.sin(pi*life)*(.7 + i%3*.3);
            shards.put(Math.sin(angle)*r, .8 + .5*u + .3*life*(i%4), Math.cos(angle)*r, .1*size, .1*size, .55*size,
              angle + hit.side*1.1, 0, slash ? (i%3 ? 0xd28bff : 0x4fd8e8) : 0xffb05c);
          }
        } else if (chop) {
          smash.scale.setScalar(a.length);
          smash.position.y = 0;
          for (const blade of smashBlades) blade.play(age, state.timeSeconds, still);
          // Earth's split rock erupts along both lips of the cut.
          for (let i=0; i<12; i++) {
            const side = i%2*2-1, z = a.length*(.2 + .78*Math.floor(i/2)/5);
            const h = rise*(.65 + .5*Math.abs(Math.sin(i*2.7)));
            rocks.put(side*(.5 + .35*Math.abs(Math.cos(i*3)))*(a.shape === 'lane' ? a.width/2 : 1), 0, z,
              .38*rise, h, .34*rise, side*pi/2 + Math.sin(i)*.5);
          }
          for (let i=0; i<6; i++) {
            const side = i%2*2-1;
            dust.put(side*(.9 + age*1.1), .05, a.length*(.3 + i*.13), .8*rise, .9*rise, .8*rise, side*pi/2);
          }
        }
      }
      shards.flush();
      rocks.flush();
      dust.flush();

      const width = b.area?.shape === 'lane' ? b.area.width : 0;
      const travelling = b.stage === 'rift' || b.stage === 'bolt' || b.stage === 'cross';
      const after = !travelling && hit && (hit.stage === 'rift' || hit.stage === 'bolt') ? hit : undefined;
      const stage = after?.stage ?? b.stage;
      const cooling = after ? Math.min(1, after.age / impactLifetime(after.stage)) : 0;
      const travel = after ? 1 : b.travel;
      const span = after ? (after.area.shape === 'lane' ? after.area.length : 0)
        : Math.hypot(b.end.x-b.start.x, b.end.z-b.start.z);
      anchor(lane, b, after?.start ?? b.start, after?.facing ?? b.facing, 0);

      rift.visible = stage === 'rift' && travel > 0;
      if (rift.visible) {
        const front = span*travel;
        seam.position.y = .05;
        seam.scale.set(1, 1, Math.max(.01, span));
        const whole = seam.geometry.index!.count;
        seam.geometry.setDrawRange(0, Math.ceil(whole*travel/6)*6);
        seam.material.opacity = fade(cooling*cooling);
        for (let i=0; i<riftClusters; i++) {
          const at = (i+.6)/riftClusters;
          if (at > travel) break;
          // Galacier's ridge erupts one cluster at a time behind the running front.
          const rise = Math.min(1, .25 + (travel-at)*7) * (still ? 1 : fade(Math.max(0, cooling*1.5 - at*.5)));
          const size = .72 + .3*Math.sin(i*2.7)**2;
          obsidian.put((i%2 ? 1 : -1)*(.2 + .28*Math.abs(Math.sin(i*4.4))), .02, at*span,
            size, size*rise*(.75 + .35*at), size, .5*Math.sin(i*5.1));
        }
        for (let i=0; i<20 && !still; i++) {
          const back = (i*.618 + state.timeSeconds*3)%1, side = i%2*2-1;
          if (back*3.4 > front) continue;
          const size = fade(back)*fade(cooling);
          splash.put(side*(.35 + back*1.2), .25 + Math.sin(back*pi)*(.7 + i%4*.35), front - back*3.4,
            .05, .06, .55*size, side*.5, -.5, i%3 ? 0x0a0a10 : 0xffffff);
        }
        crest.mesh.visible = !after;
        crest.mesh.scale.setScalar(2.5);
        crest.mesh.position.set(0, .05, Math.max(0, front - 2.3));
        crest.play(.24, state.timeSeconds, still);
      }
      obsidian.flush();
      splash.flush();

      cross.visible = stage === 'cross' || stage === 'bolt';
      if (cross.visible) {
        const charging = stage === 'cross';
        const time = still ? 0 : state.timeSeconds;
        const life = after ? fade(cooling) : 1;
        // Gathered upright between the axes, the X drops flat onto the lane when it is released.
        cross.rotation.x = charging ? pi/2 : 0;
        if (charging) {
          cross.scale.setScalar(.16 + .4*t*t);
          cross.position.set(0, 1.7 + .5*t, Math.min(1.75, span));
        } else {
          // Expand behind the damage front, keeping the full lane width even at a wall.
          const front = span * travel;
          const depth = Math.min(crossReach.z, front / 2);
          cross.scale.set(1, 1, Math.max(.001, depth / crossReach.z));
          cross.position.set(0, .06, front - depth);
        }
        armInk.opacity = charging ? .5 + .5*t : life;
        for (let i=0; i<armClusters*4; i++) {
          const n = Math.floor(i/4), d = (n+.4)/armClusters;
          const yaw = (i%2 ? 1 : -1)*(i%4 < 2 ? armYaw : pi-armYaw);
          // Tall crystals crowd the core and thin out towards the crescents.
          const flicker = .86 + .14*Math.sin(time*23 + i*2.4);
          const height = (1.05 - .86*d)*(.45 + .65*Math.sin(i*3.7)**2)*flicker*life;
          const width = (.4 - .2*d)*(.4 + .6*life), aside = .2*Math.sin(i*9.1);
          flame.put(Math.sin(yaw)*d*armLength + Math.cos(yaw)*aside, 0, Math.cos(yaw)*d*armLength - Math.sin(yaw)*aside,
            width, height, width, yaw + .4*Math.sin(i*5));
        }
        const pulse = 1 + .1*Math.sin(time*31);
        core[0].scale.setScalar(2.6*pulse*life + .01);
        core[1].scale.setScalar(1.05*pulse*life + .01);
        core[2].scale.set(1.7*life + .01, 1.5*pulse*life + .01, 1);
        const { z } = cross.position;
        for (let i=0; i<26 && !still && !after; i++) {
          if (!charging) {
            // Shards tear loose from both edges and mark the width that has just been cut.
            const x = (i/12.5-1)*crossReach.x, back = (i*.618+state.timeSeconds*4)%1;
            const tail = z - .6 - back*2.6;
            if (tail < .62) continue;
            chips.put(x, .3 + .9*Math.abs(Math.sin(i*2.4)), tail, .09, .1, .62*(1-back), 0, 0, i%3 ? 0xc668ff : 0xffe5ff);
          } else {
            const pull = (i*.618 + state.timeSeconds*(1.1 + t))%1, angle = i*2.4 + pull*1.5;
            const r = (1-pull)*(2.2 + 1.5*t), size = pull*(.4 + .7*t);
            chips.put(Math.sin(angle)*r, 1.9 + Math.sin(i*1.7)*1.3*(1-pull), z + Math.cos(angle)*r,
              .1*size, .1*size, .7*size, angle, 0, i%3 ? 0xb84dff : 0xffe5ff);
          }
        }
      }
      flame.flush();
      // Thunder's current climbs around Kharvex for the last part of the charge.
      if (b.stage === 'cross' && t > .35 && !still) charge.current(state.timeSeconds, 1.1 + .7*t);
      else charge.root.visible = false;
      rush.visible = b.stage === 'rush' && b.travel > 0;
      if (rush.visible) {
        // A charge pinned against the wall is a single cut in place.
        const pinned = b.start.x === b.end.x && b.start.z === b.end.z;
        const trail = still ? .55 : Math.min(1, .4+b.travel*5);
        rush.scale.set((width || 2.2)/2, 1.28, pinned ? .26 : trail);
        rush.position.set(0, pinned ? 1.05 : .36, pinned ? .78 : 1.82);
        rush.material.opacity = pinned ? fade(b.travel) : 1;
        rushEdge.scale.set((width || 3.3)/2, 1.5, 1.5);
        rushEdge.position.set(0, .7, pinned ? .2 : .9);
        rushEdge.material.opacity = rush.material.opacity;
      }
      rushEdge.visible = rush.visible;

      const molt = b.stage === 'molt';
      halo.visible = molt;
      if (molt) {
        halo.scale.setScalar(still ? 1.9 : 1.32 + 2.85*t*t);
        halo.material.opacity = .83*Math.sin(pi*t);
        for (let i=0; i<16 && !still; i++) {
          const angle = i*2.4, r = 1.14 + (1.2 + i%3)*t, size = Math.sin(pi*t);
          chips.put(r*Math.sin(angle), .1 + 1.7*(1-t) + Math.sin(t*pi)*(1+i%4*.5), r*Math.cos(angle),
            .07*size, (.11+.16*(i%3))*size, .1*size, i*2.4, i*.8, 0xffb842);
        }
      }
      chips.flush();

      const player = getPlayer(state);
      const stacks = player?.wound && state.tick < player.wound.untilTick ? player.wound.stacks : 0;
      const stunned = !!player && state.tick < (player.stunnedUntilTick ?? 0);
      status.visible = stacks > 0 || stunned;
      if (status.visible && player) {
        anchor(status, b, player.position, 0, 0);
        gashInk.opacity = still ? .85 : .72 + .28*Math.sin(state.timeSeconds*7);
        gashes.forEach((mark, i) => { mark.visible = i < stacks; });
        for (let i=0; i<stacks*2 && !still; i++) {
          const life = (state.timeSeconds*1.4 + i*.618)%1, angle = i*2.4;
          drops.put(Math.sin(angle)*.5, 1.1*(1-life*life), Math.cos(angle)*.5, .05, .12, .05, angle, 0, 0xe0202b);
        }
        for (let i=0; i<4 && stunned; i++) {
          const angle = i*pi/2 + (still ? 0 : state.timeSeconds*5);
          drops.put(Math.sin(angle)*.55, 2.2, Math.cos(angle)*.55, .13, .16, .13, angle, 0, 0xffe05a);
        }
      }
      drops.flush();
    },
    dispose() {
      const resources = new Set<BufferGeometry | Material>();
      root.traverse(child => {
        if (child instanceof InstancedMesh) child.dispose();
        if (child instanceof Mesh) {
          resources.add(child.geometry);
          if (Array.isArray(child.material)) child.material.forEach(m => resources.add(m));
          else resources.add(child.material);
        }
      });
      resources.forEach(r => r.dispose());
    },
  };
}

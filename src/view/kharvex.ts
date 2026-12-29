import {
  BufferGeometry, CircleGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, OctahedronGeometry, RingGeometry, type Material,
} from 'three';
import { impactLifetime, progress, warningProgress, type Footprint, type Kharvex } from '../game/kharvex';
import type { GroundPoint } from '../game/contracts';
import { strokeBuilder } from './element-stroke';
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
  // A flying blade sweeps a capsule, including its rounded ends.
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
    const near = a.shape === 'arc' ? a.inner ?? 0 : a.length*b.travel;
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
      cap.visible = cross || b.stage === 'rush';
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

// One bright cutting edge, then thinner curved echoes break away from the heel.
function slashShape() {
  const stroke = strokeBuilder('ice');
  for (const i of [0,1,2]) {
    stroke.add(40, i ? .73 : 1, (t, edge) => {
      const angle = (2*t-1)*(i ? .89 : 1.04) - i*.11;
      const profile = Math.sin(pi*t)**.72;
      const radius = 1 - profile*(i*.18 + (1-edge)*(i ? .07 : .31));
      return [Math.sin(angle)*radius, .22 + .86*t + .23*profile - .1*i, Math.cos(angle)*radius];
    });
  }
  for (let i=0; i<9; i++) {
    stroke.add(7, .76, (t, edge) => {
      const a = .93 - i*.158 - t*.42;
      const r = .96 - (i%3)*.04 - .33*t - .04*edge*Math.sin(pi*t);
      return [Math.sin(a)*r, .92 - i*.058 + .36*t, Math.cos(a)*r];
    });
  }
  return stroke.finish();
}

function crossShape() {
  const stroke = strokeBuilder('prism');
  // Bend both blades back from the knot. Tilt the X in depth so it reads from above.
  for (const sign of [-1,1]) {
    for (const echo of [0,1]) {
      stroke.add(32, echo ? .56 : 1, (t, edge) => {
        const u = 2*t-1;
        const width = Math.sin(pi*t)**.68 * (1-edge) * (echo ? .14 : .38);
        return [u, .91 + sign*u*.84 - sign*width, -sign*u*.54 - u*u*.42 - width - echo*.41];
      });
    }
  }
  return stroke.finish();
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

// A single mesh holds the pressure ridge, branching cracks and flying rock splinters.
// Its local unit radius corresponds to the outer edge of one 90° pulse.
function ruptureShape() {
  const stroke = strokeBuilder('storm');
  stroke.add(40, 1, (t, edge, i) => {
    const a = (t-.5)*pi/2, s = Math.sin(pi*t);
    const r = 1 - (1-edge)*(.065+.095*(i%3===1 ? 1 : .2))*s;
    return [Math.sin(a)*r, .055 + .22*(1-edge)*s, Math.cos(a)*r];
  });
  for (let i=0; i<11; i++) {
    const a = (i-5)*.135;
    const dx = Math.sin(a), dz = Math.cos(a);
    for (const fork of [-1,0,1]) {
      stroke.add(8, fork ? .71 : 1, (t, edge, j) => {
        const r = fork ? .43 + (fork+1)*.13 + t*.26 : .05 + .94*t;
        const x = .025*Math.sin(i*61+j*14) + .023*(edge-.5)*(fork ? .48 : 1) + fork*t*.077;
        return [r*dx+x*dz, .03, r*dz-x*dx];
      });
    }
    stroke.add(5, .97, (t, edge) => {
      const x = .09*(edge-.5)*(1-t);
      const r = .88 + t*.09;
      return [r*dx+x*dz, t*(.35+(i*7%5)*.18), r*dz-x*dx];
    });
  }
  return stroke.finish();
}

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
  const cut = glyph(trace, 'kharvex-slash', slashShape());
  const quake = glyph(trace, 'kharvex-rupture', ruptureShape());
  const cross = glyph(root, 'kharvex-x-cut', crossShape());
  const rush = glyph(root, 'kharvex-blade-rush', rushShape());
  const halo = new Mesh(new RingGeometry(.94, 1, 52), ink(0xffcd68));
  halo.rotation.x = -pi/2;
  halo.position.y = .12;
  root.add(halo);
  const splinter = new OctahedronGeometry();
  const shell = ink(0xffb842);
  const chips = Array.from({length: 16}, (_, i) => {
    const chip = new Mesh(splinter, shell);
    chip.rotation.set(i*.8, i*2.4, i*1.5);
    root.add(chip);
    return chip;
  });

  return {
    root,
    update(entity, state) {
      const b = entity as Kharvex;
      const t = progress(b), still = !!combatMotion?.matches;
      animate(b, state.timeSeconds, still);
      warning(b, warningProgress(b));

      const hit = b.impact;
      const cleave = hit && (hit.stage === 'cleave' || hit.stage === 'first' || hit.stage === 'second');
      const rupture = hit?.stage === 'quake';
      trace.visible = !!(cleave || rupture);
      if (trace.visible && hit && hit.area.shape === 'arc') {
        const a = hit.area, age = Math.min(1, hit.age / impactLifetime);
        anchor(trace, b, hit.start, hit.facing + a.angle, .13);
        cut.visible = !!cleave;
        quake.visible = rupture;
        if (cleave) {
          cut.scale.set(hit.side * a.length * Math.sin(a.spread) / Math.sin(1.04), 1, a.length);
          cut.rotation.y = still ? 0 : hit.side*(age-.28)*.43;
          cut.material.opacity = fade(age*age);
        } else {
          quake.scale.set(a.length, still ? .3 : 1-age*.84, a.length);
          quake.material.opacity = fade(age*age);
        }
      }

      const width = b.area?.shape === 'lane' ? b.area.width : 0;
      cross.visible = b.stage === 'cross' || b.stage === 'bolt';
      if (cross.visible) {
        const firing = b.stage === 'bolt';
        const size = firing ? 1 : .2 + .6*t;
        cross.scale.set((width || 2.4)*.5*size, size, size);
        cross.position.z = firing ? Math.hypot(b.end.x-b.start.x, b.end.z-b.start.z)*b.travel : 1.45;
        cross.position.y = firing ? .07 : 1.25;
        cross.material.opacity = firing ? 1 : .35+.6*t;
      }
      rush.visible = b.stage === 'rush' && b.travel > 0;
      if (rush.visible) {
        // A charge pinned against the wall is a single cut in place.
        const pinned = b.start.x === b.end.x && b.start.z === b.end.z;
        const trail = still ? .55 : Math.min(1, .4+b.travel*5);
        rush.scale.set((width || 2.2)/2, 1.28, pinned ? .26 : trail);
        rush.position.set(0, pinned ? 1.05 : .36, pinned ? .78 : 1.82);
        rush.material.opacity = pinned ? fade(b.travel) : 1;
      }

      const molt = b.stage === 'molt';
      halo.visible = molt;
      if (molt) {
        halo.scale.setScalar(still ? 1.9 : 1.32 + 2.85*t*t);
        halo.material.opacity = .83*Math.sin(pi*t);
        shell.opacity = Math.sin(pi*t);
      }
      chips.forEach((chip,i) => {
        chip.visible = molt && !still;
        if (!chip.visible) return;
        const angle = i*2.4, r = 1.14 + (1.2 + i%3)*t;
        chip.position.set(r*Math.sin(angle), .1 + 1.7*(1-t) + Math.sin(t*pi)*(1+i%4*.5), r*Math.cos(angle));
        chip.scale.set(.07,.11+.16*(i%3),.1);
      });
    },
    dispose() {
      const resources = new Set<BufferGeometry | Material>();
      root.traverse(child => {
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

import { AdditiveBlending, CircleGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { RiftEnemy } from '../modules/rift-enemy';
import { wardenRing } from '../game/config';
import { facets, pivot, sides } from './chitin';
import type { Point } from './chitin';
import { resinMine } from './insect-model';

const red = 0xff3b2a, amber = 0xffb32b;
const ringRatio = wardenRing.inner / wardenRing.outer;

function polar(a: number, r: number, y = 0): Point {
  return [Math.sin(a) * r, y, Math.cos(a) * r];
}

function floor(parent: Group, material: MeshBasicMaterial, inner: number, outer: number, y: number) {
  const geo = inner ? new RingGeometry(inner, outer, 64) : new CircleGeometry(outer, 64);
  const mesh = new Mesh(geo, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
}

// Put the light falloff on the floor mesh, with no extra light sources or postprocessing.
function spill(parent: Group, hollow: boolean) {
  const inner = hollow ? ringRatio : 0;
  const geometry = new RingGeometry(inner, 1, 40, 8);
  const points = geometry.getAttribute('position');
  const colors: number[] = [];
  for (let i = 0; i < points.count; i++) {
    const r = (Math.hypot(points.getX(i), points.getY(i)) - inner) / (1 - inner);
    const light = hollow ? Math.sin(Math.PI * r) ** 2 : (1 - r) ** 2;
    colors.push(light, light, light);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const material = new MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const mesh = new Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = .057;
  parent.add(mesh);
  return mesh;
}

// A tapered, two-tone cut. The shield arc curves vertically, the sickles sweep across XZ.
function cut(ink: ReturnType<typeof facets>, color: number, shield: boolean, short: boolean) {
  function point(t: number, inset: number): Point {
    const a = (t - .5) * (short ? 2.38 : 3.41);
    const r = .95 - inset * Math.sin(Math.PI * t) ** .8;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    return shield ? [z * .38, .83 + x * .85, .54 + z * .29] : [x, .24 + t * .88, z * .94 - .14];
  }
  for (let i = 0; i < 28; i++) {
    const t = i / 28, u = (i + 1) / 28;
    for (const inner of [false, true]) {
      const a = inner ? .075 : 0, b = inner ? .29 : .075;
      const c = inner ? color : 0xfffee2;
      ink.triangle(point(t, a), point(u, a), point(u, b), c);
      ink.triangle(point(t, a), point(u, b), point(t, b), c);
    }
  }
}

function cracks(ink: ReturnType<typeof facets>, ring: boolean) {
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7;
    let start = polar(a, ring ? ringRatio + .03 : .07, .075);
    for (let j = 1; j <= 5; j++) {
      const r = ring ? .45 + .1 * j : .07 + j * .18;
      const b = a + Math.sin(i * 9 + j * 5) * .14;
      const end = polar(b, r, .075);
      ink.rod(red, start, end, .017, .012, 4);
      if (j === 3) ink.rod(0xff9144, end, polar(b + .14, r + .12, .076), .016, 0, 4);
      start = end;
    }
  }
}

function eruption(parent: Group, material: MeshBasicMaterial, kind: RiftEnemy['species'] | 'ring' | 'stomp') {
  const ink = facets();
  if (kind === 'scythe' || kind === 'reaper' || kind === 'shield') {
    const guard = kind === 'shield';
    const tint = guard ? 0x559eff : kind === 'reaper' ? 0xff9216 : 0x64e99f;
    cut(ink, tint, guard, kind === 'reaper');
    if (guard) {
      for (const s of sides) {
        ink.plate(0x478eff, [s * .62, .89, .44], [[0, 1.67, .53], [s * .72, 1.09, .35], [s * .71, .55, .37],
        [0, .08, .62], [s * .54, .64, .51], [s * .52, 1.03, .44]]);
        ink.rod(0x90ebff, [0, 1.67, .53], [s * .73, 1.09, .35], .043, .01);
        ink.rod(0x90ebff, [0, .08, .62], [s * .71, .55, .37], .038, .018);
        ink.rod(0x7cdcff, [s * .61, 1.26, .43], [s * .84, 1.57, .16], .073);
      }
    }
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      ink.rod(i % 2 ? tint : 0xffffda, [0, .76, .67], [.41 * Math.cos(angle), .76 + .52 * Math.sin(angle), .87], .082);
    }
  } else if (kind === 'spore') {
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        const tip: Point = [s * (.52 + .2 * i), 2.25 - i * .75, .18 - i * .24];
        ink.plate(i === 1 ? 0xb448dd : 0xe878ff, [s * .35, .67 - i * .16, .06 - i * .23],
          [[0, 0, 0], [s * .19, 1.11 - i * .48, .05 - i * .24], tip, [s * .62, .7 - i * .29, .1 - i * .22]]);
        ink.rod(0xffcbff, [0, .06, 0], tip, .056);
      }
    }
    for (let i = 0; i < 14; i++) ink.oval(i % 2 ? 0xffbfff : 0xe564ff, ...polar(i * 2.4, .28 + i * .041, .4 + i % 5 * .4), .059, .14, .061, 5);
  } else if (kind === 'ring' || kind === 'stomp') {
    cracks(ink, kind === 'ring');
    const n = kind === 'ring' ? 25 : 16;
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n;
      if (kind === 'ring') {
        const r = .71 + .14 * Math.sin(4 * i);
        const tip = polar(a + .044, r + .07, 1.1 + .59 * Math.sin(i * 7));
        ink.rod(0x542335, polar(a, r, .04), tip, .104, 0, 4);
        ink.rod(red, polar(a, r - .106, .07), tip, .021);
        ink.rod(0xff6a29, polar(a + .11, r, .06), tip, .013);
      } else {
        ink.rod(i % 2 ? red : 0xff9847, polar(a, .26, .05), polar(a, .58 + .3 * Math.sin(i * 3), .42 + (i % 3) * .28), .079);
      }
    }
  } else if (kind === 'warden') {
    for (const s of sides) {
      const hinge: Point = [s * .62, 1.18, 0], tip: Point = [s * .29, 2.14, 0];
      ink.rod(0x6f3841, [s * .22, .04, 0], hinge, .17, .202);
      ink.rod(0x472132, hinge, tip, .202);
      ink.rod(amber, [s * .46, 1.18, 0], tip, .038);
      ink.rod(0xffdf64, [s * .16, .04, 0], [s * .46, 1.18, 0], .057, .027);
    }
  }
  if (kind === 'miner' || kind === 'warden') {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4;
      const tip = polar(a, .39 + .17 * (i % 4), .81 + Math.sin(i * 7) * .66);
      ink.rod(i % 2 ? 0xff6d11 : 0xffbd23, [0, .06, 0], tip, .143);
      ink.rod(0xfff6ad, [0, .16, 0], polar(a, .44, tip[1] * .71), .077);
      if (kind === 'miner') ink.oval(i % 2 ? 0xff8422 : 0x683427, ...polar(a, .73, tip[1] + .19), .074, .18, .067, 4);
    }
  }
  const mesh = ink.mount(parent, material, false);
  mesh.name = kind + ' impact';
  return mesh;
}

export function insectEffects(ground: Group, enemy: RiftEnemy) {
  const { species } = enemy;
  const elite = species === 'warden', miner = species === 'miner', moth = species === 'spore';
  const warning = pivot(ground, 'Strike warning');
  const ink = new MeshBasicMaterial({ transparent: true, opacity: .24, depthWrite: false, side: DoubleSide });
  const line = new MeshBasicMaterial({ side: DoubleSide });
  const disk = floor(warning, ink, 0, 1, .038);
  const band = pivot(warning, 'Hollow band');
  const mark = pivot(warning, 'Pincer mark');
  if (elite) {
    floor(band, ink, ringRatio, 1, .038);
    floor(band, line, ringRatio, ringRatio + .023, .051);
    const jaws = facets();
    for (const s of sides) {
      jaws.plate(amber, [s * .39, .081, 0], [[0, .08, .55], [s * .55, .08, .17], [s * .49, .08, -.21], [0, .08, -.55], [s * .28, .08, 0]]);
      jaws.rod(amber, [0, .08, 0], [0, .08, s * .23], .099, 0, 4);
    }
    jaws.mount(mark, new MeshBasicMaterial({ vertexColors: true }), false);
  }
  floor(warning, line, elite ? .974 : .953, 1, .05);
  const countdown = floor(warning, line, .976, 1, .055);
  const mine = miner ? resinMine(ground) : undefined;
  const impact = pivot(ground, 'Strike resolved');
  const shine = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const edge = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide });
  shine.forceSinglePass = true;
  const light = spill(impact, false);
  const halo = elite ? spill(impact, true) : undefined;
  const effect = eruption(impact, shine, species);
  const stomp = elite ? eruption(impact, shine, 'stomp') : undefined;
  const ring = elite ? eruption(impact, shine, 'ring') : undefined;
  const outer = floor(impact, edge, .967, 1, .062);
  const inner = elite ? floor(impact, edge, ringRatio, ringRatio + .023, .062) : undefined;
  const melee = species === 'scythe' || species === 'shield' || species === 'reaper';
  outer.visible = !melee;
  return (now: number, still: boolean) => {
    const { strike, position, blast } = enemy;
    const left = strike ? Math.min(1, Math.max(0, (enemy.until - now) / strike.windup)) : 1;
    const progress = 1 - left;
    warning.visible = !!strike;
    if (mine) mine.visible = !!strike;
    if (strike) {
      const danger = strike.armored || miner;
      ink.color.setHex(danger ? 0xff2121 : moth ? 0xb936ff : 0xff7420);
      line.color.setHex(danger ? 0xff443a : moth ? 0xf4a4ff : 0xffce68);
      ink.opacity = .17 + .22 * progress;
      warning.position.set(strike.center.x - position.x, 0, strike.center.z - position.z);
      warning.scale.set(strike.radius, 1, strike.radius);
      disk.visible = !strike.innerRadius;
      band.visible = !!strike.innerRadius;
      mark.visible = elite && !strike.armored;
      const ratio = (strike.innerRadius ?? 0) / strike.radius;
      countdown.scale.setScalar(ratio + (1 - ratio) * left);
      if (mine) {
        const t = still ? 1 : Math.min(1, progress * 3);
        mine.position.set(warning.position.x * t, .32 + (1 - t) * (1.49 + 8 * t), warning.position.z * t);
        mine.scale.setScalar(1 + .37 * progress);
      }
    }
    const age = blast ? (now - blast.start) / (melee ? .24 : .37) : 1;
    impact.visible = !!blast && age >= 0 && age < 1;
    if (blast && impact.visible) {
      const t = still ? .36 : age;
      const rise = Math.min(1, .35 + t * 3.4);
      const isRing = !!blast.innerRadius, isStomp = elite && !!blast.armored && !isRing;
      effect.visible = !isRing && !isStomp;
      if (ring && inner && stomp && halo) {
        ring.visible = inner.visible = halo.visible = isRing;
        stomp.visible = isStomp;
      }
      light.visible = !isRing;
      impact.position.set(blast.center.x - position.x, 0, blast.center.z - position.z);
      impact.rotation.y = blast.facing + (blast.slash === 2 ? -1 : 1) * (melee && species !== 'shield' ? (t - .36) * 1.5 : 0);
      impact.scale.set(blast.radius, 1, blast.radius);
      const scatter = melee ? rise : .68 + t * .52;
      effect.scale.set((blast.slash === 2 ? -1 : 1) * scatter, rise * (1 - .5 * t * t), melee ? 1 : scatter);
      if (ring && stomp) ring.scale.y = stomp.scale.y = rise;
      edge.color.setHex(isRing || isStomp || miner ? red : moth ? 0xff93ff : amber);
      shine.opacity = edge.opacity = Math.min(1, (1 - age) * 1.7);
      const glow = isRing && halo ? halo.material : light.material;
      glow.color.setHex(species === 'shield' ? 0x408aff : species === 'scythe' ? 0x30eb8a : edge.color.getHex());
      glow.opacity = (isRing ? .22 : .73) * (1 - age);
    }
    return { progress, action: Math.max(0, 1 - age) };
  };
}

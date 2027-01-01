import {
  CircleGeometry, ConeGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, OctahedronGeometry,
  RingGeometry, ShaderMaterial, SphereGeometry, Vector3, type BufferGeometry, type Material,
} from 'three';
import type { GameState, GroundPoint } from '../game/contracts';
import type { PlayerEntity } from '../modules/player';
import { ultiProgress, ultiSkill, type UltiCast, type UltiForm } from '../modules/ulti';
import { dustCurl, splitRock } from './earth-geometry';
import { frostSeal, type SealStyle } from './frost-seal';
import { lightning } from './lightning';
import { ink, swarm } from './swarm';
import { funnel } from './tornado';

const styles: Record<UltiForm, SealStyle> = {
  storm: { folds: 8, deep: [.92, .42, .03], bright: [1, .9, .42] },
  grass: { folds: 5, deep: [.05, .45, .12], bright: [.62, 1, .4] },
  earth: { folds: 4, deep: [.5, .25, .08], bright: [1, .76, .42] },
  wind: { folds: 7, deep: [.05, .5, .5], bright: [.72, 1, .94] },
  fire: { folds: 6, deep: [.85, .12, .02], bright: [1, .72, .25] },
};
const tones: Record<UltiForm, number> = { storm: 0xffca32, grass: 0x74e05a, earth: 0xf0a45a, wind: 0x8ff5e4, fire: 0xff6a24 };
const fade = (t: number) => Math.max(0, Math.min(1, t));
type Draw = (cast: UltiCast, tick: number, time: number, still: boolean) => void;

function flat(parent: Group, shape: BufferGeometry, color: number, opacity: number, y: number) {
  const mesh = new Mesh(shape, ink(color, opacity));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = 2;
  parent.add(mesh);
  return mesh;
}

// A landing circle that closes from its rim towards the center as the blow falls.
function targets(parent: Group, color: number, capacity: number) {
  const ring = new RingGeometry(.94, 1, 48), disc = new CircleGeometry(1, 40);
  const pool = Array.from({ length: capacity }, () => [flat(parent, ring, color, .9, .075), flat(parent, disc, color, .2, .07)]);
  let used = 0;
  return {
    put(center: GroundPoint, radius: number, t: number) {
      if (used === capacity) return;
      for (const [i, mesh] of pool[used++].entries()) {
        mesh.visible = true;
        mesh.position.x = center.x;
        mesh.position.z = center.z;
        mesh.scale.setScalar(Math.max(.01, radius * (i ? t : 1)));
      }
    },
    flush() {
      for (let i = used; i < capacity; i++) for (const mesh of pool[i]) mesh.visible = false;
      used = 0;
    },
  };
}

function stormEffect(ground: Group): Draw {
  const bolts = Array.from({ length: 3 }, () => lightning(ground, 'lightning-strike'));
  const scars = Array.from({ length: 3 }, () => lightning(ground, 'lightning-landing'));
  const marks = targets(ground, tones.storm, 3);
  return (cast, tick, time, still) => {
    for (let i = 0; i < bolts.length; i++) {
      const blow = cast.blows[cast.blows.length - 1 - i];
      const age = blow ? (tick - blow.at) / (blow.final ? 34 : 24) : 1;
      bolts[i].root.visible = scars[i].root.visible = age < 1;
      if (!blow || age >= 1) continue;
      bolts[i].root.position.set(blow.center.x, .05, blow.center.z);
      bolts[i].root.scale.setScalar(blow.final ? 1.9 : 1.15);
      bolts[i].strike(time + i, age, still, true);
      scars[i].root.position.set(blow.center.x, .06, blow.center.z);
      scars[i].erupt(time, blow.radius, age, still);
      marks.put(blow.center, blow.radius * (.7 + .3 * age), 1 - age);
    }
    marks.flush();
  };
}

function groveEffect(ground: Group): Draw {
  const { radius, gap } = ultiSkill.grass;
  const floor = flat(ground, new CircleGeometry(1, 56), 0x1f7a34, .26, .062);
  const rim = flat(ground, new RingGeometry(.965, 1, 64), tones.grass, .85, .072);
  const thorns = swarm(ground, 'ulti-thorns', new ConeGeometry(1, 1, 5).translate(0, .5, 0), ink(0xffffff, .97), 96);
  const leaves = swarm(ground, 'ulti-leaves', new OctahedronGeometry(), ink(0xffffff, .9), 48);
  return (cast, tick, time, still) => {
    const age = tick - cast.start;
    const life = fade(age / 14) * fade((cast.end - tick) / 20);
    for (const mesh of [floor, rim]) {
      mesh.position.x = cast.center.x;
      mesh.position.z = cast.center.z;
      mesh.scale.setScalar(Math.max(.01, radius * life));
    }
    const pulse = still ? .5 : 1 - (age % gap) / gap;
    for (let i = 0; i < 96; i++) {
      const r = radius * Math.sqrt((i + .5) / 96), a = i * 2.4;
      const height = (.45 + 1.25 * ((i * .618) % 1)) * life * (.55 + .6 * pulse ** 2);
      thorns.put(cast.center.x + Math.sin(a) * r, .03, cast.center.z + Math.cos(a) * r, .11 + .05 * (i % 3), height, .11,
        a, .28 * Math.sin(i * 3.1), i % 4 === 0 ? 0xbaf26b : i % 2 ? 0x2f9440 : 0x54c24b);
    }
    for (let i = 0; i < 48 && !still; i++) {
      const t = (i * .618 + time * .5) % 1, a = i * 2.4 + time * .7, r = radius * (.25 + .75 * ((i * .37) % 1));
      leaves.put(cast.center.x + Math.sin(a) * r, .2 + 2.6 * t, cast.center.z + Math.cos(a) * r,
        .05, .03, .15 * Math.sin(Math.PI * t) * life, a * 2, t * 4, i % 3 ? 0x8cf06b : 0xe6ffa8);
    }
    thorns.flush();
    leaves.flush();
  };
}

function rockEffect(ground: Group): Draw {
  const marks = targets(ground, tones.earth, 4);
  const rocks = swarm(ground, 'ulti-rocks', splitRock(), new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), 64);
  const dust = swarm(ground, 'ulti-dust', dustCurl(),
    new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false, opacity: .8 }), 48);
  return (cast, tick, _time, still) => {
    for (const blow of cast.blows) {
      const { x, z } = blow.center;
      const size = blow.final ? 2.5 : 1.15;
      if (tick < blow.at) {
        const t = (tick - blow.start) / (blow.at - blow.start);
        marks.put(blow.center, blow.radius, t);
        rocks.put(x, (still ? 2 : 15) * (1 - t * t), z, size, size, size, blow.start + t * 3, t * 2);
        continue;
      }
      const age = (tick - blow.at) / 34;
      const rise = Math.min(1, age * 7) * fade((1 - age) * 2.2);
      rocks.put(x, -.1, z, size * fade(2 - 2 * age), size * .8 * fade(2 - 2 * age), size, blow.start);
      const count = blow.final ? 14 : 7;
      for (let i = 0; i < count; i++) {
        const a = i * 2 * Math.PI / count, r = blow.radius * (.55 + .35 * ((i * .618) % 1));
        rocks.put(x + Math.sin(a) * r, 0, z + Math.cos(a) * r, .38 * rise, (.7 + .6 * (i % 3)) * rise, .36 * rise, a);
        if (i % 2 === 0) dust.put(x + Math.sin(a) * (r + age * 1.6), .05, z + Math.cos(a) * (r + age * 1.6), rise, rise, rise, a);
      }
    }
    marks.flush();
    rocks.flush();
    dust.flush();
  };
}

function cycloneEffect(ground: Group): Draw {
  const { radius, pullRadius } = ultiSkill.wind;
  const shape = funnel();
  const layers = [1, .72].map(opacity => {
    const mesh = new Mesh(shape, new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false, opacity }));
    mesh.name = 'ulti-cyclone';
    ground.add(mesh);
    return mesh;
  });
  const rim = flat(ground, new RingGeometry(.97, 1, 64), tones.wind, .8, .07);
  const blades = swarm(ground, 'ulti-wind-blades', new OctahedronGeometry(), ink(0xffffff, .85), 64);
  return (cast, tick, time, still) => {
    const life = fade((tick - cast.start) / 16) * fade((cast.end - tick) / 20);
    const { x, z } = cast.center;
    for (const [i, mesh] of layers.entries()) {
      mesh.position.set(x, .04, z);
      mesh.rotation.y = still ? i : tick * (i ? .34 : .21) + i * 2;
      const width = (i ? 1.25 : 1.9) * life + .01;
      mesh.scale.set(width, (i ? 1.75 : 1.45) * life + .01, width);
    }
    rim.position.x = x;
    rim.position.z = z;
    rim.scale.setScalar(Math.max(.01, radius * life));
    for (let i = 0; i < 64; i++) {
      // Streaks fall inwards from the edge of the pull to show which enemies it holds.
      const t = still ? (i * .618) % 1 : (i * .618 + time * .8) % 1;
      const r = pullRadius + (1 - pullRadius) * t, a = i * 2.4 + t * 3.4;
      blades.put(x + Math.sin(a) * r, .15 + t * (i % 5) * .5, z + Math.cos(a) * r,
        .045, .03, .75 * Math.sin(Math.PI * t) * life, a + Math.PI / 2, 0, i % 3 ? 0xa4fff0 : 0xffffff);
    }
    blades.flush();
  };
}

function sunEffect(ground: Group): Draw {
  const { radius, fall, gap } = ultiSkill.fire;
  const marks = targets(ground, 0xff8a2a, 1);
  const sun = new Mesh(new SphereGeometry(1, 32, 20), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, power: { value: 1 } },
    vertexShader: `
      varying vec3 at; varying float facing;
      void main() {
        at = position;
        vec4 view = modelViewMatrix * vec4(position,1.);
        facing = abs(dot(normalize(normalMatrix * normal), normalize(view.xyz)));
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      varying vec3 at; varying float facing;
      uniform float time, power;
      void main() {
        float boil = sin(at.x*9.+time*4.) * sin(at.y*11.-time*3.) * sin(at.z*8.+time*5.);
        vec3 tint = mix(vec3(1.,.24,.02), vec3(1.,.9,.48), smoothstep(.1,.85,facing+boil*.3));
        gl_FragColor = vec4(tint, power * smoothstep(0.,.3,facing));
      }`,
  }));
  sun.name = 'ulti-sun';
  ground.add(sun);
  const lava = flat(ground, new CircleGeometry(1, 56), 0xc22a08, .42, .064);
  const wave = flat(ground, new RingGeometry(.8, 1, 64), 0xffd27a, .9, .09);
  const flames = swarm(ground, 'ulti-flames', new ConeGeometry(1, 1, 5).translate(0, .5, 0), ink(0xffffff, .88), 110);
  return (cast, tick, time, still) => {
    const age = tick - cast.start, burn = age - fall;
    const { x, z } = cast.center;
    const t = fade(age / fall);
    const size = 1.1 + 1.5 * t;
    sun.visible = burn < 16;
    sun.position.set(x, (still ? 4 : 15) * (1 - t ** 2.2) + 1.2, z);
    sun.scale.setScalar(burn < 0 ? size : size * (1 + burn * .09));
    sun.material.uniforms.time.value = still ? 0 : time;
    sun.material.uniforms.power.value = burn < 0 ? 1 : fade(1 - burn / 16);
    if (burn < 0) marks.put(cast.center, radius, t);
    marks.flush();
    const life = burn < 0 ? 0 : fade((cast.end - tick) / 24);
    lava.visible = life > 0;
    lava.position.x = wave.position.x = x;
    lava.position.z = wave.position.z = z;
    lava.scale.setScalar(Math.max(.01, radius * life));
    lava.material.opacity = .34 + (still ? 0 : .12 * (1 - (burn % gap) / gap));
    wave.visible = burn >= 0 && burn < 22;
    wave.scale.setScalar(Math.max(.01, radius * 1.25 * Math.sqrt(fade(burn / 22))));
    wave.material.opacity = .9 * fade(1 - burn / 22);
    for (let i = 0; i < 110 && life > 0; i++) {
      const r = radius * .96 * Math.sqrt((i + .5) / 110), a = i * 2.4;
      const flicker = still ? .6 : .55 + .45 * Math.sin(time * 9 + i * 2.3);
      flames.put(x + Math.sin(a) * r, .04, z + Math.cos(a) * r, .16 * life, (.35 + .9 * ((i * .618) % 1)) * flicker * life, .16 * life,
        a, .2 * Math.sin(time * 5 + i), i % 5 === 0 ? 0xffe487 : i % 2 ? 0xff8a24 : 0xe8420d);
    }
    flames.flush();
  };
}

const effects: Record<UltiForm, (ground: Group) => Draw> = {
  storm: stormEffect, grass: groveEffect, earth: rockEffect, wind: cycloneEffect, fire: sunEffect,
};

export function createUltiView(form: UltiForm) {
  const root = new Group();
  const ground = new Group();
  root.name = 'Ulti';
  root.add(ground);
  const seal = frostSeal(false, styles[form]);
  seal.name = 'Ulti seal';
  const effect = new Group();
  ground.add(seal, effect);
  const draw = effects[form](effect);
  const up = new Vector3(0, 1, 0);
  return {
    root,
    update(player: PlayerEntity, state: GameState, still: boolean) {
      const progress = ultiProgress(player, state.tick);
      const cast = player.ulti?.cast;
      seal.visible = progress > 0;
      effect.visible = !!cast;
      if (!cast && !seal.visible) return;
      // The entity turns and moves with Keneji. Undo that so blows stay where they land.
      ground.rotation.y = -player.facing;
      ground.position.set(-player.position.x, 0, -player.position.z).applyAxisAngle(up, -player.facing);
      if (seal.visible) {
        seal.position.set(player.position.x, .085, player.position.z);
        seal.rotation.z = still ? 0 : progress * 1.2;
        seal.scale.setScalar(1.55 + .73 * progress);
        seal.material.uniforms.charge.value = progress;
      }
      if (cast) draw(cast, state.tick, state.timeSeconds, still);
    },
    dispose() {
      const resources = new Set<BufferGeometry | Material>();
      root.traverse(child => {
        if (child instanceof InstancedMesh) child.dispose();
        if (child instanceof Mesh) {
          resources.add(child.geometry);
          resources.add(child.material);
        }
      });
      resources.forEach(resource => resource.dispose());
    },
  };
}

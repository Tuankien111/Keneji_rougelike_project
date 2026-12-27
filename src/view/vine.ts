import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { getCombatHealth } from '../game/combat';
import type { GameState } from '../game/contracts';
import { natureSkill } from '../modules/fighter';
import type { Fighter } from '../modules/fighter';

const tau = Math.PI * 2;
const forward = new Vector3(1, 0, 0);

// A ridged cross section with a dark edge and a bright midrib, readable from above.
// The tether stretches along local X. The bind grows around local Y.
function weave(bind: boolean) {
  const xyz: number[] = [], rgb: number[] = [], indices: number[] = [];
  const palette = [0x143817, 0x23922d, 0x92df28, 0xf5ff9a, 0xc6ff43, 0x50c020, 0x11652b, 0x062d23].map(c => new Color(c));
  const steps = 64;
  const sides = palette.length;
  const strands = bind ? 2 : 1;
  function vertex(x: number, y: number, z: number, color: Color) {
    xyz.push(x,y,z);
    rgb.push(color.r,color.g,color.b);
  }
  for (let strand = 0; strand < strands; strand++) {
    let previous = 0;
    for (let i = 0; i <= steps; i++) {
      const ring = xyz.length / 3;
      const t = i / steps;
      const twist = bind ? .94 : 1.76;
      const a = tau * (strand / strands + t * twist);
      const taper = bind ? 1 - t ** 4 : Math.min(1, t * 9, (1 - t) * 9);
      const radius = bind ? 1 - .46 * t ** 3 : .17 * taper;
      const width = bind ? .18 * taper : .139;
      const y = bind ? t * (strand === 1 ? 2.12 : 2.56) : 0;
      for (let j = 0; j < sides; j++) {
        const b = j * tau / sides;
        const r = radius + width * Math.sin(b);
        const color = palette[bind ? (j + strand) % sides : [1, 2, 4, 3, 4, 2, 1, 0][j]];
        if (bind) {
          vertex(Math.cos(a) * r, y + 0.17 * Math.cos(b) * taper, Math.sin(a) * r, color);
        } else {
          vertex(t, Math.cos(a) * radius + Math.sin(b) * width,
            Math.sin(a) * radius + Math.cos(b) * width, color);
        }
        if (!i) continue;
        const k = xyz.length / 3 - 1;
        const next = j === sides - 1 ? k + 1 - sides : k + 1;
        indices.push(previous+j, k, next, previous+j, next, previous+(j+1)%sides);
      }
      previous = ring;

      // Leaves are appended after each ring, so remember its location for the next section.
      if (i % (bind ? 16 : 9) === 6 && t < .89) {
        const base = xyz.length / 3;
        function leaf(u: number, r: number, offset: number, tone: number) {
          const x = Math.cos(a) * r - Math.sin(a) * offset;
          const z = Math.sin(a) * r + Math.cos(a) * offset;
          if (bind) vertex(x, y + u, z, palette[tone]);
          else vertex(t + u * .12, x, z, palette[tone]);
        }
        leaf(0, radius, 0, 1);
        leaf(.14, radius + .16, .11, 2);
        leaf(.46, radius + .38, 0, 3);
        leaf(.14, radius + .16, -.11, 5);
        leaf(.16, radius + .24, 0, 4);
        for (let j = 0; j < 4; j++) indices.push(base+j,base+4,base+(j+1)%4);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function vineEffects(root: Group, grip: Group) {
  const ink = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const coils = weave(true);
  const tether = new Mesh(weave(false), ink);
  tether.name = 'Sylvaris tether';
  root.add(tether);
  const binds: Mesh[] = [];
  const direction = new Vector3();
  return {
    update(f: Fighter, state: GameState) {
      const vine = f.vine;
      tether.visible = !!vine;
      if (vine) {
        const { target, tip, start } = vine;
        const age = state.tick - start;
        const end = target?.position ?? tip;
        // Use the actual posed wrist, including the turn towards the original aim.
        root.worldToLocal(grip.getWorldPosition(tether.position));
        direction.set(end.x, .82, end.z).sub(tether.position);
        const reach = Math.min(1, (age + 1) / 5, (natureSkill.vineVisualTicks - age) / 8);
        const width = Math.min(1, direction.length() * .65 + .25, reach * 2);
        tether.scale.set(direction.length() * reach, width, width);
        tether.quaternion.setFromUnitVectors(forward, direction.normalize());
        tether.rotateX(age * .12);
      }

      let used = 0;
      for (const enemy of state.entities.values()) {
        const left = (enemy.rootedUntil ?? 0) - state.timeSeconds;
        if (left <= 0 || !getCombatHealth(enemy)?.hp) continue;
        if (used === binds.length) {
          const bind = new Mesh(coils, ink);
          bind.name = 'Sylvaris bind';
          binds.push(bind);
          root.add(bind);
        }
        const bind = binds[used++];
        const age = natureSkill.vineStun - left;
        const growth = Math.min(1, (age + .02) * 7, left * 7);
        const radius = (enemy.radius + .32) * (.78 + .22 * growth);
        bind.visible = true;
        bind.position.set(enemy.position.x, .06, enemy.position.z);
        bind.scale.set(radius, growth * (.83 + enemy.radius * .33), radius);
        bind.rotation.y = age * 1.45 + growth * .97;
      }
      for (let i = used; i < binds.length; i++) binds[i].visible = false;
    },
    dispose() {
      tether.geometry.dispose();
      coils.dispose();
      ink.dispose();
    },
  };
}

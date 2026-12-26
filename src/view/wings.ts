import { DoubleSide, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three';
import type { Wing } from '../modules/wind';
import type { PlayerEntity } from '../modules/player';

function vane(points: number[]) {
  const path = new Shape();
  path.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) path.lineTo(points[i], points[i + 1]);
  return new ShapeGeometry(path);
}

// Eight individual vanes move between Keneji's back and the arena.
export function createWings() {
  const root = new Group();
  const parts = [
    vane([0, 0, -0.16, 0.33, -0.12, 0.69, -0.07, 0.64, 0.025, 1.13, 0.12, 0.48, 0.065, 0.53, 0.13, 0.31]),
    vane([0, 0, -0.1, 0.42, 0.025, 1.13, 0.02, 0.45]),
    vane([-0.015, 0, 0.025, 1.13, 0.025, 0.35]),
  ];
  const inks = [0x138e80, 0x71ffcb, 0xf1ffff].map(color => new MeshBasicMaterial({ color, side: DoubleSide }));
  const blades = Array.from({ length: 8 }, () => {
    const blade = new Group();
    for (const [i, part] of parts.entries()) {
      const mesh = new Mesh(part, inks[i]);
      mesh.position.z = 0.007 * i;
      blade.add(mesh);
    }
    root.add(blade);
    return blade;
  });
  return {
    root,
    update(time: number, wing?: Wing, player?: PlayerEntity) {
      const lift = Math.sin(time * 3.8);
      for (const [i, blade] of blades.entries()) {
        const f = wing?.feathers[i];
        if (f && player) {
          const dx = f.position.x - player.position.x;
          const dz = f.position.z - player.position.z;
          const cos = Math.cos(player.facing), sin = Math.sin(player.facing);
          blade.position.set(dx * cos - dz * sin, f.phase === 'waiting' ? 0.38 : 0.84, dx * sin + dz * cos);
          blade.rotation.set(Math.PI / 2, f.angle - player.facing, 0, 'YXZ');
          blade.scale.set(0.96, f.phase === 'waiting' ? 0.52 : 0.9, 1);
        } else {
          const side = i % 2 ? -1 : 1;
          const n = Math.floor(i / 2);
          blade.position.set(side * (0.2 + n * 0.04), 1.42 - n * 0.09, -0.23);
          blade.rotation.set(-0.36 - lift * 0.14, side * (0.53 + lift * 0.1),
            -side * (0.69 + n * 0.43 - (wing?.pressed != null ? 0.23 : 0)), 'YXZ');
          blade.scale.set(side, 1.55 - n * 0.2, 1);
        }
      }
    },
    dispose() {
      for (const item of [...parts, ...inks]) item.dispose();
    },
  };
}

import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial } from 'three';
import type { PlayerEntity } from '../modules/player';
import type { Wing } from '../modules/wind';

// A shared funnel of tapered ribbons. Shorter streaks break up the silhouette at the rim.
function funnel() {
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const bands = [[-1, 0x00bdab, 0], [-0.3, 0x13eeaf, 0.48], [0.05, 0xacfff0, 0.96],
    [0.13, 0xf0fffb, 1], [0.26, 0x6effce, 0]] as const;
  for (let i = 0; i < 16; i++) {
    const long = i < 3;
    const steps = long ? 100 : 18;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const h = long ? t : (i * 0.618 % 0.9) + t * 0.14;
      const angle = i * 2.094 + (long ? h * 12 : t * 1.8 + i);
      const radius = 0.16 + 1.17 * h ** 1.5 + (long ? 0 : 0.16);
      const width = Math.sin(t * Math.PI) ** 0.55 * (long ? 0.26 + h * 0.64 : 0.11);
      for (const [n, [k, tint, alpha]] of bands.entries()) {
        const r = radius + k * width * 0.32;
        positions.push(Math.sin(angle) * r + 0.16 * Math.sin(h * 5), 3 * h + k * width, Math.cos(angle) * r);
        const color = new Color(tint);
        colors.push(color.r, color.g, color.b, alpha);
        if (!j || !n) continue;
        const b = positions.length / 3 - 1, a = b - bands.length;
        indices.push(a - 1, a, b, b, b - 1, a - 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  return geometry;
}

export function createTornadoes(root: Group, material: MeshBasicMaterial) {
  const geometry = funnel();
  const pool: Mesh[] = [];
  return {
    update(wing: Wing | undefined, player: PlayerEntity | undefined, tick: number) {
      const storms = wing?.tornadoes ?? [];
      for (let i = pool.length; i < storms.length; i++) {
        const mesh = new Mesh(geometry, material);
        mesh.name = 'Aero tornado';
        root.add(mesh);
        pool.push(mesh);
      }
      for (const [i, mesh] of pool.entries()) {
        const storm = storms[i];
        mesh.visible = !!storm && !!player;
        if (!mesh.visible || !player) continue;
        const dx = storm.position.x - player.position.x, dz = storm.position.z - player.position.z;
        const cos = Math.cos(player.facing), sin = Math.sin(player.facing);
        const age = tick - storm.start;
        mesh.position.set(dx * cos - dz * sin, 0.04, dx * sin + dz * cos);
        mesh.rotation.y = age * 0.32 - player.facing;
        mesh.scale.setScalar(Math.min(1, (age + 2) / 7, (storm.end - tick) / 9));
      }
    },
    dispose() { geometry.dispose(); },
  };
}

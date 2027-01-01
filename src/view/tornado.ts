import { strokeBuilder } from './element-stroke';
import { Group, Mesh, MeshBasicMaterial } from 'three';
import type { PlayerEntity } from '../modules/player';
import type { Wing } from '../modules/wind';

// A shared funnel of tapered ribbons. Shorter streaks break up the silhouette at the rim.
export function funnel() {
  const shape = strokeBuilder('wind');
  for (let i = 0; i < 3; i++) {
    shape.add(36, .94, (t, edge, step) => {
      const h = (i + t * 1.78) / 3.78;
      const a = i * 6.28 + t * 9.5;
      const cut = step === 21 || step === 26 ? .52 : 1;
      const width = cut * Math.sin(t*Math.PI)**.63 * (.24 + .52*h);
      const r = .12 + h*1.55 - (1-edge)*width*.52;
      return [Math.sin(a)*r + .44*h, 3.95*h + (edge-.5)*width, Math.cos(a)*r];
    });
    shape.add(13, .79, (t, edge) => {
      const a = t * 2.8 + 2.094*i;
      const r = .31 + .48*t + edge*.14*Math.sin(t*Math.PI);
      return [Math.sin(a)*r, .03+t*.18, Math.cos(a)*r];
    });
  }
  return shape.finish();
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
        mesh.rotation.y = age * 0.23 - player.facing;
        mesh.scale.setScalar(Math.min(1, (age + 2) / 7, (storm.end - tick) / 9));
      }
    },
    dispose() { geometry.dispose(); },
  };
}

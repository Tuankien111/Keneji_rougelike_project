import { CircleGeometry, ConeGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { GameEntity } from '../game/contracts';
import type { SpikeTrap } from '../modules/traps';

export function createTrapView(entity: Readonly<GameEntity>) {
  const trap = entity as SpikeTrap;
  const root = new Group();
  const pad = new Mesh(new CircleGeometry(trap.radius, 12),
    new MeshBasicMaterial({ color: 0x20222a, transparent: true, opacity: 0.84 }));
  const rim = new Mesh(new RingGeometry(trap.radius - 0.09, trap.radius, 12),
    new MeshBasicMaterial({ color: 0xa4775d }));
  const fill = new Mesh(new CircleGeometry(trap.radius, 40),
    new MeshBasicMaterial({ color: 0xff3021, transparent: true, opacity: 0.65, depthWrite: false }));
  for (const [i, mesh] of [pad, rim, fill].entries()) {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.035 + i * 0.009;
    root.add(mesh);
  }
  const spikes = new Group();
  const tooth = new ConeGeometry(0.2, 1, 4);
  const metal = new MeshBasicMaterial();
  for (let i = 0; i < 10; i++) {
    const spike = new Mesh(tooth, metal);
    const a = i * 2 * Math.PI / 9;
    spike.position.set(i ? Math.sin(a) * 0.95 : 0, 0.5, i ? Math.cos(a) * 0.95 : 0);
    spikes.add(spike);
  }
  root.add(spikes);
  return { root, update() {
    fill.visible = trap.warning > 0;
    fill.scale.setScalar(Math.min(1, trap.warning));
    rim.material.color.setHex(trap.active ? 0xffed81 : trap.warning ? 0xff432b : 0xa4775d);
    metal.color.setHex(trap.active ? 0xffbc68 : trap.warning ? 0xff7041 : 0x887c79);
    spikes.scale.y = trap.active ? 1.46 : 0.14;
  }, dispose() {
    for (const mesh of [pad, rim, fill]) { mesh.geometry.dispose(); mesh.material.dispose(); }
    tooth.dispose();
    metal.dispose();
  } };
}

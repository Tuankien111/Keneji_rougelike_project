import { BoxGeometry, CylinderGeometry, CircleGeometry, ConeGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { GameEntity } from '../game/contracts';
import type { SpikeTrap } from '../modules/traps';

function railView(trap: SpikeTrap) {
  const root = new Group();
  const bar = new BoxGeometry();
  const lamp = new MeshBasicMaterial();
  const live = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  const strip = new Mesh(bar, live);
  strip.scale.set(trap.radius * 2, .02, 20);
  strip.position.y = .046;
  root.add(strip);
  const ends = new CircleGeometry(trap.radius, 24);
  for (const side of [-1, 1]) {
    const cap = new Mesh(ends, live);
    cap.rotation.x = -Math.PI / 2;
    cap.position.set(0, .05, side * 10);
    root.add(cap);
  }
  const lights = Array.from({ length: 20 }, (_, i) => {
    const mesh = new Mesh(bar, lamp);
    mesh.position.set(0, .08, i - 9.5);
    root.add(mesh);
    return mesh;
  });
  return { root, update() {
    root.visible = trap.warning > 0;
    live.color.setHex(trap.active ? 0x61edff : 0xff421e);
    live.opacity = trap.active ? .78 : .22 + .35 * trap.warning;
    lamp.color.setHex(trap.active ? 0xeaffff : 0xffbc54);
    lights.forEach((mesh, i) => {
      mesh.visible = i < trap.warning * lights.length;
      mesh.scale.set(trap.active ? .1 : 1.55, trap.active ? .32 : .06, trap.active ? 1.3 : .13);
      mesh.rotation.y = trap.active ? (i % 2 ? .56 : -.56) : 0;
    });
  }, dispose() {
    bar.dispose(); lamp.dispose(); live.dispose(); ends.dispose();
  } };
}

export function createTrapView(entity: Readonly<GameEntity>) {
  const trap = entity as SpikeTrap;
  if (trap.style === 'rail') return railView(trap);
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
  const mine = trap.style === 'mine';
  const tooth = mine ? new CylinderGeometry(.32, .53, 1, 8) : new ConeGeometry(0.2, 1, 4);
  const metal = new MeshBasicMaterial();
  for (let i = 0; i < (mine ? 1 : 10); i++) {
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
    spikes.scale.y = trap.active ? 1.46 : mine ? .38 : 0.14;
  }, dispose() {
    for (const mesh of [pad, rim, fill]) { mesh.geometry.dispose(); mesh.material.dispose(); }
    tooth.dispose();
    metal.dispose();
  } };
}

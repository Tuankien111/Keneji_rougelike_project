import { Color, DoubleSide, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';
import type { BufferGeometry, Group } from 'three';

export const ink = (color: number, opacity = 1) => new MeshBasicMaterial({
  color, opacity, transparent: true, side: DoubleSide, depthWrite: false,
});

// Pooled debris: one draw call per shape, with a colour for each piece.
export function swarm(parent: Group, name: string, shape: BufferGeometry, material: MeshBasicMaterial, capacity: number) {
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

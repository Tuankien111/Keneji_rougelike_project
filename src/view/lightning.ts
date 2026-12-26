import { AdditiveBlending, CylinderGeometry, Group, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';

// Draw a branching bolt with a narrow white core and a wider, translucent corona.
export function lightning(parent: Group) {
  const root = new Group();
  const shape = new CylinderGeometry(0.8, 1, 1, 5);
  const core = new MeshBasicMaterial({ color: 0xe7ffff });
  const glow = new MeshBasicMaterial({ color: 0x00beff, transparent: true, opacity: 0.52,
    blending: AdditiveBlending, depthWrite: false });
  const strokes = [core, glow].map(ink => {
    const mesh = new InstancedMesh(shape, ink, 80);
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });
  parent.add(root);
  const up = new Vector3(0,1,0);
  const axis = new Vector3(), start = new Vector3(), end = new Vector3(), point = new Vector3();
  const cursor = new Object3D();
  let count = 0;
  function link(a: Vector3, b: Vector3, width: number) {
    const length = axis.subVectors(b,a).length();
    if (length < 0.001) return;
    cursor.position.lerpVectors(a,b,0.5);
    cursor.quaternion.setFromUnitVectors(up,axis.normalize());
    for (const mesh of strokes) {
      const radius = mesh.material === core ? width : width * 3.4;
      cursor.scale.set(radius,length + width,radius);
      cursor.updateMatrix();
      mesh.setMatrixAt(count,cursor.matrix);
    }
    count++;
  }
  function flash(seconds: number, height: number, radius: number, power = 1) {
    root.visible = power > 0;
    if (!root.visible) return;
    count = 0;
    const frame = Math.floor(seconds * 18);
    const width = Math.max(0.012, Math.min(0.048, radius * 0.032)) * Math.sqrt(power);
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.4 + frame * 0.43;
      const dx = Math.sin(angle), dz = Math.cos(angle);
      start.set(0,0,0);
      const fork = i < 2 && height > 0;
      for (let j = 1; j <= 8; j++) {
        const t = j / 8;
        const noise = Math.sin(frame * 7.6 + j * 23.4 + i * 16.3);
        const offset = noise * radius * 0.16;
        const reach = radius * (fork ? t * (i ? -0.37 : 0.22) : t);
        end.set(dx * reach - dz * offset, fork ? t * height * (i ? 0.71 : 1) :
          radius * (0.15 + noise * 0.14 + (i % 2 ? 0 : t * 0.26)), dz * reach + dx * offset);
        link(start,end,width * (fork ? 1.18 : 0.74) * (1.15 - t * 0.58));
        if (j === 3 || j === 6) {
          point.copy(end);
          point.x += radius * (0.13 * dx + 0.28 * dz);
          point.y += (fork ? -0.23 : 0.21) * radius;
          point.z += radius * (0.13 * dz - 0.28 * dx);
          link(end,point,width * 0.51);
        }
        start.copy(end);
      }
    }
    for (const mesh of strokes) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
    glow.opacity = 0.58 * power;
  }
  root.visible = false;
  return { root, flash, dispose() {
    for (const mesh of strokes) mesh.dispose();
    shape.dispose();
    core.dispose();
    glow.dispose();
  } };
}

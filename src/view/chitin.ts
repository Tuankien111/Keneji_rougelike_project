import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, Vector3,
} from 'three';
import type { Material, Object3D } from 'three';

export type Point = [number, number, number];
export const sides = [-1, 1];

export function pivot(parent: Object3D, name: string, x = 0, y = 0, z = 0) {
  const node = new Group();
  node.name = name;
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

// Bake all shells, ridges and joints that move together into one vertex-coloured mesh.
export function facets() {
  const vertices: number[] = [], colors: number[] = [];
  const color = new Color();
  function triangle(a: Point, b: Point, c: Point, tint: number, value = 1) {
    vertices.push(...a, ...b, ...c);
    color.setHex(tint).multiplyScalar(value);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }

  function bridge(a: Point[], b: Point[], tint: number) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      triangle(a[i], a[j], b[i], tint);
      triangle(b[i], a[j], b[j], tint, .9);
    }
  }

  function oval(tint: number, x: number, y: number, z: number, w: number, h: number, d: number, n = 8) {
    let prev: Point[] = [];
    for (let row = 0; row <= 5; row++) {
      const angle = Math.PI * (row / 5 - .5);
      const r = Math.cos(angle);
      const ring: Point[] = Array.from({ length: n }, (_, i) => {
        const a = 2 * Math.PI * (i + .5) / n;
        return [x + w * r * Math.sin(a), y + h * Math.sin(angle), z + d * r * Math.cos(a)];
      });
      if (prev.length) bridge(prev, ring, tint);
      prev = ring;
    }
  }

  function rod(tint: number, a: Point, b: Point, base: number, tip = 0, count = 5) {
    const dir = new Vector3(...b).sub(new Vector3(...a)).normalize();
    const u = new Vector3(0, 1, 0);
    if (Math.abs(dir.y) > .95) u.set(1, 0, 0);
    u.cross(dir).normalize();
    const v = new Vector3().crossVectors(dir, u);
    function ring(center: Point, radius: number) {
      return Array.from({ length: count }, (_, i): Point => {
        const angle = i * 2 * Math.PI / count;
        const p = radius * Math.cos(angle), q = radius * Math.sin(angle);
        return [center[0] + p * u.x + q * v.x, center[1] + p * u.y + q * v.y, center[2] + p * u.z + q * v.z];
      });
    }
    const start = ring(a, base), end = ring(b, tip);
    bridge(start, end, tint);
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (base) triangle(a, start[j], start[i], tint);
      if (tip) triangle(b, end[i], end[j], tint);
    }
  }

  // Fold a polygon around its raised central ridge. Both sides of a wing are visible.
  function plate(tint: number, ridge: Point, rim: Point[]) {
    rim.forEach((point, i) => triangle(ridge, point, rim[(i + 1) % rim.length], tint, [1.3, .9, .66, 1][i % 4]));
  }

  function mount(parent: Object3D, material: Material, shadow = true) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    material.side = DoubleSide;
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = shadow;
    parent.add(mesh);
    return mesh;
  }
  return { triangle, plate, oval, rod, mount };
}

export function disposeMeshes(root: Object3D) {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>();
  root.traverse(node => {
    if (node instanceof Mesh) {
      geometries.add(node.geometry);
      materials.add(node.material);
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}

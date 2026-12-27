import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import type { ObstacleEntity } from '../game/obstacles';
import type { EntityView } from './entities';

export function createObstacleView(obstacle: Readonly<ObstacleEntity>): EntityView {
  const root = new Group();
  const materials = obstacle.breakable
    ? [new MeshStandardMaterial({ color: 0x8d5031, roughness: 0.9 }),
      new MeshStandardMaterial({ color: 0xf8ac46, roughness: 0.8 }),
      new MeshStandardMaterial({ color: 0x403730, metalness: 0.35, roughness: 0.65 })]
    : [new MeshStandardMaterial({ color: 0x7a8a90, roughness: 0.96 }),
      new MeshStandardMaterial({ color: 0xb5c2be, roughness: 0.83 }),
      new MeshStandardMaterial({ color: 0x424d53, metalness: 0.22, roughness: 0.75 })];

  function box(width: number, height: number, depth: number, x: number, y: number, z: number, index: number) {
    const mesh = new Mesh(new BoxGeometry(width, height, depth), materials[index]);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  const half = obstacle.halfExtents;
  if (!half) {
    const post = new Mesh(new CylinderGeometry(obstacle.radius, obstacle.radius, 1.2, 14), materials[0]);
    post.position.y = 0.6;
    post.castShadow = post.receiveShadow = true;
    root.add(post);
  } else if (obstacle.surface === 'cargo') {
    // Low amber freight crates with corner locks and recessed resin tanks.
    materials[0].color.setHex(0x64482c);
    materials[1].color.setHex(0xe7a44c);
    materials[2].color.setHex(0x263637);
    const w = half.x * 2, d = half.z * 2;
    box(w, 1.28, d, 0, .64, 0, 0);
    box(w, .14, d, 0, 1.32, 0, 2);
    for (const sign of [-1, 1]) {
      box(.19, 1.5, d + .04, sign * (half.x - .31), .75, 0, 2);
      box(.09, .07, d, sign * (half.x - .31), 1.53, 0, 1);
      box(w, .16, .16, 0, 1.45, sign * (half.z - .1), 1);
    }
    for (let i = -1; i <= 1; i++) box(.55, .1, 1.7, i * .73, 1.42, 0, 1);
  } else if (obstacle.surface === 'shutter') {
    const width = 2 * half.x;
    box(width, 1.04, half.z * 2, 0, .52, 0, 0);
    box(width, .12, half.z * 2, 0, 1.1, 0, 1);
    for (const side of [-1,1]) {
      box(.16, 1.23, half.z * 2, side * (half.x - .12), .615, 0, 2);
      for (let i = -1; i <= 1; i++) {
        box(.22, .93, .045, i * .77, .54, side * half.z, 1).rotation.z = -.5;
      }
    }
  } else if (obstacle.breakable) {
    const width = half.x * 2;
    const depth = half.z * 2;
    for (const x of [-half.x + 0.12, 0, half.x - 0.12]) {
      box(0.24, 0.13, depth, x, 0.065, 0, 2);
      box(0.17, 1.05, depth * 0.68, x, 0.55, 0, 0);
    }
    box(width, 0.18, depth * 0.5, 0, 0.37, 0.05, 0);
    box(width, 0.2, depth * 0.5, 0, 0.83, -0.04, 1);
    for (const x of [-half.x * 0.55, half.x * 0.55]) {
      box(0.12, 0.83, depth * 0.2, x, 0.56, 0.08, 0).rotation.z = -0.66;
    }
  } else {
    const width = half.x * 2;
    const depth = half.z * 2;
    box(width, 0.24, depth, 0, 0.12, 0, 2);
    box(width * 0.98, 1.26, depth * 0.91, 0, 0.87, 0, 0);
    box(width, 0.18, depth, 0, 1.54, 0, 1);
    for (const part of [-0.38, 0, 0.38]) {
      box(width * 0.055, 1.26, depth, width * part, 0.86, 0, 2);
    }
  }

  return {
    root,
    dispose() {
      root.traverse((object) => { if (object instanceof Mesh) object.geometry.dispose(); });
      for (const material of materials) material.dispose();
    },
  };
}

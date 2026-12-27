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
  } else if (obstacle.surface === 'car' || obstacle.surface === 'train') {
    const train = obstacle.surface === 'train';
    const w = half.x * 2, d = half.z * 2;
    materials[0].color.setHex(train ? 0x347885 : 0xad4b2b);
    materials[1].color.setHex(train ? 0xbdb490 : 0xe1aa59);
    materials[2].color.setHex(0x172835);
    box(w, .48, d, 0, .53, 0, 0);
    box(w, .11, d + .03, 0, .8, 0, 1);
    const cabin = train ? w - .4 : w * .62;
    box(cabin, .59, d - .16, -.13, 1.11, 0, 2);
    box(cabin - .16, .13, d - .13, -.13, 1.46, 0, train ? 1 : 0).rotation.z = .024;
    for (const s of [-1, 1]) {
      box(.18, .2, d, s * (half.x - .1), .35, 0, 2);
      box(.09, .12, .36, half.x, .66, s * .69, 1);
      for (const end of [-1, 1]) box(.71, .57, .28, end * w * .31, .32, s * (half.z - .1), 2);
      for (let i = -1; i <= 1; i++) box(.12, .61, .09, i * cabin * .41, 1.1, s * (half.z - .1), 0);
      if (train) {
        box(1, .12, 1.48, s * 1.78, 1.57, 0, 2);
        for (let j = 0; j < 4; j++) box(.77, .06, .08, s * 1.78, 1.65, j * .3 - .45, 0);
        box(.41, .22, d, s * 3, 1.52, 0, 0).rotation.z = s * .36;
      }
    }
  } else if (obstacle.surface === 'pit') {
    materials[0].color.setHex(0x101822);
    materials[1].color.setHex(0x414549);
    materials[2].color.setHex(0x716758);
    box(half.x * 2, .04, half.z * 2, 0, .025, 0, 0);
    for (const s of [-1, 1]) {
      for (let i = -4; i <= 4; i++) {
        const roll = Math.sin(47 * i + s);
        box(1.23, .19, .43, i * 1.1, .09, s * (half.z - .2), i % 3 ? 1 : 2).rotation.set(.3, roll * .23, roll * .18);
      }
      box(.35, .15, half.z * 2, s * 4.82, .075, 0, 1);
    }
  } else if (obstacle.surface === 'nest') {
    materials[0].color.setHex(0x24505b);
    materials[1].color.setHex(0xffbd4d);
    materials[1].emissive.setHex(0xaf5207);
    box(1.4, .28, 1.4, 0, .14, 0, 2);
    box(.65, 1.36, .65, 0, .87, 0, 0);
    box(.85, .85, .85, 0, 1.44, 0, 1).rotation.set(.68, .35, .76);
    for (const s of [-1, 1]) {
      box(.15, 1.5, 1.23, s * .5, 1, 0, 0).rotation.z = -s * .28;
      box(1.3, .12, 1.26, 0, .55, 0, 1).rotation.z = s * .31;
    }
  } else if (obstacle.surface === 'silk') {
    materials[1].emissive.setHex(0x537782);
    for (const s of [-1, 1]) {
      box(10, .056, .085, 0, .85 + .34 * s, 0, 1);
      for (let i = -2; i <= 2; i++) box(2.13, .045, .05, i * 2, .85, s * .03, 1).rotation.z = s * .32;
    }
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

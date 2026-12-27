import {
  BufferGeometry, CylinderGeometry, DodecahedronGeometry, DoubleSide, Float32BufferAttribute, Group,
  MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, Vector3,
} from 'three';
import type { Material, Mesh } from 'three';

type Point = [number, number, number];
type Part = (parent: Group, geometry: BufferGeometry, at: Point, ink: Material) => Mesh;
const up = new Vector3(0, 1, 0);

function stone(color: number) {
  return new MeshStandardMaterial({ color, roughness: 0.84, flatShading: true, side: DoubleSide });
}

function rod(part: Part, parent: Group, a: Point, b: Point, radius: number, ink: Material) {
  const start = new Vector3(...a);
  const axis = new Vector3(...b).sub(start);
  const center = start.addScaledVector(axis, 0.5);
  const mesh = part(parent, new CylinderGeometry(radius * 0.65, radius, axis.length(), 5), center.toArray(), ink);
  mesh.quaternion.setFromUnitVectors(up, axis.normalize());
}

// Folded along the midrib. The two halves catch different highlights during a swing.
export function leafGeometry() {
  const geometry = new BufferGeometry();
  const vertices: number[] = [];
  const profile = [[0, 0, 0], [0.19, 0.66, -0.08], [0.41, 1, -0.11], [0.67, 0.78, 0.04], [1, 0, 0.42]];
  for (let i = 1; i < profile.length; i++) {
    for (const sign of [-1, 1]) {
      const [a, w, x] = profile[i - 1], [b, v, y] = profile[i];
      const spine = [x, a, w * 0.32], tip = [y, b, v * 0.32];
      const left = [x + sign * w, a, 0], right = [y + sign * v, b, 0];
      vertices.push(...spine, ...left, ...tip, ...left, ...right, ...tip);
    }
  }
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function sylvaris(part: Part) {
  const sword = new Group(), leaves = new Group();
  const bark = stone(0x582e1c), gilding = stone(0xffc65b);
  const ivy = stone(0x137446), lime = stone(0x83d92a);
  const edge = new MeshBasicMaterial({ color: 0xe8ff8c, side: DoubleSide });
  const jade = stone(0x24be60);
  jade.emissive.setHex(0x0c5222);
  const blade = new Group();
  blade.position.y = 0.24;
  sword.add(blade);
  const shape = leafGeometry();
  part(blade, shape, [0, 0, 0], edge).scale.set(0.143, 1.24, 0.134);
  for (const side of [-1, 1]) {
    part(blade, shape, [0, 0.01, side * 0.009], jade).scale.set(0.127, 1.18, side * 0.16);
    rod(part, blade, [0, 0, side * 0.04], [-0.01, 0.58, side * 0.056], 0.016, edge);
    rod(part, blade, [-0.01, 0.58, side * 0.056], [0.045, 1.08, side * 0.023], 0.011, edge);
    for (let i = 0; i < 3; i++) {
      for (const sign of [-1, 1]) {
        const h = 0.23 + 0.17 * i;
        const tip = sign * (i === 2 ? 0.086 : 0.105);
        rod(part, blade, [-0.01, h, side * 0.063], [tip, h + 0.15, side * 0.022], 0.009, edge);
      }
    }
    const guard = part(sword, shape, [0, 0.12, 0], gilding);
    guard.scale.set(0.076, 0.36, 0.15);
    guard.rotation.z = -side * 0.82;
    const bud = part(sword, shape, [0, 0.16, side * 0.034], ivy);
    bud.scale.set(0.054, 0.26, 0.08);
    bud.rotation.z = -side * 0.44;
  }
  rod(part, sword, [0, -0.24, 0], [0, 0.23, 0], 0.048, bark);
  for (const y of [-0.22, 0.21]) {
    part(sword, new OctahedronGeometry(0.104), [0, y, 0], gilding).scale.y = 1.45;
    part(sword, new OctahedronGeometry(0.06), [0, y, 0.076], edge).scale.y = 1.5;
  }
  const cape = new Group();
  leaves.add(cape);
  cape.position.set(0, 0.68, -0.13);
  for (let i = -3; i <= 3; i++) {
    const frond = part(cape, shape, [i * 0.088, 0, -0.05], i % 2 ? ivy : jade);
    frond.scale.set(0.167, 1.02 - Math.abs(i) * 0.13, 0.24);
    frond.rotation.set(0.41, 0, Math.PI + i * 0.13);
  }
  const shoulder = part(leaves, new DodecahedronGeometry(0.225), [-0.345, 0.59, 0], bark);
  shoulder.scale.y = 0.72;
  for (let i = 0; i < 5; i++) {
    const leaf = part(leaves, shape, [-0.27, 0.61, 0.15 - 0.063 * i], i % 2 ? lime : ivy);
    leaf.scale.set(0.093, 0.38 + i * 0.025, 0.15);
    leaf.rotation.set(-0.18 * i, 0, 1.84 - 0.3 * i);
  }
  return { sword, leaves, cape, jade };
}

export function titanheart(part: Part, legs: Group[], head: Group) {
  const body = new Group();
  const basalt = stone(0x433239), shale = stone(0x906044), copper = stone(0xc98247);
  const cracks = new MeshBasicMaterial({ color: 0xff861d });
  const core = new MeshBasicMaterial({ color: 0xffec84 });
  const rock = new DodecahedronGeometry(1);
  function block(group: Group, pos: Point, size: Point, ink: Material, twist = 0) {
    const mesh = part(group, rock, pos, ink);
    mesh.scale.set(...size);
    mesh.rotation.set(0.18, 0.36 + twist, twist);
    return mesh;
  }
  block(body, [0, 0.42, 0], [0.46, 0.36, 0.26], basalt);
  block(body, [0, 0.49, 0.228], [0.18, 0.204, 0.074], cracks);
  part(body, new OctahedronGeometry(0.12), [0, 0.5, 0.296], core).scale.y = 1.26;
  const crown = new Group();
  head.add(crown);
  block(crown, [0, 0.136, -0.026], [0.197, 0.14, 0.194], shale);
  const boots: Group[] = [];
  const fists = [-1, 1].map((s, i) => {
    const fist = new Group();
    const boot = new Group();
    legs[i].add(boot);
    boots.push(boot);
    block(boot, [0, -0.19, 0], [0.16, 0.207, 0.15], basalt);
    block(boot, [0, -0.455, 0.025], [0.15, 0.21, 0.16], shale);
    block(boot, [0, -0.61, 0.07], [0.154, 0.11, 0.204], basalt);
    block(crown, [s * 0.133, -0.045, 0.055], [0.064, 0.094, 0.083], basalt);
    block(body, [s * 0.43, 0.575, 0], [0.286, 0.24, 0.295], shale, s * 0.3);
    block(body, [s * 0.48, 0.663, 0], [0.25, 0.174, 0.249], copper, s * 0.48);
    block(body, [s * 0.263, 0.49, 0.127], [0.205, 0.165, 0.159], shale, s * 0.22);
    for (let j = 0; j < 3; j++) {
      const y = 0.13 + j * 0.1;
      block(body, [s * (0.13 + 0.026 * j), y, 0.11], [0.138, 0.092, 0.098], j % 2 ? shale : basalt, s * 0.29);
    }
    rod(part, body, [s * 0.12, 0.47, 0.285], [s * 0.27, 0.54, 0.282], 0.023, cracks);
    rod(part, body, [s * 0.27, 0.54, 0.282], [s * 0.37, 0.51, 0.254], 0.015, cracks);
    rod(part, body, [s * 0.46, 0.68, 0.238], [s * 0.51, 0.61, 0.254], 0.014, cracks);
    rod(part, body, [s * 0.51, 0.61, 0.254], [s * 0.61, 0.65, 0.195], 0.019, cracks);
    rod(part, boot, [0, -0.39, 0.167], [s * 0.053, -0.47, 0.173], 0.012, cracks);
    rod(part, boot, [s * 0.053, -0.47, 0.173], [-s * 0.002, -0.51, 0.168], 0.012, cracks);
    block(fist, [0, 0, 0], [0.29, 0.297, 0.3], basalt);
    block(fist, [0, 0.17, -0.07], [0.265, 0.17, 0.27], shale, s * 0.3);
    block(fist, [0, 0.11, 0.146], [0.226, 0.064, 0.16], cracks);
    for (let j = 0; j < 4; j++) {
      block(fist, [(j - 1.5) * 0.104, -0.037, 0.203], [0.08, 0.144, 0.117], j % 2 ? copper : shale);
    }
    block(fist, [-s * 0.2, -0.048, 0.073], [0.11, 0.15, 0.148], shale, -s * 0.46);
    return fist;
  });
  return { body, fists, boots, crown, core };
}

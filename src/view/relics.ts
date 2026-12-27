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
  const whip = new Group(), leaves = new Group();
  whip.name = 'Sylvaris';
  const bark = stone(0x582e1c), gilding = stone(0xffc65b);
  const ivy = stone(0x137446), lime = stone(0x83d92a);
  const edge = new MeshBasicMaterial({ color: 0xe8ff8c, side: DoubleSide });
  const jade = stone(0x24be60);
  jade.emissive.setHex(0x0c5222);
  const shape = leafGeometry();
  const handle = new Group();
  whip.add(handle);
  rod(part, handle, [0, -0.21, 0], [0, 0.25, 0], 0.06, bark);
  for (const side of [-1, 1]) {
    const bud = part(handle, shape, [0, 0.11, 0], gilding);
    bud.scale.set(0.061, 0.34, 0.15);
    bud.rotation.z = side * 0.61;
    part(handle, new OctahedronGeometry(0.084), [0, side * 0.2, 0], edge).scale.y = 1.4;
  }

  const stem = new CylinderGeometry(0.93, 1, 1, 6);
  const thorn = new CylinderGeometry(0, 1, 1, 5);
  const links = Array.from({ length: 28 }, (_, i) => ({
    segment: part(whip, stem, [0, 0, 0], i % 4 === 0 ? ivy : jade),
    barb: i % 2 ? part(whip, thorn, [0, 0, 0], i % 4 === 1 ? edge : lime) : null,
    leaf: i % 4 === 3 ? part(whip, shape, [0, 0, 0], i % 8 === 3 ? jade : lime) : null,
  }));
  const previous = new Vector3(), next = new Vector3(), axis = new Vector3(), normal = new Vector3(), radial = new Vector3();
  // The tip trails the wrist. A thrust straightens the stem, a sweep curls it around the player.
  function lash(time: number, angle: number, extension: number, reach: number, lag: number) {
    handle.rotation.set(extension * Math.PI / 2, angle, -0.26 * (1 - extension), 'YXZ');
    previous.set(0, 0.23, 0).applyQuaternion(handle.quaternion);
    for (const [i, link] of links.entries()) {
      const u = (i + 1) / links.length;
      const curl = u * 4.85;
      const sway = Math.sin(time * 3 - 5 * u);
      const a = angle + lag * u * u;
      const distance = 0.23 + (reach - 0.23) * u;
      next.set(0.06 + 0.47 * (1 - Math.cos(curl)) + u * sway * 0.08,
        0.22 + 0.61 * Math.sin(curl) + u * 0.08,
        0.28 * Math.sin(u * 5.5) - u * 0.37 + sway * u * 0.17);
      next.lerp(axis.set(Math.sin(a) * distance, 0.21 * Math.sin(7 * u - time * 13) * u, Math.cos(a) * distance), extension);
      const width = 0.052 - u * 0.026;
      axis.subVectors(next, previous);
      link.segment.position.lerpVectors(previous, next, 0.5);
      link.segment.scale.set(width, axis.length() + width * 0.5, width);
      axis.normalize();
      link.segment.quaternion.setFromUnitVectors(up, axis);
      if (link.barb) {
        const side = i % 4 === 1 ? -1 : 1;
        normal.set(axis.y, -axis.x, 0).lerp(radial.set(Math.cos(a), 0.38, -Math.sin(a)), extension)
          .normalize().multiplyScalar(side).addScaledVector(axis, -0.52).normalize();
        link.barb.position.copy(next).addScaledVector(normal, 0.065);
        link.barb.scale.set(0.049, 0.19, 0.049);
        link.barb.quaternion.setFromUnitVectors(up, normal);
        if (link.leaf) {
          link.leaf.position.copy(next);
          link.leaf.scale.set(0.085, i === links.length - 1 ? 0.4 : 0.26, 0.16);
          link.leaf.quaternion.setFromUnitVectors(up, axis.addScaledVector(normal, -0.85).normalize());
          link.leaf.rotateY(0.45 * Math.sin(i + time));
        }
      }
      previous.copy(next);
    }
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
  return { whip, lash, leaves, cape, jade };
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

import {
  AdditiveBlending, BackSide, BufferGeometry, RingGeometry, Color, DoubleSide, Float32BufferAttribute, Group, MeshBasicMaterial, MeshStandardMaterial,
} from 'three';
import type { Material, Mesh } from 'three';

type Ring = [height: number, x: number, z: number, radius: number];
type Part = (parent: Group, geometry: BufferGeometry, at: [number, number, number], material: Material) => Mesh;

// Join tapered sections in a single mesh. Split the faces so each strip can have its own grain or glint.
function carve(paths: Ring[][], palette: number[], tint?: number[]) {
  const vertices: number[] = [];
  const colors: number[] = [];
  const faces: number[] = [];
  const sides = palette.length;
  const hues = palette.map(hex => new Color(hex));
  for (const path of paths) {
    for (let i = 0; i < sides; i++) {
      const angle = (i - 0.5) * Math.PI * 2 / sides;
      const next = angle + Math.PI * 2 / sides;
      for (const [j, [y, x, z, r]] of path.entries()) {
        const n = vertices.length / 3;
        const color = hues[i].clone().multiplyScalar(tint?.[j] ?? 1);
        for (const a of [angle, next]) {
          vertices.push(x + Math.sin(a) * r, y, z + Math.cos(a) * r);
          colors.push(color.r, color.g, color.b);
        }
        if (j) faces.push(n - 2, n - 1, n, n - 1, n + 1, n);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

export function createFireStaff(part: Part) {
  const root = new Group();
  root.name = 'FireStaff';
  root.scale.setScalar(0.9);
  const wood = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.94 });
  const fire = new MeshBasicMaterial({ vertexColors: true });
  const branches: Ring[][] = [
    [[-1.1,0,0,0],[-1.04,0.014,0,0.044],[-0.83,-0.022,0,0.053],[-0.55,0.018,-0.01,0.068],
      [-0.33,-0.013,0,0.053],[0,0,0,0.059],[0.26,0.01,0,0.067],[0.47,-0.025,0,0.078],
      [0.64,0.015,0,0.104],[0.8,-0.015,0,0.067],[0.87,0,0,0]],
    [[0.22,0,0,0],[0.36,0.03,0,0.047],[0.45,0.108,0.01,0.029],[0.55,0.129,0.022,0]],
    [[0.33,0,0,0],[0.45,-0.055,0,0.053],[0.58,-0.145,-0.02,0.035],[0.69,-0.163,0,0]],
  ];
  const seams: Ring[][] = [];
  for (const s of [-1, 1]) {
    // Two roots cross on the front of the shaft, then curl around the suspended stone.
    const fork: Ring[] = [
      [0.41,-s*0.055,0.03,0],[0.58,-s*0.033,0.055,0.05],[0.7,s*0.052,0.04,0.082],
      [0.83,s*0.155,0.02,0.061],[0.98,s*0.201,0.01,0.045],
      [1.11,s*0.163,0.02,0.026],[1.195,s*0.172,0.03,0],
    ];
    branches.push(fork, [[0.68,s*0.05,0,0],[0.77,s*0.146,-0.01,0.043],
      [0.8,s*0.224,0,0.028],[0.88,s*0.279,0.01,0]]);
    seams.push(fork.map(([y,x,z,r]) => [y,x,z + r * 0.95,r * 0.185]));
  }
  part(root, carve(branches, [0x38272a,0x533432,0x201b22,0x37242a,0x19151b,0x4c332f,0x21171c,0x251e24]), [0,0,0], wood);
  part(root, carve(seams, [0xff7513,0xff3612,0xdc280a,0xff5312]), [0,0,0], fire);

  const gem = part(root, carve([[
    [-0.185,0,0,0],[-0.079,0,0,0.107],[0.065,0,0,0.107],[0.19,0,0,0],
  ]], [0xff4700,0xb30716,0x810417,0xffac11,0xe21b10,0xff7709,0xfe1511,0xff9606],
  [0.38,1.45,0.76,1.7]), [0,1.016,0.079], fire);
  gem.name = 'Hỏa tinh';
  const outline = part(root, gem.geometry.clone(), [0,0,0], new MeshBasicMaterial({ color: 0x450619, side: BackSide }));
  outline.scale.setScalar(1.115);
  outline.castShadow = false;
  gem.add(outline);
  const glint = part(root, carve([
    [[-0.042,0,0,0],[0,0,0,0.013],[0.042,0,0,0]],
    [[-0.009,0,0,0],[0,0,0,0.027],[0.009,0,0,0]],
  ], [0xfff6aa,0xfffbd6,0xffcf57,0xfffef1]), [-0.032,0.042,0.103], fire);
  glint.castShadow = false;
  gem.add(glint);

  // The flames share a base behind the gem. Animate their tips without moving the grip.
  const flameColors = [0xffed48,0xffac08,0xff2905,0xff7405,0xffb80a,0xff5806,0xff2506,0xff9708];
  const crown = part(root, carve([[
    [0,0,0,0],[0.12,0,0,0.152],[0.28,-0.022,0,0.166],[0.42,0.046,0,0.119],
    [0.53,0.016,0,0.076],[0.62,-0.05,0,0.041],[0.72,0.004,0,0],
  ]], flameColors, [0.8,1,1.35,1,0.9,0.75,0.72]), [0,0.825,-0.184], fire);
  const wisps = [-1,1].map(s => part(root, carve([
    [[0,0,0,0],[0.12,0.13*s,0,0.098],[0.28,0.174*s,0,0.081],[0.4,0.113*s,0,0.045],[0.49,0.141*s,0,0]],
    [[0.1,0.122*s,0,0],[0.21,0.218*s,0,0.056],[0.3,0.25*s,0,0.027],[0.365,0.232*s,0,0]],
    [[0.48,0.184*s,0,0],[0.54,0.203*s,0,0.025],[0.615,0.189*s,0,0]],
  ], flameColors), [0,0.806,-0.087], fire));
  for (const mesh of [crown, ...wisps]) mesh.castShadow = false;

  const glow = new RingGeometry(0, 0.58, 24, 10);
  const points = glow.getAttribute('position');
  const fade = new Float32BufferAttribute(new Float32Array(points.count * 3), 3);
  for (let i = 0; i < points.count; i++) {
    const distance = Math.hypot(points.getX(i), points.getY(i)) / glow.parameters.outerRadius;
    const heat = (1 - distance * distance) ** 4;
    fade.setXYZ(i, heat, 0.17 * heat, 0.008 * heat);
  }
  glow.setAttribute('color', fade);
  const aura = new MeshBasicMaterial({
    vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide,
  });
  aura.forceSinglePass = true;
  const halo = part(root, glow, [0,1.09,-0.21], aura);
  halo.castShadow = false;

  return {
    root,
    update(time: number, charging: boolean) {
      const intensity = charging ? 1.17 : 1;
      aura.opacity = (charging ? 0.68 : 0.39) + 0.06 * Math.sin(time * 8);
      gem.position.y = 1.016 + 0.014 * Math.sin(time * 3);
      gem.rotation.y = 0.2 * Math.sin(time * 2);
      crown.rotation.z = 0.072 * Math.sin(time * 5.5);
      crown.scale.y = intensity * (0.96 + 0.05 * Math.sin(time * 8));
      for (let i = 0; i < wisps.length; i++) {
        const wisp = wisps[i];
        wisp.scale.y = intensity * (0.91 + 0.11 * Math.sin(time * 7 + i * 3));
        wisp.rotation.z = 0.06 * Math.cos(time * 6 + i);
      }
    },
  };
}

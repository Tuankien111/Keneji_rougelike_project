import {
  AdditiveBlending, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry,
  Group, MeshBasicMaterial, MeshStandardMaterial, Shape, ShapeGeometry, TubeGeometry, Vector3,
} from 'three';
import type { Material, Mesh } from 'three';
import { thunderGold } from './lightning';

type Point = [number, number];
type Part = (parent: Group, geometry: BufferGeometry, at: [number, number, number], material: Material) => Mesh;

function polygon(points: Point[]) {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  for (const p of points.slice(1)) shape.lineTo(...p);
  shape.closePath();
  return shape;
}

// The raised crown and recessed shoulders leave a continuous rim around the inscription.
const ridge: Point[] = [
  [-0.46,0.161],[-0.416,0.204],[-0.275,0.18],[-0.17,0.18],[-0.09,0.206],
  [0,0.252],[0.09,0.206],[0.17,0.18],[0.275,0.18],[0.416,0.204],[0.46,0.161],
];
const outline = [...ridge, ...ridge.slice().reverse().map(([x,y]): Point => [x,-y])];

function forging(points: Point[], depth: number, bevel: number) {
  const body = new ExtrudeGeometry(polygon(points), {
    depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 1,
  });
  return body.translate(0,0,-depth / 2);
}

// Draw the two faces as matching inlays. Batch the strokes, including the small forked runes.
function inscription(widthScale: number) {
  const marks: Shape[] = [];
  function stroke(width: number, ...path: Point[]) {
    for (let i = 1; i < path.length; i++) {
      const [x,y] = path[i-1], [u,v] = path[i];
      const half = widthScale * width * 0.5 / Math.hypot(u-x,v-y);
      const dx = (v-y)*half, dy = (x-u)*half;
      marks.push(polygon([[x+dx,y+dy],[u+dx,v+dy],[u-dx,v-dy],[x-dx,y-dy]]));
    }
  }
  marks.push(polygon([[0.017,0.128],[-0.074,-0.012],[-0.012,-0.012],[-0.046,-0.126],
    [0.074,0.022],[0.012,0.022],[0.071,0.128]]));
  for (const s of [-1,1]) {
    stroke(0.012,[0,0.188],[s*0.128,0.058],[s*0.128,-0.058],[0,-0.188]);
    stroke(0.014,[s*0.129,0.018],[s*0.194,0.081],[s*0.33,0.081],[s*0.379,0.131]);
    stroke(0.012,[s*0.196,0.08],[s*0.196,-0.059],[s*0.251,-0.111],[s*0.288,-0.075]);
    stroke(0.012,[s*0.197,-0.014],[s*0.322,-0.014],[s*0.379,-0.071]);
    stroke(0.011,[s*0.283,0.124],[s*0.283,0.043],[s*0.321,0.005]);
    stroke(0.01,[s*0.324,0.083],[s*0.324,0.05]);
    stroke(0.01,[s*0.352,0.077],[s*0.38,0.049],[s*0.352,0.021],[s*0.324,0.049],[s*0.352,0.077]);
    stroke(0.01,[s*0.224,0.133],[s*0.224,0.052]);
    stroke(0.01,[s*0.251,0.124],[s*0.251,0.067]);
    stroke(0.012,[s*0.285,-0.015],[s*0.285,-0.08],[s*0.325,-0.12]);
    stroke(0.012,[s*0.152,-0.124],[s*0.152,-0.074],[s*0.179,-0.101]);
  }
  return new ShapeGeometry(marks);
}

export function buildMijonia(root: Group, part: Part) {
  const iron = new MeshStandardMaterial({ color: 0x303e54, metalness: 0.51, roughness: 0.48 });
  const inset = new MeshStandardMaterial({ color: 0x162337, metalness: 0.35, roughness: 0.76 });
  const steel = new MeshStandardMaterial({ color: 0x92a4ad, metalness: 0.47, roughness: 0.37 });
  const bronze = new MeshStandardMaterial({ color: 0xe4a857, metalness: 0.34, roughness: 0.53 });
  const leather = new MeshStandardMaterial({ color: 0x793924, roughness: 0.93 });
  const binding = new MeshStandardMaterial({ color: 0x311e25, roughness: 0.87 });
  const gold = new MeshBasicMaterial({ color: thunderGold, side: DoubleSide });
  const radiance = new MeshBasicMaterial({
    color: 0xffa00b, opacity: 0.18, side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  radiance.forceSinglePass = true;

  part(root, forging(outline,0.367,0.033), [0,0,0], iron);
  const marks = inscription(1.16);
  const glow = inscription(2.9);
  for (const side of [-1,1]) {
    // The striking faces are octagonal in cross section.
    const cap: Point[] = [[-0.2,-0.151],[-0.133,-0.211],[0.133,-0.211],[0.2,-0.151],
      [0.2,0.151],[0.133,0.211],[-0.133,0.211],[-0.2,0.151]];
    part(root, forging(cap,0.057,0.02), [0.494*side,0,0], steel).rotation.y = Math.PI/2;
    part(root, forging(cap,0.015,0.008), [0.547*side,0,0], iron).rotation.y = Math.PI/2;
    const rune = part(root, side === 1 ? marks : marks.clone(), [0,0,side*0.246], gold);
    rune.name = 'Ấn sấm';
    rune.castShadow = false;
    part(root, side === 1 ? glow : glow.clone(), [0,0,side*0.248], radiance).castShadow = false;

    // A brass binding with a luminous stud remains visible from above during the swing.
    const collar = part(root, forging(cap,0.039,0.008), [0.365*side,0,0], bronze);
    collar.rotation.y = Math.PI/2;
    collar.scale.set(1.08,1.085,1);
    const stud = part(root, forging([[0,0.082],[0.037,0],[0,-0.082],[-0.037,0]],0.48,0.003),
      [0.365*side,0,0], gold);
    stud.rotation.x = Math.PI/2;
    stud.castShadow = false;
  }
  part(root, forging(outline,0.43,0.012), [0,0,0], bronze).scale.set(0.979,0.954,1);
  part(root, forging(outline,0.457,0.012), [0,0,0], inset).scale.set(0.941,0.863,1);

  // The hand stays 0.78 m below the head across all poses.
  part(root, new CylinderGeometry(0.076,0.069,0.84,12), [0,-0.647,0], leather);
  const wrap: Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const angle = i * Math.PI / 8;
    const r = 0.076 - 0.006 * i/80;
    wrap.push(new Vector3(r*Math.cos(angle),-0.34-i*0.008,r*Math.sin(angle)));
  }
  part(root, new TubeGeometry(new CatmullRomCurve3(wrap),96,0.014,5), [0,0,0], binding);
  for (const [y,sign] of [[-0.283,1],[-1.028,-1]]) {
    part(root, new CylinderGeometry(0.106,0.106,0.098,12), [0,y,0], iron);
    part(root, new CylinderGeometry(0.11,0.11,0.026,12), [0,y-sign*0.037,0], bronze);
    part(root, new CylinderGeometry(0.114,0.114,0.024,12), [0,y+sign*0.043,0], steel);
  }
  const loop = new CatmullRomCurve3([
    new Vector3(-0.036,-1.06,0), new Vector3(-0.075,-1.176,0.016),
    new Vector3(-0.035,-1.248,0.03), new Vector3(0.054,-1.207,0.01), new Vector3(0.034,-1.06,0),
  ]);
  part(root, new TubeGeometry(loop,24,0.018,6), [0,0,0], binding);
}

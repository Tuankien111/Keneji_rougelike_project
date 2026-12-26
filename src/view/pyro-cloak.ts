import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshStandardMaterial } from 'three';

// Cloth panels use the same low-poly folds as Keneji's armor. Each seam joins two strips.
type Point = [number, number, number];

function cloth() {
  const vertices: number[] = [], colors: number[] = [], faces: number[] = [];
  function join(a: Point[], b: Point[], tones: number[]) {
    for (let i = 1; i < a.length; i++) {
      const n = vertices.length / 3;
      const ink = new Color(tones[(i - 1) % tones.length]);
      for (const pt of [a[i-1], a[i], b[i], b[i-1]]) {
        vertices.push(...pt);
        colors.push(ink.r, ink.g, ink.b);
      }
      faces.push(n,n+1,n+2, n,n+2,n+3);
    }
  }
  function finish() {
    const mesh = new BufferGeometry();
    mesh.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    mesh.setAttribute('color', new Float32BufferAttribute(colors, 3));
    mesh.setIndex(faces);
    mesh.computeVertexNormals();
    return mesh;
  }
  return { join, finish };
}

export function pyroCloak() {
  const hood = cloth(), cape = cloth();
  const lining = [0x390c1a, 0x661326, 0x410b1a];
  const braid = [0xffbd41, 0xff8e1a, 0xe77716];
  const scarlet = [0xf93817, 0xc71918, 0xe42919, 0xa9141d, 0x8c1420];
  for (const s of [-1,1]) {
    // Leave an open arch around the original mask. Close the cowl behind the head.
    const lip: Point[] = [[0,0.142,0.239],[s*0.115,0.085,0.227],[s*0.19,-0.018,0.204],
      [s*0.223,-0.13,0.152],[s*0.162,-0.19,0.115],[0,-0.214,0.115]];
    const shadow: Point[] = lip.map(([x,y,z]) => [x * 0.79, y * 0.84, z - 0.109]);
    const edge: Point[] = lip.map(([x,y,z]) => [x * 1.07, y + 0.02, z - 0.014]);
    const crown: Point[] = [[0,0.323,0.018],[s*0.145,0.23,0.07],[s*0.21,0.126,0.067],
      [s*0.246,-0.076,0.01],[s*0.215,-0.206,0],[0,-0.225,0]];
    const back: Point[] = [[0,0.25,-0.164],[s*0.128,0.198,-0.152],[s*0.183,0.102,-0.155],
      [s*0.22,-0.087,-0.165],[s*0.162,-0.18,-0.155],[0,-0.22,-0.16]];
    hood.join(shadow,lip,lining);
    hood.join(lip,edge,braid);
    hood.join(edge,crown,scarlet);
    hood.join(crown,back,[0xbd1317,0xfc3717,0xa61423]);
    hood.join(back,back.map(([,y]) => [0,y,-0.253]),scarlet);

    // Open at the front, folded across the shoulders and flared at the ankles.
    const collar: Point[] = [[0,0.055,-0.184],[s*0.16,0.063,-0.138],[s*0.221,0.066,-0.066],
      [s*0.246,0.054,0.035],[s*0.228,0.032,0.139],[s*0.158,0.016,0.198],[s*0.115,0.012,0.207]];
    const shoulder: Point[] = [[0,-0.07,-0.26],[s*0.21,-0.078,-0.258],[s*0.336,-0.093,-0.218],
      [s*0.465,-0.12,-0.109],[s*0.507,-0.11,0.023],[s*0.401,-0.119,0.207],[s*0.284,-0.137,0.222]];
    const border: Point[] = shoulder.map(([x,y,z]) => [x*1.02,y-0.025,z]);
    cape.join(collar,shoulder,scarlet);
    cape.join(shoulder,border,braid);
    const waist: Point[] = [[0,-0.57,-0.365],[s*0.199,-0.55,-0.29],[s*0.348,-0.57,-0.372],
      [s*0.415,-0.55,-0.21],[s*0.482,-0.59,-0.13],[s*0.366,-0.56,0.024],[s*0.325,-0.55,0.119]];
    const hem: Point[] = [[0,-1.324,-0.55],[s*0.278,-1.247,-0.454],[s*0.478,-1.353,-0.47],
      [s*0.631,-1.274,-0.308],[s*0.717,-1.35,-0.14],[s*0.589,-1.237,0.086],[s*0.512,-1.338,0.169]];
    const seam: Point[] = hem.map(([x,y,z]) => [x*0.986,y+0.038,z]);
    const folds = [0x79111d,0xa9151d,0xce201b,0x771024,0xac101b,0x731223];
    cape.join(border,waist,folds);
    cape.join(waist,seam,folds);
    cape.join(seam,hem,braid);
    const front: Point[] = [border[6],waist[6],seam[6],hem[6]];
    cape.join(front, front.map(([x,y,z]) => [x-s*0.022,y,z+0.008]),braid);
  }
  return { hood: hood.finish(), cape: cape.finish(),
    fabric: new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, flatShading: true, roughness: 0.92 }) };
}

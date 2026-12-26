import { BufferGeometry, Color, Float32BufferAttribute } from 'three';

// Coordinates relative to the shoulder pivot, mirrored for the left wing.
export const hub = { x: 0.62, y: 0.18 };
export const sockets = [
  { angle: 0.44, length: 0.59, reach: 1.68 },
  { angle: 0.99, length: 0.48, reach: 1.49 },
  { angle: 1.61, length: 0.41, reach: 1.23 },
  { angle: 2.08, length: 0.36, reach: 0.99 },
];

type Point = [number, number, number];
const gunmetal = 0x12333b, edge = 0x99dfcd, steel = 0x387373, shade = 0x081d26;
const jade = 0x5ffbc0;

export function wingFrameGeometry() {
  const vertices: number[] = [], colors: number[] = [];
  function face(a: Point, b: Point, c: Point, tone: number) {
    const ink = new Color(tone);
    vertices.push(...a,...b,...c);
    for (let i = 0; i < 3; i++) colors.push(ink.r,ink.g,ink.b);
  }

  // Diamond-section struts have a bright ridge on both sides for the arena camera.
  function strut(x: number, y: number, angle: number, length: number, width: number) {
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const point = (t: number, offset: number, depth: number): Point =>
      [x + t*length*sin + offset*width*cos, y + t*length*cos - offset*width*sin, depth*width];
    for (const side of [1,-1]) {
      const a = point(0,-0.65,0), b = point(0,0.65,0), c = point(0,0,side*0.7);
      const d = point(0.59,-1,0), e = point(0.74,0.77,0), f = point(0.59,0,side*0.93);
      const tip = point(1,0,0);
      face(a,c,d,steel); face(c,f,d,gunmetal);
      face(b,c,e,shade); face(c,e,f,steel);
      face(d,f,tip,edge); face(e,f,tip,gunmetal);
      face(c,point(0.48,0.08,side*0.9),f,jade);
      face(d,point(0.56,-0.76,side*0.28),point(0.05,-0.65,0),edge);
    }
  }
  function bearing(x: number, y: number, r: number) {
    const rings = [[1,0],[0.96,0.28],[0.83,0.48],[0.71,0.51],[0.64,0.45],[0.51,0.52],[0.29,0.66],[0,0.72]];
    const palette = [shade,steel,edge,gunmetal,0x058c85,0x14c29a,0xcafff2];
    for (const side of [1,-1]) {
      const p = (i: number, j: number): Point => {
        const a = i * Math.PI / 6;
        const [radius,z] = rings[j];
        return [x + r*radius*Math.cos(a), y + r*radius*Math.sin(a), r*z*side];
      };
      for (let i = 0; i < 12; i++) for (let j = 0; j < palette.length; j++) {
        const color = j === 2 && i%3 === 0 ? shade : palette[j];
        face(p(i,j),p(i+1,j),p(i,j+1),color);
        if (j < palette.length-1) face(p(i,j+1),p(i+1,j),p(i+1,j+1),color);
      }
    }
  }
  strut(-0.14,0,1.84,0.59,0.13);
  strut(0.14,-0.12,1.04,0.66,0.122);
  strut(0.05,0.015,1.31,0.60,0.055);
  for (let i = 0; i < 3; i++) strut(0.1+i*0.135, -0.03+i*0.028, 2.71, 0.32+i*0.017, 0.076);
  for (const { angle, length } of sockets) strut(hub.x, hub.y, angle, length, 0.098);
  bearing(0.192,-0.085,0.12);
  bearing(hub.x,hub.y,0.2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors,3));
  return geometry;
}

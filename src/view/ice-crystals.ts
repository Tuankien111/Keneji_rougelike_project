import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';

export type Crystal = {
  x: number; z: number; height: number; radius: number;
  leanX: number; leanZ: number; roll: number;
};

const tau = 2 * Math.PI;
const base = new Color(0x17348e);
const snow = new Color(0xf1ffff);
const blues = [0x247aca, 0x5acaf9, 0xa0eaff, 0x219be5, 0x2959a2, 0x56c0ff].map(c => new Color(c));
const ice = { base, snow, faces: blues };
/** Inside the Frost domain the crystals glow pink at the root and turn violet and cyan towards the tip. */
export const prism = {
  base: new Color(0xe650f0), snow: new Color(0xfaf4ff),
  faces: [0x7c5cff, 0xbf8cff, 0xff9bf2, 0x5b83ff, 0x6a3fd6, 0x86f0ff].map(c => new Color(c)),
};

// Each cluster is one mesh. Split the faces at unequal heights for the blue fracture
// planes, then bevel the shoulders and taper the glints towards the off-centre tip.
export function crystals(blades: Crystal[], { base, snow, faces } = ice) {
  const positions: number[] = [], colors: number[] = [];
  function triangle(a: Vector3, b: Vector3, c: Vector3, ca: Color, cb = ca, cc = ca) {
    positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    colors.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);
  }
  for (const { x, z, height, radius, leanX, leanZ, roll } of blades) {
    function at(i: number, t: number, r: number) {
      const angle = roll + i * tau / 6;
      return new Vector3(x + leanX*t + radius*r*Math.cos(angle), t*height,
        z + leanZ*t + radius*r*Math.sin(angle));
    }
    const tip = at(1, 1, .26);
    const foot = at(0, 0, 0);
    const edges = Array.from({ length: 6 }, (_, i) => [
      at(i, 0, .61), at(i, .26 + .14 * Math.sin(roll + i * 2.6), .93),
      at(i, .66 + .12 * Math.cos(roll + i * 1.12), 1),
    ]);
    for (let i = 0; i < edges.length; i++) {
      const [a,b,c] = edges[i], [d,e,f] = edges[(i+1)%6];
      const tint = faces[i], dark = tint.clone().lerp(base, .53), top = tint.clone().lerp(snow, .46);
      triangle(foot, a, d, base);
      triangle(a, b, d, base, tint, base);
      triangle(d, b, e, base, dark, dark);
      triangle(b, c, e, dark, tint, tint);
      // Share the edge with the narrow highlight to avoid coplanar overlays.
      const edge = c.clone().lerp(f,.105);
      triangle(edge, f, e, tint, i % 2 ? top : tint, dark);
      triangle(edge, tip, f, i % 2 ? tint : top, snow, top);
      triangle(c, tip, edge, snow);
      triangle(c, edge, e, snow, top, tint);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

// The open crown leaves Keneji visible. The Dash-Strike instead has a solid central spire.
export function eruption(open: boolean, tone = ice) {
  const blades: Crystal[] = [];
  if (!open) blades.push({ x: 0, z: 0, height: 4.28, radius: .77, leanX: .18, leanZ: .73, roll: .35 });
  const count = open ? 12 : 7;
  for (let i = 0; i < count; i++) {
    const a = i * tau / count;
    const x = Math.sin(a), z = Math.cos(a);
    const tall = i % 2 === 0;
    const distance = open ? 2.12 : .42;
    const spread = open ? .84 : tall ? .64 : .89;
    blades.push({ x: x*distance, z: z*distance, leanX: x*spread, leanZ: z*spread,
      height: (tall ? 2.45 : 1.29) + .33*Math.sin(i*1.7), radius: tall ? .4 : .32, roll: i*2.4 });
  }
  return crystals(blades, tone);
}

export function ridgeCluster(index: number, tone = ice) {
  const blades: Crystal[] = [];
  for (let i = -1; i <= 1; i++) {
    const seed = Math.sin(index * 8.7 + i * 5.12);
    const side = Math.abs(i);
    blades.push({ x: i*.34, z: .12*seed, height: (2.62 - side*1.42)*(1+seed*.3), radius: .42-side*.18,
      leanX: i*.27 + .12*seed, leanZ: .84 + .22*seed, roll: i*2.3 + index*.97 });
  }
  return crystals(blades, tone);
}

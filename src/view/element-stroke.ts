import { BufferGeometry, Color, Float32BufferAttribute } from 'three';

// Each cross-section has a dark trailing face, a coloured bevel and a narrow light edge.
// The caller supplies the path in local space so the same cut works on arcs and helices.
export const strokePalette = {
  ember: [0x93102b, 0xf52e23, 0xff8b42, 0xfff6c8],
  prism: [0x3d1b99, 0xb150fa, 0xffa3f0, 0xfffaff],
  ice: [0x125097, 0x2697e5, 0x74daff, 0xf1ffff],
  grass: [0x366416, 0x79af19, 0xccf546, 0xffffc2],
  wind: [0x066558, 0x16b694, 0x61f3bc, 0xceffec],
  storm: [0x954005, 0xe88912, 0xffc635, 0xfff8c5],
} as const;
export const indicesPerStep = 18;

export function strokeBuilder(element: keyof typeof strokePalette) {
  const vertices: number[] = [], colors: number[] = [], indices: number[] = [];
  const palette = strokePalette[element].map(tint => new Color(tint));
  const bands = [0, .43, .84, 1];
  function add(steps: number, opacity: number,
    point: (t: number, edge: number, step: number) => [number, number, number]) {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fade = Math.min(1, (1 - t) * 12, t * 12);
      for (const [j, edge] of bands.entries()) {
        const k = vertices.length / 3;
        vertices.push(...point(t, edge, i));
        const tint = palette[j];
        colors.push(tint.r, tint.g, tint.b, opacity * fade * (j ? 1 : .52));
        if (!j || !i) continue;
        const b = k - bands.length;
        indices.push(b - 1, b, k, k, k - 1, b - 1);
      }
    }
  }
  function finish() {
    const shape = new BufferGeometry();
    shape.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    shape.setAttribute('color', new Float32BufferAttribute(colors, 4));
    shape.setIndex(indices);
    return shape;
  }
  return { add, finish };
}

export function crescent(element: keyof typeof strokePalette, steps: number, start: number, end: number,
  radius: number, width: number, rise = 0) {
  const shape = strokeBuilder(element);
  shape.add(steps, 1, (t, edge, i) => {
    const a = start + (end - start) * t;
    const bite = i % 7 === 3 ? .48 : i % 7 === 4 ? 1.12 : 1;
    const bevel = width * Math.sin(t * Math.PI) ** .74 * (1 - edge);
    const r = radius - bevel * bite;
    return [r * Math.sin(a), t * rise + bevel * .36, r * Math.cos(a)];
  });
  return shape.finish();
}

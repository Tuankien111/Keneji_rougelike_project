import { BufferGeometry, Color, Float32BufferAttribute } from 'three';

// Local +Y follows the shaft. The front of the curl stays on the projectile
// while the strokes behind it lengthen and fade into separate streamers.
export function gustGeometry() {
  const xyz: number[] = [], colors: number[] = [], indices: number[] = [];
  const mint = new Color(0x43fbb1), pearl = new Color(0xeefff7);
  const color = new Color();
  function stroke(start: number, twist: number, length: number, breadth: number, opacity: number) {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = start + twist * (t + Math.sin(t * Math.PI) * 0.21);
      const arc = Math.sin(Math.PI * t);
      const radius = (0.16 + 0.26 * Math.sin(t * 4.5) + t * 0.46) * Math.min(1, 6 * t);
      const width = breadth * arc ** 0.65 * (1.35 - t);
      const index = xyz.length / 3;
      for (const edge of [-1, 0, 1]) {
        const r = radius + width * edge;
        xyz.push(Math.cos(theta) * r, -length * t + edge * width * 0.55, Math.sin(theta) * r);
        color.copy(mint).lerp(pearl, edge ? 0.1 : 1 - t * 0.72);
        colors.push(color.r, color.g, color.b, opacity * (1 - t * t) * (edge ? 0.08 : 1));
      }
      if (i) for (let j = index; j < index + 2; j++) {
        indices.push(j - 3, j - 2, j, j - 2, j + 1, j);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const start = i * 2 * Math.PI / 3;
    stroke(start, 5.8, 3.8 - i * 0.38, 0.145, 1);
    stroke(start + 0.42, 5.6, 3.46 - i * 0.38, 0.05, 0.85);
    stroke(start - 0.32, 2.8, 1.82, 0.24, 0.49);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  return geometry;
}

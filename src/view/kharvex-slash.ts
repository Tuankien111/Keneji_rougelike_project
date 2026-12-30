import {
  AdditiveBlending, BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute,
  Mesh, MeshBasicMaterial, ShaderMaterial, type Object3D,
} from 'three';

// Painted sword trails. `along` runs from the oldest part of the cut to the blade,
// `across` runs from the ragged inside to the bright cutting edge.
const palettes = {
  // Teal wake, blue shadow, violet body, pink light.
  dusk: [0x0b8f9b, 0x2b3df0, 0x9a35ff, 0xff8df0],
  blood: [0x5d1030, 0xc81f3c, 0xff6a2b, 0xffd36a],
  // Black lacquer with chrome reflections.
  ink: [0x020205, 0x0b0c12, 0x343845, 0xf4f8ff],
} as const;

export function paintedSlash(parent: Object3D, name: string, palette: keyof typeof palettes,
  start: number, end: number, thickness: number, rise: number) {
  const steps = 56, rows = 6;
  const position: number[] = [], paint: number[] = [], index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, a = start + (end - start) * t;
    for (let j = 0; j <= rows; j++) {
      const w = j / rows, r = 1 - thickness * (1 - w);
      // The ribbon is a shallow bowl, so its inside stays visible from the high camera.
      position.push(r * Math.sin(a), rise * (w * w + .35 * t), r * Math.cos(a));
      paint.push(t, w);
      if (!i || !j) continue;
      const k = i * (rows + 1) + j, p = k - rows - 1;
      index.push(p - 1, p, k, k, k - 1, p - 1);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(position, 3));
  shape.setAttribute('paint', new Float32BufferAttribute(paint, 2));
  shape.setIndex(index);
  const [wake, shadow, body, light] = palettes[palette].map(c => new Color(c));
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: {
      head: { value: 1 }, erode: { value: 0 }, flow: { value: 0 },
      wake: { value: wake }, shadow: { value: shadow }, body: { value: body }, light: { value: light },
      chrome: { value: palette === 'ink' ? 1 : 0 },
    },
    vertexShader: `
      attribute vec2 paint;
      varying vec2 p;
      void main() {
        p = paint;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float head, erode, flow, chrome;
      uniform vec3 wake, shadow, body, light;
      varying vec2 p;
      float hash(vec2 v) {
        vec3 q = fract(v.xyx * vec3(.1031,.1030,.0973));
        q += dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 v) {
        vec2 i = floor(v), f = fract(v);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      void main() {
        if (p.x > head) discard;
        float along = p.x / max(head, .001);
        // Long brush strokes: slow along the cut, fast across it, bent by a second wave.
        float bend = noise(vec2(p.x*3.1 - flow*.7, p.y*2.) + 7.);
        float brush = noise(vec2(p.x*4.6 - flow*1.6, p.y*9. + bend*5.));
        float fine = noise(vec2(p.x*9. - flow*2.4, p.y*27. + bend*9.));
        // The trail is widest just behind the blade and tapers into its wake.
        float full = pow(along, .4) * (1. - .38*smoothstep(.93, 1., along));
        float inside = p.y - (1. - full) + (brush - .55)*.42 + (fine - .5)*.16;
        float ragged = smoothstep(0., .05, inside);
        float burn = brush*.62 + fine*.38 + p.y*.34 + along*.3;
        float alive = smoothstep(erode*1.7 - .1, erode*1.7 + .04, burn + .05);
        float tone = p.y*.52 + along*.62 + (brush - .5)*.72 - .18;
        vec3 color = mix(wake, shadow, smoothstep(.24, .37, tone));
        color = mix(color, body, smoothstep(.47, .58, tone));
        float gloss = smoothstep(.74, .83, tone + (fine - .5)*.24);
        // Chrome keeps only thin hard reflections over the black lacquer.
        gloss = mix(gloss, smoothstep(.66, .69, brush)*smoothstep(.3, .6, tone), chrome);
        color = mix(color, light, gloss);
        float rim = smoothstep(.9, .965, p.y + (fine - .5)*.05);
        color = mix(color, vec3(1.), max(rim*.92, (1. - chrome)*smoothstep(.97, 1.14, tone)));
        float alpha = ragged * alive * smoothstep(0., .07, along) * mix(.7, 1., max(rim, along));
        if (alpha < .01) discard;
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(shape, material);
  mesh.name = name;
  mesh.renderOrder = 4;
  parent.add(mesh);
  return {
    mesh, material,
    /** Sweep out quickly, hang for a moment, then break apart along the brush strokes. */
    play(age: number, time: number, still: boolean) {
      const { head, erode, flow } = material.uniforms;
      head.value = still ? 1 : Math.min(1, .22 + age * 3.4);
      erode.value = still ? age * .8 : Math.max(0, (age - .34) / .66);
      flow.value = still ? 0 : time * 2.6;
    },
  };
}

/** Repaint a vertex-coloured shape by brightness, from its darkest facet to its brightest. */
export function repaint(shape: BufferGeometry, tones: readonly [number, number, number]) {
  const colors = shape.getAttribute('color') as Float32BufferAttribute;
  const [dark, middle, bright] = tones.map(c => new Color(c));
  const c = new Color();
  for (let i = 0; i < colors.count; i++) {
    c.fromBufferAttribute(colors, i);
    const l = Math.min(1, Math.sqrt(.25 * c.r + .5 * c.g + .25 * c.b));
    if (l < .82) c.lerpColors(dark, middle, l / .82);
    else c.lerpColors(middle, bright, (l - .82) / .18);
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  return shape;
}

export function glow(parent: Object3D, color: number) {
  const shape = new CircleGeometry(1, 32);
  const tint = new Color(color), alpha: number[] = [];
  for (let i = 0; i < shape.getAttribute('position').count; i++) alpha.push(tint.r, tint.g, tint.b, i ? 0 : 1);
  shape.setAttribute('color', new Float32BufferAttribute(alpha, 4));
  const mesh = new Mesh(shape, new MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  }));
  mesh.renderOrder = 5;
  parent.add(mesh);
  return mesh;
}

// A jagged seam from z = 0 to z = 1 with side branches, ordered so that it can be drawn from
// its root. Widths are in metres across and in lengths along the seam.
export function crackLine(dark: number, hot: number, branches: number, spread: number) {
  const position: number[] = [], colors: number[] = [], index: number[] = [];
  const outer = new Color(dark), inner = new Color(hot);
  function segment(x0: number, z0: number, x1: number, z1: number, width: number, end: number, color: Color, y: number, alpha: number) {
    const k = position.length / 3;
    // Offset sideways in x only: the seam is much longer than it is wide.
    position.push(x0 - width, y, z0, x0 + width, y, z0, x1 - end, y, z1, x1 + end, y, z1);
    for (let i = 0; i < 4; i++) colors.push(color.r, color.g, color.b, alpha);
    index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  }
  let x = 0;
  for (let i = 0; i < branches; i++) {
    const z = i / branches, next = (i + 1) / branches;
    const to = i === branches - 1 ? 0 : .13 * Math.sin(i * 12.9898 + 1);
    segment(x, z, to, next, .2, .2, outer, 0, .9);
    segment(x, z, to, next, .055, .055, inner, .012, 1);
    for (const side of [-1, 1]) {
      const reach = spread * (.45 + .55 * Math.abs(Math.sin(i * 7.7 + side)));
      const mid = x + side * reach * .5, tip = x + side * reach;
      const bend = z + .5 / branches * Math.sin(i * 3.1 + side), last = z + (.9 + Math.sin(i * 5.3)) / branches;
      segment(x, z, mid, bend + .4 / branches, .1, .06, outer, .004, .82);
      segment(mid, bend + .4 / branches, tip, last, .06, .008, outer, .004, .82);
      if (i % 2 === 0) segment(x, z, mid, bend + .4 / branches, .03, .006, inner, .014, .9);
    }
    x = to;
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(position, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colors, 4));
  shape.setIndex(index);
  return shape;
}

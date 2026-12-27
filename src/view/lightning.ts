import {
  DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, ShaderMaterial, Vector3,
} from 'three';
import type { Object3D } from 'three';

export const thunderGold = 0xffca32;

// View-space wedges with asymmetric facets, a white core and an amber penumbra.
const capacities = {
  'lightning-strike': 56, 'electric-current': 28, 'electric-perimeter': 128,
  'lightning-landing': 160, 'lightning-flight': 52,
};

export function lightning(parent: Object3D, name: keyof typeof capacities) {
  const capacity = capacities[name];
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([0,-1,0, 1,-1,0, 1,1,0, 0,1,0], 3));
  geometry.setIndex([0,1,2, 0,2,3]);
  const starts = new InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage);
  const ends = new InstancedBufferAttribute(new Float32Array(capacity * 3), 3).setUsage(DynamicDrawUsage);
  geometry.setAttribute('startWidth', starts);
  geometry.setAttribute('endpoint', ends);
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { power: { value: 1 } },
    vertexShader: `
      attribute vec4 startWidth;
      attribute vec3 endpoint;
      varying vec3 line;
      void main() {
        vec3 a = (modelViewMatrix * vec4(startWidth.xyz,1.)).xyz;
        vec3 b = (modelViewMatrix * vec4(endpoint,1.)).xyz;
        float span = length(b.xy - a.xy);
        vec2 dir = span > 0.0001 ? (b.xy - a.xy) / span : vec2(1.,0.);
        float width = startWidth.w;
        float along = mix(-width, span+width, position.x);
        vec2 xy = a.xy + dir*along + vec2(-dir.y,dir.x)*position.y*width;
        line = vec3(along/width, position.y, span/width);
        gl_Position = projectionMatrix * vec4(xy,mix(a.z,b.z,position.x),1.);
      }`,
    fragmentShader: `
      uniform float power;
      varying vec3 line;
      void main() {
        float u=clamp(line.x/max(line.z,.01),0.,1.);
        float d=abs(line.y) + abs(line.x-clamp(line.x,0.,line.z))*.86;
        float w=mix(.68,.35,u);
        float aa=clamp(fwidth(d)*.52,.025,.25);
        float core=1.-smoothstep(.13-aa,.13+aa,abs(line.y+.09)+d*.19);
        float arc=1.-smoothstep(w-aa,w+aa,d);
        vec3 ink=mix(vec3(.98,.49,.04),vec3(1.,.81,.17),step(-.12,line.y));
        ink=mix(ink,vec3(1.,.99,.81),core);
        gl_FragColor=vec4(ink,power*max(arc,.24*(1.-smoothstep(.2,1.,d))));
      }`,
  });
  const root = new Mesh(geometry, material);
  root.name = name;
  root.frustumCulled = false;
  root.visible = false;
  parent.add(root);
  let count = 0;
  function link(a: Vector3, b: Vector3, width: number) {
    starts.setXYZW(count, a.x, a.y, a.z, width);
    ends.setXYZ(count++, b.x, b.y, b.z);
  }
  const a = new Vector3(), b = new Vector3();
  function arc(from: Vector3, to: Vector3, steps: number, width: number, jitter: number, seed: number) {
    a.copy(from);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      b.lerpVectors(from, to, t);
      if (i < steps) {
        const phase = seed * 7.43 + i * 19.73;
        b.x += Math.sin(phase * 2.7) * jitter;
        b.y += Math.cos(phase * 3.19) * jitter * 0.62;
        b.z += Math.cos(phase * 5.13) * jitter;
      }
      link(a,b,width * (1 - 0.34 * t));
      a.copy(b);
    }
  }
  function finish(power = 1) {
    root.visible = power > 0 && count > 0;
    material.uniforms.power.value = power;
    geometry.instanceCount = count;
    count = 0;
    starts.needsUpdate = ends.needsUpdate = true;
  }

  const p = new Vector3(), q = new Vector3(), branch = new Vector3();
  // A single descending channel with two unequal side forks and a contact star.
  function strike(time: number, age: number, still: boolean, heavy: boolean) {
    const seed = still ? 0 : Math.floor(time * 11);
    const height = still ? 2.8 : heavy ? 7.6 : 6.2;
    const width = (heavy ? .49 : .39) * (1 - age * 0.64);
    p.set(0,0,0);
    for (let i = 1; i <= 5; i++) {
      const angle = seed + i * 2.38;
      q.set(0.61 * Math.sin(angle), height * i / 5, 0.4 * Math.cos(angle));
      arc(p,q,1,width*(.8+.1*i),0,angle);
      if (i === 2 || i === 4) {
        branch.set(q.x + (i === 2 ? 1 : -1) * 0.84, q.y - height * 0.23, q.z + 0.54);
        arc(q,branch,3,width*.42,.25,angle+2);
      }
      p.copy(q);
    }
    p.set(0,0,0);
    for (let i = 0; i < 7; i++) {
      const angle = seed + i * 6.28 / 7;
      q.set(Math.sin(angle) * 0.82, 0.1 + i % 3 * 0.24, Math.cos(angle) * 0.82);
      arc(p,q,1,width*.42,0,angle);
    }
    finish((still ? 0.58 : 1) * Math.min(1, (1 - age) * 2));
  }

  function current(time: number, radius: number) {
    const frame = Math.floor(time * 15);
    for (let i = 0; i < 4; i++) {
      const angle = time * 3 + i * Math.PI / 2;
      const level = 0.21 + i % 2 * 0.52;
      p.set(Math.sin(angle) * radius, level * radius, Math.cos(angle) * radius);
      q.set(Math.sin(angle + 1.34) * radius, (level + 0.92) * radius, Math.cos(angle + 1.34) * radius);
      arc(p,q,7,0.129,0.21 * radius,frame + i);
    }
    finish(0.94);
  }

  function field(time: number, radius: number, power: number) {
    const frame = Math.floor(time * 14);
    const count = 32;
    p.set(0,0.09,radius);
    for (let i = 1; i <= count; i++) {
      const angle = 2 * Math.PI * i / count;
      const r = radius + (i === count ? 0 : .19 * Math.sin(i * 2.47 + frame));
      q.set(Math.sin(angle) * r, 0.09, Math.cos(angle) * r);
      link(p,q,.195);
      if (i % 4 === 0) {
        branch.copy(q).multiplyScalar(0.52 + 0.26 * Math.sin(i * 4.7 + frame));
        branch.y = 0.18 + 0.2 * (i % 3);
        arc(q,branch,3,.127,.25,i + frame);
      }
      p.copy(q);
    }
    finish(power);
  }

  function erupt(time: number, radius: number, age: number, still: boolean) {
    const frame = still ? 0 : Math.floor(time * 18);
    for (let i = 0; i < 11; i++) {
      const angle = i * 2.4;
      const x = Math.sin(angle), z = Math.cos(angle);
      const reach = radius * (0.52 + (i % 3) * 0.22);
      p.set(x * 0.24,0.1,z * 0.24);
      q.set(x * reach,0.13,z * reach);
      arc(p,q,3,.18,.22,frame+i);
      const height = (i % 2 ? 1.36 : 2.65) * (still ? 0.45 : 1 - age * 0.58);
      branch.set(q.x + x * 0.42,height,q.z + z * 0.42);
      arc(q,branch,3,i % 2 ? .16 : .28,.32,frame-i);
    }
    finish((still ? 0.6 : 1) * (1 - age));
  }

  function flight(time: number, front: number, length: number) {
    const frame = Math.floor(time * 24);
    p.set(0,0.88,front);
    q.set(0,0.81,-length);
    arc(p,q,6,.64,.29,frame);
    for (const side of [-1,1]) {
      q.set(side * 0.55,0.8,-length * 0.85);
      arc(p,q,5,.19,.28,frame+side);
      q.set(side * 0.46,0.88,front - 0.82);
      arc(p,q,4,0.22,0.07,frame + side);
    }
    finish();
  }

  return { root, strike, current, field, erupt, flight, dispose() {
    geometry.dispose();
    material.dispose();
  } };
}

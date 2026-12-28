import {
  DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, ShaderMaterial,
} from 'three';

const shared = `
  uniform float time;
  varying vec4 band;   // along, across, strand, how much this part faces the camera
  varying vec3 look;   // length in metres, opacity, seed
`;

// Three strands coil around the flight line. The fourth is the flat, bright head.
const trailVertex = shared + `
  attribute vec4 place;  // x, y, z, yaw
  attribute vec4 shape;  // length, girth, opacity, seed
  void main() {
    float t=position.x, u=position.y, strand=position.z;
    vec3 p;
    float facing=1.;
    if (strand > 2.5) {
      p=vec3(u*.78, .05, .3-1.42*t)*(.6+.4*shape.y);
    } else {
      float turn=strand*2.0944+shape.w+t*shape.x*2.15-time*9.;
      float swell=smoothstep(0.,.34,t)*(1.-.5*t);
      float r=shape.y*(.05+(strand>1.5?.3:.47)*swell);
      float width=shape.y*(strand>1.5?.34:.84)*pow(max(0.,sin(3.1416*min(1.,.04+t*.96))),.55);
      float drift=shape.y*.2*t*sin(t*6.-time*8.+shape.w);
      p=vec3(drift+r*cos(turn), r*sin(turn), -.12-t*shape.x+u*width*.5);
      facing=sin(turn)*.5+.5;
    }
    float c=cos(place.w), s=sin(place.w);
    p=vec3(p.x*c+p.z*s, p.y, p.z*c-p.x*s)+place.xyz;
    band=vec4(t,u,strand,facing);
    look=vec3(shape.x,shape.z,shape.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;

// Free strokes: spirals while charging, and the front that leaves with the volley.
const strokeVertex = shared + `
  attribute vec4 place;  // x, y, z, yaw
  attribute vec4 shape;  // span, start radius, end radius, rise
  attribute vec4 style;  // width, opacity, how far its tip has travelled, seed
  void main() {
    float t=position.x, u=position.y;
    // Travel 0 to 1.6 slides a short stroke along the arc. It stays pointed at both ends.
    float end=min(1.,style.z), start=style.z > 2. ? 0. : max(0.,style.z-.6);
    float s=mix(start,end,t);
    float a=place.w+shape.x*(s-.5);
    float width=style.x*(end-start)/(style.z > 2. ? 1. : .6)*pow(max(0.,sin(3.1416*pow(t,1.5))),.8);
    float r=mix(shape.y,shape.z,s)+u*width*.42;
    vec3 p=place.xyz+vec3(sin(a)*r, shape.w*s*s+u*width*.3, cos(a)*r);
    band=vec4(1.-t,u,style.w,.5+.5*u);
    look=vec3(abs(shape.x)*max(shape.y,shape.z)*(end-start),style.y,style.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;

const ink = shared + `
  float hash(vec2 v) { return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 v) {
    vec2 i=floor(v), f=fract(v);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
  }
  // Long fibres run with the stroke. They tear its edges and open gaps towards the tail.
  vec4 fibre(float wear, float glow) {
    float s=band.x*look.x;
    float broad=noise(vec2(band.y*2.3+look.z*5.+band.z*7., s*1.25+time*4.));
    float fine=noise(vec2(band.y*8.+band.z*3., s*.85+time*5.+look.z));
    float cut=1.-abs(band.y)+(broad-.5)*.95+(fine-.5)*.42-.13-wear;
    float body=smoothstep(0.,.13,cut);
    vec3 tint=mix(vec3(.03,.46,.40),vec3(.16,.80,.58),band.w);
    tint=mix(tint,vec3(.47,.97,.74),smoothstep(.42,.72,broad+.2*band.w));
    tint=mix(tint,vec3(.93,1.,.93),max(glow,smoothstep(.66,.84,fine)*band.w*.85));
    return vec4(tint,body*mix(.55,.96,band.w));
  }
`;

const trailFragment = ink + `
  void main() {
    if (band.z > 2.5) {
      // A diving swift: a slim body and two swept wings, with a soft bloom behind them.
      float x=abs(band.y), y=band.x;
      float lead=.13+.62*x+.34*x*x;
      float back=lead+.31*(1.-x)*(.72+.28*sin(x*19.));
      float wing=min(min(y-lead,back-y),.98-x);
      float body=min(.15*min(1.,y*4.6)-x-.13*max(0.,y-.3),y-.01);
      float shape=max(wing,body);
      float edge=clamp(fwidth(shape),.006,.05);
      float solid=smoothstep(-edge,edge,shape);
      float bloom=exp(-7.*length(vec2(x*.8,(y-.34)*1.25)));
      vec3 tint=mix(vec3(.38,.98,.70),vec3(.95,1.,.93),smoothstep(.01,.07,shape));
      gl_FragColor=vec4(tint,look.y*max(solid,.62*bloom));
      return;
    }
    float t=band.x;
    vec4 c=fibre(.86*smoothstep(.42,1.,t),.9*(1.-smoothstep(.0,.3,t)));
    // The thin strand carries a yellow-green glint through the teal.
    if (band.z > 1.5) c.rgb=mix(c.rgb,vec3(.82,1.,.42),.6*smoothstep(.12,.4,t));
    gl_FragColor=vec4(c.rgb,c.a*look.y*(1.-.45*t));
  }`;

const strokeFragment = ink + `
  void main() {
    vec4 c=fibre(.5*smoothstep(.45,1.,band.x),.8*band.w*(1.-smoothstep(.1,.55,band.x)));
    gl_FragColor=vec4(c.rgb,c.a*look.y);
  }`;

// Every stroke of one kind shares a draw call. Refill only the records in use.
function layer(parent: Group, name: string, strands: number, capacity: number, attributes: string[],
  vertexShader: string, fragmentShader: string) {
  const steps = 44;
  const across = [-1, -0.5, 0, 0.5, 1];
  const points: number[] = [], indices: number[] = [];
  for (let strand = 0; strand < strands; strand++) {
    for (let i = 0; i <= steps; i++) {
      for (const [j, u] of across.entries()) {
        const k = points.length / 3;
        points.push(i / steps, u, strand);
        const b = k - across.length;
        if (i && j) indices.push(b - 1, b, k, k, k - 1, b - 1);
      }
    }
  }
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  const buffers = attributes.map(key => {
    const buffer = new InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    geometry.setAttribute(key, buffer.setUsage(DynamicDrawUsage));
    return buffer;
  });
  const uniforms = { time: { value: 0 } };
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 2;
  parent.add(mesh);
  let count = 0;
  return {
    add(...values: number[]) {
      if (count >= capacity) return;
      buffers.forEach((buffer, i) => buffer.set(values.slice(i * 4, i * 4 + 4), count * 4));
      count++;
    },
    finish(time: number) {
      uniforms.time.value = time;
      mesh.visible = count > 0;
      geometry.instanceCount = count;
      if (count) {
        for (const buffer of buffers) {
          buffer.clearUpdateRanges();
          buffer.addUpdateRange(0, count * 4);
          buffer.needsUpdate = true;
        }
      }
      count = 0;
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}

export function windCurrents(parent: Group) {
  const trails = layer(parent, 'Aero trail', 4, 16, ['place', 'shape'], trailVertex, trailFragment);
  const strokes = layer(parent, 'Aero current', 1, 24, ['place', 'shape', 'style'], strokeVertex, strokeFragment);
  return {
    trail(x: number, y: number, z: number, yaw: number, length: number, girth: number, opacity: number, seed: number) {
      trails.add(x, y, z, yaw, length, girth, opacity, seed);
    },
    stroke(at: { x: number; y: number; z: number; yaw: number },
      arc: { span: number; from: number; to: number; rise: number },
      style: { width: number; opacity: number; travel: number; seed: number }) {
      strokes.add(at.x, at.y, at.z, at.yaw, arc.span, arc.from, arc.to, arc.rise,
        style.width, style.opacity, style.travel, style.seed);
    },
    finish(time: number) {
      trails.finish(time);
      strokes.finish(time);
    },
    dispose() {
      trails.dispose();
      strokes.dispose();
    },
  };
}

import { Mesh, PlaneGeometry, ShaderMaterial } from 'three';

// Six folded diamonds share a perimeter that fills once over the channel.
export interface SealStyle { folds: number; deep: readonly [number, number, number]; bright: readonly [number, number, number] }
const frostStyle: SealStyle = { folds: 6, deep: [.045, .39, .95], bright: [.45, .96, 1] };

// Other elements reuse the seal with their own colors and number of points.
export function frostSeal(awakened = false, style = frostStyle) {
  const sector = 2 * Math.PI / style.folds;
  const material = new ShaderMaterial({
    defines: awakened ? { AWAKENED: 1 } : {},
    transparent: true, depthWrite: false,
    uniforms: { charge: { value: 0 }, sector: { value: sector }, deep: { value: style.deep }, bright: { value: style.bright } },
    vertexShader: `
      varying vec2 point;
      void main() {
        point = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 point;
      uniform float charge, sector;
      uniform vec3 deep, bright;
      void main() {
        float r = length(point);
        float a = atan(point.y,point.x+.00001);
        float turn = mod(a+.5*sector,sector)-.5*sector;
        vec2 s = r * vec2(cos(turn),abs(sin(turn)));
        #ifdef AWAKENED
        float trunk=max(s.y,s.x-.83);
        float branches=min(abs(s.x-s.y-.41),abs(s.x-s.y-.62));
        float twig=max(branches,s.y-.135);
        float pointEdge=abs(abs(s.x-.84)*.77+s.y-.09);
        float edge=min(trunk,min(twig,pointEdge));
        float aa=clamp(fwidth(r),.008,.035);
        float line=1.-smoothstep(.009,.015+aa,edge);
        float ice=max(0.,1.-r);
        gl_FragColor=vec4(mix(vec3(.12,.53,.93),vec3(.84,1.,1.),line),
          charge*(line+.5*ice+.23*(1.-smoothstep(.01,.08,edge))));
        #else
        float outer = abs(s.x-.49)*.51 + s.y - .201;
        float inset = abs(s.x-.62)*.56 + s.y - .105;
        float spine = max(s.y,abs(s.x-.33)-.18);
        float gem = abs(s.x-.49)*.8 + abs(s.y-.2) - .053;
        float border = min(min(abs(outer),abs(inset)),min(spine,abs(gem)));
        float aa = clamp(fwidth(r),.008,.035);
        float line = 1.-smoothstep(.006,.014+aa,border);
        float fill = step(outer,0.)*step(0.,inset);
        float progress = step(fract(.25-a/6.283185),charge);
        float rim = 1.-smoothstep(.009,.019+aa,abs(r-.942));
        float light = max(line,rim*progress);
        float glow = .45*(1.-smoothstep(.01,.11,border));
        float opacity = max(max(rim*.34,light),max(.39*fill,glow));
        vec3 tint = mix(deep,bright,light);
        tint += vec3(.42,.08,.04)*max(progress*rim,charge*line);
        gl_FragColor = vec4(tint,opacity*min(1.,charge*13.));
        #endif
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(2,2),material);
  mesh.name = awakened ? 'Frost domain' : 'Galacier seal';
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = .085;
  return mesh;
}

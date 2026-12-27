// The ground pass uses metres. The second pass projects the tail in camera space so that a
// short firebolt and a steep falling arrow both point along their actual flight paths.
export const fireVertex = `
  attribute vec3 anchor, tail;
  attribute vec4 params;
  varying vec2 p, ground;
  varying vec4 effect;
  void main() {
    effect = params;
    float size = params.x;
    vec2 q = position.xy;
    #ifdef ON_FLOOR
      p = q * (size + 1.65);
      vec3 at = anchor + vec3(p.x, 0., p.y);
      ground = at.xz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.);
    #else
      vec4 at = modelViewMatrix * vec4(anchor, 1.);
      vec2 trail = (modelViewMatrix * vec4(tail, 0.)).xy;
      float span = length(trail);
      vec2 along = span > 0.0001 ? trail / span : vec2(0., 1.);
      p = q;
      // Projectiles have their head at zero, with extra space above it for the trail.
      if (params.y < 1.5) p.y += .5 * min(3.,span/size) * (q.y + 1.);
      at.xy += size * along.yx * vec2(1.,-1.) * q.x;
      if (params.y < 1.5) at.xy += along * p.y * size;
      else at.xy += along * q.y * size + trail * (.5 + .5 * q.y);
      gl_Position = projectionMatrix * at;
    #endif
  }`;

// A few hard planes, a pale leading edge and a short penumbra replace layered noise.
const fireMath = `
  varying vec2 p;
  varying vec4 effect;
  uniform float time;
  float band(float x, float w) { return 1.-smoothstep(0., w, abs(x)); }
  float blade(float x) { return max(0., min(x * 2.8, (1.-x)*1.55)); }
  vec4 flame(float distanceToEdge, float ridge, float fade) {
    float aa = clamp(fwidth(distanceToEdge),.012,.073);
    float core = 1.-smoothstep(-aa,aa,distanceToEdge);
    vec3 ink = mix(vec3(.82,.16,.044),vec3(1.,.43,.055),smoothstep(.02,.15,ridge));
    ink = mix(ink,vec3(1.,.73,.19),smoothstep(.43,.51,ridge));
    ink = mix(ink,vec3(1.,.96,.72),smoothstep(.8,.94,ridge));
    return vec4(ink,fade * max(core, .24 * band(max(0.,distanceToEdge),.21)));
  }
`;

export const fireFloor = fireMath + `
  varying vec2 ground;
  uniform vec2 bounds;
  void main() {
    if (any(greaterThan(abs(ground),bounds))) discard;
    float radius=effect.x, kind=effect.y, age=effect.z;
    float r=length(p), d=r-radius, a=atan(p.y,p.x+.00001);
    if (kind > 1.5) {
      // A single target outline stays at the actual impact radius until the last volley.
      float pulse=kind>2.5 ? age : max(0.,age);
      float notch=abs(fract(a*1.90986+.5)-.5);
      float rim=band(d+.06+.3*max(0.,1.-notch*6.),.105);
      float impact=band(r-radius*min(1.,pulse*2.8),.24)*(1.-pulse)*step(.001,pulse);
      gl_FragColor=vec4(mix(vec3(1.,.32,.04),vec3(1.,.87,.44),impact),
        effect.w * max(max(rim,impact),.14*band(d,.85)));
      return;
    }
    if (kind < .5) {
      // Six-point seal under the caster and separated blades rotating around the edge.
      if (r < 1.37) {
        float angle=mod(a+time*.26+.523599,1.047198)-.523599;
        float edge=r*(cos(angle)+abs(sin(angle))*.97);
        float mark=min(abs(edge-1.24),abs(r-.58));
        gl_FragColor=vec4(1.,.58,.095,.94*band(mark,.094)+.18*band(mark,.21));
        return;
      }
      float u=fract((a-time*1.44)*.95493);
      float w=blade(u*1.11)*(.31+.11*age);
      float side=d+.09-.52*u*u+.12*abs(u-.5);
      float cut=min(abs(side)-w,abs(side+.33)-.12*blade(u*1.5-.27));
      gl_FragColor=flame(cut,.88-abs(side+.065)*3.3-.32*u,1.);
      return;
    }
    // Hot tips ride the simulated wave; short alternating tails point back to its centre.
    float span=min(4.3,radius*.56);
    if (d < -span-.22 || d>.1) discard;
    float sector=(a/6.283185+.5)*28.;
    float id=floor(sector);
    float u=-d/span*(1.+.68*mod(id,2.));
    float side=fract(sector)-.5 + (.1-.38*u)*sin(id*12.7) + .09*abs(u-.4);
    float w=.39*blade(u);
    float cut=max(abs(side)-w,max(-u,u-1.));
    gl_FragColor=flame(cut,1.24-1.42*u-abs(side+.04)*2.6,1.);
  }`;

export const fireParticle = fireMath + `
  void main() {
    float kind=effect.y, life=effect.z;
    if (kind > 3.5) {
      gl_FragColor=vec4(1.,.77,.28,life*band(abs(p.x)+abs(p.y),1.));
      return;
    }
    if (kind > 2.5) {
      float a=atan(p.y,p.x+.0001);
      float ray=1.-2.*abs(fract(a*1.27324)-.5);
      float r=length(p);
      float outer=(.36+.57*ray*ray)*(.51+.49*min(1.,life*4.));
      float cut=max(r-outer,life*1.08-r);
      gl_FragColor=flame(cut,1.44-r*1.76-life,1.-life);
      return;
    }
    if (kind > 1.5) {
      float u=(p.y+1.)*.5;
      float s=p.x+.32*u*sin(time*9.+effect.w+u*4.);
      gl_FragColor=flame(abs(s)-.59*blade(u),1.-u-abs(s),life);
      return;
    }
    float x=abs(p.x), y=p.y;
    if (kind > .5) {
      // Wide swept barbs, a diamond core and split fletching. The tip is at the hit sample.
      float head=max(x-y*.62,y-.67-x*.77);
      float tail=min(max(x-.115, -y),abs(x-.36*max(0.,y-1.6))-.19*blade((y-1.55)/2.1));
      float cut=max(min(head,tail),y-3.62);
      gl_FragColor=flame(cut,1.36-x*1.96-y*.26,life);
      return;
    }
    float u=(y+.44)/4.28;
    float side=p.x+.13*u*sin(time*13.+u*7.);
    float w=max(0.,min(3.*u,.86-1.36*u));
    float cut=abs(side)-w;
    cut=min(cut,abs(abs(side)-.31-.56*u)-.32*blade(u*1.37));
    cut=min(cut,abs(side+.14)-.32*blade(u));
    cut=max(cut,max(-u,u-1.));
    gl_FragColor=flame(cut,1.46-u*2.46-abs(side)*1.45,life);
  }`;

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

const fireMath = `
  varying vec2 p;
  varying vec4 effect;
  uniform float time;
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
  float billow(vec2 v) {
    return noise(v)*.57 + noise(v*2.13+4.)*.29 + noise(v*4.7-8.)*.14;
  }
  float band(float x, float w) { return 1.-smoothstep(0.,w,abs(x)); }
  vec3 heat(float h) {
    vec3 c = mix(vec3(.73,.065,.012),vec3(1.,.345,.018),smoothstep(0.,.43,h));
    c = mix(c,vec3(1.,.82,.12),smoothstep(.38,.77,h));
    return mix(c,vec3(1.,1.,.85),smoothstep(.72,1.,h));
  }
`;

export const fireFloor = fireMath + `
  varying vec2 ground;
  uniform vec2 bounds;
  void main() {
    if (any(greaterThan(abs(ground),bounds))) discard;
    float radius=effect.x, kind=effect.y, age=effect.z;
    float r=length(p), d=r-radius;
    if (d > 1.6) discard;
    float a=atan(p.y,p.x+.00001);
    if (kind > 1.5) {
      // A rotating eight-point seal primes both volleys. The spokes flare on contact.
      float theta=a+time*.58;
      float petal=abs(sin(theta*4.));
      float lines=band(d,.095)+.68*band(d+.27,.068)
        +band(d+.4+.36*petal,.078)*(.55+.42*cos(theta*8.));
      float stars=band(petal*.76+abs(d+.16)-.31,.08);
      float rune=band(d+1.12+.58*abs(sin(4.*(a-time*.4))),.097);
      float sigil=max(lines,max(stars,.75*rune));
      float before=smoothstep(-1.,0.,age);
      float impact=age<0.?0.:1.-age;
      float n=billow(p*2.6+vec2(.2,time*1.2));
      float crack=band(sin(a*6.+noise(p*2.)*3.2+r*1.8),.16);
      float lava=impact*(crack*.85+band(r-3.6*sqrt(1.-impact)+.5*n,.56)) * (1.-smoothstep(2.6,3.3,r));
      float h=max(sigil*(.64+.33*before),lava);
      float light=band(d,.73)*.48 + band(r,3.5)*(.24+.5*impact);
      float fade=effect.w;
      gl_FragColor=vec4(heat(h+.22*impact),fade*min(1.,light+h*1.3));
      return;
    }
    if (kind < .5) {
      // One fine seal close to the feet. The detached flame can grow without obscuring it.
      float theta = a + time*.33;
      float sector = mod(theta + .523599, 1.047198) - .523599;
      vec2 cell = r * vec2(cos(sector), sin(sector));
      float node = length(cell - vec2(1.06, 0.));
      float width = clamp(fwidth(r), .022, .095);
      float rings = min(abs(r-1.31), abs(r-.62));
      float triangle = abs(r*cos(mod(theta,2.094395)-1.047198)-.53);
      float etch = min(rings, min(abs(r-1.06), triangle));
      etch = min(max(etch, .17-node), abs(node-.14));
      float marks = max(abs(r-1.2)-.038, abs(sin(sector*18.))*.36);
      etch = min(etch, marks);
      float seal = (1.-smoothstep(.008, .027+width, etch))*.76;
      seal = max(seal,band(node,.085));
      float aura = .19*band(etch,.15);
      vec3 ink = mix(vec3(1.,.19,.015),vec3(1.,.65,.07),seal*.74);
      if (d < -.63) {
        gl_FragColor = vec4(ink, seal+aura);
        return;
      }

      // Swept, pointed tongues along the same narrow band, with a saffron core.
      float spin = a - time*1.28;
      float u = fract(spin*5./6.283185);
      float crest = sin(u*3.141593);
      float edge = d + .056*sin(6.*spin+time*2.) + .02*sin(14.*spin-time*3.);
      float w = .136+.075*sin(5.*spin)+.038*cos(9.*spin-time*2.)-.058*age;
      float tongue = abs(edge - .49*u*u + .072*sin(6.283185*u)) - .103*crest;
      float v = fract(u+.56);
      float flick = abs(edge + .36*v*v - .057*sin(6.283185*v)) - .093*sin(v*3.141593);
      float sdf = min(abs(edge)-w,min(tongue,flick));
      float fill = 1.-smoothstep(-.022,.033,sdf);
      float core = 1.-smoothstep(-.012,.033,abs(edge+.025)-.44*w+.013);
      vec3 flame = mix(vec3(1.,.24,.008),vec3(1.,.81,.105),core);
      float glow = .33*band(max(0.,sdf),.29);
      float alpha = max(fill,glow);
      gl_FragColor = vec4(mix(ink,flame,smoothstep(.0,.25,alpha)),max(alpha,seal+aura));
      return;
    }

    // Radial tongues share the expanding wavefront. Alternate longer flames with short sparks.
    float span = min(4.2, radius*.51);
    if (d < -span-.4 || d > .46) discard;
    float angle = a / 6.283185 + .5;
    float count = 36.;
    float id = floor(angle*count);
    float seed = hash(vec2(id, 4.3));
    float depth = (radius-r) / span;
    float u = fract(angle*count) - .5;
    float extent = .5 + .35*mod(id,2.) + .15*seed;
    float x = (depth - (1.-extent)) / extent;
    float along = clamp(x,0.,1.);
    float bend = (.12*sin(8.*along+id+time*6.)+.065*sin(14.*along+id))*sin(3.14159*along);
    float w = (.31+.08*seed)*pow(max(0.,sin(3.14159*along)),.61)*(.61+.56*along);
    float side = abs(u+bend);
    float cut = max(side-w, max(-x,x-1.));
    float aa = clamp(fwidth(u)*.68,.009,.068);
    float outer = 1.-smoothstep(-aa,aa,cut);
    float inner = (1.-smoothstep(-aa,aa,side-w*.5))*smoothstep(.15,.55,x);
    float fleck = length(vec2((u+.39-.03*sin(x*10.))*14.,(depth-.72)*6.));
    float opacity = max(outer, (1.-smoothstep(.53,1.,fleck))*step(.46,seed));
    vec3 flame = mix(vec3(1.,.22,.008),vec3(1.,.79,.08),inner);
    gl_FragColor=vec4(flame,max(opacity,.18*band(cut,.15)));
  }`;

export const fireParticle = fireMath + `
  void main() {
    float kind=effect.y, life=effect.z, seed=effect.w;
    float t=time+seed;
    if (kind > 3.5) {
      // Flecks use the same projected geometry as bolts, without sampling noise.
      float w=band(length(p),1.);
      gl_FragColor=vec4(heat(.52+w*.6),w*life);
      return;
    }
    if (kind > 2.5) {
      // Broad, uneven impact, with a short flash, a ragged expanding rim and a smoky finish.
      float r=length(p);
      float n=billow(p*4.3+seed+vec2(0.,-life*2.));
      float dist=r+.48*(.5-n);
      float front=.12+.56*sqrt(life);
      float ring=band(dist-front,.26);
      float h=(1.-smoothstep(front-.26,front+.14,dist))*(1.25-life*1.42+n*.55);
      h+=ring*(.36+.58*n)*(1.-life);
      float opacity=(1.-smoothstep(front,front+.2,dist))*(1.-life*life);
      vec3 color=mix(heat(h),vec3(.21,.13,.16),smoothstep(.47,.94,life+.3*(.5-n)));
      gl_FragColor=vec4(color,opacity*band(max(r-.72,0.),.28));
      return;
    }
    if (kind > 1.5) {
      // Wisps curl upwards. The shader keeps a soft ember glow just outside the flame.
      float y=p.y*.5+.5;
      vec2 q=vec2(p.x*2.3, y*3.6-t*4.);
      float curl=noise(q*.74+seed)-.5;
      float x=p.x+.47*y*sin(y*5.-t*6.)+curl*y*.93;
      float n=billow(q+vec2(curl*1.8,0.));
      float v=1.-abs(x)*1.36-y*1.04+(n-.5)*1.4;
      float base=smoothstep(.0,.19,y);
      float alpha=(smoothstep(-.1,.29,v)+.42*band(x,.9)*(1.-y))*base;
      gl_FragColor=vec4(heat(v+.11),life*min(1.,alpha)*band(max(abs(p.x)-.65,0.),.35)*(1.-smoothstep(.74,1.,y)));
      return;
    }
    bool arrow=kind>.5;
    float y=max(p.y,0.);
    float n=billow(vec2(p.x*3.2+seed,p.y*2.-t*9.));
    float x=abs(p.x+.12*y*(n-.5)+.044*y*sin(5.*y-11.*t));
    float taper=1.-smoothstep(.0,4.,y);
    float head=length(p*vec2(1.,1.04))+.26*(.5-n);
    float core=1.-smoothstep(.16,.62,head);
    float streak=taper-x*(arrow?4.8:2.13)+(n-.5)*.69;
    streak*=smoothstep(-.16,.1,p.y);
    float h=max(core*1.29,streak);
    if (arrow) {
      float tip=clamp((p.y+.67)*1.16,0.,1.);
      float point=(1.-smoothstep(.39*tip,.39*tip+.095,abs(p.x)))*step(-.67,p.y)
          *(1.-smoothstep(-.17,.04,p.y-abs(p.x)*.92));
      h=max(streak*.68,max(point,band(x,.12)*taper*step(-.33,p.y)));
    }
    float aura=band(length(vec2(p.x,min(p.y,0.))),1.) * taper;
    float alpha=min(1.,smoothstep(.03,.3,h)+.54*aura);
    if (arrow) alpha*=smoothstep(-.87,-.56,p.y);
    gl_FragColor=vec4(heat(h),alpha*(1.-smoothstep(3.25,4.,y))*life);
  }`;

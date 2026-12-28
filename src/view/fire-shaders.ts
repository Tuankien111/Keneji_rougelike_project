// The ground pass uses metres. The second pass projects the tail in camera space so that a
// short firebolt and a steep falling arrow both point along their actual flight paths.
export const fireVertex = `
  attribute vec3 anchor, tail;
  attribute vec4 params;
  varying vec2 p, ground;
  varying vec4 effect;
  varying float reach;
  void main() {
    effect = params;
    reach = 1.;
    float size = params.x;
    vec2 q = position.xy;
    #ifdef ON_FLOOR
      p = q * (size + 1.65);
      vec3 at = anchor + vec3(p.x, 0., p.y);
      ground = at.xz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.);
    #else
      if (params.y > 7.5) {
        // Burning circles an enemy, so its near side passes in front of the body.
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(anchor + size*vec3(p.x,0.,p.y),1.);
        return;
      }
      vec4 at = modelViewMatrix * vec4(anchor, 1.);
      vec2 trail = (modelViewMatrix * vec4(tail, 0.)).xy;
      float span = length(trail);
      vec2 along = span > 0.0001 ? trail / span : vec2(0., 1.);
      p = q;
      // Projectiles have their head at zero, with extra space above it for the trail.
      bool flying = params.y < 2.5;
      float stretch = min(abs(params.y-1.) < .5 ? 4.6 : 3., span/size);
      if (flying) p.y += .5 * stretch * (q.y + 1.);
      reach = 1. + stretch;
      at.xy += size * along.yx * vec2(1.,-1.) * q.x;
      if (flying) at.xy += along * p.y * size;
      else at.xy += along * q.y * size + trail * (.5 + .5 * q.y);
      // Hit strokes stay readable over the enemy they belong to.
      if (params.y > 5.5) at.z += 1.8;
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

// Flat colour bands with hard edges: red rim, orange body, amber core.
const flameInk = `
  varying float reach;
  vec4 paint(float d, float core, float glow) {
    float aa=clamp(fwidth(d),.006,.05);
    float fill=1.-smoothstep(-aa,aa,d);
    vec3 c=mix(vec3(.90,.07,.02),vec3(1.,.31,.02),smoothstep(.015,.05,-d));
    c=mix(c,vec3(1.,.71,.05),smoothstep(-aa,aa,core));
    c=mix(c,vec3(1.,.95,.58),smoothstep(.055,.11,core));
    float halo=glow*exp(-9.*max(d,0.));
    return vec4(mix(vec3(1.,.33,.03),c,fill),max(fill,halo));
  }
  vec4 over(vec4 top, vec4 under) {
    float a=top.a+under.a*(1.-top.a);
    return vec4((top.rgb*top.a+under.rgb*under.a*(1.-top.a))/max(a,.001),a);
  }
  // An arc from a rounded, lumpy head to a pointed tail. x is the distance, y the amber core.
  vec2 lick(vec2 q, float radius, float start, float len, float thick, float seed) {
    float v=mod(start-atan(q.y,q.x+.00001),6.283185)/len;
    float n=noise(vec2(v*5.+seed,seed*3.));
    float w=thick*pow(max(0.,sin(3.1416*pow(min(v,1.),.62))),.75)*(.62+.8*n)-.014;
    float off=length(q)-radius-thick*.7*(n-.5);
    float jag=noise(vec2(v*13.+seed,off*16.+seed));
    return vec2(abs(off)-w, w*.62-abs(off+.12*thick)-.075*jag*thick*6.);
  }
  vec2 join(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

  vec4 shot() {
    float y=p.y, ax=abs(p.x);
    float k=clamp((y+.3)/(reach+.1),0.,1.);
    // A swept spearhead with its shaft buried in the flame.
    float head=max((ax-.42*(y+.96)/.92)*.9,(y+.44-1.15*ax)*.66);
    head=min(head,max(ax-.06,abs(y)-.5));
    vec4 tip=paint(head,-head,0.);
    tip.rgb=mix(vec3(1.,.72,.06),vec3(1.,.98,.72),smoothstep(.02,.12,-head));
    // The flame wraps the shoulders, then pinches into one waving tail.
    float x=p.x-.17*smoothstep(.2,1.4,y)*sin(y*3.1-time*15.);
    float rim=1.+.2*sin(y*6.5-time*23.+sign(x)*1.4);
    float w=.5*smoothstep(-.4,.05,y)*(1.-smoothstep(.12,.52,k))*rim+.11*smoothstep(0.,.3,y)*(1.-k);
    float body=abs(x)-w+.05*smoothstep(.45,1.,k);
    // Curls peel off both shoulders. Red shows between them.
    float n=noise(vec2(x*3.,y*2.4-time*15.));
    float swirl=sin(y*4.6-time*19.+abs(x)*8.+n*2.4)-.3-.9*k;
    vec4 flame=paint(body,min(-body-.07,swirl*.13),.4*smoothstep(-.7,.1,y)*(1.-smoothstep(.6,1.,k)));
    flame.rgb=mix(flame.rgb*vec3(1.,.72,.8),flame.rgb,smoothstep(.0,.02,min(-body-.07,swirl*.13)));
    return over(tip,flame);
  }

  // The Dash arrow: a white leaf blade, a pressure wave and two flames coiled round its path.
  vec4 lance() {
    float y=p.y, ax=abs(p.x);
    float k=clamp((y+.2)/(reach+.2),0.,1.);
    float leaf=ax-.215*pow(max(0.,sin(3.1416*pow(clamp((y+.99)/1.08,0.,1.),.8))),.85)+.004;
    vec4 blade=paint(leaf,-leaf,.6*smoothstep(-1.,-.8,y)*(1.-smoothstep(-.1,.5,y)));
    blade.rgb=mix(vec3(1.,.77,.12),vec3(1.,1.,.94),smoothstep(.012,.05,-leaf));
    // Two swept barbs give the blade the silhouette of an arrow.
    float barb=max(abs(y+.52-1.15*ax-.35*ax*ax)-.17*(1.-ax/.66),ax-.66)*.7;
    vec4 wave=paint(barb,-barb-.012,0.);
    vec4 back=vec4(0.), front=vec4(0.);
    for (int i=0;i<2;i++) {
      float turn=y*2.75-time*21.+float(i)*3.1416;
      float a=.4*smoothstep(-.35,.45,y)*(1.-.5*k);
      float w=.25*smoothstep(-.5,.12,y)*pow(1.-k,.72)*(.82+.4*noise(vec2(y*3.4-time*14.,float(i)*7.)))-.012;
      float slope=a*2.75*cos(turn);
      float d=(abs(p.x-a*sin(turn))-w)/sqrt(1.+slope*slope*.7);
      float jag=.12*noise(vec2(p.x*7.,y*3.-time*16.));
      float glow=.42*smoothstep(-.7,.1,y)*(1.-smoothstep(.5,.95,k));
      // Each flame dims as it passes behind the other.
      float core=-d-jag-mix(.13,.015+.03*k,smoothstep(-.7,.6,cos(turn)));
      if (cos(turn) > 0.) front=over(front,paint(d,core,glow));
      else back=over(back,paint(d,core,glow));
    }
    return over(blade,over(wave,over(front,back)));
  }

  vec4 slash(float life, float seed) {
    vec2 q=vec2(p.x,p.y+.2);
    float grow=smoothstep(-.12,.3,life), melt=smoothstep(.36,1.,life);
    float len=3.9*grow*(1.-.72*melt);
    vec2 f=lick(q,.56+.1*life,3.4-3.*melt,len+.05,.2*(1.-.62*melt),seed);
    // One ragged horn splits off the outside of the crescent.
    f=join(f,lick(q-vec2(.13,.1),.6+.16*life,1.9-1.4*melt,1.25*grow*(1.-.5*melt)+.05,.12*(1.-melt),seed+3.));
    return paint(f.x,f.y,.4*(1.-life)*(1.-smoothstep(.72,.98,length(p))));
  }

  vec4 bloom(float life, float seed) {
    float open=1.-pow(1.-life,3.), melt=smoothstep(.3,1.,life);
    vec2 q=p*vec2(1.,.92);
    vec2 f=vec2(9.,-9.);
    for (int i=0;i<4;i++) {
      float n=float(i);
      float turn=n*1.72+seed-life*1.5-melt*.9;
      float len=(i==0?2.5:i==1?1.9:1.25)*(1.-.66*melt)*smoothstep(-.1,.16,life);
      f=join(f,lick(q,mix(.2,.62+.07*mod(n,2.),open),turn,len+.05,(i<2?.17:.11)*(1.-.68*melt),seed+n*2.3));
    }
    // Shards leave between the arcs.
    for (int i=0;i<7;i++) {
      float n=float(i), a=n*2.4+seed;
      vec2 dir=vec2(cos(a),sin(a));
      float r=mix(.25,.72+.2*fract(n*.618),open);
      vec2 v=vec2(dot(q,dir)-r,dot(q,vec2(-dir.y,dir.x)));
      float d=(abs(v.y)/.3+abs(v.x)-.12*(1.-melt))*.45;
      f=join(f,vec2(d,-d-.02));
    }
    vec4 ink=paint(f.x,f.y,.5*(1.-life)*(1.-smoothstep(.72,.98,length(p))));
    float flash=(1.-smoothstep(.0,.3,life))*exp(-5.5*length(p));
    return over(ink,vec4(1.,.9,.5,flash));
  }

  // Overlapping puffs chase each other round the enemy. Their tails flick outwards.
  vec4 blaze(float flare, float seed) {
    float a=atan(p.y,p.x+.00001), r=length(p);
    vec2 f=vec2(9.,-9.);
    float spin=a*.795775+time*1.1+seed;
    for (int i=0;i<2;i++) {
      float cell=floor(spin)-float(i);
      float v=(fract(spin)+float(i))/1.75;
      if (v > 1.) continue;
      float id=hash(vec2(mod(cell,5.)+2.,3.));
      float puff=.86+.3*id+.3*flare;
      float w=.19*puff*pow(1.-v,1.15)*sqrt(min(1.,v*7.))*(1.+.3*sin(v*17.+id*6.))-.008;
      float off=r-.53-.08*id-.32*v*v;
      float d=abs(off)-w;
      float jag=noise(vec2(v*8.+id*9.,off*15.-time*2.));
      f=join(f,vec2(d,w*.42-abs(off+.05)-.07*jag+.03*flare));
    }
    // Two thin inner curls keep the middle open.
    f=join(f,lick(p,.36,-time*4.+seed,1.5,.055,seed));
    f=join(f,lick(p,.38,-time*4.+seed+3.1,1.2,.05,seed+5.));
    vec4 ink=paint(f.x,f.y,.18+.3*flare);
    ink.a*=1.-smoothstep(.93,1.,r);
    return ink;
  }
`;

export const fireParticle = fireMath + flameInk + `
  void main() {
    float kind=effect.y, life=effect.z, seed=effect.w;
    float t=time+seed;
    if (kind > 5.5 || kind < 1.5) {
      vec4 c=kind > 7.5 ? blaze(life,seed) : kind > 6.5 ? bloom(life,seed) : kind > 5.5 ? slash(life,seed) :
        kind > .5 ? lance() : shot();
      if (c.a < .01) discard;
      gl_FragColor=c;
      return;
    }
    if (kind > 4.5) {
      // Flecks use the same projected geometry as bolts, without sampling noise.
      float w=band(length(p),1.);
      gl_FragColor=vec4(heat(.36+w*.42),w*life);
      return;
    }
    if (kind > 3.5) {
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
    if (kind > 2.5) {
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
    // Arrow rain keeps its thin, falling streaks.
    float y=max(p.y,0.);
    float n=billow(vec2(p.x*3.2+seed,p.y*2.-t*9.));
    float x=abs(p.x+.12*y*(n-.5)+.044*y*sin(5.*y-11.*t));
    float taper=1.-smoothstep(.0,4.,y);
    float streak=(taper-x*4.8+(n-.5)*.69)*smoothstep(-.16,.1,p.y);
    float tip=clamp((p.y+.67)*1.16,0.,1.);
    float point=(1.-smoothstep(.39*tip,.39*tip+.095,abs(p.x)))*step(-.67,p.y)
        *(1.-smoothstep(-.17,.04,p.y-abs(p.x)*.92));
    float h=max(streak*.68,max(point,band(x,.12)*taper*step(-.33,p.y)));
    float aura=band(length(vec2(p.x,min(p.y,0.))),1.) * taper;
    float alpha=min(1.,smoothstep(.03,.3,h)+.54*aura)*smoothstep(-.87,-.56,p.y);
    gl_FragColor=vec4(heat(h),alpha*(1.-smoothstep(3.25,4.,y))*life);
  }`;

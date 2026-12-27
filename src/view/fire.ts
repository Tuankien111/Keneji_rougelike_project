import {
  Color, ConeGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D,
  PlaneGeometry, ShaderMaterial, SphereGeometry, Vector2,
} from 'three';
import { arenaConfig } from '../game/config';
import type { GameState } from '../game/contracts';
import { flameRadius, rainDelay, rainGap, rainRadius } from '../modules/casting';
import type { PlayerEntity } from '../modules/player';

// A world-space ring keeps the edge the same thickness as it travels across the district.
const vertexShader = `
  varying vec2 ground;
  void main(){
    vec4 world = modelMatrix * vec4(position,1.);
    ground = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
const fragmentShader = `
  varying vec2 ground;
  uniform vec2 center, bounds;
  uniform float radius, time, strength;
  void main(){
    if(any(greaterThan(abs(ground),bounds))) discard;
    vec2 p=ground-center;
    float d=length(p)-radius;
    if(abs(d)>1.4) discard;
    float a=atan(p.y,p.x);
    float flicker=sin(11.*a-time*5.+sin(a*7.+time*4.))*.08+sin(29.*a+time*6.)*.05;
    float tongues=pow(.5+.5*sin(23.*a+time*8.+sin(16.*a+time*3.)*2.+d*3.),3.);
    float v=abs(d+flicker);
    float flame=1.-smoothstep(.08,.32+tongues*.8,v);
    vec3 c=mix(vec3(.85,.055,.01),vec3(1.,.44,.015),flame);
    c=mix(c,vec3(1.,.95,.37),1.-smoothstep(.01,.135,v));
    gl_FragColor=vec4(c,strength*max(flame,.34*(1.-smoothstep(.1,1.32,v))));
  }`;

export function fireEffects(ground: Group) {
  const uniforms = {
    center: { value: new Vector2() }, bounds: { value: new Vector2() },
    radius: { value: 0 }, time: { value: 0 }, strength: { value: 1 },
  };
  const ring = new Mesh(new PlaneGeometry(2,2), new ShaderMaterial({
    vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, side: DoubleSide,
  }));
  ring.rotation.x = -Math.PI/2;
  ground.add(ring);
  const rings = [ring];
  const ball = new SphereGeometry(1,8,5);
  const spike = new ConeGeometry(1,1,6);
  const ink = new MeshBasicMaterial({ color: 0xffffff });
  const cursor = new Object3D(), color = new Color();
  const particles = [ball,spike].map(shape => {
    const mesh = new InstancedMesh(shape,ink,640);
    mesh.frustumCulled = false;
    ground.add(mesh);
    return mesh;
  });
  const red=0xf43713, orange=0xff7b0c, gold=0xffdc37, hot=0xffffad, smoke=0x58364a;
  function part(kind: number, tint: number, x: number,y: number,z: number,w: number,h: number,d: number, pitch=0,yaw=0,roll=0) {
    const mesh = particles[kind];
    if (mesh.count >= mesh.instanceMatrix.count) return;
    cursor.position.set(x,y,z);
    cursor.scale.set(w,h,d);
    cursor.rotation.set(pitch,yaw,roll,'YXZ');
    cursor.updateMatrix();
    mesh.setMatrixAt(mesh.count,cursor.matrix);
    mesh.setColorAt(mesh.count++,color.setHex(tint));
  }
  function update(player: PlayerEntity, state: GameState) {
    const { waves, rains, sparks, burns, ring: held } = player.caster!;
    const t = state.timeSeconds;
    const bounds = state.bounds ?? arenaConfig;
    for (const mesh of particles) mesh.count = 0;
    const count = waves.length + (held ? 1 : 0);
    for (let i = count; i < rings.length; i++) rings[i].visible = false;
    for (let index = 0; index < count; index++) {
      if (!rings[index]) {
        const copy = new Mesh(ring.geometry, ring.material.clone());
        copy.rotation.x = -Math.PI / 2;
        ground.add(copy);
        rings.push(copy);
      }
      const active = rings[index];
      active.visible = true;
      const uniforms = active.material.uniforms;
      const wave = waves[index];
      const center = wave?.center ?? player.position;
      const radius = wave?.radius ?? flameRadius;
      uniforms.bounds.value.set(bounds.halfWidth,bounds.halfDepth);
      uniforms.center.value.set(center.x,center.z);
      uniforms.radius.value = radius;
      uniforms.time.value = t;
      uniforms.strength.value = wave ? 1 : 0.9;
      active.position.set(center.x,0.075,center.z);
      active.scale.setScalar(radius + 1.5);
      const n = Math.min(260,Math.ceil(radius*15));
      for (let i=0;i<n;i++) {
        const a = i*2*Math.PI/n + (wave ? 0 : t*1.4);
        const x=center.x+Math.sin(a)*radius, z=center.z+Math.cos(a)*radius;
        if (Math.abs(x)>bounds.halfWidth || Math.abs(z)>bounds.halfDepth) continue;
        const life=(i*0.618+t*1.9)%1;
        const h=0.22+0.8*(1-life);
        part(1,i%3?orange:red,x,h*0.43,z,0.19,h,0.15,0.28,a,0.53);
        part(0,i%2?gold:hot,x,0.18+life*1.42,z,0.045,0.12,0.05);
      }
    }
    for (const rain of rains) {
      const { x,z } = rain.center;
      const elapsed = state.tick-rain.start;
      for (let i=0;i<42;i++) {
        const a=i*Math.PI/21;
        part(0, i%3 ? orange : gold, x+Math.sin(a)*rainRadius,0.12,z+Math.cos(a)*rainRadius,0.09,0.05,0.09);
      }
      for (let burst=0;burst<2;burst++) {
        const age=elapsed-rainDelay-burst*rainGap;
        if (age < -rainDelay || age>24) continue;
        for (let i=0;i<19;i++) {
          const a=i*2.4+burst*1.1, r=rainRadius*Math.sqrt(i/20);
          const px=x+Math.sin(a)*r, pz=z+Math.cos(a)*r;
          if (Math.abs(px)>bounds.halfWidth || Math.abs(pz)>bounds.halfDepth) continue;
          if (age<0) {
            const h = -age*(0.29+0.014*(i%7));
            part(1,red,px-h*0.21,h+1,pz,0.17,2.1,0.17,0,0,0.21);
            part(1,gold,px-h*0.21,h+0.66,pz,0.091,1.52,0.091,0,0,0.21);
            part(1,hot,px-h*0.21+0.23,h,pz,0.166,0.45,0.166,Math.PI,0,0.21);
          } else {
            const u=age/24, k=1-u;
            part(0,smoke,px,u*1.6,pz,0.5*k,0.6*k,0.41*k);
            part(1,orange,px,0.58*k,pz,0.39*k,2*k,0.38*k,0.4,a);
            part(0,gold,px,0.32*k,pz,0.31*k,k*0.55,0.31*k);
            part(0,hot,px+Math.sin(a)*u,u*2.4,pz,0.055*k,0.13*k,0.05*k);
          }
        }
      }
    }
    for (const s of sparks) {
      for (let i=9;i>=0;i--) {
        const k=1-i/11, back=i*0.151;
        const x=s.position.x-back*Math.sin(s.angle), z=s.position.z-back*Math.cos(s.angle);
        const h=0.86+0.11*Math.sin(t*21-i)*back;
        part(0,i>6?smoke:i>3?red:i?orange:gold,x,h,z,0.255*k,0.29*k,0.255*k);
        part(1,i%2?orange:gold,x,h+0.17,z,0.14*k,0.83*k,0.14*k,-1.24,s.angle);
      }
    }
    for (const [enemy] of burns) {
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4+t*1.7;
        const x=enemy.position.x+Math.sin(a)*enemy.radius, z=enemy.position.z+Math.cos(a)*enemy.radius;
        const h=0.45+0.65*(0.5+0.5*Math.sin(i*2.3+t*13));
        part(1,i%2?red:orange,x,h*0.52,z,0.22,h,0.22,0.24,a,0.25);
        part(1,gold,x,0.17,z,0.14,h*0.65,0.14);
        part(0,orange,x,h+0.4,z,0.041,0.09,0.041);
      }
    }
    for (const mesh of particles) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  return { update, dispose() {
    for (const mesh of particles) mesh.dispose();
    for (const active of rings) active.material.dispose();
    for (const resource of [ring.geometry, ink, ball, spike]) resource.dispose();
  }};
}

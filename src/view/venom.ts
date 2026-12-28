import { Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry } from 'three';
import type { BossEntity } from '../game/boss';
import { arenaConfig } from '../game/config';
import type { GameEntity } from '../game/contracts';

// Vertical plumes face the camera. The trail and pool stay fixed to the ground.
const vertex = /* glsl */ `
  varying vec2 p;
  uniform int shape;
  void main() {
    p = uv * 2.0 - 1.0;
    vec4 v = modelViewMatrix * vec4(position,1.);
    if (shape <= 1) {
      v = modelViewMatrix[3];
      v.xy += position.xy * vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
    }
    gl_Position = projectionMatrix * v;
  }
`;

const fragment = /* glsl */ `
  varying vec2 p;
  uniform vec3 venom;
  uniform float clock;
  uniform float age;
  uniform int shape;

  float disk(vec2 q,float r) {
    return 1.-smoothstep(r-.028,r+.012,length(q));
  }
  void main() {
    vec2 q = p;
    float ink = 0., gleam = 0., dark = 0.;
    if (shape <= 1) {
      // Eye sockets and a tapering, open jaw cut through the rising skull.
      q.x += .045*sin(7.*q.y+clock*5.)*(1.-q.y);
      vec2 s = vec2(abs(q.x), q.y);
      float head = disk((s-vec2(0.,.33))*vec2(.84,1.),.46);
      float jaw = (1.-smoothstep(.31,.37,s.x-.14*s.y)) * smoothstep(-.82,-.51,s.y) * (1.-step(.34,s.y));
      ink = max(head,jaw);
      float eye = disk((s-vec2(.23,.29))*vec2(1.,1.5) - vec2(0.,(s.x-.23)*.68),.175);
      float mouth = disk((s-vec2(0.,-.4))*vec2(1.7,.63),.24);
      float nose = disk((s-vec2(.055,.048))*vec2(1.55,1.),.075);
      dark = max(max(eye,nose), mouth);
      gleam = ink*(.32+.55*s.y) + disk((s-vec2(.26,.61))*vec2(.68,1.7),.09);
      if (shape == 0) {
        float plume = abs(s.x - .56 - .11*sin(5.*s.y+clock*7.));
        ink = max(ink, (1.-smoothstep(.0,.085,plume))*smoothstep(-.12,.82,-s.y));
        ink *= smoothstep(-1.,-.8,s.y);
      }
      for(int i=0;i<5;i++){
        float k=float(i), t=fract(k*.618+clock*1.6);
        vec2 b=vec2(.73+.12*sin(k*3.+t*4.),-1.+t*1.75);
        ink=max(ink,disk(s-b,.09*(1.-t)+.018));
      }
    } else if (shape == 2) {
      // An acidic glob trails smaller droplets along the line of flight.
      float bulb = disk((q-vec2(0.,.52))*vec2(.57,1.),.39);
      ink = max(bulb, disk((q-vec2(0.,-.03))*vec2(1.8,.51),.32));
      gleam = disk((q-vec2(-.21,.64))*vec2(.65,1.),.12);
      for (int i=0;i<6;i++){
        float t=fract(float(i)*.618+clock*3.);
        ink=max(ink,disk((q-vec2(sin(float(i)*6.8)*(.15+t*.6),.39-1.22*t))*vec2(.65,1.),.15*(1.-t)+.035));
      }
    } else if (shape == 3) {
      float r=length(p)+.072*sin(p.x*11.+clock*3.)*cos(p.y*12.);
      ink = .85*(1.-smoothstep(.72,.77,r));
      gleam = .55*smoothstep(.59,.72,r);
      for(int i=0;i<7;i++){
        float a=float(i)*2.4, t=fract(clock*1.65+a);
        vec2 b=q-vec2(cos(a),sin(a))*(.25+.32*t);
        float bubble=disk(b,.05+.13*t);
        gleam+=bubble*(.36+disk(b+vec2(.04,-.04),.04));
      }
    } else {
      // Three scythe cuts on each side of the charge.
      vec2 s=vec2(abs(q.x),q.y);
      for(int i=0;i<3;i++) {
        float k=float(i), y=s.y+k*.18;
        float d=abs(s.x-(.83-.44*pow(abs(y+.12),2.)-.10*k));
        float w=max(0.,.085*(1.-y*y*1.45));
        float cut=(1.-smoothstep(w,w+.022,d))*smoothstep(0.,.02,w);
        ink=max(ink,cut);
        gleam=max(gleam,cut*(.85-.31*k));
      }
    }
    if (ink < .012) discard;
    vec3 color=mix(venom*.64, mix(venom,vec3(1.),.65),clamp(gleam,0.,1.));
    gl_FragColor=vec4(mix(color,venom*.012,dark),ink*(1.-smoothstep(.55,1.,age)));
    #include <colorspace_fragment>
  }
`;

export function createVenomView() {
  const root = new Group();
  const plane = new PlaneGeometry();
  const tint = new Color();
  const clock = { value: 0 };
  const make = (name: string, shape: number) => {
    const mesh = new Mesh(plane, new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment,
      uniforms: { shape: { value: shape }, clock, age: { value: 0 }, venom: { value: tint } },
      transparent: true, depthWrite: false, depthTest: shape > 1,
    }));
    mesh.name = name;
    mesh.visible = false;
    mesh.renderOrder = shape <= 1 ? 13 : 8;
    if (shape > 1) mesh.rotation.x = -Math.PI / 2;
    root.add(mesh);
    return mesh;
  };
  const skull = make('Venom eruption', 0);
  const status = make('Poisoned', 1);
  const glob = make('Acid spit', 2);
  const pool = make('Acid splash', 3);
  const claws = make('Venom scythes', 4);
  const spray = new InstancedMesh(new SphereGeometry(1, 7, 5), new MeshBasicMaterial(), 64);
  const drop = new Object3D();
  spray.frustumCulled = false;
  spray.name = 'Toxic wave spray';
  root.add(spray);
  return {
    root,
    update(boss: BossEntity, player: GameEntity | undefined, now: number, still: boolean) {
      clock.value = still ? 0 : now;
      tint.setHex(boss.pose.phase === 1 ? 0x9cff0b : 0xcb42ff);
      claws.visible = glob.visible = spray.visible = false;
      for (const zone of boss.telegraphs) {
        const area = zone.area;
        if (zone.state !== 'active') continue;
        if (area.shape === 'annulus' && !still) {
          spray.visible = true;
          spray.material.color.copy(tint);
          spray.count = 0;
          for (let i = 0; i < 64; i++) {
            const a = i * Math.PI / 32 + .037 * Math.sin(i * 11);
            const t = (i * .618 + now * 2.5) % 1;
            const r = area.innerRadius + (area.radius - area.innerRadius) * (.18 + .64 * t);
            const x = area.center.x + Math.sin(a) * r, z = area.center.z + Math.cos(a) * r;
            if (Math.abs(x) > arenaConfig.halfWidth || Math.abs(z) > arenaConfig.halfDepth) continue;
            const size = (.08 + .038 * (i % 3)) * Math.sin(t * Math.PI);
            drop.position.set(x, .08 + size * (2 + i % 6), z);
            drop.scale.set(size, size * (1 + t), size);
            drop.updateMatrix();
            spray.setMatrixAt(spray.count++, drop.matrix);
          }
          spray.instanceMatrix.needsUpdate = true;
        }
        if (area.shape !== 'capsule') continue;
        const acid = zone.attack === 'acid';
        const mesh = acid ? glob : claws;
        const { x, z } = boss.pose.direction;
        const offset = acid ? -.57 : .65;
        mesh.visible = true;
        mesh.position.set(area.to.x + x*offset, acid ? .53 : 1.25, area.to.z + z*offset);
        mesh.rotation.set(-Math.PI / 2, boss.facing + Math.PI, 0, 'YXZ');
        mesh.scale.set(acid ? 1.65 : 4.7, acid ? 2.55 : 4.4, 1);
      }
      const eruption = boss.eruption;
      skull.visible = !!eruption && now < eruption.start + .43;
      if (eruption && skull.visible) {
        const age = (now - eruption.start) / .43;
        const rise = still ? .75 : 1 - (1 - Math.min(1,age * 2.2)) ** 3;
        skull.position.set(eruption.center.x, .42 + rise*1.64, eruption.center.z);
        skull.scale.set(2.95 - rise*.23, .94 + rise*3.25, 1);
        skull.material.uniforms.age.value = age;
      }
      const splash = boss.acidSplash;
      pool.visible = !!splash && now < splash.start + .72;
      if (pool.visible && splash) {
        const age = (now - splash.start) / .72;
        pool.position.set(splash.center.x, .086, splash.center.z);
        pool.scale.setScalar(still ? 2.8 : 1.2 + 2.4 * Math.min(1,age*5));
        pool.material.uniforms.age.value = age;
      }
      status.visible = !!player && !!boss.poison && (!skull.visible ||
        Math.hypot(player.position.x-skull.position.x, player.position.z-skull.position.z) > 1.6);
      if (player && status.visible) {
        status.position.set(player.position.x, 2.65, player.position.z);
        const stacks = boss.poison?.stacks ?? 1;
        status.scale.setScalar(1.21 + stacks * .17 + (still ? 0 : .09*Math.sin(10*Math.PI*now)));
      }
    },
  };
}

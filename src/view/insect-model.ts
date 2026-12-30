import { MeshBasicMaterial, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import type { RiftSpawn } from '../modules/rift-enemy';
import { facets, pivot, sides } from './chitin';
import type { Point } from './chitin';

type Species = RiftSpawn['species'] | 'charger' | 'shooter';
const black = 0x20202e, joint = 0x413747, gold = 0xffb223, ivory = 0xffe2ab;
const armor = {
  charger: 0xd92339, shooter: 0xf08020, shield: 0x405ed0, miner: 0xd85421,
  scythe: 0x71ab51, reaper: 0xf9b426, spore: 0xaf48cd, warden: 0x434966,
};

export interface InsectPose {
  time: number;
  walk: boolean;
  still: boolean;
  flash: boolean;
  windup: number;
  action: number;
  slash?: number;
  lastSlash?: number;
  guard?: boolean;
  exposed?: boolean;
  blocked?: boolean;
  shots?: number;
}

export function insectModel(root: Group, species: Species) {
  const body = pivot(root, species + ' shell');
  const shell = new MeshStandardMaterial({ vertexColors: true, roughness: .62, flatShading: true });
  const light = new MeshBasicMaterial({ vertexColors: true });
  const hide = facets(), jewels = facets();
  const color = armor[species];
  const elite = species === 'warden', hopper = species === 'reaper', mantis = species === 'scythe';
  const shield = species === 'shield', moth = species === 'spore', cicada = species === 'shooter';
  const legs: { hip: Group; side: number; offset: number }[] = [];
  const animate: ((pose: InsectPose) => void)[] = [];

  // +Z points toward the locked attack direction. Alternate the two tripods when walking.
  for (const s of sides) {
    if (!moth) for (let i = -1; i <= 1; i++) {
      if (mantis && i === 1) continue;
      const hip = pivot(body, 'Khớp chân', s * .24, .4, i * .31);
      const leg = facets();
      const spring = hopper && i === -1;
      const heavy = elite && i === 1;
      const knee: Point = spring ? [s * .43, .99, -.16] : [s * (heavy ? .67 : .4), heavy ? .31 : .17, i * .24];
      const foot: Point = spring ? [s * .65, -.39, -.93] : [s * (heavy ? .84 : .61), -.4, i * (heavy ? .81 : .51)];
      const width = heavy ? .23 : elite || shield || spring || species === 'charger' ? .125 : .085;
      leg.rod(black, [0, 0, 0], knee, width * .74, width);
      leg.rod(color, [s * .1, .05, i * .04], knee, width, width * .65);
      leg.rod(black, knee, foot, width, .018);
      leg.rod(spring ? gold : color, knee, [foot[0], foot[1] + .1, foot[2]], width * 1.12);
      leg.mount(hip, shell);
      legs.push({ hip, side: s, offset: (i === 0 ? Math.PI : 0) + (s > 0 ? Math.PI : 0) });
    }
  }

  if (species === 'charger' || elite) {
    const width = elite ? .83 : .71;
    hide.oval(black, 0, .59, -.09, width, .49, .97);
    for (const s of sides) {
      hide.oval(color, s * .31, .83, -.36, width - .21, .52, .84);
      hide.oval(color, s * .35, .78, .27, width - .29, .43, .57);
      if (elite) {
        jewels.rod(0x4ef2ec, [s * .12, 1.34, -.47], [s * .49, 1.35, -.21], .042, .038);
        jewels.rod(0x4ef2ec, [s * .49, 1.35, -.21], [s * .68, 1.18, .16], .038, .01);
      } else {
        hide.rod(0xf44659, [s * .16, 1.31, -.47], [s * .63, 1.06, -.03], .046);
      }
      jewels.oval(gold, s * (width + .07), .78, .01, .068, .145, .095, 4);
    }
    const head = pivot(body, 'Mandibles', 0, .57, .55);
    const face = facets(), eyes = facets();
    face.oval(black, 0, .03, .22, .48, .37, .49);
    face.oval(color, 0, .25, .16, .56, .32, .47);
    for (const s of sides) {
      eyes.rod(elite ? 0x69fff1 : gold, [s * .36, .22, .5], [s * .14, .08, .68], .083, .035);
      if (elite) {
        face.rod(ivory, [s * .26, .03, .46], [s * .49, .04, .93], .155, .095);
        face.rod(ivory, [s * .49, .04, .93], [s * .19, .21, 1.23], .105);
        face.rod(ivory, [s * .42, .04, .82], [s * .22, .14, .88], .07);
      } else {
        face.rod(0xfff3d5, [0, .35, 1.06], [s * .25, .75, 1.59], .132);
        eyes.rod(ivory, [0, .46, 1.05], [s * .25, .75, 1.59], .061);
        face.rod(color, [s * .32, .31, .34], [s * .41, .73, -.06], .185);
      }
    }
    if (!elite) {
      face.rod(ivory, [0, .2, .46], [0, .36, 1.19], .22, .14);
      face.rod(color, [0, .31, .22], [0, .37, .74], .3, .1);
    } else {
      const crown = pivot(body, 'Crystal crown', 0, 1, -.26);
      const gems = facets();
      const crystal = new MeshStandardMaterial({ vertexColors: true, flatShading: true });
      for (let i = -3; i <= 3; i++) {
        const x = Math.sin(i * .48), z = -Math.cos(i * .48);
        const base: Point = [x * .65, .05, z * .55], belt: Point = [x * .77, .35, z * .65];
        gems.rod(0x088a8c, base, belt, .14, .19);
        gems.rod(0x24f2d7, belt, [x * 1.06, .71 + (i % 2 === 0 ? .16 : 0), z * .97], .19);
      }
      gems.mount(crown, crystal);

      animate.push(p => {
        crown.scale.y = .81 + p.windup * .45;
        crystal.emissive.setHex(p.exposed ? 0x39ffed : 0x004447);
        shell.emissive.setHex(p.flash ? 0xc66335 : p.exposed ? 0x096a75 : 0);
        body.rotation.x = -.19 * p.windup + .23 * p.action;
      });
    }
    face.mount(head, shell);
    eyes.mount(head, light, false);
    animate.push(p => { head.rotation.x = p.windup * .19 + p.action * .16; });
  } else if (cicada) {
    hide.oval(black, 0, .48, -.16, .39, .29, .77);
    for (let i = 0; i < 4; i++) hide.oval(color, 0, .56, .16 - i * .27, .41 - i * .047, .24, .28);
    hide.oval(0x993c11, 0, .65, .51, .5, .44, .44);
    hide.oval(color, 0, .71, .56, .46, .4, .41);
    hide.oval(black, 0, .81, .68, .42, .37, .41);
    const eye = pivot(body, 'Amber lens', 0, .96, .85);
    const lens = facets();
    lens.oval(0xff8811, 0, 0, 0, .32, .31, .32, 12);
    lens.oval(0xffee87, 0, .09, .08, .235, .246, .24, 12);
    lens.oval(0xfffffb, -.06, .25, .18, .075, .064, .06);
    lens.mount(eye, light, false);
    animate.push(p => eye.scale.setScalar(.91 + .19 * p.windup + .21 * p.action));
    for (const s of sides) {
      const wing = pivot(body, 'Glass wing', s * .21, .67, .08);
      const glass = facets();
      for (let i = 0; i < 2; i++) {
        const tip: Point = [s * (.52 + .42 * i), .32 + .17 * i, -1.42 + i * .34];
        const mid: Point = [s * (.25 + .34 * i), .25, -.69 + i * .17];
        glass.plate(0xa8c8db, mid, [[0, 0, 0], [mid[0] - .15 * s, .17, mid[2] - .28], tip,
        [mid[0] + s * .23, .29, mid[2] - .1], [mid[0] + s * .12, .21, mid[2] + .2]]);
        glass.rod(0xe4f7ff, [0, 0, 0], tip, .023, .01);
      }
      glass.mount(wing, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .65, depthWrite: false }), false);
      animate.push(p => {
        wing.rotation.y = -s * (.07 + p.windup * .24);
        wing.rotation.z = s * (p.still ? 0 : Math.sin(p.time * 24) * .13);
      });
    }
    for (let i = 0; i < 3; i++) {
      const quill = pivot(body, 'Dorsal quill', (i - 1) * .25, .67, i === 1 ? -.53 : -.22);
      const needle = facets();
      needle.rod(0xf3971a, [0, 0, 0], [0, .52, 0], .047, .119);
      needle.rod(0xffd23d, [0, .52, 0], [0, 1.21, 0], .119);
      needle.rod(0xfff1a6, [0, .52, .095], [0, 1.21, 0], .032);
      needle.mount(quill, light, false);
      animate.push(p => {
        const raised = i >= (p.shots ?? 0) ? p.windup : 0;
        quill.rotation.x = -.89 + raised * 1.45;
        quill.rotation.z = (1 - i) * (.34 - .16 * raised);
        quill.scale.y = .64 + raised * .36;
      });
    }
  } else {
    if (!moth) hide.oval(black, 0, .44, 0, .39, .27, .64);
    if (shield) {
      for (let i = 0; i < 4; i++) hide.oval(i % 2 ? 0xa19dcc : 0xd3c9e4, 0, .6, .15 - i * .215, .62 - i * .047, .52 - i * .042, .33);
      hide.oval(black, 0, .56, .42, .5, .38, .44);
      const steel = new MeshStandardMaterial({ vertexColors: true, flatShading: true });
      for (const s of sides) {
        const panel = pivot(body, 'Shield leaf', s * .16, .67, .86);
        const leaf = facets();
        leaf.plate(color, [s * .38, .16, .02], [[0, -.58, 0], [-s * .066, .47, .02], [s * .21, .95, -.3],
        [s * .51, .77, -.44], [s * .83, .31, -.6], [s * .84, -.38, -.56], [s * .42, -.6, -.16]]);
        leaf.plate(0x5273eb, [s * .39, .18, .028], [[0, -.56, 0], [s * .38, -.56, -.1],
        [s * .83, -.38, -.5], [s * .83, .34, -.47], [s * .5, .78, -.32], [s * .24, .95, -.26], [-s * .06, .47, .03]]);
        leaf.rod(0x95cbff, [s * .21, .95, -.3], [s * .51, .77, -.44], .033, .033);
        leaf.rod(0x87baff, [s * .51, .77, -.44], [s * .83, .31, -.6], .032, .018);
        for (let i = 0; i < 3; i++) {
          const y = .11 - i * .25;
          leaf.plate(i % 2 ? 0x405abe : 0x34469c, [s * .55, y + .08, -.03],
            [[s * .12, y - .16, .06], [s * .76, y + .33, -.32], [s * .84, y + .1, -.34], [s * .43, y - .16, -.01]]);
        }
        leaf.rod(0x93c5ff, [0, -.58, 0], [-s * .066, .47, .02], .021, .03);
        leaf.mount(panel, steel);
        animate.push(p => {
          const open = !p.guard;
          panel.rotation.y = s * (open ? 1.28 : .04);
          panel.position.set(s * (open ? .58 : .13), open ? .55 : .67, .86 - .18 * p.windup + .29 * p.action);
          panel.rotation.x = open ? -.8 : -.16 - .18 * p.windup;
          steel.emissive.setHex(p.blocked ? 0x60ccff : p.flash ? 0x9b4331 : 0x0f196a);
        });
      }
    }
    if (species === 'miner') {
      for (let i = 0; i < 3; i++) hide.oval(i === 0 ? color : joint, 0, .51, .29 - .31 * i, .44, .26, .33);
      const tail = pivot(body, 'Bombardier tail', 0, .46, -.36);
      const arc: Point[] = [[0, 0, 0], [0, .18, -.49], [0, .66, -.64], [0, 1.06, -.44], [0, 1.29, -.04], [0, 1.23, .34]];
      const segments = facets();
      for (let i = 1; i < arc.length; i++) {
        segments.rod(black, arc[i - 1], arc[i], .158, .14);
        segments.rod(color, arc[i - 1], arc[i], .21, .12);
      }
      segments.mount(tail, shell);
      const bomb = resinMine(tail);
      bomb.position.set(0, 1.16, .52);
      animate.push(p => {
        tail.rotation.x = p.still ? 0 : Math.sin(Math.min(1, p.windup * 3) * Math.PI) * .66;
        bomb.visible = !p.windup && !p.action;
      });
    }
    if (mantis || hopper || species === 'miner') {
      const h = mantis ? 1.46 : .5;
      if (mantis) {
        hide.oval(0x558534, 0, .94, .23, .265, .47, .27);
        jewels.rod(gold, [0, 1.28, .52], [0, .84, .61], .11, 0, 4);
      }
      hide.rod(color, [0, .43, .04], [0, h, .46], mantis ? .18 : .29, .24);
      hide.oval(color, 0, .51, -.34, .31, .23, .64);
      hide.oval(black, 0, h, .48, .31, .21, .36);
      hide.oval(color, 0, h + .12, .43, .336, .18, .32);
      for (const s of sides) {
        if (mantis || hopper) {
          hide.rod(color, [s * .13, h + .18, .46], [s * .39, h + .61, .22], .04);
          hide.plate(color, [s * .23, .78, -.32], [[0, .62, 0], [s * .37, .61, -.14], [s * .24, .77, -1.13], [0, .71, -.69]]);
        }
        const arm = pivot(body, 'Sickle', s * .23, mantis ? 1.14 : .42, .36);
        const blade = facets();
        const length = mantis ? 1.08 : .58;
        blade.rod(black, [0, 0, 0], [s * .57, .18, .22], .13, .085);
        blade.rod(color, [s * .19, .09, .07], [s * .7, .22, .14], .17, .063);
        const bone = mantis ? ivory : species === 'miner' ? 0xff7122 : gold;
        blade.plate(bone, [s * .61, .05, .78], [[s * .46, .23, .17], [s * .79, .19, .24], [s * .86, .06, .77],
        [s * .71, -.09, 1.04], [s * .18, -.38, 1.43], [s * .49, -.12, .84]]);
        for (let i = 0; i < 3; i++) blade.rod(bone, [s * .63, .14 - i * .088, .4 + i * .23], [s * .34, .04 - i * .1, .58 + i * .23], .074);
        blade.mount(arm, shell);
        arm.scale.setScalar(length);
        animate.push(p => {
          const up = mantis && p.slash !== (s < 0 ? 1 : 2) ? 0 : p.windup;
          const cut = mantis && p.lastSlash !== (s < 0 ? 1 : 2) ? 0 : p.action;
          const sweep = mantis ? -.57 * cut : -.33 * cut;
          arm.rotation.set(-.57 * up + .12 * cut, s * (.35 * up + sweep - .12), 0, 'YXZ');
        });
      }
      if (hopper) animate.push(p => {
        body.scale.y = 1 - .38 * p.windup;
        body.position.z = .4 * p.action;
      });
    }
    if (moth) {
      hide.oval(0xf9cbe6, 0, .9, 0, .37, .39, .4);
      hide.oval(0x952aab, 0, .53, -.24, .28, .35, .35);
      jewels.oval(0xf380ed, 0, .48, -.41, .2, .26, .21);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        hide.rod(0xf9cbe6, [.23 * Math.sin(a), .87, .24 * Math.cos(a)], [.48 * Math.sin(a), .67, .48 * Math.cos(a)], .15);
      }
      hide.oval(joint, 0, 1.03, .27, .29, .27, .31);
      for (const s of sides) {
        hide.rod(color, [s * .06, 1.16, .34], [s * .48, 1.63, .73], .088);
        hide.oval(0xe280eb, s * .24, .63, -.23, .19, .29, .22);
        const wing = pivot(body, 'Eyespot wing', s * .14, .87, 0);
        const silk = facets(), spots = facets();
        silk.plate(0xaf44c7, [s * .81, .35, .17], [[0, 0, 0], [s * .57, .4, .56], [s * 1.43, .54, .64],
        [s * 1.29, .4, .05], [s * .8, .09, -.46], [s * .28, -.06, -.34]]);
        silk.plate(0x8531a7, [s * .57, 0, -.5], [[0, 0, 0], [s * .87, .08, -.22], [s * 1.04, -.05, -.97],
        [s * .51, -.14, -.79], [s * .2, -.19, -1.04]]);
        silk.mount(wing, shell);
        spots.oval(0x62216f, s * .83, .37, .18, .38, .107, .34);
        spots.oval(0xff8bff, s * .83, .416, .18, .28, .093, .244);
        spots.rod(0xe680f5, [s * .18, .17, -.16], [s * .94, .05, -.92], .061);
        spots.oval(0x7c2389, s * .83, .469, .18, .155, .065, .126);
        spots.mount(wing, light, false);
        animate.push(p => {
          wing.rotation.z = s * (.15 + .18 * p.windup + (p.still ? 0 : Math.sin(11 * p.time) * .24));
          wing.scale.x = .9 + .16 * p.windup;
        });
      }
      animate.push(p => { body.position.y = .22 + (p.still ? 0 : .09 * Math.sin(p.time * 5)); });
    }
    for (const s of sides) {
      const y = mantis ? 1.36 : moth ? 1.08 : .58;
      const z = moth ? .47 : shield ? .78 : .71;
      jewels.rod(gold, [s * .21, y + .076, z], [s * .06, y, z + .127], .068, .03);
    }
    jewels.oval(gold, 0, mantis ? .99 : .7, mantis ? .52 : .15, .085, .14, .11, 4);
  }
  hide.mount(body, shell);
  jewels.mount(body, light, false);
  const size = elite ? 1.36 : hopper ? .88 : species === 'miner' ? 1.07 : 1;
  return {
    body,
    update(p: InsectPose) {
      shell.emissive.setHex(p.flash ? 0xb35731 : 0);
      body.scale.setScalar(1);
      body.position.set(0, p.walk && !p.still ? .027 * Math.sin(p.time * 17) : 0, 0);
      for (const { hip, side, offset } of legs) {
        const a = p.time * (elite ? 8 : 15) + offset;
        const stepping = p.walk && !p.still;
        hip.rotation.y = side * (stepping ? .37 * Math.sin(a) : .12 * p.windup);
        hip.rotation.z = stepping ? side * .3 * Math.max(0, Math.cos(a)) : 0;
      }
      for (const move of animate) move(p);
      body.scale.multiplyScalar(size);
    },
  };
}

export function resinMine(parent: Group) {
  const bomb = facets();
  bomb.oval(0xff7916, 0, 0, 0, .34, .34, .34);
  for (const s of sides) {
    bomb.rod(black, [s * .22, 0, 0], [s * .5, 0, 0], .11);
    bomb.rod(black, [0, .05, s * .21], [0, .12, s * .47], .11);
  }
  bomb.oval(0xffdb41, 0, .18, .07, .23, .18, .21, 5);
  return bomb.mount(parent, new MeshBasicMaterial({ vertexColors: true }), false);
}

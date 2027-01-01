import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, ShapeUtils, Vector2, Vector3,
  type Material,
} from 'three';
import { progress, waveConfig, type Kharvex } from '../game/kharvex';

type Point = [number, number, number];

const obsidian = 0x101c27;
const chitin = 0x253f48;
const crest = 0x3c5f62;
const amber = 0xb76625;
const gold = 0xe2a650;
const ivory = 0xffdf9f;
const jade = 0x46dfcc;
const orange = 0xef4926;

function pivot(parent: Group, name: string, x = 0, y = 0, z = 0) {
  const node = new Group();
  node.name = name;
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

// Bake everything that shares a joint into a single vertex-coloured draw.
function facets() {
  const positions: number[] = [], colors: number[] = [];
  const color = new Color();

  function triangle(a: Point, b: Point, c: Point, tint: number, shade = 1) {
    positions.push(...a, ...b, ...c);
    color.setHex(tint).multiplyScalar(shade);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }

  function plate(tint: number, peak: Point, rim: Point[], back?: Point) {
    for (const [i, a] of rim.entries()) {
      const b = rim[(i + 1) % rim.length];
      triangle(peak, a, b, tint, [1.2, .93, .73, 1.06][i % 4]);
      if (back) triangle(back, b, a, tint, .62);
    }
  }

  function spar(tint: number, a: Point, b: Point, start: number, end = 0, sides = 5) {
    const axis = new Vector3(...b).sub(new Vector3(...a)).normalize();
    const u = new Vector3(0, 1, 0);
    if (Math.abs(axis.y) > .9) u.set(1, 0, 0);
    u.cross(axis).normalize();
    const v = new Vector3().crossVectors(axis, u);
    function ring(center: Point, radius: number) {
      return Array.from({ length: sides }, (_, i): Point => {
        const angle = (i + .5) * Math.PI * 2 / sides;
        const x = radius * Math.cos(angle), y = radius * Math.sin(angle);
        return [center[0] + u.x * x + v.x * y, center[1] + u.y * x + v.y * y, center[2] + u.z * x + v.z * y];
      });
    }
    const base = ring(a, start), tip = ring(b, end);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      triangle(a, base[j], base[i], tint, .7);
      triangle(base[i], base[j], tip[i], tint, i % 2 === 0 ? 1 : .86);
      if (end) {
        triangle(base[j], tip[j], tip[i], tint, .93);
        triangle(b, tip[i], tip[j], tint);
      }
    }
  }

  function seam(tint: number, width: number, points: Point[]) {
    for (let i = 1; i < points.length; i++) {
      spar(tint, points[i - 1], points[i], width, i === points.length - 1 ? width * .38 : width, 4);
    }
  }

  function mount(parent: Group, material: Material, castShadow = true) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = castShadow;
    parent.add(mesh);
    return mesh;
  }

  return { triangle, plate, spar, seam, mount };
}

function makeBlade(wrist: Group, shell: Material, light: Material) {
  const blade = facets(), seam = facets();
  const profile = [
    [.01, -.17], [.27, .16], [.36, .57], [.40, .88], [.67, 1.18], [.55, 1.24],
    [.78, 1.53], [.65, 1.52], [.84, 1.93], [.64, 2.16], [.14, 2.43], [-.40, 2.52],
    [-.65, 2.37], [-.40, 2.15], [-.24, 1.92], [-.48, 2.00], [-.54, 1.84],
    [-.29, 1.50], [-.15, .97], [-.27, .55], [-.16, .19],
  ].map(([x, z]) => new Vector2(x, z));
  const outline = profile.map(({ x, y: z }): Point => [x, .045 - z * .084, z]);
  const face = outline.map(([x, y, z]): Point => [x * .85 + .012, y + .095, z * .966 + .025]);
  const reverse = outline.map(([x, y, z]): Point => [x * .88 + .012, y - .078, z * .971 + .025]);
  const faces = ShapeUtils.triangulateShape(profile, []);
  for (const [index, [a, b, c]] of faces.entries()) {
    const tint = [0x101921, 0x152633, 0x20323c][index % 3];
    blade.triangle(face[c], face[b], face[a], tint);
    blade.triangle(reverse[a], reverse[b], reverse[c], tint, .84);
  }
  for (const [i, a] of outline.entries()) {
    const j = (i + 1) % outline.length;
    const edge = i >= 7 && i <= 17 ? (i % 3 === 0 ? gold : ivory) : i >= 3 && i <= 6 ? amber : chitin;
    blade.triangle(a, outline[j], face[i], edge);
    blade.triangle(face[i], outline[j], face[j], edge, .81);
    blade.triangle(outline[j], a, reverse[i], edge, .77);
    blade.triangle(outline[j], reverse[i], reverse[j], edge, .64);
  }
  blade.spar(obsidian, [0, -.013, -.21], [.04, -.013, .87], .25, .135);
  blade.plate(crest, [.074, .227, .29], [[-.21, .095, -.18], [.28, .095, .04],
    [.24, .1, .55], [.04, .08, .96], [-.13, .09, .59]], [.01, -.1, .28]);
  blade.spar(ivory, [.10, .095, .41], [.44, -.03, .84], .11);
  blade.spar(amber, [-.08, .13, .04], [.21, .13, .28], .075, .07);
  seam.seam(0xc6fff1, .026, [[.01, .222, .35], [.12, .126, .76], [.05, .09, 1.12],
    [.25, .06, 1.48], [.13, .033, 1.76], [.36, .006, 2.12]]);
  seam.seam(0x8de9d8, .018, [[.05, .09, 1.12], [-.09, .08, 1.26], [-.11, .04, 1.59]]);
  seam.seam(0x8de9d8, .018, [[.13, .033, 1.76], [.37, .03, 1.77], [.54, .007, 1.93]]);
  seam.seam(0x79c6ba, .021, [[.07, -.17, .54], [.19, -.13, .89], [.13, -.151, 1.29],
    [.32, -.174, 1.52], [.24, -.198, 1.90], [.36, -.216, 2.15]]);
  blade.mount(wrist, shell);
  seam.mount(wrist, light, false);
}

function makeWings(wing: Group, shell: Material, silk: Material) {
  const membranes = facets(), ribs = facets();
  const root: Point = [0, 0, 0];
  const knuckle: Point = [1.29, .45, -1.02];
  const hook: Point = [2.22, .49, -1.84];
  const tip: Point = [2.46, .29, -3.24];
  const barb: Point = [1.83, .27, -2.89];
  const notch: Point = [1.52, .21, -2.2];
  const heel: Point = [.57, .08, -1.28];
  const ridge: Point = [1.48, .38, -1.67];
  membranes.plate(0xc94522, ridge, [root, knuckle, hook, tip, barb, notch, heel]);
  ribs.seam(chitin, .077, [root, knuckle, hook, tip]);
  ribs.seam(gold, .027, [[.11, .034, -.06], [1.29, .493, -1.02], [2.22, .528, -1.84], tip]);
  ribs.seam(amber, .037, [root, heel, notch, barb, tip]);
  ribs.seam(0xff7f30, .024, [root, ridge, barb]);
  ribs.seam(0xff9a4a, .019, [heel, ridge, hook]);
  ribs.seam(amber, .023, [knuckle, ridge, notch]);
  ribs.seam(ivory, .017, [hook, [2.1, .46, -2.18], [2.2, .38, -2.67], tip]);
  ribs.spar(crest, knuckle, [1.72, .52, -.95], .067);
  ribs.spar(amber, hook, [2.52, .54, -1.93], .073);

  const stem: Point = [.73, -.12, -1.12];
  const fan: Point = [1.2, -.08, -2.06];
  const underTip: Point = [1.59, -.2, -3.12];
  const underHeel: Point = [.51, -.24, -2.34];
  membranes.plate(0x9c2e31, stem, [root, fan, underTip, [1.05, -.26, -2.61], underHeel, [.29, -.17, -1.5]]);
  ribs.seam(obsidian, .059, [root, fan, underTip]);
  ribs.seam(amber, .023, [root, stem, underTip]);
  ribs.seam(0xdb6137, .019, [stem, underHeel]);
  ribs.seam(0xff9a4a, .022, [stem, fan]);
  membranes.mount(wing, silk, false);
  ribs.mount(wing, shell, false);
}

function makeLeg(parent: Group, shell: Material, index: number) {
  const front = index === 0, rear = index === 2;
  const hip = pivot(parent, front ? 'Fore claw' : rear ? 'Hind claw' : 'Brace claw',
    front ? .43 : rear ? .42 : .57, front ? 1.23 : rear ? 1.02 : 1.12, .61 - index * .64);
  const leg = facets();
  const knee: Point = front ? [.79, .04, .36] : rear ? [.57, .16, -.62] : [.89, .2, -.06];
  const claw: Point = [knee[0] + (rear ? .31 : .45), -hip.position.y + .11, knee[2] + (front ? .43 : -.34)];
  const ground = -hip.position.y + .045;
  const tip: Point = [claw[0] + .27, ground, claw[2] + (front ? .22 : -.13)];
  leg.spar(obsidian, [0, 0, 0], knee, front ? .25 : .18, .19);
  leg.plate(chitin, [knee[0] - .21, knee[1] + .29, knee[2]], [
    [.09, .09, -.17], [.10, .07, .18], [knee[0], knee[1] + .04, knee[2] + .19],
    [knee[0] + .16, knee[1] + .2, knee[2] - .09], [knee[0] - .09, knee[1] + .04, knee[2] - .19],
  ], [knee[0] - .2, -.14, knee[2]]);
  leg.spar(amber, [knee[0] - .25, knee[1] + .26, knee[2] - .02],
    [knee[0] + .21, knee[1] + .31, knee[2] - .13], .083);
  leg.spar(obsidian, knee, claw, .22, .095);
  leg.spar(crest, [knee[0] + .088, knee[1] + .08, knee[2] + .04], claw, .178, .044);
  leg.spar(gold, [knee[0] + .113, knee[1] + .13, knee[2] + .1],
    [claw[0] - .10, claw[1] + .14, claw[2] + .045], .046, .025);
  leg.spar(ivory, [claw[0] - .10, claw[1] + .14, claw[2] + .045], tip, .09);
  leg.spar(amber, claw, [tip[0] - .12, ground, tip[2] + .28], .061);
  leg.mount(hip, shell);
  return hip;
}

function makeHead(torso: Group, shell: Material, light: Material) {
  const head = pivot(torso, 'Kharvex war crown', 0, 1.20, .59);
  const mask = facets(), eyes = facets();
  mask.plate(obsidian, [0, .06, .62], [
    [.02, -.39, .57], [.37, -.29, .48], [.51, -.03, .23], [.41, .27, -.2],
    [-.41, .27, -.2], [-.51, -.03, .23], [-.37, -.29, .48],
  ], [0, .02, -.47]);
  mask.plate(crest, [0, .47, .16], [
    [0, .12, .67], [.39, .22, .40], [.54, .34, -.02], [.22, .52, -.30],
    [-.22, .52, -.30], [-.54, .34, -.02], [-.39, .22, .40],
  ], [0, .23, .08]);
  mask.plate(gold, [0, .57, .19], [
    [0, .16, .67], [.135, .36, .33], [.16, .57, -.19], [0, .95, -.69],
    [-.16, .57, -.19], [-.135, .36, .33],
  ], [0, .33, -.05]);
  for (const s of [-1, 1]) {
    mask.spar(chitin, [s * .31, .31, .10], [s * .55, .64, -.32], .178, .11);
    mask.spar(gold, [s * .55, .64, -.32], [s * .74, .88, -.88], .124);
    mask.spar(ivory, [s * .52, .65, -.34], [s * .74, .88, -.88], .046);
    mask.spar(amber, [s * .36, -.15, .38], [s * .46, -.28, .67], .115, .087);
    mask.spar(ivory, [s * .46, -.28, .67], [s * .21, -.24, .91], .094);
    mask.spar(crest, [s * .43, .13, .39], [s * .13, .08, .65], .086, .052);
    eyes.plate(0xff6a24, [s * .28, .09, .59], [
      [s * .13, .03, .67], [s * .28, .024, .61], [s * .43, .22, .46], [s * .30, .17, .55],
    ]);
    eyes.spar(0xffe9a1, [s * .37, .151, .523], [s * .145, .069, .679], .039, .021);
  }
  eyes.spar(jade, [0, .44, .38], [0, .22, .65], .056, .024, 4);
  mask.mount(head, shell);
  eyes.mount(head, light, false);
  return head;
}

function makeSide(torso: Group, base: Group, sign: number, shell: Material, light: Material, bladeLight: Material, silk: Material) {
  const half = pivot(torso, 'Thorax half'), feet = pivot(base, 'Tripod');
  half.scale.x = feet.scale.x = sign;
  const legs = [0, 1, 2].map(index => makeLeg(feet, shell, index));
  const dorsal = pivot(half, 'Dorsal armour hinge', .42, .82, -.40);
  const shellLeaf = facets();
  for (let i = 0; i < 3; i++) {
    const z = -.59 * i, x = -.085 * i, y = -.10 * i;
    shellLeaf.plate(i === 0 ? crest : chitin, [x + .29, y + .32, z - .27], [
      [x - .34, y + .09, z + .28], [x + .29, y + .17, z + .31], [x + .51, y - .05, z + .01],
      [x + .46, y - .14, z - .55], [x + .07, y + .08, z - .71], [x - .25, y + .07, z - .49],
    ], [x + .09, y - .22, z - .21]);
    shellLeaf.seam(i === 0 ? gold : amber, .044, [
      [x + .29, y + .18, z + .31], [x + .52, y - .043, z + .01], [x + .46, y - .13, z - .55],
    ]);
    shellLeaf.spar(jade, [x - .18, y + .174, z + .10], [x + .17, y + .29, z - .18], .031, .02);
  }
  shellLeaf.mount(dorsal, shell);
  const wing = pivot(half, 'Chitin flight wing', .57, .71, -.51);
  makeWings(wing, shell, silk);
  wing.visible = false;

  const shoulder = pivot(half, 'Pauldron hinge', .78, .84, .31);
  const pauldron = facets();
  for (let i = 0; i < 3; i++) {
    const x = i * .18, y = -.156 * i, z = -.115 * i;
    const rim: Point[] = [[x - .24, y + .18, z + .32], [x + .31, y + .28, z + .38],
      [x + .57, y + .11, z + .11], [x + .73, y + .06, z - .58],
      [x + .34, y + .22, z - .45], [x - .29, y + .1, z - .29]];
    pauldron.plate(i === 0 ? crest : chitin, [x + .26, y + .47, z - .08], rim, [x + .22, y - .13, z - .06]);
    pauldron.seam(i === 0 ? ivory : i === 1 ? gold : amber, .051, [rim[0], rim[1], rim[2], rim[3]]);
  }
  pauldron.spar(amber, [.29, .44, -.09], [.52, .74, -.76], .122);
  pauldron.mount(shoulder, shell);
  const shoulderLight = facets();
  shoulderLight.seam(jade, .043, [[-.13, .262, .28], [.18, .42, .16], [.29, .47, -.06], [.49, .356, -.30]]);
  shoulderLight.mount(shoulder, light, false);

  const upper = pivot(half, 'Upper arm', .86, .83, .38);
  const elbow = pivot(upper, 'Elbow', 0, 0, .64);
  const wrist = pivot(elbow, 'Obsidian cleaver', 0, 0, .62);
  const arm = facets(), forearm = facets();
  arm.spar(amber, [0, 0, -.11], [0, 0, .64], .23, .145);
  arm.spar(chitin, [.08, .086, -.05], [.025, .04, .60], .22, .138);
  forearm.spar(obsidian, [0, 0, -.12], [0, 0, .62], .238, .15);
  forearm.plate(crest, [.043, .26, .22], [
    [-.17, .052, -.05], [.22, .053, -.06], [.27, .062, .31], [.05, .1, .61], [-.18, .08, .44],
  ], [0, -.13, .27]);
  forearm.seam(gold, .043, [[.22, .056, -.06], [.27, .075, .31], [.05, .12, .61]]);
  arm.mount(upper, shell);
  forearm.mount(elbow, shell);
  makeBlade(wrist, shell, bladeLight);
  return { sign, legs, dorsal, wing, shoulder, upper, elbow, wrist };
}

type Arm = [
  shoulderYaw: number, shoulderPitch: number, elbowYaw: number, elbowPitch: number,
  bladePitch: number, bladeRoll: number,
];
const guard: Arm = [.56, .50, -.19, -.48, .12, -.11];
const brace: Arm = [.86, .57, -.40, -.42, .14, -.28];
const firstWind: Arm = [1.48, -.30, -.09, -.47, .06, .38];
const firstHit: Arm = [.31, .57, -.44, -.50, .05, -.52];
const secondWind: Arm = [1.57, .69, -.06, -.51, .08, -.31];
const secondHit: Arm = [.23, -.29, -.17, -.15, .16, .26];
const cleaveWind: Arm = [1.73, -.15, .08, -.39, .03, .61];
const cleaveHit: Arm = [.37, .68, -.48, -.58, .09, -.67];
const crouch: Arm = [1.01, .56, -.34, -.61, .15, -.33];
const pounce: Arm = [1.64, .03, .44, -.09, .12, .27];
const rushReady: Arm = [.50, .36, -.44, -.26, .03, -.55];
const rush: Arm = [.23, .21, -.16, -.34, .05, -.29];
const crossCharge: Arm = [.23, -.13, -.79, .08, .12, .28];
const crossRelease: Arm = [1.24, -.18, -.12, -.26, .14, -.33];
const overhead: Arm = [.25, -1.08, -.07, -.41, -.13, .15];
const planted: Arm = [.18, .83, .05, -.51, -.05, -.17];
const embedded: Arm = [.45, .76, -.23, -.47, -.07, -.19];
const spreadArms: Arm = [1.20, -.33, .20, -.37, .12, .25];
const tired: Arm = [.78, .61, -.27, -.35, .10, -.26];

const clamp = MathUtils.clamp;
const mix = MathUtils.lerp;
const ease = (a: number, b: number, t: number) => MathUtils.smoothstep(t, a, b);

export function createKharvexBody(root: Group): (b: Kharvex, time: number, still: boolean) => void {
  const shell = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .67, metalness: .22 });
  const light = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const bladeLight = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const silk = new MeshBasicMaterial({
    vertexColors: true, side: DoubleSide, transparent: true, opacity: .45, depthWrite: false, forceSinglePass: true,
  });
  const base = pivot(root, 'Kharvex body');
  const torso = pivot(base, 'Thorax', 0, 1.42, 0);
  const chest = facets(), sockets = facets(), vents = facets();
  chest.spar(obsidian, [0, .28, -1.57], [0, .59, .61], .34, .76, 8);
  chest.plate(chitin, [0, .97, .59], [
    [0, .00, .80], [.59, .22, .69], [.82, .57, .33], [.53, .91, -.03], [0, 1.03, -.40],
    [-.53, .91, -.03], [-.82, .57, .33], [-.59, .22, .69],
  ], [0, .36, -.44]);
  chest.plate(amber, [0, .65, 1.01], [
    [0, .15, .82], [.22, .44, .84], [.22, .72, .75], [0, .88, .76], [-.22, .72, .75], [-.22, .44, .84],
  ], [0, .48, .73]);
  sockets.plate(jade, [0, .58, 1.04], [[0, .35, .94], [.10, .56, .993], [0, .73, .95], [-.10, .56, .993]]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = .14 + i * .18, z = .17 + i * .025;
      chest.plate(i === 2 ? crest : chitin, [s * .49, y + .15, z + .50], [
        [s * .21, y, z + .58], [s * .61, y - .02, z + .40], [s * .79, y + .09, z + .12], [s * .39, y + .17, z + .27],
      ]);
      sockets.spar(jade, [s * .27, y + .027, z + .567], [s * .64, y + .032, z + .402], .024, .017, 4);
      const back = -.46 - i * .42;
      vents.seam(orange, .077, [[s * .08, .77 - i * .09, back - .08],
        [s * .26, .89 - i * .09, back - .13], [s * .46, .75 - i * .09, back + .11]]);
      vents.spar(gold, [s * .24, .914 - i * .09, back - .125], [s * .35, .867 - i * .09, back - .025], .035);
    }
  }
  chest.mount(torso, shell);
  sockets.mount(torso, light, false);
  const exposed = vents.mount(torso, light, false);
  exposed.visible = false;
  const head = makeHead(torso, shell, light);
  const sides = [-1, 1].map(sign => makeSide(torso, base, sign, shell, light, bladeLight, silk));

  // Keep the last visible pose through the short changeover between consecutive actions.
  const current = sides.map(() => [...guard]);
  const previous = sides.map(() => [...guard]);
  let lastStage: Kharvex['stage'] | undefined;
  let lastIndex = 1, changeTime = -Infinity;

  return (b, time, still) => {
    const t = progress(b), stage = b.stage;
    const airborne = b.phase === 3;
    const moving = (stage === 'pounce' || stage === 'rush') && b.travel > 0;
    const breathing = still ? 0 : Math.sin(time * 4);
    const flapping = still ? 0 : Math.sin(time * 23);
    const unfolding = stage === 'molt' ? ease(.23, .85, t) : airborne ? 1 : 0;
    const opening = stage === 'molt' ? ease(.05, .44, t) : airborne ? 1 : 0;
    const transition = lastStage !== undefined && (stage !== lastStage || b.index !== lastIndex);
    if (transition) {
      changeTime = time;
      // The simulation can advance to the next stage on the same tick as contact.
      const impact = b.impact;
      let finish: Arm | undefined;
      if (impact && impact.age <= .04 && impact.stage === lastStage) {
        if (lastStage === 'first') finish = firstHit;
        if (lastStage === 'second') finish = secondHit;
        if (lastStage === 'cleave') finish = cleaveHit;
      }
      for (let i = 0; i < sides.length; i++) {
        const from = finish && impact?.side === sides[i].sign ? finish : current[i];
        for (let j = 0; j < guard.length; j++) previous[i][j] = from[j];
      }
    }
    const enter = still ? 1 : ease(0, .055, time - changeTime);
    lastStage = stage;
    lastIndex = b.index;

    let ready = ease(0, .53, t), action = ease(.70, .995, t);
    let lift = airborne ? .37 + .048 * breathing : .024 * breathing;
    let pitch = -.04, turn = 0, lean = 0, shift = 0, tilt = -.09;
    let wingFold = .21, wingBeat = airborne ? .25 : 0, tuck = airborne ? .17 : 0;
    let load = guard, hit = guard, rest = guard, oneArm = false;

    switch (stage) {
      case 'hunt':
        pitch = airborne ? .20 : .01;
        tilt = -.12 - .035 * breathing;
        wingFold = .07;
        wingBeat = .32;
        break;
      case 'first':
      case 'second':
      case 'cleave': {
        const first = stage === 'first', followup = stage === 'second';
        oneArm = true;
        load = first ? firstWind : followup ? secondWind : cleaveWind;
        hit = first ? firstHit : followup ? secondHit : cleaveHit;
        rest = brace;
        action = ease(followup ? .65 : .73, .985, t);
        turn = b.side * mix(.37 * ready, -.28, action);
        lean = b.side * mix(.13 * ready, -.13, action);
        pitch = mix((followup ? .13 : -.12) * ready, followup ? -.13 : .14, action);
        tilt = -.10 - pitch * .55;
        lift += -.12 * ready + (followup ? .18 : -.05) * action;
        shift = .10 * action;
        wingFold = .29;
        break;
      }
      case 'leap':
        load = crouch;
        hit = guard;
        ready = ease(0, .12, t) * (1 - ease(.25, .5, t)) + ease(.85, 1, t);
        action = 0;
        pitch = .2 * ready;
        tuck = .3 * Math.sin(Math.PI * t);
        wingFold = .4;
        break;
      case 'volley': {
        // One swing for each wave. The side flips as the wave leaves.
        const swing = b.elapsed * 60 / waveConfig.gapTicks % 1;
        oneArm = true;
        load = firstWind;
        hit = firstHit;
        rest = brace;
        ready = 1 - ease(.5, .95, swing);
        action = 1 - ease(0, .45, swing);
        turn = b.side * mix(.3, -.28, action);
        lean = b.side * mix(.1, -.12, action);
        pitch = .12 * action;
        wingFold = .36;
        break;
      }
      case 'dive': {
        const fall = b.travel;
        load = spreadArms;
        hit = planted;
        ready = ease(0, .3, t);
        action = ease(0, .7, fall);
        pitch = mix(-.25 * ready, .62, action);
        tilt = -.1 - .2 * action;
        tuck = .3 * ready;
        wingFold = mix(.05, .55, action);
        wingBeat = .4 * (1 - action);
        break;
      }
      case 'pounce':
        load = crouch;
        hit = pounce;
        action = ease(0, .24, b.travel) * (1 - ease(.80, 1, b.travel));
        lift = (airborne ? .18 : 0) - (.15 + .025 * b.index) * ready
          + (still ? .13 : .29) * Math.sin(Math.PI * b.travel);
        pitch = mix(.18 * ready, .42, action);
        tilt = -.18 - pitch * .48;
        lean = b.side * (.09 + .02 * b.index) * action;
        tuck = .10 * ready + .29 * action;
        wingFold = .24 + .25 * action;
        wingBeat = .23 * (1 - action);
        break;
      case 'cross':
        load = crossCharge;
        hit = crossRelease;
        ready = ease(0, .58, t);
        action = ease(.78, 1, t);
        pitch = mix(-.10 * ready, .16, action);
        lift += .10 * ready - .17 * action;
        shift = -.11 * ready + .23 * action;
        wingFold = .34;
        break;
      case 'bolt':
        load = hit = crossRelease;
        ready = 1 - ease(.08, .70, t);
        action = 0;
        pitch = .16 * ready;
        shift = .12 * ready;
        break;
      case 'chop':
        load = overhead;
        hit = planted;
        ready = ease(0, .50, t);
        action = ease(.77, .985, t);
        pitch = mix(-.23 * ready, .15, action);
        lift = mix(lift + .22 * ready, -.15, action);
        tilt = .12 * ready - .26 * action;
        shift = mix(-.11 * ready, .19, action);
        wingFold = .33;
        break;
      case 'rift': {
        const pulse = Math.sin(Math.PI * ease(0, .66, t));
        load = planted;
        hit = brace;
        ready = 1 - ease(.36, 1, t);
        action = (1 - ready) * .54;
        lift = -.13 + .066 * pulse;
        pitch = .18 - .10 * pulse;
        lean = b.side * .13 * pulse;
        tuck = 0;
        wingFold = .14;
        wingBeat = .12;
        break;
      }
      case 'rush':
        load = rushReady;
        hit = rush;
        action = ease(0, .20, b.travel);
        lift = .04 - .19 * ready + .13 * action;
        pitch = .23 * ready + .24 * action;
        tilt = -.16 - .21 * action;
        shift = .11 * action;
        wingFold = .27 + .21 * action;
        wingBeat = .26 * (1 - action);
        tuck = .23 * action;
        break;
      case 'molt':
        load = spreadArms;
        hit = guard;
        ready = opening;
        action = ease(.76, 1, t);
        lift = -.17 * opening + .54 * unfolding;
        pitch = .22 * opening - .33 * unfolding;
        tilt = .26 * opening - .38 * unfolding;
        wingFold = mix(.53, .20, unfolding);
        wingBeat = .34 * ease(.60, .93, t);
        tuck = .17 * unfolding;
        break;
      case 'stuck':
      case 'recover': {
        const stuck = stage === 'stuck';
        load = stuck ? embedded : tired;
        hit = guard;
        ready = 1 - ease(stuck ? .71 : .46, 1, t);
        action = 0;
        lift = mix(lift, stuck ? -.24 : -.16, ready);
        pitch = (stuck ? .27 : .17) * ready;
        tilt = .21 * ready;
        shift = .17 * ready;
        tuck *= 1 - ready;
        wingFold = .24 + .22 * ready;
        wingBeat *= 1 - ready;
        break;
      }
    }

    const phaseHeat = stage === 'rush' ? .61 + .39 * action : stage === 'molt' ? opening * .75 : 0;
    bladeLight.color.setRGB(1, mix(1, .34, phaseHeat), mix(1, .16, phaseHeat));
    exposed.visible = opening > .12;
    silk.opacity = .42 + .05 * unfolding;
    const flightLift = still ? Math.min(lift, .24) : lift;
    torso.position.set(0, 1.42 + flightLift, shift);
    torso.rotation.set(pitch, turn, lean, 'YXZ');
    head.rotation.set(tilt, -turn * .62, -lean * .47);

    for (let i = 0; i < sides.length; i++) {
      const { sign, legs, dorsal, wing, shoulder, upper, elbow, wrist } = sides[i];
      const solo = !oneArm || b.side === sign;
      const source = solo ? load : rest, finish = solo ? hit : rest;
      const charge = solo ? ready : ready * .73, strike = solo ? action : action * .22;
      const crossStagger = stage === 'cross' ? sign * .065 * charge * (1 - strike) : 0;
      const angles = current[i];
      for (let j = 0; j < guard.length; j++) {
        const target = mix(mix(guard[j], source[j], charge), finish[j], strike);
        angles[j] = mix(previous[i][j], target, enter);
      }
      upper.rotation.set(angles[1] + crossStagger, angles[0], 0, 'YXZ');
      elbow.rotation.set(angles[3], angles[2], 0, 'YXZ');
      wrist.rotation.set(angles[4], 0, angles[5] + crossStagger, 'YXZ');
      shoulder.rotation.set(angles[1] * .28, angles[0] * .28, .27 * opening + angles[5] * .16, 'YXZ');

      dorsal.rotation.set(-.10 * opening, -.27 * opening, .36 * opening, 'YXZ');
      dorsal.position.x = .42 + .17 * opening;
      wing.visible = unfolding > .001;
      wing.scale.setScalar(Math.max(.001, unfolding));
      wing.rotation.set(.18 - .22 * flapping * wingBeat, wingFold, .17 + flapping * wingBeat, 'YXZ');

      const walking = stage === 'hunt' && !still && !airborne;
      const compressed = clamp(-flightLift, 0, .24);
      for (let j = 0; j < legs.length; j++) {
        const hip = legs[j];
        const step = time * 13 + (i + j) * Math.PI;
        hip.position.y = (j === 0 ? 1.23 : j === 1 ? 1.12 : 1.02) + Math.max(0, flightLift) * .78;
        hip.rotation.set(
          (j - 1) * .13 * tuck,
          (j - 1) * (.48 * tuck - .29 * compressed) + (walking ? .21 * Math.sin(step) : 0) + .10 * sign * turn,
          tuck * .69 + (walking ? Math.max(0, Math.cos(step)) * .11 : 0) + (moving ? .05 : 0),
          'YXZ',
        );
      }
    }
  };
}

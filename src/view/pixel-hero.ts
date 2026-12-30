import {
  DataTexture, Group, Mesh, MeshBasicMaterial, NearestFilter, PlaneGeometry, SRGBColorSpace, Vector3,
} from 'three';
import type { Object3D } from 'three';
import type { Form } from '../game/elements';

type Outfit = Form | 'base' | 'frost';
export type PixelHeroAction = 'ready' | 'guard' | 'windup' | 'strike' | 'slam' | 'dash' | 'flight' | 'hurt' | 'land';

type Frame = {
  form?: Form;
  frost: boolean;
  broken: boolean;
  action: PixelHeroAction;
  gait: number;
  movementYaw: number;
  hurt: number;
  gripMask: number;
  lift: number;
};

const width = 60, height = 50, center = width / 2, foot = 35;
const pixel = 0.072;
const stride = [0, 2, 4, 2, 0, -2, -4, -2];

// Five views of the head, with the two diagonal views and profile mirrored for the left.
// Upper-case hair pixels are reflected light. Lower-case pixels shape the fringe and nape.
const heads = [
  [
    '....B..C..B....',
    '..b.BCBCBBC.b..',
    '..bBCCCCBCBBb..',
    '.bBCCCBCCBBBbb.',
    '.aBCCBBCBBBBba.',
    'baBCBbBCBbBBbab',
    '.aBBbaBBbabBba.',
    '..abasTbasTaba.',
    '..asooTTTooTs..',
    '...seoTTTeos...',
    '...sTTTuTTts...',
    '.....sTTts.....',
  ], [
    '...B..C..B.....',
    '.b.BBCCBCB.b...',
    '..bBCCCCBBBb...',
    '.bBCCCBBCBBbb..',
    'b.BCCBBCBBBBba.',
    '.aBCBbBCBbBBba.',
    'b.BBbaBBbabBba.',
    '.aabbasTbTsTb..',
    '..aabtTooTTos..',
    '...astTeoTTe...',
    '....sstTTTTu...',
    '......stTTs....',
  ], [
    '....B..C.B.....',
    '.b.BBCCBCB.....',
    '..bBCCCBBBBb...',
    'b.BCCCBBCBBBb..',
    '.aBCCBBCBBbBba.',
    'b.BCBbBCBbBBb..',
    '..aBBbaBBbabs..',
    '.aabbasbTTooT..',
    '...abastTTeoTs.',
    '...aasstTTTTu..',
    '.....sstTTts...',
    '.......stts....',
  ], [
    '....B..C.B.....',
    '.b.BBCCBCB.b...',
    '..bBCCCBBBBb...',
    'b.BCCCBBCBBBb..',
    '.aBCCBBCBBbBba.',
    'b.BCBbBCBbBBb..',
    '..aBbbabBBbaB..',
    '..aBBbabbbbaTs.',
    '...abBbaBbaTts.',
    '...aabbabbaTs..',
    '.....aababss...',
    '.......aas.....',
  ], [
    '....B..C..B....',
    '..b.BCBCBBC.b..',
    '..bBCCCCBCBBb..',
    '.bBCCCBCCBBBbb.',
    '.aBCCBBCBBBBba.',
    'baBCBbBCBbBBbab',
    '.aBbbabBBbabb..',
    '..aBBbabBBbba..',
    '..abBbabaBba...',
    '...aabbabba....',
    '....aabaaba....',
    '.....aasaa.....',
  ],
];

const tunics = [
  [
    '..rRHHHHHRr..',
    '.jGRrRHRrGGj.',
    'jGGGrRHRrGGGg',
    'ggGGgrRgGGGgg',
    '.pGjGgJgGjGp.',
    '.ppGjgJgjGpp.',
    '..pPGjjjGPp..',
    '..ppPGgGPpp..',
    '..opppPppoo..',
    '..opgJjgpoo..',
    '..pppPppppp..',
  ], [
    '...rRHHHRr...',
    '..jGrRHHHrr..',
    '.jGGjgrRRGg..',
    '.gGGGGgrRgJ..',
    '.pGGGjGggJg..',
    '..pGjjGgggp..',
    '..ppGGgGJgp..',
    '..pppggggpo..',
    '..ooppppPoo..',
    '..oppggJjoo..',
    '..ppppPPppp..',
  ], [
    '..rRHHHHHRr..',
    '.jGrRRRRRrGj.',
    'jGGGrRHRrGGGg',
    'gGGGgRHRgGGGg',
    '.gGGgRHrgGGg.',
    '.gGGgRrGgGGg.',
    '..gGGrRggGg..',
    '..oopppppoo..',
    '..gGjGgGjGg..',
    '..gGjGgGjGg..',
    '..gGGGgGGGg..',
  ],
];

const colors = {
  o: 0x151724, p: 0x27304a, P: 0x475374, k: 0x452b2e, K: 0xab7650, l: 0x74493b,
  a: 0x666b94, b: 0xb3bedd, B: 0xe6ebf8, C: 0xffffff,
  s: 0x905567, t: 0xcb856f, T: 0xeeb28a, u: 0xffd8a5, e: 0xaff8eb,
};

// Armor (shadow, base, light, emblem) and scarf (shadow, base, light).
const outfits: Record<Outfit, readonly number[]> = {
  base:  [0x28345d, 0x3f5689, 0x6785b4, 0xdca650, 0x5c1a37, 0x9c2b45, 0xd64a50],
  grass: [0x1d573a, 0x3b8644, 0x78b753, 0xe5f07a, 0x4a3423, 0x7d5a30, 0xb88c45],
  earth: [0x5a3533, 0x8f593d, 0xc28a54, 0xffca62, 0x552426, 0x8f3d30, 0xc7643f],
  wind:  [0x1a5c69, 0x32958f, 0x6dcfba, 0xd4fff1, 0x31578a, 0x5b92c4, 0xa4d6ec],
  storm: [0x3b305f, 0x5d4e8b, 0x8f7ebd, 0xf2bd3c, 0x8a4a1c, 0xd08a22, 0xffc83d],
  ice:   [0x314990, 0x507bc5, 0x87baeb, 0xe6ffff, 0x6d7fb0, 0xa9bfe0, 0xdcecfb],
  fire:  [0x721c34, 0xb23437, 0xe2603f, 0xffd36a, 0x7a2a1f, 0xd2571f, 0xff9a2e],
  frost: [0x387dba, 0x77badf, 0xb5f2ff, 0xffffff, 0x355b94, 0x5088c5, 0x9befff],
};

function blend(from: number, to: number, amount: number) {
  let rgb = 0;
  for (const shift of [16, 8, 0]) {
    const a = (from >> shift) & 255, b = (to >> shift) & 255;
    rgb |= Math.round(a + (b - a) * amount) << shift;
  }
  return rgb;
}

export function texture(bytes: Uint8Array, w: number, h: number) {
  const map = new DataTexture(bytes, w, h);
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = NearestFilter;
  // The artwork is stored in top-to-bottom row order.
  map.repeat.y = -1;
  map.offset.y = 1;
  map.needsUpdate = true;
  return map;
}

export function contactShadow() {
  const rows = [8, 12, 16, 18, 18, 16, 12, 8];
  const size = 20;
  const bytes = new Uint8Array(size * rows.length * 4);
  rows.forEach((count, y) => {
    const margin = (size - count) / 2;
    for (let x = margin; x < size - margin; x++) {
      const i = 4 * (y * size + x);
      bytes.set([13, 16, 29, x < margin + 2 || x >= size - margin - 2 ? 100 : 175], i);
    }
  });
  const map = texture(bytes, size, rows.length);
  const ground = new Mesh(new PlaneGeometry(1.55, 0.96), new MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false,
  }));
  ground.name = 'Keneji contact shadow';
  ground.rotation.x = -Math.PI / 2;
  ground.onBeforeRender = () => {
    ground.position.y = 0.024 - (ground.parent?.matrixWorld.elements[13] ?? 0);
    ground.updateMatrixWorld();
  };
  return { ground, map };
}

export function createPixelHero(rig: Object3D, hands: readonly [Vector3, Vector3]) {
  const root = new Group();
  const shadow = contactShadow();
  root.add(shadow.ground);
  const bytes = new Uint8Array(width * height * 4);
  const map = texture(bytes, width, height);
  const geometry = new PlaneGeometry(width * pixel, height * pixel);
  geometry.translate(0, (foot - height / 2) * pixel, 0);
  const ink = new MeshBasicMaterial({ map, alphaTest: 0.5, toneMapped: false });
  const body = new Mesh(geometry, ink);
  body.name = 'Keneji pixel sprite';
  body.rotation.order = 'YXZ';
  body.frustumCulled = false;

  const palette: Record<string, number> = { ...colors };
  const cameraRight = new Vector3(), cameraUp = new Vector3();
  const anchor = new Vector3(), world = new Vector3();
  const wrists = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  let frame: Frame | undefined;
  let lastFrame = '';
  let lastPalette = '';
  let flip = 1;

  function put(x: number, y: number, rgb: number, alpha = 255) {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = 4 * (y * width + x);
    bytes[i] = rgb >> 16;
    bytes[i + 1] = rgb >> 8;
    bytes[i + 2] = rgb;
    bytes[i + 3] = alpha;
  }

  function dot(x: number, y: number, color: string) {
    put(center + x * flip, y, palette[color]);
  }

  function fill(x: number, y: number, w: number, h: number, color: string) {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) dot(col, row, color);
    }
  }

  function pattern(rows: string[], x: number, y: number) {
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        if (row[j] !== '.') dot(x + j, y + i, row[j]);
      }
    });
  }

  function limb(x: number, y: number, endX: number, endY: number, color: string, thickness = 3) {
    const steps = Math.max(1, Math.abs(endX - x), Math.abs(endY - y));
    for (let i = 0; i <= steps; i++) {
      const dx = Math.round(x + (endX - x) * i / steps);
      const dy = Math.round(y + (endY - y) * i / steps);
      fill(dx - 1, dy - 1, thickness, thickness, color);
    }
  }

  function outline(hurt: number) {
    const edge = hurt ? 0x3a192e : 0x141927;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = 4 * (y * width + x) + 3;
        if (!bytes[i] && (bytes[i - 4] === 255 || bytes[i + 4] === 255 ||
          bytes[i - 4 * width] === 255 || bytes[i + 4 * width] === 255)) put(x, y, edge, 254);
      }
    }
  }

  function setPalette(outfit: Outfit, hurt: number, broken: boolean) {
    const key = `${outfit}/${hurt}/${broken}`;
    if (key === lastPalette) return;
    lastPalette = key;
    Object.assign(palette, colors);
    ['g', 'G', 'j', 'J', 'r', 'R', 'H'].forEach((color, i) => { palette[color] = outfits[outfit][i]; });
    if (outfit === 'frost') Object.assign(palette, { a: 0x4d72ad, b: 0x89cee7, B: 0xc0f5ff, C: 0xffffff });
    if (outfit === 'earth' && broken) palette.J = 0xfff6d2;
    if (hurt) {
      for (const color in palette) {
        if (color !== 'o') palette[color] = blend(palette[color], 0xffa397, hurt * 0.14);
      }
    }
  }

  // Small silhouettes from the selection portrait: flame, windswept tail, leafy twig, icicles, headband and bolts.
  function haircut(form: Form | undefined, x: number, neck: number, back: boolean, profile: boolean, sway: number, front: boolean) {
    const top = neck - 12;
    function strand(points: readonly (readonly [number, number])[], color: string) {
      for (const [dx, dy] of points) dot(x + dx, top + dy, color);
    }
    if (front) {
      // Tapered spikes with colored tips read clearly after the low-resolution pass.
      if (form === 'fire' || form === 'storm') {
        for (const [tip, height, slant] of [[-6, 0, -1], [-2, -1, 0], [2, -2, 0], [6, 0, 1]] as const) {
          for (let y = height + 1; y < 4; y++) fill(x + tip - (y > height + 1 ? 1 : 0) - (slant > 0 ? 1 : 0), top + y, y > height + 1 ? 3 : 2, 1, 'B');
          dot(x + tip + slant, top + height, 'H');
          dot(x + tip, top + height + 1, form === 'fire' ? 'R' : 'H');
        }
      }
      if (form === 'storm') {
        strand([[-8, 5], [-7, 5], [-7, 6], [8, 5], [7, 5], [7, 6]], 'B');
        if (!back) strand([[1, 1], [1, 2], [0, 3], [1, 3], [0, 4]], 'H');
      }
      if (form === 'earth') {
        fill(x - 6, top + 5, 13, 2, 'R');
        fill(x - 5, top + 5, 6, 1, 'H');
        if (!back) fill(x + 1, top + 5, 2, 2, 'J');
        else { fill(x - 1, top + 7, 1, 4, 'R'); fill(x + 1, top + 7, 1, 3, 'r'); }
      }
      if (form === 'grass') {
        strand([[-8, 2], [-7, 2], [-7, 3], [-6, 3], [-6, 1], [-6, 0]], 'j');
        strand([[-7, 1], [-8, 3], [-5, 4]], 'G');
      }
      if (form === 'ice' && !back) strand([[2, 3], [2, 4], [3, 5], [3, 6], [3, 7]], 'j');
      return;
    }
    if (form === 'ice') {
      // Three icicles point away from the face.
      for (const [y, reach] of [[2, 9], [5, 11], [8, 9]] as const) {
        fill(x - reach + 1, top + y, reach - 5, 2, 'B');
        fill(x - reach, top + y, 2, 1, 'j');
        if (back && !profile) {
          fill(x + 5, top + y, reach - 6, 2, 'B');
          dot(x + reach - 1, top + y, 'j');
        }
      }
    }
    if (form === 'wind') {
      for (let i = 0; i < 7; i++) {
        const y = top + 6 + Math.round(i * 0.4) + (i > 3 ? sway : 0);
        fill(x - 6 - i, y, 1, i > 4 ? 2 : 3, 'B');
        dot(x - 6 - i, y + (i > 4 ? 2 : 3), 'b');
      }
    }
  }

  function draw(direction: number, gaitX: number, gaitY: number, { action, form, broken, frost, hurt, gripMask }: Frame) {
    setPalette(frost ? 'frost' : form ?? 'base', hurt, broken);
    bytes.fill(0);
    const profile = direction === 2;
    const back = direction >= 3;
    const earth = form === 'earth';
    const quick = action === 'dash' || action === 'flight';
    const crouch = action === 'slam' || action === 'land';
    const lean = action === 'hurt' ? -3 : quick ? 4 : action === 'strike' || crouch ? 2 : 0;
    const shift = direction === 0 || direction === 4 ? 0 : lean;
    const drop = crouch ? 4 : quick ? 2 : action === 'hurt' ? 1 : Math.abs(gaitY) === 2 ? -1 : 0;
    const neck = 15 + drop;
    const spread = earth ? 1 : 0;
    const flutter = profile || quick ? -4 : -2 + Math.sign(gaitX);

    // The coat hem swings behind the legs while the scarf trails from the neck.
    const coatLength = form === 'wind' ? 14 : quick ? 13 : 17;
    for (let i = 5; i < coatLength; i++) {
      const sway = Math.round(i * flutter / coatLength / 2);
      const half = Math.min(6 + spread, 3 + Math.floor(i / 4));
      const left = shift + sway - half;
      const span = half * 2 + 1 - (i === coatLength - 1 ? 2 : 0);
      fill(left, neck + i, span, 1, 'g');
      fill(left, neck + i, 2, 1, back || i > 10 ? 'j' : 'G');
      fill(left + span - 2, neck + i, 2, 1, 'G');
    }
    if (!back) {
      // A narrow knot opens into a rippling, forked ribbon.
      const tail = profile || quick ? 11 : 8;
      for (let i = 0; i < tail; i++) {
        const drift = Math.round((quick ? 0.15 : 0.55) * i + 1.1 * Math.sin(i * 0.85 + gaitX * 0.7));
        const x = shift - 4 - i, y = neck + 1 + drift;
        const span = i < 3 ? 2 : i < tail - 2 ? 4 : 5;
        fill(x, y, 1, span, 'R');
        dot(x, y, 'H');
        dot(x, y + span - 1, 'r');
        if (i >= tail - 2) put(center + x * flip, y + 2, palette.r, i === tail - 1 ? 0 : 255);
      }
    }

    function leg(side: number) {
      const hip = side * (profile ? 2 : 3);
      const stepX = quick ? -3 + side * 2 : crouch ? side * 2 : gaitX * side;
      const stepY = quick ? 2 + side : Math.max(0, gaitY * side);
      const toe = hip + stepX;
      const sole = foot - 2 - stepY;
      limb(hip, neck + 10, toe, sole - 2, side < 0 ? 'p' : 'P');
      fill(toe - 1, sole - 4, 3, 3, side < 0 ? 'g' : 'G');
      dot(toe, sole - 4, 'j');
      const tip = toe + (profile ? 0 : -1);
      fill(tip, sole - 2, 4, 3, 'k');
      fill(tip + 1, sole - 2, 2, 1, 'K');
      fill(tip, sole + 1, 4, 1, 'o');
    }

    function arm(side: number) {
      const shoulder = shift + side * (profile ? 3 : 5 + spread);
      const shoulderY = neck + (profile && side > 0 ? 3 : 2);
      const index = (back ? -side * flip : side * flip) > 0 ? 1 : 0;
      const grip = (gripMask & (1 << index)) !== 0;
      let handX = shoulder + side * 2 - Math.sign(gaitX) * side;
      let handY = shoulderY + 6 + Math.sign(gaitY) * side;
      if (action === 'windup' || action === 'guard') {
        handX -= side * 2;
        handY -= action === 'windup' ? 9 : 4;
      } else if (action === 'strike') {
        handX += profile ? 6 : side * 3;
        handY -= 5;
      } else if (quick) {
        handX -= profile ? 5 : side;
        handY -= action === 'flight' ? 6 : 3;
      } else if (action === 'slam') {
        handX += profile ? 3 : side;
        handY += 1;
      }
      if (grip) {
        handX = wrists[index].x * flip;
        handY = wrists[index].y;
      }
      const elbow = Math.round((shoulder + handX) / 2 + side);
      const elbowY = Math.round((shoulderY + handY) / 2 + 1);
      limb(shoulder, shoulderY, elbow, elbowY, side < 0 ? 'g' : 'G', 4);
      limb(elbow, elbowY, handX, handY, 'l');
      fill(shoulder - 1, shoulderY - 1, 3 + spread, 2, side < 0 ? 'G' : 'j');
      fill(handX - 1, handY - 1, 3, 3, 'l');
      dot(handX - 1, handY - 1, 'K');
    }

    leg(-1);
    leg(1);
    const farArm = direction === 0 ? 0 : back ? -1 : 1;
    if (farArm) arm(farArm);
    pattern(tunics[back ? 2 : direction ? 1 : 0], shift - 6, neck);
    if (earth) {
      fill(shift - 6, neck + 2, 3, 4, 'g');
      fill(shift + 4, neck + 2, 3, 4, 'g');
      fill(shift - 6, neck + 1, 3, 2, 'j');
      fill(shift + 4, neck + 1, 3, 2, 'j');
    }
    if (farArm !== -1) arm(-1);
    if (farArm !== 1) arm(1);
    haircut(form, shift, neck, back, profile, Math.sign(gaitX), false);
    pattern(heads[direction], shift - 7, neck - 12);
    haircut(form, shift, neck, back, profile, Math.sign(gaitX), true);
    outline(hurt);
    map.needsUpdate = true;
  }

  body.onBeforeRender = (_renderer, _scene, camera) => {
    if (!frame || !body.parent) return;
    const parent = body.parent.matrixWorld.elements;
    const view = camera.matrixWorld.elements;
    const yaw = Math.atan2(view[8], view[10]);
    const facing = Math.atan2(parent[8], parent[10]);
    const octant = Math.round((facing - yaw) / (Math.PI / 4));
    const direction = Math.abs(octant > 4 ? octant - 8 : octant < -4 ? octant + 8 : octant);
    flip = Math.sin(facing - yaw) < 0 && direction !== 0 && direction !== 4 ? -1 : 1;

    cameraRight.setFromMatrixColumn(camera.matrixWorld, 0);
    cameraUp.setFromMatrixColumn(camera.matrixWorld, 1);
    // Tilt the artwork back slightly so its depth intersects weapons and wings at the body.
    const tilt = Math.atan2(view[9], view[5]) * 0.46;
    body.rotation.set(-tilt, yaw - facing, 0, 'YXZ');
    body.scale.y = 1 / (view[5] * Math.cos(tilt) + view[9] * Math.sin(tilt));
    body.position.y = frame.lift;
    body.updateMatrixWorld();
    anchor.setFromMatrixPosition(body.matrixWorld);
    for (let i = 0; i < hands.length; i++) {
      if (!(frame.gripMask & (1 << i))) continue;
      world.copy(hands[i]).applyMatrix4(rig.matrixWorld).sub(anchor);
      wrists[i].x = Math.max(3 - center, Math.min(center - 4, Math.round(world.dot(cameraRight) / pixel)));
      wrists[i].y = Math.max(3, Math.min(height - 4, Math.round(foot - world.dot(cameraUp) / pixel)));
    }

    const step = stride[frame.gait];
    const gaitX = Math.round(step * Math.sin(frame.movementYaw - yaw) * flip);
    const gaitY = Math.round(step * Math.cos(frame.movementYaw - yaw) / 2);
    const key = `${direction}/${flip}/${gaitX}/${gaitY}/${frame.action}/${frame.form}/${frame.frost}/${frame.broken}/${frame.hurt}/${frame.gripMask}` +
      `/${wrists[0].x}/${wrists[0].y}/${wrists[1].x}/${wrists[1].y}`;
    if (key === lastFrame) return;
    lastFrame = key;
    draw(direction, gaitX, gaitY, frame);
  };

  return {
    root,
    body,
    update(next: Frame) {
      frame = next;
      const rising = Math.max(0, next.lift + (body.parent?.position.y ?? 0));
      shadow.ground.material.opacity = 1 / (1 + rising);
      shadow.ground.scale.setScalar(1 + 0.14 * Math.min(rising, 2));
    },
    dispose() {
      map.dispose();
      geometry.dispose();
      ink.dispose();
      shadow.map.dispose();
      shadow.ground.geometry.dispose();
      shadow.ground.material.dispose();
    },
  };
}

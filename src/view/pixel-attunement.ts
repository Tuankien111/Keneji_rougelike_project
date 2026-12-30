import {
  BoxGeometry, Color, CylinderGeometry, DataTexture, DirectionalLight, DoubleSide, Group,
  HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, NearestFilter,
  OrthographicCamera, RingGeometry, Scene, Sprite, SpriteMaterial, SRGBColorSpace, Vector3,
} from 'three';
import type { WebGLRenderer } from 'three';
import { simulationConfig } from '../game/config';
import type { Playable } from '../game/elements';
import { createKeneji } from './keneji';
import { createPixelAura } from './pixel-aura';
import { createPixelPortrait, portraitPixel } from './pixel-portrait';
import { createWings } from './wings';

const elements = {
  grass: { color: 0xa3ff64, yaw: 0.18 },
  earth: { color: 0xffae54, yaw: 0.09 },
  wind: { color: 0x50fbd5, yaw: 0.06 },
  storm: { color: 0xffdb67, yaw: -0.13 },
  ice: { color: 0x78caff, yaw: 0.13 },
  fire: { color: 0xff8052, yaw: 0.22 },
} satisfies Record<Playable, { color: number; yaw: number }>;
// Free-hand gestures: relaxed fists and open arms.
const gestures: Partial<Record<Playable, readonly [x: number, y: number]>> = {
  fire: [-0.64, 0.96], wind: [-0.90, 1.27], grass: [-0.66, 0.92], storm: [-0.72, 0.98],
};
const neutral = { color: 0x92e9d2, yaw: 0.12 };
const up = new Vector3(0, 1, 0);

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function wristwatch() {
  const rows = [
    '...ss...', '..sSds..', '.bbbBB..', '.bBllBd.', '.BldpBd.',
    '.BlpPBd.', '.dBbbBd.', '..dssd..', '..sds...',
  ];
  const palette: Record<string, number> = {
    s: 0x151b2c, S: 0x6f7a91, d: 0x183341, b: 0x527d83, B: 0xbaeed5,
    l: 0x2da39c, p: 0x82efba, P: 0xf2ffbf,
  };
  const width = rows[0].length;
  const bytes = new Uint8Array(width * rows.length * 4);
  rows.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === '.') return;
      const color = palette[pixel];
      bytes.set([color >> 16 & 255, color >> 8 & 255, color & 255, 255], ((rows.length - y - 1) * width + x) * 4);
    });
  });
  const map = new DataTexture(bytes, width, rows.length);
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = NearestFilter;
  map.needsUpdate = true;
  const watch = new Sprite(new SpriteMaterial({ map, alphaTest: 0.5, transparent: false, toneMapped: false }));
  watch.name = 'Keneji pixel wristwatch';
  return watch;
}

function stage() {
  const root = new Group();
  root.name = 'Attunement plinth';
  const accent = new MeshBasicMaterial({ toneMapped: false });
  const subdued = new MeshBasicMaterial({ toneMapped: false });
  const pulseInk = new MeshBasicMaterial({
    side: DoubleSide, opacity: 0, transparent: true, depthWrite: false, toneMapped: false,
  });
  const sparks = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  function tier(top: number, bottom: number, height: number, y: number, color: number) {
    const mesh = new Mesh(new CylinderGeometry(top, bottom, height, 8),
      new MeshStandardMaterial({ color, flatShading: true, roughness: 0.88 }));
    mesh.rotation.y = Math.PI / 8;
    mesh.position.y = y;
    root.add(mesh);
  }
  tier(1.15, 1.24, 0.15, -0.194, 0x172439);
  tier(1.10, 1.15, 0.05, -0.094, 0x3a4c5d);
  tier(1.02, 1.10, 0.07, -0.034, 0x253447);

  function ring(radius: number, width: number, y: number, material: MeshBasicMaterial, sides = 8) {
    const mesh = new Mesh(new RingGeometry(radius - width, radius, sides, 1, Math.PI / 8), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    root.add(mesh);
    return mesh;
  }
  ring(0.98, 0.032, 0.007, subdued);
  ring(0.78, 0.013, 0.008, subdued);
  const pulse = ring(1.01, 0.025, 0.012, pulseInk, 16);
  const mark = new BoxGeometry(0.044, 0.012, 0.13);
  const mote = new BoxGeometry(0.044, 0.044, 0.044);
  const motes = Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6;
    const tick = new Mesh(mark, i % 3 === 0 ? accent : subdued);
    tick.position.set(Math.sin(angle) * 0.87, 0.013, Math.cos(angle) * 0.87);
    tick.rotation.y = angle;
    root.add(tick);
    const spark = new Mesh(mote, sparks);
    root.add(spark);
    return spark;
  });

  return {
    root,
    update(color: Color, progress: number, time: number) {
      accent.color.copy(color);
      subdued.color.copy(color).multiplyScalar(0.34);
      pulseInk.color.copy(color);
      sparks.color.copy(color);
      pulse.visible = progress < 1;
      pulse.position.y = 0.02 + progress * 2.28;
      pulse.scale.setScalar(0.86 + 0.21 * Math.sin(progress * Math.PI));
      pulseInk.opacity = 0.55 * Math.sin(progress * Math.PI);
      sparks.opacity = 0.32 + 0.46 * Math.sin(progress * Math.PI);
      for (const [i, spark] of motes.entries()) {
        const angle = i * Math.PI / 6 + time * 0.38;
        const altitude = (i * 0.61 + time * 0.39) % 1;
        const radius = 0.89 + 0.22 * (i % 3 === 0 ? 1 : altitude);
        spark.position.set(Math.cos(angle) * radius, 0.08 + altitude * (1.33 + 0.70 * (1 - progress)), Math.sin(angle) * radius);
        spark.scale.setScalar(Math.sin(altitude * Math.PI) * (i % 4 === 0 ? 1.35 : 0.78));
        spark.rotation.y = angle;
      }
    },
  };
}

export function pixelAttunementScene() {
  const scene = new Scene();
  scene.background = new Color(0x101a2a);
  const center = 1.12;
  const camera = new OrthographicCamera(-3, 3, 2.45, -2.45, 0.1, 24);
  camera.position.set(0, 3.02, 8);
  camera.lookAt(0, center, 0);
  const cameraDirection = camera.position.clone().sub(new Vector3(0, center, 0)).normalize();

  const key = new DirectionalLight(0xffe4cb, 2.15);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(neutral.color, 1.65);
  rim.position.set(3, 3, -2);
  scene.add(key, rim, new HemisphereLight(0xdbe6ff, 0x676780, 1.50));

  const plinth = stage();
  const figure = new Group(), stance = new Group();
  const rig = createKeneji(new Vector3(0.56, 1.00, 0.30), true);
  // The pixel rig supplies the weapon anchors and the two wrists used by the sprite.
  const hands = rig.hands!;
  rig.vineGrip.scale.setScalar(0.86);
  rig.root.getObjectByName('FireStaff')?.scale.setScalar(0.79);
  const hero = createPixelPortrait(rig.root, hands);
  const wings = createWings();
  const watch = wristwatch();
  const aura = createPixelAura(portraitPixel);
  // Face the fixed camera, just in front of the portrait plane.
  aura.mesh.quaternion.copy(camera.quaternion);
  aura.mesh.position.copy(cameraDirection).multiplyScalar(0.6);
  figure.add(stance, hero.root, watch, aura.mesh);
  stance.add(rig.root, hero.body, wings.root);
  scene.add(plinth.root, figure);

  const head = new Vector3();
  const accent = new Color(neutral.color), fromColor = accent.clone(), toColor = accent.clone();
  let selection: Playable | undefined;
  let outfit: Playable | undefined;
  let yaw = neutral.yaw, fromYaw = yaw;
  let spread = 0, fromSpread = 0;
  return (renderer: Pick<WebGLRenderer, 'domElement' | 'render'>, form: Playable | undefined, elapsed: number, time: number) => {
    const { clientWidth, clientHeight } = renderer.domElement;
    if (!clientWidth || !clientHeight) return;

    const aspect = clientWidth / clientHeight;
    // Reserve the left column and keep the head and platform between its two text blocks.
    const half = Math.max(2.44, 3.62 / aspect);
    const halfWidth = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    camera.right = halfWidth;
    camera.left = -halfWidth;
    camera.updateProjectionMatrix();
    figure.position.x = plinth.root.position.x = -halfWidth * 0.50;

    if (selection !== form) {
      selection = form;
      fromYaw = yaw;
      fromSpread = spread;
      fromColor.copy(accent);
      toColor.setHex(form ? elements[form].color : neutral.color);
    }
    const progress = form ? Math.min(1, Math.max(0, elapsed / 0.72)) : 1;
    const settle = smooth(progress);
    const reveal = smooth((progress - 0.24) / 0.60);
    if (progress >= 0.34) outfit = form;
    const target = form ? elements[form] : neutral;
    accent.copy(fromColor).lerp(toColor, reveal);
    rim.color.copy(accent);
    plinth.update(accent, progress, time);

    const charge = smooth(progress / 0.30) * (1 - smooth((progress - 0.36) / 0.49));
    const sway = 0.055 * Math.sin(time * 1.85);
    yaw = fromYaw + (target.yaw + sway - fromYaw) * settle + 0.30 * charge;
    stance.rotation.y = yaw;
    spread = form === 'wind'
      ? fromSpread + (1 - fromSpread) * smooth((progress - 0.29) / 0.64)
      : fromSpread * (1 - smooth(progress / 0.40));
    const floating = 0.024 * Math.sin(time * 3.1);
    stance.position.y = 0.036 + 0.52 * floating + 0.075 * charge + spread * (0.05 + 0.48 * floating);
    wings.root.visible = spread > 0.02;
    if (wings.root.visible) {
      const wingWidth = Math.min(0.87, 0.41 * halfWidth / 2.2);
      const wingHeight = 0.46 * (0.38 + 0.62 * spread);
      wings.root.position.y = 1.37 - 1.42 * wingHeight;
      wings.root.scale.set(wingWidth * spread, wingHeight, spread * 0.82);
      wings.update(time);
    }

    const breath = Math.sin(time * 2.7);
    // Hold Mijonia lower and wider so it never covers the face.
    const heavy = outfit === 'storm' ? 1 : 0;
    head.set(0.83 + 0.10 * heavy + 0.07 * charge, 1.72 - 0.24 * heavy + 0.13 * charge + 0.02 * breath, 0.37);
    rig.pose(head, -0.14, 0.05 + charge * 0.07, 0, floating, outfit === 'storm',
      0, outfit, undefined, time / simulationConfig.stepSeconds);
    const gauntlets = outfit === 'earth' || outfit === 'ice';
    if (!gauntlets) {
      const [x, y] = outfit && gestures[outfit] || [-0.56, 0.86];
      hands[0].set(x + charge * 0.20, y + charge * 0.45 + 0.022 * breath, 0.25 + 0.17 * charge);
    }
    hero.update({ form: outfit, restRight: !outfit || outfit === 'wind', time });
    aura.update(outfit, time);
    // Only the untransformed Keneji wears the watch. It vanishes as the new outfit appears.
    watch.visible = !outfit;
    watch.position.copy(hands[0]).multiplyScalar(rig.root.scale.x).applyAxisAngle(up, yaw);
    watch.position.y += stance.position.y + 0.05;
    // Offset towards the viewer so the watch face sits over the cuff.
    watch.position.addScaledVector(cameraDirection, 0.17);
    const size = 0.255 + 0.13 * charge;
    watch.scale.set(size, size * 1.125, 1);
    watch.material.rotation = -0.16 + charge * 0.28;
    renderer.render(scene, camera);
  };
}

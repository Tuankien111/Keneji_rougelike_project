import {
  BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three';
import type { Camera, Scene } from 'three';
import { pixelArt } from './art-mode';
import { makeRimAtlas, rimRandom, rimTexture } from './pixel-foliage';
import type { RimTile } from './pixel-foliage';

type Bounds = { halfWidth: number; halfDepth: number };
type Prop = {
  x: number;
  z: number;
  width: number;
  height: number;
  tile: RimTile;
  torch?: true;
  plum?: true;
};

const groundY = -0.232;
const landReach = 12;
const innerBank = 0.72;
const flameWidth = 1.82;
const flameHeight = 1.58;
const flameInset = 0.38;
const flamePattern = [0, 1, 2, 1, 3, 0, 2, 3];
let rimAtlas: ReturnType<typeof makeRimAtlas> | undefined;

function arrangeRim({ halfWidth, halfDepth }: Bounds, atlas: ReturnType<typeof makeRimAtlas>) {
  const props: Prop[] = [];
  const random = rimRandom(Math.round(halfWidth * 2719 + halfDepth * 983));
  for (let edge = 0; edge < 4; edge++) {
    const alongX = edge % 2 === 0;
    const side = edge < 2 ? -1 : 1;
    const span = alongX ? halfWidth : halfDepth;
    const limit = alongX ? halfDepth : halfWidth;

    function place(along: number, outward: number, width: number, height: number, tile: RimTile,
      details: Pick<Prop, 'torch' | 'plum'> = {}) {
      const normal = side * (limit + Math.max(outward, width / 2 + 0.64));
      props.push({ x: alongX ? along : normal, z: alongX ? normal : along, width, height, tile, ...details });
    }

    // Low pockets leave gaps along the curb for the existing gates and landmarks.
    const pockets = Math.max(3, Math.round(span * 2 / 4.4));
    for (let i = 0; i < pockets; i++) {
      const along = ((i + 0.5) / pockets * 2 - 1) * span + (random() - 0.5) * 1.1;
      const type = (i + edge * 2) % 6;
      if (type === 1 || type === 4) {
        place(along, 2 + random() * 0.65, 2.65 + random() * 1.0, 1.1 + random() * 0.65,
          atlas.walls[(i + edge) % atlas.walls.length]);
      } else {
        const accent = type === 2;
        place(along, 1.64 + random() * 0.45, 1.6 + random() * 0.95, 0.72 + random() * 0.48,
          atlas.shrubs[accent ? 2 : i % 2], accent ? { plum: true } : undefined);
      }
    }

    const torchSites = alongX ? [-0.91, edge === 0 ? 0.27 : -0.18, 0.86] : [-0.85, 0.05, 0.8];
    for (const fraction of torchSites) {
      const along = (span + 0.55) * fraction;
      place(along, 1.43 + random() * 0.38, 0.92, 1.84 + random() * 0.27, atlas.torch, { torch: true });
    }

    const groves = Math.max(3, Math.round(span * 2 / 4.9));
    for (let i = 0; i < groves; i++) {
      const along = ((i + 0.35) / (groves - 0.3) * 2 - 1) * (span + 2.0) + (random() - 0.5) * 1.5;
      const accent = (i + edge + 1) % 4 === 0;
      const small = (i + edge) % 3 === 1;
      const width = small ? 2.15 + random() * 0.7 : 3.5 + random() * 1.4;
      const height = width * (0.94 + random() * 0.33);
      place(along, small ? 1.95 + random() * 0.9 : 2.85 + random() * 1.25,
        width, height, atlas.trees[accent ? 2 : (i + edge) % 2], accent ? { plum: true } : undefined);
      place(along + (i % 2 ? -1.9 : 1.8), 4.3 + random() * 1.45, 2.4 + random() * 1.1, 0.9 + random() * 0.65,
        atlas.shrubs[i % 2]);
    }

    // A second, offset tree line gives the rim depth at diagonal and wide views.
    for (let i = 0; i < groves + 1; i++) {
      const along = ((i + random() * 0.48) / groves * 2 - 1) * (span + 5.0);
      const width = 3.15 + random() * 2.15;
      const accent = (i + edge * 2) % 7 === 0;
      place(along, 6.0 + random() * 3.0, width, width * (0.97 + random() * 0.29),
        atlas.trees[accent ? 2 : 1], accent ? { plum: true } : undefined);
    }
  }
  return props;
}

function buildGround({ halfWidth, halfDepth }: Bounds, props: Prop[]) {
  const density = 12;
  const width = 2 * (halfWidth + landReach);
  const depth = 2 * (halfDepth + landReach);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(depth * density);
  const ink = canvas.getContext('2d')!;
  const random = rimRandom(22013);
  const border = (x: number, y: number) => Math.max(
    Math.abs(x - canvas.width / 2) - halfWidth * density, Math.abs(y - canvas.height / 2) - halfDepth * density,
  ) / density;

  function dash(color: string, x: number, y: number, w: number, h: number) {
    ink.fillStyle = color;
    ink.fillRect(x, y, w, h);
  }

  function patch(color: string, x: number, y: number, rx: number, ry: number) {
    ink.fillStyle = color;
    for (let step = -ry; step <= ry; step += 2) {
      const w = Math.round(rx * Math.sqrt(1 - (step / (ry + 1)) ** 2));
      const shift = (Math.floor((step + ry) / 2) % 3) - 1;
      ink.fillRect(x - w + shift, y + step, w * 2, Math.min(2, ry - step + 1));
    }
  }

  dash('#273238', 0, 0, canvas.width, canvas.height);
  const patches = Math.round(width * depth / 2);
  for (let i = 0; i < patches; i++) {
    const x = Math.floor(random() * canvas.width);
    const y = Math.floor(random() * canvas.height);
    const distance = border(x, y);
    if (distance < innerBank || distance > landReach - 0.8) continue;
    const w = 5 + Math.floor(random() * 19);
    const h = 3 + Math.floor(random() * 14);
    const mossy = distance > 2.2 && i % 3 !== 0;
    patch(mossy ? '#202e2d' : '#222d33', x, y + 2, w, h);
    patch(mossy ? '#2b4038' : '#303b42', x - 1, y, Math.max(3, w - 2), Math.max(2, h - 2));
    if (i % 7 === 0) patch(mossy ? '#324c40' : '#354449', x - 4, y - 1, Math.floor(w / 2), Math.floor(h / 2));
  }

  for (const prop of props) {
    const x = Math.round((prop.x + width / 2) * density);
    const y = Math.round((prop.z + depth / 2) * density);
    const r = Math.round(prop.width * density * 0.51);
    patch('#131d2580', x + 2, y + 2, r, Math.max(3, Math.round(r * 0.48)));
    patch('#151e24b0', x, y, Math.max(4, r - 2), Math.max(2, Math.round(r * 0.28)));
    if (prop.torch) {
      patch('#ca84492b', x, y + 1, 15, 12);
      patch('#e698512e', x, y, 10, 8);
      patch('#ffc46740', x, y, 5, 4);
    }
    if (prop.plum) {
      for (let i = 0; i < 24; i++) {
        const dx = Math.round((random() - 0.5) * r * 2.6);
        const dy = Math.round((random() - 0.5) * r * 1.65);
        dash(i % 4 === 0 ? '#83515a' : '#523747', x + dx, y + dy, i % 3 === 0 ? 3 : 2, 1);
      }
    }
  }

  for (let i = 0; i < patches * 5; i++) {
    const x = Math.floor(random() * canvas.width);
    const y = Math.floor(random() * canvas.height);
    const distance = border(x, y);
    if (distance < innerBank || distance > landReach - 0.65) continue;
    if (i % 4 === 0) {
      // Split flagstone chips and their offset highlights.
      const length = 3 + Math.floor(random() * 7);
      dash('#1d272e', x + 1, y + 1, length, 2);
      dash('#414e54', x, y, length, 1);
      dash('#354247', x + 1, y + 1, length - 2, 1);
    } else if (i % 5 === 0 && distance > 1.45) {
      const lift = 1 + Math.floor(random() * 4);
      dash('#182e2d', x - 3, y + 1, 8, 2);
      dash('#4a6d56', x, y - lift, 1, lift + 2);
      dash('#395b4c', x - 3, y - 1, 3, 1);
      dash('#44624d', x + 1, y, 2, 1);
      dash('#5d785c', x + 2, y - 2, 2, 1);
    } else {
      dash(i % 2 ? '#354248' : '#223038', x, y, i % 3 ? 1 : 2, 1);
    }
  }

  const lip = Math.floor(landReach * density - Math.ceil(innerBank * density));
  ink.clearRect(lip, lip, canvas.width - 2 * lip, canvas.height - 2 * lip);
  // The irregular lip gives way to the existing roadside immediately outside the curb.
  for (let x = 0; x < canvas.width - 2 * lip; x += 3) {
    const cut = 1 + Math.floor(random() * 5);
    ink.clearRect(lip + x, lip - cut, 3, cut);
    ink.clearRect(lip + x, canvas.height - lip, 3, 6 - cut);
  }
  for (let y = 0; y < canvas.height - 2 * lip; y += 3) {
    const cut = 1 + Math.floor(random() * 5);
    ink.clearRect(lip - cut, lip + y, cut, 3);
    ink.clearRect(canvas.width - lip, lip + y, 6 - cut, 3);
  }

  const material = new MeshBasicMaterial({ map: rimTexture(canvas), alphaTest: 0.5 });
  const bank = new Mesh(new PlaneGeometry(width, depth), material);
  bank.rotation.x = -Math.PI / 2;
  bank.position.y = groundY;
  return bank;
}

function quadBatch(count: number, material: MeshBasicMaterial, animatedUVs = false) {
  const geometry = new BufferGeometry();
  const positions = new BufferAttribute(new Float32Array(count * 12), 3).setUsage(DynamicDrawUsage);
  const uvs = new BufferAttribute(new Float32Array(count * 8), 2);
  if (animatedUVs) uvs.setUsage(DynamicDrawUsage);
  const indices = new Uint16Array(count * 6);
  for (let i = 0; i < count; i++) {
    const v = i * 4;
    indices.set([v, v + 1, v + 2, v, v + 2, v + 3], i * 6);
  }
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.setAttribute('position', positions);
  geometry.setAttribute('uv', uvs);
  const mesh = new Mesh(geometry, material);
  // The ring can surround a camera at any angle. Its two batches are small enough to draw whole.
  mesh.frustumCulled = false;

  return {
    mesh, positions, uvs,
    setQuad(i: number, x: number, z: number, y: number, height: number, dx: number, dz: number) {
      const v = i * 4;
      positions.setXYZ(v, x - dx, y, z - dz);
      positions.setXYZ(v + 1, x + dx, y, z + dz);
      positions.setXYZ(v + 2, x + dx, y + height, z + dz);
      positions.setXYZ(v + 3, x - dx, y + height, z - dz);
    },
    setTile(i: number, { u0, u1, v0, v1 }: RimTile) {
      const v = i * 4;
      uvs.setXY(v, u0, v0);
      uvs.setXY(v + 1, u1, v0);
      uvs.setXY(v + 2, u1, v1);
      uvs.setXY(v + 3, u0, v1);
    },
  };
}

function clipProjection(center: number, extent: number, slope: number, hit: [number, number]) {
  if (Math.abs(slope) < 0.00001) return Math.abs(center) <= extent;
  const first = (-extent - center) / slope;
  const last = (extent - center) / slope;
  hit[0] = Math.max(hit[0], Math.min(first, last));
  hit[1] = Math.min(hit[1], Math.max(first, last));
  return hit[0] <= hit[1];
}

export function buildPixelRim(scene: Scene, bounds: Bounds): { update(camera: Camera, timeSeconds: number): void } {
  if (!pixelArt) return { update() {} };

  const atlas = rimAtlas ??= makeRimAtlas();
  const props = arrangeRim(bounds, atlas);
  const torchPhases = props.filter((prop) => prop.torch).map(({ x, z }) =>
    Math.abs(Math.round(x * 13 + z * 17)) % flamePattern.length);
  const solids = quadBatch(props.length, new MeshBasicMaterial({ map: atlas.texture, alphaTest: 0.5 }));
  const lights = quadBatch(torchPhases.length, new MeshBasicMaterial({
    map: atlas.texture, transparent: true, depthWrite: false,
  }), true);
  const root = new Group();
  root.name = 'Viền rừng và phế tích';
  root.add(buildGround(bounds, props), solids.mesh, lights.mesh);
  scene.add(root);
  props.forEach(({ tile }, i) => solids.setTile(i, tile));

  const direction = new Vector3();
  const hit: [number, number] = [0, 0];
  const playableX = bounds.halfWidth + 0.13;
  const playableZ = bounds.halfDepth + 0.13;
  let oldSlopeX = NaN;
  let oldSlopeZ = NaN;
  let oldTick = NaN;

  function project(slopeX: number, slopeZ: number, rightX: number, rightZ: number) {
    const forwardX = rightZ;
    const forwardZ = -rightX;
    const forwardReach = Math.abs(forwardX) * playableX + Math.abs(forwardZ) * playableZ;
    const forwardSlope = slopeX * forwardX + slopeZ * forwardZ;
    let torchIndex = 0;

    props.forEach(({ x, z, width, height, torch }, i) => {
      const radius = (torch ? Math.max(width, flameWidth) : width) / 2;
      const top = height + (torch ? flameHeight - flameInset : 0);
      hit[0] = groundY;
      hit[1] = groundY + top;
      // An orthographic eye ray places a point at height y on the ground at (x,z) + slope*y.
      // Clip the sliding horizontal span against the rectangle on its three separating axes.
      const crossesCourt = clipProjection(x, playableX + Math.abs(rightX) * radius, slopeX, hit) &&
        clipProjection(z, playableZ + Math.abs(rightZ) * radius, slopeZ, hit) &&
        clipProjection(x * forwardX + z * forwardZ, forwardReach, forwardSlope, hit);
      const scale = crossesCourt ? Math.max(0, (hit[0] - groundY - 0.03) / top) : 1;
      solids.setQuad(i, x, z, groundY, height * scale, rightX * width / 2, rightZ * width / 2);
      if (torch) {
        lights.setQuad(torchIndex++, x - forwardX * 0.055, z - forwardZ * 0.055,
          groundY + (height - flameInset) * scale, flameHeight * scale,
          rightX * flameWidth / 2, rightZ * flameWidth / 2);
      }
    });
    solids.positions.needsUpdate = true;
    lights.positions.needsUpdate = true;
  }

  function flicker(tick: number) {
    torchPhases.forEach((phase, i) => {
      lights.setTile(i, atlas.flames[flamePattern[(tick + phase) % flamePattern.length]]);
    });
    lights.uvs.needsUpdate = true;
  }

  project(0, -1 / Math.tan(49 * Math.PI / 180), 1, 0);
  flicker(0);
  return {
    update(camera, timeSeconds) {
      camera.getWorldDirection(direction);
      const vertical = Math.max(0.01, -direction.y);
      const slopeX = direction.x / vertical;
      const slopeZ = direction.z / vertical;
      if (slopeX !== oldSlopeX || slopeZ !== oldSlopeZ) {
        oldSlopeX = slopeX;
        oldSlopeZ = slopeZ;
        const length = Math.hypot(slopeX, slopeZ);
        project(slopeX, slopeZ, length > 0.00001 ? -slopeZ / length : 1, length > 0.00001 ? slopeX / length : 0);
      }
      const tick = Math.max(0, Math.floor(timeSeconds * 7));
      if (tick !== oldTick) {
        oldTick = tick;
        flicker(tick);
      }
    },
  };
}

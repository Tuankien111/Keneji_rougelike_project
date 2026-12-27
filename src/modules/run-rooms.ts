import type { GroundPoint } from '../game/contracts';
import type { ObstacleEntity } from '../game/obstacles';
import { floorZero, roomSpec } from '../game/floor-zero';
import type { RunReward, RunRoom, RunSnapshot } from '../game/run';
import type { ChargerSpawn } from './charger';
import { riftTypes } from './rift-enemy';
import type { RiftSpawn } from './rift-enemy';

export interface RoomLayout {
  readonly rift?: readonly RiftSpawn[];
  readonly obstacles: readonly ObstacleEntity[];
  readonly chargers: readonly ChargerSpawn[];
  readonly shooters: readonly {
    id: string;
    position: GroundPoint;
    firstAimSeconds: number;
  }[];
}

const barrierHalf = { x: 1.65, z: 0.26 };
const wallHalf = { x: 2.8, z: 0.4 };
const pillarHalf = { x: 0.7, z: 0.7 };

function obstacle(id: string, position: GroundPoint, halfExtents: GroundPoint, breakable = false): ObstacleEntity {
  return { id, kind: 'obstacle', position, halfExtents, breakable, facing: 0,
    radius: Math.hypot(halfExtents.x, halfExtents.z) };
}

const outpost: RoomLayout = {
  obstacles: [
    obstacle('run-outpost-barrier', { x: 0, z: 1.9 }, barrierHalf, true),
    obstacle('run-outpost-wall', { x: 0, z: 5.2 }, wallHalf),
    obstacle('run-outpost-pillar', { x: 5, z: -0.8 }, pillarHalf),
  ],
  chargers: [{ id: 'run-outpost-charger', position: { x: 0, z: -5.5 }, startDelaySeconds: 0.25 }],
  shooters: [{ id: 'run-outpost-shooter', position: { x: 8.5, z: -7 }, firstAimSeconds: 0.85 }],
};

const vitalityBlockade: RoomLayout = {
  obstacles: [
    obstacle('run-vitality-barrier', { x: -2.6, z: 2.3 }, barrierHalf, true),
    obstacle('run-vitality-wall', { x: -4.6, z: 5.1 }, wallHalf),
    obstacle('run-vitality-pillar', { x: 4.8, z: 1.9 }, pillarHalf),
  ],
  chargers: [
    { id: 'run-vitality-charger-left', position: { x: -3, z: -6 }, startDelaySeconds: 0.65 },
    { id: 'run-vitality-charger-right', position: { x: 7, z: -2.5 }, startDelaySeconds: 1.8 },
  ],
  shooters: [{ id: 'run-vitality-shooter', position: { x: -9, z: -7.5 }, firstAimSeconds: 2.65 }],
};

const thunderBlockade: RoomLayout = {
  obstacles: [
    obstacle('run-thunder-barrier', { x: 4, z: 2 }, barrierHalf, true),
    obstacle('run-thunder-wall', { x: 4.8, z: 4.7 }, wallHalf),
    obstacle('run-thunder-pillar', { x: -3.8, z: -0.8 }, pillarHalf),
  ],
  chargers: [{ id: 'run-thunder-charger', position: { x: 3.6, z: -6.2 }, startDelaySeconds: 0.55 }],
  shooters: [
    { id: 'run-thunder-shooter-left', position: { x: -8.5, z: -5.5 }, firstAimSeconds: 1.25 },
    { id: 'run-thunder-shooter-right', position: { x: 9.3, z: -3.8 }, firstAimSeconds: 2.7 },
  ],
};


const crossings = [
  [
    obstacle('tram-left', { x: -5, z: 1 }, pillarHalf),
    obstacle('tram-right', { x: 5, z: 1 }, pillarHalf),
    obstacle('tram-rail', { x: 0, z: 5 }, barrierHalf, true),
  ],
  [
    obstacle('ring-west', { x: -6, z: 4 }, wallHalf),
    obstacle('ring-east', { x: 5, z: 2 }, barrierHalf, true),
    obstacle('ring-north', { x: 0, z: -4 }, pillarHalf),
    obstacle('ring-south', { x: 1, z: 6 }, pillarHalf),
  ],
];
const checkpoint = [
  obstacle('rift-west', { x: -7, z: 1 }, pillarHalf),
  obstacle('rift-east', { x: 7, z: 1 }, pillarHalf),
  obstacle('rift-south', { x: 0, z: 6 }, barrierHalf, true),
];

export function crossingIndex(room: 3 | 4, route = 0) {
  const stationFirst = (route & 4) === 0;
  return (room === 3) === stationFirst ? 0 : 1;
}

export function roomName(room: RunRoom, route?: number) {
  if (room === 1) return 'Trạm tiền tiêu';
  if (room === 2) return 'Khu phong tỏa';
  if (room === 6) return 'Giao lộ Khe Nứt';
  if (room === 5) return 'Chốt Khe Nứt';
  if (room !== 3 && room !== 4) return floorZero[room].name;
  return crossingIndex(room, route) === 0 ? 'Ga đổ nát' : 'Đường vành đai';
}

export function roomLayout(room: RunRoom, reward: RunReward | null, route?: number): RoomLayout {
  if (room === 6) return { obstacles: [], chargers: [], shooters: [] };
  if (room === 1) return outpost;
  const right = reward === 'thunder' || reward === 'hammer';
  if (room === 2) {
    if (route === undefined || (route & 1) === 0) return right ? thunderBlockade : vitalityBlockade;
    return right ? vitalityBlockade : thunderBlockade;
  }

  // The same route is used for the gate preview and the actual encounter.
  const flank = (route ?? 0) & 2 ? -1 : 1;
  if (room === 5) {
    const escort: RiftSpawn = right
      ? { id: 'escort', species: 'spore', position: { x: 8 * flank, z: -7 }, delay: 2 }
      : { id: 'escort', species: 'reaper', position: { x: -8 * flank, z: -7 }, delay: 0.6 };
    return {
      obstacles: checkpoint, chargers: [], shooters: [],
      rift: [{ id: 'warden', species: 'warden', position: { x: 0, z: -6 }, delay: 0.5 }, escort],
    };
  }
  const left = { x: -9 * flank, z: -7 };
  const east = { x: 9 * flank, z: -7 };
  const chargers = [{ id: 'run-lead', position: left, startDelaySeconds: 0.4 }];
  const shooters = [{ id: 'run-rear', position: east, firstAimSeconds: 1.45 }];
  const support = { x: -8 * flank, z: 7 };
  if (right) shooters.push({ id: 'run-support', position: support, firstAimSeconds: 2.5 });
  else chargers.push({ id: 'run-wing', position: support, startDelaySeconds: 1.65 });

  if (room !== 3 && room !== 4) throw new Error('Cần cấu hình tầng cho phòng ' + room);
  const obstacles = crossings[crossingIndex(room, route)];
  const rift: RiftSpawn[] = [
    { id: 'sickle-west', species: 'reaper', position: { x: -3, z: -8 }, delay: 0.2 },
    { id: 'sickle-east', species: 'reaper', position: { x: 3, z: -8 }, delay: 1.2 },
  ];
  if (room >= 4) {
    rift.push({ id: 'spore', species: 'spore', position: { x: 9 * flank, z: 7 }, delay: 1.3 });
  }
  return { obstacles, chargers, shooters, rift };
}

// Only the elemental demo uses the expanded district and its reinforcements.
export function districtLayout(room: RunRoom, reward: RunReward | null, route?: number): RoomLayout {
  const base = roomLayout(room, reward, route);
  if (room === 6) return base;
  const rift = [...base.rift ?? []];
  function add(species: RiftSpawn['species'], x: number, z: number, delay: number) {
    rift.push({ id: 'district-' + rift.length, species, position: { x, z }, delay });
  }
  if (room === 1 || room === 2 || room === 4) add('shield', -12, -3, 1.4);
  if (room === 2 || room === 3) add('miner', 12, 4, 2.1);
  if (room === 5) {
    add('shield', 11, -3, 1.7);
    add('miner', -12, 4, 2.2);
    add('reaper', -13, -8, 2.8);
    add('reaper', 13, -8, 3.4);
    add('spore', 11, 8, 4);
    add('reaper', -9, 9, 4.6);
  }
  return { ...base, rift };
}

// Same squad and spawn points in both prototypes, so the routes through cover can be compared.
function prototypeLayout(warehouse: boolean): RoomLayout {
  const obstacles: ObstacleEntity[] = [];
  if (warehouse) {
    for (const x of [-5, 5]) for (const z of [-3.8, 3.8]) {
      obstacles.push({ ...obstacle('cargo-' + x + '-' + z, { x, z }, { x: 1.75, z: 1.35 }), surface: 'cargo' });
    }
  } else {
    for (let i = -2; i <= 2; i++) {
      obstacles.push({ ...obstacle('shutter-' + i, { x: i * 3, z: -2.8 }, { x: 1.49, z: .26 }, true), surface: 'shutter' });
    }
  }
  return {
    obstacles, chargers: [],
    shooters: [{ id: 'sentry', position: { x: 0, z: -8.5 }, firstAimSeconds: 1.4 }],
    rift: [
      { id: 'guard', species: 'shield', position: { x: -9.5, z: -5.5 }, delay: 1.3 },
      { id: 'scythe', species: 'scythe', position: { x: 9.5, z: 1 }, delay: .5 },
      { id: 'flank', species: 'reaper', position: { x: -10, z: 5 }, delay: 2.8 },
    ],
  };
}

export function encounterLayout(at: Pick<RunSnapshot, 'room' | 'reward' | 'route' | 'hero' | 'floorZero'>): RoomLayout {
  const spec = roomSpec(at);
  if (!spec) return (at.hero ? districtLayout : roomLayout)(at.room, at.reward, at.route);
  switch (spec.layout) {
    case 'outpost': return {
      obstacles: [{ ...obstacle('evac', { x: -5, z: -3 }, { x: 2.45, z: 1 }), surface: 'car' }],
      chargers: [{ id: 'ram', position: { x: 2, z: -8 }, startDelaySeconds: .55 }],
      shooters: [{ id: 'eye', position: { x: -8, z: -8 }, firstAimSeconds: 1.45 }],
      rift: [{ id: 'guard', species: 'shield', position: { x: 11, z: 4 }, delay: 2.1 }],
    };
    case 'sinkhole': return {
      obstacles: [-7.6, -1.7, 5.5].map((z, i) => ({
        ...obstacle('pit-' + i, { x: 0, z }, { x: 5, z: [1.5, .85, 1.9][i] }), surface: 'pit',
      })),
      chargers: [{ id: 'ram', position: { x: 11, z: 1 }, startDelaySeconds: .9 }],
      shooters: [{ id: 'eye', position: { x: -10, z: -6 }, firstAimSeconds: 1.5 }],
      rift: [
        { id: 'hunter', species: 'reaper', position: { x: -9, z: 3 }, delay: .6 },
        { id: 'mine', species: 'miner', position: { x: 12, z: -8 }, delay: 2.3 },
        { id: 'spore', species: 'spore', position: { x: 5, z: 10 }, delay: 3.2 },
      ],
    };
    case 'platform': return {
      obstacles: [], chargers: [],
      shooters: [-1, 1].map(i => ({ id: 'eye-' + i, position: { x: i * 11, z: i * 6 }, firstAimSeconds: 2 + i * .75 })),
      rift: [
        { id: 'hunter', species: 'reaper', position: { x: 0, z: -9 }, delay: .6 },
        { id: 'guard', species: 'shield', position: { x: -9, z: 1 }, delay: 1.9 },
        { id: 'scythe', species: 'scythe', position: { x: 8, z: -3 }, delay: 2.5 },
        { id: 'spore', species: 'spore', position: { x: 0, z: 10 }, delay: 3 },
      ],
    };
    case 'signals': {
      const obstacles: ObstacleEntity[] = [];
      for (const z of [-4.5, 4.5]) {
        const webId = 'silk-' + z;
        obstacles.push({ ...obstacle(webId, { x: 0, z }, { x: 5, z: .15 }), surface: 'silk' });
        for (const x of [-5.5, 5.5]) obstacles.push({
          ...obstacle(webId + '-' + x, { x, z }, pillarHalf), surface: 'nest', webId,
        });
      }
      return {
        obstacles, chargers: [-1, 1].map(i => ({
          id: 'ram-' + i, position: { x: 2 * i, z: 10 * i }, startDelaySeconds: 1.45 + i * .85,
        })),
        shooters: [{ id: 'eye', position: { x: 12, z: -6 }, firstAimSeconds: 1.5 }],
        rift: [
          { id: 'guard', species: 'shield', position: { x: 10, z: 1 }, delay: 1.2 },
          { id: 'mine', species: 'miner', position: { x: -12, z: 7 }, delay: 2.8 },
          { id: 'hunter', species: 'reaper', position: { x: -10, z: -1 }, delay: 2 },
          { id: 'spore', species: 'spore', position: { x: -7, z: -9 }, delay: 3.6 },
        ],
      };
    }
    case 'junction': return {
      obstacles: [-1, 1].map(i => ({
        ...obstacle('carriage-' + i, { x: 7 * i, z: 3.8 * i }, { x: 3.7, z: 1.15 }), surface: 'train',
      })),
      shooters: [{ id: 'eye', position: { x: -12, z: 6 }, firstAimSeconds: 2 }],
      chargers: [{ id: 'ram', position: { x: 12, z: -5 }, startDelaySeconds: 1.65 }],
      rift: [
        { id: 'warden', species: 'warden', position: { x: 0, z: -7 }, delay: .75 },
        { id: 'hunter', species: 'reaper', position: { x: -10, z: 0 }, delay: 2.5 },
        { id: 'mine', species: 'miner', position: { x: -3, z: 10 }, delay: 3.2 },
      ],
    };
    case 'varkha': return { chargers: [], shooters: [], obstacles: [] };
    case 'lanes': case 'warehouse': return prototypeLayout(spec.layout === 'warehouse');
    case 'summit': return {
      chargers: [], shooters: [], obstacles: [],
      rift: [
        { id: 'warden', species: 'warden', position: { x: 0, z: -7 }, delay: .7 },
        { id: 'left', species: 'scythe', position: { x: -9, z: 1 }, delay: 1.6 },
        { id: 'right', species: 'scythe', position: { x: 9, z: 1 }, delay: 3.1 },
      ],
    };
    // Second-half placeholders retain their fixed order until 4C.
    default: return districtLayout(spec.layout, null, (at.route ?? 0) & 3);
  }
}

export function describeEnemies(layout: RoomLayout) {
  const counts = new Map([['Húc Giáp', layout.chargers.length], ['Gai Nhãn', layout.shooters.length]]);
  for (const spawn of layout.rift ?? []) {
    const { name } = riftTypes[spawn.species];
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].filter(([, count]) => count).map(([name, count]) => count + ' ' + name).join(' · ');
}

// Combat rooms only. A supply stop belongs to the exit, never to the reward draw.
export type RunRoom = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;
export type DistrictTemplate = 1 | 2 | 3 | 4 | 5;

interface RoomSpec {
  name: string;
  scene: 'Phố vỡ' | 'Ga phủ tơ' | 'Vườn ươm' | 'Bãi tiếp vận' | 'Thang nâng chiến hạm';
  role: 'normal' | 'elite' | 'mini' | 'boss';
  layout: DistrictTemplate | 'outpost' | 'sinkhole' | 'platform' | 'signals' | 'junction' | 'lanes' | 'warehouse' | 'varkha' | 'summit';
  exit: 'next' | 'supply' | 'end';
  tip: string;
}

export const floorZero: Readonly<Record<RunRoom, Readonly<RoomSpec>>> = {
  1: { name: 'Trạm tiền tiêu', scene: 'Phố vỡ', role: 'normal', layout: 'outpost', exit: 'next',
    tip: 'Vòng sau xe để chắn đạn và cú húc.' },
  2: { name: 'Khu phong tỏa', scene: 'Phố vỡ', role: 'normal', layout: 'lanes', exit: 'next',
    tip: 'Giữ rào cam để chắn đạn hoặc đánh vỡ một đoạn rào để tạt sườn quái.' },
  3: { name: 'Đường vành đai', scene: 'Phố vỡ', role: 'normal', layout: 'sinkhole', exit: 'next',
    tip: 'Mìn nổ luân phiên ở hai lối tắt. Đi đường vòng hoặc vượt trước lúc nổ.' },
  4: { name: 'Sân ga', scene: 'Ga phủ tơ', role: 'normal', layout: 'platform', exit: 'next',
    tip: 'Đèn chạy dọc ray trước khi phóng điện. Dụ quái đứng trên ray.' },
  5: { name: 'Phòng điều độ', scene: 'Ga phủ tơ', role: 'normal', layout: 'signals', exit: 'next',
    tip: 'Tơ chặn cú húc và làm chậm bạn 25%. Dash qua hoặc phá một ổ vàng ở đầu dây.' },
  6: { name: 'Chốt Khe Nứt', scene: 'Ga phủ tơ', role: 'elite', layout: 'junction', exit: 'supply',
    tip: 'Dụ Hộ Vệ ra khỏi toa tàu. Né vành gai rồi phản công khi nó hồi sức.' },
  7: { name: 'Giao lộ Khe Nứt', scene: 'Ga phủ tơ', role: 'mini', layout: 'varkha', exit: 'next',
    tip: 'Trúng đòn tích độc tối đa 3 lần. Ngoài 8 m, né ngang tia axit. Phá ba trứng trong 5 giây ngủ đông rồi tránh vòng độc tím.' },
  8: { name: 'Bờ tổ', scene: 'Vườn ươm', role: 'normal', layout: 1, exit: 'next',
    tip: 'Né bẫy gai đỏ. Dùng tường và cột để chắn đạn.' },
  9: { name: 'Ruộng nhựa', scene: 'Vườn ươm', role: 'normal', layout: 4, exit: 'next',
    tip: 'Bẫy gai dày hơn. Giữ khoảng trống để lùi.' },
  10: { name: 'Cầu rễ', scene: 'Vườn ươm', role: 'normal', layout: 3, exit: 'next',
    tip: 'Tránh cú lao bằng bước ngang, giữ Dash để thoát góc.' },
  11: { name: 'Kho nhựa cứng', scene: 'Bãi tiếp vận', role: 'normal', layout: 'warehouse', exit: 'next',
    tip: 'Lượn quanh kiện hàng để tách nhóm quái.' },
  12: { name: 'Trạm kéo', scene: 'Bãi tiếp vận', role: 'normal', layout: 2, exit: 'next',
    tip: 'Tường dài che một bên. Đánh vỡ rào để mở lối.' },
  13: { name: 'Cổng thang nâng', scene: 'Bãi tiếp vận', role: 'elite', layout: 5, exit: 'next',
    tip: 'Hộ Vệ giữ cổng. Né vành gai rồi phản công vào lúc nó hồi sức.' },
  14: { name: 'Đỉnh tháp neo', scene: 'Thang nâng chiến hạm', role: 'boss', layout: 'summit', exit: 'end',
    tip: 'Coi chừng ba lần áp sát. Né ngang khi hai đao bắt chéo. Dưới 35% HP, Kharvex mọc cánh và nối đòn.' },
};

export const floorRooms = Object.keys(floorZero).map(Number) as RunRoom[];
export const rewardRooms = floorRooms.filter(room => floorZero[room].exit !== 'end');

export function rewardCount(at: { floorZero?: boolean; testStart?: RunRoom }) {
  if (!at.floorZero) return 5;
  const start = at.testStart ?? 1;
  return rewardRooms.filter(room => room >= start).length;
}

const normalRooms = floorRooms.filter(room => floorZero[room].role === 'normal');
/** For each normal room, the entry of the table above whose map it borrows this run. */
export type FloorPlan = Readonly<Partial<Record<RunRoom, RunRoom>>>;

/** Shuffle the normal maps without repeats. Elite and boss rooms keep their place. */
export function shuffleFloor(random: () => number): FloorPlan {
  const maps = [...normalRooms];
  for (let i = maps.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [maps[i], maps[j]] = [maps[j], maps[i]];
  }
  return Object.freeze(Object.fromEntries(normalRooms.map((room, i) => [room, maps[i]])));
}

type Location = { room: RunRoom; floorZero?: boolean; route?: number; plan?: FloorPlan };

export function roomSpec(at: Location) {
  return at.floorZero ? floorZero[at.plan?.[at.room] ?? at.room] : undefined;
}

export function hasVarkha(at: Location) {
  return at.floorZero ? floorZero[at.room].layout === 'varkha' : at.room === 6;
}

export function hasSupply(at: Location) {
  return at.floorZero ? floorZero[at.room].exit === 'supply' : at.room === 5;
}

export function roomCount(at: Location) {
  return at.floorZero ? floorRooms.length : at.route === undefined ? 2 : 6;
}

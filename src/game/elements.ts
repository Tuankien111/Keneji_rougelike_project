export const forms = {
  grass: { name: 'Nature', weapon: 'Sylvaris', role: 'Đấu sĩ roi gai', hp: 90, mana: 75, dmg: 85, cr: 5, cd: 1.5, spd: 125, haste: 1.25 },
  earth: { name: 'Earth', weapon: 'Titanheart', role: 'Người đá tiên phong', hp: 175, mana: 0, dmg: 125, cr: 2, cd: 1.5, spd: 70, haste: 0.8 },
  wind: { name: 'Aero', weapon: 'Skyreaver', role: 'Xạ thủ cơ động', hp: 75, mana: 0, dmg: 75, cr: 4, cd: 1.5, spd: 150, haste: 1.2 },
  storm: { name: 'Thunder', weapon: 'Mijonia', role: 'Đấu sĩ toàn diện', hp: 100, mana: 75, dmg: 100, cr: 2, cd: 1.5, spd: 100, haste: 1 },
  ice: { name: 'Galacier', weapon: 'Frostmaul', role: 'Đấu sĩ đỡ đòn', hp: 150, mana: 75, dmg: 150, cr: 2, cd: 1.5, spd: 75, haste: 1 },
  fire: { name: 'Pyro', weapon: 'Ignivar', role: 'Pháp sư hiệu ứng', hp: 75, mana: 75, dmg: 75, cr: 2, cd: 1.5, spd: 100, haste: 1 },
};
export type Form = keyof typeof forms;
export type Playable = Form;

// Slider bounds are for the test panel. Only CR and attack speed have gameplay caps.
export const controls = {
  hp: ['HP tối đa', 1, 500, 1, ''],
  armor: ['Giáp tối đa', 0, 350, 1, ''],
  mana: ['Mana tối đa', 0, 350, 1, ''],
  dmg: ['DMG', 5, 500, 1, '%'],
  cr: ['CR', 0, 75, 1, '%'],
  cd: ['CD', 1, 5, 0.05, '×'],
  spd: ['SPD', 10, 300, 1, '%'],
  haste: ['A.SPD', 0.25, 2.5, 0.05, '×'],
} as const;
export type Stat = keyof typeof controls;
export type Hero = Readonly<Record<Stat, number> & { form: Playable; dash: 2 | 3; chain: boolean }>;

export function newHero(form: Playable): Hero {
  return { ...forms[form], armor: form === 'earth' ? 50 : 0, form, dash: 2, chain: false };
}

export function usesStat(form: Form, key: Stat) {
  if (key === 'armor') return form === 'earth';
  if (key === 'mana') return forms[form].mana > 0;
  return true;
}

export function setStat(hero: Hero, key: Stat, value: number): Hero {
  if (!Number.isFinite(value) || !usesStat(hero.form, key)) return hero;
  const [, min, max, step] = controls[key];
  const rounded = Number((Math.round(value / step) * step).toFixed(2));
  return { ...hero, [key]: Math.max(min, Math.min(key === 'cr' || key === 'haste' ? max : Infinity, rounded)) };
}

export function directDamage(hero: Hero | undefined, base: number, normal = false, random = Math.random) {
  if (!hero) return base;
  return base * hero.dmg / 100 * (normal && random() * 100 < hero.cr ? hero.cd : 1);
}

/** Roll once per attack so its damage and its critical mark always agree. */
export function rollDamage(hero: Hero | undefined, base: number, random = Math.random) {
  const critical = !!hero && random() * 100 < hero.cr;
  return { damage: directDamage(hero, base) * (critical ? hero!.cd : 1), critical };
}

export const upgrades = {
  dash: ['Rare', 'Bước chớp', '+1 lượt Dash · Tối đa 3'],
  chain: ['Rare', 'Liên ảnh', 'Bỏ khoảng chờ giữa hai Dash'],
  hp: ['Uncommon', 'Sinh lực', '+25 HP hiện tại và tối đa'],
  armor: ['Uncommon', 'Địa tầng', '+15 Giáp tối đa'],
  mana: ['Uncommon', 'Nguồn phép', '+35 Mana tối đa'],
  dmg: ['Common', 'Sức mạnh', '+10% DMG'],
  cr: ['Common', 'Chính xác', '+3% CR'],
  cd: ['Common', 'Đòn hiểm', '+0,25 hệ số chí mạng'],
  spd: ['Common', 'Nhanh nhẹn', '+25% tốc độ di chuyển'],
  haste: ['Common', 'Tốc kích', '+0,25 tốc độ đánh thường'],
} as const;
export type Upgrade = keyof typeof upgrades;
const bonus = { hp: 25, armor: 15, mana: 35, dmg: 10, cr: 3, cd: 0.25, spd: 25, haste: 0.25 };

export function applyUpgrade(hero: Hero, key: Upgrade): Hero {
  if (key === 'dash') return { ...hero, dash: 3 };
  if (key === 'chain') return { ...hero, chain: true };
  return setStat(hero, key, hero[key] + bonus[key]);
}

export function createFloor(random = Math.random, previous?: Upgrade, rooms = 5) {
  const rareRoom = 1 + Math.floor(random() * rooms);
  const shown = { hp: 0, armor: 0, mana: 0 };
  let rare: Upgrade | undefined;
  function draw(pool: Upgrade[]) {
    return pool.splice(Math.floor(random() * pool.length), 1)[0];
  }
  return {
    rareShown: () => rare,
    offer(hero: Hero, room: number): readonly Upgrade[] {
      const pool: Upgrade[] = ['dmg', 'cd', 'spd'];
      if (hero.cr < 75) pool.push('cr');
      if (hero.haste < 2.5) pool.push('haste');
      if (shown.hp < 3) pool.push('hp');
      for (const stat of ['mana', 'armor'] as const) {
        if (usesStat(hero.form, stat) && shown[stat] < 3) pool.push(stat);
      }
      const choices: Upgrade[] = [];
      if (room === rareRoom && !rare) {
        const candidates: Upgrade[] = [];
        if (hero.dash < 3 && previous !== 'dash') candidates.push('dash');
        if (!hero.chain && previous !== 'chain') candidates.push('chain');
        if (candidates.length) {
          rare = draw(candidates);
          choices.push(rare);
        }
      }
      while (choices.length < 2) choices.push(draw(pool));
      for (const key of choices) if (key === 'hp' || key === 'mana' || key === 'armor') shown[key]++;
      return random() < 0.5 ? choices : choices.reverse();
    },
  };
}

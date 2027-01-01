import { forms } from '../game/elements';
import type { Form } from '../game/elements';
import { getCombatHealth, playerMaxHp } from '../game/combat';
import type { PlayerEntity } from '../modules/player';
import { capacity } from '../modules/wind';
import type { Wing } from '../modules/wind';
import { paintPortrait, portraitSize } from './pixel-portrait';

type Amount = readonly [value: number, max: number];
type Feather = 'ready' | 'back' | 'gone';
type Gauge = { kind: 'feathers'; value: Feather[] } | { kind: 'armor' | 'mana'; value: Amount };
type Status = { form: Form; hp: Amount; low: boolean; gauge: Gauge };
type Meter = 'hp' | 'mana' | 'armor' | 'low';

function featherStates(wing: Wing): Feather[] {
  const back = wing.feathers.filter(feather => feather.phase === 'back').length;
  const gone = wing.feathers.length - back;
  return Array.from({ length: capacity }, (_, i) => i < gone ? 'gone' : i < gone + back ? 'back' : 'ready');
}

export function playerHudStatus(player: PlayerEntity): Status | undefined {
  const { hero, wing, armor } = player;
  if (!hero) return;
  const health = getCombatHealth(player);
  const maxHp = health?.maxHp ?? playerMaxHp;
  const hp: Amount = [Math.ceil(health?.hp ?? maxHp), maxHp];
  const gauge: Gauge = wing ? { kind: 'feathers', value: featherStates(wing) }
    : armor !== undefined ? { kind: 'armor', value: [Math.ceil(armor), hero.armor] }
    : { kind: 'mana', value: [Math.ceil(player.energy), player.maxEnergy] };
  return { form: hero.form, hp, low: hp[0] * 10 < maxHp * 3, gauge };
}

function describe({ form, hp, gauge }: Status) {
  const rest = gauge.kind === 'feathers' ? `${gauge.value.filter(f => f === 'ready').length}/${capacity} lông vũ`
    : `${gauge.value.join('/')} ${gauge.kind === 'armor' ? 'Giáp' : 'Mana'}`;
  return `${forms[form].name} · ${hp.join('/')} HP · ${rest}`;
}

// A living Keneji always keeps one lit pixel.
function litPixels(span: number, value: number, max: number) {
  return value > 0 && max > 0 ? Math.max(1, Math.min(span, Math.round(span * value / max))) : 0;
}

// Two crops of one atlas. Bars are [left, top, height] and fill towards the medallion on the right.
const wide = { width: 150, height: 45, right: 108, hp: [13, 10, 11], rest: [34, 25, 9], atlas: 0, frame: 270, medallion: 47 };
const compact: typeof wide = { width: 120, height: 37, right: 86, hp: [13, 6, 11], rest: [25, 20, 9], atlas: 150, frame: 364, medallion: 39 };
const iconX = 442, featherX = 458, largeDigitX = 466, smallDigitX = 473;
const medallions: readonly Form[] = ['fire', 'storm', 'ice', 'grass', 'wind', 'earth'];
const meters: readonly Meter[] = ['hp', 'mana', 'armor', 'low'];
const featherColumn: Record<Feather, number> = { ready: 0, back: 1, gone: 2 };
const edge: Record<Meter, string> = { hp: '#ff9974', low: '#ffba63', mana: '#91faff', armor: '#ffeb88' };
const ink = '#100e20';
const bustSize = 40;
// Hair height differs by form, so each bust has its own offset and its own row where it leaves the frame.
const compactTop: Record<Form, number> = { fire: -2, storm: -2, ice: -4, grass: -4, wind: -5, earth: -4 };
const cutRow: Partial<Record<Form, number>> = { ice: 27, storm: 27, wind: 22, earth: 19 };

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function bust(form: Form) {
  const { width, height } = portraitSize;
  const bytes = new Uint8Array(width * height * 4);
  paintPortrait(bytes, { form, hands: [[-18, 54]], breath: 0, sway: 0, blink: false });
  const canvas = surface(bustSize, bustSize);
  canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(bytes), width, height), -32, -3);
  return canvas;
}

export function createPlayerHud(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext('2d')!;
  const busts = new Map<Form, HTMLCanvasElement>();
  const atlas = new Image();
  let frame = wide;
  let status: Status | undefined;
  let drawn = '';

  function copy(x: number, y: number, width: number, height: number, toX: number, toY: number) {
    pen.drawImage(atlas, x, y, width, height, toX, toY, width, height);
  }
  function rect(color: string, x: number, y: number, width: number, height: number) {
    pen.fillStyle = color;
    pen.fillRect(x, y, width, height);
  }

  function bar(meter: Meter, [value, max]: Amount) {
    const health = meter === 'hp' || meter === 'low';
    const { right, width, height } = frame;
    const [left, top, tall] = health ? frame.hp : frame.rest;
    const row = height * (3 + 2 * meters.indexOf(meter));
    const span = right - left + 1;
    const lit = litPixels(span, value, max);
    const start = right + 1 - lit;
    copy(frame.atlas, row, width, height, 0, 0);
    if (lit) copy(frame.atlas + start, row + height + top, lit, tall, start, top);
    const segments = Math.min(Math.floor(span / 8), Math.max(1, Math.round(max / (meter === 'armor' ? 10 : 25))));
    for (let i = 1; i < segments; i++) {
      const x = right + 1 - Math.round(span * i / segments);
      rect(meter === 'mana' ? '#173257' : ink, x, top, 1, tall);
      if (x <= start) continue;
      rect('#ffffdb', x + 1, top, 1, 1);
      if (health) rect('#ffec98', x, top - 1, 1, 1);
    }
    const middle = Math.floor(tall / 2);
    if (lit && start > left + middle) rect(edge[meter], start, top, 1, tall);

    const text = `${value}/${max}`;
    const nudge = frame === compact && !health && value >= 100 && max >= 100 ? 4 : 0;
    const textX = Math.floor((right + left) / 2) + 2 - nudge - Math.floor(text.length * 7 / 2);
    for (const [i, digit] of [...text].entries()) {
      copy(health ? largeDigitX : smallDigitX, 9 * (digit === '/' ? 10 : Number(digit)), 7, 9, textX + i * 7, top + middle - 4);
    }
    copy(iconX, 16 * (health ? 0 : meter === 'mana' ? 1 : value ? 2 : 3), 16, 16, left - 12, top + middle - 7);
    if (meter !== 'low') return;
    rect('#ff4555', 18, top - 3, right - 18, 1);
    rect('#871a38', 18, top - 4, right - 18, 1);
    rect(ink, 18, top + 1, 3, 8);
    rect('#fff5b8', 19, top + 2, 1, 4);
    rect('#fff5b8', 19, top + 7, 1, 1);
  }

  function portrait(form: Form, low: boolean) {
    const { medallion, height } = frame;
    let image = busts.get(form);
    if (!image) busts.set(form, image = bust(form));
    const row = height * (low ? medallions.length : medallions.indexOf(form));
    const x = Math.floor(medallion / 2) - (form === 'storm' ? 20 : 21);
    const y = frame === compact ? compactTop[form] : -1;
    const inner = surface(medallion, height);
    const inside = inner.getContext('2d')!;
    inside.drawImage(atlas, frame.frame, row, medallion, height, 0, 0, medallion, height);
    inside.globalCompositeOperation = 'source-atop';
    inside.drawImage(image, x, y);
    const left = frame.width - medallion;
    pen.drawImage(inner, left, 0);
    copy(frame.frame + medallion, row, medallion, height, left, 0);
    // The hair breaks out over the top of the rim.
    const cut = (cutRow[form] ?? (frame === compact ? 18 : 22)) - y;
    pen.drawImage(image, 0, 0, bustSize, cut, left + x, y, bustSize, cut);
  }

  function draw() {
    if (!status || !atlas.complete || !atlas.naturalWidth) return;
    const { form, hp, low, gauge } = status;
    const { width, height } = frame;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = height;
    }
    pen.imageSmoothingEnabled = false;
    pen.clearRect(0, 0, width, height);
    copy(frame.atlas, height * (gauge.kind === 'feathers' ? 1 : gauge.kind === 'armor' ? 2 : 0), width, height, 0, 0);
    bar(low ? 'low' : 'hp', hp);
    if (gauge.kind === 'feathers') {
      const [left, gap, split] = frame === compact ? [15, 8, 3] : [23, 10, 2];
      for (const [i, feather] of gauge.value.entries()) {
        copy(featherX, 12 * featherColumn[feather], 8, 12, left + gap * i + (i >= capacity / 2 ? split : 0), frame.rest[1] - 2);
      }
    } else bar(gauge.kind, gauge.value);
    portrait(form, low);
  }

  atlas.addEventListener('load', draw);
  atlas.src = new URL('./player-hud.png', import.meta.url).href;
  return {
    setCompact(small: boolean) {
      frame = small ? compact : wide;
      canvas.toggleAttribute('data-compact', small);
      draw();
    },
    update(player: PlayerEntity, hurt: boolean) {
      const next = playerHudStatus(player);
      if (canvas.hidden !== !next) canvas.hidden = !next;
      if (!next) return;
      canvas.toggleAttribute('data-hurt', hurt);
      const key = JSON.stringify(next);
      if (key === drawn) return;
      drawn = key;
      status = next;
      canvas.setAttribute('aria-label', describe(next));
      draw();
    },
  };
}

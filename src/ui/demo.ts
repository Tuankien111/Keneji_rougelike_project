import { ultiNames } from '../modules/ulti';
import { capacity as wingCapacity } from '../modules/wind';
import { controls, forms, upgrades, usesStat, newHero } from '../game/elements';
import type { Form, Playable, Stat } from '../game/elements';
import { floorRooms, floorZero, roomSpec } from '../game/floor-zero';
import type { RunRoom, RunSnapshot } from '../game/run';
import { attunementScene } from '../view/attunement';
import type { WebGLRenderer } from 'three';

import { elementList, order, watchFace } from './watch';
import { elementIcon } from './element-icons';

export type PlayMode = 'training' | 'floor';

type ModeChoice = {
  current: PlayMode;
  available(): boolean;
  leave(mode: PlayMode, form: Playable): void;
};

export function mountWatch(viewport: HTMLElement, transform: (form: Playable) => void, training: string | false = false, expanded = false,
  modes?: ModeChoice) {
  const draw = attunementScene();
  const layer = document.createElement('section');
  layer.className = 'attune';
  layer.setAttribute('aria-label', 'Đồng hồ nguyên tố');
  const previewStats = document.createElement('section');
  previewStats.className = 'preview-stats';
  document.querySelector('.panel')!.prepend(previewStats);
  layer.innerHTML = `
    <header><small>KENEJI &nbsp; / &nbsp; ${training ? training.toUpperCase() : expanded ? '04 C' : '03 A'}</small><h2>Chọn nguyên tố</h2></header>
    ${watchFace()}
    <div class="form-copy"><strong></strong><span></span></div>
    <p role="status"></p>
    <button type="button" id="ready-form" disabled>Sẵn sàng</button>
    <div class="mode-choice" hidden>
      <div role="dialog" aria-modal="true" aria-labelledby="mode-choice-title">
        <h3 id="mode-choice-title"></h3>
        <div class="mode-options">
          <button type="button" data-play="training"><strong>Đấu tập</strong><span>Tự thêm quái và boss để luyện chiêu</span></button>
          <button type="button" data-play="floor"><strong>Vào tầng 0</strong><span>Vượt 14 phòng, gặp Varkha và Kharvex</span></button>
        </div>
        <button type="button" id="mode-choice-close">Chọn lại hệ</button>
      </div>
    </div>`;
  viewport.append(layer);
  const message = layer.querySelector('p')!;
  const dial = layer.querySelector<HTMLElement>('.dial')!;
  const insignia = layer.querySelector<HTMLElement>('.insignia')!;
  const name = layer.querySelector('.form-copy strong')!;
  const info = layer.querySelector('.form-copy span')!;
  const buttons = [...layer.querySelectorAll<HTMLButtonElement>('.sector')];
  const ready = layer.querySelector<HTMLButtonElement>('#ready-form')!;
  let selected: Playable | undefined;
  let since = performance.now();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function overview() {
    if (selected) return;
    name.textContent = 'Keneji';
    info.textContent = 'Chưa chọn nguyên tố';
    previewStats.innerHTML = elementList();
  }
  function preview(key: Form) {
    const form = forms[key];
    const stats = newHero(key);
    previewStats.innerHTML = `<h2>${form.name} · ${form.weapon}</h2>
      <dl>${(Object.keys(controls) as Stat[]).filter(stat => usesStat(key, stat)).map(stat => `
        <dt>${controls[stat][0]}</dt><dd>${stats[stat].toLocaleString('vi-VN') + controls[stat][4]}</dd>`).join('')}</dl>
      <p>${key === 'grass' ? 'Trói và kéo một quái thường, hoặc tự kéo mình tới địch quá nặng. Quất kiếm khí để kích nổ hạt. Hạt nổ trúng địch hồi 5 HP, tối đa 5 HP mỗi trận. Tích 5 Nhựa Sống để cường hóa bão kiếm.' :
         key === 'earth' ? 'Kéo, ép, đập để hồi Giáp. Đòn thứ ba gây Rạn Nứt. Húc đẩy và làm choáng. Đổi Giáp lấy ba cú giậm, cú cuối mạnh nhất và có thể di chuyển chậm.' :
         key === 'wind' ? 'Bắn xuyên quái, thu lông để gây thêm 40% sát thương. Hết lông, chạm trái để bắn cầu gió và tự thu lông. Lướt rồi chạm trái để gọi lốc.' :
         key === 'storm' ? 'Quật búa hồi 3 Mana mỗi địch trúng đòn. Ném búa rồi chạm trái để lao tới nhặt. Giữ trái để lao theo sét.' : key === 'ice'
           ? 'Móc bằng găng băng, dựng dãy băng. Giữ trái 1 giây để gọi ba rồng băng.'
           : 'Gọi hai đợt mưa tên. Giữ vòng lửa tối đa 4 giây, thả để quét toàn sân.'}</p>`;
    name.textContent = form.name + ' · ' + form.role;
    info.textContent = form.hp + ' HP   /   ' + (stats.armor ? stats.armor + ' Giáp' : form.mana ? form.mana + ' Mana' : `${wingCapacity} lông vũ`) + '   /   ' + form.dmg + '% DMG';
  }
  for (const [i, button] of buttons.entries()) {
    const key = order[i];
    button.onmouseenter = button.onfocus = () => {
      message.textContent = selected ? '' : 'Chọn một hệ để biến thân';
      if (!selected) preview(key);
    };
    button.onmouseleave = button.onblur = overview;
    button.onclick = () => {
      if (key !== selected) since = performance.now();
      selected = key;
      preview(key);
      dial.dataset.active = key;
      insignia.innerHTML = elementIcon(key) + '<strong>' + forms[key].name + '</strong>';
      for (const sector of buttons) {
        if (sector.hasAttribute('aria-pressed')) sector.setAttribute('aria-pressed', String(sector === button));
      }
      ready.disabled = false;
      ready.textContent = 'Sẵn sàng · ' + forms[key].name;
      message.textContent = '';
    };
  }
  const choice = layer.querySelector<HTMLElement>('.mode-choice')!;
  const choiceTitle = choice.querySelector<HTMLElement>('h3')!;
  const options = [...choice.querySelectorAll<HTMLButtonElement>('[data-play]')];
  const closeChoice = choice.querySelector<HTMLButtonElement>('#mode-choice-close')!;
  function hideChoice() {
    choice.hidden = true;
    for (const button of options) button.disabled = false;
  }
  function start(form: Playable) {
    hideChoice();
    layer.hidden = true;
    previewStats.hidden = true;
    transform(form);
  }
  ready.onclick = () => {
    if (!selected || layer.hidden) return;
    if (!modes?.available()) {
      start(selected);
      return;
    }
    choiceTitle.textContent = forms[selected].name + ' đã sẵn sàng';
    choice.hidden = false;
    options.find(button => button.dataset.play === modes.current)!.focus({ preventScroll: true });
  };
  for (const button of options) {
    button.onclick = () => {
      if (!selected || !modes || choice.hidden) return;
      const mode = button.dataset.play as PlayMode;
      if (mode === modes.current) {
        start(selected);
        return;
      }
      for (const option of options) option.disabled = true;
      choiceTitle.textContent = 'Đang mở…';
      modes.leave(mode, selected);
    };
  }
  function dismissChoice() {
    hideChoice();
    ready.focus({ preventScroll: true });
  }
  closeChoice.onclick = dismissChoice;
  choice.onclick = event => { if (event.target === choice) dismissChoice(); };
  choice.onkeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismissChoice();
    } else if (event.key === 'Tab') {
      const [first, last] = [options[0], closeChoice];
      if (document.activeElement !== (event.shiftKey ? first : last)) return;
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };
  // Going back can restore this page exactly as it was when the other mode opened.
  window.addEventListener('pageshow', event => { if (event.persisted) hideChoice(); });
  function open() {
    hideChoice();
    selected = undefined;
    since = performance.now();
    layer.hidden = false;
    previewStats.hidden = false;
    delete dial.dataset.active;
    insignia.replaceChildren();
    for (const sector of buttons) {
      if (sector.hasAttribute('aria-pressed')) sector.setAttribute('aria-pressed', 'false');
    }
    ready.disabled = true;
    ready.textContent = 'Sẵn sàng';
    message.textContent = 'Chọn một hệ để biến thân';
    overview();
  }
  open();
  return {
    open, start, get active() { return !layer.hidden; },
    draw(renderer: Pick<WebGLRenderer, 'domElement' | 'render'>) {
      const time = performance.now() / 1000;
      const elapsed = time - since / 1000;
      draw(renderer, selected, reduced.matches ? 1 : elapsed, reduced.matches ? 0 : time);
    },
  };
}

const roomLabel = (spec: NonNullable<ReturnType<typeof roomSpec>>) =>
  spec.layout === 'varkha' ? 'Varkha' : spec.role === 'boss' ? 'Kharvex' : spec.name;

export function mountTesting(edit: (key: Stat, value: number) => void, clear?: () => void,
  jump?: (room: RunRoom) => void, tipSelector = clear ? '#run-tip' : '#training-tip') {
  const panel = document.querySelector<HTMLElement>('.panel')!;
  const testing = document.createElement('details');
  testing.className = 'test-stats';
  testing.open = true;
  testing.innerHTML = `<summary>Bảng test <span></span></summary><div class="stat-list"></div>
    <button type="button" id="clear-room">Dọn quái <span>9 999 DMG</span></button><p></p>`;
  panel.prepend(testing);
  const clearButton = testing.querySelector('button')!;
  if (clear) clearButton.onclick = clear;
  else clearButton.remove();
  const list = testing.querySelector('div')!;
  const sliders = (Object.keys(controls) as Stat[]).map(key => {
    const [name, min, max, step, unit] = controls[key];
    const row = document.createElement('label');
    row.innerHTML = `<span>${name}</span><output></output><input id="stat-${key}" type="range" aria-label="${name}"
      min="${min}" max="${max}" step="${step}">`;
    const input = row.querySelector('input')!;
    input.oninput = () => edit(key, input.valueAsNumber);
    input.addEventListener('pointerup', () => {
      if (last?.phase === 'fighting' && !wasPaused) document.getElementById('arena')?.focus({ preventScroll: true });
    });
    list.append(row);
    return { key, max, row, input, unit, output: row.querySelector('output')! };
  });
  if (jump) {
    const picker = document.createElement('div');
    picker.className = 'room-picker';
    picker.innerHTML = `<label for="test-room">Vào thử · Giữ HP và chỉ số</label>
      <select id="test-room"></select><button type="button" id="jump-room">Vào thử</button>`;
    const select = picker.querySelector('select')!;
    for (const room of floorRooms) select.add(new Option(String(room).padStart(2, '0') + ' · ' + roomLabel(floorZero[room]), String(room)));
    select.value = '1';
    picker.querySelector('button')!.onclick = () => jump(floorRooms[select.selectedIndex]);
    list.before(picker);
  }
  const actions = panel.querySelector('.actions')!;
  testing.after(actions);
  const hints = [...panel.querySelectorAll('.controls dd')];
  const original = hints.map(hint => hint.textContent);
  original[2] = 'Quật búa · +3 Mana mỗi địch · Búa rời tay thì lao tới nhặt';
  const grass = ['Kiếm khí ×4 · Xuyên địch 8 m', 'Bão kiếm · 5 m · 3 giây · 30 Mana', 'Roi trói · 10 m · 15 Mana', 'Lướt + trái · Đâm 7 m, gieo hạt'];
  const earth = ['Kéo, ép 3,25 m · Đập 3,9 m · +3 Giáp', 'Giậm 3 nhịp · Tối đa 30 Giáp', 'Húc 5 m · Choáng 0,75 giây', 'Lướt + trái · Cột đá 3,25 m đẩy lùi'];
  const wind = ['Bắn một lông · Hết lông bắn cầu gió', 'Bắn quạt · Tối đa 2 giây', 'Thu tất cả lông · 40% sát thương', 'Lướt + trái · Lốc xoáy 10 m'];
  const ice = ['Móc trái, phải luân phiên', 'Gọi 3 rồng băng · 1 giây · 30 Mana', 'Dãy băng · 13 m ', 'Lướt + chạm trái để đập đất'];
  const fire = ['Mũi tên lửa · Đốt và hồi Mana', 'Quét sân · Đốt 2 giây · 30 Mana', 'Mưa tên ×2 · 15 Mana', 'Lướt né'];
  const ultiText: Record<Form, string> = {
    storm: 'Sét đánh 6 giây · Hết Mana', grass: 'Rừng gai 6 m · 7 giây · Hết Mana', earth: 'Đầy Giáp · 9 tảng đá rơi',
    wind: 'Lốc lớn hút quái · 6 giây', fire: 'Mặt trời rơi 5,5 m · Hết Mana', ice: '10 giây · Hết Mana',
  };
  const history = testing.querySelector('p')!;
  const tip = panel.querySelector<HTMLElement>(tipSelector)!;
  if (!clear) testing.open = false;
  let last: RunSnapshot | undefined;
  let wasPaused = false;
  return (snapshot: RunSnapshot, paused: boolean) => {
    if (last === snapshot && paused === wasPaused) return;
    last = snapshot;
    wasPaused = paused;
    const hero = snapshot.hero;
    testing.hidden = !hero;
    actions.toggleAttribute('hidden', !hero);
    tip.hidden = !hero;
    panel.querySelector<HTMLElement>('.controls')!.hidden = !hero;
    panel.querySelector<HTMLElement>('#controls-heading')!.hidden = !hero;
    if (!hero) return;
    for (let i = 2; i <= 5; i++) hints[i].textContent = hero.form === 'storm' ? original[i] : ({ wind, ice, fire, grass, earth })[hero.form][i - 2];
    for (const node of panel.querySelectorAll<HTMLElement>('.zone-control')) node.hidden = false;
    panel.querySelector('dd.zone-control')!.textContent = ultiNames[hero.form] + ' · ' + ultiText[hero.form];
    testing.querySelector('summary span')!.textContent = forms[hero.form].name;
    const jumpButton = testing.querySelector<HTMLButtonElement>('#jump-room');
    if (jumpButton) {
      jumpButton.disabled = snapshot.phase === 'defeat';
      // Maps are drawn again for each run.
      for (const option of testing.querySelector('select')!.options) {
        const room = Number(option.value) as RunRoom;
        option.textContent = option.value.padStart(2, '0') + ' · ' + roomLabel(roomSpec({ ...snapshot, room })!);
      }
    }
    clearButton.disabled = paused || snapshot.phase !== 'fighting';
    for (const { key, max, input, row, output, unit } of sliders) {
      row.hidden = !usesStat(hero.form, key);
      input.disabled = snapshot.phase !== 'fighting' && snapshot.phase !== 'intro';
      input.max = String(Math.max(max, hero[key]));
      input.value = String(hero[key]);
      output.value = String(hero[key]).replace('.', ',') + unit;
    }
    history.textContent = !clear ? 'Chỉnh chỉ số cho hệ đang tập. Đổi hệ sẽ đặt lại chỉ số.' : snapshot.collected?.length
      ? 'Đã nhận · ' + snapshot.collected.map(k => upgrades[k][1]).join(' · ')
      : 'Chỉnh trực tiếp trong lượt. Nhấn R để chọn lại hệ.';
  };
}

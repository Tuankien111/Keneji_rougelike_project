import { capacity as wingCapacity } from '../modules/wind';
import { controls, forms, upgrades, usesStat, newHero } from '../game/elements';
import type { Form, Playable, Stat } from '../game/elements';
import { floorRooms, floorZero } from '../game/floor-zero';
import type { RunRoom, RunSnapshot } from '../game/run';
import { attunementScene } from '../view/attunement';
import type { WebGLRenderer } from 'three';

import { elementList, order, watchFace } from './watch';
import { elementIcon } from './element-icons';

export function mountWatch(viewport: HTMLElement, transform: (form: Playable) => void, training: string | false = false, expanded = false) {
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
    <button type="button" id="ready-form" disabled>Sẵn sàng</button>`;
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
      <p>${key === 'grass' ? 'Trói và kéo một quái thường. Quất kiếm khí để kích nổ hạt. Tích 5 Nhựa Sống để hồi HP khi đánh trúng và cường hóa bão kiếm.' :
         key === 'earth' ? 'Kéo, ép, đập để hồi Giáp. Đòn thứ ba gây Rạn Nứt. Húc đẩy và làm choáng. Đổi Giáp lấy ba cú giậm, cú cuối mạnh nhất và có thể di chuyển chậm.' :
         key === 'wind' ? 'Bắn xuyên quái, thu lông để hất nhẹ. Lướt rồi chạm trái để gọi lốc cuốn địch.' :
         key === 'storm' ? 'Quật búa hồi 3 Mana mỗi địch trúng đòn. Ném búa và lao theo sét.' : key === 'ice'
           ? 'Móc bằng găng băng, dựng dãy băng. Giữ trái 3 giây để vào cuồng nộ.'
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
  ready.onclick = () => {
    if (!selected || layer.hidden) return;
    layer.hidden = true;
    previewStats.hidden = true;
    transform(selected);
  };
  function open() {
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
    open, get active() { return !layer.hidden; },
    draw(renderer: Pick<WebGLRenderer, 'domElement' | 'render'>) {
      const time = performance.now() / 1000;
      const elapsed = time - since / 1000;
      draw(renderer, selected, reduced.matches ? 1 : elapsed, reduced.matches ? 0 : time);
    },
  };
}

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
    for (const room of floorRooms) {
      const spec = floorZero[room];
      const sample = room <= 7 || room === 14 || spec.layout === 'warehouse';
      const label = spec.layout === 'varkha' ? 'Varkha' : spec.role === 'boss' ? 'Kharvex' : spec.name;
      select.add(new Option((sample ? '★ ' : '') + String(room).padStart(2, '0') + ' · ' + label, String(room)));
    }
    select.value = '1';
    picker.querySelector('button')!.onclick = () => jump(floorRooms[select.selectedIndex]);
    list.before(picker);
  }
  const actions = panel.querySelector('.actions')!;
  testing.after(actions);
  const hints = [...panel.querySelectorAll('.controls dd')];
  const original = hints.map(hint => hint.textContent);
  original[2] = 'Quật búa · +3 Mana mỗi địch';
  const grass = ['Kiếm khí ×4 · Xuyên địch 8 m', 'Bão kiếm · 5 m · 3 giây · 30 Mana', 'Roi trói · 10 m · 15 Mana', 'Lướt + trái · Đâm 7 m, gieo hạt'];
  const earth = ['Kéo, ép 3,25 m · Đập 3,9 m · +3 Giáp', 'Giậm 3 nhịp · Tối đa 30 Giáp', 'Húc 5 m · Choáng 0,75 giây', 'Lướt + trái · Cột đá 3,25 m đẩy lùi'];
  const wind = ['Bắn một lông', 'Bắn quạt · Tối đa 2 giây', 'Thu tất cả lông', 'Lướt + trái · Lốc xoáy 10 m'];
  const ice = ['Móc trái, phải luân phiên', 'Băng vực · Giữ 3 giây', 'Dãy băng · 13 m · Rộng ×1,5 khi cuồng nộ', 'Lướt + chạm trái để đập đất'];
  const fire = ['Mũi tên lửa · Đốt và hồi Mana', 'Quét sân · Đốt 2 giây · 30 Mana', 'Mưa tên ×2 · 15 Mana', 'Lướt né'];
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
    testing.querySelector('summary span')!.textContent = forms[hero.form].name;
    const jumpButton = testing.querySelector<HTMLButtonElement>('#jump-room');
    if (jumpButton) jumpButton.disabled = snapshot.phase === 'defeat';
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
